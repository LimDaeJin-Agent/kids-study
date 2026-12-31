// 화면 넘침·채점 검사 (브라우저 콘솔용): 모든 단원의 교과서·문제집을 열어 본다. await sweep(true)는 채점과 초기화까지
window.sweep = async grade => {
  const W = () => new Promise(r => setTimeout(r, 12)), out = new Set(), err = []; const h = e => err.push(e.message); addEventListener('error', h);
  const vw = document.documentElement.clientWidth; let two = 0;
  for (const u of UNITS) for (const t of ['', '/quiz']) {
    location.hash = '#/u/' + u.id + t; await W();
    if (t && grade) { const rs = document.querySelector('#reset'); if (!rs.disabled) { rs.click(); document.querySelector('#yes').click(); await W(); } }
    const c = document.querySelector('.book,.quiz'); if (getComputedStyle(c).gridTemplateColumns.split(' ').length === 2) two++;
    if (t) document.querySelectorAll('.exb').forEach(b => b.click());
    if (document.documentElement.scrollWidth > vw) out.add(u.id + t + ' 페이지 넘침 ' + document.documentElement.scrollWidth);
    document.querySelectorAll('.sec *,.qz *').forEach(x => { if (x.ownerSVGElement) return; const r = x.getBoundingClientRect(), b = x.closest('.sec,.qz').getBoundingClientRect(); if (r.width && (r.right > b.right + 1 || r.left < b.left - 1) && !(x.closest('.tw') && x.closest('.tw').scrollWidth <= x.closest('.tw').clientWidth)) out.add(u.id + t + ' ' + x.tagName + '.' + x.className); });
    if (t && grade) { u.quiz.forEach((q, i) => { const el = document.querySelectorAll('.qz')[i]; if (q.c) el.querySelectorAll('.ch button')[q.a].click(); else { const n = el.querySelector('input'); n.value = q.a[0]; n.dispatchEvent(new Event('input', { bubbles: true })); } }); document.querySelector('#grade').click(); if (!document.querySelector('.score b').textContent.startsWith('100')) out.add(u.id + ' 채점'); }
  }
  removeEventListener('error', h); return JSON.stringify({ 너비: innerWidth, 화면: UNITS.length * 2, 두쪽: two, 오류: err, 넘침: [...out].slice(0, 25) });
};
