{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const small = innerWidth < 900;
const gsap = window.gsap, ST = window.ScrollTrigger;
gsap.registerPlugin(ST);
ST.config({ ignoreMobileResize: true });

/* Real listings from the database (live, 2026-12-24). Rentals have no price in the posts. */
const KIND = { apartment: "شقة", villa: "فيلا", duplex: "دوبلكس", roof: "روف", studio: "ستوديو", office: "مكتب إداري", shop: "محل", land: "أرض", building: "عمارة", chalet: "شاليه" };
const FIN = { lux: "سوبر لوكس", none: "بدون تشطيب", semi: "نص تشطيب", full: "تشطيب كامل", furnished: "مفروش" };
const L = [
  { c: "LR-0006", deal: "sale", kind: "apartment", t: "شقة 130م في فيلا بالحي الثالث", a: 130, p: 2850000, d: "الحي الثالث", city: "بني سويف الجديدة", fl: "الثالث", fin: "lux", img: "home/img/c-LR-0006-0.webp" },
  { c: "LR-0005", deal: "sale", kind: "apartment", t: "شقة 115م في الحي الثالث", a: 115, p: 1552500, d: "الحي الثالث", city: "بني سويف الجديدة", fl: "الثاني", r: 3, fin: "none" },
  { c: "LR-0069", deal: "sale", kind: "apartment", t: "شقة 100م في مقبل", a: 100, p: 1500000, d: "مقبل", city: "بني سويف", fl: "الخامس", fin: "lux" },
  { c: "LR-0068", deal: "sale", kind: "apartment", t: "شقة 80م في مقبل", a: 80, p: 1000000, d: "مقبل", city: "بني سويف", fl: "الخامس", fin: "lux" },
  { c: "LR-0004", deal: "sale", kind: "villa", t: "فيلا 276م قدام الخدمات", a: 276, p: 3900000, d: "", city: "بني سويف الجديدة", fin: "none" }, // its only photos show an unfinished shell, so it gets the plate card
  { c: "LR-0067", deal: "sale", kind: "apartment", t: "شقة 170م", a: 170, p: 2805000, d: "", city: "بني سويف", fl: "السابع", r: 3, fin: "none" },
  { c: "LR-0041", deal: "sale", kind: "apartment", t: "شقة 73م سوبر لوكس", a: 73, p: 930000, d: "", city: "بني سويف", fl: "الثالث", fin: "lux" },
  { c: "LR-0003", deal: "rent", kind: "office", t: "شقتين إداري 280م في مقبل", a: 280, d: "مقبل", city: "بني سويف", fl: "الرابع", r: 8 },
  { c: "LR-0001", deal: "rent", kind: "office", t: "شقة إداري على كورنيش النيل", d: "كورنيش النيل", city: "بني سويف", fl: "التاسع", r: 3 },
  { c: "LR-0070", deal: "rent", kind: "apartment", t: "شقة للإيجار في مقبل", d: "مقبل", city: "بني سويف", r: 3, fin: "lux" },
];
const KEY = '<svg viewBox="0 0 40 64" aria-hidden="true"><path fill="#e9b872" fill-rule="evenodd" d="M20 1.5 L36.5 18 Q38 19.5 36.5 21 L25 32.5 V56 L20 61 H15 V48 H19 V44 H15 V32.5 L3.5 21 Q2 19.5 3.5 18 Z"/></svg>';
const STAR = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 0Q12.4 9.6 22 11Q12.4 12.4 11 22Q9.6 12.4 0 11Q9.6 9.6 11 0Z"/></svg>';
const num = (n) => n.toLocaleString("en-US");
// one rule everywhere: a million and up shows in millions (2 decimals); the sheet and listing page keep the exact figure
const fmt = (n) => n >= 1e6 ? (+(n / 1e6).toFixed(2) + "<small> مليون</small>") + "<small> ج.م</small>" : num(n) + "<small> ج.م</small>";
const WA = "201034267264";
let HOME = null; // the live feed, inside the Next site only
const SITE = document.documentElement.dataset.site === "next"; // inside the Next site, cards open the real listing page
if (SITE) {
  const go = (el, href) => { el.href = href; el.removeAttribute("target"); };
  go($(".nav-cta"), "/list-your-property"); go($(".pill-cta"), "/list-your-property"); go($("#emptyAsk"), "/request"); $("#emptyAsk").removeAttribute("target");
  $("#ownersCta").insertAdjacentHTML("beforebegin", '<a class="btn gold" href="/list-your-property" data-hover>اعرض عقارك</a> ');
  $("#ownersCta").className = "btn ghost";
  $("#partnersCta").insertAdjacentHTML("beforebegin", '<a class="btn gold" href="/partners" data-hover>شوف نظام المكاتب</a> ');
  go($("#partnersCta"), "/login"); $("#partnersCta").className = "btn ghost"; $("#partnersCta").textContent = "عندك حساب؟ ادخل";
  $('.nav a[href="#how"]').insertAdjacentHTML("afterend", '<a href="/map" data-hover>الخريطة</a>');
}
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

const track = $("#track");
// line icons per kind, same as the inner pages
const HOUSE = "M4 20V10l8-6 8 6v10h-5v-6H9v6z", TOWER = "M6 21V3h12v18M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M4 21h16";
const ICON = { villa: HOUSE, chalet: HOUSE, duplex: HOUSE, office: TOWER, building: TOWER, shop: "M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M10 20v-6h4v6", land: "M3 17l5-9 4 6 3-4 6 7zM3 20h18" };
const icon = (k) => `<svg class="k-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k] || "M5 21V5h14v16M8 8h3M13 8h3M8 12h3M13 12h3M8 16h3M13 16h3M3 21h18"}"/></svg>`;
// the site's homepage: how the stock spreads over places, kinds and prices, then one row of listings from each
function renderHome() {
  const s = HOME.shelves[deal], max = (list) => Math.max(1, ...list.map((x) => x.n)), by = Object.fromEntries(L.map((x) => [x.c, x]));
  const all = (t) => `<a class="more" href="/${deal}?by=${t}">الكل</a>`;
  $("#shares").hidden = !s.n;
  $("#shares").innerHTML = `
    <section><h3>المكان ${all("place")}</h3><ul class="by-place">${s.places.map((x) => `<li><a href="${x.href}"><span>${esc(x.title)}</span><i style="--w:${x.n / max(s.places)}"></i><b>${x.n}</b></a></li>`).join("")}</ul></section>
    <section><h3>النوع ${all("kind")}</h3><ul class="by-kind">${s.kinds.map((x) => `<li><a href="${x.href}">${icon(x.k)}<span>${esc(x.title)}</span><b>${x.n}</b></a></li>`).join("")}</ul></section>
    <section><h3>السعر ${all("price")}</h3><ul class="by-price">${s.prices.map((x) => `<li><a href="${x.href}"><b>${x.n}</b><i style="--h:${x.n / max(s.prices)}"></i><span>${esc(x.title)}</span></a></li>`).join("")}</ul></section>`;
  track.className = "shelves";
  track.innerHTML = s.groups.map((g) => `<section class="shelf"><header><h3>${esc(g.title)}</h3><a class="more" href="${g.href}">شوف الكل (${g.n})</a></header><div class="track">${g.rows.map((c) => cardHtml(by[c])).join("")}</div></section>`).join("")
    + (s.n ? `<a class="btn gold all-go" href="/${deal}" data-hover>شوف كل العقارات ${deal === "sale" ? "للبيع" : "للإيجار"} (${s.n})</a>` : "");
  $("#empty").hidden = !!s.n;
}
// the deal and the district have their own places on the card
const short = (x) => { const s = x.t.replace(/ (للبيع|للإيجار)/, ""); return (x.d && s.replace(new RegExp(` (في|فى|ب)?\\s*${x.d}$`), "")) || s; };
function cardHtml(x) {
    const facts = [x.a && `${num(x.a)} م²`, x.r && (x.r === 1 ? "غرفة واحدة" : x.r === 2 ? "غرفتين" : `${x.r} ${x.r > 10 ? "غرفة" : "غرف"}`), x.fin && FIN[x.fin]].filter(Boolean).join(" · ");
    const media = x.img
      ? `<img src="${x.img}" alt="${esc(x.t)}" loading="lazy" width="400" height="300"${x.pos ? ` style="object-position:${x.pos}"` : ""}>`
      : `<span class="plate">${icon(x.kind)}${x.a ? `<b>${num(x.a)} م²</b>` : ""}<span>${KIND[x.kind]}</span></span>`;
    const open = SITE ? `href="/property/${x.c.toLowerCase()}"` : `href="#" data-sheet="${x.c}"`;
    return `<article class="card">
      <a class="c-link" ${open} aria-label="${esc(x.t)}"></a>
      <div class="c-media">${media}</div>
      ${SITE ? `<button type="button" class="c-save" data-save="${x.c}" aria-pressed="${saved().includes(x.c)}" aria-label="احفظ ${x.c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button>` : ""}
      <div class="c-body"><p class="c-price">${x.p ? fmt(x.p) : "السعر عند الطلب"}${x.p && x.deal === "rent" ? "<small> / شهر</small>" : ""}</p><h3>${esc(short(x))}</h3><p class="c-facts">${esc(facts)}</p><p class="c-foot"><span>${esc(x.d || x.city)}</span><span dir="ltr">${x.c}</span></p></div>
    </article>`;
}
function renderCards(list) {
  track.innerHTML = list.map(cardHtml).join("");
  $("#empty").hidden = !!list.length;
}
if (SITE) track.classList.add("loading"); else renderCards(L.filter((x) => x.deal === "sale")); // "بيع" starts pressed
// inside the Next site the cards and counts come live from the database; the inline list stays as the standalone fallback
let fillSearch = null;
const MAXES = { sale: [1e6, 2e6, 3e6, 4e6, 5e6], rent: [3000, 5000, 10000, 20000] };
if (SITE) fetch("home-listings.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((data) => {
  if (!data?.rows?.length) throw new Error("no rows");
  HOME = data; L.splice(0, L.length, ...data.rows);
  // search box: every city and district with its live count; it opens the real results page
  fillSearch = () => {
  const sel = $("#q-area"), was = sel.value, n = (x) => x.n[deal]; sel.length = 1; // "كل المناطق" stays first
  sel.insertAdjacentHTML("beforeend", data.cities.filter(n).map((c) => `<optgroup label="${esc(c.name)}"><option value="/${c.slug}">كل ${esc(c.name)} (${n(c)})</option>${c.districts.filter(n).map((d) => `<option value="/${c.slug}/${d.slug}">${esc(d.name)} (${n(d)})</option>`).join("")}</optgroup>`).join(""));
  const kind = $("#q-kind"), wasK = kind.value; kind.length = 1;
  kind.insertAdjacentHTML("beforeend", data.kinds.filter(n).sort((a, b) => n(b) - n(a)).map((k) => `<option value="${k.k}">${esc(k.name)} (${n(k)})</option>`).join(""));
  const max = $("#q-max"); max.length = 1;
  max.insertAdjacentHTML("beforeend", MAXES[deal].map((m) => `<option value="${m}">${m >= 1e6 ? m / 1e6 + " مليون" : num(m)} ج.م</option>`).join(""));
  sel.value = was; kind.value = wasK; // keep the choice when the other deal has it too
  if (sel.selectedIndex < 0) sel.selectedIndex = 0; if (kind.selectedIndex < 0) kind.selectedIndex = 0;
  };
  fillSearch();
  track.classList.remove("loading"); runSearch(false);
}).catch(() => { track.classList.remove("loading"); runSearch(false); });
// in the Next site the search box goes to the full results page (with counts, filters and pages)
function siteSearch() {
  const area = $("#q-area").value, path = area[0] === "/" ? area : `/${deal}`, k = $("#q-kind").value, m = $("#q-max");
  const q = new URLSearchParams({ ...(path === `/${deal}` ? {} : { deal }), ...(k && k !== "أي نوع" ? { kind: k } : {}), ...(m.selectedIndex > 0 ? { max: m.value } : {}) });
  demoGo(`${path}?${q}`);
}

/* area options come from the listings themselves */
const areas = [...new Set(L.flatMap((x) => [x.d, x.city]).filter(Boolean))];
$("#q-area").insertAdjacentHTML("beforeend", areas.map((a) => `<option>${esc(a)}</option>`).join(""));

/* districts marquee (district names from the database) */
const D = ["الحي الثالث", "مقبل", "كورنيش النيل", "الأباصيري", "بيت الوطن", "وسط البلد", "الحي العاشر", "الحي الثامن", "بني سويف الجديدة"];
const mq = $("#mq");
mq.innerHTML = D.map((d, i) => `<span class="${i % 2 ? "" : "f"}">${d}</span>${STAR}`).join("");
mq.parentElement.appendChild(mq.cloneNode(true)).removeAttribute("id");

/* statement: words light up while you scroll */
const big = $("#big");
const KEYW = ["بنراجعه", "مندوبنا", "متفق", "الصفقة", "تتم."];
big.innerHTML = big.textContent.trim().split(/\s+/).map((w) => `<span class="sw${KEYW.some((k) => w.includes(k)) ? " key" : ""}">${w}</span>`).join(" ");
const words = $$(".sw", big);

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on("scroll", ST.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const goTo = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }));
const nav = $("#nav"), menuBtn = $("#menuBtn");
const closeMenu = () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); };
menuBtn.addEventListener("click", () => { const o = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); });

/* ---------- header: hide on the way down, back on the way up ---------- */
const top = $("#top"); let lastY = 0;
const onScrollY = (y) => { top.classList.toggle("hide", y > lastY && y > 200 && !nav.classList.contains("open")); lastY = y; };
if (lenis) lenis.on("scroll", ({ scroll }) => onScrollY(scroll)); else addEventListener("scroll", () => onScrollY(scrollY), { passive: true });

/* ---------- cursor ---------- */
const P = { x: innerWidth / 2, y: innerHeight / 2, moved: 0 };
addEventListener("pointermove", (e) => { P.x = e.clientX; P.y = e.clientY; P.moved = performance.now(); }, { passive: true });
if (fine) {
  const cur = $("#cursor");
  const cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { cx(e.clientX); cy(e.clientY); }, { passive: true });
  document.addEventListener("pointerover", (e) => cur.classList.toggle("on", !!e.target.closest("[data-hover],button,select,a")));
}

/* ---------- hero WebGL: the house at night, your cursor is the light (plain WebGL, no library) ---------- */
const hero = $("#hero"), canvas = $("#gl");
const S = { mouse: [0.6, 0.55], light: 0, scrollLight: 0, on: false, reveal: 0, text: 1, visible: true };

const VERT = `attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;
const FRAG = `
precision highp float;
uniform sampler2D uTex, uLit, uMask; uniform vec2 uRes, uImg, uMouse; uniform float uLight, uTime, uReveal, uText;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
vec2 cover(vec2 uv){ float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  vec2 s = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.); return (uv - .5) * s + vec2(rs < 1. ? .36 : .5, .5); } // portrait: keep the building in frame
void main(){
  vec2 uv = vUv; vec2 m = uMouse; float asp = uRes.x / uRes.y;
  float zoom = 1.08 - uLight * .05;
  vec2 tuv = cover((uv - .5) / zoom + .5 + (m - .5) * vec2(-.018, -.012));
  float ed = length(uv - .5);
  vec2 off = (uv - .5) * .002 * ed;
  vec3 night = vec3(texture2D(uTex, tuv + off).r, texture2D(uTex, tuv).g, texture2D(uTex, tuv - off).b);
  vec3 lit = vec3(texture2D(uLit, tuv + off).r, texture2D(uLit, tuv).g, texture2D(uLit, tuv - off).b);
  // mask: r = order in which this window switches on (times coverage), g = coverage
  vec2 mk = texture2D(uMask, tuv).rg;
  float id = mk.r / max(mk.g, .004);
  float on = mk.g * smoothstep(id - .03, id + .004, uLight * .94); // ids of 1.0 never reach: those flats stay dark
  float spill = smoothstep(0., 1., uLight) * (1. - mk.g);
  vec3 base = mix(night, lit, clamp(on + spill, 0., 1.));
  vec2 d = (uv - m) * vec2(asp, 1.);
  float spot = smoothstep(.30, 0., length(d)); spot = spot * spot * (3. - 2. * spot);
  float t = clamp((uv.y - m.y) / max(1.08 - m.y, .05), 0., 1.);
  float w = mix(.11, .025, t);
  float beam = step(1., asp) * smoothstep(w, 0., abs((uv.x - m.x) * asp + t * .10)) * smoothstep(m.y - .02, m.y + .10, uv.y) * (1. - t * .55);
  beam *= noise(vec2((uv.x - m.x) * asp * 22. + t * 4., uTime * .2)) * .7 + .3;
  vec3 col = base + base * vec3(1., .8, .58) * spot * 1.6 * (1. - uLight * .6);
  col += vec3(1., .78, .48) * beam * .30 * (1. - uLight * .85);
  col *= mix(1., smoothstep(1.2, .2, ed * 1.3), .65 * (1. - uLight * .7));
  col *= 1. - .55 * (.45 + .55 * uLight) * uText * smoothstep(.45, .9, uv.x) * smoothstep(.1, .5, uv.y);
  col += (hash(uv * uRes + fract(uTime * 7.) * 91.) - .5) * .045;
  float open = uReveal * .58;
  float slit = smoothstep(open, open - .06, abs(uv.y - .5));
  float edge = smoothstep(.012, 0., abs(abs(uv.y - .5) - open)) * (1. - uReveal) * step(.001, uReveal);
  gl_FragColor = vec4(col * slit + vec3(1., .82, .55) * edge * 1.4, 1.);
}`;
const PVERT = `
attribute vec3 aSeed; uniform float uTime, uPx, uLight, uReveal; uniform vec2 uMouse, uRes; varying float vA;
void main(){
  float s = aSeed.z; vec2 p = aSeed.xy;
  p.y = fract(p.y + uTime * .006 * (.4 + s));
  p.x += sin(uTime * .25 + s * 40.) * .012;
  float asp = uRes.x / uRes.y;
  float near = smoothstep(.32, 0., length((p - uMouse) * vec2(asp, 1.)));
  float inBeam = smoothstep(.1, 0., abs(p.x - uMouse.x) * asp) * step(uMouse.y, p.y);
  vA = (.04 + near * .95 + inBeam * .35 + uLight * .16) * (.35 + s * .65) * uReveal;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
  gl_PointSize = (1.2 + s * 2.8) * uPx * (1. + near * .8);
}`;
const PFRAG = `precision mediump float; varying float vA;
void main(){ float a = smoothstep(.5, 0., length(gl_PointCoord - .5)) * vA; gl_FragColor = vec4(vec3(1., .84, .58) * a, a); }`;

function initGL(img, extra) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return false;
  try {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const program = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const quad = program(VERT, FRAG), dust = program(PVERT, PFRAG);
    const loc = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
    const uq = loc(quad, ["uTex", "uLit", "uMask", "uRes", "uImg", "uMouse", "uLight", "uTime", "uReveal", "uText"]);
    const ud = loc(dust, ["uRes", "uMouse", "uLight", "uTime", "uReveal", "uPx"]);

    const qbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const N = small ? 160 : 420, seeds = new Float32Array(N * 3).map(Math.random);
    const dbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(quad, "aPos"), aSeed = gl.getAttribLocation(dust, "aSeed");

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); // the mask holds data, not colour
    [img, ...extra].forEach((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    });

    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.75);
    const size = () => { canvas.width = Math.round(hero.clientWidth * dpr); canvas.height = Math.round(hero.clientHeight * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
    size(); new ResizeObserver(size).observe(hero);
    new IntersectionObserver(([e]) => (S.visible = e.isIntersecting)).observe(hero);

    let hovering = false;
    hero.addEventListener("pointerenter", () => (hovering = true));
    hero.addEventListener("pointerleave", () => (hovering = false));
    const tgt = [0.6, 0.55];
    let frame = 0, idle = true;
    const draw = (time) => {
      idle = !fine || !hovering || performance.now() - P.moved > 3500;
      if (idle) { tgt[0] = 0.56 + 0.2 * Math.cos(time * 0.35); tgt[1] = 0.5 + 0.16 * Math.sin(time * 0.5); }
      else { const r = hero.getBoundingClientRect(); tgt[0] = (P.x - r.left) / r.width; tgt[1] = 1 - (P.y - r.top) / r.height; }
      const k = idle ? 0.03 : 0.09;
      S.mouse[0] += (tgt[0] - S.mouse[0]) * k; S.mouse[1] += (tgt[1] - S.mouse[1]) * k;
      const goal = Math.max(S.scrollLight, S.on ? 1 : 0);
      S.light += (goal - S.light) * (goal > S.light && S.on ? 0.018 : 0.06); // the switch walks the windows on one by one
      const W = canvas.width, H = canvas.height;
      gl.disable(gl.BLEND); gl.useProgram(quad);
      gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1i(uq.uTex, 0); gl.uniform1i(uq.uLit, 1); gl.uniform1i(uq.uMask, 2); gl.uniform2f(uq.uRes, W, H); gl.uniform2f(uq.uImg, img.naturalWidth, img.naturalHeight);
      gl.uniform2f(uq.uMouse, S.mouse[0], S.mouse[1]); gl.uniform1f(uq.uLight, S.light); gl.uniform1f(uq.uTime, time); gl.uniform1f(uq.uReveal, S.reveal); gl.uniform1f(uq.uText, S.text);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(aPos);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(dust);
      gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); gl.enableVertexAttribArray(aSeed); gl.vertexAttribPointer(aSeed, 3, gl.FLOAT, false, 0, 0);
      gl.uniform2f(ud.uRes, W, H); gl.uniform2f(ud.uMouse, S.mouse[0], S.mouse[1]); gl.uniform1f(ud.uLight, S.light);
      gl.uniform1f(ud.uTime, time); gl.uniform1f(ud.uReveal, S.reveal); gl.uniform1f(ud.uPx, dpr);
      gl.drawArrays(gl.POINTS, 0, N);
      gl.disableVertexAttribArray(aSeed);
    };
    draw(0);
    gsap.ticker.add((time) => { if (S.visible && !(idle && S.light < 0.01 && (frame++ & 1))) draw(time); }); // idle and dark: every second frame
  } catch (e) { console.warn("WebGL hero off:", e.message); return false; }
  document.documentElement.classList.add("gl-on");
  return true;
}

