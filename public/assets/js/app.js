'use strict';

(function () {
  /* mobile nav */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      document.body.classList.toggle('nav-open');
    });
    document.addEventListener('click', function (e) {
      if (window.innerWidth > 780) return;
      if (e.target.closest('.sidebar') || e.target.closest('.burger')) return;
      document.body.classList.remove('nav-open');
    });
  }

  /* copy buttons */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy], [data-copy-text]');
    if (!btn) return;
    var sel = btn.getAttribute('data-copy');
    var text;
    if (btn.hasAttribute('data-copy-text')) {
      text = btn.getAttribute('data-copy-text');
    } else {
      var el = document.querySelector(sel);
      if (!el) return;
      text = el.textContent.trim();
    }
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'Đã copy';
      setTimeout(function () { btn.textContent = old; }, 1200);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (err) {}
      document.body.removeChild(ta);
    }
  });

  /* auto-hide flash */
  document.querySelectorAll('.flash').forEach(function (el) {
    setTimeout(function () {
      el.style.transition = 'opacity .4s';
      el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 500);
    }, 4200);
  });

  /* active nav scroll for hash links */
  document.querySelectorAll('a.nav[href*="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      document.querySelectorAll('a.nav').forEach(function (x) { x.classList.remove('on'); });
      a.classList.add('on');
    });
  });

  /* confirm forms */
  document.querySelectorAll('form[data-confirm]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (!confirm(f.getAttribute('data-confirm'))) e.preventDefault();
    });
  });
})();
