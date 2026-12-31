# 초등 공부방 (1학년 앱 · 3학년 앱)

교과서 + 문제집 + 해설 앱 두 개의 원본입니다. 안드로이드(휴대폰·갤럭시탭), PC, 아이패드용을 모두 여기서 만듭니다. 인터넷 없이 동작합니다.

**바로 쓰기: https://limdaejin-agent.github.io/kids-study/**

- `www/common` 화면·채점·저장, `www/g1` 1학년 내용, `www/g3` 3학년 내용
- `tools/WRITING.md` 단원 쓰는 규칙
- 내용 검사: `node tools/check.js www/g1/*.js`, `node tools/check.js www/g3/*.js`

## 다시 만들기 (Git Bash)

```bash
export JAVA_HOME=$(cygpath -w ~/.claude/skills/python-edu-app/tools/jdk)
cd ~/Desktop/Kids_Study/android
./gradlew --offline assembleG1Release   # 1학년
./gradlew --offline assembleG3Release   # 3학년
```

결과: `android/app/build/outputs/apk/g1/release/`, `.../g3/release/`

업데이트할 때는 `android/app/build.gradle`의 versionCode를 1씩 올립니다.

## PC·아이패드용 만들기

`node tools/pages.js` (안내 글이나 과목 목록을 고쳤을 때) → `node tools/web.js`

- `dist/pc/g1.html`, `g3.html` PC용. 파일 하나만 있으면 열립니다.
- `docs/` 인터넷 주소로 쓰는 웹앱(GitHub Pages가 이 폴더를 보여 줍니다). 열고 '홈 화면에 추가'를 누르면 앱처럼 쓰고, 인터넷이 없어도 열립니다.
- 기기끼리 이어 풀기: `db/sync.sql`을 Supabase에서 한 번 실행하고, 주소와 **공개용** 키를 `www/common/sync-config.js`에 넣은 뒤 다시 만듭니다. 비밀 키는 넣지 않습니다.
- 화면 크기: 760px부터 태블릿 배치, 가로 1000px(또는 1300px)부터 좌우 두 쪽 보기.

## 주의

`android/signing/`의 서명 키를 지우거나 공개하지 마세요. 없어지면 기존 앱 위에 업데이트할 수 없고,
앱을 지우고 다시 설치해야 해서 아이의 점수 기록이 사라집니다.