/* ---------- loader waits only for the hero picture ---------- */
const lbar = $("#lbar"), lcount = $("#lcount");
// AVIF is far lighter; a phone that can't read it gets the WebP next to it
const pic = (src) => { const im = new Image(); im.p = new Promise((res) => { im.onload = res; im.onerror = () => { im.onerror = res; im.src = src.replace(".avif", ".webp"); }; }); im.src = src; return im; };
const heroImg = pic("home/img/hero-night.avif"), litImg = pic("home/img/hero-lit.avif"), maskImg = pic("home/img/hero-mask.avif");
const loaded = Promise.all([heroImg.p, litImg.p, maskImg.p]);
const cnt = { p: 0 };
gsap.to(cnt, { p: 100, duration: 0.9, ease: "power2.out", onUpdate: () => (lcount.textContent = Math.round(cnt.p)) });
gsap.to(lbar, { scaleX: 1, duration: 0.9, ease: "power2.out" });
const minWait = new Promise((r) => setTimeout(r, reduce ? 150 : 700));
let started = false;
const go = () => { if (started) return; started = true; intro(heroImg.naturalWidth && litImg.naturalWidth && maskImg.naturalWidth ? initGL(heroImg, [litImg, maskImg]) : false); };
Promise.all([loaded, minWait]).then(go);
setTimeout(go, 6000); // never hold the page behind the loader

