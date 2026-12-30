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
const KIND = { apartment: "شقة", villa: "فيلا", office: "إداري" };
const FIN = { lux: "لوكس", none: "بدون تشطيب" };
const L = [
  { c: "LR-0006", deal: "sale", kind: "apartment", t: "شقة 130م في فيلا بالحي الثالث", a: 130, p: 2850000, d: "الحي الثالث", city: "بني سويف الجديدة", fl: "الثالث", fin: "lux", img: "img/c-LR-0006-0.webp" },
  { c: "LR-0004", deal: "sale", kind: "villa", t: "فيلا 276م قدام الخدمات", a: 276, p: 3900000, d: "", city: "بني سويف الجديدة", img: "img/c-LR-0004-0.webp", pos: "60% 50%" },
  { c: "LR-0005", deal: "sale", kind: "apartment", t: "شقة 115م في الحي الثالث", a: 115, p: 1552500, d: "الحي الثالث", city: "بني سويف الجديدة", fl: "الثاني", r: 3, fin: "none" },
  { c: "LR-0069", deal: "sale", kind: "apartment", t: "شقة 100م في مقبل", a: 100, p: 1500000, d: "مقبل", city: "بني سويف", fl: "الخامس", fin: "lux" },
  { c: "LR-0068", deal: "sale", kind: "apartment", t: "شقة 80م في مقبل", a: 80, p: 1000000, d: "مقبل", city: "بني سويف", fl: "الخامس", fin: "lux" },
  { c: "LR-0067", deal: "sale", kind: "apartment", t: "شقة 170م", a: 170, p: 2805000, d: "", city: "بني سويف", fl: "السابع", r: 3, fin: "none" },
  { c: "LR-0041", deal: "sale", kind: "apartment", t: "شقة 73م سوبر لوكس", a: 73, p: 930000, d: "", city: "بني سويف", fl: "الثالث", fin: "lux" },
  { c: "LR-0003", deal: "rent", kind: "office", t: "شقتين إداري 280م في مقبل", a: 280, d: "مقبل", city: "بني سويف", fl: "الرابع", r: 8 },
  { c: "LR-0001", deal: "rent", kind: "office", t: "شقة إداري على كورنيش النيل", d: "كورنيش النيل", city: "بني سويف", fl: "التاسع", r: 3 },
  { c: "LR-0070", deal: "rent", kind: "apartment", t: "شقة للإيجار في مقبل", d: "مقبل", city: "بني سويف", r: 3, fin: "lux" },
];
const KEY = '<svg viewBox="0 0 40 64" aria-hidden="true"><path fill="#e9b872" fill-rule="evenodd" d="M20 1.5 L36.5 18 Q38 19.5 36.5 21 L25 32.5 V56 L20 61 H15 V48 H19 V44 H15 V32.5 L3.5 21 Q2 19.5 3.5 18 Z"/></svg>';
const STAR = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 0Q12.4 9.6 22 11Q12.4 12.4 11 22Q9.6 12.4 0 11Q9.6 9.6 11 0Z"/></svg>';
const num = (n) => n.toLocaleString("en-US");
// millions only when exact to 2 decimals, so 2,805,000 is never shown as 2.81
const fmt = (n) => n >= 1e6 && n % 1e4 === 0 ? (n === 1e6 ? "" : num(n / 1e6)) + "<small> مليون ج.م</small>" : num(n) + "<small> ج.م</small>";
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

const track = $("#track");
function renderCards(list) {
  track.innerHTML = list.length ? list.map((x) => {
    const place = [x.d, x.city].filter(Boolean).join("، ");
    const meta = [x.a && `${num(x.a)} م²`, x.r && `${x.r} غرف`, x.fl && `الدور ${x.fl}`, x.fin && FIN[x.fin]].filter(Boolean);
    const media = x.img
      ? `<img src="${x.img}" alt="${esc(x.t)}" loading="lazy" width="900" height="1200"${x.pos ? ` style="object-position:${x.pos}"` : ""}><span class="shade"></span>`
      : `<span class="plate">${KEY}<span class="num">${x.a ? num(x.a) : KIND[x.kind]}</span>${x.a ? '<span class="unit">متر مربع</span>' : ""}</span>`;
    return `<article class="card">
      <div class="c-media">${media}<span class="chip ${x.deal}">${x.deal === "sale" ? "للبيع" : "للإيجار"}</span>
      <span class="c-over"><span class="p">${x.p ? fmt(x.p) : "<small>السعر عند الطلب</small>"}</span></span></div>
      <div class="c-body"><h3>${esc(x.t)}</h3><p class="c-meta"><span>${esc(place)}</span>${meta.map((m) => `<span>${esc(m)}</span>`).join("")}</p><span class="c-code" dir="ltr">${x.c}</span></div>
    </article>`;
  }).join("") : '<p class="empty">مفيش عقار بالمواصفات دي دلوقتي. جرّب سعر أعلى أو منطقة تانية.</p>';
  $$(".card", track).forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    c.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  }));
}
renderCards(L);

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
big.innerHTML = big.textContent.trim().split(/\s+/).map((w) => `<span class="sw${KEYW.includes(w) ? " key" : ""}">${w}</span>`).join(" ");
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
  vec2 s = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.); return (uv - .5) * s + .5; }
