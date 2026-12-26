/* ToolHub full-site generator.
   Builds 163 pages from the sample file's data/design:
   1 home + 12 category + 150 tool pages + sitemap.xml + robots.txt.
   When the real domain is attached, change SITE_URL and run again: node generate.js */
const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://friendly-brown-grouse-42.hostingersite.com'; // change this when the real domain is attached
const SAMPLE = path.join(process.env.HOME, 'workspace/your_files/multi-tool-sample/index.html');
const OUT = path.join(process.env.HOME, 'workspace/multi-tool-site');
const html = fs.readFileSync(SAMPLE, 'utf8');

/* ---- extract parts from the sample ---- */
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const catsSrc = html.match(/var CATS=(\[[\s\S]*?\]);\nvar ICONS=/)[1];
const CATS = JSON.parse(catsSrc);
const iconsSrc = html.slice(html.indexOf('var ICONS='), html.indexOf('var ALL='));
const { iconSvg, picSvg } = new Function(iconsSrc + '\nreturn {iconSvg:iconSvg, picSvg:picSvg};')();

/* tool engine (script 2): helpers + 127 HANDLERS, with the sample-view part removed */
let engine = html.split('</script><script>')[1].replace(/<\/script><\/body><\/html>[\s\S]*$/, '');
engine = engine.replace(/var toolView=[\s\S]*?window\.scrollTo\(\{top:0,behavior:"smooth"\}\);\}\n/, '');
if (engine.includes('toolView') || engine.includes('openToolPanel')) throw new Error('engine was not cleaned');
const serverTools = JSON.parse(engine.match(/var SERVER_TOOLS=(\[[\s\S]*?\]);/)[1]);
const serverSet = new Set(serverTools);

