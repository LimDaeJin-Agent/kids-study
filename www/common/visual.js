/* 교과서와 문제에 쓰는 그림 도구. 모두 HTML 문자열을 돌려준다. */
(function (root) {
  const C = { a: '#ff8a5b', b: '#4aa3df', c: '#58b368', y: '#ffcf56', ink: '#3b3a4a', line: '#b9b5c9', pale: '#f4f1fb' };
  const svg = (w, h, body, cls) => `<svg class="v ${cls || ''}" viewBox="0 0 ${w} ${h}" style="width:${w}px" role="img">${body}</svg>`;
  const T = (x, y, s, size, o) => `<text x="${x}" y="${y}" font-size="${size || 16}" text-anchor="${(o && o.a) || 'middle'}" dominant-baseline="central" fill="${(o && o.f) || C.ink}" font-weight="${(o && o.w) || 600}">${s}</text>`;
  const fig = (inner, cap) => `<figure class="fig">${inner}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const V = {};
  V.C = C;
  V.fig = fig;

  // ── 글 상자 ─────────────────────────────
  V.box = (kind, title, html) => `<div class="box ${kind}"><b class="bt">${title}</b><div>${html}</div></div>`; // tip | ex | warn | try
  V.passage = (title, html) => `<div class="passage">${title ? `<b class="pt">${title}</b>` : ''}${html}</div>`;
  V.table = (head, rows) => `<div class="tw"><table>${head ? `<tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  V.flow = items => `<div class="flow">${items.map(x => `<span>${x}</span>`).join('<i>➜</i>')}</div>`;
  V.dialog = rows => `<div class="dlg">${rows.map(([who, t, m], i) => `<div class="${i % 2 ? 'r' : 'l'}"><b>${who}</b><p>${/^[\x00-\x7F’‘“”–…]+$/.test(t) ? V.en(t) : t}${m ? `<small>${m}</small>` : ''}</p></div>`).join('')}</div>`;

  // ── 소리 ───────────────────────────────
  V.en = (t, ko) => `<button type="button" class="say" data-say="${attr(t)}" data-lang="en"><span>${t}</span><em>🔊</em>${ko ? `<small>${ko}</small>` : ''}</button>`;
  V.ko = t => `<button type="button" class="say" data-say="${attr(t)}" data-lang="ko"><span>${t}</span><em>🔊</em></button>`;
  V.cards = list => `<div class="cards">${list.map(([pic, t, ko]) => `<button type="button" class="card" data-say="${attr(t)}" data-lang="${/[가-힣ㄱ-ㅣ]/.test(t) ? 'ko' : 'en'}"><i>${pic}</i><b>${t}</b>${ko ? `<small>${ko}</small>` : ''}</button>`).join('')}</div>`;
  V.trace = t => `<div class="trace" data-trace="${attr(t)}"><canvas></canvas><button type="button" class="tclear">지우기</button></div>`;

  // ── 한글 ───────────────────────────────
  V.syl = (...p) => { // V.syl('ㄱ','ㅏ','ㄴ') → ㄱ + ㅏ + ㄴ = 간
    const L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', M = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', F = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const s = String.fromCharCode(0xAC00 + (L.indexOf(p[0]) * 21 + M.indexOf(p[1])) * 28 + F.indexOf(p[2] || ''));
    return `<div class="syl">${p.map((x, i) => `<b class="s${i}">${x}</b>`).join('<i>+</i>')}<i>=</i><b class="res">${s}</b></div>`;
  };

  // ── 수 ─────────────────────────────────
  V.items = (e, n, per) => { per = per || 5; let r = ''; for (let i = 0; i < n; i += per) r += `<div>${(e + ' ').repeat(Math.min(per, n - i)).trim()}</div>`; return `<div class="items">${r}</div>`; };
  V.groups = (e, g, n) => `<div class="groups">${Array(g).fill(`<span>${V.items(e, n, n > 4 ? Math.ceil(n / 2) : n)}</span>`).join('')}</div>`;
  V.tenframe = (n, m) => { // 10칸 틀에 n개(주황) + m개(파랑)
    m = m || 0; const all = n + m, k = Math.max(1, Math.ceil(all / 10)); let b = '';
    for (let f = 0; f < k; f++) for (let i = 0; i < 10; i++) {
      const x = 4 + (i % 5) * 32, y = 4 + f * 74 + Math.floor(i / 5) * 32, id = f * 10 + i;
      b += `<rect x="${x}" y="${y}" width="32" height="32" fill="#fff" stroke="${C.line}" stroke-width="2"/>`;
      if (id < all) b += `<circle cx="${x + 16}" cy="${y + 16}" r="11" fill="${id < n ? C.a : C.b}"/>`;
    }
    return fig(svg(168, k * 74 - 2, b));
  };
  V.blocks = (h, t, o) => { // 백 모형, 십 모형, 일 모형
    let b = '', x = 4;
    for (let i = 0; i < h; i++) { const ox = x + (i % 3) * 92, oy = 4 + Math.floor(i / 3) * 92; b += `<rect x="${ox}" y="${oy}" width="84" height="84" fill="#ffe3a3" stroke="#d99a1f" stroke-width="2"/>`; for (let k = 1; k < 10; k++) b += `<path d="M${ox + k * 8.4} ${oy}v84M${ox} ${oy + k * 8.4}h84" stroke="#d99a1f" stroke-width=".7"/>`; }
    if (h) x += Math.min(h, 3) * 92 + 6;
    for (let i = 0; i < t; i++) { const ox = x + i * 14; b += `<rect x="${ox}" y="4" width="10" height="84" fill="#bfe3f7" stroke="#2f83b7" stroke-width="1.5"/>`; for (let k = 1; k < 10; k++) b += `<path d="M${ox} ${4 + k * 8.4}h10" stroke="#2f83b7" stroke-width=".8"/>`; }
    if (t) x += t * 14 + 10;
    for (let i = 0; i < o; i++) b += `<rect x="${x + (i % 3) * 16}" y="${76 - Math.floor(i / 3) * 16}" width="12" height="12" fill="#ffc2a8" stroke="#d9602e" stroke-width="1.5"/>`;
    if (o) x += Math.min(o, 3) * 16;
    return fig(svg(Math.max(x + 6, 30), h > 3 ? 4 + Math.ceil(h / 3) * 92 : 94, b));
  };
  V.split = (w, a, b2) => { // 모으기와 가르기. 모르는 곳은 '?'
    const n = (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="24" fill="${s === '?' ? '#fff' : c}" stroke="${C.ink}" stroke-width="2" ${s === '?' ? 'stroke-dasharray="5 4"' : ''}/>${T(x, y, s, 21)}`;
    return fig(svg(180, 136, `<path d="M90 30L42 104M90 30L138 104" stroke="${C.ink}" stroke-width="3"/>` + n(90, 30, w, C.y) + n(42, 104, a, '#ffd3c2') + n(138, 104, b2, '#c9e6f7')));
  };
  V.numline = (from, to, step, o) => { // o: {marks:[수], hide:[수], jumps:[[시작,끝,'글자']]}
    o = o || {}; const n = Math.round((to - from) / step), w = Math.max(300, n * 34 + 40), X = v => 20 + (v - from) / (to - from) * (w - 40); let b = `<path d="M12 60H${w - 8}" stroke="${C.ink}" stroke-width="2.5"/>`;
    for (let i = 0; i <= n; i++) { const v = Math.round((from + i * step) * 1000) / 1000, m = (o.marks || []).includes(v), hd = (o.hide || []).includes(v); b += `<path d="M${X(v)} 53v14" stroke="${C.ink}" stroke-width="2"/>`; if (m) b += `<circle cx="${X(v)}" cy="60" r="6" fill="${C.a}"/>`; b += hd ? `<rect x="${X(v) - 11}" y="73" width="22" height="20" rx="4" fill="#fff" stroke="${C.a}" stroke-width="2"/>` : T(X(v), 83, v, 14); }
    (o.jumps || []).forEach(([s, e, t]) => { const x1 = X(s), x2 = X(e), m = (x1 + x2) / 2; b += `<path d="M${x1} 52Q${m} 10 ${x2} 52" fill="none" stroke="${C.b}" stroke-width="2.5"/><path d="M${x2 - (x2 > x1 ? 7 : -7)} 44L${x2} 53L${x2 + (x2 > x1 ? 2 : -2)} 42" fill="none" stroke="${C.b}" stroke-width="2.5"/>` + (t ? T(m, 14, t, 14, { f: C.b }) : ''); });
    return fig(svg(w, 98, b));
  };
  V.numtable = (from, to, cols, hide) => { let r = ''; for (let i = from; i <= to; i += cols) { r += '<tr>'; for (let k = i; k < i + cols; k++) r += k > to ? '<td></td>' : `<td>${(hide || []).includes(k) ? '<b class="q">□</b>' : k}</td>`; r += '</tr>'; } return `<div class="tw"><table class="num">${r}</table></div>`; };
  V.pattern = a => `<div class="pattern">${a.map(x => x === '?' ? '<b class="q">?</b>' : `<span>${x}</span>`).join('')}</div>`;
  V.vert = (op, a, b, res) => { // 세로셈. res 를 빼면 빈칸
    const w = Math.max(...[a, b, res || ''].map(x => String(x).length)) + 1, p = s => String(s).padStart(w).replace(/ /g, '&nbsp;');
    return `<div class="vert"><div>${p(a)}</div><div>${op}${String(b).padStart(w - 1).replace(/ /g, '&nbsp;')}</div><div class="ln">${res === undefined ? p('?') : p(res)}</div></div>`;
  };
  V.divv = (dividend, divisor, q, steps) => { // 나눗셈 세로셈. steps: 이미 자리를 맞춘 문자열들. 빈칸은 공백, 밑줄은 끝에 _
    const n = String(dividend).length, p = (s, k) => String(s).padStart(k).replace(/ /g, '&nbsp;'), d = String(divisor);
    const pad = '&nbsp;'.repeat(d.length + 1);
    return `<div class="vert div"><div>${pad}${p(q === undefined ? '?' : q, n)}</div><div>${d}<span class="br">)</span><span class="top">${dividend}</span></div>${(steps || []).map(s => { const u = s.endsWith('_'), t = u ? s.slice(0, -1) : s; return `<div>${pad}<span class="${u ? 'un' : ''}">${t.replace(/ /g, '&nbsp;')}</span></div>`; }).join('')}</div>`;
  };
  V.frac = (n, d, kind) => { // 색칠한 분수 그림: bar | circle
    let b = '';
    if (kind === 'circle') { for (let i = 0; i < d; i++) { const A = -Math.PI / 2 + i * 2 * Math.PI / d, B = -Math.PI / 2 + (i + 1) * 2 * Math.PI / d; b += d === 1 ? `<circle cx="60" cy="60" r="54" fill="${n ? C.y : '#fff'}" stroke="${C.ink}" stroke-width="2"/>` : `<path d="M60 60L${60 + 54 * Math.cos(A)} ${60 + 54 * Math.sin(A)}A54 54 0 ${d === 1 ? 1 : 0} 1 ${60 + 54 * Math.cos(B)} ${60 + 54 * Math.sin(B)}Z" fill="${i < n ? C.y : '#fff'}" stroke="${C.ink}" stroke-width="2"/>`; } return fig(svg(120, 120, b)); }
    const w = 260 / d; for (let i = 0; i < d; i++) b += `<rect x="${3 + i * w}" y="3" width="${w}" height="44" fill="${i < n ? C.y : '#fff'}" stroke="${C.ink}" stroke-width="2"/>`; return fig(svg(266, 50, b));
  };
  V.f = (n, d, whole) => `<span class="f">${whole ? `<i>${whole}</i>` : ''}<span><b>${n}</b><b>${d}</b></span></span>`; // 글 속의 분수

  // ── 시계 · 도형 · 재기 ───────────────────
  V.clock = (h, m, s) => {
    let b = `<circle cx="80" cy="80" r="75" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`; const P = (a, r) => [80 + r * Math.sin(a), 80 - r * Math.cos(a)];
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, [x1, y1] = P(a, 73), [x2, y2] = P(a, i % 5 ? 69 : 65); b += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.ink}" stroke-width="${i % 5 ? 1 : 2.5}"/>`; }
    for (let i = 1; i <= 12; i++) { const [x, y] = P(i * Math.PI / 6, 54); b += T(x, y, i, 15); }
    const hand = (a, r, c, w) => { const [x, y] = P(a, r); return `<path d="M80 80L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
    b += hand(((h % 12) + m / 60) * Math.PI / 6, 32, C.a, 7) + hand((m + (s || 0) / 60) * Math.PI / 30, 48, C.b, 4.5); if (s !== undefined) b += hand(s * Math.PI / 30, 60, '#d33', 1.8);
    return fig(svg(160, 160, b + `<circle cx="80" cy="80" r="5" fill="${C.ink}"/>`));
  };
  V.shape = (k, size) => { // box cyl ball / tri sq rect circle right-tri
    const s = { box: `<path d="M12 34L44 18L92 26L60 44Z" fill="#ffd9a0"/><path d="M12 34L60 44V88L12 76Z" fill="#ffb765"/><path d="M60 44L92 26V68L60 88Z" fill="#f29a3f"/>`, cyl: `<path d="M20 26V76A30 11 0 0 0 80 76V26Z" fill="#8fcdf0"/><ellipse cx="50" cy="26" rx="30" ry="11" fill="#c9e8f9"/>`, ball: `<circle cx="50" cy="50" r="36" fill="#8ed29a"/><ellipse cx="38" cy="36" rx="10" ry="7" fill="#c9efcf"/>`, tri: `<path d="M50 14L90 84H10Z" fill="#ffd3c2"/>`, sq: `<rect x="16" y="16" width="68" height="68" fill="#c9e6f7"/>`, rect: `<rect x="6" y="26" width="88" height="48" fill="#d8efcf"/>`, circle: `<circle cx="50" cy="50" r="36" fill="#ffe59c"/>`, rtri: `<path d="M16 14V84H90Z" fill="#ffd3c2"/><path d="M16 72H28V84" fill="none"/>` }[k];
    return `<svg class="v inl" viewBox="0 0 100 100" width="${size || 84}" height="${size || 84}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" role="img">${s}</svg>`;
  };
  V.row = a => `<div class="row">${a.map(([v, t]) => `<div>${v}${t ? `<small>${t}</small>` : ''}</div>`).join('')}</div>`; // [[그림, 이름], ...]
  V.bars = a => { let b = ''; const col = [C.a, C.b, C.c, C.y]; a.forEach(([t, n], i) => { b += T(4, 20 + i * 36, t, 15, { a: 'start' }) + `<rect x="84" y="${8 + i * 36}" width="${n * 18}" height="24" rx="6" fill="${col[i % 4]}"/>`; }); return fig(svg(90 + Math.max(...a.map(x => x[1])) * 18, a.length * 36 + 6, b)); }; // [[이름, 길이(1~10)]]
  V.areas = a => { let b = '', x = 4; const H = Math.max(...a.map(r => r[2])) * 20; a.forEach(([t, w, h], i) => { b += `<rect x="${x}" y="${4 + H - h * 20}" width="${w * 20}" height="${h * 20}" fill="${['#ffd3c2', '#c9e6f7', '#d8efcf'][i % 3]}" stroke="${C.ink}" stroke-width="2"/>` + T(x + w * 10, H + 18, t, 15); x += w * 20 + 22; }); return fig(svg(x, H + 32, b)); }; // [[이름, 가로칸, 세로칸]]
  V.seg = (k, p, q) => { const y = 26; let b = '', L = k === 'line' || k === 'rayl' ? 6 : 50, R = k === 'line' || k === 'ray' ? 254 : 210; b += `<path d="M${L} ${y}H${R}" stroke="${C.ink}" stroke-width="3"/><circle cx="50" cy="${y}" r="5" fill="${C.a}"/><circle cx="210" cy="${y}" r="5" fill="${C.a}"/>` + T(50, 50, p, 16) + T(210, 50, q, 16); return fig(svg(260, 64, b)); }; // seg 선분 | line 직선 | ray 반직선(p에서 q쪽) | rayl 반직선(q에서 p쪽)
  V.angle = (deg, names) => { const a = deg * Math.PI / 180, x = 60 + 92 * Math.cos(a), y = 116 - 92 * Math.sin(a), n = names || []; let b = `<path d="M${x} ${y}L60 116H164" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`; b += deg === 90 ? `<path d="M60 100H76V116" fill="none" stroke="${C.a}" stroke-width="2.5"/>` : `<path d="M84 116A24 24 0 0 0 ${60 + 24 * Math.cos(a)} ${116 - 24 * Math.sin(a)}" fill="none" stroke="${C.a}" stroke-width="2.5"/>`; if (n[0]) b += T(Math.max(10, x - 12), Math.max(10, y), n[0]) + T(52, 132, n[1]) + T(172, 126, n[2]); return fig(svg(186, 144, b)); }; // names: [위쪽 점, 꼭짓점, 오른쪽 점]
  V.rect = (w, h, tw, th) => fig(svg(w * 20 + 74, h * 20 + 34, `<rect x="6" y="6" width="${w * 20}" height="${h * 20}" fill="#e9f5fc" stroke="${C.ink}" stroke-width="2.5"/>` + T(6 + w * 10, h * 20 + 20, tw || '', 14) + T(w * 20 + 12, 6 + h * 10, th || '', 14, { a: 'start' }))); // 칸 수, 가로 글자, 세로 글자
  V.circ = o => { let b = `<circle cx="80" cy="80" r="70" fill="#fff8df" stroke="${C.ink}" stroke-width="2.5"/>`; if (o.d) b += `<path d="M10 80H150" stroke="${C.b}" stroke-width="3"/>` + T(80, 98, o.d, 15, { f: C.b }); if (o.r) b += `<path d="M80 80L129.5 30.5" stroke="${C.a}" stroke-width="3"/>` + T(o.d ? 90 : 88, 42, o.r, 15, { f: '#c8501f' }); return fig(svg(160, 160, b + `<circle cx="80" cy="80" r="4.5" fill="${C.ink}"/>` + T(68, 68, 'ㅇ', 14))); }; // {r:'반지름 글자', d:'지름 글자'}
  V.ruler = (mm, from) => { from = from || 0; const n = Math.ceil((from + mm) / 10) + 1, w = n * 40 + 20; let b = `<rect x="${10 + from * 4}" y="4" width="${mm * 4}" height="14" rx="4" fill="${C.a}"/><rect x="2" y="24" width="${w - 4}" height="44" rx="5" fill="#fff6d6" stroke="${C.ink}" stroke-width="1.5"/>`; for (let i = 0; i <= n * 10; i++) b += `<path d="M${10 + i * 4} 24v${i % 10 ? (i % 5 ? 8 : 13) : 19}" stroke="${C.ink}" stroke-width="${i % 10 ? 1 : 1.8}"/>` + (i % 10 ? '' : T(10 + i * 4, 56, i / 10, 13)); return fig(svg(w, 70, b)); }; // 막대 길이(mm), 시작 눈금(mm)
  V.jug = (ml, max, step) => { const H = 130, y = v => 12 + H - v / max * H; let b = `<rect x="16" y="${y(ml)}" width="78" height="${12 + H - y(ml)}" fill="#a9dcf5"/><path d="M16 6V142H94V6" fill="none" stroke="${C.ink}" stroke-width="3"/>`; for (let v = step; v <= max; v += step) b += `<path d="M94 ${y(v)}h-14" stroke="${C.ink}" stroke-width="2"/>` + T(100, y(v), v >= 1000 && v % 1000 === 0 ? v / 1000 + ' L' : v + ' mL', 12, { a: 'start' }); return fig(svg(156, 148, b)); };
  V.dial = (g, max, step, unit) => { unit = unit || 'g'; const P = (v, r) => { const a = v / max * 2 * Math.PI; return [80 + r * Math.sin(a), 80 - r * Math.cos(a)]; }; let b = `<circle cx="80" cy="80" r="74" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`; for (let v = 0; v < max; v += step) { const [x1, y1] = P(v, 72), [x2, y2] = P(v, 62), [x, y] = P(v, 48); b += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.ink}" stroke-width="2"/>` + T(x, y, v, 12); } const [x, y] = P(g, 37); return fig(svg(160, 160, b + `<path d="M80 80L${x} ${y}" stroke="#d33" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="80" r="6" fill="${C.ink}"/>` + T(80, 104, unit, 13))); }; // 저울 바늘: 무게, 한 바퀴 무게, 눈금 간격, 단위
  V.balance = (l, r, tilt) => { const d = tilt === 'l' ? 14 : tilt === 'r' ? -14 : 0; return fig(svg(240, 130, `<path d="M120 60L100 122H140Z" fill="#d9d4ea" stroke="${C.ink}" stroke-width="2"/><path d="M30 ${60 + d}L210 ${60 - d}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` + T(50, 36 + d, l, 26) + T(190, 36 - d, r, 26))); }; // tilt: 'l' 왼쪽이 내려감 | 'r' | 없음=수평
  V.picto = (title, rows, big, small, nb, ns) => `<div class="picto"><b class="pt">${title}</b>${V.table(null, rows.map(([n, a, c]) => [n, `<span class="bigp">${big.repeat(a)}</span><span class="smp">${small.repeat(c)}</span>`]))}<small>${big} ${nb} &nbsp; ${small} ${ns}</small></div>`; // [[이름, 큰 그림 수, 작은 그림 수]]
  root.V = V;
})(typeof window !== 'undefined' ? window : globalThis);