function intro(gl) {
  document.documentElement.classList.add("loaded");
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.to("#loader .lmark, #loader .lcount", { opacity: 0, y: -12, duration: 0.4, ease: "power2.in" })
    .to("#loader .lline", { width: "100vw", duration: 0.6, ease: "expo.inOut" }, "<0.05")
    .to("#loader", { autoAlpha: 0, duration: 0.4, ease: "power1.out" }, ">-0.1")
    .add(() => $("#loader").remove());
  if (gl) tl.fromTo(S, { reveal: 0 }, { reveal: 1, duration: reduce ? 0.01 : 1.5, ease: "expo.inOut" }, "-=0.45");
  else S.reveal = 1;
  if (reduce) { $(".scroll-hint").hidden = true; return; } // reduced motion: text is visible as-is; scrolling doesn't light the house
  tl.addLabel("words", "-=0.9")
    .from(".h1 .w", { opacity: 0, yPercent: 40, filter: "blur(14px)", duration: 1.2, stagger: 0.1 }, "words")
    .from(".glow-pill", { scale: 0.86, opacity: 0, duration: 1.2 }, "<0.2")
    .from(".top > *", { opacity: 0, y: -20, duration: 0.8, stagger: 0.05, clearProps: "transform,opacity" }, "words")
    .from(".kicker, .tag, .hero-actions", { opacity: 0, y: 24, duration: 1, stagger: 0.08 }, "<0.3")
    .from(".search", { opacity: 0, y: 40, duration: 1.1 }, "<0.1")
    .from(".scroll-hint", { opacity: 0, duration: 1 }, "<0.3");
}

