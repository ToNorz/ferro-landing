# Ferro landing page

Static site for [Ferro](https://github.com/ToNorz/ferro). No build step, no dependencies,
no third-party requests besides GitHub's public API.

- `index.html`, `styles.css`, `main.js`, `assets/`
- `robots.txt`, `sitemap.xml`, `llms.txt`, `site.webmanifest`, `vercel.json`: search and hosting config for
  https://ferro-vm.vercel.app. If the domain changes, update it there and in the `<head>` of
  `index.html` (canonical, Open Graph, JSON-LD).
- `main.js` reads the latest release and star count from the GitHub API (cached for an
  hour per visitor), points every **Download** button straight at the newest `-arm64.dmg`,
  and fills in the version and download size. A cached release older than the version
  written in `index.html` is ignored, so visitors see a new release as soon as the page
  that announces it is deployed. Without JS, the links fall back to `releases/latest`.
- Light and dark follow the system setting.

Preview locally: `python3 -m http.server` then open http://localhost:8000.

Deploy anywhere that serves static files (GitHub Pages, Cloudflare Pages, Netlify).
