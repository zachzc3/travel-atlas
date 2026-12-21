/* Travel Atlas app. Data lives in js/data.js and data/bucket.json. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const DAY = 864e5, T0 = Date.UTC(2002, 0, 1);
const dayN = iso => Math.round((Date.parse(iso + "T00:00:00Z") - T0) / DAY);
const dateOf = n => new Date(T0 + Math.floor(n) * DAY);
const fmt = (n, o = { month: "short", day: "numeric", year: "numeric" }) => dateOf(n).toLocaleDateString("en-US", { timeZone: "UTC", ...o });
const LV = { passed: 1, visited: 2, stayed: 3, lived: 4 }, LVN = ["", "Passed through", "Visited", "Stayed", "Lived"];
const LVC = ["", "var(--passed)", "var(--visited)", "var(--stayed)", "var(--lived)"];
const PAL = ["#c8502a", "#2f7d6d", "#3d6b8f", "#a6496b", "#b8862b", "#5a5fa8", "#6b8f3d", "#9b3b3b", "#2b8fb8", "#8f6b3d", "#7a4fa0", "#3d8f6b", "#c46f9b", "#4f7a2f"];
const MI = 3958.8;
const geoMi = (a, b) => d3.geoDistance([a.lon, a.lat], [b.lon, b.lat]) * MI;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem("ta." + k)) ?? d; } catch { return d; } }, set: (k, v) => localStorage.setItem("ta." + k, JSON.stringify(v)) };

// editing tools are for me, not visitors: open the site once with ?edit to show them in this browser, ?view to hide them again
const ask = new URLSearchParams(location.search);
if (ask.has("edit")) store.set("owner", true); else if (ask.has("view")) store.set("owner", false);
const hasEdits = () => ["counties", "regions", "drives", "trips"].some(k => Object.keys(store.get(k, {})).length) || store.get("fresh", false);
const owner = store.get("owner", null) ?? hasEdits();
document.body.classList.toggle("owner", owner);

const fresh = () => store.get("fresh", typeof FRESH !== "undefined" && FRESH);
// whose travels the page shows: trips, home base, calendar and totals all follow this
const whoName = id => (PEOPLE.find(p => p[0] === id) || [id, id])[1];
let who = PEOPLE.some(p => p[0] === ask.get("who")) ? ask.get("who") : "me";
const isMe = () => who === "me";
const OTHER_BASES = [{ ...HOME, d0: "2002-01-01", d1: null, note: "Home" }];
const bases = () => isMe() ? BASES : OTHER_BASES;
const mineOnly = (k, d) => isMe() ? store.get(k, d) : d; // counties, regions and drives logged by hand are mine
const LOG_C = () => !isMe() || fresh() ? {} : COUNTY_LOG, LOG_R = () => !isMe() || fresh() || typeof REGION_LOG === "undefined" ? {} : REGION_LOG, LOG_D = () => !isMe() || fresh() || typeof DRIVE_LOG === "undefined" ? [] : DRIVE_LOG;
const opt = { likely: true, ghost: false, routes: true, bucket: "", hwy: false, pop: false, follow: store.get("follow", !matchMedia("(prefers-reduced-motion: reduce)").matches), us: ["country", "states", "counties"].includes(store.get("us", "states")) ? store.get("us", "states") : "states" };
let LAKES = null, CTRY = {}, POP = {}, CITIES = [], HWY = null, hwyP = null, METROS = [];
let metroFilter = { top: 100, show: "all" };
function metroStats() {
  return METROS.map((m, i) => {
    const got = m[2].filter(id => countyLevel.has(id));
    const pGot = d3.sum(got, id => POP[id] || 0), pAll = d3.sum(m[2], id => POP[id] || 0);
    return { rank: i + 1, name: m[0], pop: m[1], counties: m[2], got: got.length, been: got.length > 0, share: pAll ? pGot / pAll : 0, lvl: d3.max(got, id => countyLevel.get(id).lvl) || 0 };
  });
}
const shortMetro = n => n.replace(/-[^,]*(?=,)/, "").replace(/,\s*([A-Z]{2})(-[A-Z]{2})*$/, ", $1");
const stOf = (s, t) => s.st || t.status;
const okSt = st => st === "visited" || (st === "likely" && opt.likely);

/* ---------- derive places ---------- */
const BUILT = TRIPS.slice();
// my trips (from data.js MY_TRIPS, then this browser) replace a built-in trip with the same id; {id, deleted} hides one
function myTripsAll() {
  const m = new Map();
  [...(typeof MY_TRIPS !== "undefined" ? MY_TRIPS : []), ...store.get("trips", [])].forEach(t => m.set(t.id, t));
  return [...m.values()];
}
const isBuiltIn = id => BUILT.some(t => t.id === id);
function mergeMyTrips() {
  TRIPS.length = 0;
  const mine = myTripsAll(), byId = new Map(mine.map(t => [t.id, t]));
  if (!fresh()) BUILT.forEach(t => { const o = byId.get(t.id); if (!o) TRIPS.push(t); else if (!o.deleted) TRIPS.push(o); });
  TRIPS.push(...mine.filter(t => !t.deleted && !isBuiltIn(t.id)));
  TRIPS.forEach((t, i) => { t.color = t.status === "planned" ? "var(--plan)" : PAL[i % PAL.length]; }); // before filtering, so a trip keeps its color for everyone
  const went = TRIPS.filter(t => whoOf(t).includes(who));
  TRIPS.length = 0; TRIPS.push(...went);
}
const whoOf = t => t.who || BUILT.find(b => b.id === t.id)?.who || ["me"];
mergeMyTrips();
const today = Math.floor((Date.now() - T0) / DAY);
function baseAt(d) {
  const list = bases(); let b = list[0];
  for (const x of list) if (x.status !== "likely" || opt.likely) { if (dayN(x.d0) <= d && (x.d1 == null || d <= dayN(x.d1))) b = x; }
  return b;
}
const baseByName = n => BASES.find(b => b.n === n) || HOME;
const tripHome = (t, d) => t.from ? baseByName(t.from) : baseAt(d - 1);
const tripBack = (t, d) => t.from ? baseByName(t.from) : baseAt(d);
const placeKey = s => [s.n, s.c || "", s.s || ""].join("|"); // Portland, Maine is not Portland, Oregon
function buildPlaces() {
  const m = new Map();
  const key = placeKey;
  const add = (s, t, st, lvl, d0, d1) => {
    const k = key(s);
    let p = m.get(k);
    if (!p) m.set(k, p = { n: s.n, lat: s.lat, lon: s.lon, c: s.c, s: s.s, lvl: 0, st: "planned", visits: [] });
    if (st !== "planned") {
      if (st === "visited" || p.st !== "visited") p.st = st === "visited" ? "visited" : (p.st === "visited" ? "visited" : "likely");
      const l = LV[lvl] || 2;
      if (st === "visited") p.sure = Math.max(p.sure || 0, l);
      p.lvl = p.sure || Math.max(p.lvl, l); // an unconfirmed stay never raises a confirmed visit
    }
    p.visits.push({ trip: t, st, d0, d1, note: s.note, lvl });
  };
  bases().filter(b => !b.summer).forEach(b => add(b, { name: b.note, id: "base", color: "var(--lived)" }, b.status || "visited", "lived", b.d0, b.d1));
  TRIPS.forEach(t => t.stops.forEach(s => add(s, t, stOf(s, t), s.lvl, s.d0, s.d1)));
  return [...m.values()];
}
let PLACES = buildPlaces();
const shown = p => p.st === "visited" || (p.st === "likely" && opt.likely);

/* ---------- timeline (keyframes for playback) ---------- */
let HOLDS = [], KF = [], T_END = 0, T_START = 0;
// replay totals: nights away and trip starts in day order, where each trip begins, and the day each state was first crossed on the road
let NIGHTS = [], STARTS = [], TRIP_START = new Map(), ROUTE_ST = new Map();
const stateAtPt = (lon, lat) => { const f = states && states.find(f => { const b = f._bb || (f._bb = d3.geoBounds(f)); return lon >= b[0][0] && lon <= b[1][0] && lat >= b[0][1] && lat <= b[1][1] && d3.geoContains(f, [lon, lat]); }); return f ? f.properties.name : null; };
function buildTimeline() {
  HOLDS = [];
  const trips = TRIPS.filter(t => okSt(t.status) && t.stops.some(s => s.d0));
  trips.sort((a, b) => dayN(a.stops.find(s => s.d0).d0) - dayN(b.stops.find(s => s.d0).d0));
  const tripHolds = [];
  for (const t of trips) {
    let cur = -1e9; const list = [];
    for (const s of t.stops) {
      if (!s.d0 || !okSt(stOf(s, t))) continue;
      const a = Math.max(dayN(s.d0), cur);
      const stay = s.lvl === "stayed" || s.lvl === "lived";
      const e = stay ? Math.max(dayN(s.d1) + 1, a + 0.35) : a + 0.3;
      list.push({ a, e, s, t, lat: s.lat, lon: s.lon }); cur = e;
    }
    if (list.length) { tripHolds.push({ t, list, a: list[0].a, e: list[list.length - 1].e }); HOLDS.push(...list); }
  }
  HOLDS.sort((x, y) => x.a - y.a);
  KF = [];
  const push = (t, loc, trip, by) => { if (KF.length && t <= KF[KF.length - 1].t) t = KF[KF.length - 1].t + 0.001; KF.push({ t, lat: loc.lat, lon: loc.lon, trip, by, n: loc.n || loc.s?.n }); };
  T_START = tripHolds.length ? Math.floor(Math.min(...tripHolds.map(h => h.a))) - 3 : dayN("2015-06-04");
  push(T_START, baseAt(T_START), null);
  let lastBase = baseAt(T_START);
  const baseMoves = [];
  for (let d = T_START + 1, prevB = baseAt(T_START); d <= today; d++) { const b = baseAt(d); if (b !== prevB && b.n !== prevB.n) baseMoves.push({ d, b }); prevB = b; }
  let bi = 0;
  for (const th of tripHolds) {
    while (bi < baseMoves.length && baseMoves[bi].d < th.a) { // base change between trips
      const { d, b } = baseMoves[bi++];
      if (b.n !== lastBase.n) { push(d, lastBase, null); push(d + 0.5, b, null); lastBase = b; }
    }
    const home = tripHome(th.t, Math.floor(th.a));
    if (home.n !== lastBase.n) { push(th.a - 0.6, lastBase, null); push(th.a - 0.1, home, null); }
    push(th.a, home, th.t);
    let prev = home;
    for (const h of th.list) {
      const same = Math.abs(prev.lat - h.lat) < 1e-3 && Math.abs(prev.lon - h.lon) < 1e-3;
      const mv = same ? 0.001 : Math.min(0.35, (h.e - h.a) * 0.45);
      push(h.a + mv, h, th.t, h.s.by || (h.s.p ? "drive" : prev !== home && /cruise/i.test(th.t.name) ? "boat" : null)); push(h.e - 0.001, h, th.t); prev = h;
    }
    const back = tripBack(th.t, Math.ceil(th.e));
    push(th.e + 0.5, back, th.t, th.t.backBy || (th.t.backP ? "drive" : null)); lastBase = back;
    while (bi < baseMoves.length && baseMoves[bi].d <= th.e) bi++;
  }
  while (bi < baseMoves.length) { const { d, b } = baseMoves[bi++]; if (b.n !== lastBase.n) { push(d, lastBase, null); push(d + 0.5, b, null); lastBase = b; } }
  T_END = Math.max(today, KF[KF.length - 1].t + 3);
  push(T_END, lastBase, null);
  KF.forEach((k, i) => { if (i) k.ip = d3.geoInterpolate([KF[i - 1].lon, KF[i - 1].lat], [k.lon, k.lat]); });
  // each leg of a trip: flown if logged that way, or over 275 miles with nothing logged; secs is how long the replay spends on it
  KF.forEach((k, i) => {
    const p = KF[i - 1]; k.leg = null; if (!p || !k.trip || k.trip !== p.trip) return;
    const d = d3.geoDistance([p.lon, p.lat], [k.lon, k.lat]); if (d * MI < 3) return;
    const fly = k.by ? k.by === "fly" : d * MI > 275;
    k.leg = { d, fly, secs: fly ? Math.min(2.8, 1.3 + d) : Math.min(1.1, 0.45 + d * 5) };
  });
  // running totals for the replay: miles along trips (as the crow flies, like the totals above), nights away, trips begun
  let cm = 0; KF.forEach((k, i) => { if (i && k.trip) cm += geoMi(KF[i - 1], k); k.mi = cm; });
  const ns = new Set(); HOLDS.forEach(h => { if (h.s.lvl === "stayed") for (let d = Math.floor(h.a); d < Math.floor(h.e); d++) ns.add(d); });
  NIGHTS = [...ns].sort((a, b) => a - b);
  TRIP_START = new Map(tripHolds.map(h => [h.t, h.a])); STARTS = tripHolds.map(h => h.a).sort((a, b) => a - b);
  // states crossed on a drive count from the day of that drive, even with no stop in them
  ROUTE_ST = new Map(); const seen = (n, t) => { if (n && !(ROUTE_ST.get(n) <= t)) ROUTE_ST.set(n, t); };
  if (states) for (const th of tripHolds) {
    for (const h of th.list) { (h.s.cs || []).forEach(id => seen(stateName(id), h.a)); (h.s.p || []).forEach(([lon, lat]) => seen(stateAtPt(lon, lat), h.a)); }
    (th.t.backCs || []).forEach(id => seen(stateName(id), th.e)); (th.t.backP || []).forEach(([lon, lat]) => seen(stateAtPt(lon, lat), th.e));
  }
  // first arrival time per place
  const firstAt = new Map();
  for (const h of HOLDS) { const k = placeKey(h.s); if (!firstAt.has(k) || firstAt.get(k) > h.a) firstAt.set(k, h.a + 0.2); }
  PLACES.forEach(p => {
    const k = placeKey(p);
    let f = firstAt.get(k) ?? Infinity;
    bases().forEach(b => { if (b.n === p.n && (b.status !== "likely" || opt.likely)) f = Math.min(f, Math.max(T_START, dayN(b.d0))); });
    p.first = f;
  });
}
function kfIndex(t) { let lo = 0, hi = KF.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (KF[m].t <= t) lo = m; else hi = m - 1; } return lo; }
function posAt(t) {
  const i = kfIndex(t);
  if (i >= KF.length - 1) return [KF[KF.length - 1].lon, KF[KF.length - 1].lat];
  const a = KF[i], b = KF[i + 1], f = (t - a.t) / (b.t - a.t);
  return b.ip(Math.max(0, Math.min(1, f)));
}
function holdAt(t) { let r = null; for (const h of HOLDS) { if (h.a > t) break; if (t < h.e) r = h; } return r; }
function tripAt(t) { const i = kfIndex(t), a = KF[i], b = KF[i + 1]; return a && b && a.trip && a.trip === b.trip ? a.trip : null; }

/* ---------- world regions & districts (from alt-history-atlas) ---------- */
const AHA = "https://zachzc3.github.io/alt-history-atlas/data/";
let provinces = null, provMesh = null, adminIndex = null, provP = null, provAuto = new Map(), provLevel = new Map(), detail = null;
const regionEdits = () => ({ ...LOG_R(), ...mineOnly("regions", {}) });
// Some source polygons are wound inside-out (d3 then reads them as "the whole globe minus this shape"): flip them.
function rewind(f) {
  const g = f.geometry; if (!g) return f;
  const fix = poly => d3.geoArea({ type: "Polygon", coordinates: poly }) > 2 * Math.PI ? poly.map(r => r.slice().reverse()) : poly;
  if (g.type === "Polygon") g.coordinates = fix(g.coordinates);
  else if (g.type === "MultiPolygon") g.coordinates = g.coordinates.map(fix);
  return f;
}
function inBB(f, p, pad = 0.02) {
  const [[x0, y0], [x1, y1]] = f.bb;
  if (p.lat < y0 - pad || p.lat > y1 + pad) return false;
  return x0 <= x1 ? p.lon >= x0 - pad && p.lon <= x1 + pad : (p.lon >= x0 || p.lon <= x1);
}
function locate(list, p, ctry) {
  let f = list.find(f => inBB(f, p) && d3.geoContains(f, [p.lon, p.lat]));
  if (f) return f;
  let best = null, bd = 1e9; // coastal points: nearest unit in the same country
  for (const g of list) {
    if (ctry && !ctry(g)) continue;
    g.cen = g.cen || d3.geoCentroid(g);
    const d = d3.geoDistance(g.cen, [p.lon, p.lat]) * MI; if (d < bd) { bd = d; best = g; }
  }
  return bd < 40 ? best : null;
}
function levelsFor(list, places, ctry) {
  const m = new Map();
  places.forEach(p => {
    const k = "_u" + (list.tag || "");
    const f = p[k] !== undefined ? p[k] : (p[k] = locate(list, p, g => ctry(g, p)));
    if (!f) return;
    const o = m.get(f.p.id) || { lvl: 0, lk: true, places: [] };
    o.lvl = Math.max(o.lvl, p.lvl); if (p.st === "visited") o.lk = false; o.places.push(p); m.set(f.p.id, o);
  });
  return m;
}
function loadProvinces() {
  if (provP) return provP;
  provP = Promise.all([d3.json(AHA + "provinces.topo.json"), d3.json(AHA + "admin/index.json")]).then(([t, idx]) => {
    provinces = topojson.feature(t, t.objects.provinces).features;
    provinces.tag = "prov";
    provinces.forEach(f => { rewind(f); f.p = f.properties; f.bb = d3.geoBounds(f); });
    provMesh = topojson.mesh(t, t.objects.provinces, (a, b) => a !== b && a.properties.c === b.properties.c && a.properties.c !== US);
    adminIndex = idx;
    computeProv(); stats(); renderRegions();
    A3OF = new Map(provinces.map(f => [f.p.c, f.p.a3]));
    drawBase();
  }).catch(e => { console.warn("Could not load alt-history-atlas regions", e); $("#regionNote") && ($("#regionNote").textContent = "World regions failed to load from alt-history-atlas."); });
  return provP;
}
function computeProv() {
  if (!provinces) return;
  provAuto = levelsFor(provinces, PLACES.filter(shown), (g, p) => g.p.c === p.c);
  provLevel = new Map(provAuto);
  provinces.filter(f => f.p.c === US).forEach(f => { const st = stateLv.get(f.p.n); if (st && !provLevel.has(f.p.id)) provLevel.set(f.p.id, { lvl: st.lvl, lk: st.lk, places: st.places }); });
  Object.entries(regionEdits()).forEach(([id, l]) => { if (!l) provLevel.delete(id); else provLevel.set(id, { ...(provAuto.get(id) || { places: [] }), lvl: l, lk: false, hand: true }); });
}
function drawDetail() {
  const g = d3.select("#gD"); if (g.empty()) return; g.selectAll("*").remove();
  if (!detail || globe) return;
  g.selectAll(".unit").data(detail.units).join("path").attr("class", "county unit").attr("d", path)
    .on("mousemove", (e, d) => { const o = detail.lvl.get(d.p.id); showTip(e, `<b>${esc(d.p.n)}</b><br>${esc(d.p.c)}${o ? "<br>" + LVN[o.lvl] + ": " + esc(o.places.map(p => p.n).join(", ")) : ""}`); })
    .on("mouseleave", hideTip);
  paint();
}
async function openDetail(a3, auto = false) {
  const meta = adminIndex?.[a3]; if (!meta) return;
  const lv = meta.levels[0];
  $("#nowWhere").textContent = `Loading ${meta.name} ${lv.label.toLowerCase()}…`;
  const t = await d3.json(AHA + "admin/" + lv.file);
  const units = topojson.feature(t, t.objects[Object.keys(t.objects)[0]]).features;
  units.tag = a3; units.forEach(f => { rewind(f); f.p = f.properties; f.bb = d3.geoBounds(f); });
  const places = PLACES.filter(p => shown(p) && p.c === meta.name);
  detail = { a3, meta, lv, units, lvl: levelsFor(units, places, (g, p) => g.p.c.endsWith(p.c)) };
  updateNow(); drawDetail(); applyLevel();
  if (auto) return;
  const b = path.bounds({ type: "FeatureCollection", features: units });
  zoomToBounds(b, 40, 3.3);
  const got = detail.lvl.size;
  infob.innerHTML = `<h3>${esc(meta.name)}</h3><div class="note">${esc(lv.label)}: <b>${got}</b> of ${units.length.toLocaleString()} visited</div><ul>${[...detail.lvl.entries()].map(([id, o]) => { const u = units.find(x => x.p.id === id); return `<li><b>${esc(u.p.n)}</b><small>${esc(u.p.c)} · ${esc(o.places.map(p => p.n).join(", "))}</small></li>`; }).join("")}</ul><p class="note">Detail data from geoBoundaries via alt-history-atlas. <button class="btn" id="closeDetail">Close detail</button></p>`;
  info.classList.add("on");
  $("#closeDetail").onclick = () => { detail = null; info.classList.remove("on"); drawDetail(); applyLevel(); };
}
function zoomToBounds(b, maxK = 40, minK = 1) {
  if (globe) { setGlobe(false); requestAnimationFrame(() => zoomToBounds(b, maxK, minK)); return; }
  const [[x0, y0], [x1, y1]] = b;
  if (!isFinite(x0)) return;
  const k = Math.max(minK, Math.min(maxK, 0.85 / Math.max((x1 - x0) / W, (y1 - y0) / H)));
  svg.transition().duration(700).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k * (x0 + x1) / 2, H / 2 - k * (y0 + y1) / 2).scale(k));
}
function openRegion(f) {
  const o = provLevel.get(f.p.id);
  const hasDetail = adminIndex && adminIndex[f.p.a3];
  infob.innerHTML = `<h3>${esc(f.p.n)}</h3><div class="note">${esc(f.p.t || "Region")}, ${esc(f.p.c)} · ${o ? LVN[o.lvl] + (o.hand ? " (logged by hand)" : o.lk ? " (unconfirmed)" : "") : "Not yet"}</div>` +
    (o && o.places.length ? `<ul>${o.places.map(p => `<li><b>${esc(p.n)}</b><small>${esc([...new Set(p.visits.map(v => v.trip.name))].join(", "))}</small></li>`).join("")}</ul>` : "") +
    (hasDetail ? `<p style="margin-top:10px"><button class="btn pri" id="goDetail">See ${esc(adminIndex[f.p.a3].levels[0].label.toLowerCase())} in ${esc(f.p.c)}</button></p>` : "");
  info.classList.add("on");
  if (hasDetail) $("#goDetail").onclick = () => openDetail(f.p.a3);
}

