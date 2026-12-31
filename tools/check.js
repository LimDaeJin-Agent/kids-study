// 사용법: node tools/check.js www/g1/kor1.js [...]  — 단원 파일의 형식·정답·계산을 검사한다.
const path = require('path'), fs = require('fs');
globalThis.window = globalThis; require('../www/common/visual.js');
let bad = 0, units = 0, qs = 0; const ids = new Set();
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const voids = /^(br|img|hr|rect|circle|path|ellipse|canvas\/)$/;
function tags(h) { const st = []; for (const m of String(h).matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>/g)) { if (m[4] || voids.test(m[2])) continue; if (m[1]) { if (st.pop() !== m[2]) return m[2]; } else st.push(m[2]); } return st.length ? st.pop() : ''; }
for (const f of process.argv.slice(2)) {
  globalThis.UNITS = [];
  try { require(path.resolve(f)); } catch (e) { console.log('✗', f, e.stack.split('\n').slice(0, 4).join(' | ')); bad++; continue; }
  for (const u of UNITS) {
    units++; const E = m => { bad++; console.log(`✗ ${path.basename(f)} ${u.id} ${m}`); };
    for (const k of ['id', 'subject', 'sem', 'no', 'title', 'icon', 'goals', 'std', 'sections', 'words', 'summary', 'quiz']) if (u[k] === undefined) E('없는 항목: ' + k);
    if (ids.has(u.id)) E('id 중복'); ids.add(u.id);
    const all = [...u.sections.map(s => s.b), ...u.summary, ...u.quiz.flatMap(q => [q.q, q.ex, ...(q.c || [])])];
    all.forEach(h => { if (/undefined|NaN|\[object/.test(h)) E('깨진 값: ' + strip(h).slice(0, 60)); const t = tags(h); if (t) E(`태그 짝 안 맞음 <${t}>: ` + strip(h).slice(0, 60)); });
    if (u.sections.length < 4) E('교과서 설명이 4개 미만: ' + u.sections.length);
    const len = strip(u.sections.map(s => s.b).join(' ')).length; if (len < 900) E('교과서 설명 글자 수 부족: ' + len);
    if (u.quiz.length !== 10) E('문제 수 ' + u.quiz.length);
    const pos = {}; const seen = new Set();
    u.quiz.forEach((q, i) => {
      qs++; const n = `문제 ${i + 1}: `; if (!q.q || !q.ex) return E(n + '질문이나 해설 없음');
      if (seen.has(q.q)) E(n + '같은 질문'); seen.add(q.q);
      if (strip(q.ex).length < 45) E(n + '해설이 짧음');
      let ans;
      if (q.c) { if (q.c.length < 3 || q.c.length > 4) E(n + '보기 수'); if (new Set(q.c.map(String)).size !== q.c.length) E(n + '보기 중복'); if (!Number.isInteger(q.a) || q.a < 0 || q.a >= q.c.length) E(n + '정답 번호'); pos[q.a] = (pos[q.a] || 0) + 1; ans = strip(q.c[q.a]); }
      else { if (!Array.isArray(q.a) || !q.a.length || q.a.some(x => typeof x !== 'string')) return E(n + '주관식 정답은 문자열 배열'); ans = q.a[0]; }
      if (q.chk !== undefined) { const v = String(eval(q.chk)); if (v !== ans && v !== ans.replace(/[^0-9.\-]/g, '')) E(`${n}계산 불일치: chk=${v}, 정답=${ans}`); }
    });
    const c = u.quiz.filter(q => q.c).length; if (c > 5 && Math.max(...Object.values(pos)) > Math.ceil(c / 2)) E('정답 번호가 한쪽으로 몰림 ' + JSON.stringify(pos));
  }
}
console.log(`${bad ? '실패 ' + bad + '건' : '통과'} — 단원 ${units}, 문제 ${qs}`); process.exit(bad ? 1 : 0);