void main(){
  vec2 uv = vUv; vec2 m = uMouse; float asp = uRes.x / uRes.y;
  float zoom = 1.08 - uLight * .05;
  vec2 tuv = cover((uv - .5) / zoom + .5 + (m - .5) * vec2(-.018, -.012));
  float ed = length(uv - .5);
  vec2 off = (uv - .5) * .006 * ed;
  vec3 night = vec3(texture2D(uTex, tuv + off).r, texture2D(uTex, tuv).g, texture2D(uTex, tuv - off).b);
  vec3 lit = vec3(texture2D(uLit, tuv + off).r, texture2D(uLit, tuv).g, texture2D(uLit, tuv - off).b);
  // mask: r = order in which this window switches on (times coverage), g = coverage
  vec2 mk = texture2D(uMask, tuv).rg;
  float id = mk.r / max(mk.g, .004);
  float on = mk.g * smoothstep(id - .03, id + .004, uLight * 1.04);
  float spill = smoothstep(0., 1., uLight) * (1. - mk.g);
  vec3 base = mix(night, lit, clamp(on + spill, 0., 1.));
  vec2 d = (uv - m) * vec2(asp, 1.);
  float spot = smoothstep(.30, 0., length(d)); spot = spot * spot * (3. - 2. * spot);
  float t = clamp((uv.y - m.y) / max(1.08 - m.y, .05), 0., 1.);
  float w = mix(.11, .025, t);
  float beam = smoothstep(w, 0., abs((uv.x - m.x) * asp + t * .10)) * smoothstep(m.y - .02, m.y + .10, uv.y) * (1. - t * .55);
  beam *= noise(vec2((uv.x - m.x) * asp * 22. + t * 4., uTime * .2)) * .7 + .3;
  vec3 col = base + base * vec3(1., .8, .58) * spot * 1.6 * (1. - uLight * .6);
  col += vec3(1., .78, .48) * beam * .30 * (1. - uLight * .85);
  col *= mix(1., smoothstep(1.2, .2, ed * 1.3), .65 * (1. - uLight * .7));
  col *= 1. - .55 * uLight * uText * smoothstep(.45, .9, uv.x) * smoothstep(.1, .5, uv.y);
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
const pic = (src) => { const im = new Image(); im.p = new Promise((res) => { im.onload = im.onerror = res; }); im.src = src; return im; };
const heroImg = pic("img/hero-night.webp"), litImg = pic("img/hero-lit.webp"), maskImg = pic("img/hero-mask.png");
const loaded = Promise.all([heroImg.p, litImg.p, maskImg.p]);
const cnt = { p: 0 };
gsap.to(cnt, { p: 100, duration: 0.9, ease: "power2.out", onUpdate: () => (lcount.textContent = Math.round(cnt.p)) });
gsap.to(lbar, { scaleX: 1, duration: 0.9, ease: "power2.out" });
const minWait = new Promise((r) => setTimeout(r, reduce ? 150 : 1300));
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
  if (reduce) return; // reduced motion: text is visible as-is, nothing to animate
  tl.addLabel("words", "-=0.9")
    .from(".h1 .w", { opacity: 0, yPercent: 40, filter: "blur(14px)", duration: 1.2, stagger: 0.1 }, "words")
    .from(".glow-pill", { scale: 0.86, opacity: 0, duration: 1.2 }, "<0.2")
    .from(".top > *", { opacity: 0, y: -20, duration: 0.8, stagger: 0.05, clearProps: "transform,opacity" }, "words")
    .from(".kicker, .tag, .hero-actions", { opacity: 0, y: 24, duration: 1, stagger: 0.08 }, "<0.3")
    .from(".search", { opacity: 0, y: 40, duration: 1.1 }, "<0.1")
    .from(".scroll-hint", { opacity: 0, duration: 1 }, "<0.3");
}