/* ---------- map ---------- */
const svg = d3.select("#map"), vp = d3.select("#vp");
let A3OF = new Map();
// one world map; what it shows follows the zoom: countries → states & provinces → counties & districts
let W = 0, H = 0, mode = "world", proj, path, world, us, countries, states, counties, nationUS, BK;
let countyLevel = new Map(), countyAuto = new Map();
const edits = () => ({ ...LOG_C(), ...mineOnly("counties", {}) });

const defs = d3.select("#defs");
[1, 2, 3, 4].forEach(l => {
  const p = defs.append("pattern").attr("id", "h" + l).attr("patternUnits", "userSpaceOnUse").attr("width", 6).attr("height", 6).attr("patternTransform", "rotate(45)");
  p.append("rect").attr("width", 6).attr("height", 6).attr("fill", "var(--land)");
  p.append("rect").attr("width", 3.4).attr("height", 6).attr("fill", LVC[l]);
});

const zoom = d3.zoom().scaleExtent([1, 80]).on("start", e => { if (e.sourceEvent) letGo(); }).on("zoom", e => {
  vp.attr("transform", e.transform); zk = e.transform.k; zt = e.transform; sizeMarks(); if (started && !playing) placeTrav(curT); checkLevel(); $("#map").classList.toggle("zoomed", zk > 1.01);
}).on("end", () => { clearTimeout(adT); adT = setTimeout(autoDetail, 250); });
let adT = null;
// globe mode: drag to spin, wheel to zoom; everything is re-projected on each frame
let globe = false, gRot = [96, -30, 0], gZoom = 1, gBase = 1, gRaf = null;
// full borders are slow to re-project, so a moving globe draws lighter outlines and sharpens when it stops
const liteOf = new WeakMap(), capOf = new WeakMap();
function lite(o, tol) {
  if (!o || typeof o !== "object") return o;
  let by = liteOf.get(o); if (!by) liteOf.set(o, by = {}); if (by[tol]) return by[tol];
  const thin = (r, min) => { let l = r[0]; const out = [l]; for (let i = 1; i < r.length - 1; i++) if (Math.abs(r[i][0] - l[0]) + Math.abs(r[i][1] - l[1]) > tol) out.push(l = r[i]); out.push(r[r.length - 1]); return out.length < min ? r : out; };
  // thinning can turn a sliver inside out, which would fill the whole globe: keep the full outline of those
  const poly = p => { const q = p.map(r => thin(r, 4)); return d3.geoArea({ type: "Polygon", coordinates: q }) > 2 * Math.PI ? p : q; };
  const geo = g => !g ? g : g.type === "Polygon" ? { ...g, coordinates: poly(g.coordinates) } : g.type === "MultiPolygon" ? { ...g, coordinates: g.coordinates.map(poly) } :
    g.type === "MultiLineString" ? { ...g, coordinates: g.coordinates.map(r => thin(r, 2)) } : g;
  return by[tol] = o.type === "Feature" ? { ...o, geometry: geo(o.geometry) } : geo(o);
}
// the circle on the globe that holds a shape, to skip shapes that are out of view
function cap(f) {
  let c = capOf.get(f); if (c) return c;
  const g = f.geometry, m = d3.geoCentroid(f); let r = 0;
  (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []).forEach(p => p[0].forEach(q => { const d = d3.geoDistance(m, q); if (d > r) r = d; }));
  capOf.set(f, c = { m, r }); return c;
}
let gSettle = null;
function paintGlobe(sharp) {
  proj.rotate(gRot).scale(gBase * gZoom);
  const mid = [-gRot[0], -gRot[1]], half = Math.hypot(W / 2, H / 2 + 60) / proj.scale(), view = (half >= 1 ? Math.PI / 2 : Math.asin(half)) + 0.02;
  const tol = gZoom < 1.6 ? 0.7 : gZoom < 3 ? 0.3 : 0.1, seen = f => { const c = cap(f); return d3.geoDistance(mid, c.m) < view + c.r; }, cut = f => sharp ? f : lite(f, tol);
  d3.selectAll("#base path").attr("d", function (d) {
    if (this.id === "gM") return null; // hidden on the globe
    if (d.type === "Feature") return seen(d) ? path(cut(d)) : null;
    if (d.type === "FeatureCollection") return path({ type: d.type, features: d.features.filter(seen).map(cut) });
    return path(d);
  });
  d3.select("#gAir").attr("r", proj.scale() * 1.1);
  drawRoutes(); drawPlaces(); drawPop(); drawBucket(); placeTrav(curT);
  clearTimeout(gSettle); if (!sharp) gSettle = setTimeout(() => redrawGlobe(true), 160);
}
function redrawGlobe(sharp) {
  if (gRaf) return;
  gRaf = requestAnimationFrame(() => { gRaf = null; if (globe) paintGlobe(sharp === true); });
}
// a point at height h (in globe radii) above the ground, or null when the globe hides it
function abovePt(p, h) {
  const q = proj(p), [cx, cy] = proj.translate(), R = proj.scale(), x = (q[0] - cx) * (1 + h), y = (q[1] - cy) * (1 + h);
  return d3.geoDistance(p, [-gRot[0], -gRot[1]]) < Math.PI / 2 || Math.hypot(x, y) > R ? [cx + x, cy + y] : null;
}
// legs over about 275 miles rise off the globe; shorter ones hug the ground
function legAt(a, b) {
  const d = d3.geoDistance(a, b), ip = d3.geoInterpolate(a, b), top = d > 0.07 ? Math.min(0.32, d * 0.2) : 0;
  return { n: top ? Math.max(8, Math.ceil(d * 22)) : 1, at: t => abovePt(ip(t), top * Math.sin(Math.PI * t)) };
}
function arcPath(pts, last = 1) { // last: how much of the final leg is flown so far
  let s = "", pen = false;
  const go = q => { if (!q) { pen = false; return; } s += (pen ? "L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1); pen = true; };
  for (let i = 1; i < pts.length; i++) {
    const { n, at } = legAt(pts[i - 1], pts[i]), f = i === pts.length - 1 ? last : 1;
    for (let j = i === 1 ? 0 : 1; j <= n; j++) go(at(f * j / n));
  }
  return s || null;
}
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let gTimer = null;
function stopSpin() { if (gTimer) { gTimer.stop(); gTimer = null; } d3.select(document.documentElement).interrupt(); }
function glide(step) { // step(dt, elapsed) returns false to stop
  stopSpin(); let l = 0;
  gTimer = d3.timer(e => { const dt = Math.min(50, e - l); l = e; if (!globe || step(dt, e) === false) { stopSpin(); return; } redrawGlobe(); });
}
const idleSpin = () => { if (!calm.matches) glide((dt, e) => { gRot = [gRot[0] + dt * 0.008, gRot[1], 0]; return e < 30000; }); };
const setGZoom = z => { gZoom = Math.max(0.8, Math.min(10, z)); redrawGlobe(); };
let gVel = [0, 0], gLast = 0, pinch = null;
const tilt = v => Math.max(-90, Math.min(90, v));
const globeDrag = d3.drag().on("start", () => { letGo(); stopSpin(); gVel = [0, 0]; }).on("drag", e => {
  if (pinch) return;
  const f = 0.25 / gZoom; gVel = [gVel[0] * 0.6 + e.dx * f * 0.4, gVel[1] * 0.6 - e.dy * f * 0.4]; gLast = performance.now();
  gRot = [gRot[0] + e.dx * f, tilt(gRot[1] - e.dy * f), 0]; redrawGlobe();
}).on("end", () => {
  if (pinch || calm.matches || performance.now() - gLast > 60 || Math.hypot(...gVel) < 0.15) return;
  glide(dt => { const k = dt / 16; gRot = [gRot[0] + gVel[0] * k, tilt(gRot[1] + gVel[1] * k), 0]; gVel = gVel.map(v => v * Math.pow(0.95, k)); return Math.hypot(...gVel) > 0.03; });
});
const fingers = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
function setGlobe(on) {
  if (on === globe) return;
  stopSpin(); globe = on; $("#globeBtn").setAttribute("aria-pressed", on);
  if (on) {
    if (editing) setEditing(false);
    svg.interrupt().call(zoom.transform, d3.zoomIdentity); svg.on(".zoom", null);
    // pinch goes first: the drag handler stops the event
    svg.on("touchstart.pinch", e => { if (e.touches.length === 2) { letGo(); stopSpin(); pinch = { d: fingers(e), z: gZoom }; } })
      .on("touchmove.pinch", e => { if (pinch && e.touches.length === 2) { e.preventDefault(); setGZoom(pinch.z * fingers(e) / pinch.d); } }, { passive: false })
      .on("touchend.pinch touchcancel.pinch", e => { if (!e.touches.length) setTimeout(() => (pinch = null)); });
    svg.call(globeDrag).on("wheel.globe", e => { e.preventDefault(); letGo(); stopSpin(); setGZoom(gZoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  } else {
    clearTimeout(gSettle); pinch = null;
    svg.on(".drag", null).on(".pinch", null).on("wheel.globe", null); svg.call(zoom).on("dblclick.zoom", null);
  }
  $("#map").classList.toggle("globe", on); $(".mapcard").classList.toggle("globe", on);
  resize();
  if (on && !started) idleSpin();
}
function spinTo(lon, lat, z, dur = 900) {
  stopSpin();
  const r0 = gRot.slice(), z0 = gZoom, dl = (((-lon - r0[0] + 180) % 360) + 360) % 360 - 180;
  d3.transition().duration(calm.matches ? 0 : dur).tween("spin", () => t => { gRot = [r0[0] + dl * t, r0[1] + (-lat - r0[1]) * t, 0]; gZoom = z0 + ((z ?? z0) - z0) * t; redrawGlobe(); });
}
// between trips the globe turns back to wherever home was on that day
const camWorld = (home = { lon: -96, lat: 30 }) => globe ? spinTo(home.lon, Math.min(home.lat, 35), 1) : svg.transition().duration(900).call(zoom.transform, d3.zoomIdentity);
const LEVEL_NOTE = { world: "Countries", regions: "US states · Provinces & departments", detail: "US counties · Districts" };
// the switch on the map picks the level everywhere: countries, states & provinces, or counties & districts.
// The US is drawn once (whole, as states or as counties), never two at once: the outlines don't match at the coast.
// The globe and the replay always use countries with US states.
let usNow = "states";
const replaying = () => started && (playing || curT < T_END - 0.01);
const usMode = () => globe || replaying() ? "states" : opt.us === "country" ? "none" : opt.us;
const levelOf = () => globe || replaying() || opt.us === "country" ? "world" : opt.us === "states" ? "regions" : "detail";
function checkLevel() { const m = levelOf(zk); if (m !== mode || usMode() !== usNow) { mode = m; applyLevel(); } }
function applyLevel() {
  const show = (sel, on) => d3.select(sel).attr("display", on ? null : "none");
  usNow = usMode();
  show("#gS", usNow === "states"); show("#gP", mode !== "world"); show("#gM", mode !== "world");
  show("#gK", usNow === "counties"); $("#map").classList.toggle("far", zk < 3); show("#gD", mode === "detail");
  paint(); legend();
  $$("#usSeg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.us === opt.us));
  $("#lvlNote").textContent = LEVEL_NOTE[mode] + (mode !== "detail" ? "" : detail ? ` · ${detail.meta.name}: ${detail.lv.label.toLowerCase()}` : " · zoom into a country for its districts");
  if (editing) $("#editWhat").textContent = mode === "world" ? "US counties" : "US counties & world provinces";
}
// zoomed into a country other than the US: fetch its districts from alt-history-atlas
function autoDetail() {
  if (globe || mode !== "detail" || zk < 2.5 || !adminIndex || !proj) return;
  const ll = proj.invert(zt.invert([W / 2, H / 2])); if (!ll) return;
  const name = countryAt(ll[0], ll[1]); if (name === US && detail) { detail = null; drawDetail(); applyLevel(); } if (!name || name === US) return;
  const a3 = A3OF.get(name);
  if (a3 && adminIndex[a3] && (!detail || detail.a3 !== a3)) openDetail(a3, true);
}
let zk = 1, zt = d3.zoomIdentity;
// on the whole-world view one finger scrolls the page; two fingers zoom, and once zoomed in one finger pans
zoom.filter(e => e.type === "touchstart" && !editing ? e.touches.length > 1 || zk > 1.01 : e.type === "wheel" || (editing ? e.button === 2 || (e.shiftKey && !e.button) : !e.ctrlKey && !e.button));
svg.on("contextmenu", e => { if (editing) e.preventDefault(); });
svg.call(zoom).on("dblclick.zoom", null);
$("#zin").onclick = () => letGo() || globe ? spinTo(-gRot[0], -gRot[1], Math.min(10, gZoom * 1.6), 300) : svg.transition().duration(300).call(zoom.scaleBy, 1.8);
$("#zout").onclick = () => letGo() || globe ? spinTo(-gRot[0], -gRot[1], Math.max(0.8, gZoom / 1.6), 300) : svg.transition().duration(300).call(zoom.scaleBy, 1 / 1.8);
$("#zre").onclick = () => letGo() || globe ? spinTo(-96, 30, 1, 500) : svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity);

// overlay labels: biggest first, skip any that would overlap one already shown or fall off screen
function placeLabels() {
  const nodes = d3.select("#olab").selectAll("text").nodes(); if (!nodes.length) return;
  const W = svg.node().clientWidth, H = svg.node().clientHeight, k = zk, max = 70, put = [];
  nodes.forEach(n => {
    const d = n.__data__, [x, y] = zt.apply([d.x, d.y]);
    const w = d.t.length * 6.3 + 6, h = 14, b = [x - w / 2, y - 22, x + w / 2, y - 22 + h];
    const ok = put.length < max && x > 0 && x < W && y > 18 && y < H && !put.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    if (ok) put.push(b);
    n.setAttribute("display", ok ? "inline" : "none");
  });
  d3.select("#olab").selectAll("text").style("font-size", 11 / k + "px").style("stroke-width", 3 / k + "px").attr("dy", -9 / k);
}
function sizeMarks() {
  const k = zk;
  vp.selectAll(".place").attr("r", d => (d.lvl >= 4 ? 5.5 : d.lvl === 3 ? 4.2 : 3.4) / Math.sqrt(k) + (k > 6 ? 0.6 : 0) / k);
  vp.selectAll(".bk").attr("r", function (d) { return this.dataset.r ? +this.dataset.r / Math.sqrt(k) : (d.done ? 4.2 : 2.6) / Math.sqrt(k); });
  vp.selectAll(".blab").style("font-size", 11 / k + "px").style("stroke-width", 3 / k + "px").attr("dy", -6 / k);
  placeLabels();
  vp.selectAll(".city").attr("r", function () { return +this.dataset.r / Math.sqrt(k); });
  d3.select("#trav").attr("r", 6 / k); d3.select("#halo").attr("r", 15 / k);
}

const tip = $("#tip");
function showTip(e, html) { tip.innerHTML = html; tip.style.display = "block"; const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8); tip.style.left = x + "px"; tip.style.top = (e.clientY + 14) + "px"; }
const hideTip = () => tip.style.display = "none";

function levelsBy(keyFn) {
  const m = new Map();
  PLACES.filter(shown).forEach(p => {
    const k = keyFn(p); if (!k) return;
    const o = m.get(k) || { lvl: 0, lk: true, places: [] };
    o.lvl = Math.max(o.lvl, p.lvl); if (p.st === "visited") o.lk = false; o.places.push(p); m.set(k, o);
  });
  return m;
}
let countryLv = new Map(), stateLv = new Map();
function computeLevels() {
  countryLv = levelsBy(p => p.c);
  stateLv = levelsBy(p => p.c === US ? p.s : null);
  // counties: auto from US places by point-in-polygon
  countyAuto = new Map();
  PLACES.filter(p => p.c === US && shown(p)).forEach(p => {
    const f = p._county || (p._county = counties.find(c => { const [[x0, y0], [x1, y1]] = c.bb; return p.lon >= x0 && p.lon <= x1 && p.lat >= y0 && p.lat <= y1 && d3.geoContains(c, [p.lon, p.lat]); }));
    if (!f) return;
    const o = countyAuto.get(f.id) || { lvl: 0, lk: true, places: [] };
    o.lvl = Math.max(o.lvl, p.lvl); if (p.st === "visited") o.lk = false; o.places.push(p); countyAuto.set(f.id, o);
  });
  countyLevel = new Map(countyAuto);
  allDrives().forEach(dv => (dv.c || []).forEach((id, i) => {
    const end = i === 0 || i === dv.c.length - 1, o = countyLevel.get(id);
    const lvl = Math.max(o ? (o.lk ? 0 : o.lvl) : 0, end ? 2 : 1);
    countyLevel.set(id, { ...(o || { places: [] }), lvl, lk: false, hand: true, drive: true });
  }));
  TRIPS.filter(t => okSt(t.status)).forEach(t => [...t.stops.map(s => s.cs), t.backCs].forEach(cs => (cs || []).forEach(id => {
    const o = countyLevel.get(id);
    if (!o || o.lk) countyLevel.set(id, { ...(o || { places: [] }), lvl: Math.max(1, o && !o.lk ? o.lvl : 0), lk: false, hand: true, drive: true });
  })));
  const mine = mineOnly("counties", {});
  Object.entries(edits()).forEach(([id, l]) => {
    if (!l) countyLevel.delete(id);
    else { const a = countyAuto.get(id); countyLevel.set(id, { ...(a || { places: [] }), lvl: id in mine ? l : Math.max(l, a && !a.lk ? a.lvl : 0), lk: false, hand: true }); }
  });
  // logged counties also count toward their states
  countyLevel.forEach((o, id) => {
    if (!o.hand) return;
    const n = stateName(id); if (!n) return;
    const st = stateLv.get(n) || { lvl: 0, lk: true, places: [] };
    st.lvl = Math.max(st.lvl, o.lvl); st.lk = false; st.counties = (st.counties || 0) + 1; stateLv.set(n, st);
  });
  stateLv.forEach((o, n) => { o.rt = ROUTE_ST.get(n); });
}

function resize() {
  const r = $("#map").getBoundingClientRect(); W = r.width; H = r.height;
  document.documentElement.style.setProperty("--tb", ($(".maptools").offsetHeight + 16) + "px");
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  drawBase();
}
function drawBase() {
  const g = d3.select("#base"); g.selectAll("*").remove();
  if (globe) { proj = d3.geoOrthographic().fitExtent([[16, $(".maptools").offsetHeight + 28], [W - 16, H - 22]], { type: "Sphere" }).clipAngle(90); gBase = proj.scale(); proj.scale(gBase * gZoom).rotate(gRot); }
  else proj = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" });
  path = d3.geoPath(proj);
  if (globe) g.append("circle").attr("id", "gAir").attr("cx", proj.translate()[0]).attr("cy", proj.translate()[1]).attr("r", proj.scale() * 1.1).attr("fill", "url(#airG)");
  g.append("path").datum({ type: "Sphere" }).attr("d", path).attr("fill", "var(--ocean)");
  g.append("path").datum(d3.geoGraticule10()).attr("class", "mesh").attr("d", path).attr("stroke-opacity", .25);
  // countries
  g.append("g").attr("id", "gC").selectAll(".country").data(countries).join("path").attr("class", "country").attr("d", path)
    .on("mousemove", (e, d) => { const o = countryLv.get(d.properties.name); showTip(e, `<b>${esc(d.properties.name)}</b>${o ? "<br>" + LVN[o.lvl] + (o.lk ? " (unconfirmed)" : "") + " · " + o.places.length + " place" + (o.places.length > 1 ? "s" : "") : ""}`); })
    .on("mouseleave", hideTip).on("click", (e, d) => openCountry(d.properties.name));
  // US states overlay (world level)
  g.append("g").attr("id", "gS").selectAll(".ust").data(states).join("path").attr("class", "country ust").attr("d", path)
    .on("mousemove", (e, d) => { const o = stateLv.get(d.properties.name); showTip(e, `<b>${esc(d.properties.name)}</b>${o ? "<br>" + LVN[o.lvl] + (o.lk ? " (unconfirmed)" : "") + (o.places.length ? " · " + o.places.length + " place" + (o.places.length > 1 ? "s" : "") : "") + (o.counties ? " · " + o.counties + " counties logged" : "") : ""}`); })
    .on("mouseleave", hideTip).on("click", (e, d) => openState(d.properties.name));
  // states & provinces worldwide
  const gp = g.append("g").attr("id", "gP");
  if (provinces && !globe) {
    gp.selectAll(".prov").data(provinces.filter(f => f.p.c !== US)).join("path").attr("class", "county prov").attr("d", path)
      .on("mousemove", (e, d) => { const o = provLevel.get(d.p.id); showTip(e, `<b>${esc(d.p.n)}</b>, ${esc(d.p.c)}<br><span>${esc(d.p.t || "")}</span>${o ? "<br>" + LVN[o.lvl] + (o.hand ? " (logged by hand)" : o.lk ? " (unconfirmed)" : "") : ""}`); })
      .on("mouseleave", hideTip).on("click", (e, d) => { if (!editing) openRegion(d); })
      .on("pointerdown", (e, d) => { if (editing && !e.shiftKey && e.button === 0) { e.preventDefault(); painting = true; paintUnit("regions", d.p.id); } })
      .on("pointerenter", (e, d) => { if (editing && painting) paintUnit("regions", d.p.id); });
    gp.append("path").attr("class", "mesh").attr("d", path(provMesh)).attr("stroke-opacity", .55).attr("stroke-width", .3);
  }
  // US counties
  const gk = g.append("g").attr("id", "gK");
  if (!globe) gk.selectAll(".uc").data(counties).join("path").attr("class", "county uc").attr("d", path)
    .on("mousemove", (e, d) => { const o = countyLevel.get(d.id); showTip(e, `<b>${esc(d.properties.name)} County</b>, ${esc(stateName(d.id))}${o ? "<br>" + LVN[o.lvl] + (o.hand ? " (county log)" : o.lk ? " (unconfirmed)" : "") : ""}${POP[d.id] ? "<br>" + d3.format(",")(POP[d.id]) + " people" : ""}`); })
    .on("mouseleave", hideTip).on("click", (e, d) => { if (!editing) openCounty(d); })
    .on("pointerdown", (e, d) => { if (editing && !e.shiftKey && e.button === 0) { e.preventDefault(); painting = true; paintUnit("counties", d.id); } })
    .on("pointerenter", (e, d) => { if (editing && painting) paintUnit("counties", d.id); });
  if (!globe) gk.append("path").datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b)).attr("class", "mesh st").attr("d", path).attr("stroke-width", 1.1).attr("stroke-opacity", .9);
  // districts of the country you're zoomed into
  g.append("g").attr("id", "gD");
  // lakes always read as water, over every fill
  if (LAKES) g.append("path").datum(LAKES).attr("class", "lake").attr("d", path);
  g.append("path").datum(topojson.mesh(world, world.objects.countries, (a, b) => a !== b)).attr("id", "gM").attr("class", "mesh st").attr("d", path).attr("stroke-width", .9).attr("stroke-opacity", .9);
  if (globe) { g.append("path").datum({ type: "Sphere" }).attr("class", "globe-shade").attr("d", path); g.append("path").datum({ type: "Sphere" }).attr("class", "globe-edge").attr("d", path); }
  drawDetail(); applyLevel();
  paint(); drawHwy(); drawPop(); drawRoutes(); drawPlaces(); drawBucket(); placeTrav(curT);
}

/* ---------- population & highway layers ---------- */
const popColor = d3.scaleSequentialLog([1000, 5e6], t => d3.interpolateRgb("#e8eef2", "#1f4e79")(t)).clamp(true);
const cityCounty = c => c._fips !== undefined ? c._fips : (c._fips = (counties.find(f => inBB(f, { lat: c[1], lon: c[2] }) && d3.geoContains(f, [c[2], c[1]])) || { id: null }).id);
const cityNear = c => (c[3] === US && cityCounty(c) && countyLevel.has(cityCounty(c))) || PLACES.some(p => shown(p) && geoMi({ lat: c[1], lon: c[2] }, p) < 20);
function resetCityBeen() { CITIES.forEach(c => delete c._been); }
function drawPop() {
  const g = d3.select("#popg"); g.selectAll("*").remove();
  if (!opt.pop || !CITIES.length) return;
  const rs = d3.scaleSqrt([3e5, 3.6e7], [1.6, 13]);
  const data = CITIES.filter(c => xy(c[2], c[1])).map(c => ({ c, been: c._been ?? (c._been = cityNear(c)) }));
  g.selectAll("circle").data(data).join("circle").attr("class", "city")
    .attr("cx", d => xy(d.c[2], d.c[1])[0]).attr("cy", d => xy(d.c[2], d.c[1])[1]).attr("data-r", d => rs(d.c[4]))
    .attr("fill", d => d.been ? "var(--accent)" : "#1f4e79").attr("fill-opacity", d => d.been ? .55 : .28)
    .on("mousemove", (e, d) => showTip(e, `<b>${esc(d.c[0])}</b>, ${esc(d.c[3] === US ? "USA" : d.c[3])}<br>${d3.format(",")(d.c[4])} people (metro)${d.been ? "<br>✓ Been there" : ""}`))
    .on("mouseleave", hideTip);
  sizeMarks();
}
function loadHwy() { return hwyP || (hwyP = d3.json("data/highways.json").then(h => { HWY = h; })); }
function drawHwy() {
  const g = d3.select("#hwy"); g.selectAll("*").remove();
  if (!opt.hwy || globe) return;
  if (!HWY) { loadHwy().then(drawHwy); return; }
  const ml = rows => ({ type: "MultiLineString", coordinates: rows.flatMap(r => r[1]) });
  g.append("path").attr("class", "hwy minor").attr("d", path(ml(HWY.world)));
  g.append("path").attr("class", "hwy minor").attr("d", path(ml(HWY.us)));
  g.selectAll(".hwy.ist").data(HWY.interstate).join("path").attr("class", "hwy ist").attr("d", d => path({ type: "MultiLineString", coordinates: d[1] }))
    .on("mousemove", (e, d) => showTip(e, `<b>Interstate ${esc(d[0])}</b>`)).on("mouseleave", hideTip);
}
function paint() {
  const lim = mode === "world" && (playing || curT < T_END - 0.01 && started) ? curT : Infinity;
  const cls = (base, o, timed) => {
    if (!o) return base;
    if (timed && lim !== Infinity) { const f = Math.min(d3.min(o.places, p => p.first) ?? Infinity, o.rt ?? Infinity); if (!(f <= lim)) return base; }
    return `${base} lvl${o.lvl}${o.lk ? " lk" : ""}`;
  };
  d3.selectAll("#gC .country").attr("class", d => d.properties.name === US && usNow !== "none" ? "country under" : mode !== "world" && provinces ? "country flat" : cls("country", countryLv.get(d.properties.name), true));
  d3.selectAll("#gS .ust").attr("class", d => cls("country ust", stateLv.get(d.properties.name), true));
  d3.selectAll(".prov").attr("class", d => { const o = provLevel.get(d.p.id); return o ? cls("county prov", o) : countryLv.has(d.p.c) && (d.p.c !== "France" || inEuropeanFrance(d.cen || (d.cen = d3.geoCentroid(d)))) ? "county prov inc" : "county prov"; });
  if (opt.pop && usNow === "counties") d3.selectAll(".uc").attr("class", d => countyLevel.has(d.id) ? "county uc vk" : "county uc").style("fill", d => POP[d.id] ? popColor(POP[d.id]) : null);
  else d3.selectAll(".uc").style("fill", null).attr("class", d => cls("county uc", countyLevel.get(d.id)));
  if (detail) d3.selectAll(".unit").attr("class", d => cls("county unit", detail.lvl.get(d.p.id)));
}
const xy = (lon, lat) => globe && d3.geoDistance([lon, lat], [-gRot[0], -gRot[1]]) > Math.PI / 2 - 0.02 ? null : proj([lon, lat]);
function drawPlaces() {
  const data = PLACES.filter(p => shown(p) || (opt.ghost && p.st === "planned")).filter(p => xy(p.lon, p.lat));
  data.sort((a, b) => a.lvl - b.lvl);
  d3.select("#places").selectAll("circle").data(data, placeKey).join("circle")
    .attr("class", d => "place" + (d.st === "likely" ? " lk" : "") + (d.st === "planned" ? " gh" : ""))
    .attr("cx", d => xy(d.lon, d.lat)[0]).attr("cy", d => xy(d.lon, d.lat)[1])
    .attr("fill", d => d.st === "planned" ? "none" : LVC[Math.max(d.lvl, 1)])
    .on("mousemove", (e, d) => showTip(e, `<b>${esc(d.n)}</b>${d.s ? ", " + esc(d.s) : ""}<br>${d.st === "planned" ? "Planned, not visited" : LVN[d.lvl] + (d.st === "likely" ? " (unconfirmed)" : "")}<br>${d.visits.filter(v => v.d0).map(v => fmt(dayN(v.d0), { month: "short", year: "numeric" })).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).join(", ")}`))
    .on("mouseleave", hideTip).on("click", (e, d) => { e.stopPropagation(); openPlace(d); });
  revealPlaces(); sizeMarks();
}
function revealPlaces() {
  const lim = started && curT < T_END - 0.01 ? curT : Infinity;
  d3.selectAll(".place").classed("hide", d => d.st !== "planned" && lim !== Infinity && !(d.first <= lim));
}
function drawRoutes() {
  drawDrives();
  const g = d3.select("#routes"); g.selectAll("*").remove();
  const gg = d3.select("#ghosts"); gg.selectAll("*").remove();
  if (opt.ghost) TRIPS.filter(t => t.status === "planned").forEach(t => {
    const pts = t.stops.map(s => [s.lon, s.lat]);
    const b = tripHome(t, t.stops[0].d0 ? dayN(t.stops[0].d0) : today);
    gg.append("path").attr("class", "ghost").attr("d", path({ type: "LineString", coordinates: [[b.lon, b.lat], ...pts] }));
  });
  if (!opt.routes) return;
  if (started && curT < T_END - 0.01) { drawTrail(); return; }
  TRIPS.filter(t => okSt(t.status) && t.id !== "sports-venues").forEach(t => {
    const st = t.stops.filter(s => okSt(stOf(s, t)) && s.d0);
    if (!st.length) return;
    const b = tripHome(t, dayN(st[0].d0)), back = tripBack(t, dayN(st[st.length - 1].d1 || st[st.length - 1].d0) + 1);
    const coords = [[b.lon, b.lat]];
    st.forEach(s => { if (s.p) coords.push(...s.p); coords.push([s.lon, s.lat]); });
    if (t.backP) coords.push(...t.backP);
    coords.push([back.lon, back.lat]);
    g.append("path").attr("class", "route").attr("stroke", t.color).datum(t).attr("d", globe ? arcPath(coords) : path({ type: "LineString", coordinates: coords }));
  });
}
let trailSel = null;
function drawTrail() {
  const g = d3.select("#routes");
  const i = kfIndex(curT);
  const segs = []; let cur = null;
  for (let j = 1; j <= i + 1 && j < KF.length; j++) {
    const k = KF[j], prev = KF[j - 1];
    const trip = k.trip && k.trip === prev.trip ? k.trip : null;
    if (!trip) { cur = null; continue; }
    if (!cur || cur.trip !== trip) { cur = { trip, pts: [[prev.lon, prev.lat]] }; segs.push(cur); }
    if (j === i + 1 && globe) { cur.pts.push([k.lon, k.lat]); cur.f = legDone(curT, i); } else if (j === i + 1) cur.pts.push(posAt(curT)); else cur.pts.push([k.lon, k.lat]);
  }
  g.selectAll("path").data(segs).join("path").attr("class", "route").attr("stroke", d => d.trip.color)
    .attr("d", d => globe ? arcPath(d.pts, d.f) : path({ type: "LineString", coordinates: d.pts }));
}
// the follow camera: stays on the traveler, pulls back for long flights and closes in on arrival. Moving the map by hand lets go until the next play.
let free = false;
const following = () => opt.follow && !free;
const syncFollow = () => ($("#oFollow").checked = following());
function letGo() { if (playing && following()) { free = true; syncFollow(); } }
function followCam(dt) {
  const l = legNow(curT), p = posAt(curT), ease = 1 - Math.exp(-dt * Math.max(1, speed) / 0.32);
  const pick = (away, home) => !l ? home : l.f < 0.6 ? away : away * Math.pow(home / away, (l.f - 0.6) / 0.4);
  if (globe) {
    const z = pick(l ? Math.max(1.05, Math.min(4.6, 0.6 / l.d)) : 1, 3.8), dl = (((-p[0] - gRot[0] + 180) % 360) + 360) % 360 - 180;
    gRot = [gRot[0] + dl * ease, gRot[1] + (-p[1] - gRot[1]) * ease, 0]; gZoom *= Math.pow(z / gZoom, ease);
    paintGlobe(); return;
  }
  let to = proj(p), k = 6.5;
  if (l) {
    const u = proj([l.a.lon, l.a.lat]), v = proj([l.b.lon, l.b.lat]);
    if (Math.abs(l.a.lon - l.b.lon) > 180) { k = 1; to = [W / 2, H / 2]; } // crosses the edge of the flat map: show all of it
    else k = pick(Math.max(1.3, Math.min(8, 0.45 * W / Math.max(1, Math.hypot(u[0] - v[0], u[1] - v[1])))), 6.5);
  }
  const k1 = zk * Math.pow(k / zk, ease), c = [(W / 2 - zt.x) / zk, (H / 2 - zt.y) / zk], x = c[0] + (to[0] - c[0]) * ease, y = c[1] + (to[1] - c[1]) * ease;
  svg.call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k1 * x, H / 2 - k1 * y).scale(k1));
}
const legDone = (t, i) => Math.max(0, Math.min(1, (t - KF[i].t) / (KF[i + 1].t - KF[i].t)));
const legNow = t => { const i = kfIndex(t), b = KF[i + 1]; return b && b.leg ? { a: KF[i], b, ...b.leg, f: legDone(t, i) } : null; };
function placeTrav(t) {
  const g = d3.select("#travg"), hide = () => g.attr("display", "none");
  if (!started || !proj) return hide();
  const l = legNow(t), p = posAt(t);
  const up = l && globe ? legAt([l.a.lon, l.a.lat], [l.b.lon, l.b.lat]).at : null, ip = l && l.b.ip;
  const at = up || (ip ? f => proj(ip(f)) : null), q = at ? at(l.f) : globe ? abovePt(p, 0) : proj(p);
  if (!q) return hide();
  g.attr("display", null);
  const fly = l && l.fly && l.f > 0.01 && l.f < 0.985;
  d3.select("#trav").attr("cx", q[0]).attr("cy", q[1]).attr("display", fly ? "none" : null);
  d3.select("#halo").attr("cx", q[0]).attr("cy", q[1]).attr("display", fly ? "none" : null);
  const plane = d3.select("#plane").attr("display", fly ? null : "none"), sh = d3.select("#pshadow").attr("display", "none");
  if (!fly) return;
  // point it along the route as drawn; at the map's edge the next point can be on the far side, so look back instead
  const near = r => r && Math.hypot(r[0] - q[0], r[1] - q[1]) < W / 4, n = at(Math.min(1, l.f + 0.02)), b = at(Math.max(0, l.f - 0.02));
  const [u, v] = near(n) && l.f < 0.98 ? [q, n] : near(b) ? [b, q] : [q, q];
  const k = globe ? 1 : zk, lift = Math.sin(Math.PI * l.f), size = (1.15 + 0.5 * lift) / k;
  plane.attr("transform", `translate(${q[0]},${q[1]}) rotate(${Math.atan2(v[1] - u[1], v[0] - u[0]) * 180 / Math.PI + 90}) scale(${size})`);
  const s = globe && abovePt(p, 0); if (s) sh.attr("display", null).attr("cx", s[0]).attr("cy", s[1]).attr("rx", 7 + 3 * lift).attr("ry", 4 + 2 * lift);
}