/* ---- helpers ---- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
CATS.forEach(c => { c.slug = slug(c.name); c.tools.forEach((t, i) => { t.slug = slug(t.n); t.idx = i; t.cat = c; }); });
const ALL = CATS.flatMap(c => c.tools);
const seen = new Set();
for (const p of ['index', ...CATS.map(c => c.slug), ...ALL.map(t => t.slug)]) {
  if (seen.has(p)) throw new Error('duplicate slug: ' + p);
  seen.add(p);
}
const POP = ['PDF Editor', 'Background Remover', 'QR Code Generator', 'Password Generator', 'Word Counter',
  'Hashtag Generator', 'Image Compressor', 'PDF Joiner / Merger', 'AI Image Generator', 'Image Resizer',
  'Cam Scanner', 'Age Calculator'];
const navCats = ['image', 'pdf', 'text', 'developer', 'calculator', 'social', 'seo', 'ai']
  .map(id => CATS.find(c => c.id === id));

function card(t) {
  return `<a class="card" href="${t.slug}.html"><span class="pic">${picSvg(t.cat, t, t.idx)}</span>` +
    `<span class="card-text"><h3>${esc(t.n)}</h3><p>${esc(t.d)}</p></span></a>`;
}
function catCard(c, i) {
  return `<a class="card" href="${c.slug}.html"><span class="pic">${picSvg(c, { n: c.name, icon: c.icon }, i)}</span>` +
    `<span class="card-text"><h3>${esc(c.name)}</h3><p>${esc(c.desc)} · ${c.tools.length} tools</p></span></a>`;
}
const logoSvg = '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z"/></svg>';
const searchIc = '<svg class="search-ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

function head(title, desc, page, extra = '') {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE_URL}/${page}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE_URL}/${page}">
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css?v=20261226c">
${extra}</head>
<body>
<header><div class="wrap header-in">
<a class="brand" href="index.html" aria-label="ToolHub home"><span class="logo">${logoSvg}</span>Tool<em>Hub</em></a>
<nav class="main" aria-label="Tool categories">${navCats.map(c =>
    `<a href="${c.slug}.html">${esc(c.name.replace(' Tools', ''))}</a>`).join('')}</nav>
<div class="head-search">${searchIc}
<input id="searchHead" type="search" placeholder="Search 150 tools…" aria-label="Search tools" autocomplete="off">
<div class="search-results hidden" id="searchResults"></div></div>
</div></header>
`;
}
function foot() {
  const li = arr => arr.map(c => `<li><a href="${c.slug}.html">${esc(c.name)}</a></li>`).join('');
  return `<div class="ad"><div class="ad-box"><div><b>Advertisement</b><span>AdSense placement — in-feed / rectangle (336 × 280)</span></div></div></div>
<footer><div class="wrap"><div class="foot-grid">
<div><a class="brand" href="index.html"><span class="logo">${logoSvg}</span>Tool<em>Hub</em></a>
<p>150 free online tools for everyday work — images, PDFs, text, code, SEO, AI and more.</p></div>
<div><h4>Categories</h4><ul>${li(CATS.slice(0, 6))}</ul></div>
<div><h4>More categories</h4><ul>${li(CATS.slice(6))}</ul></div>
<div><h4>Site</h4><ul><li><a href="index.html">Home</a></li><li><a href="index.html#popular">Popular tools</a></li>
<li><a href="index.html#categories">All categories</a></li></ul></div>
</div><div class="foot-bottom"><span>© 2026 ToolHub. All tools free to use.</span>
<span>150 tools · 12 categories · No sign-up</span></div></div></footer>
<div class="toast" id="toast" role="status"></div>
<script src="assets/app.js"></script>
</body></html>
`;
}
const adBox = '<div class="ad"><div class="ad-box"><div><b>Advertisement</b><span>AdSense placement — leaderboard (728 × 90)</span></div></div></div>';

/* ---- home ---- */
const home = head('ToolHub — 150 Free Online Tools',
  'ToolHub — 150 free online tools: image, PDF, text, developer, calculator, SEO, AI and more. No sign-up, no install.',
  'index.html') + `
<div class="hero" id="top"><div class="wrap">
<h1>Free Online <span>Tools</span></h1>
<p class="sub">150 tools for images, PDF, text, code, SEO, AI and everyday work — fast, free, right in your browser. No sign-up, no install.</p>
<div class="hero-search">${searchIc}
<input id="searchHero" type="search" placeholder="Search 150 tools — try “PDF editor” or “QR”…" aria-label="Search all tools" autocomplete="off">
<div class="search-results hidden" id="searchResultsHero"></div></div>
<div class="popular"><span>Popular:</span>
${['PDF Editor', 'Background Remover', 'QR Code Generator', 'Password Generator', 'Word Counter', 'Hashtag Generator']
    .map(n => { const t = ALL.find(x => x.n === n); return `<a href="${t.slug}.html">${esc(n)}</a>`; }).join('')}</div>
<div class="hero-stats"><div><b>150</b><span>Tools</span></div><div><b>12</b><span>Categories</span></div>
<div><b>127</b><span>Working tools</span></div><div><b>100%</b><span>Free</span></div></div>
</div></div>
${adBox}
<main class="wrap">
<div class="sec-head" id="popular"><h2>Popular tools</h2><p>The tools people search for most.</p></div>
<div class="grid">${POP.map(n => card(ALL.find(t => t.n === n))).join('\n')}</div>
<div class="sec-head" id="categories"><h2>Browse by category</h2><p>Pick a category — all its tools are inside.</p></div>
<div class="grid">${CATS.map(catCard).join('\n')}</div>
<div class="why">
<div><span class="n">01</span><h3>Free, no sign-up</h3><p>Open a tool and use it straight away. No account, no email, no install.</p></div>
<div><span class="n">02</span><h3>Works on your phone</h3><p>Every tool is built mobile-first, so it runs just as well on a phone as on a PC.</p></div>
<div><span class="n">03</span><h3>One page per tool</h3><p>Each tool has its own page, so people searching Google land exactly where they need to be.</p></div>
</div>
</main>
` + foot();

/* ---- category pages ---- */
function categoryPage(c) {
  const others = CATS.filter(x => x !== c);
  return head(`${c.name} — ${c.tools.length} Free Online Tools | ToolHub`,
    `${c.desc}. ${c.tools.length} free ${c.name.toLowerCase()} on ToolHub — no sign-up, works in your browser.`,
    c.slug + '.html') + `
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <span>›</span> <b>${esc(c.name)}</b></nav>
<div class="cat-hero"><span class="cat-ic" style="background:${c.color}">${iconSvg(c.icon, '#fff', 34)}</span>
<div><h1>${esc(c.name)}</h1><p>${esc(c.desc)} · ${c.tools.length} tools</p></div></div>
<div class="grid">${c.tools.map(card).join('\n')}</div>
<div class="sec-head"><h2>Other categories</h2><p>More free tools on ToolHub.</p></div>
<div class="grid">${others.map((x, i) => catCard(x, i)).join('\n')}</div>
</main>
` + foot();
}

