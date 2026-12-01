'use strict';
/* User store — tài khoản người dùng, lưu file JSON trên vùng dữ liệu bền vững.
   Mật khẩu băm bằng scrypt + salt riêng; không lưu mật khẩu thô. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const DATA_ROOT = process.env.MYVIETNAM_DATA_DIR
  ? path.resolve(ROOT, process.env.MYVIETNAM_DATA_DIR)
  : path.join(ROOT, 'data');
const DIR = path.join(DATA_ROOT, 'users');
const FILE = path.join(DIR, 'users.json');
const VISITS_FILE = path.join(DIR, 'visits.json');
const ROLES = ['user', 'editor', 'admin'];
const STATUSES = ['active', 'banned'];

function ensure() {
  fs.mkdirSync(DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ version: 1, items: [] }, null, 2));
  if (!fs.existsSync(VISITS_FILE)) fs.writeFileSync(VISITS_FILE, JSON.stringify({ version: 1, byUser: {} }, null, 2));
}
function readJson(file, fallback) {
  ensure();
  try {
    const d = JSON.parse(fs.readFileSync(file, 'utf8'));
    return d && typeof d === 'object' ? d : fallback;
  } catch (e) { return fallback; }
}
function writeJson(file, data) {
  ensure();
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
  return data;
}
function read() {
  const d = readJson(FILE, { version: 1, items: [] });
  if (!Array.isArray(d.items)) d.items = [];
  return d;
}
function write(d) { return writeJson(FILE, d); }

function normEmail(v) { return String(v || '').trim().toLowerCase(); }
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function hash(password, salt) {
  return crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
}
function makeSalt() { return crypto.randomBytes(16).toString('hex'); }
function safeEq(a, b) {
  const x = Buffer.from(String(a || ''), 'hex');
  const y = Buffer.from(String(b || ''), 'hex');
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}
function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id, email: u.email, name: u.name, role: u.role, status: u.status,
    createdAt: u.createdAt, lastLogin: u.lastLogin || null
  };
}
function findByEmail(email) {
  const e = normEmail(email);
  return read().items.find((u) => u.email === e) || null;
}
function findById(id) {
  return read().items.find((u) => u.id === id) || null;
}
function create(body) {
  const email = normEmail(body.email);
  const name = String(body.name || '').trim().slice(0, 80);
  const password = String(body.password || '');
  const role = ROLES.includes(body.role) ? body.role : 'user';
  if (!validEmail(email)) throw new Error('email-invalid');
  if (name.length < 2) throw new Error('name-required');
  if (password.length < 8 || password.length > 200) throw new Error('password-too-short');
  if (findByEmail(email)) throw new Error('email-exists');
  const d = read();
  const salt = makeSalt();
  const user = {
    id: 'u-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex'),
    email, name, role, status: 'active',
    passSalt: salt, passHash: hash(password, salt),
    createdAt: new Date().toISOString(), lastLogin: null
  };
  d.items.unshift(user);
  write(d);
  return publicUser(user);
}
function verify(email, password) {
  const u = findByEmail(email);
  if (!u || u.status !== 'active') return null;
  if (!safeEq(hash(password, u.passSalt), u.passHash)) return null;
  const d = read();
  const row = d.items.find((x) => x.id === u.id);
  if (row) { row.lastLogin = new Date().toISOString(); write(d); }
  return publicUser(u);
}
function list() {
  return read().items.map(publicUser).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
function update(id, patch) {
  const d = read();
  const u = d.items.find((x) => x.id === id);
  if (!u) return null;
  if (patch.name !== undefined) u.name = String(patch.name).trim().slice(0, 80);
  if (patch.role !== undefined && ROLES.includes(patch.role)) u.role = patch.role;
  if (patch.status !== undefined && STATUSES.includes(patch.status)) u.status = patch.status;
  if (patch.password) {
    if (String(patch.password).length < 8) throw new Error('password-too-short');
    u.passSalt = makeSalt();
    u.passHash = hash(String(patch.password), u.passSalt);
  }
  write(d);
  return publicUser(u);
}
function remove(id) {
  const d = read();
  const before = d.items.length;
  d.items = d.items.filter((x) => x.id !== id);
  write(d);
  const v = readJson(VISITS_FILE, { version: 1, byUser: {} });
  if (v.byUser) delete v.byUser[id];
  writeJson(VISITS_FILE, v);
  return before - d.items.length;
}
function countAdmins() {
  return read().items.filter((u) => u.role === 'admin' && u.status === 'active').length;
}

function getVisits(userId) {
  const d = readJson(VISITS_FILE, { version: 1, byUser: {} });
  if (!d.byUser || typeof d.byUser !== 'object') d.byUser = {};
  return d.byUser[userId] || {};
}
function saveVisit(userId, unitId, record) {
  if (!userId || !/^[a-z0-9-]{2,40}$/.test(String(unitId || ''))) return null;
  const d = readJson(VISITS_FILE, { version: 1, byUser: {} });
  if (!d.byUser || typeof d.byUser !== 'object') d.byUser = {};
  const mine = d.byUser[userId] || {};
  const rec = {
    date: String(record.date || '').slice(0, 10),
    note: String(record.note || '').slice(0, 280),
    photo: String(record.photo || '').slice(0, 2.5 * 1024 * 1024),
    method: String(record.method || 'manual').slice(0, 20),
    at: record.at || null,
    updatedAt: new Date().toISOString()
  };
  mine[unitId] = rec;
  d.byUser[userId] = mine;
  writeJson(VISITS_FILE, d);
  return rec;
}

module.exports = {
  ROLES, DATA_ROOT, publicUser, findByEmail, findById, create, verify, list, update, remove,
  countAdmins, getVisits, saveVisit
};