/* ---------- bucket overlay ---------- */
const nearCache = new Map();
const doneSet = list => new Set(isMe() ? [...(BUCKET_DONE[list] || []), ...store.get("bk." + list, [])] : []);
function bucketItems(list) {
  if (!BK) return [];
  const raw = list === "venues" && !isMe() ? [] : BK[list] || [];
  const done = doneSet(list);
  const venues = isMe() ? BK.venues : []; // the venues-attended map is mine
  return raw.map(r => {
    const o = { n: r[0], lat: r[1], lon: r[2], extra: r.slice(3), list };
    o.auto = list === "venues" || (list === "stadiums" && venues.some(v => geoMi(o, { lat: v[1], lon: v[2] }) < 1.2));
    o.done = o.auto || done.has(o.n);
    const nk = list + "|" + o.n + "|" + opt.likely;
    o.near = nearCache.has(nk) ? nearCache.get(nk) : (nearCache.set(nk, PLACES.some(p => shown(p) && p.lvl >= 2 && geoMi(o, p) < 8)), nearCache.get(nk));
    return o;
  });
}
function addLabels(items) { // items: [{x, y, t, rank, base}]
  d3.select("#olab").selectAll("text").data(items).join("text").attr("class", "blab olab").attr("text-anchor", "middle")
    .attr("x", d => d.x).attr("y", d => d.y).text(d => d.t);
}
function drawBucket() {
  const g = d3.select("#bucketg");
  d3.select("#olab").selectAll("*").remove();
  if (g.attr("data-kind") !== opt.bucket + mode) { g.selectAll("*").remove(); g.attr("data-kind", opt.bucket + mode); }
  if (opt.bucket === "cities") {
    const rs = d3.scaleSqrt([1e5, 3.6e7], [1.5, 13]);
    const data = CITIES.map((c, i) => ({ c, rank: i + 1, been: c._been ?? (c._been = cityNear(c)) })).filter(d => xy(d.c[2], d.c[1]));
    g.selectAll("circle").data(data, d => d.c[0] + d.c[3]).join("circle").attr("class", "bk city2")
      .attr("cx", d => xy(d.c[2], d.c[1])[0]).attr("cy", d => xy(d.c[2], d.c[1])[1]).attr("data-r", d => rs(d.c[4]))
      .attr("fill", d => d.been ? "var(--accent)" : "#1f4e79").attr("fill-opacity", d => d.been ? .65 : .32)
      .on("mousemove", (e, d) => showTip(e, `<b>${esc(d.c[0])}</b>, ${esc(d.c[3] === US ? "USA" : d.c[3])}<br>${d3.format(",")(d.c[4])} people${d.been ? "<br>✓ Been there" : "<br>Not yet"}`))
      .on("mouseleave", hideTip);
    const us = false;
    addLabels(data.map((d, i) => ({ x: xy(d.c[2], d.c[1])[0], y: xy(d.c[2], d.c[1])[1], t: d.c[0], rank: i + 1, base: us ? 18 : 28 })));
    sizeMarks(); return;
  }
  if (opt.bucket === "metros") {
    const rs = d3.scaleSqrt([5e4, 2e7], [2.2, 16]);
    const data = metroStats().map(m => { const fs = counties.filter(c => m.counties.includes(c.id)); m.cen = d3.geoCentroid({ type: "FeatureCollection", features: fs }); return m; }).filter(m => xy(...m.cen));
    g.selectAll("circle").data(data, d => d.name).join("circle").attr("class", "bk metro")
      .attr("cx", d => xy(...d.cen)[0]).attr("cy", d => xy(...d.cen)[1]).attr("data-r", d => rs(d.pop))
      .attr("fill", d => d.been ? "var(--accent)" : "#1f4e79").attr("fill-opacity", d => d.been ? .6 : .3)
      .on("mousemove", (e, d) => showTip(e, `<b>${esc(d.name)}</b><br>#${d.rank} · ${d3.format(",")(d.pop)} people<br>${d.been ? `✓ Been: ${d.got} of ${d.counties.length} counties (${Math.round(d.share * 100)}% of its people)` : "Not yet"}`))
      .on("mouseleave", hideTip);
    addLabels(data.map(d => ({ x: xy(...d.cen)[0], y: xy(...d.cen)[1], t: shortMetro(d.name).replace(/,.*$/, ""), rank: d.rank, base: 8 })));
    sizeMarks(); return;
  }
  const items = opt.bucket ? bucketItems(opt.bucket).filter(d => xy(d.lon, d.lat)) : [];
  const col = d => opt.bucket === "michelin" ? ["#8a6d1f", "#b8862b", "#d7a93a", "#f0cf6a"][d.extra[0]] : opt.bucket === "unesco" ? "#2f7d6d" : "#3d6b8f";
  g.selectAll("circle").data(items, d => d.n).join("circle").attr("class", "bk")
    .attr("cx", d => xy(d.lon, d.lat)[0]).attr("cy", d => xy(d.lon, d.lat)[1])
    .attr("fill", d => d.done ? "var(--accent)" : col(d)).attr("fill-opacity", d => d.done ? 1 : .7)
    .on("mousemove", (e, d) => showTip(e, `<b>${esc(d.n)}</b>${bkSub(d)}${d.done ? "<br>✓ Done" : d.near ? "<br>Within 8 miles of somewhere I've been" : ""}`))
    .on("mouseleave", hideTip);
  sizeMarks();
}
function bkSub(d) {
  const x = d.extra;
  if (d.list === "michelin") return `<br>${x[0] ? "★".repeat(x[0]) : "Bib Gourmand"} · ${esc(x[1])}<br>${esc(x[2])}`;
  if (d.list === "unesco") return `<br>${esc(x[0])}${x[1] ? " · " + esc(x[1]) : ""}`;
  if (d.list === "food") return `<br>#${x[1]} · ${esc(x[0])}`;
  if (d.list === "venues") return `<br>${esc(x[0])}`;
  return "";
}