/* the site's own light: day or night theme, one key with the inner pages (src/components/LightSwitch.tsx) */
const themeBtn = $("#themeBtn"), lit = () => document.documentElement.getAttribute("data-theme") !== "dark";
const setTheme = (on, keep = true) => { document.documentElement.setAttribute("data-theme", on ? "light" : "dark"); themeBtn.setAttribute("aria-checked", on); if (keep) try { localStorage.setItem("lr-theme", on ? "light" : "dark"); } catch { /* this visit only */ } };
setTheme(lit(), false);
themeBtn.addEventListener("click", () => setTheme(!lit()));

/* the light switch */
const sw = $("#switch");
sw.addEventListener("click", () => {
  S.on = !S.on; sw.setAttribute("aria-checked", S.on);
  setTheme(S.on); // the house and the site share one light
  if (S.on) gsap.to(".scroll-hint", { opacity: 0, duration: 0.4 });
  $("#switchTxt").textContent = S.on ? "طفّي النور" : "نوّر البيت";
});

/* ---------- search filters the real listings ---------- */
let deal = "sale";
const segs = $$(".seg button");
const setDeal = (d) => { deal = d; segs.forEach((x) => { x.classList.toggle("on", x.dataset.deal === d); x.setAttribute("aria-pressed", x.dataset.deal === d); }); };
segs.forEach((b) => b.addEventListener("click", () => setDeal(b.dataset.deal)));
const kmap = { "شقة": "apartment", "فيلا": "villa", "إداري": "office" };
function runSearch(jump = true) {
  // in the Next site the page only follows the deal; the search box itself opens the full results page
  if (HOME) { renderHome(); ST.refresh(); return; }
  const area = $("#q-area").value, kind = $("#q-kind").value, maxI = $("#q-max").selectedIndex;
  const f = L.filter((x) => x.deal === deal && (area === "كل المناطق" || x.d === area || x.city === area) && (kind === "أي نوع" || x.kind === kmap[kind]) && (!maxI || !x.p || x.p <= maxI * 1e6));
  const what = [kind === "أي نوع" ? "عقار" : kind, deal === "sale" ? "للبيع" : "للإيجار", area !== "كل المناطق" && `في ${area}`, maxI && `بأقل من ${$("#q-max").value}`].filter(Boolean).join(" ");
  $("#emptyTxt").textContent = `مفيش ${what} دلوقتي.`;
  renderCards(f);
  ST.refresh();
  if (jump) goTo($("#homes").getBoundingClientRect().top + window.scrollY);
}
$("#search").addEventListener("submit", (e) => { e.preventDefault(); if (HOME) siteSearch(); else runSearch(); });
$("#emptyReset").addEventListener("click", () => { setDeal("sale"); $("#q-max").disabled = false; $("#q-area").selectedIndex = $("#q-kind").selectedIndex = $("#q-max").selectedIndex = 0; runSearch(false); });
// rentals have no prices in the posts, so the price filter only applies to sales
segs.forEach((b) => b.addEventListener("click", () => { if (fillSearch) return fillSearch(); const q = $("#q-max"); q.disabled = deal === "rent"; if (q.disabled) q.selectedIndex = 0; }));