/* ---- tool pages ---- */
const cdn = `<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"></script>
<script>if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";</script>
`;

/* ---- description, steps and FAQ for every tool page ---- */
const CAT_USE = {
  'Image Tools': 'It is handy for social media posts, product photos, documents and everyday pictures that need a quick fix before sharing or uploading.',
  'PDF Tools': 'It saves time with office documents, assignments, forms and scanned files, without installing heavy PDF software.',
  'Text Tools': 'Writers, students and social media users use it to clean, check and reshape text in seconds.',
  'Developer Tools': 'Developers use it while building and debugging websites and apps, right in the browser with nothing to install.',
  'Calculators': 'It gives a clear answer in seconds for school, work, shopping and everyday money or date questions.',
  'Social Media Tools': 'Creators and small businesses use it to prepare posts, profiles and links that look ready to share.',
  'SEO Tools': 'Website owners use it to prepare pages that search engines can understand and show properly in results.',
  'Converters': 'It removes the guesswork from everyday conversions for study, work, travel and cooking.',
  'Security Tools': 'It helps you create and check safer details for your accounts, forms and testing work.',
  'Fun & Utility': 'It is a quick everyday helper for games, decisions, practice and small tasks on phone or PC.',
  'AI Tools': 'It helps you draft, design and create faster, then polish the result in your own words.',
  'Video & Audio Tools': 'Creators use it to prepare clips, sounds and visuals for posts, messages and projects.'
};
function toolKind(t){
  const n=t.n.toLowerCase();
  if(/recorder|scanner|speech to text/.test(n)) return 'capture';
  if(/compressor|resizer|cropper|rotator|upscaler|enhancer|remover|watermark|collage|meme|jpg|png|pdf|scanner|sign|mp4|mp3|audio|ringtone|video|gif|favicon|thumbnail|social image|barcode/.test(n) && !/generator|maker|palette/.test(n)) return 'file';
  if(/calculator|converter|validator|checker|tester|density|speed test|lookup|finder|preview/.test(n)) return 'values';
  if(/generator|maker|writer|builder|picker|wheel|dice|coin|decision|pin|password|uuid|hash|slug|lorem|fancy|ascii|emoji|username|bio|caption|hashtag|qr code|logo|invoice|signature|secret|fake|random|spin/.test(n)) return 'generate';
  return 'text';
}
function aboutSection(t){
  const c=t.cat, server=serverSet.has(t.n), kind=toolKind(t);
  const privacy = server
    ? 'This tool needs a server or API, so it will go live on the server soon; until then no fake result is shown here.'
    : (kind==='file' ? 'Your file is handled in your browser for this tool, so you can finish the job and download the result straight away.'
      : 'It runs right in your browser, so there is nothing to install and no account to create.');
  const steps = {
    file: [`Upload or choose your file in the ${t.n} panel above.`,
           'Pick the options you need, such as size, quality or pages.',
           'Press the main button, wait a moment, then download your finished file.'],
    capture: [`Allow camera or microphone access when your browser asks, then start the ${t.n}.`,
              'Record or scan, and stop when you are done.',
              'Play it back or check the result, then download or copy it.'],
    values: [`Enter your values in the ${t.n} panel above.`,
             'Choose the unit, format or option that fits your case.',
             'Read the result instantly, and copy it if you need it elsewhere.'],
    generate: [`Type your text or choose your options in the ${t.n} panel above.`,
               'Press the generate button to create your result.',
               'Copy or download the result, or generate again for a fresh version.'],
    text: [`Paste or type your text into the ${t.n} panel above.`,
           'Choose any option the tool offers, such as format or style.',
           'Copy the finished text with one tap and use it anywhere.']
  }[kind];
  const faqs = [
    [`Is the ${t.n} free to use?`, `Yes. The ${t.n} on ToolHub is completely free, with no sign-up, no email and no install needed.`],
    [`Does the ${t.n} work on a phone?`, `Yes. This page is built mobile-first, so the ${t.n} works on phones, tablets and PCs in any modern browser.`],
    server
      ? [`Why does the ${t.n} not run yet?`, `The ${t.n} needs a server or an external API, so it will be switched on when the server side goes live. The other ${c.name.toLowerCase()} on ToolHub already work in your browser.`]
      : kind==='file'
        ? [`Are my files uploaded to a server?`, `For this tool your file is processed in your own browser, and the result is downloaded directly to your device.`]
        : [`Do I need to create an account?`, `No. Open the ${t.n}, use it, and copy or download your result — no account is ever required on ToolHub.`]
  ];
  return {html: `<section class="tool-about">
<h2>About the ${esc(t.n)}</h2>
<p>${esc(t.d)}. ${CAT_USE[c.name] || ''} ${privacy}</p>
<h2>How to use the ${esc(t.n)}</h2>
<ol class="steps">${steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
<h2>${esc(t.n)} — common questions</h2>
<div class="faqs">${faqs.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<p class="about-more">Looking for something similar? Browse all <a href="${c.slug}.html">${esc(c.name)}</a> or go back to the <a href="index.html">ToolHub home page</a> to search all 150 free tools.</p>
</section>`, faqs};
}

