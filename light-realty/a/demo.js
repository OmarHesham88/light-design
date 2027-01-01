// Behaviour of the static show copy (GitHub Pages has no server): light, header, saves, gallery, maps. Everything else says so.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], FILES = new Set(window.DEMO_FILES || []);
  const fileFor = (u) => {
    const x = new URL(u, "http://x"), p = decodeURI(x.pathname).replace(/^\/|\/$/g, "").replace(/\//g, "--") || "index";
    const q = [...x.searchParams].filter(([, v]) => v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}-${v}`).join("_");
    return (p + (q ? "__" + q : "")).replace(/[^a-zA-Z0-9_.-]/g, "") + ".html";
  };
  let t;
  const say = (m) => {
    let n = document.getElementById("demo-say");
    if (!n) { n = document.createElement("div"); n.id = "demo-say"; n.setAttribute("role", "status"); document.body.append(n); }
    n.textContent = m; n.classList.add("on"); clearTimeout(t); t = setTimeout(() => n.classList.remove("on"), 3200);
  };
  const FULL = "دي نسخة عرض، والخطوة دي بتشتغل في النسخة الكاملة";
  // opens a page; when that exact filter isn't in the copy, drops the last filters until one is
  window.demoGo = (u) => {
    const x = new URL(u, "http://x"), drop = ["page", "by", "sort", "max", "min", "fin", "rooms", "band", "kind", "deal"]; let cut = false;
    if (x.pathname === "/go") { x.pathname = "/property/lr-" + (x.searchParams.get("code") || "").replace(/\D/g, "").padStart(4, "0"); x.search = ""; }
    while (!FILES.has(fileFor(x.href))) { const k = drop.find((d) => x.searchParams.get(d)); if (!k) return say(x.pathname.startsWith("/property/") ? "مفيش عقار بالكود ده في نسخة العرض" : FULL); x.searchParams.delete(k); cut = true; }
    if (cut) sessionStorage.setItem("demo-note", "نسخة العرض فيها لحد فلترين مع بعض");
    location.href = fileFor(x.href) + x.hash;
  };
  const note = sessionStorage.getItem("demo-note"); if (note) { sessionStorage.removeItem("demo-note"); setTimeout(() => say(note), 600); }

  addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='/']"); if (a) { e.preventDefault(); return demoGo(a.getAttribute("href")); }
    if (document.documentElement.dataset.site) return; // the homepage runs its own script
    const b = e.target.closest("button"); if (!b || b.hasAttribute("popovertarget")) return;
    if (b.closest(".room-stage, [data-light-switch]")) return light(true);
    if (b.closest("[data-live]")) return; // these run the real forms (add.mjs)
    if (b.dataset.viewPick) { localStorage.setItem("lr-view", b.dataset.viewPick); return view(); }
    const code = (b.getAttribute("aria-label") || "").match(/^(?:احفظ|شيل) (LR-\d+)/)?.[1]; if (code) return save(code);
    const shot = (b.getAttribute("aria-label") || "").match(/^صورة (\d+)$/); if (shot) return photo(b, +shot[1] - 1);
    if (b.closest(".lrm")) return;
    if (b.dataset.step) { const r = b.parentElement.querySelector("[tabindex]"); return r.scrollBy({ left: -b.dataset.step * r.clientWidth, behavior: "smooth" }); }
    e.preventDefault(); say(FULL);
  }, true);
  if (!document.documentElement.dataset.site) addEventListener("submit", (e) => { if (e.target.closest("[data-live]")) return; e.preventDefault(); const c = e.target.elements.code; c ? demoGo("/go?code=" + encodeURIComponent(c.value)) : say(FULL); }, true);

  function view() { const v = localStorage.getItem("lr-view") || "m"; document.documentElement.setAttribute("data-view", v); $$("[data-view-pick]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.viewPick === v)); }
  view();

  // the same switch as components/LightSwitch.tsx
  function light(flip) {
    const h = document.documentElement;
    if (flip) { const v = h.dataset.theme === "dark" ? "light" : "dark"; h.dataset.theme = v; try { localStorage.setItem("lr-theme", v); } catch { /* this visit only */ } dispatchEvent(new Event("lr-theme")); }
    $$("[data-light-switch]").forEach((b) => b.setAttribute("aria-checked", h.dataset.theme !== "dark"));
  }
  if (!document.documentElement.dataset.site) light();

  const read = () => { try { return JSON.parse(localStorage.getItem("lr-saved") || "[]"); } catch { return []; } };
  function paint() {
    const s = read();
    $$("button[aria-label]").forEach((b) => { const c = b.getAttribute("aria-label").match(/^(?:احفظ|شيل) (LR-\d+)/)?.[1]; if (!c) return; const on = s.includes(c); b.setAttribute("aria-pressed", on); b.querySelector("svg")?.setAttribute("fill", on ? "currentColor" : "none"); });
  }
  function save(c) { const s = read(); localStorage.setItem("lr-saved", JSON.stringify(s.includes(c) ? s.filter((x) => x !== c) : [c, ...s].slice(0, 50))); paint(); say(s.includes(c) ? "اتشال من المحفوظة" : "اتحفظ على جهازك"); }
  function photo(b, i) {
    const row = b.parentElement, box = row.parentElement;
    $$(":scope > img", box).forEach((m, n) => { for (const c of ["scale-100", "opacity-100"]) m.classList.toggle(c, n === i); for (const c of ["scale-105", "opacity-0"]) m.classList.toggle(c, n !== i); });
    $$("button", row).forEach((x, n) => { x.setAttribute("aria-pressed", n === i); x.classList.toggle("ring-2", n === i); x.classList.toggle("ring-glow", n === i); x.classList.toggle("opacity-60", n !== i); });
    row.lastElementChild.textContent = `${i + 1} / ${row.children.length - 1}`;
  }

  // the viewing days, counted from today (components/LeadForm.tsx, TimePick)
  $$("[data-day]").forEach((n) => { if (n.dataset.day > 1) n.textContent = new Date(Date.now() + n.dataset.day * 864e5).toLocaleDateString("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long" }).replace("،", ""); });

  // header pills turn light over light sections, as on the real site
  const header = document.querySelector("header.sticky");
  if (header) {
    const tone = () => { const el = document.elementFromPoint(innerWidth / 2, header.getBoundingClientRect().bottom + 8); header.toggleAttribute("data-top", scrollY < 24); header.toggleAttribute("data-light", !!el && !el.closest("[data-night]")); };
    addEventListener("scroll", tone, { passive: true }); addEventListener("resize", tone); addEventListener("load", tone); tone();
  }

  // saved page: the cards of the saved codes, taken from their own pages
  if (/\/saved(\.html)?$/.test(location.pathname) && read().length) Promise.all(read().map((c) => fetch(`property--${c.toLowerCase()}.html`).then((r) => (r.ok ? r.text() : "")).then((h) => ({ c, d: h && new DOMParser().parseFromString(h, "text/html") })))).then((all) => {
    const ul = document.createElement("div"); ul.className = "demo-saved";
    for (const { c, d } of all) if (d) { const a = document.createElement("a"); a.href = `property--${c.toLowerCase()}.html`; a.textContent = `${d.querySelector("h1")?.textContent || c}`; const s = document.createElement("small"); s.textContent = c; a.append(s); ul.append(a); }
    const empty = $$("main h2, main p").find((x) => x.textContent.includes("مفيش عقارات محفوظة")); (empty?.closest("section, [data-empty]") || empty?.parentElement)?.replaceWith(ul); if (!ul.isConnected) document.querySelector("main").append(ul);
  });

  // the site's own map file; the popups' links are site paths, so the click handler above opens them
  $$("[data-map]").forEach((el) => {
    const { data, ...opts } = JSON.parse(el.dataset.map); el.textContent = "";
    new IntersectionObserver(([e], see) => { if (!e.isIntersecting) return; see.disconnect(); import("../map/lr-map.js").then((m) => m.mountMap(el, data, opts)).catch(() => { el.textContent = "الخريطة مش بتشتغل على المتصفح ده"; }); }, { rootMargin: "300px" }).observe(el);
  });
  paint();
})();
