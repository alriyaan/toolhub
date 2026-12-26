# Deploy plan (26 Dec 2026)
1. GitHub: alriyaan account par naya repo "toolhub" banao (public ya private, Hostinger Git ke liye private bhi chalega agar SSH deploy key lagay; asan public).
2. Push: cd ~/workspace/multi-tool-site && git remote add origin git@github.com:alriyaan/toolhub.git && GIT_SSH_COMMAND="ssh -i /home/hatch/.ssh/id_ed25519 -o IdentitiesOnly=yes" git push -u origin main
3. Hostinger hPanel: Websites > Add Website > free subdomain (hostingersite.com) ya free domain claim agar available ho, paisa nahi. Naam tools se mutaliq, maslan toolhub.
4. hPanel > Advanced > Git: repo URL git@github.com:alriyaan/toolhub.git, branch main, directory public_html, auto-deployment ON (webhook).
5. Domain milte hi: grep -rl friendly-brown-grouse-42.hostingersite.com . | xargs sed -i 's|https://friendly-brown-grouse-42.hostingersite.com|https://REAL-DOMAIN|g' phir commit+push, auto-deploy se live update verify.
6. Live verify: home, Popular naam, category page, tool page.
