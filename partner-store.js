'use strict';
/* Partner store — hồ sơ đối tác lưu file, không phụ thuộc database. */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DATA_ROOT = process.env.MYVIETNAM_DATA_DIR
  ? path.resolve(ROOT, process.env.MYVIETNAM_DATA_DIR)
  : path.join(ROOT, 'data');
const DIR = path.join(DATA_ROOT, 'partners');
const FILE = path.join(DIR, 'partners.json');
const BACKUP = path.join(DIR, 'partners.backup.json');

function ensure() {
  fs.mkdirSync(DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ version: 1, items: [] }, null, 2));
}
function read() {
  ensure();
  try {
    const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    if (!Array.isArray(d.items)) d.items = [];
    return d;
  } catch (e) { return { version: 1, items: [] }; }
}
function write(d) {
  ensure();
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(d, null, 2));
  if (fs.existsSync(FILE)) fs.copyFileSync(FILE, BACKUP);
  fs.renameSync(tmp, FILE);
  return d;
}
function code() {
  const d = new Date();
  const day = d.getFullYear().toString() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  return 'PT-' + day + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
}
function str(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 500); }
function arr(v, max) { return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, max || 4) : []; }

function create(body) {
  const d = read();
  const item = {
    id: 'partner-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    code: code(),
    type: str(body.type, 60), name: str(body.name, 160), contact: str(body.contact, 100),
    email: str(body.email, 120), phone: str(body.phone, 40), website: str(body.website, 200),
    unitId: str(body.unitId, 40), placeName: str(body.placeName, 180), address: str(body.address, 300),
    hours: str(body.hours, 200), price: str(body.price, 200), description: str(body.description, 2500),
    images: arr(body.images, 4), documents: arr(body.documents, 3),
    status: 'pending', adminNote: '', interest: 0,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    history: [{ action: 'created', at: new Date().toISOString(), by: 'partner' }]
  };
  d.items.unshift(item);
  write(d);
  return item;
}
function byCode(c) { return read().items.find((x) => x.code === String(c || '').toUpperCase()) || null; }
function publicView(p) {
  if (!p) return null;
  return {
    id: p.id, code: p.code, type: p.type, name: p.name, unitId: p.unitId,
    placeName: p.placeName, address: p.address, hours: p.hours, price: p.price,
    description: p.description, website: p.website, images: p.images, status: p.status,
    adminNote: p.adminNote, interest: p.interest, createdAt: p.createdAt, updatedAt: p.updatedAt
  };
}
function approved() {
  return read().items.filter((x) => x.status === 'approved').map(publicView);
}
function update(codeValue, patch) {
  const d = read();
  const p = d.items.find((x) => x.code === String(codeValue || '').toUpperCase());
  if (!p) return null;
  ['hours', 'price', 'description', 'address', 'placeName'].forEach((k) => {
    if (patch[k] !== undefined) p[k] = str(patch[k], k === 'description' ? 2500 : 300);
  });
  if (patch.images) p.images = arr(patch.images, 4);
  if (patch.documents) p.documents = arr(patch.documents, 3);
  p.status = 'pending';
  p.updatedAt = new Date().toISOString();
  p.history = p.history || [];
  p.history.push({ action: 'updated', at: p.updatedAt, by: 'partner' });
  write(d);
  return p;
}
function moderate(id, status, note) {
  const d = read();
  const p = d.items.find((x) => x.id === id);
  if (!p) return null;
  p.status = ['approved', 'rejected', 'pending'].includes(status) ? status : 'pending';
  p.adminNote = str(note, 1000);
  p.updatedAt = new Date().toISOString();
  p.history = p.history || [];
  p.history.push({ action: p.status, at: p.updatedAt, by: 'admin' });
  write(d);
  return p;
}
function remove(id) {
  const d = read();
  const before = d.items.length;
  d.items = d.items.filter((x) => x.id !== id);
  write(d);
  return before - d.items.length;
}
function addInterest(id) {
  const d = read();
  const p = d.items.find((x) => x.id === id);
  if (!p) return null;
  p.interest = (p.interest || 0) + 1;
  write(d);
  return p.interest;
}

module.exports = { read, create, byCode, publicView, approved, update, moderate, remove, addInterest };
