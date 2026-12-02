'use strict';

/*
 * AT Panel — static Pages app (client-side demo backend).
 *
 * Dung chung toan bo view voi server Express (src/views.js), nhung du lieu
 * nam trong localStorage de GitHub Pages co the chay ma khong can Node.
 * Khi deploy that, tro loader ve server Node/Render; ban static nay la UI
 * demo + quan ly key offline.
 */

const Views = require('../src/views.js');

const DB_KEY = 'atpanel.db.v1';
const SESSION_KEY = 'atpanel.session.v1';

const SCRIPT_EL = document.currentScript || document.querySelector('script[src$="app.js"]');
const BASE = (() => {
  try {
    const u = new URL(SCRIPT_EL.src, location.href);
    return u.pathname.replace(/\/assets\/js\/app\.js$/, '');
  } catch (e) {
    return '';
  }
})();

Views.setAssets('.', '');

let db = loadDb();
let session = loadSession();
let flash = null;
let loginError = '';
let pendingScroll = '';

/* ---------------- storage ---------------- */
function now() { return new Date().toISOString(); }
function today() { return new Date().toISOString().slice(0, 10); }
function addDays(dateStr, days) {
  const d = dateStr ? new Date(dateStr + 'T00:00:00Z') : new Date();
  d.setUTCDate(d.getUTCDate() + Number(days || 0));
  return d.toISOString().slice(0, 10);
}
function uid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}
function genKey() {
  const bytes = new Uint8Array(15);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 15; i++) bytes[i] = Math.floor(Math.random() * 256);
  return 'AT' + Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}
function defaultDb() {
  return {
    admin: { username: 'admin', pass: 'admin123' },
    users: [{
      id: uid(),
      email: 'demo@at.local',
      key: 'ATBNB4DC292102D9C4260752724150AB',
      expire: addDays(today(), 3650),
      hwid: '',
      enabled: true,
      note: 'tài khoản demo',
      created: now(),
      lastLogin: null
    }],
    config: {
      version: '1.0.0',
      enabled: true,
      recoil: '5----7----37----38',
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
}
function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return defaultDb();
    const d = JSON.parse(raw);
    for (const k of Object.keys(defaultDb())) if (d[k] === undefined) d[k] = defaultDb()[k];
    if (!Array.isArray(d.users)) d.users = [];
    if (!Array.isArray(d.logs)) d.logs = [];
    return d;
  } catch (e) {
    return defaultDb();
  }
}
function save() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
}
function loadSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
}
function saveSession() {
  try {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch (e) {}
}
function log(type, message) {
  db.logs.unshift({ time: now(), type, message: String(message).slice(0, 500), ip: 'static' });
  if (db.logs.length > 500) db.logs.length = 500;
  save();
}
function findUserByEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  return db.users.find((u) => String(u.email).toLowerCase() === e) || null;
}
function findUserByKey(key) {
  const k = String(key || '').trim().toUpperCase();
  return db.users.find((u) => String(u.key).toUpperCase() === k) || null;
}
function stats() {
  return {
    total: db.users.length,
    active: db.users.filter((u) => Views.userStatus(u).code === 'active').length,
    expired: db.users.filter((u) => Views.userStatus(u).code === 'expired').length,
    disabled: db.users.filter((u) => Views.userStatus(u).code === 'disabled').length
  };
}
function sortedUsers() {
  return db.users.slice().sort((a, b) => (a.created < b.created ? 1 : -1));
}

/* ---------------- routing ---------------- */
function parseQuery(qs) {
  const out = {};
  if (!qs) return out;
  for (const part of qs.split('&')) {
    if (!part) continue;
    const i = part.indexOf('=');
    const k = decodeURIComponent(i < 0 ? part : part.slice(0, i));
    out[k] = i < 0 ? '' : decodeURIComponent(part.slice(i + 1));
  }
  return out;
}
function currentRoute() {
  let raw = location.hash && location.hash.length > 1 ? location.hash.slice(1) : '';
  if (!raw) {
    let p = location.pathname;
    if (BASE && p.indexOf(BASE) === 0) p = p.slice(BASE.length);
    raw = p || '/';
  }
  if (!raw.startsWith('/')) raw = '/' + raw;
  const qi = raw.indexOf('?');
  let path = qi >= 0 ? raw.slice(0, qi) : raw;
  const q = parseQuery(qi >= 0 ? raw.slice(qi + 1) : '');
  let hash = '';
  const hi = path.indexOf('#');
  if (hi >= 0) { hash = path.slice(hi + 1); path = path.slice(0, hi); }
  return { path: path.replace(/\/+$/, '') || '/', q, hash };
}
function navigate(path, msg, type) {
  if (msg) flash = { msg, type: type || 'ok' };
  const parts = String(path).split('#');
  const p = parts[0] || '/';
  if (parts[1]) pendingScroll = parts[1];
  if (location.hash === '#' + p) render();
  else location.hash = p;
}

