(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const A = window.StudyApp, G = window.GRADE, KEY = 'study-' + G.key, N = '①②③④';
  const main = $('#main'), title = $('#title'), back = $('#back');
  const byId = {}; UNITS.forEach(u => byId[u.id] = u);
  const list = s => UNITS.filter(u => u.subject === s).sort((a, b) => a.sem - b.sem || a.no - b.no);

  // ── 저장: 앱 안의 저장소. 답을 누를 때마다 바로 저장한다 ──
  let S; try { S = JSON.parse((A ? A.load() : localStorage.getItem(KEY)) || 'null'); } catch (e) { S = null; }
  if (!S || typeof S !== 'object' || !S.u) S = { u: {}, last: '' };
  const save = () => { const t = JSON.stringify(S); if (A) A.save(t); else localStorage.setItem(KEY, t); later(); };
  const now = () => Date.now();
  const rec = id => S.u[id] || (S.u[id] = { ans: {}, res: null, hist: [], read: false });

  // ── 기기끼리 이어 풀기: 가족 코드가 같은 기기의 답과 점수를 합친다 ──
  // at=문제마다 답한 시각, z=초기화한 시각, rt=채점한 시각. 문제마다 더 늦게 고른 답을 쓰고, 초기화 전의 답은 버린다
  const X = window.SYNC || {}, CODE = 'study-family', canSync = !A && !!X.url;
  let code = canSync ? localStorage.getItem(CODE) || '' : '', rev = -1, dirty = false, busy = false, timer = 0, msg = '';
  const mergeUnit = (a, b) => {
    if (!a || !b) return a || b;
    const z = Math.max(a.z || 0, b.z || 0), live = x => x.res && (x.rt || 1) > z, hist = [...new Map([...a.hist, ...b.hist].map(h => [h.at + '/' + h.score, h])).values()].sort((p, q) => p.at < q.at ? -1 : p.at > q.at ? 1 : 0).slice(-20);
    const o = { ans: {}, at: {}, res: null, hist, read: a.read || b.read, z }, top = live(a) && (!live(b) || (a.rt || 1) >= (b.rt || 1)) ? a : live(b) ? b : null;
    if (top) return Object.assign(o, { ans: top.ans, at: top.at || {}, res: top.res, rt: top.rt || 1 });
    [a, b].forEach(x => Object.keys(x.ans).forEach(i => { const t = (x.at || {})[i] || 1; if (t > z && t > (o.at[i] || 0)) { o.ans[i] = x.ans[i]; o.at[i] = t; } }));
    return o;
  };
  const merge = (a, b) => { const n = (b.lt || 0) > (a.lt || 0) ? b : a, u = {}; Object.keys(Object.assign({}, a.u, b.u)).forEach(k => u[k] = mergeUnit(a.u[k], b.u[k])); return { u, last: n.last, lt: n.lt, lq: n.lq }; };
  const same = (a, b) => { const f = v => v && typeof v === 'object' ? Array.isArray(v) ? v.map(f) : Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => [k, f(v[k])]) : v; return JSON.stringify(f(a)) === JSON.stringify(f(b)); };
  const rpc = async (fn, body, c) => { const q = await fetch(X.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', keepalive: true, headers: { apikey: X.key, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ p_code: c || code, p_grade: G.key }, body)) }); if (!q.ok) throw Error(q.status); return q.json(); };
  const later = () => { if (!code) return; dirty = true; clearTimeout(timer); timer = setTimeout(sync, 700); };
  const say = t => { msg = t; const e = $('#syncmsg'); if (e) e.textContent = t; };
  function take(d) { // 다른 기기에서 온 내용을 합치고, 보고 있는 화면이 달라졌으면 다시 그린다
    if (!d || !d.u) return; const m = merge(S, d); if (!same(m, d)) dirty = true; if (same(m, S)) return;
    const id = location.hash.split('/')[2], was = JSON.stringify(S.u[id] || 0); S = m; localStorage.setItem(KEY, JSON.stringify(S));
    const quizOpen = !!$('.quiz'); if (location.hash.split('/')[1] === 'u' && (!quizOpen || was === JSON.stringify(S.u[id] || 0))) return;
    if (document.activeElement && document.activeElement.dataset.in !== undefined) { document.activeElement.addEventListener('blur', () => setTimeout(redraw, 50), { once: true }); return; } redraw();
  }
  function redraw() { if (document.activeElement && document.activeElement.id === 'codein' || !$('#modal').hidden) return; const y = window.scrollY, open = $$('.exb').map(b => b.getAttribute('aria-expanded') === 'true'), info = $$('details', main).map(d => d.open), p = location.hash.split('/'); if (p[1] === 's') subject(p[2]); else if (p[1] === 'u') { if (byId[p[2]]) unit(p[2], p[3] === 'quiz' ? 'quiz' : '', true); } else home(); $$('.exb').forEach((b, i) => { if (open[i]) b.click(); }); $$('details', main).forEach((d, i) => { d.open = !!info[i]; }); window.scrollTo(0, y); }
  async function sync() {
    if (!code || busy) return; busy = true; clearTimeout(timer); const c = code;
    try {
      const got = await rpc('study_load'); if (c !== code) return; rev = got ? got.rev : 0; if (got) take(got.data); else dirty = true;
      for (let i = 0; dirty && i < 5; i++) { dirty = false; const q = await rpc('study_save', { p_rev: rev, p_data: S }); if (c !== code) return; rev = q.rev; if (!q.ok) { dirty = true; take(q.data); dirty = true; } }
      say('✅ 다른 기기와 맞춰졌어요');
    } catch (e) { dirty = true; say('⚠️ 지금은 연결이 안 돼요. 이 기기에 저장해 두고 연결되면 맞출게요.'); } finally { busy = false; if (dirty && code && navigator.onLine !== false) timer = setTimeout(sync, 5000); }
  }
  const show = c => c.replace(/(.{4})(?=.)/g, '$1-');
  const syncBox = () => !canSync ? '' : `<details class="info" id="syncbox"><summary>🔗 기기끼리 이어 풀기 ${code ? '(켜짐)' : ''}</summary>${code ? `<p>다른 기기에서 이 코드를 넣으면 풀던 곳부터 이어서 풀 수 있어요. 코드를 아는 사람은 기록을 볼 수 있으니 가족끼리만 써요.</p><p class="code">${show(code)}</p><p id="syncmsg">${msg}</p><p class="acts"><button type="button" id="copycode">코드 복사</button><button type="button" id="unlink">이 기기 연결 끊기</button></p>` : `<p>휴대폰에서 풀던 문제를 노트북이나 태블릿에서 이어서 풀 수 있어요.</p><p><b>처음이라면</b></p><p class="acts"><button type="button" id="newcode">가족 코드 만들기</button></p><p><b>다른 기기에서 만든 코드가 있다면</b></p><p class="acts"><input id="codein" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="ABCD-EFGH-JKLM" aria-label="가족 코드"><button type="button" id="link">연결하기</button></p><p id="syncmsg">${msg}</p>`}</details>`;
  const linked = c => { code = c; localStorage.setItem(CODE, c); msg = '맞추는 중…'; dirty = true; home(); $('#syncbox').open = true; sync(); };
  async function syncClick(id) {
    if (id === 'newcode') { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return linked([...crypto.getRandomValues(new Uint8Array(12))].map(n => L[n % 32]).join('')); }
    if (id === 'link') { const c = $('#codein').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-HJ-NP-Z2-9]{12}$/.test(c)) return say('코드 12글자를 다시 확인해 주세요.'); say('찾는 중…'); const o = G.key === 'g1' ? 'g3' : 'g1'; try { if (await rpc('study_load', {}, c) || await rpc('study_load', { p_grade: o }, c)) linked(c); else say('이 코드를 찾지 못했어요. 글자를 다시 확인해 주세요.'); } catch (e) { say('⚠️ 지금은 연결이 안 돼요. 인터넷을 확인해 주세요.'); } return; }
    if (id === 'copycode') { try { await navigator.clipboard.writeText(show(code)); say('코드를 복사했어요.'); } catch (e) { say('위 코드를 보고 적어 주세요.'); } return; }
    if (id === 'unlink') ask('이 기기의 연결을 끊을까요?<br>지금까지의 답과 점수는 남아요.', '끊기', '그대로 두기', () => { code = ''; msg = ''; dirty = false; clearTimeout(timer); localStorage.removeItem(CODE); home(); });
  }
  if (canSync) { document.addEventListener('visibilitychange', () => { if (!document.hidden || dirty) sync(); }); window.addEventListener('online', sync); setInterval(() => { if (!document.hidden) sync(); }, 15000); setTimeout(sync, 0); }

  // ── 소리 ──
  const plain = h => { const d = document.createElement('div'); d.innerHTML = String(h).replace(/<\/(p|div|li|td|b)>|<br\s*\/?>/g, '$& '); $$('.f', d).forEach(x => { const b = $$('b', x), w = $('i', x); x.textContent = ` ${w ? w.textContent + '와 ' : ''}${b[1].textContent}분의 ${b[0].textContent} `; }); $$('svg,em,.items,.pattern,.vert', d).forEach(x => x.remove()); return d.textContent.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/\s+/g, ' ').trim(); };
  let turn = 0;
  const speak = (t, lang) => { if (A) A.speak(t, lang); else if (window.speechSynthesis) { // PC·아이패드: 긴 글은 중간에 끊기지 않게 문장마다 나눠 읽는다
    hush(); const my = turn, L = lang === 'en' ? 'en-US' : 'ko-KR', v = speechSynthesis.getVoices().find(x => x.lang.replace('_', '-') === L), P = t.match(/[^.!?]+[.!?]*\s*/g) || [t];
    P.forEach((p, i) => { const m = new SpeechSynthesisUtterance(p); m.lang = L; if (v) m.voice = v; m.rate = .85; if (i === P.length - 1) m.onend = m.onerror = () => { if (my === turn) window.speakDone(); }; speechSynthesis.speak(m); });
  } };
  const hush = () => { turn++; if (A) A.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); };

  // ── 물어보는 창 ──
  let onYes = null;
  const ask = (html, yes, no, fn) => { $('#mt').innerHTML = html; $('#yes').textContent = yes; $('#no').textContent = no; $('#no').hidden = !no; onYes = fn; $('#modal').hidden = false; };
  const shut = () => { $('#modal').hidden = true; onYes = null; };

  // ── 채점 ──
  const norm = s => String(s).normalize('NFC').trim().toLowerCase().replace(/[\s,.!?]/g, x => x === '.' ? '.' : '').replace(/\.$/, '').replace(/^0+(?=\d)/, '');
  const has = v => v !== undefined && v !== null && String(v).trim() !== '';
  const right = (q, v) => has(v) && (q.c ? Number(v) === q.a : q.a.some(x => norm(x) === norm(v)));
  const answer = q => q.c ? `${N[q.a]} ${q.c[q.a]}` : q.a[0] + (q.unit ? ' ' + q.unit : '');
  const count = u => Object.values(rec(u.id).ans).filter(has).length;
  const badge = u => { const r = S.u[u.id]; if (!r) return '<span class="bd">시작 전</span>'; if (r.res) return `<span class="bd done">${r.res.score * 10}점</span>`; const n = Object.values(r.ans).filter(has).length; return n ? `<span class="bd go">${n}문제 푸는 중</span>` : r.read ? '<span class="bd go">읽는 중</span>' : '<span class="bd">시작 전</span>'; };

  // ── 화면 ──
  function home() {
    title.textContent = G.name; back.hidden = true;
    const last = byId[S.last];
    main.innerHTML = `<section class="hero"><div><h1>${G.hello}</h1><p>교과서를 먼저 읽고, 문제집을 풀어 봐요.</p></div><i>${G.pic}</i></section>
      ${last ? `<a class="cont" href="#/u/${last.id}${S.lq ? '/quiz' : ''}"><span>이어서 공부하기</span><b>${last.icon} ${last.title}</b></a>` : ''}
      <div class="subs">${G.subjects.map(s => { const L = list(s.key), d = L.filter(u => S.u[u.id] && S.u[u.id].res).length; return `<a class="sub ${s.key}" href="#/s/${s.key}"><i>${s.icon}</i><b>${s.name}</b><small>${s.desc}</small><span class="pg"><u style="width:${L.length ? d / L.length * 100 : 0}%"></u></span><em>${L.length}단원 중 ${d}단원 채점</em></a>`; }).join('')}</div>
      <details class="info"><summary>보호자 안내</summary>${G.info}</details>${syncBox()}`;
  }
  function subject(k) {
    const s = G.subjects.find(x => x.key === k); if (!s) return go('#/');
    title.textContent = s.name; back.hidden = false; document.body.dataset.s = k;
    main.innerHTML = [1, 2].map(m => `<h2 class="sem">${m}학기</h2><div class="units">${list(k).filter(u => u.sem === m).map(u => `<a class="unit" href="#/u/${u.id}"><i>${u.icon}</i><span><small>${u.no ? u.no + '단원' : '준비'}</small><b>${u.title}</b></span>${badge(u)}</a>`).join('')}</div>`).join('');
  }
  function unit(id, tab, again) {
    const u = byId[id]; if (!u) return go('#/');
    document.body.dataset.s = u.subject; if (!again) { S.last = id; S.lt = now(); S.lq = tab === 'quiz'; if (tab !== 'quiz') rec(id).read = true; save(); }
    title.textContent = u.title; back.hidden = false;
    main.innerHTML = `<nav class="tabs"><a href="#/u/${id}" class="${tab ? '' : 'on'}">📖 교과서</a><a href="#/u/${id}/quiz" class="${tab ? 'on' : ''}">✏️ 문제집</a></nav>` + (tab ? quiz(u) : book(u));
    if (tab) { if (rec(id).res) paint(u); else prog(u); } // 넓은 화면에서 왼쪽·오른쪽 쪽으로 나눌 표시. 짝이 없는 마지막 쪽은 전체 너비로 쓴다
    const pg = $$('.sec,.qz', main); pg.forEach((x, i) => x.classList.add(i % 2 ? 'pr' : i === pg.length - 1 ? 'pw' : 'pl'));
    $$('.trace', main).forEach(trace);
  }
  const listen = `<button type="button" class="read">🔊 읽어 주기</button>`;
  function book(u) {
    return `<article class="book"><header><i>${u.icon}</i><small>${u.sem}학기 ${u.no ? u.no + '단원' : '준비'}</small><h1>${u.title}</h1></header>
      <div class="goals"><b>이 단원에서 배워요</b><ul>${u.goals.map(x => `<li>${x}</li>`).join('')}</ul></div>
      ${u.sections.map((s, i) => `<section class="sec"><h2><span>${i + 1}</span>${s.h}</h2>${listen}<div class="bd2">${s.b}</div></section>`).join('')}
      <section class="sec"><h2><span>🔎</span>낱말 풀이</h2><dl>${u.words.map(([w, m]) => `<dt>${w}</dt><dd>${m}</dd>`).join('')}</dl></section>
      <section class="sec sum"><h2><span>⭐</span>꼭 기억해요</h2><ul>${u.summary.map(x => `<li>${x}</li>`).join('')}</ul></section>
      <a class="big" href="#/u/${u.id}/quiz">문제 풀러 가기</a></article>`;
  }
  function quiz(u) {
    const r = rec(u.id);
    return `<div class="quiz" data-id="${u.id}"><div id="result"></div>${u.quiz.map((q, i) => `<section class="qz" data-i="${i}"><div class="qh"><b>${i + 1}</b><span class="mk"></span>${listen}</div><div class="qt">${q.q}</div>
      ${q.c ? `<div class="ch">${q.c.map((c, k) => `<button type="button" data-k="${k}" class="${String(r.ans[i]) === String(k) ? 'on' : ''}"><b>${N[k]}</b><span>${c}</span></button>`).join('')}</div>`
        : `<label class="in"><span>답</span><input data-in type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20" ${q.a.every(x => /^\d+$/.test(x)) ? 'inputmode="numeric"' : q.a.every(x => /^[\d.]+$/.test(x)) ? 'inputmode="decimal"' : ''} value="${String(r.ans[i] === undefined ? '' : r.ans[i]).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">${q.unit ? `<span>${q.unit}</span>` : ''}</label>`}
      <button type="button" class="exb" aria-expanded="false">💡 해설 보기</button><div class="ex" hidden></div></section>`).join('')}
      ${r.hist.length ? `<details class="hist"><summary>지난 채점 기록 ${r.hist.length}번</summary><ul>${r.hist.slice().reverse().map(h => `<li>${h.at} <b>${h.score * 10}점</b></li>`).join('')}</ul></details>` : ''}</div>
      <div class="bar"><span id="prog"></span><button type="button" id="reset">초기화</button><button type="button" id="grade">채점하기</button></div>`;
  }
  function prog(u) { const r = rec(u.id), n = count(u); $('#prog').textContent = r.res ? `${r.res.score * 10}점` : `${n} / ${u.quiz.length} 풀었어요`; $('#grade').disabled = !!r.res; $('#grade').textContent = r.res ? '채점 완료' : '채점하기'; $('#reset').disabled = !r.res && !n; }
  function paint(u) { // 채점 결과 표시
    const r = rec(u.id), sc = r.res.score, n = u.quiz.length, wrong = r.res.marks.map((m, i) => m ? 0 : i + 1).filter(Boolean);
    $('#result').innerHTML = `<div class="score"><b>${sc * 10}<small>점</small></b><div><strong>${sc === n ? '모두 맞았어요!' : sc >= 7 ? '잘했어요!' : sc >= 4 ? '조금만 더 해 봐요!' : '교과서를 다시 읽어 봐요!'}</strong><p>${n}문제 중 ${sc}문제를 맞혔어요.${wrong.length ? `<br>다시 볼 문제: ${wrong.map(x => x + '번').join(', ')}` : ''}</p><small>${r.res.at}</small></div></div>`;
    $$('.qz').forEach((el, i) => {
      const ok = r.res.marks[i], q = u.quiz[i]; el.classList.add(ok ? 'ok' : 'no'); $('.mk', el).textContent = ok ? '⭕ 맞았어요' : has(r.ans[i]) ? '❌ 다시 봐요' : '❌ 안 풀었어요';
      $$('.ch button', el).forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('ans'); }); const inp = $('input', el); if (inp) { inp.disabled = true; if (!ok) inp.parentNode.insertAdjacentHTML('afterend', `<p class="ra">정답: <b>${answer(q)}</b></p>`); }
    }); prog(u);
  }
  function grade(u) {
    const r = rec(u.id), marks = u.quiz.map((q, i) => right(q, r.ans[i])), d = new Date(), z = x => String(x).padStart(2, '0');
    r.rt = now(); r.res = { score: marks.filter(Boolean).length, marks, at: `${d.getFullYear()}.${z(d.getMonth() + 1)}.${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}` };
    r.hist.push({ at: r.res.at, score: r.res.score }); r.hist = r.hist.slice(-20); save(); paint(u); window.scrollTo(0, 0);
  }
  const cur = () => byId[($('.quiz') || { dataset: {} }).dataset.id];

  // ── 누르기 ──
  document.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t) return;
    if (t.id === 'back') { e.preventDefault(); return up(); }
    if (t.id === 'yes') { const f = onYes; shut(); if (f) f(); return; }
    if (t.id === 'no') return shut();
    if (t.dataset.say) return speak(t.dataset.say, t.dataset.lang);
    if (t.classList.contains('read')) {
      if (t.classList.contains('on')) { hush(); t.classList.remove('on'); return; } $$('.read.on').forEach(x => x.classList.remove('on')); t.classList.add('on');
      const qz = t.closest('.qz'), sec = t.closest('.sec'); speak(qz ? plain($('.qt', qz).innerHTML) + '. ' + $$('.ch button', qz).map((b, i) => `${i + 1}번, ${plain($('span', b).innerHTML)}`).join('. ') : plain($('.bd2', sec).innerHTML), 'ko'); return;
    }
    if (t.classList.contains('tclear')) return trace(t.parentNode);
    if (/^(newcode|link|copycode|unlink)$/.test(t.id)) return void syncClick(t.id);
    const u = cur(); if (!u) return; const r = rec(u.id);
    if (t.classList.contains('exb')) { const x = t.nextElementSibling, i = +t.closest('.qz').dataset.i; if (!x.innerHTML) x.innerHTML = `<p class="an">정답 <b>${answer(u.quiz[i])}</b></p>${u.quiz[i].ex}`; x.hidden = !x.hidden; t.setAttribute('aria-expanded', !x.hidden); t.textContent = x.hidden ? '💡 해설 보기' : '💡 해설 접기'; return; }
    if (t.dataset.k !== undefined && !r.res) { const i = t.closest('.qz').dataset.i; r.ans[i] = +t.dataset.k; (r.at = r.at || {})[i] = now(); $$('button', t.parentNode).forEach(b => b.classList.toggle('on', b === t)); save(); prog(u); return; }
    if (t.id === 'grade' && !r.res) { const left = u.quiz.length - count(u); return left ? ask(`아직 <b>${left}문제</b>를 안 풀었어요.<br>그래도 채점할까요?`, '채점하기', '더 풀기', () => grade(u)) : grade(u); }
    if (t.id === 'reset') ask('이 단원의 답과 점수를 지우고<br>처음부터 다시 풀까요?', '다시 풀기', '그대로 두기', () => { Object.assign(rec(u.id), { ans: {}, at: {}, res: null, z: now() }); save(); unit(u.id, 'quiz'); window.scrollTo(0, 0); });
  });
  document.addEventListener('input', e => { const u = cur(); if (!u || e.target.dataset.in === undefined || rec(u.id).res) return; const r = rec(u.id), i = e.target.closest('.qz').dataset.i; r.ans[i] = e.target.value; (r.at = r.at || {})[i] = now(); save(); prog(u); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in !== undefined) e.target.blur(); });

  // ── 손가락으로 따라 쓰기 ──
  function trace(el) {
    const c = $('canvas', el), t = el.dataset.trace, n = [...t].length, big = window.innerWidth >= 760, w = Math.min(el.clientWidth, n * (big ? 230 : 150)), h = Math.min(big ? 240 : 170, w / n + 10), k = window.devicePixelRatio || 1, x = c.getContext('2d');
    c.width = w * k; c.height = h * k; c.style.width = w + 'px'; c.style.height = h + 'px'; x.scale(k, k);
    const cw = w / n; x.strokeStyle = '#e3dff0'; x.lineWidth = 1.5; for (let i = 0; i < n; i++) { x.setLineDash([]); x.strokeRect(i * cw + 2, 2, cw - 4, h - 4); x.setLineDash([5, 5]); x.beginPath(); x.moveTo(i * cw + cw / 2, 4); x.lineTo(i * cw + cw / 2, h - 4); x.moveTo(i * cw + 4, h / 2); x.lineTo((i + 1) * cw - 4, h / 2); x.stroke(); }
    x.setLineDash([]); x.fillStyle = '#d9d4e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${Math.min(cw, h) * .72}px sans-serif`;[...t].forEach((g, i) => x.fillText(g, i * cw + cw / 2, h / 2 + 4));
    let on = false; const P = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    c.onpointerdown = e => { on = true; c.setPointerCapture(e.pointerId); x.strokeStyle = '#4a7fe0'; x.lineWidth = big ? 12 : 8; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P(e)); };
    c.onpointermove = e => { if (on) { x.lineTo(...P(e)); x.stroke(); } }; c.onpointerup = c.onpointercancel = () => on = false;
  }

  window.addEventListener('resize', () => $$('.trace', main).forEach(t => { if ($('canvas', t).offsetWidth > t.clientWidth) trace(t); })); // 화면을 돌렸을 때

  // ── 이동: 위 화면으로 올라가기 ──
  const go = h => { location.hash = h; };
  function up() { const p = location.hash.split('/'); if (p[1] === 'u' && byId[p[2]]) location.replace('#/s/' + byId[p[2]].subject); else if (p[1] === 's') location.replace('#/'); else return false; return true; }
  window.goBack = () => { if (!$('#modal').hidden) { shut(); return 'ok'; } return up() ? 'ok' : 'exit'; }; // 휴대폰 뒤로 가기
  window.speakDone = () => $$('.read.on').forEach(x => x.classList.remove('on'));
  const pos = {}; let here = '';
  function route() { pos[here] = window.scrollY; hush(); shut(); here = location.hash; const p = here.split('/'); delete document.body.dataset.s; if (p[1] === 's') subject(p[2]); else if (p[1] === 'u') unit(p[2], p[3] === 'quiz' ? 'quiz' : ''); else home(); window.scrollTo(0, p[1] === 's' ? pos[here] || 0 : 0); resume(); }
  function resume() { const u = cur(); if (!u || rec(u.id).res || !count(u)) return; const i = u.quiz.findIndex((q, k) => !has(rec(u.id).ans[k])); if (i > 0) $$('.qz')[i].scrollIntoView({ block: 'start' }); } // 풀던 문제집은 안 푼 첫 문제부터
  window.addEventListener('hashchange', route); document.title = G.name; route();
})();
