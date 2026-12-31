// 학년별 index.html 을 만든다: node tools/pages.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', 'www');
const note = `<p><b>공부 방법</b> 교과서 읽기 → 문제 10개 풀기 → 채점하기 → 틀린 문제 해설 읽기 → 초기화하고 다시 풀기 순서를 권해요.</p><p><b>점수 저장</b> 답과 점수는 지금 쓰는 기기 안에 저장돼요. 인터넷 주소나 PC 파일로 쓸 때는 아래 '기기끼리 이어 풀기'로 다른 기기와 맞출 수 있고, 이때는 답과 점수만 온라인에 저장돼요(이름은 저장하지 않아요). 초기화하면 그 단원의 답과 점수가 지워지고, 지난 점수는 '지난 채점 기록'에 남아요. 앱을 지우거나 인터넷 사용 기록(쿠키·사이트 데이터)을 지우면 점수도 사라져요.</p><p><b>소리</b> 🔊 단추는 기기의 음성 기능을 써요. 소리가 안 나면 기기 설정에서 한국어와 영어 음성(TTS)을 받아 주세요.</p>`;
const G = {
  g1: { key: 'g1', name: '초등 1학년 공부방', hello: '1학년 공부방', pic: '🐥', files: ['kor1', 'kor2', 'math', 'int'], subjects: [{ key: 'kor', name: '국어', icon: '📕', desc: '한글, 낱말, 문장, 그림일기' }, { key: 'math', name: '수학', icon: '🔢', desc: '수, 모양, 덧셈과 뺄셈, 시각' }, { key: 'int', name: '통합교과', icon: '🌱', desc: '바른 생활 · 슬기로운 생활 · 즐거운 생활' }], info: `<p><b>기준</b> 2022 개정 교육과정 1학년 1·2학기 단원 이름과 성취기준에 맞춰 새로 쓴 설명과 문제예요. 학교 교과서 원문은 아니에요.</p>` + note },
  g3: { key: 'g3', name: '초등 3학년 공부방', hello: '3학년 공부방', pic: '🦊', files: ['kor1', 'kor2', 'math1', 'math2', 'sci', 'eng'], subjects: [{ key: 'kor', name: '국어', icon: '📕', desc: '문단, 중심 생각, 국어사전' }, { key: 'math', name: '수학', icon: '📐', desc: '곱셈, 나눗셈, 분수, 도형' }, { key: 'sci', name: '과학', icon: '🔬', desc: '힘, 생물, 물질, 바다, 소리' }, { key: 'eng', name: '영어', icon: '🔤', desc: '알파벳, 인사, 쉬운 대화' }], info: `<p><b>기준</b> 2022 개정 교육과정 3학년 1·2학기 성취기준에 맞춰 새로 쓴 설명과 문제예요. 학교 교과서 원문은 아니에요. 수학·과학·영어는 학교마다 교과서 출판사가 달라 단원 이름이나 순서가 조금 다를 수 있어요. 특히 영어는 여러 교과서에서 함께 다루는 주제로 묶었어요.</p>` + note },
};
for (const [k, g] of Object.entries(G)) fs.writeFileSync(path.join(R, k, 'index.html'), `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${g.name}</title><link rel="stylesheet" href="../common/style.css"></head>
<body class="${k}"><header id="top"><button type="button" id="back" aria-label="뒤로" hidden>←</button><b id="title"></b></header><main id="main"></main>
<div id="modal" role="dialog" aria-modal="true" hidden><div><p id="mt"></p><div><button type="button" id="no"></button><button type="button" id="yes"></button></div></div></div>
<script>window.UNITS=[];window.GRADE=${JSON.stringify(g)};</script><script src="../common/visual.js"></script>
${g.files.map(f => `<script src="${f}.js"></script>`).join('')}<script src="../common/sync-config.js"></script><script src="../common/app.js"></script></body></html>
`);
