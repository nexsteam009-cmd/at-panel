'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const store = require('./store');

const DATA_DIR = path.join(__dirname, '..', 'data');
const SECRET_PATH = path.join(DATA_DIR, 'secret.txt');
const COOKIE = 'at_sess';

function secret() {
  if (process.env.AT_SECRET) return process.env.AT_SECRET;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SECRET_PATH)) {
    fs.writeFileSync(SECRET_PATH, crypto.randomBytes(32).toString('hex'));
  }
  return fs.readFileSync(SECRET_PATH, 'utf8').trim();
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Buffer.from(s, 'base64');
}

function sign(payload) {
  const body = b64url(JSON.stringify(payload));
  const mac = b64url(crypto.createHmac('sha256', secret()).update(body).digest());
  return body + '.' + mac;
}

function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const expect = b64url(crypto.createHmac('sha256', secret()).update(body).digest());
  try {
    if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return null;
    const data = JSON.parse(fromB64url(body).toString('utf8'));
    if (data.exp && data.exp < Date.now()) return null;
    return data;
  } catch (e) {
    return null;
  }
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function getSession(req) {
  return verify(parseCookies(req)[COOKIE]);
}

function setSession(res, data) {
  const token = sign(Object.assign({ exp: Date.now() + 7 * 86400000 }, data));
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}`);
}

function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

/* ---------------- password ---------------- */
function hashPassword(password, salt) {
  salt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return salt + ':' + hash;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const calc = crypto.scryptSync(String(password), salt, 32).toString('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(calc, 'hex'));
  } catch (e) {
    return false;
  }
}

function ensureAdmin() {
  const db = store.getDb();
  if (!db.admin) {
    db.admin = {
      username: process.env.AT_ADMIN_USER || 'admin',
      passHash: hashPassword(process.env.AT_ADMIN_PASS || 'admin123')
    };
    store.save();
  }
  return db.admin;
}

/* ---------------- middleware ---------------- */
function requireUser(req, res, next) {
  const s = getSession(req);
  if (!s || s.role !== 'user') return res.redirect('/ccc/user/login.php?next=' + encodeURIComponent(req.originalUrl));
  const user = store.findUserByKey(s.key);
  if (!user) {
    clearSession(res);
    return res.redirect('/ccc/user/login.php');
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  const s = getSession(req);
  if (!s || s.role !== 'admin') return res.redirect('/ccc/admin');
  req.admin = s;
  next();
}

module.exports = {
  COOKIE, sign, verify, getSession, setSession, clearSession,
  hashPassword, verifyPassword, ensureAdmin, requireUser, requireAdmin
};