/* listing sheet (the standalone page has no listing pages to open) */
const sheet = $("#sheet");
track.addEventListener("click", (e) => {
  const a = e.target.closest("[data-sheet]"); if (!a) return;
  e.preventDefault();
  const x = L.find((l) => l.c === a.dataset.sheet);
  const place = [x.d, x.city].filter(Boolean).join("، ");
  const facts = [[ "المساحة", x.a && `${num(x.a)} م²`], ["الغرف", x.r], ["الدور", x.fl], ["التشطيب", x.fin && FIN[x.fin]], ["المنطقة", place]].filter((f) => f[1]);
  $("#sheetBody").innerHTML = `${x.img ? `<img src="${x.img}" alt="${esc(x.t)}">` : `<div class="sh-plate">${KEY}<span>${x.a ? num(x.a) : esc(KIND[x.kind] || "")}${x.a ? "<small>متر مربع</small>" : ""}</span></div>`}
    <p class="eyebrow">${x.deal === "sale" ? "للبيع" : "للإيجار"} · <span dir="ltr">${x.c}</span></p>
    <h3 id="sheetTitle" tabindex="-1">${esc(x.t)}</h3><p class="sh-price">${x.p ? num(x.p) + "<small> ج.م</small>" : "<small>السعر عند الطلب</small>"}</p>
    <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <p class="muted">بنراجع كل عقار قبل ما يتعرض، والمعاينة مع مندوب من عندنا.</p>
    <a class="btn gold" href="${wa(`أهلا، عايز أحجز معاينة للعقار ${x.c}`)}" target="_blank" rel="noopener">احجز معاينة على واتساب</a>`;
  sheet.showModal(); $("#sheetTitle").focus();
});
sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest(".sh-close")) sheet.close(); });