/* ---------------- render ---------------- */
function takeFlash() {
  const f = flash;
  flash = null;
  return f || {};
}

function render() {
  const { path, q, hash } = currentRoute();
  if (hash) pendingScroll = hash;

  let title = 'AT Panel';
  let body = '';
  let role = null;
  let active = '';
  let user = null;
  const cfg = db.config;

  const needUser = () => {
    const u = session && session.role === 'user' ? findUserByKey(session.key) : null;
    if (!u) {
      session = null;
      saveSession();
      navigate('/ccc/user/login.php');
      return null;
    }
    return u;
  };
  const needAdmin = () => {
    if (!session || session.role !== 'admin') {
      navigate('/ccc/admin');
      return null;
    }
    return session;
  };

  if (path === '/') {
    title = 'Trang chủ';
    body = Views.landing(cfg, stats());
  } else if (path === '/ccc/user/login.php') {
    title = 'Đăng nhập';
    const u = session && session.role === 'user' ? findUserByKey(session.key) : null;
    if (u) { navigate('/ccc/user/index.php'); return; }
    const f = takeFlash();
    body = Views.userLogin({ error: loginError || (f.type === 'err' ? f.msg : ''), next: q.next, cfg });
    loginError = '';
  } else if (path === '/ccc/user/index.php') {
    const u = needUser(); if (!u) return;
    session = session || {};
    user = u;
    role = 'user';
    active = 'dashboard';
    title = 'Tổng quan';
    body = Views.userIndex({ user: u, cfg, downloads: db.downloads, q: takeFlash() });
  } else if (path === '/ccc/user/download.php') {
    const u = needUser(); if (!u) return;
    user = u;
    role = 'user';
    active = 'downloads';
    title = 'Tải xuống';
    body = Views.downloadPage({ user: u, cfg, downloads: db.downloads, q: takeFlash() });
  } else if (/^\/ccc\/user\/download\/[^/]+$/.test(path)) {
    const u = needUser(); if (!u) return;
    const id = decodeURIComponent(path.split('/').pop());
    const d = db.downloads.find((x) => x.id === id);
    if (!d) {
      navigate('/ccc/user/download.php', 'File không tồn tại.', 'err');
      return;
    }
    log('download', `Tải ${d.name}`);
    downloadPlaceholder(d);
    navigate('/ccc/user/download.php', `Đã tải ${d.name} (bản demo).`);
    return;
  } else if (path === '/ccc/user/logout') {
    session = null;
    saveSession();
    flash = { msg: 'Đã đăng xuất.', type: 'ok' };
    navigate('/');
    return;
  } else if (path === '/ccc/admin' || path === '/ccc/admin/index.php') {
    title = 'Quản trị';
    if (session && session.role === 'admin') { navigate('/ccc/admin/dashboard'); return; }
    const f = takeFlash();
    body = Views.adminLogin({ error: loginError || (f.type === 'err' ? f.msg : ''), msg: f.type !== 'err' ? f.msg : '', cfg });
    loginError = '';
  } else if (path === '/ccc/admin/dashboard') {
    const adm = needAdmin(); if (!adm) return;
    user = adm;
    title = 'Quản trị';
    role = 'admin';
    active = 'dashboard';
    body = Views.adminDashboard({
      admin: adm,
      st: stats(),
      users: sortedUsers(),
      cfg,
      downloads: db.downloads,
      logs: db.logs.slice(0, 100),
      q: takeFlash()
    });
  } else if (path === '/ccc/admin/logout') {
    session = null;
    saveSession();
    flash = { msg: 'Đã đăng xuất.', type: 'ok' };
    navigate('/ccc/admin');
    return;
  } else {
    title = 'Không tìm thấy';
    body = Views.errorPage(404, 'Trang bạn tìm không tồn tại.');
  }

  const html = Views.layout({ title, body, role, active, cfg, user });
  applyHtml(html);
}

function applyHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  document.title = doc.title;
  document.body.className = doc.body.className;
  document.body.innerHTML = doc.body.innerHTML;
  if (pendingScroll) {
    const id = pendingScroll;
    pendingScroll = '';
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  } else {
    window.scrollTo(0, 0);
  }
}

/* ---------------- actions ---------------- */
function findAction(re, action) {
  const m = action.match(re);
  return m ? m : null;
}

function handle(action, data) {
  const path = action.replace(/\/+$/, '') || '/';

  if (path === '/ccc/user/login.php') {
    const email = String(data.email || '').trim();
    const key = String(data.key || '').trim().toUpperCase();
    const u = findUserByEmail(email);
    if (!u || String(u.key).toUpperCase() !== key) {
      loginError = 'Email hoặc key không đúng.';
      log('login.fail', `Sai email/key: ${email}`);
      navigate('/ccc/user/login.php');
      return;
    }
    if (!u.enabled) {
      loginError = 'Key đã bị khoá. Liên hệ admin.';
      navigate('/ccc/user/login.php');
      return;
    }
    u.lastLogin = now();
    save();
    session = { role: 'user', key: u.key, email: u.email };
    saveSession();
    log('login.ok', `Đăng nhập: ${email}`);
    navigate('/ccc/user/index.php', `Xin chào ${u.email}`);
    return;
  }

  if (path === '/ccc/user/hwid') {
    if (!session || session.role !== 'user') return;
    const u = findUserByKey(session.key);
    if (!u) return;
    u.hwid = String(data.hwid || '').trim().slice(0, 128);
    save();
    log('hwid.update', `${u.email} gắn HWID`);
    navigate('/ccc/user/index.php', 'Đã cập nhật HWID.');
    return;
  }

  if (path === '/ccc/admin' || path === '/ccc/admin/index.php') {
    const user = String(data.username || '').trim();
    const pass = String(data.password || '');
    if (user !== db.admin.username || pass !== db.admin.pass) {
      loginError = 'Tài khoản hoặc mật khẩu không đúng.';
      log('admin.fail', `Đăng nhập admin sai: ${user}`);
      navigate('/ccc/admin');
      return;
    }
    session = { role: 'admin', username: user };
    saveSession();
    log('admin.ok', `Admin đăng nhập: ${user}`);
    navigate('/ccc/admin/dashboard');
    return;
  }

  if (path === '/ccc/admin/key/create') {
    if (!session || session.role !== 'admin') return;
    const email = String(data.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      navigate('/ccc/admin/dashboard', 'Email không hợp lệ.', 'err');
      return;
    }
    if (findUserByEmail(email)) {
      navigate('/ccc/admin/dashboard', 'Email đã tồn tại.', 'err');
      return;
    }
    const key = genKey();
    const u = {
      id: uid(), email, key,
      expire: addDays(today(), parseInt(data.days, 10) || 30),
      hwid: '', enabled: true,
      note: String(data.note || '').slice(0, 200),
      created: now(), lastLogin: null
    };
    db.users.push(u);
    save();
    log('key.create', `Tạo key cho ${email}`);
    navigate('/ccc/admin/dashboard', `Đã tạo key cho ${email}: ${key}`);
    return;
  }

  let m = findAction(/^\/ccc\/admin\/key\/([^/]+)\/extend$/, path);
  if (m) {
    if (!session || session.role !== 'admin') return;
    const u = db.users.find((x) => x.id === m[1]);
    if (!u) { navigate('/ccc/admin/dashboard', 'Không tìm thấy user.', 'err'); return; }
    const base = u.expire && u.expire >= today() ? u.expire : today();
    u.expire = addDays(base, 30);
    save();
    log('key.extend', `Gia hạn ${u.email} +30 ngày`);
    navigate('/ccc/admin/dashboard', 'Đã gia hạn +30 ngày.');
    return;
  }

  m = findAction(/^\/ccc\/admin\/key\/([^/]+)\/delete$/, path);
  if (m) {
    if (!session || session.role !== 'admin') return;
    const i = db.users.findIndex((x) => x.id === m[1]);
    if (i < 0) { navigate('/ccc/admin/dashboard', 'Không tìm thấy user.', 'err'); return; }
    const [u] = db.users.splice(i, 1);
    save();
    log('key.delete', `Xoá ${u.email}`);
    navigate('/ccc/admin/dashboard', 'Đã xoá key.');
    return;
  }

  if (path === '/ccc/admin/config') {
    if (!session || session.role !== 'admin') return;
    for (const k of ['motd', 'version', 'recoil', 'support']) {
      if (data[k] !== undefined) db.config[k] = String(data[k]).slice(0, 2000);
    }
    db.config.enabled = data.enabled === 'on';
    save();
    log('config.update', 'Cập nhật cấu hình panel');
    navigate('/ccc/admin/dashboard', 'Đã lưu cấu hình.');
    return;
  }

  if (path === '/ccc/admin/download/add') {
    if (!session || session.role !== 'admin') return;
    db.downloads.push({
      id: uid(),
      name: String(data.name || 'File').slice(0, 80),
      file: String(data.file || '').slice(0, 200),
      version: String(data.version || '1.0.0').slice(0, 30),
      size: String(data.size || '').slice(0, 30),
      note: String(data.note || '').slice(0, 300)
    });
    save();
    log('download.add', `Thêm file ${data.name}`);
    navigate('/ccc/admin/dashboard', 'Đã thêm file.');
    return;
  }

  m = findAction(/^\/ccc\/admin\/download\/([^/]+)\/delete$/, path);
  if (m) {
    if (!session || session.role !== 'admin') return;
    const i = db.downloads.findIndex((x) => x.id === decodeURIComponent(m[1]));
    if (i >= 0) db.downloads.splice(i, 1);
    save();
    log('download.delete', `Xoá file ${m[1]}`);
    navigate('/ccc/admin/dashboard', 'Đã xoá file.');
    return;
  }

  if (path === '/ccc/admin/password') {
    if (!session || session.role !== 'admin') return;
    const cur = String(data.current || '');
    const nw = String(data.newpass || '');
    const cf = String(data.confirm || '');
    if (cur !== db.admin.pass) {
      navigate('/ccc/admin/dashboard', 'Mật khẩu hiện tại không đúng.', 'err');
      return;
    }
    if (nw.length < 8) {
      navigate('/ccc/admin/dashboard', 'Mật khẩu mới phải có ít nhất 8 ký tự.', 'err');
      return;
    }
    if (nw !== cf) {
      navigate('/ccc/admin/dashboard', 'Nhập lại mật khẩu không khớp.', 'err');
      return;
    }
    db.admin.pass = nw;
    save();
    log('admin.password', 'Đổi mật khẩu admin');
    session = null;
    saveSession();
    navigate('/ccc/admin', 'Đã đổi mật khẩu, đăng nhập lại.');
    return;
  }
}