/* ---------- info panel ---------- */
const info = $("#info"), infob = $("#infob");
info.querySelector(".x").onclick = () => info.classList.remove("on");
function visitLine(v) {
  const d = v.d0 ? (v.d0 === v.d1 || !v.d1 ? fmt(dayN(v.d0)) : fmt(dayN(v.d0), { month: "short", day: "numeric" }) + " – " + fmt(dayN(v.d1))) : v.trip.id === "base" ? "" : "Date not recorded";
  const tag = v.st === "planned" ? ' <span class="badge b-planned">planned</span>' : v.st === "likely" ? ' <span class="badge b-likely">unconfirmed</span>' : "";
  return `<li><b>${esc(v.trip.name)}</b>${tag}<small>${esc(d)}${v.note ? " · " + esc(v.note) : ""}</small></li>`;
}
function openPlace(p) {
  infob.innerHTML = `<h3>${esc(p.n)}</h3><div class="note">${esc([p.s, p.c === US ? "USA" : p.c].filter(Boolean).join(", "))} · ${p.st === "planned" ? "Planned" : LVN[p.lvl]}</div><ul>${p.visits.map(visitLine).join("")}</ul>`;
  info.classList.add("on");
}
function openCountry(name) {
  const o = countryLv.get(name);
  const ghosts = PLACES.filter(p => p.c === name && p.st === "planned");
  infob.innerHTML = `<h3>${esc(name)}</h3>` + (o ? `<div class="note">${LVN[o.lvl]}${o.lk ? " (unconfirmed)" : ""} · ${o.places.length} place${o.places.length > 1 ? "s" : ""}</div><ul>${o.places.sort((a, b) => b.lvl - a.lvl).map(p => `<li data-p="${esc(p.n)}"><b>${esc(p.n)}</b>${p.s ? ", " + esc(p.s) : ""}<small>${LVN[p.lvl]} · ${esc([...new Set(p.visits.filter(v => v.st !== "planned").map(v => v.trip.name))].join(", "))}</small></li>`).join("")}</ul>` : `<div class="note">Not yet.</div>`) +
    (ghosts.length ? `<p class="note" style="margin-top:10px">Planned but not visited: ${ghosts.map(g => esc(g.n)).join(", ")}</p>` : "");
  info.classList.add("on");
}
function openState(name) {
  const o = stateLv.get(name);
  infob.innerHTML = `<h3>${esc(name)}</h3>` + (o ? `<div class="note">${LVN[o.lvl]}${o.lk ? " (unconfirmed)" : ""} · ${o.places.length} place${o.places.length !== 1 ? "s" : ""}${o.counties ? " · " + o.counties + " logged counties" : ""}</div><ul>${o.places.sort((a, b) => b.lvl - a.lvl).map(p => `<li><b>${esc(p.n)}</b><small>${LVN[p.lvl]} · ${esc([...new Set(p.visits.filter(v => v.st !== "planned").map(v => v.trip.name))].join(", "))}</small></li>`).join("")}</ul>` : `<div class="note">Not yet.</div>`);
  info.classList.add("on");
}
function openCounty(d) {
  const o = countyLevel.get(d.id);
  infob.innerHTML = `<h3>${esc(d.properties.name)} County</h3><div class="note">${esc(stateName(d.id))} · ${o ? LVN[o.lvl] + (o.hand ? " (logged by hand)" : "") : "Not yet"}</div>` +
    (o && o.places.length ? `<ul>${o.places.map(p => `<li><b>${esc(p.n)}</b><small>${esc([...new Set(p.visits.map(v => v.trip.name))].join(", "))}</small></li>`).join("")}</ul>` : "") +
    `<p class="note own" style="margin-top:10px">Use ✎ Edit on the map to log this county by hand.</p>`;
  info.classList.add("on");
}
const stateName = fips => (states.find(s => s.id === fips.slice(0, 2)) || { properties: { name: "" } }).properties.name;

/* ---------- camera ---------- */
function fitPts(pts, dur = 800, maxK = 14, minSpan = 40) {
  if (globe) {
    const c = d3.geoCentroid({ type: "MultiPoint", coordinates: pts.map(p => [p.lon, p.lat]) });
    const spread = d3.max(pts, p => d3.geoDistance(c, [p.lon, p.lat])) || 0;
    spinTo(c[0], c[1], Math.max(1, Math.min(6, 1.2 / Math.max(0.2, Math.sin(Math.min(spread + 0.15, Math.PI / 2))))), dur);
    return;
  }
  const xs = pts.map(p => proj([p.lon, p.lat])).filter(Boolean);
  if (!xs.length) return;
  let [x0, x1] = d3.extent(xs, d => d[0]), [y0, y1] = d3.extent(xs, d => d[1]);
  if (x1 - x0 < minSpan) { x0 -= minSpan / 2; x1 += minSpan / 2; } if (y1 - y0 < minSpan) { y0 -= minSpan / 2; y1 += minSpan / 2; }
  const k = Math.max(1, Math.min(maxK, 0.8 / Math.max((x1 - x0) / W, (y1 - y0) / H)));
  const tr = d3.zoomIdentity.translate(W / 2 - k * (x0 + x1) / 2, H / 2 - k * (y0 + y1) / 2).scale(k);
  (dur ? svg.transition().duration(dur) : svg).call(zoom.transform, tr);
}
function fitTrip(t, dur) {
  const st = t.stops.filter(s => (okSt(stOf(s, t)) || t.status === "planned"));
  const pts = [...st];
  const uniq = new Set(st.map(s => s.n));
  if (uniq.size <= 2 && st[0]) pts.push(tripHome(t, st[0].d0 ? dayN(st[0].d0) : today));
  fitPts(pts, dur, 30, 8); // compact trips (ferries, one region) get a closer look
}

/* ---------- playback ---------- */
let curT = 0, playing = false, started = false, speed = 1, lastTs = 0, camTrip = undefined, stopAt = null, lastRevealN = -1;
const scrub = $("#scrub");
const lower48 = () => ({ type: "FeatureCollection", features: states.filter(f => +f.id <= 56 && !["02", "15"].includes(f.id)) });
const VIEWS = { usa: () => zoomToBounds(path.bounds(lower48()), 40, 3.3), europe: () => fitPts([{ lon: -11, lat: 35 }, { lon: 32, lat: 61 }], 700), asia: () => fitPts([{ lon: 66, lat: -9 }, { lon: 146, lat: 50 }], 700),
  namerica: () => fitPts([{ lon: -165, lat: 8 }, { lon: -52, lat: 72 }], 700), samerica: () => fitPts([{ lon: -82, lat: -55 }, { lon: -34, lat: 12 }], 700),
  africa: () => fitPts([{ lon: -18, lat: -35 }, { lon: 52, lat: 37 }], 700), oceania: () => fitPts([{ lon: 112, lat: -47 }, { lon: 180, lat: 0 }], 700) };