$$('a[href^="#"]:not([data-sheet])').forEach((a) => a.addEventListener("click", (e) => {
  const el = $(a.getAttribute("href")); if (!el) return;
  e.preventDefault(); closeMenu();
  if (a.dataset.deal) { setDeal(a.dataset.deal); runSearch(false); }
  goTo(el.getBoundingClientRect().top + window.scrollY);
}));

/* ---------- scroll scenes ---------- */
const mm = gsap.matchMedia();

// hero: the frame opens and scrolling switches the house on
mm.add({ motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  if (ctx.conditions.still) { S.scrollLight = 0.35; hero.style.clipPath = "none"; return; }
  const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "+=110%", pin: true, scrub: 0.6, anticipatePin: 1,
    onUpdate: (s) => { S.scrollLight = Math.min(1, s.progress * 1.35); S.text = Math.max(0, 1 - s.progress / 0.3); hero.classList.toggle("moving", s.progress > 0.001 && s.progress < 0.999); } } });
  tl.to(hero, { clipPath: "inset(0px round 0px)", ease: "power2.out", duration: 0.35 }, 0)
    .to(".hero-inner", { yPercent: -12, opacity: 0, filter: "blur(8px)", ease: "power1.in", duration: 0.3 }, 0)
    .to(".scroll-hint", { opacity: 0, duration: 0.2 }, 0)
    .to(hero, { "--ov": 0.15, ease: "none" }, 0.25)
    .to(".search", { y: 30, opacity: 0, ease: "power1.in", duration: 0.5 }, 0.5);
});

