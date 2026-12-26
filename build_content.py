#!/usr/bin/env python3
"""Inject rich per-tool content (content/group*.json) into tool pages.
Replaces the <section class="tool-about">...</section> block and the FAQPage
schema. Idempotent: rerunning replaces the rich section again."""
import glob, html, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
DOMAIN = "https://friendly-brown-grouse-42.hostingersite.com"

def esc(s):
    return html.escape(str(s), quote=False)

def load_content():
    data = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "group*.json"))):
        data.update(json.load(open(f)))
    return data

def cards(items, cls):
    out = ['<ul class="rich-list">']
    for title, desc in items:
        out.append(f'<li><b>{esc(title)}:</b> {esc(desc)}</li>')
    out.append("</ul>")
    return "\n".join(out)

def build_section(name, cat, cat_file, c):
    p = []
    p.append('<article class="tool-about rich">')
    p.append(f'<h2>About the {esc(name)}</h2>')
    for para in c["intro"]:
        p.append(f"<p>{esc(para)}</p>")
    p.append(f'<h2>What is the {esc(name)}?</h2>')
    for para in c["what"]:
        p.append(f"<p>{esc(para)}</p>")
    p.append(f'<h2>How to use the {esc(name)} — step by step</h2>')
    p.append('<ol class="steps rich-steps">')
    for i, s in enumerate(c["steps"], 1):
        p.append(f'<li><span class="step-n">{i}</span><span>{esc(s)}</span></li>')
    p.append("</ol>")
    p.append(f'<h2>{esc(name)} features</h2>')
    p.append(cards(c["features"], "rich-grid"))
    p.append(f'<h2>What people use the {esc(name)} for</h2>')
    p.append(cards(c["uses"], "rich-grid rich-grid-uses"))
    p.append(f'<h2>Who is the {esc(name)} for?</h2>')
    p.append(cards(c["who"], "rich-grid rich-grid-who"))
    p.append(f'<h2>{esc(name)} examples</h2>')
    for title, body in c["examples"]:
        p.append(f'<h3>{esc(title)}</h3><p>{esc(body)}</p>')
    p.append(f'<h2>Tips to get the best result</h2>')
    p.append('<ul class="rich-tips">')
    for t in c["tips"]:
        p.append(f"<li>{esc(t)}</li>")
    p.append("</ul>")
    p.append(f'<h2>Common mistakes to avoid</h2>')
    p.append(cards(c["mistakes"], "rich-grid rich-grid-mistakes"))
    p.append(f'<h2>Privacy and safety</h2>')
    p.append(f"<p>{esc(c['privacy'])}</p>")
    p.append(f'<h2>{esc(name)} — frequently asked questions</h2>')
    p.append('<div class="faqs">')
    for q, a in c["faqs"]:
        p.append(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>")
    p.append("</div>")
    p.append(
        f'<p class="about-more">Looking for something similar? Browse all '
        f'<a href="{cat_file}">{esc(cat)}</a> or go back to the '
        f'<a href="index.html">ToolHub home page</a> to search all 150 free tools.</p>'
    )
    p.append("</article>")
    return "\n".join(p)


def keywords_for(name, desc, cat):
    n = name.lower().replace(" / ", " ").strip()
    d = desc.lower().rstrip(".")
    catl = cat.lower().replace(" tools", "").replace("&amp;", "and")
    kws = [
        f"{n} online",
        f"free {n}",
        f"{n} free online",
        f"best {n}",
        f"{n} tool",
        f"how to use {n}",
        d,
        f"free {catl} tools online",
        f"{n} no sign up",
        f"{n} for phone and pc",
    ]
    seen, out = set(), []
    for k in kws:
        k = " ".join(k.split())
        if k not in seen:
            seen.add(k); out.append(k)
    return out[:10]

def word_count(c):
    total = 0
    def walk(x):
        nonlocal total
        if isinstance(x, str):
            total += len(x.split())
        elif isinstance(x, list):
            for i in x:
                walk(i)
    walk(list(c.values()))
    return total

def main():
    data = load_content()
    print(f"content entries: {len(data)}")
    done, missing, words, kw_report = [], [], [], []
    for fname in sorted(data):
        path = os.path.join(ROOT, fname)
        if not os.path.exists(path):
            missing.append(fname)
            continue
        h = open(path).read()
        name = re.search(r"<h1>(.*?)</h1>", h).group(1)
        hero = re.search(r"<h1>.*?</h1><p>(.*?)</p>", h, re.S).group(1)
        cat = hero.rsplit("·", 1)[1].strip()
        cat_file = re.search(r'crumbs.*?<a href="([^"]+)">', h, re.S)
        # breadcrumb second link is category
        links = re.findall(r'crumbs.*?</nav>', h, re.S)
        cat_file = re.findall(r'href="([^"]+)"', links[0])[1] if links else "index.html"
        c = data[fname]
        section = build_section(name, cat, cat_file, c)
        new_h, n = re.subn(
            r'<(?:section|article) class="tool-about[^"]*">.*?</(?:section|article)>',
            lambda m: section, h, count=1, flags=re.S)
        if n != 1:
            missing.append(fname + " (no section)")
            continue
        # FAQ schema replace
        faq_schema = {
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": q,
                 "acceptedAnswer": {"@type": "Answer", "text": a}}
                for q, a in c["faqs"]
            ],
        }
        m = re.search(r'<script type="application/ld\+json">(.*?)</script>', new_h, re.S)
        if m:
            schema = json.loads(m.group(1))
            graph = schema.get("@graph", [])
            graph = [g for g in graph if g.get("@type") != "FAQPage"] + [faq_schema]
            schema["@graph"] = graph
            new_h = new_h[:m.start(1)] + json.dumps(schema, ensure_ascii=False) + new_h[m.end(1):]
        kws = keywords_for(name, re.search(r"<h1>.*?</h1><p>(.*?)</p>", h, re.S).group(1).rsplit("·",1)[0].strip(), cat)
        meta = '<meta name="keywords" content="' + ", ".join(kws) + '">'
        if 'name="keywords"' in new_h:
            new_h = re.sub(r'<meta name="keywords" content="[^"]*">', meta, new_h, count=1)
        else:
            new_h = new_h.replace('<link rel="canonical"', meta + "\n" + '<link rel="canonical"', 1)
        kw_report.append((fname, name, kws))
        open(path, "w").write(new_h)
        done.append(fname)
        words.append(word_count(c))
    print(f"done {len(done)} missing {missing}")
    with open(os.path.join(ROOT, "content", "keywords.md"), "w") as fh:
        fh.write("# ToolHub har tool page ke keywords\n\n")
        fh.write("Har page: 1 main keyword (pehla) + 9 related/long-tail. Title, headings, article aur FAQs mein natural tareeqe se istemal, stuffing nahi.\n\n")
        for fname, name, kws in kw_report:
            fh.write(f"## {name} ({fname})\n")
            fh.write(f"- Main keyword: {kws[0]}\n")
            fh.write("- Related: " + ", ".join(kws[1:]) + "\n\n")
    if words:
        print(f"words avg {sum(words)//len(words)} min {min(words)} max {max(words)} total {sum(words)}")

if __name__ == "__main__":
    main()