function toolPage(t) {
  const c = t.cat;
  const related = c.tools.filter(x => x !== t).slice(0, 8);
  const about = aboutSection(t);
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebApplication', name: t.n, description: t.d, url: `${SITE_URL}/${t.slug}.html`,
        applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      { '@type': 'FAQPage', mainEntity: about.faqs.map(([q, a]) => ({
        '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  });
  const init = serverSet.has(t.n)
    ? `<div class="server-note"><h3>This tool runs on the server</h3><p>“${esc(t.n)}” needs a server or API, so it does not fake any work here. It will go live on the server soon — meanwhile, try the other free ${esc(c.name.toLowerCase())} below.</p></div>`
    : '';
  return head(`${t.n} — Free Online Tool | ToolHub`,
    `${t.d}. Use the free ${t.n} online on ToolHub — no sign-up, no install, works on phone and PC.`,
    t.slug + '.html',
    `<script type="application/ld+json">${ld}</script>\n` + cdn) + `
<main class="wrap tool-page">
<div class="tool-stage">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <span>›</span>
<a href="${c.slug}.html">${esc(c.name)}</a> <span>›</span> <b>${esc(t.n)}</b></nav>
<div class="cat-hero"><span class="cat-ic" style="background:${c.color}">${iconSvg(t.icon, '#fff', 34)}</span>
<div><h1>${esc(t.n)}</h1><p>${esc(t.d)} · ${esc(c.name)}</p></div></div>
<section class="tool-panel" id="toolPanel">${init}</section>
</div>
${adBox}
${about.html}
<div class="sec-head"><h2>More ${esc(c.name)}</h2><p>Related free tools you may also need.</p></div>
<div class="grid">${related.map(card).join('\n')}</div>
</main>
` + foot().replace('<script src="assets/app.js"></script>',
    `<script src="assets/app.js"></script>
<script src="assets/tools.js"></script>
<script>initTool(${JSON.stringify(t.n)});</script>`);
}

/* ---- assets ---- */
const extraCss = `
/* full-site additions: cards are links now, breadcrumbs, search results */
a.card{color:inherit}
nav.main a{padding:8px 10px;border-radius:9px;font-size:14px;font-weight:600;color:var(--muted);min-height:38px;display:inline-flex;align-items:center}
nav.main a:hover{background:var(--surface2);color:var(--ink)}
footer li a{display:inline-block;padding:5px 0;min-height:32px;font-size:14.5px;color:#cfe0dc}
footer li a:hover{color:#ffd166}
footer .brand{color:#fff}
.popular a{border:1.5px solid var(--line);background:var(--surface);border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:600}
.crumbs{margin:26px 0 0;font-size:14px;color:var(--muted);display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.crumbs a{color:var(--teal);font-weight:600}
.crumbs b{color:var(--ink)}
.cat-hero h1{font-size:clamp(26px,4vw,38px)}
.tool-about{max-width:760px;margin:8px 0 10px}
.tool-about h2{font-size:22px;margin-bottom:10px}
.tool-about p{color:var(--muted);margin:0 0 12px}
.tool-about a{color:var(--teal);font-weight:600}
.head-search,.hero-search{position:relative}
.search-results{position:absolute;top:calc(100% + 8px);left:0;right:0;background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);z-index:60;overflow:hidden;text-align:left}
.search-results a{display:flex;justify-content:space-between;gap:10px;padding:11px 14px;font-size:14.5px;font-weight:600}
.search-results a span{color:var(--muted);font-weight:500;font-size:13px}
.search-results a:hover{background:var(--surface2)}
.search-results .none{padding:11px 14px;color:var(--muted);font-size:14px}
.hidden{display:none!important}
.tool-about .steps{margin:0 0 18px;padding-left:22px;color:var(--muted)}
.tool-about .steps li{margin:0 0 8px}
.tool-about h2{margin-top:26px}
.tool-about h2:first-child{margin-top:8px}
.faqs details{border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px 16px;margin:0 0 10px}
.faqs summary{font-weight:700;cursor:pointer;color:var(--ink)}
.faqs p{margin:10px 0 2px}
.about-more{margin-top:16px}

`;
const appJs = `/* ToolHub shared: search + toast + copy */
var TOOL_INDEX=${JSON.stringify(ALL.map(t => [t.n, t.slug, t.cat.name]))};
var toastTimer;
function showToast(m){var t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove('show');},2600);}
function copyText(v,msg){function done(){showToast(msg||'Copied');}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(done,function(){fallback();});}else fallback();
 function fallback(){var ta=document.createElement('textarea');ta.value=v;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done();}catch(e){showToast('Copy failed');}ta.remove();}}
function wireSearch(inputId,boxId){var inp=document.getElementById(inputId),box=document.getElementById(boxId);if(!inp||!box)return;
 inp.addEventListener('input',function(){var q=inp.value.trim().toLowerCase();
  if(q.length<2){box.classList.add('hidden');box.innerHTML='';return;}
  var hits=TOOL_INDEX.filter(function(x){return (x[0]+' '+x[2]).toLowerCase().indexOf(q)>-1;}).slice(0,8);
  box.innerHTML=hits.length?hits.map(function(x){return '<a href="'+x[1]+'.html">'+x[0]+'<span>'+x[2]+'</span></a>';}).join('')
   :'<div class="none">No tool found — try “pdf”, “image” or “calculator”.</div>';
  box.classList.remove('hidden');});
 document.addEventListener('click',function(e){if(!box.contains(e.target)&&e.target!==inp)box.classList.add('hidden');});}
wireSearch('searchHead','searchResults');
wireSearch('searchHero','searchResultsHero');
`;
const toolsJs = engine + `
/* page init: every tool page opens its own panel */
function initTool(name){var p=document.getElementById('toolPanel');if(!p)return;
 if(serverSet[name])return; /* server note is already written in the page */
 if(HANDLERS[name]){HANDLERS[name](p);}
 else{p.innerHTML='<div class="server-note"><h3>This tool runs on the server</h3><p>It will go live on the server soon.</p></div>';}}
`;

/* ---- write files ---- */
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/style.css'), style + extraCss);
fs.writeFileSync(path.join(OUT, 'assets/app.js'), appJs);
fs.writeFileSync(path.join(OUT, 'assets/tools.js'), toolsJs);
fs.writeFileSync(path.join(OUT, 'index.html'), home);
for (const c of CATS) fs.writeFileSync(path.join(OUT, c.slug + '.html'), categoryPage(c));
for (const t of ALL) fs.writeFileSync(path.join(OUT, t.slug + '.html'), toolPage(t));

const urls = ['index.html', ...CATS.map(c => c.slug + '.html'), ...ALL.map(t => t.slug + '.html')];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${SITE_URL}/${u}</loc></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(JSON.stringify({
  pages: urls.length, home: 1, categories: CATS.length, tools: ALL.length,
  liveHandlers: (engine.match(/\nH\("/g) || []).length, serverTools: serverTools.length
}));
