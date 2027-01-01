// The site's one map: real streets (OpenStreetMap data through OpenFreeMap), our colours, day and night.
// Plain module on purpose: the site (components/Map.tsx) and the static show copy load this same file.
import { Map, Marker, NavigationControl, FullscreenControl, AttributionControl, setWorkerUrl } from "../vendor/map/maplibre-gl.mjs";
setWorkerUrl(new URL("../vendor/map/maplibre-gl-worker.mjs", import.meta.url).href);

const DAY = { bg: "#f4ede5", town: "#efe5da", green: "#dbe4cb", field: "#e8ebd6", water: "#b5d2dd", build: "#e5d8ca", road: "#ffffff", edge: "#dccdc0", main: "#f6d8a6", rail: "#c9b8ad", text: "#5b484a", soft: "#6b5758", halo: "#f8f3ec", spot: "#741a35" };
const NIGHT = { bg: "#1a1215", town: "#20171b", green: "#1d2a21", field: "#1b231c", water: "#15323f", build: "#2b1f24", road: "#5a4650", edge: "#120b0e", main: "#8d6438", rail: "#3a2b31", text: "#d6c8c0", soft: "#9b8a86", halo: "#140d10", spot: "#f0bf94" };
const dark = () => document.documentElement.dataset.theme === "dark";
const NAME = ["coalesce", ["get", "name:ar"], ["get", "name"]];
const wide = (...stops) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops];

function style(spot) {
  const c = dark() ? NIGHT : DAY, src = "osm";
  const isMain = ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]], isMid = ["in", ["get", "class"], ["literal", ["secondary", "tertiary"]]];
  const isSmall = ["in", ["get", "class"], ["literal", ["minor", "service", "track", "path"]]];
  const road = (id, filter, color, width, minzoom = 5) => ({ id, type: "line", source: src, "source-layer": "transportation", minzoom, filter, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width } });
  const label = (id, layer, filter, size, color, extra = {}, minzoom = 0) => ({ id, type: "symbol", source: src, "source-layer": layer, minzoom, ...(filter && { filter }), layout: { "text-field": NAME, "text-font": ["Tahoma", "Noto Sans Arabic", "sans-serif"], "text-size": size, "text-max-width": 7, ...extra }, paint: { "text-color": color, "text-halo-color": c.halo, "text-halo-width": 1.6 } });
  const ring = spot && { type: "Polygon", coordinates: [Array.from({ length: 65 }, (_, i) => { const a = (i / 64) * 2 * Math.PI; return [spot.lng + (Math.cos(a) * spot.r) / (111320 * Math.cos((spot.lat * Math.PI) / 180)), spot.lat + (Math.sin(a) * spot.r) / 110540]; })] };
  return {
    version: 8,
    sources: { osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" }, ...(ring && { spot: { type: "geojson", data: { type: "Feature", properties: {}, geometry: ring } } }) },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": c.bg } },
      { id: "field", type: "fill", source: src, "source-layer": "landcover", filter: ["==", ["get", "class"], "farmland"], paint: { "fill-color": c.field } },
      { id: "town", type: "fill", source: src, "source-layer": "landuse", filter: ["in", ["get", "class"], ["literal", ["residential", "suburb", "neighbourhood"]]], paint: { "fill-color": c.town } },
      { id: "green", type: "fill", source: src, "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["grass", "wood"]]], paint: { "fill-color": c.green } },
      { id: "park", type: "fill", source: src, "source-layer": "park", paint: { "fill-color": c.green } },
      { id: "water", type: "fill", source: src, "source-layer": "water", paint: { "fill-color": c.water } },
      { id: "canal", type: "line", source: src, "source-layer": "waterway", paint: { "line-color": c.water, "line-width": wide(9, 0.6, 16, 6) } },
      { id: "build", type: "fill", source: src, "source-layer": "building", minzoom: 14, paint: { "fill-color": c.build, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 1] } },
      road("rail", ["==", ["get", "class"], "rail"], c.rail, wide(9, 0.6, 16, 2.4)),
      road("small-edge", isSmall, c.edge, wide(12, 0.8, 16, 9), 12.5), road("mid-edge", isMid, c.edge, wide(9, 1.4, 16, 15), 9), road("main-edge", isMain, c.edge, wide(6, 1.6, 16, 20)),
      road("small", isSmall, c.road, wide(12, 0.4, 16, 7), 12.5), road("mid", isMid, c.road, wide(9, 0.8, 16, 12), 9), road("main", isMain, c.main, wide(6, 1, 16, 16)),
      ...(ring ? [{ id: "spot", type: "fill", source: "spot", paint: { "fill-color": c.spot, "fill-opacity": 0.14 } }, { id: "spot-line", type: "line", source: "spot", paint: { "line-color": c.spot, "line-width": 2, "line-opacity": 0.7 } }] : []),
      label("street", "transportation_name", null, wide(13, 11.5, 17, 15), c.soft, { "symbol-placement": "line", "text-max-angle": 30 }, 13),
      label("water-name", "water_name", null, 13, dark() ? "#7fb0c4" : "#4a7f93"),
      label("poi", "poi", ["all", ["in", ["get", "class"], ["literal", ["school", "college", "hospital", "town_hall", "stadium", "park", "place_of_worship", "bus", "railway", "shop", "grocery", "police", "library", "museum", "zoo"]]], ["has", "name"]], 11.5, c.soft, { "text-padding": 12 }, 15),
      label("area", "place", ["in", ["get", "class"], ["literal", ["suburb", "neighbourhood", "quarter", "village", "hamlet"]]], wide(11, 11, 16, 16), c.soft, {}, 11),
      label("city", "place", ["in", ["get", "class"], ["literal", ["city", "town"]]], wide(6, 12, 13, 21), c.text),
    ],
  };
}