// statement words
ST.create({ trigger: ".statement", start: "top 75%", end: "bottom 65%", scrub: true,
  onUpdate: (s) => {
    const n = Math.round(s.progress * words.length); words.forEach((w, i) => w.classList.toggle("lit", i < n));
    const w = words[Math.max(0, n - 1)]; // the light sits on the word being read
    big.style.setProperty("--gx", w.offsetLeft + w.offsetWidth / 2 + "px");
    big.style.setProperty("--gy", w.offsetTop + w.offsetHeight / 2 + "px");
    big.style.setProperty("--go", n > 0 && n < words.length ? 1 : 0);
  } });
if (reduce) words.forEach((w) => w.classList.add("lit"));

// sunrise: day opens from the horizon as the listings arrive
const homes = $("#homes");
if (!reduce) ST.create({ trigger: homes, start: "top 85%", end: "top 15%", scrub: true,
  onUpdate: (s) => { const p = s.progress; homes.style.clipPath = p >= 1 ? "none" : `circle(${((0.18 + 0.82 * p * p) * 1.25 * Math.hypot(innerWidth, innerHeight)).toFixed(1)}px at 50% ${innerHeight}px)`; } });


// header turns light on day sections
ST.create({ trigger: homes, start: "top 70px", endTrigger: ".seam", end: "top 60px", refreshPriority: -1, toggleClass: { targets: top, className: "on-light" } });

