'use strict';
/* Music store — nhạc do admin thêm cho từng tỉnh/thành.
   File tải lên nằm trong vùng dữ liệu bền vững; metadata lưu music.json. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const DATA_ROOT = process.env.MYVIETNAM_DATA_DIR
  ? path.resolve(ROOT, process.env.MYVIETNAM_DATA_DIR)
  : path.join(ROOT, 'data');
const DIR = path.join(DATA_ROOT, 'music');
const UPLOAD_DIR = path.join(DIR, 'uploads');
const FILE = path.join(DIR, 'music.json');
const MAX_FILE = 12 * 1024 * 1024;
const AUDIO = {
  'audio/mpeg': '.mp3', 'audio/mp3': '.mp3', 'audio/mp4': '.m4a',
  'audio/ogg': '.ogg', 'audio/webm': '.webm', 'audio/wav': '.wav',
  'audio/x-wav': '.wav', 'audio/aac': '.aac'
};

function ensure() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ version: 1, units: {}, updatedAt: new Date().toISOString() }, null, 2));
}
function read() {
  ensure();
  try {
    const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    if (!d.units || typeof d.units !== 'object') d.units = {};
    return d;
  } catch (e) { return { version: 1, units: {}, updatedAt: new Date().toISOString() }; }
}
function write(d) {
  ensure();
  d.updatedAt = new Date().toISOString();
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(d, null, 2));
  fs.renameSync(tmp, FILE);
  return d;
}
function publicView(d) {
  return {
    version: d.version || 1,
    updatedAt: d.updatedAt || null,
    units: d.units || {}
  };
}
function saveUpload(base64, mime, originalName) {
  const type = String(mime || '').toLowerCase();
  const ext = AUDIO[type];
  if (!ext) throw new Error('audio-type-not-allowed');
  const raw = String(base64 || '').replace(/^data:[^;]+;base64,/, '');
  const buf = Buffer.from(raw, 'base64');
  if (!buf.length || buf.length > MAX_FILE) throw new Error('audio-too-large');
  const name = Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex') + ext;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return { src: '/media/music/' + name, file: name, originalName: String(originalName || '').slice(0, 160), size: buf.length };
}
function add(unitId, body) {
  const id = String(unitId || '').trim();
  if (!/^[a-z0-9-]{2,40}$/.test(id)) throw new Error('unit-invalid');
  const title = String(body.title || '').trim().slice(0, 160);
  const artist = String(body.artist || '').trim().slice(0, 160);
  if (!title) throw new Error('title-required');
  let src = String(body.url || '').trim();
  if (body.data && body.mime) {
    src = saveUpload(body.data, body.mime, body.filename).src;
  }
  if (!src) throw new Error('audio-required');
  const remoteOk = /^https?:\/\/[^\s]+\.(mp3|m4a|ogg|wav|aac|webm)(?:\?[^\s]*)?$/i.test(src);
  const localOk = /^\/(?:media\/music\/)?[a-z0-9._-]+\.(mp3|m4a|ogg|wav|aac|webm)$/i.test(src);
  if (!remoteOk && !localOk) throw new Error('audio-url-invalid');
  const d = read();
  const list = Array.isArray(d.units[id]) ? d.units[id] : [];
  const track = {
    id: 'tr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    title, artist, src, createdAt: new Date().toISOString()
  };
  d.units[id] = list.concat(track).slice(-30);
  write(d);
  return track;
}
function remove(unitId, trackId) {
  const d = read();
  const list = Array.isArray(d.units[unitId]) ? d.units[unitId] : [];
  const before = list.length;
  d.units[unitId] = list.filter((x) => x.id !== trackId);
  if (!d.units[unitId].length) delete d.units[unitId];
  write(d);
  return before - (d.units[unitId] ? d.units[unitId].length : 0);
}
function filePath(name) {
  const base = path.basename(String(name || ''));
  if (!/^[a-z0-9-]+\.(mp3|m4a|ogg|webm|wav|aac)$/i.test(base)) return null;
  const abs = path.join(UPLOAD_DIR, base);
  if (!abs.startsWith(UPLOAD_DIR + path.sep)) return null;
  return abs;
}

module.exports = { read, publicView, add, remove, filePath, AUDIO, MAX_FILE };