function downloadPlaceholder(d) {
  const text = [
    'AT Panel — file demo (static GitHub Pages)',
    '',
    'File: ' + d.name,
    'Tên:  ' + d.file,
    'Phiên bản: ' + d.version,
    '',
    'Đây là bản demo tĩnh. Bản thật chạy server Node và trả file từ public/downloads.'
  ].join('\n');
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (d.file || 'at-file.txt').replace(/[\\/:*?"<>|]/g, '_');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}

/* ---------------- events ---------------- */
document.addEventListener('click', (e) => {
  const copyBtn = e.target.closest('[data-copy], [data-copy-text]');
  if (copyBtn) {
    let text = copyBtn.getAttribute('data-copy-text');
    if (text == null) {
      const el = document.querySelector(copyBtn.getAttribute('data-copy'));
      if (!el) return;
      text = el.textContent.trim();
    }
    copyText(copyBtn, text);
    return;
  }

  const burger = e.target.closest('.burger');
  if (burger) {
    document.body.classList.toggle('nav-open');
    return;
  }

  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('//') || href.startsWith('mailto:')) return;
  if (href.startsWith('/')) {
    e.preventDefault();
    document.body.classList.remove('nav-open');
    navigate(href);
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form');
  if (!form) return;
  const action = form.getAttribute('action') || '';
  if (!action.startsWith('/')) return;
  e.preventDefault();
  if (form.hasAttribute('data-confirm') && !confirm(form.getAttribute('data-confirm'))) return;
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });
  handle(action, data);
});

function copyText(btn, text) {
  const done = () => {
    const old = btn.textContent;
    btn.textContent = 'Đã copy';
    setTimeout(() => { btn.textContent = old; }, 1200);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  } else {
    fallback();
  }
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (err) {}
    ta.remove();
  }
}

window.addEventListener('hashchange', render);

/* boot */
render();
