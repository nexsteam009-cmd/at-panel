'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB = {
  admin: null,
  users: [],
  config: {
    version: '1.0.0',
    enabled: true,
    recoil: '0,0,0,0,0',
    motd: 'Chào mừng tới AT Panel. Nhập key để kích hoạt.',
    support: 'https://t.me/atpanel'
  },
  downloads: [
    {
      id: 'loader',
      name: 'AT Loader',
      file: 'AT-Loader-v1.0.0.zip',
      version: '1.0.0',
      size: '1.6 MB',
      note: 'Loader chính. Giải nén, chạy với quyền Admin.'
    },
    {
      id: 'driver',
      name: 'AT Driver',
      file: 'AT-Driver-v1.0.0.zip',
      version: '1.0.0',
      size: '48 KB',
      note: 'Driver kernel. Chỉ cài khi loader yêu cầu.'
    }
  ],
  logs: []
};

let db = null;

function now() {
  return new Date().toISOString();
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = dateStr ? new Date(dateStr + 'T00:00:00Z') : new Date();
  d.setUTCDate(d.getUTCDate() + Number(days || 0));
  return d.toISOString().slice(0, 10);
}

function daysLeft(expire) {
  if (!expire) return 0;
  const ms = new Date(expire + 'T23:59:59Z').getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    db = JSON.parse(JSON.stringify(DEFAULT_DB));
    db.users.push({
      id: crypto.randomUUID(),
      email: 'demo@at.local',
      key: 'ATBNB4DC292102D9C4260752724150AB',
      expire: addDays(today(), 3650),
      hwid: '',
      enabled: true,
      note: 'tài khoản demo',
      created: now(),
      lastLogin: null
    });
    save();
    return;
  }
  db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  // migrate
  for (const k of Object.keys(DEFAULT_DB)) {
    if (db[k] === undefined) db[k] = JSON.parse(JSON.stringify(DEFAULT_DB[k]));
  }
  if (!Array.isArray(db.users)) db.users = [];
  if (!Array.isArray(db.logs)) db.logs = [];
}

function getDb() {
  if (!db) load();
  return db;
}

/* ---------------- users ---------------- */
function listUsers() {
  return getDb().users.slice().sort((a, b) => (a.created < b.created ? 1 : -1));
}
function findUserByEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  return getDb().users.find((u) => String(u.email).toLowerCase() === e) || null;
}
function findUserByKey(key) {
  const k = String(key || '').trim().toUpperCase();
  return getDb().users.find((u) => String(u.key).toUpperCase() === k) || null;
}
function createUser({ email, key, days, note }) {
  email = String(email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Email không hợp lệ.');
  }
  if (findUserByEmail(email)) throw new Error('Email đã tồn tại.');
  key = String(key || '').trim().toUpperCase() || genKey();
  if (findUserByKey(key)) throw new Error('Key đã tồn tại.');
  const u = {
    id: crypto.randomUUID(),
    email,
    key,
    expire: addDays(today(), days || 30),
    hwid: '',
    enabled: true,
    note: String(note || '').slice(0, 200),
    created: now(),
    lastLogin: null
  };
  getDb().users.push(u);
  save();
  log('key.create', `Tạo key cho ${email}`);
  return u;
}
function extendUser(id, days) {
  const u = getDb().users.find((x) => x.id === id);
  if (!u) throw new Error('Không tìm thấy user.');
  const base = u.expire && u.expire >= today() ? u.expire : today();
  u.expire = addDays(base, days || 30);
  save();
  log('key.extend', `Gia hạn ${u.email} +${days} ngày`);
  return u;
}
function deleteUser(id) {
  const d = getDb();
  const i = d.users.findIndex((x) => x.id === id);
  if (i < 0) throw new Error('Không tìm thấy user.');
  const [u] = d.users.splice(i, 1);
  save();
  log('key.delete', `Xoá ${u.email}`);
  return u;
}
function setHwid(id, hwid) {
  const u = getDb().users.find((x) => x.id === id);
  if (!u) throw new Error('Không tìm thấy user.');
  u.hwid = String(hwid || '').slice(0, 128);
  save();
  return u;
}
function userStatus(u) {
  if (!u.enabled) return { code: 'disabled', label: 'Bị khoá', cls: 'bad' };
  if (!u.expire || u.expire < today()) return { code: 'expired', label: 'Hết hạn', cls: 'warn' };
  return { code: 'active', label: 'Hoạt động', cls: 'ok' };
}

/* ---------------- config / downloads ---------------- */
function getConfig() {
  return getDb().config;
}
function setConfig(patch) {
  const c = getDb().config;
  for (const k of ['version', 'recoil', 'motd', 'support']) {
    if (patch[k] !== undefined) c[k] = String(patch[k]).slice(0, 2000);
  }
  if (patch.enabled !== undefined) c.enabled = !!patch.enabled;
  save();
  log('config.update', 'Cập nhật cấu hình panel');
  return c;
}
function listDownloads() {
  return getDb().downloads.slice();
}
function addDownload({ name, file, version, size, note }) {
  const d = getDb();
  const id = crypto.randomUUID();
  d.downloads.push({
    id,
    name: String(name || 'File').slice(0, 80),
    file: String(file || '').slice(0, 200),
    version: String(version || '1.0.0').slice(0, 30),
    size: String(size || '').slice(0, 30),
    note: String(note || '').slice(0, 300)
  });
  save();
  log('download.add', `Thêm file ${name}`);
  return id;
}
function deleteDownload(id) {
  const d = getDb();
  const i = d.downloads.findIndex((x) => x.id === id);
  if (i < 0) throw new Error('Không tìm thấy file.');
  d.downloads.splice(i, 1);
  save();
  log('download.delete', `Xoá file ${id}`);
}

/* ---------------- logs ---------------- */
function log(type, message, ip) {
  const d = getDb();
  d.logs.unshift({ time: now(), type, message: String(message).slice(0, 500), ip: ip || '' });
  if (d.logs.length > 500) d.logs.length = 500;
  save();
}
function listLogs(n) {
  return getDb().logs.slice(0, n || 100);
}

/* ---------------- helpers ---------------- */
function genKey() {
  return 'AT' + crypto.randomBytes(15).toString('hex').toUpperCase();
}
function maskKey(key) {
  const k = String(key || '');
  if (k.length < 12) return k;
  return k.slice(0, 6) + '••••••' + k.slice(-4);
}
function stats() {
  const d = getDb();
  const active = d.users.filter((u) => userStatus(u).code === 'active').length;
  const expired = d.users.filter((u) => userStatus(u).code === 'expired').length;
  const disabled = d.users.filter((u) => userStatus(u).code === 'disabled').length;
  return { total: d.users.length, active, expired, disabled };
}

module.exports = {
  load, save, getDb, today, addDays, daysLeft,
  listUsers, findUserByEmail, findUserByKey, createUser, extendUser, deleteUser, setHwid, userStatus,
  getConfig, setConfig, listDownloads, addDownload, deleteDownload,
  log, listLogs, genKey, maskKey, stats, DB_PATH
};