const AR = {
  "NavigationControl.ZoomIn": "قرّب", "NavigationControl.ZoomOut": "بعّد", "FullscreenControl.Enter": "كبّر الخريطة على الشاشة", "FullscreenControl.Exit": "رجّع الخريطة لحجمها", "AttributionControl.ToggleAttribution": "مصدر الخريطة",
  "CooperativeGesturesHandler.WindowsHelpText": "دوس Ctrl وحرّك العجلة علشان تقرّب", "CooperativeGesturesHandler.MacHelpText": "دوس ⌘ وحرّك العجلة علشان تقرّب", "CooperativeGesturesHandler.MobileHelpText": "حرّك الخريطة بصباعين",
};
const count = (n) => (n === 1 ? "عقار واحد" : n === 2 ? "عقارين" : `${n} ${n <= 10 ? "عقارات" : "عقار"}`);
const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };

/**
 * data: { items: [{ code, label, title, img, sold, lat, lng, area, city }], areas: [{ name, lat, lng, city, href, n }], cities: [name] }
 *   an item has its own point (lat/lng), or stands with the others of its `area`
 * opts: { center:[lat,lng], zoom, free (wheel zooms without Ctrl), spot:{lat,lng,r}, onPick(lat,lng), link(code), go(href) }
 */
export function mountMap(box, data, opts = {}) {
  const link = opts.link ?? ((code) => `/property/${code.toLowerCase()}`), go = opts.go ?? ((h) => h);
  const { items = [], areas = [], cities = [] } = data ?? {};
  const all = [
    ...items.filter((i) => i.lat != null).map((i) => ({ lat: i.lat, lng: i.lng, city: i.city, n: 1, items: [i] })),
    ...areas.map((a, n) => ({ lat: a.lat, lng: a.lng, city: a.city, name: a.name, href: a.href, n: a.n, loose: a.loose, items: items.filter((i) => i.lat == null && i.area === n) })).filter((a) => a.items.length),
  ];
  // homes whose district has no point yet: a button in the corner, not a pin that claims a spot. Alone in their city, they stand at the city.
  const loose = all.filter((p) => p.loose && all.some((q) => !q.loose && q.city === p.city)), places = all.filter((p) => !loose.includes(p)).map((p) => (p.loose ? { ...p, name: cities[p.city] } : p));
  const bounds = (ps) => { const la = ps.map((p) => p.lat), ln = ps.map((p) => p.lng); return [[Math.min(...ln), Math.min(...la)], [Math.max(...ln), Math.max(...la)]]; };
  const view = places.length > 1 && !opts.spot ? { bounds: bounds(places), fitBoundsOptions: { padding: { top: 60, bottom: 50, left: 60, right: 60 }, maxZoom: 14.5 } }
    : { center: places[0] && !opts.spot ? [places[0].lng, places[0].lat] : [opts.center[1], opts.center[0]], zoom: opts.zoom ?? 13 };
  const map = new Map({
    container: box, style: style(opts.spot), ...view, minZoom: 5, maxZoom: 18, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, locale: AR,
    cooperativeGestures: !(opts.free && matchMedia("(pointer: fine)").matches),
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }), "top-left");
  if (opts.free) map.addControl(new FullscreenControl(), "top-left");
  map.addControl(new AttributionControl({ compact: true }), "bottom-left");

  const shelf = el("div", "lrm-shelf"); shelf.hidden = true; box.append(shelf);
  const close = () => { shelf.hidden = true; shelf.textContent = ""; };
  function open(p) {
    close();
    const head = el("div", "lrm-head"), x = el("button", "lrm-x", "×"); x.type = "button"; x.setAttribute("aria-label", "اقفل"); x.onclick = close;
    head.append(el("b", "", p.name ? `${p.name}: ${count(p.n)}` : p.items.length > 1 ? count(p.items.length) : "المكان تقريبي"));
    if (p.href && p.n > p.items.length) { const a = el("a", "", "شوفهم كلهم"); a.href = go(p.href); head.append(a); }
    head.append(x);
    const row = el("div", "lrm-row");
    for (const i of p.items.slice(0, 12)) {
      const a = el("a", "lrm-card"); a.href = link(i.code);
      if (i.img) { const im = el("img"); im.src = i.img; im.alt = ""; im.loading = "lazy"; a.append(im); }
      const t = el("span"); t.append(el("b", "", i.label), el("span", "", i.title), el("small", "", i.code)); a.append(t); row.append(a);
    }
    shelf.append(head, row); shelf.hidden = false;
  }

  const corner = el("div");
  if (loose.length && !opts.spot) {
    corner.style.cssText = "position:absolute;top:12px;right:12px;z-index:2;display:grid;gap:8px;justify-items:end";
    for (const p of loose) { const b = el("button", "lrm-pin lrm-many"); b.type = "button"; b.append(el("span", "", p.name), el("b", "", String(p.n))); b.setAttribute("aria-label", `${p.name}: ${count(p.n)}`); b.onclick = () => open(p); corner.append(b); }
    box.append(corner);
  }

  let marks = [], drawn = null;
  function draw() {
    drawn = map.getZoom();
    marks.forEach((m) => m.remove()); marks = [];
    const groups = [];
    for (const p of places) {
      const at = map.project([p.lng, p.lat]);
      const near = groups.find((g) => Math.abs(g.at.x - at.x) < 120 && Math.abs(g.at.y - at.y) < 44);
      if (near) { near.ps.push(p); near.n += p.n; } else groups.push({ at, ps: [p], n: p.n });
    }
    for (const g of groups) {
      const p = g.ps[0], one = g.ps.length === 1, solo = one && !p.name && g.n === 1;
      const top = [...g.ps].sort((a, b) => b.n - a.n)[0], whole = g.ps.every((q) => q.city === p.city) && places.every((q) => q.city !== p.city || g.ps.includes(q));
      const name = one ? p.name ?? "" : whole ? cities[p.city] : top.name ? `${top.name} وحواليها` : cities[p.city] ?? "";
      const b = el("button", `lrm-pin${solo ? "" : " lrm-many"}${solo && p.items[0].sold ? " lrm-sold" : ""}`); b.type = "button";
      if (solo) b.textContent = p.items[0].label;
      else b.append(el("span", "", name), el("b", "", String(g.n)));
      b.setAttribute("aria-label", solo ? `${p.items[0].title}، ${p.items[0].label}` : `${name}: ${count(g.n)}`);
      const lat = g.ps.reduce((s, q) => s + q.lat * q.n, 0) / g.n, lng = g.ps.reduce((s, q) => s + q.lng * q.n, 0) / g.n;
      b.onclick = (e) => {
        e.stopPropagation();
        const cam = one ? null : map.cameraForBounds(bounds(g.ps), { padding: Math.min(110, box.clientWidth / 4), maxZoom: 16.5 });
        if (cam && cam.zoom > map.getZoom() + 0.3) { close(); map.flyTo({ ...cam, duration: 900 }); }
        else { map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 14), offset: [0, -50], duration: 900 }); open(one ? p : { items: g.ps.flatMap((q) => q.items) }); }
      };
      marks.push(new Marker({ element: b, anchor: "bottom" }).setLngLat([lng, lat]).addTo(map));
    }
  }
  if (!opts.spot) {
    draw(); // no need to wait for the tiles
    map.on("zoom", () => { if (Math.abs(map.getZoom() - drawn) > 0.35) draw(); });
    map.on("zoomend", draw); map.on("resize", draw); map.on("click", close);
  }
  let pin = null;
  const setPick = (lat, lng) => { if (pin) pin.setLngLat([lng, lat]); else { pin = new Marker({ color: "#e9b872", draggable: true }).setLngLat([lng, lat]).addTo(map); pin.on("dragend", () => { const p = pin.getLngLat(); opts.onPick(+p.lat.toFixed(6), +p.lng.toFixed(6)); }); } };
  if (opts.onPick) { map.on("click", (e) => { setPick(e.lngLat.lat, e.lngLat.lng); opts.onPick(+e.lngLat.lat.toFixed(6), +e.lngLat.lng.toFixed(6)); }); map.getCanvas().style.cursor = "crosshair"; }

  const theme = () => map.setStyle(style(opts.spot));
  addEventListener("lr-theme", theme);
  return { map, setPick, fly: (lat, lng, zoom = 14) => map.flyTo({ center: [lng, lat], zoom }), destroy() { removeEventListener("lr-theme", theme); marks.forEach((m) => m.remove()); map.remove(); corner.remove(); shelf.remove(); } };
}
