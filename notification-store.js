'use strict';
/* Notification store — thông báo nội bộ cho admin (đối tác, đánh giá, người dùng mới). */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DATA_ROOT = process.env.MYVIETNAM_DATA_DIR
  ? path.resolve(ROOT, process.env.MYVIETNAM_DATA_DIR)
  : path.join(ROOT, 'data');
const DIR = path.join(DATA_ROOT, 'notifications');
const FILE = path.join(DIR, 'notifications.json');
const MAX = 500;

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
  fs.renameSync(tmp, FILE);
  return d;
}
function add(type, title, body, meta) {
  const d = read();
  const item = {
    id: 'nt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    type: String(type || 'info').slice(0, 30),
    title: String(title || '').slice(0, 160),
    body: String(body || '').slice(0, 600),
    meta: meta && typeof meta === 'object' ? meta : {},
    read: false,
    createdAt: new Date().toISOString()
  };
  d.items.unshift(item);
  if (d.items.length > MAX) d.items.length = MAX;
  write(d);
  return item;
}
function list(options) {
  const o = options || {};
  let items = read().items;
  if (o.unread) items = items.filter((x) => !x.read);
  items = items.slice(0, Math.max(1, Math.min(200, Number(o.limit) || 50)));
  return items;
}
function unreadCount() { return read().items.filter((x) => !x.read).length; }
function markRead(ids) {
  const d = read();
  const set = Array.isArray(ids) ? new Set(ids) : null;
  d.items.forEach((x) => { if (!set || set.has(x.id) || set.has('all')) x.read = true; });
  write(d);
  return unreadCount();
}

module.exports = { add, list, unreadCount, markRead };
