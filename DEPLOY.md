# Deploy plan (26 Dec 2026)
1. GitHub: create a new repo "toolhub" on the alriyaan account (public or private; private also works with Hostinger Git if an SSH deploy key is added; public is simpler).
2. Push: cd ~/workspace/multi-tool-site && git remote add origin git@github.com:alriyaan/toolhub.git && GIT_SSH_COMMAND="ssh -i /home/hatch/.ssh/id_ed25519 -o IdentitiesOnly=yes" git push -u origin main
3. Hostinger hPanel: Websites > Add Website > free subdomain (hostingersite.com) or claim a free domain if available, no money spent. Name related to tools, e.g. toolhub.
4. hPanel > Advanced > Git: repo URL git@github.com:alriyaan/toolhub.git, branch main, directory public_html, auto-deployment ON (webhook).
5. When the domain is ready: grep -rl friendly-brown-grouse-42.hostingersite.com . | xargs sed -i 's|https://friendly-brown-grouse-42.hostingersite.com|https://REAL-DOMAIN|g' then commit+push and verify the live update via auto-deploy.
6. Live verify: home, Popular names, category page, tool page.
