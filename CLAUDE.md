# 악역영애 말포이 — 해리포터 팬 웹 미연시

> 사용자에게 하는 설명 · 보고 · 질문은 언제나 한국어로 씁니다.

## 파일 지도

기능 → 파일. 파일을 옮기거나 새로 만들면 이 표도 고친다.

| 무엇(기능 · 할 일) | 파일 | 핵심 함수 · 위치 |
|---|---|---|
| 화면 틀 · CSS · 스크립트 읽는 순서 · 화면 배율 | `index.html` | 끝의 `<script>` 줄들(story → manifest → stagedata → minigames → profiles → stage → testpath → offline → game), `--u` 배율 `fit` |
| 대본 원본(사건 · 선택지 · 수치) — **대본은 여기서 고친다** | `docs/story/1~7.md` · `docs/plan.md` | plan.md「사건과 선택지」절 머리에 쓰는 법, 게이지 · 엔딩 규칙 |
| 대본 자료(만들어진 것, 직접 고치지 말 것) | `story.js` | `STORY`(학년별 `appear` · `drift` · `events`) — `tools/build_story.py` 가 생성 |
| 게임 진행 · 화면 · 저장 · 엔딩 | `game.js` | 아래 구역 참고 |
| 연출 자료: 배경 · 스프라이트 · 옷 · CG 위치 · 음악 · 날씨 · 크레딧 | `stagedata.js` | `BG_OF` · `BG_LINE` · `SPRITE_OF` · `YOUNG` · `OUTFIT_OF` · `CG_AT` · `CG_LINE` · `CG_LIGHT_OFF` · `CG_MOVE` · `CG_FX` · `ENDING_ART` · `WEATHER` · `BGM_OF_EVENT` · `BGM_OF_BG` · `CREDITS`, 테스트판 `UNLOCK` · 저장 이름 `NS` |
| 무대 그리기: 배경 · 인물 배치 · 입자 · 흔들림 · 효과음 합성 · 배경음악 · 장면 전환 | `stage.js` | `Stage` 안 `setBg` · `sprite` · `place` · `redraw` · `weather` · `hearts` · `pulse` · `bgm` · `openCurtain` · `closeCurtain` |
| 미니게임(타이밍 · 순서 · 주문 · 물약 · 피하기 · 스니치 · 결투) | `minigames.js` | `MINIGAMES` 안 `timing` · `sequence` · `spell` · `potion` · `fullscreen` · `dodge` · `snitch` · `duel` |
| 인물 사전 글 | `profiles.js` | `PROFILES` |
| 진엔딩 최선 선택(테스트 · 도구용) | `testpath.js` | `BEST_PICKS` |
| 있는 그림 목록 · 결투 지팡이 끝 좌표 | `art/manifest.js` | `ART` · `CHARS` — `tools/import_art.py` 가 생성 |
| PWA: 오프라인 저장 · 설치 | `sw.js` · `offline.js` · `manifest.webmanifest` · `files.json` | `sw.js` 의 `VER`(올리면 새 판) · `CORE`, `Offline.status/getAll/clear`, files.json 은 `make_files.py` 가 생성 |
| 테스트판 바로가기(전부 열림) | `test.html` | `index.html?unlock` 으로 넘김 |

### game.js 구역(약 1500줄)

- 머리: 규칙 상수 `RIVALS` · `RIVAL_END` · `ENDINGS` · `ENDING_SCENES` · `EXTRAS`, 엔딩 판정 `ending` · `dead` · `harryMood` · `rivalLine`, 호감 단계 `STAGES` · `stageOf` · `heartView`
- 상태 · 저장: `clamp` · `fresh` · `store` · `SLOTS` · 각종 `*_KEY` · `settings` · `save` · `loadSave` · `markSeen`
- 화면 조각: `el` · `button` · `para` · `log` · `typeOut` · `menuBar` · `screen`, 겹창 `overlay` · `showLog` · `slotPicker`
- 타이틀 · 목록: `titleScreen` · `paged` · `yearPicker` · `pickVersion`(라이트 · 노말 · 하드) · `settingsScreen` · `creditsScreen` · `endingList` · `duelPractice` · `albumScreen` · `replayScene` · `profileScreen`
- 장면 읽기: `openScene` · `typeLine` · `playLines`
- 진행: `advance` · `choose` · `render`(한 걸음 그리기의 중심) · `gaugeReport` · `showChoices` · `gameInScene`(미니게임 끼우기) · `playEnding` · `endScreen`
- 편의: `rollback` · `hideUI` · `quickSave` · `quickLoad`

### 도구(`tools/`, 이 폴더에서 실행)

- `python tools/build_story.py` — docs 대본 → story.js(대본 고친 뒤 꼭)
- `python tools/splice.py 덩어리.md` — 사건 덩어리를 학년 대본에 끼움
- `node tools/check_data.js` — 대본 · 연출 자료 · 그림 목록 맞춤 검사(문제 0 이어야 함)
- `node tools/smoke.js` — 가짜 DOM 에서 무작위로 끝까지 돌리기
- `python tools/balance.py` — 엔딩 분포(엔딩 규칙은 game.js 와 같게)
- `node tools/length.js` · `node tools/cg_length.js` · `node tools/dump_ver.js <판> <학년>` — 분량 · CG 길이 · 한 판 대본 출력
- `<sprite-gen 가상환경 python> tools/import_art.py` · `tools/import_fx.py` — `_source` 원본 → art/ webp + manifest(경로는 파일 머리)
- `python tools/make_files.py` — files.json 다시 만들기
- `*_1202.py` — 12-02 한 번 돌린 수치 · 대본 일괄 수정(다시 돌리지 말 것)

### 자료 폴더(내용은 안 읽어도 됨)

- `art/` — bg · char · cg · cgmove · ending · duel · fx · props · title · ui 그림(webp), `sound/bgm/` — 배경음악 mp3
