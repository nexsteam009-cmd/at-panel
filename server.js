'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');

const store = require('./src/store');
const auth = require('./src/auth');
const views = require('./src/views');

const app = express();
app.set('trust proxy', true);
app.disable('x-powered-by');

app.use(express.urlencoded({ extended: false, limit: '64kb' }));
app.use(express.json({ limit: '64kb' }));
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets'), { maxAge: '1h' }));
app.use('/downloads', express.static(path.join(__dirname, 'public', 'downloads')));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

function q(req) {
  return { msg: req.query.msg, type: req.query.type };
}
function page(res, html, status) {
  res.status(status || 200).type('html').send(html);
}
function cfg() {
  return store.getConfig();
}
function redirectMsg(res, url, msg, type) {
  const sep = url.includes('?') ? '&' : '?';
  res.redirect(url + sep + 'msg=' + encodeURIComponent(msg) + '&type=' + (type || 'ok'));
}
function ip(req) {
  return (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();
}
function gbk(buf) {
  return Buffer.from(buf);
}
const GBK_ERROR = [0xb4, 0xed, 0xce, 0xf3]; // "错误"
const GBK_NOCHIP = [
  0xd0, 0xbe, 0xc6, 0xac, 0xb2, 0xbb, 0xb4, 0xe6, 0xd4, 0xda, 0x2c,
  0xbb, 0xf2, 0xd5, 0xdf, 0xce, 0xb4, 0xbc, 0xa4, 0xbb, 0xee
]; // "芯片不存在,或者未激活"

/* ================= landing ================= */
app.get('/', (req, res) => {
  page(res, views.layout({
    title: 'Trang chủ', body: views.landing(cfg(), store.stats()), role: null, cfg: cfg()
  }));
});

/* ================= user ================= */
app.get('/ccc/user/login.php', (req, res) => {
  page(res, views.layout({
    title: 'Đăng nhập', body: views.userLogin({ error: req.query.err, next: req.query.next, cfg: cfg() }),
    role: null, cfg: cfg()
  }));
});

app.post('/ccc/user/login.php', (req, res) => {
  const email = String(req.body.email || '').trim();
  const key = String(req.body.key || '').trim().toUpperCase();
  const u = store.findUserByEmail(email);
  if (!u || String(u.key).toUpperCase() !== key) {
    store.log('login.fail', `Sai email/key: ${email}`, ip(req));
    return page(res, views.layout({
      title: 'Đăng nhập',
      body: views.userLogin({ error: 'Email hoặc key không đúng.', next: req.body.next, cfg: cfg() }),
      role: null, cfg: cfg()
    }), 401);
  }
  if (!u.enabled) {
    return page(res, views.layout({
      title: 'Đăng nhập',
      body: views.userLogin({ error: 'Key đã bị khoá. Liên hệ admin.', cfg: cfg() }),
      role: null, cfg: cfg()
    }), 403);
  }
  u.lastLogin = new Date().toISOString();
  store.save();
  auth.setSession(res, { role: 'user', key: u.key, email: u.email });
  store.log('login.ok', `Đăng nhập: ${email}`, ip(req));
  const next = String(req.body.next || '');
  res.redirect(next.startsWith('/') ? next : '/ccc/user/index.php');
});

app.get('/ccc/user/index.php', auth.requireUser, (req, res) => {
  page(res, views.layout({
    title: 'Tổng quan',
    body: views.userIndex({ user: req.user, cfg: cfg(), downloads: store.listDownloads(), q: q(req) }),
    role: 'user', active: 'dashboard', cfg: cfg(), user: req.user
  }));
});

app.get('/ccc/user/download.php', auth.requireUser, (req, res) => {
  page(res, views.layout({
    title: 'Tải xuống',
    body: views.downloadPage({ user: req.user, cfg: cfg(), downloads: store.listDownloads(), q: q(req) }),
    role: 'user', active: 'downloads', cfg: cfg(), user: req.user
  }));
});

app.get('/ccc/user/download/:id', auth.requireUser, (req, res) => {
  const d = store.listDownloads().find((x) => x.id === req.params.id);
  if (!d) return page(res, views.layout({ title: 'Không tìm thấy', body: views.errorPage(404, 'File không tồn tại.'), role: null, cfg: cfg() }), 404);
  const file = path.join(__dirname, 'public', 'downloads', path.basename(d.file));
  if (!fs.existsSync(file)) {
    store.log('download.missing', `Thiếu file ${d.file}`, ip(req));
    return page(res, views.layout({
      title: 'Chưa có file',
      body: views.errorPage(404, 'File chưa được upload lên server. Liên hệ admin.'),
      role: null, cfg: cfg()
    }), 404);
  }
  store.log('download', `Tải ${d.name}`, ip(req));
  res.download(file, path.basename(d.file));
});

app.post('/ccc/user/hwid', auth.requireUser, (req, res) => {
  store.setHwid(req.user.id, String(req.body.hwid || '').trim());
  store.log('hwid.update', `${req.user.email} gắn HWID`, ip(req));
  redirectMsg(res, '/ccc/user/index.php', 'Đã cập nhật HWID.');
});

app.get('/ccc/user/logout', (req, res) => {
  auth.clearSession(res);
  res.redirect('/');
});

/* ================= admin ================= */
auth.ensureAdmin();

app.get(['/ccc/admin', '/ccc/admin/index.php'], (req, res) => {
  const s = auth.getSession(req);
  if (s && s.role === 'admin') return res.redirect('/ccc/admin/dashboard');
  page(res, views.layout({
    title: 'Quản trị', body: views.adminLogin({ error: req.query.err, msg: req.query.msg, cfg: cfg() }), role: null, cfg: cfg()
  }));
});

app.post(['/ccc/admin', '/ccc/admin/index.php'], (req, res) => {
  const db = store.getDb();
  const user = String(req.body.username || '').trim();
  const pass = String(req.body.password || '');
  if (user !== db.admin.username || !auth.verifyPassword(pass, db.admin.passHash)) {
    store.log('admin.fail', `Đăng nhập admin sai: ${user}`, ip(req));
    return page(res, views.layout({
      title: 'Quản trị', body: views.adminLogin({ error: 'Tài khoản hoặc mật khẩu không đúng.', cfg: cfg() }),
      role: null, cfg: cfg()
    }), 401);
  }
  auth.setSession(res, { role: 'admin', username: user });
  store.log('admin.ok', `Admin đăng nhập: ${user}`, ip(req));
  res.redirect('/ccc/admin/dashboard');
});

app.get('/ccc/admin/logout', (req, res) => {
  auth.clearSession(res);
  res.redirect('/ccc/admin');
});

app.get('/ccc/admin/dashboard', auth.requireAdmin, (req, res) => {
  page(res, views.layout({
    title: 'Quản trị',
    body: views.adminDashboard({
      admin: req.admin, st: store.stats(), users: store.listUsers(), cfg: cfg(),
      downloads: store.listDownloads(), logs: store.listLogs(100), q: q(req)
    }),
    role: 'admin', active: 'dashboard', cfg: cfg(), user: req.admin
  }));
});

app.post('/ccc/admin/key/create', auth.requireAdmin, (req, res) => {
  try {
    const u = store.createUser({
      email: req.body.email,
      days: parseInt(req.body.days, 10) || 30,
      note: req.body.note
    });
    redirectMsg(res, '/ccc/admin/dashboard', `Đã tạo key cho ${u.email}: ${u.key}`);
  } catch (e) {
    redirectMsg(res, '/ccc/admin/dashboard', e.message, 'err');
  }
});

app.post('/ccc/admin/password', auth.requireAdmin, (req, res) => {
  const db = store.getDb();
  const cur = String(req.body.current || '');
  const nw = String(req.body.newpass || '');
  const cf = String(req.body.confirm || '');
  if (!auth.verifyPassword(cur, db.admin.passHash)) {
    return redirectMsg(res, '/ccc/admin/dashboard', 'Mật khẩu hiện tại không đúng.', 'err');
  }
  if (nw.length < 8) {
    return redirectMsg(res, '/ccc/admin/dashboard', 'Mật khẩu mới phải có ít nhất 8 ký tự.', 'err');
  }
  if (nw !== cf) {
    return redirectMsg(res, '/ccc/admin/dashboard', 'Nhập lại mật khẩu không khớp.', 'err');
  }
  db.admin.passHash = auth.hashPassword(nw);
  store.save();
  store.log('admin.password', 'Đổi mật khẩu admin', ip(req));
  auth.clearSession(res);
  res.redirect('/ccc/admin?msg=' + encodeURIComponent('Đã đổi mật khẩu, đăng nhập lại.') + '&type=ok');
});

app.post('/ccc/admin/key/:id/extend', auth.requireAdmin, (req, res) => {
  try { store.extendUser(req.params.id, 30); redirectMsg(res, '/ccc/admin/dashboard', 'Đã gia hạn +30 ngày.'); }
  catch (e) { redirectMsg(res, '/ccc/admin/dashboard', e.message, 'err'); }
});

app.post('/ccc/admin/key/:id/delete', auth.requireAdmin, (req, res) => {
  try { store.deleteUser(req.params.id); redirectMsg(res, '/ccc/admin/dashboard', 'Đã xoá key.'); }
  catch (e) { redirectMsg(res, '/ccc/admin/dashboard', e.message, 'err'); }
});

app.post('/ccc/admin/config', auth.requireAdmin, (req, res) => {
  store.setConfig({
    motd: req.body.motd, version: req.body.version, recoil: req.body.recoil,
    support: req.body.support, enabled: req.body.enabled === 'on'
  });
  redirectMsg(res, '/ccc/admin/dashboard', 'Đã lưu cấu hình.');
});

app.post('/ccc/admin/download/add', auth.requireAdmin, (req, res) => {
  store.addDownload(req.body);
  redirectMsg(res, '/ccc/admin/dashboard', 'Đã thêm file.');
});

app.post('/ccc/admin/download/:id/delete', auth.requireAdmin, (req, res) => {
  try { store.deleteDownload(req.params.id); redirectMsg(res, '/ccc/admin/dashboard', 'Đã xoá file.'); }
  catch (e) { redirectMsg(res, '/ccc/admin/dashboard', e.message, 'err'); }
});

/* ================= API cho loader =================
 * Ho tro nhieu alias path de tuong thich loader goc:
 *   /yanz/login.php, /login.php, /api/login.php
 *   /yanz/adddate.php, /adddate.php, /api/adddate.php
 *   /ccc/user/api/get_recoil_values.php, /get_recoil_values.php,
 *   /yanz/get_recoil_values.php, /api/get_recoil_values.php
 */
function apiLogin(req, res) {
  const email = String(req.query.name || '').trim();
  const u = store.findUserByEmail(email);
  res.set('Content-Type', 'text/html; charset=gbk');
  if (!u || !u.enabled) {
    store.log('api.login', `login.php miss: ${email}`, ip(req));
    return res.status(200).send(gbk(GBK_ERROR));
  }
  store.log('api.login', `login.php ok: ${email}`, ip(req));
  res.status(200).send(Buffer.from(u.key, 'ascii'));
}

function apiAddDate(req, res) {
  const key = String(req.query.key || '').trim().toUpperCase();
  const u = store.findUserByKey(key);
  res.set('Content-Type', 'text/html; charset=gbk');
  if (u) {
    u.hwid = String(req.query.desk || u.hwid || '').slice(0, 128);
    store.save();
    store.log('api.adddate', `adddate ok: ${u.email}`, ip(req));
  }
  res.status(200).send('ok');
}

function apiRecoil(req, res) {
  const key = String(req.query.key || '').trim().toUpperCase();
  const u = store.findUserByKey(key);
  const c = cfg();
  res.set('Content-Type', 'text/html; charset=gbk');
  if (!c.enabled || !u || !u.enabled || !u.expire || u.expire < store.today()) {
    store.log('api.recoil', `recoil deny: ${key}`, ip(req));
    return res.status(401).send(gbk(GBK_NOCHIP));
  }
  store.log('api.recoil', `recoil ok: ${u.email}`, ip(req));
  res.status(200).send(Buffer.from(String(c.recoil), 'utf8'));
}

app.get(['/yanz/login.php', '/login.php', '/api/login.php'], apiLogin);
app.get(['/yanz/adddate.php', '/adddate.php', '/api/adddate.php'], apiAddDate);
app.get([
  '/ccc/user/api/get_recoil_values.php',
  '/yanz/get_recoil_values.php',
  '/get_recoil_values.php',
  '/api/get_recoil_values.php'
], apiRecoil);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, version: cfg().version, time: new Date().toISOString() });
});

/* ================= 404 ================= */
app.use((req, res) => {
  page(res, views.layout({
    title: 'Không tìm thấy', body: views.errorPage(404, 'Trang bạn tìm không tồn tại.'),
    role: null, cfg: cfg()
  }), 404);
});

app.use((err, req, res, next) => {
  console.error(err);
  page(res, views.layout({
    title: 'Lỗi', body: views.errorPage(500, 'Có lỗi xảy ra, thử lại sau.'),
    role: null, cfg: cfg()
  }), 500);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  store.load();
  auth.ensureAdmin();
  console.log(`[AT Panel] http://localhost:${PORT}`);
  console.log(`[AT Panel] admin: ${process.env.AT_ADMIN_USER || 'admin'} / ${process.env.AT_ADMIN_PASS || 'admin123'}`);
  console.log(`[AT Panel] user demo: demo@at.local / ATBNB4DC292102D9C4260752724150AB`);
});
