#!/usr/bin/env node
'use strict';
/* Sinh bản đồ quận/huyện cho 34 đơn vị từ geoBoundaries VNM ADM2 (2020).
   Nguồn: geoBoundaries / OCHA ROAP / Chính phủ Việt Nam — CC BY 3.0 IGO.
   Cần trước: tải ADM1 + ADM2, simplify ADM2 bằng mapshaper (3%).
   Chạy: node tools/build-province-maps.js <adm1.geojson> <adm2.geojson>
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.dirname(__dirname);
const ADM1 = process.argv[2] || 'C:/Users/LENOVO/AppData/Local/Temp/vnm_adm1.geojson';
const ADM2 = process.argv[3] || 'C:/Users/LENOVO/AppData/Local/Temp/vnm_adm2_simple3.geojson';
const OUT = path.join(ROOT, 'js', 'province-maps');
const VI_FILE = path.join(ROOT, 'tools', 'geo', 'district-names-vi.json');
const PAD = 14;

function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/^(quan|huyen|thi xa|thanh pho|tp)\s+/i, '').replace(/[^a-z0-9]+/g, '');
}
const VI_ALIASES = {
  'nong son': 'Nông Sơn', 'cat tien': 'Cát Tiên', 'cua lo': 'Cửa Lò', 'da teh': 'Đạ Tẻh',
  'dat do': 'Đất Đỏ', 'dong son': 'Đông Sơn', 'hoanh bo': 'Hoành Bồ', 'hue': 'Huế',
  'loc ha': 'Lộc Hà', 'long dien': 'Long Điền', 'mdrak district': "M'Đrắk", 'my loc': 'Mỹ Lộc',
  'nam dong': 'Nam Đông', 'ninh binh': 'Ninh Bình', 'phu quy': 'Phú Quý', 'phuc hoa': 'Phục Hòa',
  'quan ba': 'Quan Ba', 'quan hoa': 'Quan Hóa'
};
const VI_MAP = (() => {
  try {
    const arr = JSON.parse(fs.readFileSync(VI_FILE, 'utf8'));
    const m = {};
    arr.forEach((d) => { m[norm(d.name)] = d.name.replace(/^(Quận|Huyện|Thị xã|Thành phố)\s+/i, ''); });
    return m;
  } catch (e) { return {}; }
})();
function ringBBox(r) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  return [x0, y0, x1, y1];
}
function bboxOfGeom(g) {
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  polys.forEach((p) => p.forEach((r) => { const q = ringBBox(r); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; }));
  return b;
}
function pointInRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function pointInPoly(pt, poly) {
  if (!pointInRing(pt, poly[0])) return false;
  for (let i = 1; i < poly.length; i++) if (pointInRing(pt, poly[i])) return false;
  return true;
}
function pointInGeom(pt, g) {
  if (g.type === 'Polygon') return pointInPoly(pt, g.coordinates);
  return g.coordinates.some((p) => pointInPoly(pt, p));
}
function centroidRing(r) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const f = r[j][0] * r[i][1] - r[i][0] * r[j][1];
    a += f; cx += (r[j][0] + r[i][0]) * f; cy += (r[j][1] + r[i][1]) * f;
  }
  if (!a) return [r[0][0], r[0][1]];
  return [cx / (3 * a), cy / (3 * a)];
}
function interiorPoint(g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const sorted = polys.slice().sort((a, b) => {
    const ba = ringBBox(a[0]), bb = ringBBox(b[0]);
    return (bb[2] - bb[0]) * (bb[3] - bb[1]) - (ba[2] - ba[0]) * (ba[3] - ba[1]);
  });
  for (const poly of sorted) {
    const b = ringBBox(poly[0]);
    const cands = [[(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], centroidRing(poly[0])];
    for (let ix = 1; ix <= 7; ix++) for (let iy = 1; iy <= 7; iy++) cands.push([b[0] + (b[2] - b[0]) * ix / 8, b[1] + (b[3] - b[1]) * iy / 8]);
    for (const p of cands) if (pointInPoly(p, poly)) return p;
  }
  return centroidRing(polys[0][0]);
}

const adm1 = JSON.parse(fs.readFileSync(ADM1, 'utf8'));
const adm2 = JSON.parse(fs.readFileSync(ADM2, 'utf8'));

const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
['js/map-data.js', 'js/data-core.js', 'js/data-more.js', 'js/data-34.js', 'js/data-34b.js', 'js/data-34c.js', 'js/data-34d.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx));
const W = ctx.window;

const unitByName = {};
Object.keys(W.PROVINCES).forEach((pid) => {
  const unit = W.UNIT_OF[pid];
  if (unit) unitByName[norm(W.PROVINCES[pid].name)] = unit;
});
// Côn Đảo tách ở ADM1 2008 nhưng thuộc Bà Rịa – Vũng Tàu cũ / TP.HCM mới
if (unitByName[norm('Bà Rịa – Vũng Tàu')]) unitByName[norm('Côn Đảo')] = unitByName[norm('Bà Rịa – Vũng Tàu')];

const provinces = adm1.features.map((f) => ({
  name: f.properties.shapeName,
  unit: unitByName[norm(f.properties.shapeName)] || null,
  bbox: bboxOfGeom(f.geometry),
  geometry: f.geometry
})).filter((p) => p.unit);
const unknownProv = adm1.features.map((f) => f.properties.shapeName).filter((n) => !unitByName[norm(n)]);
if (unknownProv.length) console.log('! ADM1 chưa map:', unknownProv.join(', '));

function provinceAt(pt) {
  const hits = provinces.filter((p) => pt[0] >= p.bbox[0] && pt[0] <= p.bbox[2] && pt[1] >= p.bbox[1] && pt[1] <= p.bbox[3] && pointInGeom(pt, p.geometry));
  if (!hits.length) return null;
  hits.sort((a, b) => (a.bbox[2] - a.bbox[0]) * (a.bbox[3] - a.bbox[1]) - (b.bbox[2] - b.bbox[0]) * (b.bbox[3] - b.bbox[1]));
  return hits[0];
}

const groups = {};
let unmatched = 0;
adm2.features.forEach((f) => {
  if (!f.geometry) return;
  const pt = interiorPoint(f.geometry);
  const prov = provinceAt(pt);
  if (!prov) { unmatched++; return; }
  const unit = prov.unit;
  (groups[unit] = groups[unit] || []).push({ name: VI_MAP[norm(f.properties.shapeName)] || VI_ALIASES[norm(f.properties.shapeName)] || f.properties.shapeName, geom: f.geometry });
});
console.log('ADM2 features:', adm2.features.length, '| unmatched:', unmatched, '| units:', Object.keys(groups).length);

function projectUnit(unitId, list) {
  let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
  list.forEach((d) => {
    const polys = d.geom.type === 'Polygon' ? [d.geom.coordinates] : d.geom.coordinates;
    polys.forEach((p) => p[0].forEach(([lon, lat]) => {
      minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
    }));
  });
  const cos = Math.cos((minLat + maxLat) / 2 * Math.PI / 180);
  const geoW = (maxLon - minLon) * cos || 0.001;
  const geoH = maxLat - minLat || 0.001;
  const scale = 1000 / Math.max(geoW, geoH);
  const Wpx = Math.round(geoW * scale + PAD * 2);
  const Hpx = Math.round(geoH * scale + PAD * 2);
  const project = ([lon, lat]) => [PAD + (lon - minLon) * cos * scale, PAD + (maxLat - lat) * scale];

  const districts = list.map((d, idx) => {
    const polys = d.geom.type === 'Polygon' ? [d.geom.coordinates] : d.geom.coordinates;
    let path = '';
    let area = 0;
    let cx = 0, cy = 0;
    polys.forEach((poly) => {
      poly.forEach((ring, ri) => {
        const pts = ring.map(project);
        if (!pts.length) return;
        path += 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
        if (ri === 0) {
          let a = 0, sx = 0, sy = 0;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const f = pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
            a += f; sx += (pts[j][0] + pts[i][0]) * f; sy += (pts[j][1] + pts[i][1]) * f;
          }
          if (a) { area += Math.abs(a / 2); cx += sx / (3 * a) * Math.abs(a / 2); cy += sy / (3 * a) * Math.abs(a / 2); }
        }
      });
    });
    if (area) { cx /= area; cy /= area; } else { cx = Wpx / 2; cy = Hpx / 2; }
    return { name: d.name, d: path, cx: +cx.toFixed(1), cy: +cy.toFixed(1), area: +area.toFixed(1), idx };
  });
  return { viewBox: '0 0 ' + Wpx + ' ' + Hpx, width: Wpx, height: Hpx, districts };
}

fs.mkdirSync(OUT, { recursive: true });
const unitIds = Object.keys(W.UNITS);
let written = 0, empty = [];
unitIds.forEach((unitId) => {
  const list = groups[unitId] || [];
  if (!list.length) { empty.push(unitId); return; }
  const map = projectUnit(unitId, list);
  map.unit = unitId;
  map.name = W.UNITS[unitId].name;
  map.source = 'geoBoundaries VNM ADM2 (2020) · CC BY 3.0 IGO · OCHA ROAP / Chính phủ Việt Nam';
  const js = 'window.ProvinceMaps=window.ProvinceMaps||{};window.ProvinceMaps["' + unitId + '"]=' + JSON.stringify(map) + ';\n';
  fs.writeFileSync(path.join(OUT, unitId + '.js'), js);
  written++;
});
console.log('Wrote', written, 'unit maps →', OUT);
if (empty.length) console.log('! chưa có map:', empty.join(', '));
