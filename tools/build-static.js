'use strict';

/*
 * Build static GitHub Pages app vao docs/.
 *   npm run build:pages
 *
 * - Bundle static/app.js (dung chung src/views.js) -> docs/assets/js/app.js
 * - Copy CSS/logo
 * - Sinh index.html + 404.html (hash router, khong can server)
 */

const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs');
const ASSETS = path.join(OUT, 'assets');

function rm(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}
function cp(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

rm(OUT);
fs.mkdirSync(ASSETS, { recursive: true });

esbuild.buildSync({
  entryPoints: [path.join(ROOT, 'static', 'app.js')],
  bundle: true,
  outfile: path.join(ASSETS, 'js', 'app.js'),
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  legalComments: 'none'
});

cp(path.join(ROOT, 'public', 'assets', 'css', 'app.css'), path.join(ASSETS, 'css', 'app.css'));
cp(path.join(ROOT, 'public', 'assets', 'img', 'logo.svg'), path.join(ASSETS, 'img', 'logo.svg'));

const HEAD = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AT Panel</title>
<meta name="description" content="AT Panel — hệ thống bản quyền AT Loader">
<link rel="stylesheet" href="assets/css/app.css">
<link rel="icon" href="assets/img/logo.svg" type="image/svg+xml">
</head>
<body>
<noscript><p style="padding:24px;color:#dbe4ef">Bật JavaScript để dùng AT Panel.</p></noscript>
<script src="assets/js/app.js"></script>
</body>
</html>
`;

const NOT_FOUND = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AT Panel</title>
<script>
(function () {
  var m = location.pathname.match(/^(\\/[^\\/]+\\/)/);
  var base = m ? m[1] : '/';
  var rest = location.pathname.slice(base.length - 1);
  if (rest.charAt(0) !== '/') rest = '/' + rest;
  location.replace(base + '#' + rest + location.search);
})();
</script>
</head>
<body></body>
</html>
`;

fs.writeFileSync(path.join(OUT, 'index.html'), HEAD);
fs.writeFileSync(path.join(OUT, '404.html'), NOT_FOUND);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log('[build:pages] docs/index.html');
console.log('[build:pages] docs/app.js', fs.statSync(path.join(ASSETS, 'js', 'app.js')).size, 'bytes');