// section reveals
if (!reduce) {
  const rv = (sel, trig, extra = {}) => gsap.from(sel, { opacity: 0, y: 48, duration: 1.3, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: trig, start: "top 80%", once: true }, ...extra });
  rv(".homes-head > *", homes);
  rv(".how h2", ".how");
  rv(".owners-txt > *", ".owners", { scrollTrigger: { trigger: ".owners", start: "top 40%", once: true } });
  rv(".p-txt > *, .feats li", ".partners");
  rv(".dash", ".partners", { y: 90, duration: 1.6 });
  gsap.from(".big", { opacity: 0, y: 40, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".statement", start: "top 85%", once: true } });
}

// steps: a line of light travels the path and switches each step on
const line = $("#pathLine"), spark = $("#spark"), steps = $$(".step"), stepsBox = $("#steps");
const len = line.getTotalLength();
line.style.strokeDasharray = len; line.style.strokeDashoffset = reduce ? 0 : len;
const marks = [0.17, 0.5, 0.83];
if (reduce) steps.forEach((s) => s.classList.add("on"));
else {
  ST.create({ trigger: stepsBox, start: "top 75%", end: "bottom 45%", scrub: 0.5, onUpdate: (s) => {
    const p = s.progress, pt = line.getPointAtLength(len * p);
    line.style.strokeDashoffset = len * (1 - p);
    spark.style.transform = `translate(${(pt.x / 1200) * stepsBox.clientWidth}px, ${pt.y}px)`;
    spark.style.opacity = p > 0.01 && p < 0.99 ? 1 : 0;
    steps.forEach((el, i) => el.classList.toggle("on", p >= marks[i] - 0.02));
  } });
  gsap.from(steps, { opacity: 0, y: 40, duration: 1.2, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: stepsBox, start: "top 85%", once: true } });
}

// owners: dusk, the band opens like a door of light
if (!reduce) {
  gsap.fromTo(".owners", { clipPath: "inset(14% 10% 14% 10% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
    scrollTrigger: { trigger: ".owners", start: "top 95%", end: "top 15%", scrub: true } });
  gsap.fromTo("#ownImg", { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".owners", start: "top bottom", end: "bottom top", scrub: true } });
}

// partner numbers count up
$$("[data-count]").forEach((el) => {
  const n = +el.dataset.count, show = (v) => (el.textContent = num(Math.round(v)));
  if (reduce) return show(n);
  const o = { v: 0 };
  gsap.to(o, { v: n, duration: 2, ease: "expo.out", onUpdate: () => show(o.v), scrollTrigger: { trigger: "#dash", start: "top 80%", once: true } });
});

// the dashboard rows switch on one by one
const rows = $$(".rows p");
if (reduce) rows.forEach((r) => r.classList.add("lit"));
else ST.create({ trigger: "#dash", start: "top 70%", once: true, onEnter: () => rows.forEach((r, i) => setTimeout(() => r.classList.add("lit"), 600 + i * 450)) });

// footer word catches your light (drifts on its own on touch screens)
const fw = $("#footWord");
$("#foot").addEventListener("pointermove", (e) => { const r = fw.getBoundingClientRect(); fw.style.setProperty("--fx", ((e.clientX - r.left) / r.width) * 100 + "%"); fw.style.setProperty("--fy", ((e.clientY - r.top) / r.height) * 100 + "%"); });
if (!reduce && !fine) { const o = { x: 0 }; gsap.to(o, { x: 100, duration: 6, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: () => fw.style.setProperty("--fx", o.x + "%") }); }

addEventListener("load", () => ST.refresh());
}

// saved list, shared with the inner pages ("lr-saved": array of codes, newest first)
function saved() { try { return JSON.parse(localStorage.getItem("lr-saved") || "[]"); } catch { return []; } }
function savedCount() {
  const n = saved().length, el = document.getElementById("savedN");
  if (el) { el.textContent = n; el.hidden = !n; }
}
savedCount();
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-save]"); if (!b) return;
  e.preventDefault();
  const c = b.dataset.save, cur = saved(), on = cur.includes(c);
  localStorage.setItem("lr-saved", JSON.stringify(on ? cur.filter((x) => x !== c) : [c, ...cur].slice(0, 50)));
  b.setAttribute("aria-pressed", String(!on)); savedCount();
});
