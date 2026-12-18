// Builds data-driven historical map layers from real basemaps.
//   Borders : aourednik/historical-basemaps (world_YYYY.geojson)
//   Coast   : Natural Earth 50m land
// Output  : maps.js, a compact `const MAPS=...` block for the scene file.
// Usage   : node build-maps.mjs <dataDir> <out.js>
import fs from "node:fs";
import clip from "polygon-clipping";

const [DATA, OUT] = process.argv.slice(2);
const X = (lo) => (lo - 8) * 24, Y = (la) => (52 - la) * 20.5;      // atlas coordinates
const BB = [[-100, -45], [1090, -45], [1090, 890], [-100, 890], [-100, -45]];
const TOL = 0.75;

// ---------- geometry helpers ----------
function dp(pts, tol) {
  if (pts.length <= 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-9;
    let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L;
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function simplifyRing(r, tol = TOL) {
  let p = r.slice(); if (p.length > 1 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]) p.pop();
  if (p.length < 4) return null;
  let m = 0, md = -1;
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > md) { md = d; m = i; } }
  const a = dp(p.slice(0, m + 1), tol), b = dp(p.slice(m).concat([p[0]]), tol);
  const out = a.slice(0, -1).concat(b.slice(0, -1));
  if (out.length < 3 || Math.abs(area(out)) < 1.2) return null;
  out.push(out[0]);
  return out;
}
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return s / 2; };
function projectGeom(g) {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  const out = [];
  for (const poly of polys) {
    const rings = poly.map((r) => simplifyRing(r.map(([lo, la]) => [X(lo), Y(la)]))).filter(Boolean);
    if (rings.length && Math.abs(area(rings[0])) > 1.5) out.push(rings);
  }
  return out;
}
const snap = (mp) => mp.map((poly) => poly.map((r) => { const o = []; for (const [x, y] of r) { const q = [Math.round(x * 20) / 20, Math.round(y * 20) / 20]; const l = o.at(-1); if (!l || l[0] !== q[0] || l[1] !== q[1]) o.push(q); } return o; }).filter((r) => r.length >= 4)).filter((p) => p.length);
const safe = (fn, label) => { try { return snap(fn()); } catch (e) { console.error("clip failed:", label, e.message); return []; } };
const U = (...a) => (a.length ? safe(() => clip.union(...a.filter((m) => m.length)), "union") : []);
const nz = (m) => safe(() => clip.union(m), "norm");
const I = (a, b) => (a.length && b.length ? safe(() => clip.intersection(nz(a), nz(b)), "inter") : []);
const D = (a, b) => (!a.length ? [] : !b.length ? a : safe(() => clip.difference(nz(a), nz(b)), "diff"));
const mpArea = (mp) => mp.reduce((s, poly) => s + Math.abs(area(poly[0])) - poly.slice(1).reduce((q, h) => q + Math.abs(area(h)), 0), 0);
function centroid(mp) {
  let A = 0, cx = 0, cy = 0;
  for (const poly of mp) { const r = poly[0]; const a = area(r); let x = 0, y = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const f = r[j][0] * r[i][1] - r[i][0] * r[j][1]; x += (r[j][0] + r[i][0]) * f; y += (r[j][1] + r[i][1]) * f; } if (a) { A += a; cx += x / 6; cy += y / 6; } }
  return A ? [cx / A, cy / A] : [0, 0];
}
const BBOX = [BB.slice()];
const clipBB = (mp) => I(mp, BBOX);
function cleanMP(mp, minA = 6) { return mp.map((poly) => poly.map((r) => simplifyRing(r, 0.4)).filter(Boolean)).filter((p) => p.length && Math.abs(area(p[0])) > minA); }

// ---------- classify ----------
function keyOf(name = "", subject = "") {
  const s = `${name} ${subject}`;
  if (/Ottoman|^Turkey/.test(name) || /Ottoman/.test(subject)) return "ottoman";
  if (/Persia|Iran|Safavid/.test(s)) return "iran";
  if (/Austria|Habsburg/.test(s)) return "habsburg";
  if (/Poland|Polish/.test(s)) return "polonya";
  if (/Venice/.test(s)) return "venedik";
  if (/Russia|USSR|Muscov|Soviet|Nogai|Khiva/.test(s)) return "rusya";
  if (/Serbia|Romania|Bulgaria|Montenegro|Greece|Bosnia|Albania|Yugoslavia|Macedonia/.test(s)) return "balkan";
  if (/United Kingdom|\(GB\)|British|Egypt|Sudan|Kuwait|Qatar|Trucial|Oman|Aden/.test(s)) return "ingiliz";
  if (/France|\(FR\)|Tunisia|Algeria|Syria|Lebanon/.test(s)) return "fransa";
  if (/Ital|Libya/.test(s)) return "italya";
  if (/Hejaz|Hail|Arabia|Nejd|Yemen|Bin Shal|Emirate/.test(s)) return "arap";
  return "other";
}

// ---------- data ----------
const land = (() => {
  const j = JSON.parse(fs.readFileSync(`${DATA}/land50.json`));
  const parts = j.features.flatMap((f) => projectGeom(f.geometry)).filter((p) => {
    const xs = p[0].map((q) => q[0]), ys = p[0].map((q) => q[1]);
    return Math.max(...xs) > -100 && Math.min(...xs) < 1090 && Math.max(...ys) > -45 && Math.min(...ys) < 890;
  });
  return clipBB(U(...parts.map((p) => [p])));
})();
console.log("land rings", land.reduce((s, p) => s + p.length, 0));

