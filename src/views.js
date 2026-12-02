'use strict';

/* Asset prefix: server renders from root (''), static Pages build uses '.' */
let ASSET_BASE = '';
let ASSET_SCRIPT = '/assets/js/app.js';
function setAssets(base, script) {
  ASSET_BASE = base == null ? '' : String(base).replace(/\/$/, '');
  ASSET_SCRIPT = script === undefined ? ASSET_BASE + '/assets/js/app.js' : script;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}
function daysLeft(expire) {
  if (!expire) return 0;
  const ms = new Date(expire + 'T23:59:59Z').getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}
function userStatus(u) {
  if (!u.enabled) return { code: 'disabled', label: 'Bị khoá', cls: 'bad' };
  if (!u.expire || u.expire < today()) return { code: 'expired', label: 'Hết hạn', cls: 'warn' };
  return { code: 'active', label: 'Hoạt động', cls: 'ok' };
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function badge(u) {
  const st = userStatus(u);
  return `<span class="badge ${st.cls}">${st.label}</span>`;
}

function flash(q) {
  if (!q || !q.msg) return '';
  const type = q.type === 'err' ? 'err' : 'ok';
  return `<div class="flash ${type}">${esc(q.msg)}</div>`;
}

const HERO = `
<svg class="logo" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="42" height="42" rx="12" fill="#121821" stroke="#2a3648"/>
  <path d="M13 32L21 15H27L35 32H29.5L28 28H19.9L18.4 32H13Z" fill="#35d07f"/>
  <path d="M21.6 23.5H26.4L24 18.2L21.6 23.5Z" fill="#0e1116"/>
</svg>`;

function layout({ title, body, role, active, cfg, user }) {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · AT Panel</title>
<link rel="stylesheet" href="${ASSET_BASE}/assets/css/app.css">
<link rel="icon" href="${ASSET_BASE}/assets/img/logo.svg" type="image/svg+xml">
</head>
<body class="${role === 'admin' ? 'admin' : ''}">
${role ? shell({ body, role, active, cfg, user }) : body}
<footer class="foot">
  <span>© ${year} AT Panel — bản quyền thuộc về chủ panel.</span>
  <span class="muted">v${esc(cfg ? cfg.version : '1.0.0')}</span>
</footer>
<script src="${ASSET_SCRIPT}"></script>
</body>
</html>`;
}

function shell({ body, role, active, cfg, user }) {
  const isAdmin = role === 'admin';
  const items = isAdmin
    ? [
        ['/ccc/admin/dashboard', 'Tổng quan', 'dashboard'],
        ['/ccc/admin#keys', 'Quản lý key', 'keys'],
        ['/ccc/admin#config', 'Cấu hình', 'config'],
        ['/ccc/admin#downloads', 'Tải xuống', 'downloads'],
        ['/ccc/admin#logs', 'Nhật ký', 'logs']
      ]
    : [
        ['/ccc/user/index.php', 'Tổng quan', 'dashboard'],
        ['/ccc/user/download.php', 'Tải xuống', 'downloads']
      ];

  const navHtml = items.map(([href, label, key]) =>
    `<a class="nav ${active === key ? 'on' : ''}" href="${href}">${esc(label)}</a>`).join('');

  return `
<div class="layout">
  <aside class="sidebar">
    <a class="brand" href="${isAdmin ? '/ccc/admin/dashboard' : '/ccc/user/index.php'}">
      ${HERO}<span>AT <b>Panel</b></span>
    </a>
    <div class="who">
      <div class="avatar">${esc((user && (user.email || user.username) || '?').slice(0, 1).toUpperCase())}</div>
      <div class="who-txt">
        <strong>${esc(isAdmin ? (user && user.username) : (user && user.email))}</strong>
        <small>${isAdmin ? 'Quản trị viên' : 'Thành viên'}</small>
      </div>
    </div>
    <nav>${navHtml}</nav>
    <div class="side-foot">
      <a class="nav" href="${isAdmin ? '/ccc/admin/logout' : '/ccc/user/logout'}">Đăng xuất</a>
    </div>
  </aside>
  <main class="main">
    <header class="topbar">
      <button class="burger" aria-label="menu">☰</button>
      <div class="top-title">${esc(cfg ? cfg.motd : 'AT Panel')}</div>
      <div class="top-right">
        <span class="pill">${isAdmin ? 'ADMIN' : 'USER'}</span>
      </div>
    </header>
    <div class="content">${body}</div>
  </main>
</div>`;
}

/* ---------------- landing ---------------- */
function landing(cfg, st) {
  return `
<section class="hero">
  <div class="hero-bg"></div>
  <div class="hero-inner">
    <div class="hero-brand">${HERO}<span>AT <b>Panel</b></span></div>
    <h1>Hệ thống bản quyền<br><span class="grad">AT Loader</span></h1>
    <p class="lead">${esc(cfg.motd)}</p>
    <div class="hero-cta">
      <a class="btn primary" href="/ccc/user/login.php">Đăng nhập</a>
      <a class="btn ghost" href="/ccc/user/login.php">Kích hoạt key</a>
    </div>
    <div class="hero-stats">
      <div><b>${st.total}</b><span>Key đã phát</span></div>
      <div><b>${st.active}</b><span>Đang hoạt động</span></div>
      <div><b>24/7</b><span>Hỗ trợ</span></div>
    </div>
  </div>
</section>
<section class="features">
  <div class="feature"><div class="fi">⚡</div><h3>Kích hoạt tức thì</h3><p>Nhập key là dùng, không chờ duyệt.</p></div>
  <div class="feature"><div class="fi">🛡️</div><h3>Khoá theo HWID</h3><p>Mỗi key gắn với một máy, chống chia sẻ.</p></div>
  <div class="feature"><div class="fi">🔄</div><h3>Cập nhật liên tục</h3><p>Config recoil và loader luôn mới nhất.</p></div>
  <div class="feature"><div class="fi">💬</div><h3>Hỗ trợ nhanh</h3><p>Liên hệ admin khi key gặp sự cố.</p></div>
</section>
<section class="cta-band">
  <div>
    <h2>Chưa có key?</h2>
    <p>Liên hệ admin để mua key và nhận hướng dẫn cài đặt.</p>
  </div>
  <a class="btn primary" href="${esc(cfg.support || '#')}" target="_blank" rel="noreferrer">Liên hệ admin</a>
</section>`;
}

/* ---------------- user ---------------- */
function userLogin({ error, next, cfg }) {
  return `
<div class="auth-wrap">
  <div class="auth-card">
    <a class="brand center" href="/">${HERO}<span>AT <b>Panel</b></span></a>
    <h1>Đăng nhập thành viên</h1>
    <p class="muted">Nhập email và key đã được cấp.</p>
    ${error ? `<div class="flash err">${esc(error)}</div>` : ''}
    <form method="post" action="/ccc/user/login.php" class="form">
      <input type="hidden" name="next" value="${esc(next || '')}">
      <label>Email (Mail)
        <input name="email" type="email" placeholder="ban@email.com" required autofocus>
      </label>
      <label>Key (CODE)
        <input name="key" type="text" placeholder="ATXXXXXXXXXXXX" required spellcheck="false">
      </label>
      <button class="btn primary wide" type="submit">Đăng nhập</button>
    </form>
    <div class="auth-foot">
      <a href="/">← Về trang chủ</a>
      <a href="${esc(cfg.support || '#')}" target="_blank" rel="noreferrer">Quên key?</a>
    </div>
  </div>
</div>`;
}

function userIndex({ user, cfg, downloads, q }) {
  const left = daysLeft(user.expire);
  const pct = Math.max(0, Math.min(100, Math.round((left / 365) * 100)));
  const st = userStatus(user);
  return `
${flash(q)}
<div class="page-head">
  <div>
    <h1>Xin chào, ${esc(user.email)}</h1>
    <p class="muted">Quản lý key, HWID và tải loader.</p>
  </div>
  ${badge(user)}
</div>

<div class="cards">
  <div class="card stat">
    <span class="stat-label">Key bản quyền</span>
    <div class="stat-value keyline">
      <code id="mykey">${esc(user.key)}</code>
      <button class="mini" data-copy="#mykey">Copy</button>
    </div>
  </div>
  <div class="card stat">
    <span class="stat-label">Hạn dùng</span>
    <div class="stat-value">${esc(user.expire || '—')}</div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <small class="muted">Còn ${left} ngày</small>
  </div>
  <div class="card stat">
    <span class="stat-label">Trạng thái</span>
    <div class="stat-value">${userStatus(user).label}</div>
    <small class="muted">${user.enabled ? 'Key đang được bật' : 'Key bị khoá'}</small>
  </div>
  <div class="card stat">
    <span class="stat-label">HWID</span>
    <div class="stat-value mono">${user.hwid ? esc(user.hwid) : 'Chưa gắn'}</div>
    <small class="muted">Gắn máy để chống chia sẻ key</small>
  </div>
</div>

<div class="grid-2">
  <div class="card">
    <div class="card-head"><h2>Thiết bị</h2></div>
    <p class="muted">Dán mã máy (HWID) để khoá key vào thiết bị này. Mỗi lần đổi cần admin duyệt.</p>
    <form method="post" action="/ccc/user/hwid" class="form row">
      <input name="hwid" placeholder="VD: 9F2A-11BC-77DE" value="${esc(user.hwid || '')}" required>
      <button class="btn" type="submit">Lưu HWID</button>
    </form>
  </div>
  <div class="card">
    <div class="card-head"><h2>Cấu hình recoil</h2></div>
    <pre class="codebox">${esc(cfg.recoil)}</pre>
    <small class="muted">Giá trị do admin cấu hình, loader tự tải về.</small>
  </div>
</div>

<div class="card">
  <div class="card-head">
    <h2>Tải xuống</h2>
    <a class="btn ghost sm" href="/ccc/user/download.php">Tất cả file</a>
  </div>
  <div class="dl-list">
    ${downloads.map((d) => `
      <div class="dl-item">
        <div class="dl-ico">▼</div>
        <div class="dl-txt">
          <strong>${esc(d.name)}</strong>
          <small>v${esc(d.version)} · ${esc(d.size)}</small>
        </div>
        <a class="btn sm" href="/ccc/user/download/${encodeURIComponent(d.id)}">Tải</a>
      </div>`).join('')}
  </div>
</div>`;
}

function downloadPage({ user, cfg, downloads, q }) {
  return `
${flash(q)}
<div class="page-head">
  <div><h1>Tải xuống</h1><p class="muted">File và hướng dẫn cài đặt.</p></div>
  ${badge(user)}
</div>
<div class="card">
  <div class="dl-list">
    ${downloads.map((d) => `
      <div class="dl-item">
        <div class="dl-ico">▼</div>
        <div class="dl-txt">
          <strong>${esc(d.name)}</strong>
          <small>v${esc(d.version)} · ${esc(d.size)} — ${esc(d.note)}</small>
        </div>
        <a class="btn sm" href="/ccc/user/download/${encodeURIComponent(d.id)}">Tải file</a>
      </div>`).join('')}
  </div>
</div>
<div class="card">
  <div class="card-head"><h2>Hướng dẫn cài đặt</h2></div>
  <ol class="steps">
    <li>Tải <b>AT Loader</b> và giải nén vào một thư mục riêng.</li>
    <li>Chuột phải → <b>Run as administrator</b>.</li>
    <li>Nhập <b>Email</b> và <b>Key</b> đã được cấp.</li>
    <li>Nếu loader yêu cầu driver, tải <b>AT Driver</b> và cài theo hướng dẫn.</li>
    <li>Tắt diệt virus trước khi chạy (file có thể bị báo nhầm).</li>
  </ol>
  <p class="muted">Gặp lỗi? Liên hệ <a href="${esc(cfg.support || '#')}" target="_blank" rel="noreferrer">admin</a>.</p>
</div>`;
}

/* ---------------- admin ---------------- */
function adminLogin({ error, msg, cfg }) {
  return `
<div class="auth-wrap">
  <div class="auth-card">
    <a class="brand center" href="/">${HERO}<span>AT <b>Admin</b></span></a>
    <h1>Đăng nhập quản trị</h1>
    <p class="muted">Chỉ dành cho quản trị viên.</p>
    ${msg ? `<div class="flash ok">${esc(msg)}</div>` : ''}
    ${error ? `<div class="flash err">${esc(error)}</div>` : ''}
    <form method="post" action="/ccc/admin" class="form">
      <label>Tên đăng nhập
        <input name="username" placeholder="admin" required autofocus>
      </label>
      <label>Mật khẩu
        <input name="password" type="password" placeholder="••••••••" required>
      </label>
      <button class="btn primary wide" type="submit">Đăng nhập</button>
    </form>
    <div class="auth-foot"><a href="/">← Về trang chủ</a></div>
  </div>
</div>`;
}

function adminDashboard({ admin, st, users, cfg, downloads, logs, q }) {
  return `
${flash(q)}
<div class="page-head">
  <div><h1>Tổng quan</h1><p class="muted">Quản lý key, cấu hình và file tải xuống.</p></div>
  <span class="pill">ADMIN</span>
</div>

<div class="cards">
  <div class="card stat"><span class="stat-label">Tổng key</span><div class="stat-value">${st.total}</div></div>
  <div class="card stat"><span class="stat-label">Hoạt động</span><div class="stat-value ok">${st.active}</div></div>
  <div class="card stat"><span class="stat-label">Hết hạn</span><div class="stat-value warn">${st.expired}</div></div>
  <div class="card stat"><span class="stat-label">Bị khoá</span><div class="stat-value bad">${st.disabled}</div></div>
</div>

<div class="card" id="keys">
  <div class="card-head"><h2>Quản lý key</h2></div>
  <form method="post" action="/ccc/admin/key/create" class="form inline">
    <input name="email" type="email" placeholder="email khách" required>
    <input name="days" type="number" value="30" min="1" placeholder="số ngày">
    <input name="note" placeholder="ghi chú (tuỳ chọn)">
    <button class="btn primary" type="submit">Tạo key</button>
  </form>
  <div class="table-wrap">
    <table>
      <thead><tr>
        <th>Email</th><th>Key</th><th>Hạn</th><th>HWID</th><th>Trạng thái</th><th></th>
      </tr></thead>
      <tbody>
        ${users.length ? users.map((u) => `
        <tr>
          <td>${esc(u.email)}</td>
          <td>
            <span class="keyline">
              <code>${esc(u.key)}</code>
              <button type="button" class="mini" data-copy-text="${esc(u.key)}">Copy</button>
            </span>
          </td>
          <td>${esc(u.expire)}</td>
          <td class="mono">${u.hwid ? esc(u.hwid) : '—'}</td>
          <td>${badge(u)}</td>
          <td class="row-actions">
            <form method="post" action="/ccc/admin/key/${u.id}/extend"><button class="mini" title="+30 ngày">+30</button></form>
            <form method="post" action="/ccc/admin/key/${u.id}/delete" data-confirm="Xoá key của ${esc(u.email)}?"><button class="mini danger">Xoá</button></form>
          </td>
        </tr>`).join('') : `<tr><td colspan="6" class="muted">Chưa có key nào.</td></tr>`}
      </tbody>
    </table>
  </div>
</div>

<div class="grid-2">
  <div class="card" id="config">
    <div class="card-head"><h2>Cấu hình panel</h2></div>
    <form method="post" action="/ccc/admin/config" class="form">
      <label>Thông báo đầu trang
        <input name="motd" value="${esc(cfg.motd)}">
      </label>
      <label>Phiên bản
        <input name="version" value="${esc(cfg.version)}">
      </label>
      <label>Recoil config (loader tải về)
        <textarea name="recoil" rows="4">${esc(cfg.recoil)}</textarea>
      </label>
      <label>Liên hệ / Support
        <input name="support" value="${esc(cfg.support || '')}">
      </label>
      <label class="check"><input type="checkbox" name="enabled" ${cfg.enabled ? 'checked' : ''}> Bật panel</label>
      <button class="btn primary" type="submit">Lưu cấu hình</button>
    </form>
  </div>

  <div class="card" id="downloads">
    <div class="card-head"><h2>File tải xuống</h2></div>
    <form method="post" action="/ccc/admin/download/add" class="form">
      <div class="row">
        <input name="name" placeholder="Tên file" required>
        <input name="version" placeholder="1.0.0">
      </div>
      <div class="row">
        <input name="file" placeholder="ten-file.zip (trong public/downloads)">
        <input name="size" placeholder="1.6 MB">
      </div>
      <input name="note" placeholder="Mô tả ngắn">
      <button class="btn" type="submit">Thêm file</button>
    </form>
    <div class="mini-list">
      ${downloads.map((d) => `
      <div class="mini-item">
        <span>${esc(d.name)} <small>v${esc(d.version)}</small></span>
        <form method="post" action="/ccc/admin/download/${encodeURIComponent(d.id)}/delete"><button class="mini danger">Xoá</button></form>
      </div>`).join('')}
    </div>
  </div>
</div>

<div class="card" id="password">
  <div class="card-head"><h2>Đổi mật khẩu admin</h2></div>
  <form method="post" action="/ccc/admin/password" class="form">
    <div class="row">
      <input name="current" type="password" placeholder="Mật khẩu hiện tại" required>
      <input name="newpass" type="password" placeholder="Mật khẩu mới (≥ 8 ký tự)" required>
      <input name="confirm" type="password" placeholder="Nhập lại mật khẩu mới" required>
    </div>
    <button class="btn" type="submit">Cập nhật mật khẩu</button>
  </form>
  <p class="muted" style="margin:10px 0 0">Đổi xong sẽ bị đăng xuất và phải đăng nhập lại.</p>
</div>

<div class="card" id="logs">
  <div class="card-head"><h2>Nhật ký</h2></div>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Thời gian</th><th>Loại</th><th>Nội dung</th><th>IP</th></tr></thead>
      <tbody>
        ${logs.length ? logs.map((l) => `
        <tr><td class="mono">${esc(l.time.replace('T', ' ').slice(0, 19))}</td>
            <td><span class="tag">${esc(l.type)}</span></td>
            <td>${esc(l.message)}</td>
            <td class="mono">${esc(l.ip || '—')}</td></tr>`).join('')
          : `<tr><td colspan="4" class="muted">Chưa có nhật ký.</td></tr>`}
      </tbody>
    </table>
  </div>
</div>`;
}

function errorPage(code, message) {
  return `
<div class="auth-wrap">
  <div class="auth-card center">
    ${HERO}
    <h1>${code}</h1>
    <p class="muted">${esc(message)}</p>
    <a class="btn primary" href="/">Về trang chủ</a>
  </div>
</div>`;
}

module.exports = {
  esc, layout, landing, userLogin, userIndex, downloadPage,
  adminLogin, adminDashboard, errorPage,
  setAssets, daysLeft, userStatus, today
};