/* the light switch */
const sw = $("#switch");
sw.addEventListener("click", () => {
  S.on = !S.on; sw.setAttribute("aria-checked", S.on);
  $("#switchTxt").textContent = S.on ? "طفّي النور" : "نوّر البيت";
});

/* ---------- search filters the real listings ---------- */
let deal = "sale";
const segs = $$(".seg button");
const setDeal = (d) => { deal = d; segs.forEach((x) => { x.classList.toggle("on", x.dataset.deal === d); x.setAttribute("aria-pressed", x.dataset.deal === d); }); };
segs.forEach((b) => b.addEventListener("click", () => setDeal(b.dataset.deal)));
const kmap = { "شقة": "apartment", "فيلا": "villa", "إداري": "office" };
function runSearch(jump = true) {
  const area = $("#q-area").value, kind = $("#q-kind").value, maxI = $("#q-max").selectedIndex;
  renderCards(L.filter((x) => x.deal === deal && (area === "كل المناطق" || x.d === area || x.city === area) && (kind === "أي نوع" || x.kind === kmap[kind]) && (!maxI || !x.p || x.p <= maxI * 1e6)));
  lightCards(); ST.refresh();
  if (jump) goTo($("#homes").getBoundingClientRect().top + window.scrollY);
}
$("#search").addEventListener("submit", (e) => { e.preventDefault(); runSearch(); });

$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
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
if (!reduce) ST.create({ trigger: homes, start: "top bottom", end: "top 15%", scrub: true,
  onUpdate: (s) => { const p = s.progress; homes.style.clipPath = p >= 1 ? "none" : `circle(${(p * p * 1.25 * Math.hypot(innerWidth, innerHeight)).toFixed(1)}px at 50% ${innerHeight}px)`; } });


// homes: sideways on desktop, swipe on phones
const wrap = $("#trackWrap"), pinBox = $("#homesPin"), progBar = $("#progBar");
let homesST = null, homesTween = null, cardTweens = [];
function lightCards() {
  cardTweens.forEach((t) => t.scrollTrigger?.kill() || t.kill()); cardTweens = [];
  if (!homesTween || reduce) return;
  $$(".card", track).forEach((c) => {
    const st = { trigger: c, containerAnimation: homesTween, start: "right 25%", end: "right 60%", scrub: true };
    const img = $(".c-media img", c), n = $(".plate .num", c);
    if (img) cardTweens.push(gsap.fromTo(img, { filter: "brightness(.35) saturate(.5) sepia(0)" }, { filter: "brightness(1) saturate(1.05) sepia(.12)", ease: "none", scrollTrigger: st }));
    if (n) cardTweens.push(gsap.fromTo(n, { color: "rgba(116,26,53,.16)" }, { color: "#741a35", ease: "none", scrollTrigger: { ...st } }));
  });
}
mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
  pinBox.classList.add("is-pinned");
  const dist = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
  homesTween = gsap.to(track, { x: dist, ease: "none", scrollTrigger: { trigger: homes, start: "top top", end: () => "+=" + dist() * 0.7, pin: pinBox, scrub: 0.8, invalidateOnRefresh: true,
    onUpdate: (s) => { gsap.set(progBar, { scaleX: s.progress }); wrap.classList.toggle("fade", s.progress > 0.01); } } });
  homesST = homesTween.scrollTrigger;
  lightCards();
  return () => { pinBox.classList.remove("is-pinned"); homesST = homesTween = null; };
});
// header turns light on day sections (made after the homes pin so it measures the pinned length)
ST.create({ trigger: homes, start: "top 70px", endTrigger: ".dusk", end: "center 60px", refreshPriority: -1, toggleClass: { targets: top, className: "on-light" } });
const stepBy = (dir) => {
  const cw = ($(".card", track)?.offsetWidth || 380) + 24;
  if (homesST) { const s = homesST, d = Math.max(1, track.scrollWidth - wrap.clientWidth);
    goTo(Math.min(s.end, Math.max(s.start, window.scrollY + (dir * cw * (s.end - s.start)) / d))); }
  else wrap.scrollBy({ left: -dir * cw, behavior: reduce ? "auto" : "smooth" });
};
$("#next").addEventListener("click", () => stepBy(1));
$("#prev").addEventListener("click", () => stepBy(-1));
wrap.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") stepBy(1); if (e.key === "ArrowRight") stepBy(-1); });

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
  gsap.fromTo("#ownImg", { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".owners", start: "top bottom", end: "bottom top", scrub: true } });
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
