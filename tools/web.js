// PC용 파일 한 개짜리 화면과 아이패드용 웹앱을 만든다: node tools/web.js
// dist/pc/<g1|g3>.html : 더블클릭하면 열린다 · docs/ : https 주소에 올리면 '홈 화면에 추가'로 설치된다
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..'), W = path.join(R, 'www'), D = path.join(R, 'dist');
const rd = f => fs.readFileSync(f, 'utf8'), wr = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const names = { g1: ['초등 1학년 공부방', '1학년 공부방', '🐥'], g3: ['초등 3학년 공부방', '3학년 공부방', '🦊'] };
for (const g of Object.keys(names)) {
  const dir = path.join(W, g), icon = fs.readFileSync(path.join(R, 'tools', 'icons', g + '-192.png')).toString('base64');
  const html = rd(path.join(dir, 'index.html'))
    .replace(/<link rel="stylesheet" href="([^"]+)">/, (_, f) => `<link rel="icon" href="data:image/png;base64,${icon}"><!--app--><style>${rd(path.join(dir, f))}</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${rd(path.join(dir, f)).replace(/<\/script/gi, '<\\/script')}</script>`);
  if (/<script src=|rel="stylesheet"/.test(html)) throw Error(g + ': 합쳐지지 않은 파일이 있습니다');
  wr(path.join(D, 'pc', g + '.html'), html.replace('<!--app-->', ''));
  const page = html.replace('<!--app-->', `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-title" content="${names[g][1]}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#5b6ee1"><meta name="robots" content="noindex">`)
    .replace('</body>', `<script>if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()</script></body>`);
  const o = path.join(R, 'docs', g), v = crypto.createHash('sha1').update(page).digest('hex').slice(0, 10);
  wr(path.join(o, 'index.html'), page);
  wr(path.join(o, 'manifest.webmanifest'), JSON.stringify({ id: './', name: names[g][0], short_name: names[g][1], lang: 'ko', start_url: './', scope: './', display: 'standalone', background_color: '#fbf8f2', theme_color: '#5b6ee1', icons: [192, 512].map(s => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any maskable' })) }));
  // 저장해 둔 화면을 바로 보여 주고(인터넷 없이 동작), 새 버전은 뒤에서 받아 다음에 열 때 쓴다
  wr(path.join(o, 'sw.js'), `const C='${g}-${v}',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('${g}-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`);
  for (const s of [180, 192, 512]) fs.copyFileSync(path.join(R, 'tools', 'icons', `${g}-${s}.png`), path.join(o, `icon-${s}.png`));
}
wr(path.join(R, 'docs', 'index.html'), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>초등 공부방</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1.2rem;background:#fbf8f2;color:#33323f;font:20px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;text-align:center;padding:1rem;box-sizing:border-box;word-break:keep-all}a{display:block;background:#fff;border:2px solid #e6e1d8;border-radius:22px;padding:1.2rem 2.5rem;font-weight:700;font-size:1.4rem;color:inherit;text-decoration:none}a.s{display:inline;border:0;background:none;padding:0;font-size:inherit;color:#4457cf;text-decoration:underline}p{margin:0;font-size:.9rem;color:#6c6a7a}</style></head><body>${Object.keys(names).map(g => `<a href="${g}/">${names[g][2]} ${names[g][1]}</a>`).join('')}<p>아이패드: 공부방을 연 다음<br>공유 단추 → ‘홈 화면에 추가’를 누르면 앱처럼 쓸 수 있어요.</p><p>휴대폰·갤럭시탭: 크롬 메뉴(⋮) → ‘홈 화면에 추가’</p><p>인터넷 없이 쓰는 앱(기록은 그 기기에만 남아요): <a class="s" href="files/grade1.apk">1학년 앱 받기</a> · <a class="s" href="files/grade3.apk">3학년 앱 받기</a></p></body></html>`);
console.log('완성', fs.statSync(path.join(D, 'pc', 'g1.html')).size, fs.statSync(path.join(D, 'pc', 'g3.html')).size);
