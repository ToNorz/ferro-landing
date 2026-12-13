// Ferro landing page: live release and star data from GitHub's public API.
// Everything works without this script; it only makes links more direct and
// fills in numbers. Responses are cached for an hour to stay well inside
// GitHub's unauthenticated rate limit (60 requests per hour per visitor).

(() => {
  const REPO = "ToNorz/ferro";
  const API = `https://api.github.com/repos/${REPO}`;
  const TTL = 60 * 60 * 1000;

  // `stale(v)` says a cached response is out of date however recent it is.
  async function cached(key, url, stale = () => false) {
    try {
      const hit = JSON.parse(localStorage.getItem(key) || "null");
      if (hit && Date.now() - hit.t < TTL && !stale(hit.v)) return hit.v;
    } catch {}
    const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    const v = await res.json();
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch {}
    return v;
  }

  const compact = (n) =>
    n < 1000 ? String(n) : `${(n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\.0$/, "")}k`;

  const mb = (bytes) => `${Math.round(bytes / 1e6)} MB`;

  // Stars
  cached("ferro:repo", API)
    .then((repo) => {
      const n = repo.stargazers_count;
      if (typeof n !== "number") return;
      document.querySelectorAll("[data-stars]").forEach((el) => {
        el.textContent = compact(n);
        el.hidden = false;
        el.setAttribute("aria-label", `${n} stars`);
      });
    })
    .catch(() => {});

  // "v0.5.0" → [0, 5, 0], for comparing versions.
  const parts = (tag) => (String(tag).match(/\d+/g) || []).map(Number);
  const older = (a, b) => {
    const [x, y] = [parts(a), parts(b)];
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0);
    }
    return false;
  };
  // The version this page was published with. A cached release older than that was saved
  // before the latest release came out, so ask GitHub again rather than show it.
  const published = document.querySelector("[data-version]")?.textContent.trim();

  // Latest release: point Download straight at the .dmg and show version and size
  cached("ferro:release", `${API}/releases/latest`, (rel) => !!published && older(rel.tag_name, published))
    .then((rel) => {
      const tag = rel.tag_name;
      const dmg = (rel.assets || []).find((a) => /arm64\.dmg$/.test(a.name));

      if (tag) {
        document.querySelectorAll("[data-version]").forEach((el) => (el.textContent = tag));
        document.querySelectorAll("[data-release-link]").forEach((el) => (el.href = rel.html_url));
      }
      if (dmg) {
        document.querySelectorAll("[data-download]").forEach((el) => (el.href = dmg.browser_download_url));
        document.querySelectorAll("[data-dmg-name]").forEach((el) => (el.textContent = dmg.name));
        const size = document.querySelector("[data-size]");
        if (size) size.textContent = `${tag} · ${mb(dmg.size)} download`;
      }
    })
    .catch(() => {});

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.parentElement.querySelector("code");
      const text = [...code.childNodes]
        .map((n) => (n.nodeType === 1 && n.classList.contains("c-dim") ? "" : n.textContent))
        .join("")
        .replace(/[ \t]+$/gm, "");
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Press ⌘C";
        const range = document.createRange();
        range.selectNodeContents(code);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
      }
      setTimeout(() => (btn.textContent = "Copy"), 1600);
    });
  });

  // Hairline under the nav once the page scrolls
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