function loadYear(y) {
  const j = JSON.parse(fs.readFileSync(`${DATA}/world_${y}.geojson`));
  const feats = [];
  for (const f of j.features) {
    if (!f.geometry) continue;
    const name = f.properties.NAME || "", subject = f.properties.SUBJECTO || "";
    let mp = projectGeom(f.geometry); if (!mp.length) continue;
    const xs = mp.flatMap((p) => p[0].map((q) => q[0])), ys = mp.flatMap((p) => p[0].map((q) => q[1]));
    if (Math.max(...xs) < -100 || Math.min(...xs) > 1090 || Math.max(...ys) < -45 || Math.min(...ys) > 890) continue;
    mp = I(clipBB(U(...mp.map((p) => [p]))), land);
    if (!mp.length) continue;
    feats.push({ name, subject, key: keyOf(name, subject), mp: cleanMP(mp) });
  }
  return feats;
}
const YR = {};
for (const y of [1600, 1700, 1815, 1880, 1914, 1920, 1938]) { YR[y] = loadYear(y); console.log(y, YR[y].map((f) => f.key + ":" + f.name).join(", ").slice(0, 300)); }
const ott = (y) => U(...YR[y].filter((f) => f.key === "ottoman").map((f) => f.mp));
const turkey1938 = U(...YR[1938].filter((f) => /^Turkey/.test(f.name)).map((f) => f.mp));

// ---------- steps ----------
const stepsOut = [];
function transition(id, A, B, opts = {}) {
  const OB = opts.OB || ott(opts.year);
  const lost = cleanMP(D(A, OB), 8);
  const recips = YR[opts.year].filter((f) => f.key !== "ottoman");
  let rest = lost; const pieces = [];
  for (const f of recips) {
    const p = cleanMP(I(rest, f.mp), 8);
    if (!p.length || mpArea(p) < 60) continue;
    rest = D(rest, p);
    const rc = centroid(f.mp);
    for (const q of p.length > 1 ? [p] : [p]) {
      const c = centroid(q); let dx = c[0] - rc[0], dy = c[1] - rc[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      // sweep extents along the direction
      let smin = 1e9, smax = -1e9;
      for (const poly of q) for (const pt of poly[0]) { const s = pt[0] * dx + pt[1] * dy; smin = Math.min(smin, s); smax = Math.max(smax, s); }
      pieces.push({ key: f.key, name: f.name, mp: q, dx, dy, smin, smax, area: mpArea(q), cx: c[0], cy: c[1] });
    }
  }
  rest = cleanMP(rest, 40);
  if (rest.length && mpArea(rest) > 120) {
    const c = centroid(rest); pieces.push({ key: "other", name: "other", mp: rest, dx: 0, dy: 1, smin: Math.min(...rest.flatMap((p) => p[0].map((q) => q[1]))), smax: Math.max(...rest.flatMap((p) => p[0].map((q) => q[1]))), area: mpArea(rest), cx: c[0], cy: c[1] });
  }
  const after = cleanMP(I(A, OB), 8);
  console.log(id, "pieces:", pieces.map((p) => `${p.name}:${Math.round(p.area)}`).join(" | "));
  const neigh = recips.filter((f) => f.key !== "other").map((f) => ({ key: f.key, name: f.name, mp: f.mp }));
  stepsOut.push({ id, pieces, after, neigh, before: A });
  return after;
}

const O1700 = ott(1700);
const habs = U(...YR[1700].filter((f) => ["habsburg", "polonya", "venedik"].includes(f.key)).map((f) => f.mp));
const start0 = cleanMP(U(O1700, I(ott(1600), habs)), 8);
let cur = transition("1699", start0, null, { year: 1700, OB: O1700 });
cur = transition("1878", cur, null, { year: 1880, OB: ott(1880) });
cur = transition("1913", cur, null, { year: 1914, OB: ott(1914) });
cur = transition("1920", cur, null, { year: 1920, OB: ott(1920) });
// Anatolia and Thrace are regained: pieces crimson, sweeping outward from the Anatolian core.
{
  const back = cleanMP(D(turkey1938, cur), 8);
  const c0 = centroid(cur);
  const pieces = [];
  if (back.length) { const c = centroid(back); let dx = c[0] - c0[0], dy = c[1] - c0[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let smin = 1e9, smax = -1e9; for (const poly of back) for (const pt of poly[0]) { const s = pt[0] * dx + pt[1] * dy; smin = Math.min(smin, s); smax = Math.max(smax, s); } pieces.push({ key: "turk", name: "Turkey", mp: back, dx, dy, smin, smax, area: mpArea(back), cx: c[0], cy: c[1] }); }
  console.log("return pieces", pieces.map((p) => Math.round(p.area)));
  stepsOut.push({ id: "1923", pieces, after: turkey1938, neigh: YR[1938].filter((f) => !["ottoman", "other"].includes(f.key) || false).filter((f) => f.key !== "ottoman").map((f) => ({ key: f.key, name: f.name, mp: f.mp })), before: cur });
}

// ---------- encode ----------
const enc = (mp) => mp.flatMap((poly) => poly.map((r) => r.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]).flat()));
const out = {
  land: enc(land), start: enc(start0),
  steps: stepsOut.map((s) => ({
    id: s.id,
    before: enc(s.before), after: enc(s.after),
    pieces: s.pieces.map((p) => ({ key: p.key, name: p.name, rings: enc(p.mp), dx: +p.dx.toFixed(3), dy: +p.dy.toFixed(3), smin: Math.round(p.smin), smax: Math.round(p.smax), area: Math.round(p.area), cx: Math.round(p.cx), cy: Math.round(p.cy) })),
    neigh: s.neigh.map((n) => ({ key: n.key, name: n.name, rings: enc(n.mp) }))
  }))
};
const js = "const MAPS=" + JSON.stringify(out) + ";\n";
fs.writeFileSync(OUT, js);
console.log("wrote", OUT, (js.length / 1024).toFixed(0), "KB");
