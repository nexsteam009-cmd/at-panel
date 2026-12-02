"use strict";(()=>{var J=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(a){throw t=0,a}};var z=J((ke,W)=>{"use strict";var C="",K="/assets/js/app.js";function Y(e,t){C=e==null?"":String(e).replace(/\/$/,""),K=t===void 0?C+"/assets/js/app.js":t}function X(){return new Date().toISOString().slice(0,10)}function j(e){if(!e)return 0;let t=new Date(e+"T23:59:59Z").getTime()-Date.now();return Math.max(0,Math.ceil(t/864e5))}function A(e){return e.enabled?!e.expire||e.expire<X()?{code:"expired",label:"H\u1EBFt h\u1EA1n",cls:"warn"}:{code:"active",label:"Ho\u1EA1t \u0111\u1ED9ng",cls:"ok"}:{code:"disabled",label:"B\u1ECB kho\xE1",cls:"bad"}}function c(e){return String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function H(e){let t=A(e);return`<span class="badge ${t.cls}">${t.label}</span>`}function E(e){return!e||!e.msg?"":`<div class="flash ${e.type==="err"?"err":"ok"}">${c(e.msg)}</div>`}var k=`
<svg class="logo" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="42" height="42" rx="12" fill="#121821" stroke="#2a3648"/>
  <path d="M13 32L21 15H27L35 32H29.5L28 28H19.9L18.4 32H13Z" fill="#35d07f"/>
  <path d="M21.6 23.5H26.4L24 18.2L21.6 23.5Z" fill="#0e1116"/>
</svg>`;function Z({title:e,body:t,role:a,active:i,cfg:n,user:s}){let o=new Date().getFullYear();return`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c(e)} \xB7 AT Panel</title>
<link rel="stylesheet" href="${C}/assets/css/app.css">
<link rel="icon" href="${C}/assets/img/logo.svg" type="image/svg+xml">
</head>
<body class="${a==="admin"?"admin":""}">
${a?ee({body:t,role:a,active:i,cfg:n,user:s}):t}
<footer class="foot">
  <span>\xA9 ${o} AT Panel \u2014 b\u1EA3n quy\u1EC1n thu\u1ED9c v\u1EC1 ch\u1EE7 panel.</span>
  <span class="muted">v${c(n?n.version:"1.0.0")}</span>
</footer>
<script src="${K}"><\/script>
</body>
</html>`}function ee({body:e,role:t,active:a,cfg:i,user:n}){let s=t==="admin",d=(s?[["/ccc/admin/dashboard","T\u1ED5ng quan","dashboard"],["/ccc/admin#keys","Qu\u1EA3n l\xFD key","keys"],["/ccc/admin#config","C\u1EA5u h\xECnh","config"],["/ccc/admin#downloads","T\u1EA3i xu\u1ED1ng","downloads"],["/ccc/admin#logs","Nh\u1EADt k\xFD","logs"]]:[["/ccc/user/index.php","T\u1ED5ng quan","dashboard"],["/ccc/user/download.php","T\u1EA3i xu\u1ED1ng","downloads"]]).map(([f,y,U])=>`<a class="nav ${a===U?"on":""}" href="${f}">${c(y)}</a>`).join("");return`
<div class="layout">
  <aside class="sidebar">
    <a class="brand" href="${s?"/ccc/admin/dashboard":"/ccc/user/index.php"}">
      ${k}<span>AT <b>Panel</b></span>
    </a>
    <div class="who">
      <div class="avatar">${c((n&&(n.email||n.username)||"?").slice(0,1).toUpperCase())}</div>
      <div class="who-txt">
        <strong>${c(s?n&&n.username:n&&n.email)}</strong>
        <small>${s?"Qu\u1EA3n tr\u1ECB vi\xEAn":"Th\xE0nh vi\xEAn"}</small>
      </div>
    </div>
    <nav>${d}</nav>
    <div class="side-foot">
      <a class="nav" href="${s?"/ccc/admin/logout":"/ccc/user/logout"}">\u0110\u0103ng xu\u1EA5t</a>
    </div>
  </aside>
  <main class="main">
    <header class="topbar">
      <button class="burger" aria-label="menu">\u2630</button>
      <div class="top-title">${c(i?i.motd:"AT Panel")}</div>
      <div class="top-right">
        <span class="pill">${s?"ADMIN":"USER"}</span>
      </div>
    </header>
    <div class="content">${e}</div>
  </main>
</div>`}function te(e,t){return`
<section class="hero">
  <div class="hero-bg"></div>
  <div class="hero-inner">
    <div class="hero-brand">${k}<span>AT <b>Panel</b></span></div>
    <h1>H\u1EC7 th\u1ED1ng b\u1EA3n quy\u1EC1n<br><span class="grad">AT Loader</span></h1>
    <p class="lead">${c(e.motd)}</p>
    <div class="hero-cta">
      <a class="btn primary" href="/ccc/user/login.php">\u0110\u0103ng nh\u1EADp</a>
      <a class="btn ghost" href="/ccc/user/login.php">K\xEDch ho\u1EA1t key</a>
    </div>
    <div class="hero-stats">
      <div><b>${t.total}</b><span>Key \u0111\xE3 ph\xE1t</span></div>
      <div><b>${t.active}</b><span>\u0110ang ho\u1EA1t \u0111\u1ED9ng</span></div>
      <div><b>24/7</b><span>H\u1ED7 tr\u1EE3</span></div>
    </div>
  </div>
</section>
<section class="features">
  <div class="feature"><div class="fi">\u26A1</div><h3>K\xEDch ho\u1EA1t t\u1EE9c th\xEC</h3><p>Nh\u1EADp key l\xE0 d\xF9ng, kh\xF4ng ch\u1EDD duy\u1EC7t.</p></div>
  <div class="feature"><div class="fi">\u{1F6E1}\uFE0F</div><h3>Kho\xE1 theo HWID</h3><p>M\u1ED7i key g\u1EAFn v\u1EDBi m\u1ED9t m\xE1y, ch\u1ED1ng chia s\u1EBB.</p></div>
  <div class="feature"><div class="fi">\u{1F504}</div><h3>C\u1EADp nh\u1EADt li\xEAn t\u1EE5c</h3><p>Config recoil v\xE0 loader lu\xF4n m\u1EDBi nh\u1EA5t.</p></div>
  <div class="feature"><div class="fi">\u{1F4AC}</div><h3>H\u1ED7 tr\u1EE3 nhanh</h3><p>Li\xEAn h\u1EC7 admin khi key g\u1EB7p s\u1EF1 c\u1ED1.</p></div>
</section>
<section class="cta-band">
  <div>
    <h2>Ch\u01B0a c\xF3 key?</h2>
    <p>Li\xEAn h\u1EC7 admin \u0111\u1EC3 mua key v\xE0 nh\u1EADn h\u01B0\u1EDBng d\u1EABn c\xE0i \u0111\u1EB7t.</p>
  </div>
  <a class="btn primary" href="${c(e.support||"#")}" target="_blank" rel="noreferrer">Li\xEAn h\u1EC7 admin</a>
</section>`}function ne({error:e,next:t,cfg:a}){return`
<div class="auth-wrap">
  <div class="auth-card">
    <a class="brand center" href="/">${k}<span>AT <b>Panel</b></span></a>
    <h1>\u0110\u0103ng nh\u1EADp th\xE0nh vi\xEAn</h1>
    <p class="muted">Nh\u1EADp email v\xE0 key \u0111\xE3 \u0111\u01B0\u1EE3c c\u1EA5p.</p>
    ${e?`<div class="flash err">${c(e)}</div>`:""}
    <form method="post" action="/ccc/user/login.php" class="form">
      <input type="hidden" name="next" value="${c(t||"")}">
      <label>Email (Mail)
        <input name="email" type="email" placeholder="ban@email.com" required autofocus>
      </label>
      <label>Key (CODE)
        <input name="key" type="text" placeholder="ATXXXXXXXXXXXX" required spellcheck="false">
      </label>
      <button class="btn primary wide" type="submit">\u0110\u0103ng nh\u1EADp</button>
    </form>
    <div class="auth-foot">
      <a href="/">\u2190 V\u1EC1 trang ch\u1EE7</a>
      <a href="${c(a.support||"#")}" target="_blank" rel="noreferrer">Qu\xEAn key?</a>
    </div>
  </div>
</div>`}function ae({user:e,cfg:t,downloads:a,q:i}){let n=j(e.expire),s=Math.max(0,Math.min(100,Math.round(n/365*100))),o=A(e);return`
${E(i)}
<div class="page-head">
  <div>
    <h1>Xin ch\xE0o, ${c(e.email)}</h1>
    <p class="muted">Qu\u1EA3n l\xFD key, HWID v\xE0 t\u1EA3i loader.</p>
  </div>
  ${H(e)}
</div>

<div class="cards">
  <div class="card stat">
    <span class="stat-label">Key b\u1EA3n quy\u1EC1n</span>
    <div class="stat-value keyline">
      <code id="mykey">${c(e.key)}</code>
      <button class="mini" data-copy="#mykey">Copy</button>
    </div>
  </div>
  <div class="card stat">
    <span class="stat-label">H\u1EA1n d\xF9ng</span>
    <div class="stat-value">${c(e.expire||"\u2014")}</div>
    <div class="bar"><i style="width:${s}%"></i></div>
    <small class="muted">C\xF2n ${n} ng\xE0y</small>
  </div>
  <div class="card stat">
    <span class="stat-label">Tr\u1EA1ng th\xE1i</span>
    <div class="stat-value">${A(e).label}</div>
    <small class="muted">${e.enabled?"Key \u0111ang \u0111\u01B0\u1EE3c b\u1EADt":"Key b\u1ECB kho\xE1"}</small>
  </div>
  <div class="card stat">
    <span class="stat-label">HWID</span>
    <div class="stat-value mono">${e.hwid?c(e.hwid):"Ch\u01B0a g\u1EAFn"}</div>
    <small class="muted">G\u1EAFn m\xE1y \u0111\u1EC3 ch\u1ED1ng chia s\u1EBB key</small>
  </div>
</div>

<div class="grid-2">
  <div class="card">
    <div class="card-head"><h2>Thi\u1EBFt b\u1ECB</h2></div>
    <p class="muted">D\xE1n m\xE3 m\xE1y (HWID) \u0111\u1EC3 kho\xE1 key v\xE0o thi\u1EBFt b\u1ECB n\xE0y. M\u1ED7i l\u1EA7n \u0111\u1ED5i c\u1EA7n admin duy\u1EC7t.</p>
    <form method="post" action="/ccc/user/hwid" class="form row">
      <input name="hwid" placeholder="VD: 9F2A-11BC-77DE" value="${c(e.hwid||"")}" required>
      <button class="btn" type="submit">L\u01B0u HWID</button>
    </form>
  </div>
  <div class="card">
    <div class="card-head"><h2>C\u1EA5u h\xECnh recoil</h2></div>
    <pre class="codebox">${c(t.recoil)}</pre>
    <small class="muted">Gi\xE1 tr\u1ECB do admin c\u1EA5u h\xECnh, loader t\u1EF1 t\u1EA3i v\u1EC1.</small>
  </div>
</div>

<div class="card">
  <div class="card-head">
    <h2>T\u1EA3i xu\u1ED1ng</h2>
    <a class="btn ghost sm" href="/ccc/user/download.php">T\u1EA5t c\u1EA3 file</a>
  </div>
  <div class="dl-list">
    ${a.map(d=>`
      <div class="dl-item">
        <div class="dl-ico">\u25BC</div>
        <div class="dl-txt">
          <strong>${c(d.name)}</strong>
          <small>v${c(d.version)} \xB7 ${c(d.size)}</small>
        </div>
        <a class="btn sm" href="/ccc/user/download/${encodeURIComponent(d.id)}">T\u1EA3i</a>
      </div>`).join("")}
  </div>
</div>`}function ie({user:e,cfg:t,downloads:a,q:i}){return`
${E(i)}
<div class="page-head">
  <div><h1>T\u1EA3i xu\u1ED1ng</h1><p class="muted">File v\xE0 h\u01B0\u1EDBng d\u1EABn c\xE0i \u0111\u1EB7t.</p></div>
  ${H(e)}
</div>
<div class="card">
  <div class="dl-list">
    ${a.map(n=>`
      <div class="dl-item">
        <div class="dl-ico">\u25BC</div>
        <div class="dl-txt">
          <strong>${c(n.name)}</strong>
          <small>v${c(n.version)} \xB7 ${c(n.size)} \u2014 ${c(n.note)}</small>
        </div>
        <a class="btn sm" href="/ccc/user/download/${encodeURIComponent(n.id)}">T\u1EA3i file</a>
      </div>`).join("")}
  </div>
</div>
<div class="card">
  <div class="card-head"><h2>H\u01B0\u1EDBng d\u1EABn c\xE0i \u0111\u1EB7t</h2></div>
  <ol class="steps">
    <li>T\u1EA3i <b>AT Loader</b> v\xE0 gi\u1EA3i n\xE9n v\xE0o m\u1ED9t th\u01B0 m\u1EE5c ri\xEAng.</li>
    <li>Chu\u1ED9t ph\u1EA3i \u2192 <b>Run as administrator</b>.</li>
    <li>Nh\u1EADp <b>Email</b> v\xE0 <b>Key</b> \u0111\xE3 \u0111\u01B0\u1EE3c c\u1EA5p.</li>
    <li>N\u1EBFu loader y\xEAu c\u1EA7u driver, t\u1EA3i <b>AT Driver</b> v\xE0 c\xE0i theo h\u01B0\u1EDBng d\u1EABn.</li>
    <li>T\u1EAFt di\u1EC7t virus tr\u01B0\u1EDBc khi ch\u1EA1y (file c\xF3 th\u1EC3 b\u1ECB b\xE1o nh\u1EA7m).</li>
  </ol>
  <p class="muted">G\u1EB7p l\u1ED7i? Li\xEAn h\u1EC7 <a href="${c(t.support||"#")}" target="_blank" rel="noreferrer">admin</a>.</p>
</div>`}function se({error:e,msg:t,cfg:a}){return`
<div class="auth-wrap">
  <div class="auth-card">
    <a class="brand center" href="/">${k}<span>AT <b>Admin</b></span></a>
    <h1>\u0110\u0103ng nh\u1EADp qu\u1EA3n tr\u1ECB</h1>
    <p class="muted">Ch\u1EC9 d\xE0nh cho qu\u1EA3n tr\u1ECB vi\xEAn.</p>
    ${t?`<div class="flash ok">${c(t)}</div>`:""}
    ${e?`<div class="flash err">${c(e)}</div>`:""}
    <form method="post" action="/ccc/admin" class="form">
      <label>T\xEAn \u0111\u0103ng nh\u1EADp
        <input name="username" placeholder="admin" required autofocus>
      </label>
      <label>M\u1EADt kh\u1EA9u
        <input name="password" type="password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" required>
      </label>
      <button class="btn primary wide" type="submit">\u0110\u0103ng nh\u1EADp</button>
    </form>
    <div class="auth-foot"><a href="/">\u2190 V\u1EC1 trang ch\u1EE7</a></div>
  </div>
</div>`}function ce({admin:e,st:t,users:a,cfg:i,downloads:n,logs:s,q:o}){return`
${E(o)}
<div class="page-head">
  <div><h1>T\u1ED5ng quan</h1><p class="muted">Qu\u1EA3n l\xFD key, c\u1EA5u h\xECnh v\xE0 file t\u1EA3i xu\u1ED1ng.</p></div>
  <span class="pill">ADMIN</span>
</div>

<div class="cards">
  <div class="card stat"><span class="stat-label">T\u1ED5ng key</span><div class="stat-value">${t.total}</div></div>
  <div class="card stat"><span class="stat-label">Ho\u1EA1t \u0111\u1ED9ng</span><div class="stat-value ok">${t.active}</div></div>
  <div class="card stat"><span class="stat-label">H\u1EBFt h\u1EA1n</span><div class="stat-value warn">${t.expired}</div></div>
  <div class="card stat"><span class="stat-label">B\u1ECB kho\xE1</span><div class="stat-value bad">${t.disabled}</div></div>
</div>

<div class="card" id="keys">
  <div class="card-head"><h2>Qu\u1EA3n l\xFD key</h2></div>
  <form method="post" action="/ccc/admin/key/create" class="form inline">
    <input name="email" type="email" placeholder="email kh\xE1ch" required>
    <input name="days" type="number" value="30" min="1" placeholder="s\u1ED1 ng\xE0y">
    <input name="note" placeholder="ghi ch\xFA (tu\u1EF3 ch\u1ECDn)">
    <button class="btn primary" type="submit">T\u1EA1o key</button>
  </form>
  <div class="table-wrap">
    <table>
      <thead><tr>
        <th>Email</th><th>Key</th><th>H\u1EA1n</th><th>HWID</th><th>Tr\u1EA1ng th\xE1i</th><th></th>
      </tr></thead>
      <tbody>
        ${a.length?a.map(d=>`
        <tr>
          <td>${c(d.email)}</td>
          <td>
            <span class="keyline">
              <code>${c(d.key)}</code>
              <button type="button" class="mini" data-copy-text="${c(d.key)}">Copy</button>
            </span>
          </td>
          <td>${c(d.expire)}</td>
          <td class="mono">${d.hwid?c(d.hwid):"\u2014"}</td>
          <td>${H(d)}</td>
          <td class="row-actions">
            <form method="post" action="/ccc/admin/key/${d.id}/extend"><button class="mini" title="+30 ng\xE0y">+30</button></form>
            <form method="post" action="/ccc/admin/key/${d.id}/delete" data-confirm="Xo\xE1 key c\u1EE7a ${c(d.email)}?"><button class="mini danger">Xo\xE1</button></form>
          </td>
        </tr>`).join(""):'<tr><td colspan="6" class="muted">Ch\u01B0a c\xF3 key n\xE0o.</td></tr>'}
      </tbody>
    </table>
  </div>
</div>

<div class="grid-2">
  <div class="card" id="config">
    <div class="card-head"><h2>C\u1EA5u h\xECnh panel</h2></div>
    <form method="post" action="/ccc/admin/config" class="form">
      <label>Th\xF4ng b\xE1o \u0111\u1EA7u trang
        <input name="motd" value="${c(i.motd)}">
      </label>
      <label>Phi\xEAn b\u1EA3n
        <input name="version" value="${c(i.version)}">
      </label>
      <label>Recoil config (loader t\u1EA3i v\u1EC1)
        <textarea name="recoil" rows="4">${c(i.recoil)}</textarea>
      </label>
      <label>Li\xEAn h\u1EC7 / Support
        <input name="support" value="${c(i.support||"")}">
      </label>
      <label class="check"><input type="checkbox" name="enabled" ${i.enabled?"checked":""}> B\u1EADt panel</label>
      <button class="btn primary" type="submit">L\u01B0u c\u1EA5u h\xECnh</button>
    </form>
  </div>

  <div class="card" id="downloads">
    <div class="card-head"><h2>File t\u1EA3i xu\u1ED1ng</h2></div>
    <form method="post" action="/ccc/admin/download/add" class="form">
      <div class="row">
        <input name="name" placeholder="T\xEAn file" required>
        <input name="version" placeholder="1.0.0">
      </div>
      <div class="row">
        <input name="file" placeholder="ten-file.zip (trong public/downloads)">
        <input name="size" placeholder="1.6 MB">
      </div>
      <input name="note" placeholder="M\xF4 t\u1EA3 ng\u1EAFn">
      <button class="btn" type="submit">Th\xEAm file</button>
    </form>
    <div class="mini-list">
      ${n.map(d=>`
      <div class="mini-item">
        <span>${c(d.name)} <small>v${c(d.version)}</small></span>
        <form method="post" action="/ccc/admin/download/${encodeURIComponent(d.id)}/delete"><button class="mini danger">Xo\xE1</button></form>
      </div>`).join("")}
    </div>
  </div>
</div>

<div class="card" id="password">
  <div class="card-head"><h2>\u0110\u1ED5i m\u1EADt kh\u1EA9u admin</h2></div>
  <form method="post" action="/ccc/admin/password" class="form">
    <div class="row">
      <input name="current" type="password" placeholder="M\u1EADt kh\u1EA9u hi\u1EC7n t\u1EA1i" required>
      <input name="newpass" type="password" placeholder="M\u1EADt kh\u1EA9u m\u1EDBi (\u2265 8 k\xFD t\u1EF1)" required>
      <input name="confirm" type="password" placeholder="Nh\u1EADp l\u1EA1i m\u1EADt kh\u1EA9u m\u1EDBi" required>
    </div>
    <button class="btn" type="submit">C\u1EADp nh\u1EADt m\u1EADt kh\u1EA9u</button>
  </form>
  <p class="muted" style="margin:10px 0 0">\u0110\u1ED5i xong s\u1EBD b\u1ECB \u0111\u0103ng xu\u1EA5t v\xE0 ph\u1EA3i \u0111\u0103ng nh\u1EADp l\u1EA1i.</p>
</div>

<div class="card" id="logs">
  <div class="card-head"><h2>Nh\u1EADt k\xFD</h2></div>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Th\u1EDDi gian</th><th>Lo\u1EA1i</th><th>N\u1ED9i dung</th><th>IP</th></tr></thead>
      <tbody>
        ${s.length?s.map(d=>`
        <tr><td class="mono">${c(d.time.replace("T"," ").slice(0,19))}</td>
            <td><span class="tag">${c(d.type)}</span></td>
            <td>${c(d.message)}</td>
            <td class="mono">${c(d.ip||"\u2014")}</td></tr>`).join(""):'<tr><td colspan="4" class="muted">Ch\u01B0a c\xF3 nh\u1EADt k\xFD.</td></tr>'}
      </tbody>
    </table>
  </div>
</div>`}function re(e,t){return`
<div class="auth-wrap">
  <div class="auth-card center">
    ${k}
    <h1>${e}</h1>
    <p class="muted">${c(t)}</p>
    <a class="btn primary" href="/">V\u1EC1 trang ch\u1EE7</a>
  </div>
</div>`}W.exports={esc:c,layout:Z,landing:te,userLogin:ne,userIndex:ae,downloadPage:ie,adminLogin:se,adminDashboard:ce,errorPage:re,setAssets:Y,daysLeft:j,userStatus:A,today:X}});var p=z(),_="atpanel.db.v1",N="atpanel.session.v1",oe=document.currentScript||document.querySelector('script[src$="app.js"]'),q=(()=>{try{return new URL(oe.src,location.href).pathname.replace(/\/assets\/js\/app\.js$/,"")}catch{return""}})();p.setAssets(".","");var l=le(),r=ue(),x=null,g="",$="";function I(){return new Date().toISOString()}function L(){return new Date().toISOString().slice(0,10)}function P(e,t){let a=e?new Date(e+"T00:00:00Z"):new Date;return a.setUTCDate(a.getUTCDate()+Number(t||0)),a.toISOString().slice(0,10)}function R(){return window.crypto&&crypto.randomUUID?crypto.randomUUID():"id-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)}function de(){let e=new Uint8Array(15);if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(e);else for(let t=0;t<15;t++)e[t]=Math.floor(Math.random()*256);return"AT"+Array.from(e).map(t=>t.toString(16).padStart(2,"0")).join("").toUpperCase()}function D(){return{admin:{username:"admin",pass:"admin123"},users:[{id:R(),email:"demo@at.local",key:"ATBNB4DC292102D9C4260752724150AB",expire:P(L(),3650),hwid:"",enabled:!0,note:"t\xE0i kho\u1EA3n demo",created:I(),lastLogin:null}],config:{version:"1.0.0",enabled:!0,recoil:"5----7----37----38",motd:"Ch\xE0o m\u1EEBng t\u1EDBi AT Panel. Nh\u1EADp key \u0111\u1EC3 k\xEDch ho\u1EA1t.",support:"https://t.me/atpanel"},downloads:[{id:"loader",name:"AT Loader",file:"AT-Loader-v1.0.0.zip",version:"1.0.0",size:"1.6 MB",note:"Loader ch\xEDnh. Gi\u1EA3i n\xE9n, ch\u1EA1y v\u1EDBi quy\u1EC1n Admin."},{id:"driver",name:"AT Driver",file:"AT-Driver-v1.0.0.zip",version:"1.0.0",size:"48 KB",note:"Driver kernel. Ch\u1EC9 c\xE0i khi loader y\xEAu c\u1EA7u."}],logs:[]}}function le(){try{let e=localStorage.getItem(_);if(!e)return D();let t=JSON.parse(e);for(let a of Object.keys(D()))t[a]===void 0&&(t[a]=D()[a]);return Array.isArray(t.users)||(t.users=[]),Array.isArray(t.logs)||(t.logs=[]),t}catch{return D()}}function v(){try{localStorage.setItem(_,JSON.stringify(l))}catch{}}function ue(){try{return JSON.parse(sessionStorage.getItem(N)||"null")}catch{return null}}function b(){try{r?sessionStorage.setItem(N,JSON.stringify(r)):sessionStorage.removeItem(N)}catch{}}function m(e,t){l.logs.unshift({time:I(),type:e,message:String(t).slice(0,500),ip:"static"}),l.logs.length>500&&(l.logs.length=500),v()}function F(e){let t=String(e||"").trim().toLowerCase();return l.users.find(a=>String(a.email).toLowerCase()===t)||null}function B(e){let t=String(e||"").trim().toUpperCase();return l.users.find(a=>String(a.key).toUpperCase()===t)||null}function Q(){return{total:l.users.length,active:l.users.filter(e=>p.userStatus(e).code==="active").length,expired:l.users.filter(e=>p.userStatus(e).code==="expired").length,disabled:l.users.filter(e=>p.userStatus(e).code==="disabled").length}}function he(){return l.users.slice().sort((e,t)=>e.created<t.created?1:-1)}function me(e){let t={};if(!e)return t;for(let a of e.split("&")){if(!a)continue;let i=a.indexOf("="),n=decodeURIComponent(i<0?a:a.slice(0,i));t[n]=i<0?"":decodeURIComponent(a.slice(i+1))}return t}function pe(){let e=location.hash&&location.hash.length>1?location.hash.slice(1):"";if(!e){let o=location.pathname;q&&o.indexOf(q)===0&&(o=o.slice(q.length)),e=o||"/"}e.startsWith("/")||(e="/"+e);let t=e.indexOf("?"),a=t>=0?e.slice(0,t):e,i=me(t>=0?e.slice(t+1):""),n="",s=a.indexOf("#");return s>=0&&(n=a.slice(s+1),a=a.slice(0,s)),{path:a.replace(/\/+$/,"")||"/",q:i,hash:n}}function u(e,t,a){t&&(x={msg:t,type:a||"ok"});let i=String(e).split("#"),n=i[0]||"/";i[1]&&($=i[1]),location.hash==="#"+n?O():location.hash=n}function w(){let e=x;return x=null,e||{}}function O(){let{path:e,q:t,hash:a}=pe();a&&($=a);let i="AT Panel",n="",s=null,o="",d=null,f=l.config,y=()=>{let h=r&&r.role==="user"?B(r.key):null;return h||(r=null,b(),u("/ccc/user/login.php"),null)},U=()=>!r||r.role!=="admin"?(u("/ccc/admin"),null):r;if(e==="/")i="Trang ch\u1EE7",n=p.landing(f,Q());else if(e==="/ccc/user/login.php"){if(i="\u0110\u0103ng nh\u1EADp",r&&r.role==="user"?B(r.key):null){u("/ccc/user/index.php");return}let S=w();n=p.userLogin({error:g||(S.type==="err"?S.msg:""),next:t.next,cfg:f}),g=""}else if(e==="/ccc/user/index.php"){let h=y();if(!h)return;r=r||{},d=h,s="user",o="dashboard",i="T\u1ED5ng quan",n=p.userIndex({user:h,cfg:f,downloads:l.downloads,q:w()})}else if(e==="/ccc/user/download.php"){let h=y();if(!h)return;d=h,s="user",o="downloads",i="T\u1EA3i xu\u1ED1ng",n=p.downloadPage({user:h,cfg:f,downloads:l.downloads,q:w()})}else if(/^\/ccc\/user\/download\/[^/]+$/.test(e)){if(!y())return;let S=decodeURIComponent(e.split("/").pop()),T=l.downloads.find(G=>G.id===S);if(!T){u("/ccc/user/download.php","File kh\xF4ng t\u1ED3n t\u1EA1i.","err");return}m("download",`T\u1EA3i ${T.name}`),ge(T),u("/ccc/user/download.php",`\u0110\xE3 t\u1EA3i ${T.name} (b\u1EA3n demo).`);return}else if(e==="/ccc/user/logout"){r=null,b(),x={msg:"\u0110\xE3 \u0111\u0103ng xu\u1EA5t.",type:"ok"},u("/");return}else if(e==="/ccc/admin"||e==="/ccc/admin/index.php"){if(i="Qu\u1EA3n tr\u1ECB",r&&r.role==="admin"){u("/ccc/admin/dashboard");return}let h=w();n=p.adminLogin({error:g||(h.type==="err"?h.msg:""),msg:h.type!=="err"?h.msg:"",cfg:f}),g=""}else if(e==="/ccc/admin/dashboard"){let h=U();if(!h)return;d=h,i="Qu\u1EA3n tr\u1ECB",s="admin",o="dashboard",n=p.adminDashboard({admin:h,st:Q(),users:he(),cfg:f,downloads:l.downloads,logs:l.logs.slice(0,100),q:w()})}else if(e==="/ccc/admin/logout"){r=null,b(),x={msg:"\u0110\xE3 \u0111\u0103ng xu\u1EA5t.",type:"ok"},u("/ccc/admin");return}else i="Kh\xF4ng t\xECm th\u1EA5y",n=p.errorPage(404,"Trang b\u1EA1n t\xECm kh\xF4ng t\u1ED3n t\u1EA1i.");let V=p.layout({title:i,body:n,role:s,active:o,cfg:f,user:d});ve(V)}function ve(e){let t=new DOMParser().parseFromString(e,"text/html");if(document.title=t.title,document.body.className=t.body.className,document.body.innerHTML=t.body.innerHTML,$){let a=$;$="",setTimeout(()=>{let i=document.getElementById(a);i&&i.scrollIntoView({behavior:"smooth",block:"start"})},30)}else window.scrollTo(0,0)}function M(e,t){let a=t.match(e);return a||null}function fe(e,t){let a=e.replace(/\/+$/,"")||"/";if(a==="/ccc/user/login.php"){let n=String(t.email||"").trim(),s=String(t.key||"").trim().toUpperCase(),o=F(n);if(!o||String(o.key).toUpperCase()!==s){g="Email ho\u1EB7c key kh\xF4ng \u0111\xFAng.",m("login.fail",`Sai email/key: ${n}`),u("/ccc/user/login.php");return}if(!o.enabled){g="Key \u0111\xE3 b\u1ECB kho\xE1. Li\xEAn h\u1EC7 admin.",u("/ccc/user/login.php");return}o.lastLogin=I(),v(),r={role:"user",key:o.key,email:o.email},b(),m("login.ok",`\u0110\u0103ng nh\u1EADp: ${n}`),u("/ccc/user/index.php",`Xin ch\xE0o ${o.email}`);return}if(a==="/ccc/user/hwid"){if(!r||r.role!=="user")return;let n=B(r.key);if(!n)return;n.hwid=String(t.hwid||"").trim().slice(0,128),v(),m("hwid.update",`${n.email} g\u1EAFn HWID`),u("/ccc/user/index.php","\u0110\xE3 c\u1EADp nh\u1EADt HWID.");return}if(a==="/ccc/admin"||a==="/ccc/admin/index.php"){let n=String(t.username||"").trim(),s=String(t.password||"");if(n!==l.admin.username||s!==l.admin.pass){g="T\xE0i kho\u1EA3n ho\u1EB7c m\u1EADt kh\u1EA9u kh\xF4ng \u0111\xFAng.",m("admin.fail",`\u0110\u0103ng nh\u1EADp admin sai: ${n}`),u("/ccc/admin");return}r={role:"admin",username:n},b(),m("admin.ok",`Admin \u0111\u0103ng nh\u1EADp: ${n}`),u("/ccc/admin/dashboard");return}if(a==="/ccc/admin/key/create"){if(!r||r.role!=="admin")return;let n=String(t.email||"").trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n)){u("/ccc/admin/dashboard","Email kh\xF4ng h\u1EE3p l\u1EC7.","err");return}if(F(n)){u("/ccc/admin/dashboard","Email \u0111\xE3 t\u1ED3n t\u1EA1i.","err");return}let s=de(),o={id:R(),email:n,key:s,expire:P(L(),parseInt(t.days,10)||30),hwid:"",enabled:!0,note:String(t.note||"").slice(0,200),created:I(),lastLogin:null};l.users.push(o),v(),m("key.create",`T\u1EA1o key cho ${n}`),u("/ccc/admin/dashboard",`\u0110\xE3 t\u1EA1o key cho ${n}: ${s}`);return}let i=M(/^\/ccc\/admin\/key\/([^/]+)\/extend$/,a);if(i){if(!r||r.role!=="admin")return;let n=l.users.find(o=>o.id===i[1]);if(!n){u("/ccc/admin/dashboard","Kh\xF4ng t\xECm th\u1EA5y user.","err");return}let s=n.expire&&n.expire>=L()?n.expire:L();n.expire=P(s,30),v(),m("key.extend",`Gia h\u1EA1n ${n.email} +30 ng\xE0y`),u("/ccc/admin/dashboard","\u0110\xE3 gia h\u1EA1n +30 ng\xE0y.");return}if(i=M(/^\/ccc\/admin\/key\/([^/]+)\/delete$/,a),i){if(!r||r.role!=="admin")return;let n=l.users.findIndex(o=>o.id===i[1]);if(n<0){u("/ccc/admin/dashboard","Kh\xF4ng t\xECm th\u1EA5y user.","err");return}let[s]=l.users.splice(n,1);v(),m("key.delete",`Xo\xE1 ${s.email}`),u("/ccc/admin/dashboard","\u0110\xE3 xo\xE1 key.");return}if(a==="/ccc/admin/config"){if(!r||r.role!=="admin")return;for(let n of["motd","version","recoil","support"])t[n]!==void 0&&(l.config[n]=String(t[n]).slice(0,2e3));l.config.enabled=t.enabled==="on",v(),m("config.update","C\u1EADp nh\u1EADt c\u1EA5u h\xECnh panel"),u("/ccc/admin/dashboard","\u0110\xE3 l\u01B0u c\u1EA5u h\xECnh.");return}if(a==="/ccc/admin/download/add"){if(!r||r.role!=="admin")return;l.downloads.push({id:R(),name:String(t.name||"File").slice(0,80),file:String(t.file||"").slice(0,200),version:String(t.version||"1.0.0").slice(0,30),size:String(t.size||"").slice(0,30),note:String(t.note||"").slice(0,300)}),v(),m("download.add",`Th\xEAm file ${t.name}`),u("/ccc/admin/dashboard","\u0110\xE3 th\xEAm file.");return}if(i=M(/^\/ccc\/admin\/download\/([^/]+)\/delete$/,a),i){if(!r||r.role!=="admin")return;let n=l.downloads.findIndex(s=>s.id===decodeURIComponent(i[1]));n>=0&&l.downloads.splice(n,1),v(),m("download.delete",`Xo\xE1 file ${i[1]}`),u("/ccc/admin/dashboard","\u0110\xE3 xo\xE1 file.");return}if(a==="/ccc/admin/password"){if(!r||r.role!=="admin")return;let n=String(t.current||""),s=String(t.newpass||""),o=String(t.confirm||"");if(n!==l.admin.pass){u("/ccc/admin/dashboard","M\u1EADt kh\u1EA9u hi\u1EC7n t\u1EA1i kh\xF4ng \u0111\xFAng.","err");return}if(s.length<8){u("/ccc/admin/dashboard","M\u1EADt kh\u1EA9u m\u1EDBi ph\u1EA3i c\xF3 \xEDt nh\u1EA5t 8 k\xFD t\u1EF1.","err");return}if(s!==o){u("/ccc/admin/dashboard","Nh\u1EADp l\u1EA1i m\u1EADt kh\u1EA9u kh\xF4ng kh\u1EDBp.","err");return}l.admin.pass=s,v(),m("admin.password","\u0110\u1ED5i m\u1EADt kh\u1EA9u admin"),r=null,b(),u("/ccc/admin","\u0110\xE3 \u0111\u1ED5i m\u1EADt kh\u1EA9u, \u0111\u0103ng nh\u1EADp l\u1EA1i.");return}}function ge(e){let t=["AT Panel \u2014 file demo (static GitHub Pages)","","File: "+e.name,"T\xEAn:  "+e.file,"Phi\xEAn b\u1EA3n: "+e.version,"","\u0110\xE2y l\xE0 b\u1EA3n demo t\u0129nh. B\u1EA3n th\u1EADt ch\u1EA1y server Node v\xE0 tr\u1EA3 file t\u1EEB public/downloads."].join(`
`),a=new Blob([t],{type:"text/plain"}),i=document.createElement("a");i.href=URL.createObjectURL(a),i.download=(e.file||"at-file.txt").replace(/[\\/:*?"<>|]/g,"_"),document.body.appendChild(i),i.click(),setTimeout(()=>{URL.revokeObjectURL(i.href),i.remove()},1e3)}document.addEventListener("click",e=>{let t=e.target.closest("[data-copy], [data-copy-text]");if(t){let s=t.getAttribute("data-copy-text");if(s==null){let o=document.querySelector(t.getAttribute("data-copy"));if(!o)return;s=o.textContent.trim()}be(t,s);return}if(e.target.closest(".burger")){document.body.classList.toggle("nav-open");return}let i=e.target.closest("a[href]");if(!i)return;let n=i.getAttribute("href");!n||n.startsWith("http")||n.startsWith("//")||n.startsWith("mailto:")||n.startsWith("/")&&(e.preventDefault(),document.body.classList.remove("nav-open"),u(n))});document.addEventListener("submit",e=>{let t=e.target.closest("form");if(!t)return;let a=t.getAttribute("action")||"";if(!a.startsWith("/")||(e.preventDefault(),t.hasAttribute("data-confirm")&&!confirm(t.getAttribute("data-confirm"))))return;let i={};new FormData(t).forEach((n,s)=>{i[s]=n}),fe(a,i)});function be(e,t){let a=()=>{let n=e.textContent;e.textContent="\u0110\xE3 copy",setTimeout(()=>{e.textContent=n},1200)};navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t).then(a).catch(i):i();function i(){let n=document.createElement("textarea");n.value=t,n.style.position="fixed",n.style.opacity="0",document.body.appendChild(n),n.select();try{document.execCommand("copy"),a()}catch{}n.remove()}}window.addEventListener("hashchange",O);O();})();