function statsScoped() {
  const [label, inS] = SCOPES[scope];
  const ps = PLACES.filter(p => shown(p) && inS(p.c)), conf = ps.filter(p => p.st === "visited");
  const extra = (a, b) => a > b ? `<small>incl. ${a - b} unconfirmed</small>` : "<small>&nbsp;</small>";
  const box = statBox;
  const nights = new Set(); HOLDS.forEach(h => { if (h.s.lvl === "stayed" && inS(h.s.c)) for (let d = Math.floor(h.a); d < Math.floor(h.e); d++) nights.add(d); });
  const trips = TRIPS.filter(t => okSt(t.status) && t.stops.some(s => inS(s.c) && okSt(stOf(s, t))));
  let h = "";
  if (scope === "usa") {
    const popUS = d3.sum(Object.entries(POP), ([k, v]) => +k.slice(0, 2) <= 56 ? v : 0), popGot = d3.sum([...countyLevel.keys()], k => POP[k] || 0);
    const ms = METROS.length ? metroStats() : [];
    h = box(stateLv.size, "US states", "<small>of 50 + DC</small>") + box(countyLevel.size, "US counties", `<small>of ${d3.format(",")(counties.length)} (${Math.round(countyLevel.size / counties.length * 100)}%)</small>`) + box(ps.length, "cities &amp; towns", extra(ps.length, conf.length)) +
      (popUS ? box(Math.round(popGot / 1e6) + "M", "people live in those counties", `<small>${(popGot / popUS * 100).toFixed(1)}% of Americans</small>`) : "") +
      (ms.length ? box(ms.slice(0, 100).filter(m => m.been).length, "of the 100 biggest US metros", `<small>${ms.filter(m => m.been).length} of ${ms.length} metros overall</small>`) : "");
  } else {
    const names = [...new Set(countries.map(c => c.properties.name))].filter(n => inS(n) && CTRY[n]);
    const been = names.filter(n => countryLv.has(n)), beenC = new Set(conf.map(p => p.c));
    const pop = d3.sum(names, n => CTRY[n][0]), popB = d3.sum(been, n => CTRY[n][0]);
    const prov = provinces ? provinces.filter(f => provLevel.has(f.p.id) && inS(f.p.c)).length : "…";
    h = box(been.length, "countries", been.length > beenC.size ? `<small>of ${names.length} · incl. ${been.length - beenC.size} unconfirmed</small>` : `<small>of ${names.length}</small>`) + box(prov, "states &amp; provinces") + box(ps.length, "cities &amp; towns", extra(ps.length, conf.length)) +
      box(popB > 1e9 ? (popB / 1e9).toFixed(2) + "B" : Math.round(popB / 1e6) + "M", "people live in those countries", `<small>${pop ? Math.round(popB / pop * 100) : 0}% of ${label}'s people</small>`);
  }
  h += box(trips.length, "trips", "<small>with a stop here</small>") + box(nights.size, "nights here", "<small>on dated trips</small>");
  $("#stats").innerHTML = `<div class="scopehd">${label}<a href="#" id="scopeAll">see the whole world</a></div>` + h;
  $("#scopeAll").onclick = e => { e.preventDefault(); setMode("world"); };
}
function setScope(m) { scope = SCOPES[m] ? m : "world"; $$("[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === scope)); stats(); }
function setMode(m) {
  setScope(m);
  if (globe) { if (m === "world") spinTo(-96, 30, 1); else if (m === "usa") spinTo(-97, 39, 3.2); else if (m === "europe") spinTo(12, 50, 3.5); else if (m === "asia") spinTo(105, 22, 2.2); else if (m === "namerica") spinTo(-100, 45, 1.6); else if (m === "samerica") spinTo(-60, -18, 1.8); else if (m === "africa") spinTo(18, 3, 1.6); else if (m === "oceania") spinTo(145, -25, 1.9); return; }
  if (m === "world") svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity);
  else if (VIEWS[m]) VIEWS[m]();
}
$("#globeBtn").onclick = () => setGlobe(!globe);
$$("[data-view]").forEach(b => b.onclick = () => { leaveReplay(); setMode(b.dataset.view); });
function clearIdea() { d3.select("#labels").selectAll("*").remove(); d3.select("#ghosts").selectAll(".idea").remove(); }
function play() {
  clearIdea();
  if (mode !== "world") setMode("world");
  if (!started || curT >= T_END - 0.05) { curT = T_START; camTrip = undefined; }
  free = false; syncFollow();
  started = true; playing = true; $("#play").textContent = "❚❚"; $("#play").setAttribute("aria-label", "Pause");
  info.classList.remove("on"); lastTs = 0; requestAnimationFrame(tick); drawRoutes();
}
function pause() { playing = false; $("#play").textContent = "▶"; $("#play").setAttribute("aria-label", "Play"); }
$("#play").onclick = () => playing ? pause() : play();
$$("[data-sp]").forEach(b => b.onclick = () => { speed = +b.dataset.sp; $$("[data-sp]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
scrub.oninput = () => { if (mode !== "world") setMode("world"); started = true; seek(T_START + (T_END - T_START) * scrub.value / 100); };
function seek(t) { curT = Math.max(T_START, Math.min(T_END, t)); camTrip = undefined; stopAt = null; frame(true); }
let camBase = null;
let endCam = null; // where the camera goes when a single trip or year finishes
function advance(dt) {
  const quick = stopAt == null ? 0.65 : 1; // the full history keeps flights shorter
  for (let left = dt, n = 0; left > 1e-6 && n < 60; n++) {
    const i = kfIndex(curT), a = KF[i], b = KF[i + 1]; if (!b) break;
    const span = b.t - a.t, inTrip = !!tripAt(curT) || !!tripAt(curT + 2);
    let rate = inTrip || !$("#skip").checked ? 4 : 90;
    if (b.leg) rate = Math.min(rate, span / (b.leg.secs * quick)); else if (inTrip && b.trip && span > 0.05) rate = Math.min(rate, span / (0.4 * quick)); // short stops stay up long enough to read
    rate *= speed;
    const step = Math.min(left, (b.t - curT) / rate); curT += step * rate + (step < left ? 1e-7 : 0); left -= step;
    if (stopAt != null && curT >= stopAt) return;
  }
}
function tick(ts) {
  if (!playing) return;
  const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0; lastTs = ts;
  advance(dt);
  if (stopAt != null && curT >= stopAt) { curT = stopAt; stopAt = null; frame(false, dt); pause(); if (endCam && following()) endCam(); endCam = null; return; }
  if (curT >= T_END) { curT = T_END; frame(); pause(); finish(); return; }
  frame(false, dt); requestAnimationFrame(tick);
}
function finish() { started = false; drawRoutes(); paint(); revealPlaces(); updateNow(); camWorld(); }
function frame(force, dt = 0) {
  const tr = tripAt(curT), chase = playing && !force && tr && following();
  if (chase) { if (camTrip !== tr) { stopSpin(); svg.interrupt(); } followCam(dt); }
  if (!chase || !globe) { placeTrav(curT); if (opt.routes) drawTrail(); }
  const n = PLACES.filter(p => p.first <= curT).length;
  if (n !== lastRevealN || force) { lastRevealN = n; paint(); revealPlaces(); }
  if (tr !== camTrip) {
    camTrip = tr;
    if (chase) { /* already on it */ } else if (tr) { if (!playing || !following()) fitTrip(tr, 900); } else { const nx = KF.slice(kfIndex(curT) + 1).find(k => k.trip && k.t > curT); const gap = nx ? nx.t - curT : 99, wait = gap / ($("#skip").checked ? 90 : 4) / speed; if (!nx || (following() ? wait > 0.8 : gap > 4)) camWorld(baseAt(Math.floor(curT))); }
  }
  const base = baseAt(Math.floor(curT)); // moving house between trips: go along
  if (playing && following() && !tr && camBase && base.n !== camBase) camWorld(base);
  camBase = base.n;
  scrub.value = (curT - T_START) / (T_END - T_START) * 100;
  updateNow(); movePlayhead();
}
function updateNow() {
  checkLevel();
  if (!started) {
    $("#nowDate").textContent = "Press play"; $("#nowWhere").textContent = "Watch every trip since 2002 unfold on the map";
    counter(Infinity); return;
  }
  $("#nowDate").textContent = fmt(curT, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const h = holdAt(curT), tr = tripAt(curT), l = legNow(curT);
  if (l && l.fly && l.f < 0.985) { $("#nowWhere").innerHTML = `<b style="color:${l.b.trip.color}">✈</b> ${esc(l.a.n)} → ${esc(l.b.n)} · ${esc(l.b.trip.name)}`; counter(curT); return; }
  if (h) $("#nowWhere").innerHTML = `<b style="color:${h.t.color}">●</b> ${esc(h.s.n)}${h.s.c && h.s.c !== US ? ", " + esc(h.s.c) : h.s.s ? ", " + esc(h.s.s) : ""} · ${esc(h.t.name)}`;
  else if (tr) $("#nowWhere").innerHTML = l && l.f < 0.985 ? `<b style="color:${tr.color}">●</b> ${esc(l.a.n)} → ${esc(l.b.n)} · ${esc(tr.name)}` : `<b style="color:${tr.color}">●</b> ${esc(KF[kfIndex(curT) + 1]?.n || "Home")} · ${esc(tr.name)}`;
  else { const b = baseAt(Math.floor(curT)); $("#nowWhere").textContent = b.note === "Home" ? `Home in ${b.n}` : b.note.includes(b.n) ? b.note : `${b.note}, ${b.n}`; }
  counter(curT);
}
function milesAt(t) {
  const i = kfIndex(t), a = KF[i], b = KF[i + 1];
  if (!a) return 0;
  return a.mi + (b && b.trip && b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) * (b.mi - a.mi) : 0);
}
function counter(lim) {
  const ps = PLACES.filter(p => shown(p) && (lim === Infinity || p.first <= lim));
  const cs = new Set(ps.map(p => p.c));
  const ss = lim === Infinity ? stateLv : new Set([...ps.filter(p => p.c === US).map(p => p.s), ...[...ROUTE_ST].filter(([n, t]) => t <= lim && stateLv.has(n)).map(([n]) => n)]);
  const n = (v, one, many) => `<b>${typeof v === "number" ? v.toLocaleString() : v}</b> ${v === 1 ? one : many}`;
  const parts = [n(cs.size, "country", "countries"), n(ss.size, "state", "states"), n(ps.length, "place", "places")];
  if (lim === Infinity) { $("#counter").innerHTML = parts.join(" · "); return; }
  // while the replay runs: the running totals, and the trip in progress
  const cont = new Set([...cs].map(c => CONTINENT[c]).filter(Boolean)).size;
  parts.splice(1, 0, n(cont, "continent", "continents"));
  parts.push(n(d3.bisectRight(STARTS, lim), "trip", "trips"), n(Math.round(milesAt(lim)), "mile", "miles"), n(d3.bisectLeft(NIGHTS, Math.floor(lim)), "night away", "nights away"));
  const tr = tripAt(lim) || holdAt(lim)?.t, t0 = tr && TRIP_START.get(tr);
  const now = tr && t0 != null && lim >= t0 ? `<div class="tripnow">This trip: <b>${Math.round(milesAt(lim) - milesAt(t0)).toLocaleString()}</b> miles · day <b>${Math.floor(lim - t0) + 1}</b></div>` : "";
  $("#counter").innerHTML = parts.join(" · ") + " so far" + now;
}

/* ---------- calendar ---------- */
let calCells = null, calGeo = null;
let calBy = "trip";
const CONT_COL = { "North America": "#c8553d", "South America": "#d99a2b", "Europe": "#3d6fa8", "Africa": "#8c6a3f", "Asia": "#4c8c4a", "Oceania": "#7a5ca6" };
function buildCalendar() {
  const years = d3.range(2002, dateOf(T_END).getUTCFullYear() + 1);
  const cs = 12, gap = 26, lw = 46, w = lw + 54 * cs, rowH = 7 * cs + gap;
  const dayInfo = new Map();
  for (const h of HOLDS) for (let d = Math.floor(h.a); d < Math.ceil(h.e); d++) {
    const lived = h.s.lvl === "lived";
    if (!dayInfo.has(d) || (dayInfo.get(d).lived && !lived)) dayInfo.set(d, { h, lived });
  }
  const planned = new Map();
  TRIPS.filter(t => t.status === "planned").forEach(t => t.stops.forEach(s => { if (s.d0) for (let d = dayN(s.d0); d <= dayN(s.d1 || s.d0); d++) planned.set(d, { t, s }); }));
  const svgC = d3.select("#cal").html("").append("svg").attr("width", w).attr("height", years.length * rowH + 10);
  const cells = [];
  years.forEach((y, yi) => {
    const g = svgC.append("g").attr("transform", `translate(0,${yi * rowH + 18})`);
    g.append("text").attr("class", "cal-y").attr("x", 0).attr("y", 3.5 * cs + 4).text(y);
    const jan1 = Date.UTC(y, 0, 1), off = new Date(jan1).getUTCDay();
    d3.range(12).forEach(m => { const d = (Date.UTC(y, m, 1) - jan1) / DAY; g.append("text").attr("class", "cal-m").attr("x", lw + Math.floor((d + off) / 7) * cs).attr("y", -5).text(new Date(Date.UTC(y, m, 1)).toLocaleString("en-US", { month: "short", timeZone: "UTC" })); });
    const nd = (Date.UTC(y + 1, 0, 1) - jan1) / DAY;
    for (let i = 0; i < nd; i++) {
      const n = Math.round((jan1 - T0) / DAY) + i;
      cells.push({ n, x: lw + Math.floor((i + off) / 7) * cs, y: yi * rowH + 18 + ((i + off) % 7) * cs, inf: dayInfo.get(n), pl: planned.get(n) });
    }
  });
  calGeo = { cs };
  calCells = svgC.append("g").selectAll("rect").data(cells).join("rect").attr("class", "cell")
    .attr("x", d => d.x).attr("y", d => d.y).attr("width", cs).attr("height", cs).attr("rx", 2)
    .attr("fill", d => {
      if (d.inf && calBy === "continent") { const c = CONT_COL[contOf(d.inf.h.s.c)] || "#999"; return d.inf.lived ? d3.color(c).copy({ opacity: .25 }) : stOf(d.inf.h.s, d.inf.h.t) === "likely" ? d3.color(c).copy({ opacity: .6 }) : c; }
      if (d.inf) { const st = stOf(d.inf.h.s, d.inf.h.t); return d.inf.lived ? d3.color(d.inf.h.t.color).copy({ opacity: .35 }) : st === "likely" ? d3.color(d.inf.h.t.color).copy({ opacity: .6 }) : d.inf.h.t.color; }
      if (d.n > today) return "transparent";
      const b = baseAt(d.n); return b.n === "Phoenix" ? "var(--line)" : "color-mix(in srgb,var(--line) 70%,var(--lived) 12%)";
    })
    .attr("stroke", d => !d.inf && d.pl && opt.ghost ? "var(--plan)" : null).attr("stroke-dasharray", d => !d.inf && d.pl && opt.ghost ? "2 1.5" : null)
    .on("mousemove", (e, d) => {
      const w = d.inf ? `${esc(d.inf.h.s.n)}${calBy === "continent" && contOf(d.inf.h.s.c) ? ", " + contOf(d.inf.h.s.c) : ""} · ${esc(d.inf.h.t.name)}${stOf(d.inf.h.s, d.inf.h.t) === "likely" ? " (unconfirmed)" : ""}` : d.pl && opt.ghost ? `Planned: ${esc(d.pl.s.n)} · ${esc(d.pl.t.name)}` : d.n > today ? "" : (b => `${b.note === "Home" ? "Home" : esc(b.note)}, ${esc(b.n)}`)(baseAt(d.n));
      showTip(e, `<b>${fmt(d.n, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</b><br>${w}`);
    })
    .on("mouseleave", hideTip)
    .on("click", (e, d) => { if (mode !== "world") setMode("world"); started = true; pause(); seek(d.n + 0.5); $("#map").scrollIntoView({ behavior: "smooth", block: "center" }); });
  svgC.append("rect").attr("id", "ph").attr("width", cs + 2).attr("height", cs + 2).attr("rx", 3).attr("display", "none");
  $("#calBy").innerHTML = [["trip", "Trip"], ["continent", "Continent"]].map(([v, l]) => `<button data-cb="${v}" aria-pressed="${calBy === v}">${l}</button>`).join("");
  $$("#calBy button").forEach(b => b.onclick = () => { calBy = b.dataset.cb; buildCalendar(); movePlayhead(); });
  const lg = $("#triplegend"); lg.innerHTML = "";
  if (calBy === "continent") {
    const days = {}; cells.forEach(c => { if (c.inf && !c.inf.lived) { const ct = contOf(c.inf.h.s.c); if (ct) days[ct] = (days[ct] || 0) + 1; } });
    Object.keys(CONT_COL).forEach(ct => {
      const b = document.createElement("button"); b.className = "tl" + (days[ct] ? "" : " none");
      b.innerHTML = `<i style="background-color:${CONT_COL[ct]}"></i>${ct} <span class="note">${days[ct] || 0} day${days[ct] === 1 ? "" : "s"}</span>`;
      b.onclick = () => setMode({ "North America": "namerica", "South America": "samerica", Europe: "europe", Africa: "africa", Asia: "asia", Oceania: "oceania" }[ct]);
      lg.append(b);
    });
    return;
  }
  // trip legend
  TRIPS.filter(t => okSt(t.status) && t.stops.some(s => s.d0)).sort((a, b) => dayN(a.stops.find(s => s.d0).d0) - dayN(b.stops.find(s => s.d0).d0)).forEach(t => {
    const b = document.createElement("button"); b.className = "tl" + (t.status === "likely" ? " lk" : "");
    b.innerHTML = `<i style="background-color:${t.color}"></i>${esc(t.name)} <span class="note">${t.year}</span>`;
    b.onclick = () => playTrip(t); lg.append(b);
  });
}
function movePlayhead() {
  if (!calCells) return;
  const n = Math.floor(curT), c = calCells.data().find(d => d.n === n);
  const ph = d3.select("#ph");
  if (!c || !started) { ph.attr("display", "none"); return; }
  ph.attr("display", null).attr("x", c.x - 1).attr("y", c.y - 1);
}
function playTrip(t) {
  clearIdea();
  const hs = HOLDS.filter(h => h.t === t); if (!hs.length) { fitTrip(t, 700); return; }
  if (mode !== "world") setMode("world");
  started = true; curT = hs[0].a - 0.3; camTrip = undefined; frame(true);
  stopAt = hs[hs.length - 1].e + 0.499; endCam = () => fitTrip(t, 900); free = false; syncFollow();
  playing = true; $("#play").textContent = "❚❚"; lastTs = 0; requestAnimationFrame(tick);
  $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ---------- stats ---------- */
const KEY_STATS = new Set(["countries", "US states", "US counties", "miles traveled", "trips", "nights here"]);
const statBox = (v, l, x = "<small>&nbsp;</small>") => `<div class="stat${KEY_STATS.has(l) ? " key" : ""}"><b>${v}</b><span>${l}</span>${x}</div>`; // phones show the key ones first
let scope = "world";
const SCOPES = { world: ["The world", () => true], usa: ["The USA", c => c === US], };
const contOf = c => CTRY[c] ? CTRY[c][1] : CONTINENT[c];
[["namerica", "North America"], ["samerica", "South America"], ["europe", "Europe"], ["africa", "Africa"], ["asia", "Asia"], ["oceania", "Oceania"]].forEach(([k, n]) => SCOPES[k] = [n, c => contOf(c) === n]);
function stats() {
  if (scope !== "world") return statsScoped();
  const ps = PLACES.filter(shown), conf = PLACES.filter(p => p.st === "visited");
  const cs = new Set(ps.map(p => p.c)), csC = new Set(conf.map(p => p.c));
  const ss = new Set([...stateLv.keys()]), ssC = new Set([...stateLv].filter(([, o]) => !o.lk).map(([k]) => k));
  const cont = new Set([...cs].map(c => CONTINENT[c]).filter(Boolean));
  let miles = 0;
  TRIPS.filter(t => okSt(t.status)).forEach(t => tripLegs(t).forEach(l => miles += l.mi));
  const nights = new Set(); HOLDS.forEach(h => { if (h.s.lvl === "stayed") for (let d = Math.floor(h.a); d < Math.floor(h.e); d++) nights.add(d); });
  const nCo = countyLevel.size;
  const popUS = d3.sum(Object.entries(POP), ([k, v]) => +k.slice(0, 2) <= 56 ? v : 0), popGot = d3.sum([...countyLevel.keys()], k => POP[k] || 0);
  const extra = (a, b) => a > b ? `<small>incl. ${a - b} unconfirmed</small>` : "<small>&nbsp;</small>";
  const box = statBox;
  $("#stats").innerHTML = box(cs.size, "countries", extra(cs.size, csC.size)) + box(cont.size, "continents") + box(ss.size, "US states", extra(ss.size, ssC.size)) +
    box(provinces ? provLevel.size : "…", "states &amp; provinces", `<small>worldwide</small>`) + box(nCo, "US counties", `<small>of ${d3.format(",")(counties.length)}</small>`) + box(ps.length, "cities &amp; towns", extra(ps.length, conf.length)) +
    (popUS ? box(Math.round(popGot / 1e6) + "M", "people live in those counties", `<small>${(popGot / popUS * 100).toFixed(1)}% of Americans</small>`) : "") +
    (METROS.length ? (ms => box(ms.slice(0, 100).filter(m => m.been).length, "of the 100 biggest US metros", `<small>${ms.filter(m => m.been).length} of ${ms.length} metros overall</small>`))(metroStats()) : "") + box(Math.round(miles / 1000) + "k", "miles traveled", "<small>as the crow flies</small>") + box(nights.size, "nights away", "<small>on dated trips</small>");
}
// the legs of a dated trip, home to home, in straight lines
function tripLegs(t) {
  const st = t.stops.filter(s => s.d0 && okSt(stOf(s, t))); if (!st.length) return [];
  const pts = [tripHome(t, dayN(st[0].d0)), ...st, tripBack(t, dayN(st[st.length - 1].d1 || st[st.length - 1].d0) + 1)];
  return pts.slice(1).map((b, i) => ({ a: pts[i], b, mi: geoMi(pts[i], b) }));
}

/* ---------- highlights tab: records and a recap of each year ---------- */
let hiYear = null, hiBy = "miles";
const HI_BY = [["miles", "Miles"], ["nights", "Nights away"], ["fresh", "New places"]];
const commas = n => Math.round(n).toLocaleString("en-US");
const plural = (n, one, many = one + "s") => `${commas(n)} ${n === 1 ? one : many}`;
const placeName = p => p.n + (p.c === US ? ", " + p.s : p.c === p.n ? "" : ", " + p.c);
function yearData() {
  const Y = new Map(), yr = d => dateOf(d).getUTCFullYear();
  const get = y => { if (!Y.has(y)) Y.set(y, { y, trips: [], miles: 0, nights: 0, fresh: [], countries: [], states: [] }); return Y.get(y); };
  TRIPS.filter(t => okSt(t.status) && tripLegs(t).length).forEach(t => {
    const o = get(yr(dayN(t.stops.find(s => s.d0 && okSt(stOf(s, t))).d0))); o.trips.push(t); tripLegs(t).forEach(l => o.miles += l.mi);
  });
  NIGHTS.forEach(d => get(yr(d)).nights++);
  const cs = new Map(), ss = new Map(), early = (m, k, d) => { if (k && d < Infinity && !(m.get(k) <= d)) m.set(k, d); };
  PLACES.filter(p => shown(p) && p.first < Infinity && p.n !== HOME.n).forEach(p => { get(yr(p.first)).fresh.push(p); early(cs, p.c, p.first); if (p.c === US) early(ss, p.s, p.first); });
  ROUTE_ST.forEach((d, n) => { if (stateLv.has(n)) early(ss, n, d); });
  cs.delete(US); ss.delete(HOME.s); // home doesn't count as new
  cs.forEach((d, c) => get(yr(d)).countries.push(c)); ss.forEach((d, s) => get(yr(d)).states.push(s));
  if (!Y.size) return [];
  const end = yr(today); for (let y = Math.min(...Y.keys()); y <= end; y++) get(y);
  return [...Y.values()].sort((a, b) => a.y - b.y);
}
function records(years) {
  const best = (list, f) => list.length ? list.reduce((m, x) => f(x) > f(m) ? x : m) : null;
  const trips = years.flatMap(y => y.trips), ps = PLACES.filter(p => shown(p)), R = [];
  const add = (label, value, detail, go) => R.push({ label, value, detail, go });
  if (!trips.length) return R;
  const goPlace = p => { openPlace(p); fitPts([p], 800, 5); };
  const days = t => { const s = t.stops.filter(x => x.d0 && okSt(stOf(x, t))); return dayN(s[s.length - 1].d1 || s[s.length - 1].d0) - dayN(s[0].d0) + 1; };
  const mi = t => d3.sum(tripLegs(t), l => l.mi);
  const far = best(ps, p => geoMi(HOME, p)), long = best(trips, days), most = best(trips, mi);
  const leg = best(trips.flatMap(t => tripLegs(t).map(l => ({ ...l, t }))), l => l.mi);
  add(`Farthest from ${HOME.n}`, commas(geoMi(HOME, far)) + " mi", placeName(far), () => goPlace(far));
  add("Longest trip", plural(days(long), "day"), long.name + (long.approx ? " (approx. dates)" : ""), () => showTrip(long));
  add("Most miles in one trip", commas(mi(most)) + " mi", `${most.name}, ${most.year}`, () => showTrip(most));
  add("Longest jump between stops", commas(leg.mi) + " mi", `${leg.a.n} → ${leg.b.n}`, () => showTrip(leg.t));
  const stops = t => new Set(t.stops.filter(s => okSt(stOf(s, t))).map(placeKey)).size, packed = best(trips, stops);
  add("Most stops in one trip", plural(stops(packed), "place"), `${packed.name}, ${packed.year}`, () => showTrip(packed));
  const homes = new Set(bases().map(b => b.n)), back = p => new Set(p.visits.filter(v => okSt(v.st) && v.trip.id !== "base" && v.trip.id !== "sports-venues").map(v => v.trip)).size;
  const fav = best(ps.filter(p => !homes.has(p.n)), back);
  if (fav && back(fav) > 1) {
    const tied = ps.filter(p => !homes.has(p.n) && back(p) === back(fav)); // name every place that shares the record
    add("Most returned to", plural(back(fav), "trip") + (tied.length > 1 ? " each" : ""), tied.slice(0, 4).map(placeName).join(" · ") + (tied.length > 4 ? ` and ${tied.length - 4} more` : ""), () => tied.length > 1 ? (info.classList.remove("on"), fitPts(tied, 800, 5)) : goPlace(fav));
  }
  const lat = p => Math.abs(p.lat).toFixed(1) + "°" + (p.lat < 0 ? "S" : "N"), n = best(ps, p => p.lat), s = best(ps, p => -p.lat);
  add("Farthest north", lat(n), placeName(n), () => goPlace(n)); add("Farthest south", lat(s), placeName(s), () => goPlace(s));
  return R;
}
function renderHighlights() {
  const years = yearData(), R = records(years);
  $("#records").innerHTML = R.map((r, i) => `<button class="rec" data-rec="${i}"><span>${esc(r.label)}</span><b>${esc(r.value)}</b><small>${esc(r.detail)}</small></button>`).join("");
  $$("[data-rec]").forEach(b => b.onclick = () => { leaveReplay(); R[+b.dataset.rec].go(); $("#map").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" }); });
  $("#hiBy").innerHTML = HI_BY.map(([k, l]) => `<button data-hb="${k}" aria-pressed="${k === hiBy}">${l}</button>`).join("");
  $$("[data-hb]").forEach(b => b.onclick = () => { hiBy = b.dataset.hb; renderHighlights(); });
  if (!years.length) { $("#yearBars").innerHTML = ""; $("#yearCard").innerHTML = "<p>No dated trips yet.</p>"; return; }
  if (!years.some(y => y.y === hiYear)) hiYear = (years.filter(y => y.trips.length).pop() || years[years.length - 1]).y;
  const val = y => hiBy === "fresh" ? y.fresh.length : y[hiBy], top = d3.max(years, val) || 1, bars = $("#yearBars"), x = bars.scrollLeft, first = !bars.children.length;
  const short = v => v >= 1000 ? (v / 1000).toFixed(v < 9950 ? 1 : 0) + "k" : Math.round(v);
  bars.innerHTML = years.map(y => `<button data-yr="${y.y}" aria-pressed="${y.y === hiYear}" aria-label="${y.y}: ${plural(val(y), { miles: "mile", nights: "night", fresh: "new place" }[hiBy])}"><em>${val(y) ? short(val(y)) : ""}</em><i style="height:${val(y) ? Math.max(3, val(y) / top * 120) : 0}px"></i><span>${y.y}</span></button>`).join("");
  $$("[data-yr]").forEach(b => b.onclick = () => { hiYear = +b.dataset.yr; renderHighlights(); history.replaceState(null, "", "#highlights/" + hiYear); $(`[data-yr="${hiYear}"]`).focus({ preventScroll: true }); });
  if (first) showYear(); else bars.scrollLeft = x;
  const y = years.find(o => o.y === hiYear), list = (h, a) => a.length ? `<p><b>${h}</b> ${a.map(esc).join(", ")}</p>` : "";
  $("#yearCard").innerHTML = `<h3>${y.y}</h3><div class="ynums">${[[y.trips.length, "trip"], [y.miles, "mile"], [y.nights, "night away", "nights away"], [y.fresh.length, "new place"]].map(([n, a, b]) => `<span><b>${commas(n)}</b> ${Math.round(n) === 1 ? a : b || a + "s"}</span>`).join("")}</div>` +
    list("New countries:", y.countries) + list("New states:", y.states) +
    (y.trips.length ? `<div class="triplegend">${y.trips.map(t => `<button class="tl" data-ht="${esc(t.id)}"><i style="background:${t.color}"></i>${esc(t.name)}</button>`).join("")}</div><div class="acts"><button class="btn pri" id="playYear">▶ Replay ${y.y}</button></div>` : "<p>No trips logged this year.</p>");
  $$("[data-ht]").forEach(b => b.onclick = () => playTrip(TRIPS.find(t => t.id === b.dataset.ht)));
  if ($("#playYear")) $("#playYear").onclick = () => playYear(y);
}
function showYear() { const b = $(`[data-yr="${hiYear}"]`), w = $("#yearBars"); if (b) w.scrollLeft = b.offsetLeft - w.offsetLeft - w.clientWidth / 2 + b.offsetWidth / 2; }
function playYear(y) {
  const hs = HOLDS.filter(h => y.trips.includes(h.t)); if (!hs.length) return;
  clearIdea(); if (mode !== "world") setMode("world");
  info.classList.remove("on"); started = true; curT = hs[0].a - 0.8; camTrip = undefined; frame(true);
  stopAt = d3.max(hs, h => h.e) + 0.499; endCam = () => camWorld(baseAt(Math.floor(curT))); free = false; syncFollow(); lastTs = 0;
  if (!playing) { playing = true; requestAnimationFrame(tick); }
  $("#play").textContent = "❚❚"; $("#play").setAttribute("aria-label", "Pause");
  $("#map").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" });
}
function legend() {
  const rows = [4, 3, 2, 1].map(l => `<div><i class="sw" style="background:${LVC[l]}"></i>${LVN[l]}</div>`).join("");
  $("#legend").innerHTML = rows + (opt.likely ? `<div><i class="sw" style="background:repeating-linear-gradient(45deg,var(--stayed) 0 3px,var(--land) 3px 6px)"></i>Unconfirmed</div>` : "") +
    (opt.ghost ? `<div><i class="sw" style="border:1.5px dashed var(--plan)"></i>Didn't go</div>` : "") +
    (opt.hwy ? `<div><i class="sw" style="height:3px;background:#2f5d9a"></i>Interstates &amp; highways</div>` : "") +
    (opt.pop ? (usNow === "counties" ? `<div><i class="sw" style="width:60px;background:linear-gradient(90deg,#e8eef2,#1f4e79)"></i>Population, 1k → 5M</div><div><i class="sw" style="border:2px solid var(--accent)"></i>Counties I've been to</div>` : `<div><i class="sw" style="border-radius:50%;background:#1f4e79;opacity:.5"></i>Cities over 300k</div><div><i class="sw" style="border-radius:50%;background:var(--accent)"></i>Been there</div>`) : "");
}

/* ---------- trips tab ---------- */
let tripFilter = "all", tripCont = "all";
function tripDates(t) {
  const d = t.stops.filter(s => s.d0); if (!d.length) return t.year ? String(t.year) : "Dates not recorded";
  const a = dayN(d[0].d0), b = dayN(d[d.length - 1].d1 || d[d.length - 1].d0);
  return a === b ? fmt(a) : fmt(a, { month: "short", day: "numeric", year: dateOf(a).getUTCFullYear() !== dateOf(b).getUTCFullYear() ? "numeric" : undefined }) + " – " + fmt(b) + (t.approx ? " (approx.)" : "");
}
function startFresh() {
  if (!fresh()) {
    if (!confirm("Start fresh?\n\nThis hides every built-in trip, the county log and drives so you can add your own trips from scratch. Your homes stay. Anything you added in this browser is cleared too.\n\nYou can bring the originals back with the same button.")) return;
    ["counties", "regions", "drives", "trips"].forEach(k => store.set(k, k === "drives" || k === "trips" ? [] : {}));
    store.set("fresh", true);
  } else {
    if (!confirm("Bring back the original trips, county log and drives? Trips you added stay.")) return;
    store.set("fresh", false);
  }
  undoStack = []; mergeMyTrips(); refresh(); drawRoutes(); renderDrives();
  flash(fresh() ? "Clean slate. Use ＋ Add trip to start logging." : "Original trips are back.");
}
function renderTrips() {
  const anyLk = TRIPS.some(t => t.status === "likely" || t.stops.some(s => s.st === "likely")) || BASES.some(b => b.status === "likely");
  $$(".freshBtn").forEach(b => (b.textContent = fresh() ? "Bring back the original trips" : "Start fresh…"));
  const hidden = store.get("trips", []).filter(t => t.deleted);
  $("#hiddenTrips").innerHTML = hidden.length ? `${hidden.length} deleted trip${hidden.length > 1 ? "s" : ""} hidden · <a href="#" id="unhide">bring back</a>` : "";
  if (hidden.length) $("#unhide").onclick = e => { e.preventDefault(); store.set("trips", store.get("trips", []).filter(t => !t.deleted)); mergeMyTrips(); refresh(); drawRoutes(); };
  TRIPS.forEach(t => { if (t.kindName && !KIND_LABEL[t.kind]) KIND_LABEL[t.kind] = t.kindName; });
  const kk = t => t.kind === "study" ? "education" : t.kind;
  const kinds = [["all", "All"], ...[...new Set(TRIPS.filter(t => t.status !== "planned").map(kk))].map(k => [k, kindLabel(k)])];
  const CONTS = ["North America", "South America", "Europe", "Africa", "Asia", "Oceania"];
  const tCont = t => new Set(t.stops.map(s => contOf(s.c)).filter(Boolean));
  const have = CONTS.filter(ct => TRIPS.some(t => t.status !== "planned" && tCont(t).has(ct)));
  if (tripCont !== "all" && !have.includes(tripCont)) tripCont = "all";
  $("#tripFilters").innerHTML = `<div class="seg" role="group" aria-label="Category">${kinds.map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === tripFilter}">${l}</button>`).join("")}</div>` +
    (have.length > 1 ? `<div class="seg" role="group" aria-label="Continent">${[["all", "All continents"], ...have.map(c => [c, c])].map(([k, l]) => `<button data-ct="${k}" aria-pressed="${k === tripCont}">${l}</button>`).join("")}</div>` : "");
  $$("#tripFilters [data-k]").forEach(b => b.onclick = () => { tripFilter = b.dataset.k; renderTrips(); });
  $$("#tripFilters [data-ct]").forEach(b => b.onclick = () => { tripCont = b.dataset.ct; renderTrips(); });
  if (tripFilter !== "all" && !kinds.some(([k]) => k === tripFilter)) tripFilter = "all";
  const list = TRIPS.filter(t => t.status !== "planned" && (tripFilter === "all" || kk(t) === tripFilter) && (tripCont === "all" || tCont(t).has(tripCont)))
    .sort((a, b) => (b.year || 0) - (a.year || 0) || ((b.stops[0].d0 && dayN(b.stops[0].d0)) || 0) - ((a.stops[0].d0 && dayN(a.stops[0].d0)) || 0));
  $("#tripGrid").innerHTML = list.map(t => {
    const ctry = [...new Set(t.stops.map(s => s.c === US ? s.s : s.c))];
    const uniq = [...new Set(t.stops.map(s => s.n))];
    const lk = t.stops.some(s => s.st === "likely") && t.status === "visited";
    const st = t.status === "planned" ? "planned" : t.status;
    return `<article class="card"><h3><i style="background:${t.color}"></i>${esc(t.name)}</h3>
      <div class="meta"><span class="cat">${esc(kindLabel(kk(t)))}</span><span>${esc(tripDates(t))}</span><span>${uniq.length} stop${uniq.length > 1 ? "s" : ""}</span><span class="badge b-${st}">${st === "visited" ? "been" : st === "likely" ? "unconfirmed" : "didn't go"}</span>${lk ? '<span class="badge b-likely">some stops unconfirmed</span>' : ""}</div>
      ${t.note ? `<p>${esc(t.note)}</p>` : ""}
      <div class="stops">${t.mine || t.stops.some(s => s.by) ? t.stops.map(s => `${s.by ? `<span class="by" title="${esc(BY.find(b => b[0] === byOf(s.by))?.[1].slice(2) || "")}">${BY.find(b => b[0] === byOf(s.by))?.[1].slice(0, 2) || ""}</span>` : "→ "}${esc(s.n)}`).join(" ") : uniq.slice(0, 14).map(esc).join(" → ") + (uniq.length > 14 ? " …" : "")}</div>
      <div class="note">${esc(ctry.join(" · "))}</div>
      <div class="whos" title="Who went">${whoOf(t).map(w => `<span${w === who ? ' class="on"' : ""}>${esc(whoName(w))}</span>`).join("")}</div>
      <div class="acts">${t.status !== "planned" && t.stops.some(s => s.d0) ? `<button class="btn pri" data-play="${t.id}">▶ Replay trip</button>` : ""}<button class="btn" data-show="${t.id}">Show on map</button><button class="btn own" data-edit="${t.id}">✎ Edit</button></div></article>`;
  }).join("");
  $$("[data-play]").forEach(b => b.onclick = () => playTrip(TRIPS.find(t => t.id === b.dataset.play)));
  $$("[data-show]").forEach(b => b.onclick = () => showTrip(TRIPS.find(t => t.id === b.dataset.show)));
  $$("[data-edit]").forEach(b => b.onclick = () => openTripForm(TRIPS.find(t => t.id === b.dataset.edit)));
}
function showTrip(t) {
  if (playing) pause(); started = false;
  if (mode !== "world") setMode("world");
  if (t.status === "planned" && !opt.ghost) { opt.ghost = true; refresh(); }
  drawRoutes(); revealPlaces(); paint(); updateNow();
  d3.selectAll("#routes .route").attr("opacity", d => d && d !== t ? 0.15 : 1).attr("stroke-width", d => d === t ? 3 : 1.6);
  fitTrip(t, 800); $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ---------- places tab ---------- */
function renderPlaces() {
  const ps = PLACES.filter(shown);
  const byC = d3.group(ps, p => CONTINENT[p.c] || "Other", p => p.c);
  const order = ["North America", "Europe", "Asia", "Other"];
  $("#placeList").innerHTML = order.filter(c => byC.has(c)).map(cont => {
    const ctries = [...byC.get(cont)].sort((a, b) => b[1].length - a[1].length);
    return `<div class="cont"><h3>${cont} <span class="note">${ctries.length} countr${ctries.length > 1 ? "ies" : "y"}</span></h3><div class="grid">${ctries.map(([c, list]) => {
      const lv = d3.max(list, p => p.lvl);
      list.sort((a, b) => b.lvl - a.lvl || a.n.localeCompare(b.n));
      return `<div class="ctry"><h4>${esc(c === US ? "United States" : c)} <span>${list.length} place${list.length > 1 ? "s" : ""}</span></h4>${list.map(p => {
        const yrs = [...new Set(p.visits.filter(v => v.d0 && v.st !== "planned").map(v => v.d0.slice(0, 4)))].join(", ");
        return `<div class="pl" data-n="${esc(p.n)}" data-c="${esc(p.c)}" data-s="${esc(p.s)}"><span><i class="dot" style="background:${LVC[p.lvl]}"></i>${esc(p.n)}${p.s && c === US ? `<span class="note">, ${esc(p.s)}</span>` : ""}${p.st === "likely" ? ' <span class="badge b-likely">?</span>' : ""}</span><small>${LVN[p.lvl]}${yrs ? " · " + yrs : ""}</small></div>`;
      }).join("")}</div>`;
    }).join("")}</div></div>`;
  }).join("");
  $$(".pl").forEach(el => el.onclick = () => {
    const p = PLACES.find(x => x.n === el.dataset.n && x.c === el.dataset.c && (x.s || "") === el.dataset.s);
    if (playing) pause(); started = false;
    if (mode !== "world") setMode("world"); else { drawRoutes(); paint(); revealPlaces(); }
    fitPts([p], 800, 30); openPlace(p); $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* ---------- drives: route between two places along the highway network ---------- */
const ST_ABBR = { alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE", "district of columbia": "DC", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY" };
const ABBR_ST = Object.fromEntries(Object.entries(ST_ABBR).map(([n, a]) => [a, n.replace(/\b\w/g, c => c.toUpperCase())]));
let WTOWNS = [], TOWNS = null, townsP = null, ROAD = null, NET = null, netP = null;
const loadNet = () => netP || (netP = d3.json("data/roadnet.json").then(n => (NET = n)));
const loadTowns = () => townsP || (townsP = Promise.all([d3.json("data/towns.json"), d3.json("data/worldtowns.json").catch(() => [])]).then(([t, w]) => { TOWNS = t; WTOWNS = w; }));
const countyAt = (lon, lat) => counties.find(c => inBB(c, { lat, lon }, 0) && d3.geoContains(c, [lon, lat]));
const countryAt = (lon, lat) => (countries.find(c => d3.geoContains(c, [lon, lat])) || { properties: { name: "" } }).properties.name;
function withRegion(r) { // fill in country and US state for a resolved place
  if (!r.c) r.c = countryAt(r.lon, r.lat) || US;
  if (r.c === US && !r.s) { const f = countyAt(r.lon, r.lat); r.s = f ? stateName(f.id) : ""; }
  return r;
}
const allDrives = () => [...LOG_D(), ...mineOnly("drives", [])];
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^(st\.?|saint)\s/, "saint ").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function resolvePlace(text) {
  text = text.trim(); if (!text) return null;
  const ll = text.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (ll) return withRegion({ name: text, lat: +ll[1], lon: +ll[2] });
  const r = resolvePlace0(text); return r && withRegion(r);
}
function resolvePlace0(text) {
  let [name, st] = text.split(",").map(x => x.trim());
  if (!st) { // "Denver Colorado" / "Denver CO"
    const m = text.match(/^(.*?)\s+([A-Za-z]{2}|[A-Za-z ]+)$/);
    if (m) { const a = m[2].length === 2 ? m[2].toUpperCase() : ST_ABBR[m[2].toLowerCase().trim()]; if (a && ABBR_ST[a]) { name = m[1]; st = a; } }
  } else st = st.length === 2 && ABBR_ST[st.toUpperCase()] ? st.toUpperCase() : ST_ABBR[st.toLowerCase()] || st;
  const ctry = st && !ABBR_ST[st] ? norm(st) : null;
  const q = norm(name);
  const cm = q.match(/^(.*) (county|parish|borough)$/);
  if (cm) { const f = counties.find(c => norm(c.properties.name) === cm[1] && (!st || ST_ABBR[stateName(c.id).toLowerCase()] === st)); if (f) { const [lon, lat] = d3.geoCentroid(f); return { name: `${f.properties.name} County, ${ST_ABBR[stateName(f.id).toLowerCase()]}`, lat, lon, c: US, s: stateName(f.id) }; } }
  const pick = list => list.length ? list.reduce((a, b) => (b[4] > a[4] ? b : a)) : null;
  const p = PLACES.find(p => norm(p.n) === q && (!ctry || norm(p.c) === ctry) && (!st || ctry || p.s === ABBR_ST[st]));
  if (p) return { name: p.n, lat: p.lat, lon: p.lon, c: p.c, s: p.s };
  const fromUS = t => ({ name: t[0], lat: t[2], lon: t[3], c: US, s: ABBR_ST[t[1]] });
  const fromW = t => ({ name: t[0], lat: t[2], lon: t[3], c: t[1] });
  if (!ctry) {
    const inSt = TOWNS.filter(t => !st || t[1] === st);
    const t = pick(inSt.filter(t => norm(t[0]) === q)), w = st ? null : pick(WTOWNS.filter(t => norm(t[0]) === q));
    if (t && (!w || t[4] >= w[4])) return fromUS(t); if (w) return fromW(w);
  }
  const wt = pick(WTOWNS.filter(t => norm(t[0]) === q && (!ctry || norm(t[1]).startsWith(ctry))));
  if (wt) return fromW(wt);
  const c = CITIES.find(c => norm(c[0]) === q && (!ctry || norm(c[3]).startsWith(ctry)));
  if (c) return { name: c[0], lat: c[1], lon: c[2], c: c[3] };
  const t2 = !ctry && pick(TOWNS.filter(t => (!st || t[1] === st) && norm(t[0]).startsWith(q)));
  return t2 ? fromUS(t2) : null;
}
function suggest(input) {
  const q = norm(input.value.split(",")[0]); const box = $("#" + input.dataset.sug);
  if (!TOWNS || q.length < 2) { box.innerHTML = ""; return; }
  const mine = PLACES.filter(p => norm(p.n).startsWith(q)).slice(0, 3).map(p => [p.n, p.c === US ? ST_ABBR[(p.s || "").toLowerCase()] || p.s : p.c, 0, 0, 0, true]);
  const hits = [...mine, ...[...TOWNS.filter(t => norm(t[0]).startsWith(q)).slice(0, 8), ...(input.dataset.us ? [] : WTOWNS.filter(t => norm(t[0]).startsWith(q)).slice(0, 8))].sort((a, b) => b[4] - a[4])]
    .filter((t, i, a) => a.findIndex(u => u[0] === t[0] && u[1] === t[1]) === i).slice(0, 8);
  box.innerHTML = hits.map(t => `<button type="button" data-v="${esc(t[0])}, ${esc(t[1])}">${esc(t[0])}, ${esc(t[1])} <span class="note">${t[5] ? "been" : d3.format(".2~s")(t[4])}</span></button>`).join("");
  box.querySelectorAll("button").forEach(b => b.onmousedown = e => { e.preventDefault(); input.value = b.dataset.v; box.innerHTML = ""; });
}
// graph from data/roadnet.json: vertices snapped to ~1 km; faster road classes preferred; loose ends joined to the nearest road within ~8 km
function buildRoad() {
  const key = (x, y) => Math.round(x * 100) + "," + Math.round(y * 100);
  const idx = new Map(), X = [], Y = [], adj = [], line = [];
  const node = (x, y, li) => { const k = key(x, y); let i = idx.get(k); if (i === undefined) { i = X.length; idx.set(k, i); X.push(x); Y.push(y); adj.push([]); line.push(li); } return i; };
  const mi = (i, j) => d3.geoDistance([X[i], Y[i]], [X[j], Y[j]]) * MI;
  const link = (i, j, f) => { if (i === j) return; const w = mi(i, j) * f; adj[i].push(j, w); adj[j].push(i, w); };
  let li = 0;
  const COST = [1, 1.06, 1.15, 1.35]; // Interstate, major highway, secondary highway, road
  NET.r.forEach(([c, q]) => {
    li++; let x = q[0], y = q[1], prev = node(x / 1000, y / 1000, li);
    for (let n = 2; n < q.length; n += 2) { x += q[n]; y += q[n + 1]; const cur = node(x / 1000, y / 1000, li); link(prev, cur, COST[c]); prev = cur; }
  });
  const G = 0.1, grid = new Map(), gk = (x, y) => Math.floor(x / G) + "," + Math.floor(y / G);
  X.forEach((x, i) => { const k = gk(x, Y[i]); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
  const near = (x, y, r, test) => { let best = -1, bd = Infinity; const cx = Math.floor(x / G), cy = Math.floor(y / G), s = Math.ceil(r / G);
    for (let a = -s; a <= s; a++) for (let b = -s; b <= s; b++) (grid.get((cx + a) + "," + (cy + b)) || []).forEach(j => { const d = Math.hypot((X[j] - x) * Math.cos(y * Math.PI / 180), Y[j] - y); if (d < bd && d <= r && test(j)) { bd = d; best = j; } });
    return best; };
  X.forEach((x, i) => { if (adj[i].length === 2) { const j = near(x, Y[i], 0.08, j => line[j] !== line[i]); if (j >= 0) link(i, j, 1.5); } });
  const within = (x, y, r) => { const res = [], cx = Math.floor(x / G), cy = Math.floor(y / G), s = Math.ceil(r / G);
    for (let a = -s; a <= s; a++) for (let b = -s; b <= s; b++) (grid.get((cx + a) + "," + (cy + b)) || []).forEach(j => { if (Math.hypot((X[j] - x) * Math.cos(y * Math.PI / 180), Y[j] - y) <= r) res.push(j); });
    return res; };
  ROAD = { X, Y, adj, near, within };
}
// start and end connect to every road within ~10 mi (or the nearest within ~40 mi), so a stray side road can't trap the route
function route(a, b) {
  const { X, Y, adj, near, within } = ROAD;
  const straight = [[a.lon, a.lat], [b.lon, b.lat]];
  const ends = p => { let js = within(p.lon, p.lat, 0.15); if (!js.length) { const j = near(p.lon, p.lat, 0.6, () => true); js = j >= 0 ? [j] : []; } return new Map(js.map(j => [j, d3.geoDistance([p.lon, p.lat], [X[j], Y[j]]) * MI * 1.6])); };
  const S = ends(a), T = ends(b);
  if (!S.size || !T.size) return straight;
  const h = i => d3.geoDistance([X[i], Y[i]], [b.lon, b.lat]) * MI;
  const g = new Float64Array(X.length).fill(Infinity), from = new Int32Array(X.length).fill(-1), heap = [];
  let best = Infinity, t = -1;
  const push = it => { heap.push(it); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  S.forEach((c, j) => { g[j] = c; push([c + h(j), j]); });
  while (heap.length) {
    const [f, i] = pop(); if (f >= best) break; if (f - h(i) > g[i] + 1e-9) continue;
    if (T.has(i) && g[i] + T.get(i) < best) { best = g[i] + T.get(i); t = i; }
    const e = adj[i]; for (let n = 0; n < e.length; n += 2) { const j = e[n], ng = g[i] + e[n + 1]; if (ng < g[j]) { g[j] = ng; from[j] = i; push([ng + h(j), j]); } }
  }
  if (t < 0 || best > 3 * d3.geoDistance([a.lon, a.lat], [b.lon, b.lat]) * MI + 50) return straight;
  const pts = []; for (let i = t; i >= 0; i = from[i]) pts.push([X[i], Y[i]]);
  return [[a.lon, a.lat], ...pts.reverse(), [b.lon, b.lat]];
}
function countiesAlong(pts) {
  const out = []; let last = null;
  const at = (lon, lat) => {
    if (last && d3.geoContains(last, [lon, lat])) return last;
    return counties.find(c => inBB(c, { lat, lon }, 0) && d3.geoContains(c, [lon, lat])) || null;
  };
  for (let n = 0; n < pts.length; n++) {
    const a = pts[n], b = pts[n + 1] || a, steps = Math.max(1, Math.ceil(d3.geoDistance(a, b) * MI / 1.5));
    for (let k = 0; k < steps; k++) { const [lon, lat] = d3.geoInterpolate(a, b)(k / steps); const f = at(lon, lat); if (f) { last = f; if (out[out.length - 1] !== f.id) out.push(f.id); } }
  }
  return [...new Set(out)];
}
async function addDrive() {
  const raw = [$("#dFrom").value, $("#dVia").value, $("#dTo").value];
  if (/\sto\s/i.test(raw[0]) && !raw[2]) { const [f, t] = raw[0].replace(/^drove\s+(from\s+)?/i, "").split(/\s+to\s+/i); raw[0] = f; raw[2] = t; }
  const msg = $("#driveMsg"); msg.textContent = "Finding the route…";
  await Promise.all([loadTowns(), loadNet()]);
  if (!ROAD) buildRoad();
  const stops = raw.flatMap((t, i) => i === 1 ? t.split(/;|\s+then\s+|\s+and\s+/).filter(x => x.trim()) : [t]).map(t => t.trim()).filter(Boolean);
  if (stops.length < 2) { msg.textContent = "Type where you started and where you ended up."; return; }
  const res = stops.map(resolvePlace), bad = stops.filter((t, i) => !res[i]);
  if (bad.length) { msg.textContent = `Couldn't find ${bad.map(b => `"${b}"`).join(", ")}. Try "Town, ST".`; return; }
  let pts = []; for (let i = 0; i < res.length - 1; i++) pts = pts.concat(route(res[i], res[i + 1]));
  const c = countiesAlong(pts);
  const miles = Math.round(d3.sum(d3.pairs(pts), ([a, b]) => d3.geoDistance(a, b)) * MI);
  const simp = pts.filter((p, i) => i === 0 || i === pts.length - 1 || i % 2 === 0).map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
  const before = new Set(countyLevel.keys());
  const dv = { from: res[0].name, to: res[res.length - 1].name, via: res.slice(1, -1).map(r => r.name), mi: miles, c, p: simp };
  if (!dv.via.length) delete dv.via;
  store.set("drives", [...store.get("drives", []), dv]);
  undoStack.push({ kind: "drive" });
  computeLevels(); paint(); drawDrives(); editStatus(); afterEdit(); renderDrives();
  const added = c.filter(id => !before.has(id));
  msg.innerHTML = `<b>${esc(dv.from)} → ${esc(dv.to)}</b>: ${miles} mi along highways, ${c.length} counties${added.length ? `, <b>${added.length} new</b>` : ", none new"}.`;
  $("#dFrom").value = $("#dVia").value = $("#dTo").value = "";
}
function removeDrive(i) {
  const ds = store.get("drives", []); ds.splice(i, 1); store.set("drives", ds);
  computeLevels(); paint(); drawDrives(); afterEdit(); renderDrives(); editStatus();
}
function renderDrives() {
  const el = $("#driveList"); if (!el) return;
  const base = LOG_D().length, all = allDrives();
  el.innerHTML = all.length ? all.map((d, i) => `<span class="drv">${esc(d.from.split(",")[0])} → ${d.via ? d.via.map(v => esc(v.split(",")[0])).join(" → ") + " → " : ""}${esc(d.to.split(",")[0])} <span class="note">${d.mi} mi · ${d.c.length} counties</span>${i >= base ? `<button title="Remove this drive" data-rm="${i - base}">✕</button>` : ""}</span>`).join("") : "";
  el.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => removeDrive(+b.dataset.rm));
}
function drawDrives() {
  const g = d3.select("#drives"); g.selectAll("*").remove();
  if (!opt.routes) return;
  g.selectAll("path").data(allDrives()).join("path").attr("class", "drive").attr("d", d => path({ type: "LineString", coordinates: d.p }))
    .on("mousemove", (e, d) => showTip(e, `<b>Drive: ${esc(d.from)} → ${esc(d.to)}</b><br>${d.mi} mi · ${d.c.length} counties`)).on("mouseleave", hideTip);
}
$("#addDrive").onclick = addDrive;
["dFrom", "dVia", "dTo"].forEach(id => { const el = $("#" + id); el.dataset.us = 1; el.onfocus = () => loadTowns(); el.oninput = () => suggest(el); el.onblur = () => setTimeout(() => ($("#" + el.dataset.sug).innerHTML = ""), 150); el.onkeydown = e => { if (e.key === "Enter") addDrive(); }; });

/* ---------- trip builder ---------- */
const BY = [["drive", "🚗 Car / bus"], ["train", "🚆 Train"], ["fly", "✈ Plane"], ["boat", "⛴ Boat"]];
const byOf = v => (v === "bus" ? "drive" : v);
const KIND_LABEL = { trip: "Trip", family: "Family", friends: "Friends", sports: "Sports", football: "Football", study: "Education", education: "Education", work: "Work", concert: "Concerts & events" };
const kindLabel = k => KIND_LABEL[k] || k;
const customKinds = new Set();
const kindsAll = () => [...new Set(["trip", "family", "friends", "sports", "football", "education", "work", "concert", ...customKinds, ...TRIPS.map(t => t.kind === "study" ? "education" : t.kind).filter(Boolean)])];
function fillKinds(sel) { $("#tKind").innerHTML = kindsAll().map(k => `<option value="${esc(k)}"${k === sel ? " selected" : ""}>${esc(kindLabel(k))}</option>`).join("") + `<option value="__new">＋ New category…</option>`; }
let editingTrip = null;
function fillWho(sel) { $("#tWho").innerHTML = PEOPLE.map(([k, l]) => `<label><input type="checkbox" value="${k}"${sel.includes(k) ? " checked" : ""}> ${esc(l)}</label>`).join(""); }
function setWho(w) {
  if (playing) pause(); if (editing) setEditing(false);
  started = false; curT = 0; scrub.value = 0; stopAt = null; camTrip = undefined; lastRevealN = -1;
  who = w; info.classList.remove("on"); hideTip(); clearIdea(); nearCache.clear();
  const q = new URLSearchParams(location.search); w === "me" ? q.delete("who") : q.set("who", w);
  history.replaceState(null, "", location.pathname + (q.size ? "?" + q : "") + location.hash);
  whoBar(); mergeMyTrips(); refresh(); updateNow();
}
const LEDE = $(".lede").textContent;
function whoBar() {
  $("#whoSeg").innerHTML = PEOPLE.map(([k, l]) => `<button data-who="${k}" aria-pressed="${k === who}">${esc(l)}</button>`).join("");
  $$("#whoSeg button").forEach(b => b.onclick = () => setWho(b.dataset.who));
  document.body.classList.toggle("other", !isMe());
  $(".lede").textContent = isMe() ? LEDE : `The trips ${whoName(who)} went on, from the family trips logged here. Press play to watch them day by day, or click a place for the details.`;
}
whoBar();
function stopRow(s = {}) {
  const row = document.createElement("div"); row.className = "tstop";
  row.innerHTML = `<span class="tnum"></span>
    <span class="ac"><input class="tp" placeholder="Place, e.g. Nashville, TN" value="${esc(s.q || s.n && (s.n + (s.c === US && s.s ? ", " + (ST_ABBR[s.s.toLowerCase()] || s.s) : s.c && s.c !== US ? ", " + s.c : "")) || "")}" autocomplete="off"><span class="sug"></span></span>
    <select class="tby" title="How I got here">${BY.map(([v, l]) => `<option value="${v}"${byOf(s.by || "drive") === v ? " selected" : ""}>${l}</option>`).join("")}</select>
    <input class="td0" type="date" title="Arrived" value="${s.d0 || ""}"><input class="td1" type="date" title="Left" value="${s.d1 || ""}">
    <select class="tlv" title="How long">${[["passed", "Passed through"], ["visited", "Visited"], ["stayed", "Stayed the night"]].map(([v, l]) => `<option value="${v}"${(s.lvl || "visited") === v ? " selected" : ""}>${l}</option>`).join("")}</select>
    <span class="tmv"><button type="button" class="tup" title="Move up">↑</button><button type="button" class="tdn" title="Move down">↓</button><button type="button" class="trm" title="Remove stop">✕</button></span>`;
  const inp = row.querySelector(".tp"), box = row.querySelector(".sug");
  if (s.lat != null) { row._orig = s; row._q0 = inp.value; }
  box.id = "sg" + Math.random().toString(36).slice(2); inp.dataset.sug = box.id;
  inp.onfocus = () => loadTowns(); inp.oninput = () => suggest(inp); inp.onblur = () => setTimeout(() => (box.innerHTML = ""), 150);
  row.querySelector(".tup").onclick = () => { row.previousElementSibling && row.parentNode.insertBefore(row, row.previousElementSibling); numberStops(); };
  row.querySelector(".tdn").onclick = () => { row.nextElementSibling && row.parentNode.insertBefore(row.nextElementSibling, row); numberStops(); };
  row.querySelector(".trm").onclick = () => { row.remove(); numberStops(); };
  row.querySelector(".td0").onchange = e => { const d1 = row.querySelector(".td1"); if (!d1.value || d1.value < e.target.value) d1.value = e.target.value; const nx = row.nextElementSibling?.querySelector(".td0"); if (nx && !nx.value) nx.value = d1.value; };
  return row;
}
function numberStops() { $$("#tStops .tstop").forEach((r, i) => (r.querySelector(".tnum").textContent = i + 1)); }
function openTripForm(t) {
  editingTrip = t || null;
  $("#tName").value = t ? t.name : ""; fillKinds(t ? (t.kind === "study" ? "education" : t.kind) : "trip"); $("#tNote").value = t ? t.note || "" : "";
  $("#tFrom").innerHTML = `<option value="">Home at the time</option>` + [...new Set(BASES.map(b => b.n))].map(n => `<option${t && t.from === n ? " selected" : ""}>${esc(n)}</option>`).join("");
  $("#tStatus").value = t ? t.status : "visited"; fillWho(t ? whoOf(t) : [who]);
  // older trips don't say how each leg was traveled: short legs inside one country → car/bus, the rest → plane
  const guess = (a, b) => a && b && a.c === b.c && geoMi(a, b) < 400 ? "drive" : "fly";
  const home0 = t ? (t.from ? baseByName(t.from) : baseAt(t.stops[0]?.d0 ? dayN(t.stops[0].d0) - 1 : today)) : null;
  const home0c = home0 && { ...home0, c: home0.c || US };
  $("#tBack").value = t ? byOf(t.backBy || (t.mine ? "drive" : guess(t.stops[t.stops.length - 1], home0c))) : "drive";
  $("#tStops").innerHTML = ""; (t ? t.stops.map((s, i) => s.by ? s : { ...s, by: guess(i ? t.stops[i - 1] : home0c, s) }) : [{}, {}]).forEach(s => $("#tStops").append(stopRow(s))); numberStops();
  const edited = t && isBuiltIn(t.id) && myTripsAll().some(x => x.id === t.id);
  $("#tMsg").textContent = t && !t.mine ? "Saving keeps your version of this trip in place of the original." : ""; $("#tDel").hidden = !t; $("#tRestore").hidden = !edited; $("#tripTitle").textContent = t ? "Edit trip" : "Add a trip";
  $("#tripDlg").showModal(); loadTowns();
}
async function saveTrip() {
  const msg = $("#tMsg"), rows = $$("#tStops .tstop");
  const raw = rows.map(r => ({ orig: r._orig && r.querySelector(".tp").value.trim() === r._q0 ? r._orig : null, q: r.querySelector(".tp").value.trim(), by: r.querySelector(".tby").value, d0: r.querySelector(".td0").value || null, d1: r.querySelector(".td1").value || null, lvl: r.querySelector(".tlv").value })).filter(s => s.q);
  if (!raw.length) { msg.textContent = "Add at least one place."; return; }
  const went = $$("#tWho input:checked").map(c => c.value);
  if (!went.length) { msg.textContent = "Pick who went."; return; }
  msg.textContent = "Looking up places…";
  await loadTowns();
  const res = raw.map(s => s.orig ? { name: s.orig.n, n: s.orig.n, lat: s.orig.lat, lon: s.orig.lon, c: s.orig.c, s: s.orig.s, note: s.orig.note, st: s.orig.st } : resolvePlace(s.q)), bad = raw.filter((s, i) => !res[i]);
  if (bad.length) { msg.textContent = `Couldn't find ${bad.map(b => `"${b.q}"`).join(", ")}. Try "Town, ST", "Town, Country" or "lat, lon".`; return; }
  const from = $("#tFrom").value, d0 = raw.find(s => s.d0)?.d0;
  const home = from ? baseByName(from) : baseAt(d0 ? dayN(d0) - 1 : today);
  const needRoad = raw.some(s => s.by === "drive") || $("#tBack").value === "drive";
  if (needRoad) { msg.textContent = "Routing the drives…"; await loadNet(); if (!ROAD) buildRoad(); }
  const simp = pts => pts.filter((p, i) => i % 2 === 0).map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
  const stops = raw.map((s, i) => {
    const r = res[i], prev = i ? res[i - 1] : { lat: home.lat, lon: home.lon };
    const st = { n: r.n || r.name.replace(/,.*$/, ""), lat: +r.lat.toFixed(4), lon: +r.lon.toFixed(4), c: r.c, d0: s.d0, d1: s.d1 || s.d0, lvl: s.lvl, by: s.by };
    if (r.s) st.s = r.s;
    if (r.note) st.note = r.note;
    if (r.st && $("#tStatus").value === "likely") st.st = r.st;
    if (s.by === "drive") { const pts = route(prev, r); st.p = simp(pts.slice(1, -1)); st.cs = countiesAlong(pts); st.mi = Math.round(d3.sum(d3.pairs(pts), ([a, b]) => d3.geoDistance(a, b)) * MI); }
    return st;
  });
  const t = { id: editingTrip ? editingTrip.id : "my-" + Date.now().toString(36), name: $("#tName").value.trim() || `${stops[0].n}${stops.length > 1 ? " to " + stops[stops.length - 1].n : ""}`,
    year: d0 ? +d0.slice(0, 4) : new Date().getFullYear(), kind: $("#tKind").value === "__new" ? "trip" : $("#tKind").value, kindName: kindLabel($("#tKind").value), status: $("#tStatus").value, note: $("#tNote").value.trim(), who: went, stops, mine: true };
  if (from) t.from = from;
  t.backBy = $("#tBack").value;
  if (t.backBy === "drive") { const last = res[res.length - 1], pts = route(last, home); t.backP = simp(pts.slice(1, -1)); t.backCs = countiesAlong(pts); }
  const all = store.get("trips", []).filter(x => x.id !== t.id);
  store.set("trips", [...all, t]);
  $("#tripDlg").close();
  if (went.includes(who)) { mergeMyTrips(); refresh(); drawRoutes(); } else setWho(went[0]);
  const drove = d3.sum(stops, s => s.mi || 0);
  flash(`Saved "${t.name}": ${stops.length} stop${stops.length > 1 ? "s" : ""}${drove ? `, ${drove} mi driven` : ""}. It's on the map, calendar and Trips tab.`);
  showTrip(TRIPS.find(x => x.id === t.id));
}
function deleteTrip() {
  if (!editingTrip || !confirm(`Delete "${editingTrip.name}"?`)) return;
  const rest = store.get("trips", []).filter(x => x.id !== editingTrip.id);
  const keepHidden = isBuiltIn(editingTrip.id) || (typeof MY_TRIPS !== "undefined" && MY_TRIPS.some(x => x.id === editingTrip.id));
  store.set("trips", keepHidden ? [...rest, { id: editingTrip.id, deleted: true, mine: true }] : rest);
  $("#tripDlg").close(); mergeMyTrips(); refresh(); drawRoutes(); flash("Trip deleted.");
}
function flash(t) { const f = $("#flash"); f.textContent = t; f.hidden = false; clearTimeout(f._t); f._t = setTimeout(() => (f.hidden = true), 6000); }
$("#tAdd").onclick = () => { $("#tStops").append(stopRow({ d0: $$("#tStops .td1").pop()?.value || "" })); numberStops(); };
$("#tSave").onclick = saveTrip;
$("#tRestore").onclick = () => { if (!editingTrip) return; store.set("trips", store.get("trips", []).filter(x => x.id !== editingTrip.id)); $("#tripDlg").close(); mergeMyTrips(); refresh(); drawRoutes(); flash("Restored the original trip."); }; $("#tDel").onclick = deleteTrip; $("#tCancel").onclick = () => $("#tripDlg").close();
$$(".addTrip").forEach(b => b.onclick = () => openTripForm());
$$(".freshBtn").forEach(b => b.onclick = startFresh);
fillKinds("trip");
$("#tKind").onchange = e => { if (e.target.value !== "__new") return; const n = (prompt("Name the category (e.g. Road trips, Weddings, Work):") || "").trim(); if (n) { KIND_LABEL[n.toLowerCase()] = n; customKinds.add(n.toLowerCase()); fillKinds(n.toLowerCase()); } else fillKinds("trip"); };

/* ---------- counties tab ---------- */
let editing = false, sortKey = "pct", sortDir = -1;
let painting = false, brush = 2, undoStack = [], refreshT = null;
addEventListener("pointerup", () => { painting = false; });
const changeCount = () => Object.keys(store.get("counties", {})).length + Object.keys(store.get("regions", {})).length + store.get("drives", []).length + store.get("trips", []).length;
function baselineOf(kind, id) {
  const log = kind === "counties" ? LOG_C() : LOG_R();
  const a = kind === "counties" ? countyAuto.get(id) : provAuto.get(id);
  const auto = a ? a.lvl : 0;
  return id in log ? (log[id] ? Math.max(log[id], a && !a.lk ? a.lvl : 0) : 0) : auto;
}
function setUnit(kind, id, lvl, record = true) {
  const e = store.get(kind, {}), prev = e[id];
  if (lvl === baselineOf(kind, id)) delete e[id]; else e[id] = lvl;
  if (e[id] === prev) return false;
  if (record) undoStack.push({ kind, id, prev });
  store.set(kind, e);
  return true;
}
function paintUnit(kind, id) {
  if (!setUnit(kind, id, brush)) return;
  if (kind === "counties") computeLevels(); else computeProv();
  paint(); editStatus();
  const nm = kind === "counties" ? (d => `${d.properties.name} County, ${stateName(id)}`)(counties.find(c => c.id === id)) : (f => `${f.p.n}, ${f.p.c}`)(provinces.find(f => f.p.id === id));
  $("#editMsg").textContent = `${nm} → ${brush ? LVN[brush] : "not visited"}`;
  clearTimeout(refreshT); refreshT = setTimeout(afterEdit, 300);
}
function afterEdit() { resetCityBeen(); if (opt.bucket === "cities" || opt.bucket === "metros") drawBucket(); if (opt.pop) drawPop(); computeProv(); renderContinents(); renderPassport(); renderCounties(); renderMetros(); renderRegions(); stats(); }
function undoEdit() {
  const u = undoStack.pop(); if (!u) return;
  if (u.kind === "drive") { const ds = store.get("drives", []); ds.pop(); store.set("drives", ds); computeLevels(); paint(); drawDrives(); editStatus(); afterEdit(); renderDrives(); return; }
  const e = store.get(u.kind, {}); if (u.prev === undefined) delete e[u.id]; else e[u.id] = u.prev; store.set(u.kind, e);
  computeLevels(); computeProv(); paint(); editStatus(); afterEdit();
}
function editStatus() {
  const n = changeCount();
  $("#editCount").textContent = n ? `${n} change${n > 1 ? "s" : ""} in this browser` : "No changes yet";
  $("#undoE").disabled = !undoStack.length;
  $$("#brush button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.l === brush));
}
function setEditing(on) {
  editing = on;
  $("#editbar").hidden = !on; $("#mEdit").setAttribute("aria-pressed", on);
  $("#editC").setAttribute("aria-pressed", on); $("#editC").classList.toggle("pri", on);
  $("#map").classList.toggle("editing", on);
  if (on) {
    if (playing) pause(); started = false; info.classList.remove("on");
    if (globe) setGlobe(false);
    if (opt.us !== "counties") setUs("counties");
    if (mode === "world") setMode("usa");
    applyLevel();
    $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  editStatus(); renderDrives();
}
$("#mEdit").onclick = () => setEditing(!editing);
$("#editC").onclick = () => setEditing(!editing);
$("#doneE").onclick = () => setEditing(false);
$("#undoE").onclick = undoEdit;
$$("#brush button").forEach(b => b.onclick = () => { brush = +b.dataset.l; editStatus(); });
addEventListener("keydown", e => { if (editing && (e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undoEdit(); } });
function saveDialog() {
  const n = changeCount();
  infob.innerHTML = `<h3>Save to the live site</h3><p class="note">${n ? `You have ${n} change${n > 1 ? "s" : ""}.` : "No changes yet."} They're saved in this browser right away, but the public site only shows what's in <code>js/data.js</code>.</p>
    <p class="note">To publish them, copy your log and send it to Claude, or paste it over the <code>COUNTY_LOG</code> and <code>REGION_LOG</code> lines in <code>js/data.js</code> on GitHub.</p>
    <p><button class="btn pri" id="copyLog">Copy my county log</button></p><p class="note" id="copyMsg"></p>`;
  info.classList.add("on");
  $("#copyLog").onclick = copyLog;
}
function logText() {
  const sortObj = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).sort());
  return "const COUNTY_LOG = " + JSON.stringify(sortObj(edits())) + ";\nconst REGION_LOG = " + JSON.stringify(sortObj(regionEdits())) + ";\nconst DRIVE_LOG = " + JSON.stringify(allDrives()) + ";\nconst MY_TRIPS = " + JSON.stringify(myTripsAll().map(({ color, ...t }) => t)) + ";" + (fresh() ? "\nconst FRESH = true; // started fresh: built-in trips and logs are off" : "");
}
function copyLog() {
  const t = logText();
  navigator.clipboard?.writeText(t).then(() => { const m = $("#copyMsg") || $("#editNote"); m.textContent = "Copied. Paste it to Claude or into js/data.js."; }, () => prompt("Copy this:", t));
}
$("#saveE").onclick = saveDialog;
$("#copyC").onclick = copyLog;
$("#resetC").onclick = () => { if (confirm("Clear the counties and regions you logged in this browser?")) { store.set("counties", {}); store.set("regions", {}); store.set("drives", []); undoStack = []; renderDrives(); computeLevels(); computeProv(); paint(); renderContinents(); renderPassport(); renderCounties(); renderMetros(); renderRegions(); stats(); } };
function renderCounties() {
  const rows = states.filter(s => +s.id <= 56).map(s => {
    const total = counties.filter(c => c.id.slice(0, 2) === s.id).length;
    const got = [...countyLevel.keys()].filter(id => id.slice(0, 2) === s.id).length;
    const ids = counties.filter(c => c.id.slice(0, 2) === s.id).map(c => c.id);
    const pAll = d3.sum(ids, i => POP[i] || 0), pGot = d3.sum(ids.filter(i => countyLevel.has(i)), i => POP[i] || 0);
    return { id: s.id, n: s.properties.name, total, got, pct: total ? got / total : 0, ppct: pAll ? pGot / pAll : 0, st: stateLv.get(s.properties.name) };
  });
  const tot = d3.sum(rows, r => r.total), got = d3.sum(rows, r => r.got), stN = rows.filter(r => r.st || r.got).length;
  const byLvl = [4, 3, 2, 1].map(l => [...countyLevel.values()].filter(o => o.lvl === l).length);
  $("#cSummary").innerHTML = `<div class="stats" style="margin-top:0"><div class="stat"><b>${got}</b><span>counties of ${tot.toLocaleString()}</span><small>${(got / tot * 100).toFixed(1)}%</small></div><div class="stat"><b>${stN}</b><span>states of 51</span><small>incl. DC</small></div></div>
    <div class="card" style="margin-top:12px">${[4, 3, 2, 1].map((l, i) => `<div class="prog"><i class="sw" style="background:${LVC[l]}"></i><span style="width:110px">${LVN[l]}</span><b>${byLvl[i]}</b></div>`).join("")}
    <p class="note">Counties come from stops on the map. <span class="own">Drive-throughs count once you add the drive or paint them with ✎ Edit.</span></p></div>
    <div class="card" style="margin-top:12px"><b>States not yet visited</b><p class="note">${rows.filter(r => !r.st && !r.got).map(r => esc(r.n)).join(", ")}</p></div>`;
  rows.sort((a, b) => sortDir * ((a[sortKey] > b[sortKey]) - (a[sortKey] < b[sortKey])) || a.n.localeCompare(b.n));
  const th = (k, l, n) => `<th data-k="${k}" class="${n ? "n" : ""}">${l}${sortKey === k ? (sortDir > 0 ? " ▲" : " ▼") : ""}</th>`;
  $("#stateTable").innerHTML = `<thead><tr>${th("n", "State")}${th("got", "Visited", 1)}${th("total", "Counties", 1)}${th("pct", "Percent", 1)}<th></th>${th("ppct", "People", 1)}</tr></thead><tbody>${rows.map(r => `<tr class="click" data-id="${r.id}"><td>${r.st ? `<i class="dot" style="background:${LVC[r.st.lvl]}"></i>` : '<i class="dot" style="background:var(--line)"></i>'}${esc(r.n)}</td><td class="n">${r.got}</td><td class="n">${r.total}</td><td class="n">${(r.pct * 100).toFixed(0)}%</td><td><div class="bar"><i style="width:${r.pct * 100}%"></i></div></td><td class="n" title="Share of the state's people who live in a county I've been to">${(r.ppct * 100).toFixed(0)}%</td></tr>`).join("")}</tbody>`;
  $$("#stateTable th[data-k]").forEach(h => h.onclick = () => { const k = h.dataset.k; sortDir = sortKey === k ? -sortDir : (k === "n" ? 1 : -1); sortKey = k; renderCounties(); });
  $$("#stateTable tr[data-id]").forEach(tr => tr.onclick = () => {
    if (playing) pause(); started = false;
    // zoom straight to it below
    const f = states.find(s => s.id === tr.dataset.id);
    const [[x0, y0], [x1, y1]] = path.bounds(f);
    if (!isFinite(x0)) return;
    const k = Math.min(30, 0.85 / Math.max((x1 - x0) / W, (y1 - y0) / H));
    svg.transition().duration(700).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k * (x0 + x1) / 2, H / 2 - k * (y0 + y1) / 2).scale(k));
    $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function renderRegions() {
  const el = $("#regionTable"); if (!el) return;
  if (!provinces) { el.innerHTML = `<p class="note" id="regionNote">Loading world regions from alt-history-atlas…</p>`; return; }
  const byC = d3.rollup(provinces, v => v.length, f => f.p.c);
  const got = d3.rollup([...provLevel.keys()].map(id => provinces.find(f => f.p.id === id)).filter(Boolean), v => v.length, f => f.p.c);
  const rows = [...got.keys()].map(c => ({ c, got: got.get(c), total: byC.get(c), a3: provinces.find(f => f.p.c === c).p.a3 })).sort((a, b) => b.got / b.total - a.got / a.total || b.got - a.got);
  el.innerHTML = `<table><thead><tr><th>Country</th><th class="n">Regions</th><th class="n">Of</th><th class="n">%</th><th></th><th>Detail</th></tr></thead><tbody>${rows.map(r => `<tr class="click" data-c="${esc(r.c)}"><td>${esc(r.c === US ? "United States" : r.c)}</td><td class="n">${r.got}</td><td class="n">${r.total}</td><td class="n">${(r.got / r.total * 100).toFixed(0)}%</td><td><div class="bar"><i style="width:${r.got / r.total * 100}%"></i></div></td><td>${adminIndex[r.a3] && r.a3 !== "USA" ? `<button class="btn" data-det="${r.a3}">${esc(adminIndex[r.a3].levels[0].label)}</button>` : r.a3 === "USA" ? '<span class="note">see counties</span>' : ""}</td></tr>`).join("")}</tbody></table>`;
  $$("#regionTable tr[data-c]").forEach(tr => tr.onclick = e => {
    if (e.target.dataset.det) return;
    if (playing) pause(); started = false; detail = null; drawDetail();
    zoomToBounds(path.bounds({ type: "FeatureCollection", features: provinces.filter(f => f.p.c === tr.dataset.c) }));
    $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $$("#regionTable [data-det]").forEach(b => b.onclick = async () => {
    if (playing) pause(); started = false;
    $("#map").scrollIntoView({ behavior: "smooth", block: "center" }); await openDetail(b.dataset.det);
  });
}

function renderMetros() {
  const el = $("#metroTable"); if (!el || !METROS.length) return;
  const all = metroStats();
  const n = k => all.slice(0, k).filter(m => m.been).length;
  $("#metroSummary").innerHTML = [[10, "Top 10"], [25, "Top 25"], [50, "Top 50"], [100, "Top 100"], [all.length, "All metros"]].map(([k, l]) =>
    `<div class="stat"><b>${n(k)}<span class="note" style="font:600 15px Inter"> / ${k}</span></b><span>${l}</span><div class="bar" style="margin-top:6px"><i style="width:${n(k) / k * 100}%"></i></div></div>`).join("");
  const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-mf="${key}" data-v="${v}" aria-pressed="${metroFilter[key] == v}">${l}</button>`).join("")}</div>`;
  $("#metroFilters").innerHTML = seg("top", [[25, "Top 25"], [50, "Top 50"], [100, "Top 100"], [999, "All"]]) + seg("show", [["all", "All"], ["been", "Been"], ["missing", "Missing"]]);
  $$("[data-mf]").forEach(b => b.onclick = () => { metroFilter[b.dataset.mf] = b.dataset.mf === "top" ? +b.dataset.v : b.dataset.v; renderMetros(); });
  const rows = all.slice(0, metroFilter.top).filter(m => metroFilter.show === "all" || (metroFilter.show === "been") === m.been);
  el.innerHTML = `<thead><tr><th class="n">#</th><th>Metro area</th><th class="n">People</th><th></th><th class="n">Counties</th><th class="n" title="Share of the metro's people who live in a county I've been to">Reached</th></tr></thead><tbody>${rows.map(m => `<tr class="click" data-r="${m.rank}"><td class="n">${m.rank}</td><td>${m.been ? `<i class="dot" style="background:${LVC[m.lvl]}"></i>` : '<i class="dot" style="background:var(--line)"></i>'}${esc(m.name)}</td><td class="n">${d3.format(",")(m.pop)}</td><td>${m.been ? '<span class="badge b-visited">been</span>' : '<span class="badge b-planned">missing</span>'}</td><td class="n">${m.got}/${m.counties.length}</td><td class="n">${m.been ? Math.round(m.share * 100) + "%" : ""}</td></tr>`).join("")}</tbody>`;
  const miss = all.slice(0, 100).filter(m => !m.been);
  $("#metroNext").innerHTML = miss.length ? `<b>Biggest metros still missing:</b> ${miss.slice(0, 8).map(m => `${esc(shortMetro(m.name))} <span class="note">(#${m.rank})</span>`).join(", ")}` : "Every top-100 metro done.";
  $$("#metroTable tr[data-r]").forEach(tr => tr.onclick = () => {
    const m = all[+tr.dataset.r - 1];
    if (playing) pause(); started = false;
    zoomToBounds(path.bounds({ type: "FeatureCollection", features: counties.filter(c => m.counties.includes(c.id)) }), 30);
    $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function renderContinents() {
  const el = $("#contTable"); if (!el || !countries || !Object.keys(CTRY).length) return;
  const conts = ["North America", "South America", "Europe", "Asia", "Africa", "Oceania"];
  const names = [...new Set(countries.map(c => c.properties.name))].filter(n => CTRY[n]);
  const big = CITIES.filter(c => c[4] >= 3e5);
  const row = (label, inC) => {
    const cs = names.filter(inC), been = cs.filter(n => countryLv.has(n));
    const pop = d3.sum(cs, n => CTRY[n][0]), popB = d3.sum(been, n => CTRY[n][0]);
    const cities = big.filter(c => inC(c[3])), cb = cities.filter(c => c._been ?? (c._been = cityNear(c)));
    const miss = cities.filter(c => !c._been).slice(0, 3).map(c => esc(c[0])).join(", ");
    return `<tr><td><b>${label}</b></td><td class="n">${been.length} / ${cs.length}</td><td class="n">${(popB / 1e6).toFixed(0)}M <span class="note">of ${(pop / 1e6).toFixed(0)}M</span></td><td><div class="bar"><i style="width:${pop ? popB / pop * 100 : 0}%"></i></div></td><td class="n">${pop ? Math.round(popB / pop * 100) : 0}%</td><td class="n">${cb.length} / ${cities.length}</td><td class="note">${miss}</td></tr>`;
  };
  el.innerHTML = `<thead><tr><th>Continent</th><th class="n">Countries</th><th class="n" title="Population of the countries I've been to">People</th><th></th><th class="n">%</th><th class="n" title="Cities over 300,000 people within 20 miles of somewhere I've been">Big cities</th><th>Biggest cities still to see</th></tr></thead><tbody>${conts.map(c => row(c, n => CTRY[n] && CTRY[n][1] === c)).join("")}${row("World", n => !!CTRY[n])}</tbody>`;
}

const FLAG = c => `https://flagcdn.com/w80/${c}.png`;
function renderPassport() {
  const el = $("#passport"); if (!el || !countries || !Object.keys(CTRY).length) return;
  el.onclick = e => { const g = e.target.closest("[data-goto]"); if (g) { e.preventDefault(); document.getElementById(g.dataset.goto)?.scrollIntoView({ behavior: "smooth" }); } };
  const names = [...new Set(countries.map(c => c.properties.name))].filter(n => CTRY[n]);
  const worldPop = d3.sum(names, n => CTRY[n][0]);
  const been = names.filter(n => countryLv.has(n));
  const firstYear = c => d3.min(PLACES.filter(p => p.c === c && shown(p)).flatMap(p => p.visits.filter(v => v.d0 && v.st !== "planned").map(v => +v.d0.slice(0, 4))));
  const card = (flag, name, o, sub) => `<div class="stamp"><img src="${flag}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${esc(name)}</b><small><i class="dot" style="background:${LVC[o.lvl]}"></i>${LVN[o.lvl]}${o.lk ? " (unconfirmed)" : ""}${sub ? " · " + sub : ""}</small></div></div>`;
  const popB = d3.sum(been, n => CTRY[n][0]);
  const conts = ["North America", "South America", "Europe", "Asia", "Africa", "Oceania"];
  let h = `<div class="stats pp">${[[been.length, `countries <small>of ${names.length} (${Math.round(been.length / names.length * 100)}%)</small>`], [new Set(been.map(n => CTRY[n][1])).size, "continents <small>of 7</small>"], [(popB / 1e9).toFixed(2) + "B", `people live in them <small>${Math.round(popB / worldPop * 100)}% of the world</small>`]].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>`;
  const slug = ct => "pp-" + ct.toLowerCase().replace(/ /g, "-"), fmtP = v => v >= 1e9 ? (v / 1e9).toFixed(2) + "B" : Math.round(v / 1e6) + "M";
  h += `<div class="stats pp ppc">${conts.map(ct => {
    const cs = names.filter(n => CTRY[n][1] === ct), b = cs.filter(n => countryLv.has(n)), pc = d3.sum(cs, n => CTRY[n][0]), pb = d3.sum(b, n => CTRY[n][0]);
    return `<a class="stat${b.length ? "" : " none"}" href="#passport" data-goto="${slug(ct)}"><b>${b.length}<em> / ${cs.length}</em></b><span>${ct}</span><small>${Math.round(b.length / cs.length * 100)}% of countries · ${fmtP(pb)} people (${pc ? Math.round(pb / pc * 100) : 0}%)</small></a>`;
  }).join("")}</div>`;
  conts.forEach(ct => {
    const cs = names.filter(n => CTRY[n][1] === ct), b = cs.filter(n => countryLv.has(n)).sort((a, z) => (firstYear(a) || 9999) - (firstYear(z) || 9999));
    const pc = d3.sum(cs, n => CTRY[n][0]), pb = d3.sum(b, n => CTRY[n][0]);
    h += `<h3 class="pph" id="${slug(ct)}">${ct} <span class="note">${b.length} of ${cs.length} countries · ${(pb / 1e6).toFixed(0)}M of ${(pc / 1e6).toFixed(0)}M people (${pc ? Math.round(pb / pc * 100) : 0}%)</span></h3>`;
    h += b.length ? `<div class="stamps">${b.map(n => card(CTRY[n][2] ? FLAG(CTRY[n][2]) : "", n === US ? "United States" : n, countryLv.get(n), firstYear(n) ? "since " + firstYear(n) : "")).join("")}</div>` : `<p class="note">Not yet.</p>`;
  });
  // US states
  const stPop = {}; Object.entries(POP).forEach(([f, v]) => { const n = stateName(f); if (n) stPop[n] = (stPop[n] || 0) + v; });
  const stNames = states.filter(f => +f.id <= 56).map(f => f.properties.name), usPop = d3.sum(stNames, n => stPop[n] || 0);
  const sb = stNames.filter(n => stateLv.has(n)).sort();
  const sp = d3.sum(sb, n => stPop[n] || 0);
  const stCo = {}, stGot = {}; counties.forEach(f => { const n = stateName(f.id); if (n) stCo[n] = (stCo[n] || 0) + 1; });
  [...countyLevel.keys()].forEach(f => { const n = stateName(f); if (n) stGot[n] = (stGot[n] || 0) + 1; });
  const coTot = d3.sum(stNames, n => stCo[n] || 0), coGot = d3.sum(stNames, n => stGot[n] || 0);
  h += `<h2 style="margin-top:36px">United States</h2><div class="stats pp">${[[sb.length, `states <small>of 50 + DC</small>`], [coGot, `counties <small>of ${d3.format(",")(coTot)} (${Math.round(coGot / coTot * 100)}%)</small>`], [(sp / 1e6).toFixed(0) + "M", `people live in them <small>${Math.round(sp / usPop * 100)}% of Americans</small>`]].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>`;
  h += `<div class="stamps">${sb.map(n => card(FLAG("us-" + (ST_ABBR[n.toLowerCase()] || "").toLowerCase()), n, stateLv.get(n), `${stGot[n] || 0} of ${stCo[n] || 0} counties (${stCo[n] ? Math.round((stGot[n] || 0) / stCo[n] * 100) : 0}%)` + (stPop[n] ? " · " + d3.format(".2~s")(stPop[n]).replace("G", "B") + " people" : ""))).join("")}</div>`;
  const miss = stNames.filter(n => !stateLv.has(n)).sort();
  if (miss.length) h += `<p class="note" style="margin-top:12px"><b>Still to go:</b> ${miss.map(esc).join(", ")}</p>`;
  el.innerHTML = h;
}

/* ---------- bucket tab ---------- */
function renderBucket() {
  const cs = new Set(PLACES.filter(shown).map(p => p.c)), ss = new Set([...stateLv.keys()]);
  const prog = (a, b) => `<div class="prog"><div class="bar"><i style="width:${Math.min(100, a / b * 100)}%"></i></div><b>${a}</b><span class="note">of ${b}</span></div>`;
  const lists = [
    ["parks", "National parks", "The 63 national parks plus Niagara and Banff."],
    ["stadiums", "NFL & MLB stadiums", "Checked automatically from the venues-attended map."],
    ["capitols", "State capitols", ""],
    ["libraries", "Presidential libraries", ""],
    ["americana", "Peak Americana", "Classic American stops from the road-trip list."]
  ];
  let html = `<div class="card"><h3>Countries</h3>${prog(cs.size, 195)}<p class="note">${[...cs].map(c => esc(c === US ? "USA" : c)).join(", ")}</p></div>
    <div class="card"><h3>US states</h3>${prog(ss.size, 50)}<p class="note">Next up: ${esc(d3.shuffle(states.filter(s => +s.id <= 56 && s.id !== "11").map(s => s.properties.name).filter(n => !ss.has(n))).slice(0, 6).join(", "))}</p></div>`;
  for (const [k, title, sub] of lists) {
    const items = bucketItems(k); const n = items.filter(i => i.done).length;
    html += `<details class="card"><summary>${title}${prog(n, items.length)}</summary>${sub ? `<p class="note">${sub}</p>` : ""}<div class="checks">${items.map(i => `<label><input type="checkbox" data-l="${k}" data-n="${esc(i.n)}" ${i.done ? "checked" : ""} ${i.auto || !owner || !isMe() ? "disabled" : ""}><span>${esc(i.n)}${i.auto ? ' <span class="auto">✓ been</span>' : i.near && !i.done ? ' <span class="note">· nearby</span>' : ""}</span></label>`).join("")}</div></details>`;
  }
  const near = (k, label, f) => { const it = bucketItems(k).filter(i => i.near); return `<details class="card"><summary>${label}<div class="prog"><b>${it.length}</b><span class="note">within 8 miles of somewhere I've been</span></div></summary><div class="checks">${it.map(i => `<label><span>${esc(i.n)} <span class="note">${f(i)}</span></span></label>`).join("")}</div></details>`; };
  if (METROS.length) {
    const ms = metroStats().slice(0, 100), got = ms.filter(m => m.been);
    html += `<details class="card"><summary>Top 100 US metros${prog(got.length, 100)}</summary><p class="note">Census metro areas by 2024 population. Checked when I've been to any county in the metro.</p><div class="checks">${ms.map(m => `<label><span>${m.rank}. ${esc(shortMetro(m.name))}${m.been ? ' <span class="auto">✓ been</span>' : ""}</span></label>`).join("")}</div></details>`;
  }
  if (CITIES.length) {
    const top = CITIES.slice(0, 100), got = top.filter(c => c._been ?? (c._been = cityNear(c)));
    html += `<details class="card"><summary>World's 100 biggest cities${prog(got.length, 100)}</summary><p class="note">By metro population (Natural Earth). Checked when a stop on the map is within 20 miles.</p><div class="checks">${top.map((c, i) => `<label><span>${i + 1}. ${esc(c[0])} <span class="note">${(c[4] / 1e6).toFixed(1)}M</span>${got.includes(c) ? ' <span class="auto">✓ been</span>' : ""}</span></label>`).join("")}</div></details>`;
  }
  html += near("unesco", "UNESCO sites & wonders nearby", i => esc(i.extra[1] || "")) + near("michelin", "Michelin restaurants nearby", i => (i.extra[0] ? "★".repeat(i.extra[0]) : "Bib") + " · " + esc(i.extra[2])) + near("food", "Top 101 food spots nearby", i => "#" + i.extra[1] + " · " + esc(i.extra[0]));
  $("#bucketGrid").innerHTML = html;
  $$("#bucketGrid input[data-l]").forEach(c => c.onchange = () => {
    const l = c.dataset.l, s = new Set(store.get("bk." + l, []));
    c.checked ? s.add(c.dataset.n) : s.delete(c.dataset.n); store.set("bk." + l, [...s]);
    const open = $$("#bucketGrid details").map(d => d.open); renderBucket(); $$("#bucketGrid details").forEach((d, i) => d.open = open[i]); drawBucket();
  });
}

/* ---------- ideas tab ---------- */
function renderIdeas() {
  const road = IDEAS.map(I => {
    const pts = I.stops.map(s => ({ n: s[0], lat: s[1], lon: s[2] }));
    let mi = 0; for (let i = 1; i < pts.length; i++) mi += geoMi(pts[i - 1], pts[i]);
    const roadMi = mi * 1.25;
    return `<article class="card"><h3><i style="background:var(--plan)"></i>${esc(I.name)}</h3><div class="meta"><span>~${Math.round(roadMi / 10) * 10} road miles</span><span>~${Math.round(roadMi / 60)} hours driving</span><span class="badge b-planned">idea</span></div><p>${esc(I.note)}</p><div class="stops">${pts.map(p => esc(p.n)).join(" → ")}</div><div class="acts"><button class="btn" data-idea="${I.id}">Show on map</button></div></article>`;
  }).join("");
  const ghosts = TRIPS.filter(t => t.status === "planned").map(t => `<article class="card"><h3><i style="background:var(--plan)"></i>${esc(t.name)}</h3><div class="meta"><span>${esc(tripDates(t))}</span><span class="badge b-planned">didn't go</span></div>${t.note ? `<p>${esc(t.note)}</p>` : ""}<div class="stops">${t.stops.map(s => esc(s.n)).join(" → ")}</div><div class="acts"><button class="btn" data-show="${t.id}">Show on map</button></div></article>`).join("");
  $("#ideaGrid").innerHTML = road + ghosts;
  $$("#ideaGrid [data-show]").forEach(b => b.onclick = () => showTrip(TRIPS.find(t => t.id === b.dataset.show)));
  $$("[data-idea]").forEach(b => b.onclick = () => {
    const I = IDEAS.find(x => x.id === b.dataset.idea);
    if (playing) pause(); started = false; if (mode !== "world") setMode("world");
    drawRoutes(); paint(); revealPlaces();
    const gg = d3.select("#ghosts"); gg.selectAll(".idea").remove();
    gg.append("path").attr("class", "ghost idea").attr("stroke-width", 2.4).attr("d", path({ type: "LineString", coordinates: I.stops.map(s => [s[2], s[1]]) }));
    d3.select("#labels").selectAll("text").data(I.stops).join("text").attr("class", "blab").attr("text-anchor", "middle")
      .attr("x", d => xy(d[2], d[1])?.[0]).attr("y", d => xy(d[2], d[1])?.[1]).text(d => d[0]);
    sizeMarks();
    fitPts(I.stops.map(s => ({ lat: s[1], lon: s[2] })), 800); $("#map").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* ---------- tabs & toggles ---------- */
function tab(name) {
  $$(".tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === name));
  $$("section.pane").forEach(s => s.hidden = s.id !== "p-" + name);
  if (name === "highlights") showYear();
  history.replaceState(null, "", "#" + name + (name === "highlights" && hiYear ? "/" + hiYear : ""));
}
$$(".tabs button").forEach(b => b.onclick = () => tab(b.dataset.tab));
function refresh() {
  CITIES.forEach(c => delete c._been);
  PLACES = buildPlaces(); buildTimeline(); computeLevels(); computeProv(); stats(); legend(); detail = null;
  drawBase(); buildCalendar(); renderTrips(); renderPlaces(); renderContinents(); renderPassport(); renderCounties(); renderMetros(); renderRegions(); renderBucket(); renderIdeas(); renderHighlights();
}
$("#layersBtn").onclick = () => { const on = $("#layers").classList.toggle("open"); $("#layersBtn").setAttribute("aria-expanded", on); document.documentElement.style.setProperty("--tb", ($(".maptools").offsetHeight + 16) + "px"); };
$("#moreStats").onclick = () => { const on = $("#stats").classList.toggle("all"); $("#moreStats").setAttribute("aria-expanded", on); $("#moreStats").textContent = on ? "Fewer stats" : "More stats"; };
$("#oRoutes").onchange = e => { opt.routes = e.target.checked; drawRoutes(); };
// leaving the replay shows every place and route again
function leaveReplay() { if (!started) return; if (playing) pause(); started = false; curT = 0; scrub.value = 0; stopAt = null; camTrip = undefined; lastRevealN = -1; placeTrav(curT); drawRoutes(); paint(); revealPlaces(); updateNow(); }
function setUs(v) {
  opt.us = v; store.set("us", v);
  leaveReplay();
  if (globe && v !== "country") setGlobe(false);
  if (v !== "counties" && editing) setEditing(false);
  mode = levelOf(); applyLevel(); autoDetail();
}
$$("#usSeg button").forEach(b => b.onclick = () => setUs(b.dataset.us));
$("#oBucket").onchange = e => { opt.bucket = e.target.value; drawBucket(); };
$("#oFollow").onchange = e => { free = false; opt.follow = e.target.checked; store.set("follow", opt.follow); if (!opt.follow && started && tripAt(curT)) fitTrip(tripAt(curT), 900); };
syncFollow();
$("#oHwy").onchange = e => { opt.hwy = e.target.checked; drawHwy(); legend(); };
$("#oPop").onchange = e => { opt.pop = e.target.checked; paint(); drawPop(); legend(); };
svg.on("click", () => d3.select("#labels").selectAll("*").remove());
addEventListener("keydown", e => { if (e.key === " " && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); playing ? pause() : play(); } if (e.key === "Escape") info.classList.remove("on"); });

// the world map draws French Guiana, Réunion etc. as part of France: give them their own shape so a trip to Paris doesn't shade South America
const inEuropeanFrance = ([lon, lat]) => lon > -6 && lon < 10 && lat > 41 && lat < 52;
function splitFrance(list) {
  return list.flatMap(f => {
    if (f.properties.name !== "France" || f.geometry.type !== "MultiPolygon") return [f];
    const home = [], away = [];
    f.geometry.coordinates.forEach(p => (inEuropeanFrance(d3.geoCentroid({ type: "Polygon", coordinates: p })) ? home : away).push(p));
    const part = (name, coordinates) => ({ ...f, properties: { ...f.properties, name }, geometry: { type: "MultiPolygon", coordinates } });
    return away.length ? [part("France", home), part("Overseas France", away)] : [f];
  });
}

/* ---------- load ---------- */
Promise.all([
  d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json"),
  d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json"),
  d3.json("data/bucket.json"),
  d3.json("data/population.json").catch(() => ({})),
  d3.json("data/cities.json").catch(() => []),
  d3.json("data/metros.json").catch(() => []),
  d3.json("data/countries.json").catch(() => ({})),
  d3.json("data/lakes.json").catch(() => null)
]).then(([w, u, b, pop, cities, metros, ctry, lakes]) => {
  world = w; us = u; BK = b; POP = pop; CITIES = cities; METROS = metros; CTRY = ctry; LAKES = lakes;
  countries = topojson.feature(w, w.objects.countries).features;
  countries = splitFrance(countries);
  states = topojson.feature(u, u.objects.states).features;
  counties = topojson.feature(u, u.objects.counties).features.filter(c => +c.id.slice(0, 2) <= 56);
  counties.forEach(c => c.bb = d3.geoBounds(c));
  nationUS = topojson.feature(u, u.objects.nation);
  const names = new Set(countries.map(c => c.properties.name));
  const missing = [...new Set(PLACES.map(p => p.c))].filter(c => !names.has(c));
  if (missing.length) console.warn("Country names not in the map:", missing);
  buildTimeline(); computeLevels(); stats(); legend();
  resize(); buildCalendar(); renderTrips(); renderPlaces(); renderContinents(); renderPassport(); renderCounties(); renderMetros(); renderRegions(); renderBucket(); renderIdeas(); renderHighlights(); updateNow();
  loadProvinces();
  const [h, sub] = location.hash.slice(1).split("/"); if (h === "highlights" && +sub) { hiYear = +sub; renderHighlights(); } if (h && document.getElementById("p-" + h)) tab(h);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
}).catch(err => { console.error(err); $("#nowWhere").textContent = "Map data failed to load. Check your connection and refresh."; });
})();
