// 악역영애 말포이 — 텍스트판. 대본은 story.js(= docs/plan.md 에서 생성), 미니게임은 minigames.js.
// 엔딩 규칙은 tools/balance.py 와 같게 둘 것.
// 게이지: 의심(가문) · 호감(해리) · 헤르미온느 · 지니 · 초(해리와의 관계) · 볼드모트(의심). 시작 값은 학년의 appear
const RIVALS = ["헤르미온느", "지니", "초"];
const RIVAL_END = 55; // 라이벌 엔딩: 라이벌이 호감보다 높고 이 값 이상 — balance.py 와 같게
const RIVAL_MARGIN = 10; // 라이벌이 호감과 이만큼 이내면 엇갈린 마음 — balance.py 와 같게
const DEBUG = location.search.includes("debug");
const KEY = NS + "-save";
const SEEN_KEY = NS + "-endings";
const NUM = "①②③④⑤";
const BEAT = "abcde";

const steps = [];
STORY.forEach((c, ci) => {
  steps.push({ k: "chap", ci });
  c.events.forEach((e, ei) => e.beats.forEach((b, bi) => steps.push({ k: "ev", ci, ei, bi })));
  if (ci < STORY.length - 1) steps.push({ k: "yearend", ci });
});
steps.push({ k: "end" });

const STARS = [];
STORY.forEach((c) => c.events.forEach((e) => e.beats.forEach((b, bi) => b.choices.forEach((ch, i) => {
  if (ch.star) STARS.push([e.id + BEAT[bi], i]);
}))));

// [이름, 등급] — 목록 순서 = 엔딩 목록 순서
const ENDINGS = {
  "진엔딩": ["운명을 바꾼 아이", "진엔딩"], "해리": ["해리 엔딩", "성공"], "사랑의 도피": ["사랑의 도피", "성공"], "생존": ["생존 엔딩", "보통"],
  "엇갈린 마음 · 헤르미온느": ["엇갈린 마음 · 헤르미온느", "실패"], "엇갈린 마음 · 지니": ["엇갈린 마음 · 지니", "실패"], "엇갈린 마음 · 초": ["엇갈린 마음 · 초", "실패"],
  "원작 몰락": ["말포이의 길", "실패"], "철천지원수": ["철천지원수", "실패"], "가문 파탄": ["가문 파탄", "실패"], "처형": ["처형", "실패"],
};

// 엔딩 장면(11-29): 엔딩마다 장면 몇 개를 대사로 재생 → THE END 카드. 장면 = { 제목, 배경, 그림(ENDING_ART 키, 없으면 인물이 보임), 줄 }
// 줄: 글 · [말한 사람, 대사, 표정] · { t, when(p, g) } (고른 기록 · 게이지로 나올지)
const MORNING = "전투가 끝난 아침";
const ENDING_SCENES = {
  "진엔딩": [
    { title: MORNING, bg: "great_hall_ruined", art: "진엔딩", lines: [
      "전투가 끝난 아침. 깨진 창으로 들어온 햇빛이 대연회장 바닥의 돌가루 위에 길게 눕는다.",
      "누군가 드라코니아의 이름을 부른다. 돌아보기도 전에 어머니가 먼저 달려와 그녀를 끌어안는다. 아버지는 한 걸음 늦게, 그러나 끝까지 와서 두 사람을 함께 감싼다.",
      ["어머니", "……살아 있구나. 살아 있어.", "sad"],
      ["아버지", "말포이는 우는 걸 들키지 않는다. ……그러니 다들 보지 마라."],
      "그 옆에 해리가 서 있다. 안경 한쪽 알이 깨져 있다.",
      ["해리", "말포이 씨. 따님이 저를 몇 번이나 살렸어요.", "smile"],
      ["아버지", "……포터. 그 얘기는 나중에 하지. 차라도 마시면서."],
      "누구도 예언하지 못한 아침이다. 매번 드라코니아는 정해져 있던 길 대신 다른 길을 골랐고, 마지막에는 해리 옆에 섰다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 재판", bg: "courtroom", lines: [
      "전쟁이 끝나고 석 달. 마법부 지하 재판정에 말포이 가 세 사람이 나란히 앉는다.",
      "증인석에 해리가 선다. 방청석이 웅성거린다. 포터가 말포이 편을 든다고.",
      ["해리", "마지막 밤에 말포이 가는 우리 편에 섰습니다. 저는 그 자리에 있었어요. 저를 몇 번이나 살린 사람도 이 집 딸이고요.", "serious"],
      ["아버지", "……포터 군. 그건 굳이 말하지 않아도 되는 부분이네."],
      ["어머니", "루시우스. 고맙다고 하세요.", "smile"],
      ["아버지", "…………고맙네."],
      { who: "대부", t: "증인으로 하나 덧붙이지. 그 아이는 내가 가르친 학생 중 가장 성가신 아이였다. 그리고 가장 옳았다.", when: (p) => p["7-10b"] === 0 },
      "판결은 짧았다. 벌금은 무거웠지만, 아즈카반이라는 말은 끝내 나오지 않았다.",
    ] },
    { casual: true, outfit: { draconia: "outfit_adult_draconia_dinner", harry: "outfit_harry_party" }, title: "그 뒤의 일 · 1년 뒤 크리스마스", bg: "manor_drawing_room", lines: [
      "1년 뒤 크리스마스. 말포이 저택 만찬 식탁에 처음으로 자리가 하나 더 놓인다.",
      ["해리", "……포크가 왜 네 개야?", "surprised"],
      ["드라코니아", "바깥쪽부터 써. 아버지가 보고 계셔.", "smirk"],
      ["아버지", "포터 군. 오러 훈련은 할 만한가."],
      ["해리", "네. 어제는 교관을 무장해제시켰어요.", "smile"],
      ["아버지", "……그 주문은 내 딸에게 배웠겠지."],
      ["어머니", "드라코니아, 성 뭉고 일은 어떠니?", "smile"],
      ["드라코니아", "좋아요. 무언가를 부수는 일보다 고치는 일이 훨씬 제게 맞아요.", "smile"],
      { who: "시리우스", t: "(벽난로 불길 속 얼굴로) 루시우스! 내 대자 접시에 칠면조 다리 하나 더!", when: (p) => p["5-20c"] === 1 || p["5-20d"] === 0 },
      { who: "아버지", t: "……블랙. 우리 집 벽난로에서 당장 나가게.", face: "angry", when: (p) => p["5-20c"] === 1 || p["5-20d"] === 0 },
      { t: "왼팔의 덴 자국은 끝내 지워지지 않았다. 드라코니아는 그 팔의 소매를 걷고 다니고, 해리는 가끔 그 자국을 손끝으로 쓸어 본다.", when: (p) => p["7-13b"] === 1 },
      "딱총나무 지팡이는 덤블도어의 무덤 곁에 잠들었다. 그 지팡이의 마지막 주인이 누구였는지는 두 사람만 안다.",
      "만찬이 끝날 무렵, 아버지가 아무도 모르게 해리의 잔에 저택에서 가장 좋은 포도주를 따른다.",
    ] },
    { casual: true, outfit: { draconia: "outfit_adult_draconia_dinner", harry: "outfit_harry_party" }, title: "그날 밤", bg: "manor_drawing_room", art: "1년 뒤 · 크리스마스 밤", lines: [
      "만찬이 끝나고 다들 잠자리에 든 뒤. 벽난로 앞에 담요 한 장, 코코아 두 잔.",
      ["해리", "……너희 집 크리스마스, 생각보다 따뜻하다.", "smile"],
      ["드라코니아", "'생각보다'는 빼.", "smirk"],
      "둘은 그대로 잠이 든다. 새벽에 내려온 어머니가 담요를 한 장 더 덮어 주고, 아무 말 없이 불을 지핀다.",
    ] },
    { casual: true, title: "그 봄 · 호숫가", bg: "black_lake", art: "1년 뒤 · 청혼", lines: [
      "이듬해 봄, 해가 지는 호숫가. 멀리 성이 보이는 그 자리다.",
      "해리가 갑자기 무릎을 꿇는다. 손에 작은 상자가 들려 있다.",
      ["해리", "말포이. ……아니, 드라코니아. 이번엔 내가 먼저 말할게.", "blush"],
      ["드라코니아", "……바보. 대답은 정해져 있잖아.", "sad"],
      "드라코니아가 울면서 웃는다. 반지는 조금 컸고, 해리는 다음 날 그걸 고치러 다이애건 앨리를 세 번 오갔다.",
    ] },
    { title: "19년 후", bg: "platform", art: "해리", lines: [
      "19년 후, 킹스 크로스 9와 3/4 승강장. 붉은 기관차가 증기를 내뿜고, 부엉이 새장들이 덜컹거린다.",
      "드라코니아 포터가 아이들의 목도리를 고쳐 매 준다. 초록과 빨강이 섞인 목도리다. 막내의 이름은 세베루스다.",
      ["드라코니아", "슬리데린이든 그리핀도르든, 모자가 고르는 게 아니야. 네가 고르는 거야.", "smile"],
      ["해리", "……그거 내가 하려던 말인데.", "smile"],
      ["드라코니아", "늦었잖아. 늘 그렇듯이.", "smirk"],
      "승강장 건너편에서 루시우스 말포이가 어색하게, 그러나 분명히 고개를 끄덕인다.",
    ] },
  ],
  "해리": [
    { title: MORNING, bg: "great_hall_ruined", art: "해리 아침", lines: [
      "전투가 끝난 아침. 대연회장에는 산 사람과 죽은 사람이 나란히 누워 있다.",
      "해리가 사람들 사이를 헤치고 온다. 누군가를 찾는 얼굴이다. 그리고, 찾았다.",
      ["해리", "……여기 있었구나.", "smile"],
      ["드라코니아", "어디 가겠어. 넌 또 죽은 척이나 하고.", "smirk"],
      ["해리", "다시는 안 그럴게.", "sad"],
      ["드라코니아", "……약속했어. 이번엔 지켜.", "blush"],
      "해리가 드라코니아의 이마에 이마를 댄다. 주변의 소란이 멀어진다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 재판", bg: "courtroom", lines: [
      "전쟁이 끝나고 석 달. 마법부 지하 재판정. 말포이 가 세 사람이 피고석에 앉는다.",
      "드라코니아는 증인석의 해리를 본다. 해리는 긴장하면 늘 귀를 만진다. 지금도.",
      ["해리", "드라코니아는 마지막 밤에 제 옆에 있었습니다. 그게 전부예요. 그거면 충분하잖아요.", "serious"],
      ["어머니", "……저 아이, 말을 참 짧게 하는구나.", "smile"],
      ["드라코니아", "늘 그래요. 중요한 말일수록.", "blush"],
      { who: "대부", t: "포터의 증언은 늘 그렇듯 엉성하군. 다만 이번만은 틀린 데가 없다.", when: (p) => p["7-10b"] === 0 },
      "말포이 가는 가문을 지켰다. 마지막 밤에 딸이 어느 편에 섰는지가, 가문을 구했다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 저택의 손님", bg: "manor_drawing_room", lines: [
      "아버지는 1년 동안 포터라는 이름을 입에 올리지 않았다. 2년째 크리스마스에, 만찬 식탁에 자리 하나를 더 놓으라고 했다.",
      ["해리", "안녕하세요, 말포이 씨. 초대해 주셔서……", "blush"],
      ["아버지", "초대한 적 없네. 자리가 하나 남았을 뿐이지."],
      ["어머니", "그 자리를 놓으라고 한 게 이이랍니다, 포터 군.", "smile"],
      ["아버지", "나르시사.", "angry"],
      ["드라코니아", "……아버지, 귀 빨개지셨어요.", "smirk"],
      { who: "도비", t: "해리 포터 님! 도비가 말포이 저택에 다시 왔어요! 이번엔 손님으로요!", when: (p) => p["7-07b"] === 0 },
      "드라코니아는 치유사가, 해리는 오러가 되었다. 둘은 일주일에 세 번 싸우고, 네 번 화해한다.",
    ] },
    { casual: true, title: "그해 여름 · 바닷가", bg: "grounds_day", art: "1년 뒤 · 여름 바닷가", lines: [
      "그해 여름, 둘은 처음으로 마법이 하나도 없는 머글 바닷가에 간다.",
      ["드라코니아", "포터! 물이 왜 이렇게 차가워! 데우는 주문 없어?", "surprised"],
      ["해리", "여긴 머글 바다야. 그냥 차가운 거야.", "smile"],
      "드라코니아가 물을 한 움큼 떠서 해리에게 뿌린다. 그날 둘은 해가 질 때까지 젖은 채로 웃었다.",
    ] },
    { casual: true, title: "비 오는 날", bg: "magic_alley", art: "1년 뒤 · 우산 하나", lines: [
      "가을비가 쏟아지는 저녁. 우산은 하나뿐이다. 언젠가도 그랬다.",
      ["드라코니아", "……또 네 쪽 어깨만 젖고 있잖아.", "smirk"],
      ["해리", "들켰네.", "smile"],
      ["드라코니아", "5학년 때도 알고 있었어. 모른 척해 준 거야.", "blush"],
      "해리가 우산을 조금 더 기울인다. 이번에는 드라코니아도 모른 척하지 않고, 그 팔에 바짝 붙는다.",
    ] },
    { title: "19년 후", bg: "platform", art: "해리", lines: [
      "19년 후, 킹스 크로스 9와 3/4 승강장. 드라코니아는 아이들의 목도리를 고쳐 매 주고, 해리가 그 옆에서 웃는다.",
      ["해리", "긴장돼? 아빠도 처음엔 그랬어. 기차에서 엄청 거만한 애를 만났거든.", "smile"],
      ["드라코니아", "그 애가 먼저 손을 내밀었잖아. 기억 안 나?", "smirk"],
      "승강장 건너편에서 루시우스 말포이가 어색하게, 그러나 분명히 고개를 끄덕인다.",
    ] },
  ],
  "사랑의 도피": [
    { title: MORNING, bg: "great_hall_ruined", art: "사랑의 도피 아침", lines: [
      "전투가 끝난 아침. 환호 속에서 드라코니아는 말포이 가 쪽을 보지 않는다. 그쪽도 이쪽을 보지 않는다.",
      "아버지는 이미 알고 있었다. 딸이 어느 편에 섰는지, 그리고 누구 때문인지.",
      ["해리", "……같이 가자. 어디든."],
      ["드라코니아", "말포이라는 이름 없이도 날 받아 줄 데가 있을까.", "sad"],
      ["해리", "난 이모네 계단 밑 벽장에서 자랐어. 이름 같은 건 아무래도 돼.", "smile"],
      "드라코니아가 웃는다. 울면서 웃는다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 고드릭 골짜기", bg: "muggle_street", lines: [
      "둘은 그해 여름, 고드릭 골짜기의 작은 집으로 들어갔다. 지붕이 새고, 부엌 문이 잘 닫히지 않는 집이었다.",
      ["해리", "레파로! ……어, 지붕이 아니라 양동이가 고쳐졌네.", "surprised"],
      ["드라코니아", "비켜. 말포이는 지붕 하나 못 고치는 집에서 자라지 않았어.", "smirk"],
      "주문 한 번에 지붕이 새것처럼 반짝인다. 해리가 박수를 친다. 드라코니아는 고개를 돌린다. 귀가 빨갛다.",
      "저택에서는 편지가 오지 않았다. 드라코니아는 한동안 부엉이 소리가 날 때마다 창가로 갔다.",
      ["해리", "……기다리는 편지 있어?"],
      ["드라코니아", "아니. 그냥 바람 소리야.", "sad"],
      "해리는 더 묻지 않는다. 대신 그날 밤, 창가에 부엉이용 물그릇을 하나 놓아 둔다.",
    ] },
    { casual: true, title: "어느 아침", bg: "muggle_street", art: "1년 뒤 · 오두막 아침", lines: [
      "고드릭 골짜기의 작은 집에서 맞는 1년째 아침. 커피는 이제 드라코니아가 내린다.",
      ["해리", "……그 셔츠, 내 거 아니야?"],
      ["드라코니아", "이 집에 네 거 내 거가 어디 있어.", "smirk"],
      "신문 너머로 해리가 웃는다. 저택에서는 아무도 그녀에게 커피 내리는 법을 가르쳐 주지 않았다. 이제는 둘이 마실 만큼은 안다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 일요일 점심", bg: "burrow", lines: [
      "일요일마다 둘은 버로우의 점심에 불려 간다. 위즐리 부인은 드라코니아의 접시를 늘 두 번 채운다.",
      ["론", "말포이가 우리 집 부엌에 앉아 있는 게 아직도 꿈 같아.", "surprised"],
      { who: "헤르미온느", t: "론, 3년째야. 이제 익숙해질 때도 됐잖아.", face: "smile", when: (p) => p["7-06a"] === 2 },
      { who: "지니", t: "드라코니아, 다음 경기 보러 와. 이번엔 진짜로 이길 테니까!", face: "smile", when: (p) => p["7-09a"] === 0 },
      ["드라코니아", "……이 소스, 레시피 알려 주실 수 있어요?", "blush"],
      "위즐리 부인이 눈물이 그렁그렁해서 레시피를 세 장이나 적어 준다. 저택에서는 아무도 그녀에게 요리를 가르쳐 준 적이 없었다.",
    ] },
    { title: "19년 후", bg: "platform", art: "사랑의 도피", lines: [
      "말포이라는 이름을 내려놓은 지 19년. 해리 옆에 선 드라코니아에게 저택의 편지는 한 통도 오지 않았다.",
      "그래도 그녀는 웃는다. 기차가 떠날 때까지 해리의 손을 놓지 않는다.",
      "승강장 건너편 기둥 그늘에 은빛 머리의 여자가 서 있다가 사라진다. 어머니였는지, 드라코니아는 끝내 묻지 않았다.",
    ] },
  ],
  "생존": [
    { title: MORNING, bg: "great_hall_ruined", art: "생존 아침", lines: [
      "전투가 끝난 아침. 말포이 가 세 사람은 대연회장 구석에 모여 앉아 있다. 살아 있다. 그거면 됐다.",
      "해리가 지나가다 멈춘다.",
      ["해리", "말포이. ……고마웠어. 여러 번."],
      ["드라코니아", "갚은 거야. 빚지고는 못 사는 성격이라."],
      ["해리", "그럼 이제 비긴 거네.", "smile"],
      "해리가 그리핀도르 쪽으로 돌아간다. 거기에는 해리를 기다리는 사람이 있다.",
      ["어머니", "……괜찮니?"],
      ["드라코니아", "네. 정말로요.", "smile"],
    ] },
    { casual: true, title: "그 뒤의 일 · 재판", bg: "courtroom", lines: [
      "재판정에서 말포이 가는 벌금과 감시를 받았다. 모두가 예상한 것보다 훨씬 가벼운 값이었다.",
      ["아버지", "……살아남았군. 우리 셋 다."],
      ["어머니", "그 애 덕분이에요, 루시우스. 당신도 알잖아요.", "sad"],
      ["아버지", "…………알고 있네."],
      "아버지는 그날 처음으로, 딸의 어깨에 손을 얹은 채 재판정을 나섰다.",
    ] },
    { title: "그 뒤의 일 · 마지막 학년", bg: "library", lines: [
      "다음 해 9월, 드라코니아는 학교로 돌아가 마지막 한 해를 마친다. 해리도 돌아왔다.",
      ["해리", "말포이, 이 문제 좀. 마법약은 아직도 모르겠어."],
      ["드라코니아", "6년을 배우고도? 대부님이 들으시면 우실 거야.", "smirk"],
      { who: "대부", t: "울지 않는다. 다만 포터의 점수를 깎을 뿐이지.", when: (p) => p["7-10b"] === 0 },
      ["해리", "……고마워. 늘.", "smile"],
      ["드라코니아", "친구 좋다는 게 뭐야.", "smile"],
      "그 뒤로 둘은 가끔 카드를 주고받는다. 생일과 크리스마스에. 둘 다 끝에 「친구가」라고 적는다.",
    ] },
    { title: "19년 후", bg: "platform", art: "생존", lines: [
      "19년 후, 킹스 크로스 9와 3/4 승강장.",
      "승강장에서 손을 흔드는 해리 옆에는 다른 사람이 서 있다. 드라코니아는 고개를 한 번 까딱하고 돌아선다.",
      "살아남았다. 가문도, 자신도. 그걸로 충분하다고, 드라코니아는 생각하기로 한다.",
    ] },
  ],
  "엇갈린 마음 · 헤르미온느": [
    { title: MORNING, bg: "great_hall_ruined", art: "엇갈린 마음 · 헤르미온느 아침", lines: [
      "전투가 끝난 아침. 무너진 단상 계단에 해리가 주저앉자, 헤르미온느가 말없이 옆에 앉아 어깨를 내준다.",
      ["해리", "헤르미온느, 너 없었으면 난……"],
      ["헤르미온느", "알아. 그러니까 이제 좀 자.", "smile"],
      "드라코니아는 부서진 기둥 뒤에서 그걸 본다. 들고 온 물병을 쥔 채, 들어갈 자리가 없다.",
      "해리는 분명 드라코니아를 좋아했다. 다만 그보다 조금 더 오래, 조금 더 가까이 곁에 있던 사람이 있었다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 성 뭉고", bg: "hospital_wing", lines: [
      "드라코니아는 성 뭉고 병원의 치유사가 되었다. 혼자 사는 작은 집과 병원 사이를 오가는 날들이다.",
      "어느 겨울, 오러 훈련에서 팔을 다친 해리가 실려 온다. 헤르미온느가 따라 들어온다.",
      ["해리", "……말포이? 여기서 일해?", "surprised"],
      ["드라코니아", "가만있어. 뼈 붙이는 중이야. 2학년 때처럼 통째로 없어지고 싶지 않으면.", "smirk"],
      ["헤르미온느", "고마워, 드라코니아. ……진심으로.", "smile"],
      ["드라코니아", "치료비는 창구에 내. 고맙다는 말은 안 받아."],
      { who: "헤르미온느", t: "그럼 다음 주에 차 마시러 와. 그건 거절 못 하게 할 거야.", face: "smile", when: (p) => p["7-06a"] === 2 },
      "둘이 나가고 나서야, 드라코니아는 붕대를 감던 손이 떨리고 있었다는 걸 안다.",
    ] },
    { title: "19년 후", bg: "platform", art: "엇갈린 마음 · 헤르미온느", lines: [
      "19년 후 승강장. 해리 옆에는 헤르미온느가 서 있다. 드라코니아는 웃으며 손을 흔든다. 조금 늦게.",
      ["헤르미온느", "말포이! 이번 학기 학부모 회의, 너도 올 거지?", "smile"],
      ["드라코니아", "……당연하지, 그레인저.", "smile"],
    ] },
  ],
  "엇갈린 마음 · 지니": [
    { title: MORNING, bg: "great_hall_ruined", art: "엇갈린 마음 · 지니 아침", lines: [
      "전투가 끝난 아침. 붉은 머리 가족들 사이를 뚫고 지니가 달려와 해리의 목을 끌어안는다.",
      ["지니", "살아 있었어. 살아 있었잖아, 이 바보야!", "sad"],
      ["해리", "……응. 돌아왔어.", "smile"],
      "드라코니아는 부서진 기둥 뒤에서 그걸 본다. 내밀려던 손을 망토 속으로 거둔다. 한 걸음 늦었다.",
      "해리는 분명 드라코니아를 좋아했다. 다만 버로우의 부엌에는, 언제나 해리의 자리를 비워 두는 사람이 있었다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 경기장", bg: "quidditch_pitch", lines: [
      "드라코니아는 치유사가 되었다. 어쩌다 보니 퀴디치 팀의 전속 치유사다. 지니 위즐리가 뛰는 팀이다.",
      ["지니", "말포이, 손목 좀 봐 줘. 또 블러저 맞았어.", "sad"],
      ["드라코니아", "막을 생각은 안 하고 몸으로 받으니까 그렇지.", "smirk"],
      "관중석 맨 앞줄에 해리가 앉아 있다. 지니가 골을 넣을 때마다 제일 먼저 일어난다.",
      ["지니", "……해리 얘기, 너랑은 해도 돼?"],
      ["드라코니아", "해. 이제 아무렇지 않아.", "smile"],
      "거짓말이다. 그래도 반쯤은, 정말이 되어 가고 있다.",
      { t: "경기가 끝나면 지니는 늘 드라코니아를 끌고 버로우로 간다. 거절해도 소용없다.", when: (p) => p["7-09a"] === 0 },
    ] },
    { title: "19년 후", bg: "platform", art: "엇갈린 마음 · 지니", lines: [
      "19년 후 승강장. 해리 옆에는 지니가 서 있다. 드라코니아는 웃으며 손을 흔든다. 조금 늦게.",
      ["지니", "말포이, 우리 애가 너희 애랑 같은 칸에 탄대!", "smile"],
      ["드라코니아", "잘됐네. 체스는 우리 애한테 배우라고 해.", "smirk"],
    ] },
  ],
  "엇갈린 마음 · 초": [
    { title: MORNING, bg: "great_hall_ruined", art: "엇갈린 마음 · 초 아침", lines: [
      "전투가 끝난 아침. 깨진 창가에서 초가 소매로 해리의 뺨에 묻은 그을음을 닦아 준다.",
      ["초", "……얼굴이 엉망이야.", "smile"],
      ["해리", "너도.", "blush"],
      "두 사람이 동시에 웃는다. 4학년 무도회에서 못다 한 웃음이다.",
      "드라코니아는 그 손끝을 보다가, 돌아선다.",
      "해리는 분명 드라코니아를 좋아했다. 다만 첫사랑이라는 건, 생각보다 오래 남는 법이었다.",
    ] },
    { casual: true, title: "그 뒤의 일 · 찻집", bg: "tea_shop", lines: [
      "드라코니아는 치유사가 되었다. 일요일 오후마다 호그스미드 찻집의 창가 자리에 혼자 앉는다.",
      "어느 일요일, 문에 달린 종이 울리고 해리와 초가 들어온다. 셋 다 그 자리를 알아본다.",
      ["초", "……드라코니아? 같이 앉아도 될까?", "smile"],
      ["드라코니아", "찻집 자리에 주인이 어디 있어. 앉아."],
      ["해리", "여기, 5학년 때 비 오던 날 왔던 데잖아.", "smile"],
      ["드라코니아", "기억 안 나.", "smirk"],
      "다 기억난다. 우산이 하나뿐이었던 날까지. 드라코니아는 찻잔으로 얼굴을 가린다.",
    ] },
    { title: "19년 후", bg: "platform", art: "엇갈린 마음 · 초", lines: [
      "19년 후 승강장. 해리 옆에는 초가 서 있다. 드라코니아는 웃으며 손을 흔든다. 조금 늦게.",
    ] },
  ],
  "원작 몰락": [
    { title: MORNING, bg: "great_hall_ruined", art: "원작 몰락 아침", lines: [
      "전투가 끝난 아침. 환호는 대연회장 한가운데에 있고, 말포이 가는 그 가장자리에 있다.",
      "아무도 이쪽을 보지 않는다. 해리도.",
      ["아버지", "……가자. 여기는 우리 자리가 아니다."],
      "드라코니아는 마지막으로 대연회장을 돌아본다. 일곱 해 동안 몇 번이나, 다른 길이 있었던 것 같다.",
    ] },
    { title: "19년 후", bg: "platform", art: "원작 몰락", lines: [
      "19년 후 승강장. 드라코니아는 해리에게 고개만 까딱하고 지나간다.",
      "말포이 가는 예전 같지 않다. 모든 걸 바꿀 기회가 있었다는 건, 아무도 모른다.",
    ] },
  ],
  "철천지원수": [
    { title: "학년이 끝나는 날", bg: "platform", lines: [
      "학년이 끝나는 날. 호그와트 급행 앞에서 해리가 걸음을 멈춘다.",
      ["해리", "다시는 말 걸지 마, 말포이.", "angry"],
      "해리가 등을 돌린다. 드라코니아는 뭐라고 받아치려다 입을 다문다. 할 말이 하나도 남아 있지 않다.",
    ] },
    { title: "그 뒤", bg: "platform", art: "철천지원수", lines: [
      "그 뒤로 남은 학년들은 어느 해보다도 길고 차가웠다.",
    ] },
  ],
  "가문 파탄": [
    { title: "그날 밤", bg: "manor_study", lines: [
      "부엉이 한 마리가 저택에 닿았다. 편지에는 드라코니아가 포터와 어울려 다닌다는 이야기가, 날짜와 장소까지 적혀 있었다.",
      ["아버지", "변명해 보거라.", "angry"],
      ["드라코니아", "……아버지."],
      ["아버지", "말포이는 변명하지 않는다. 그렇게 가르쳤을 텐데."],
      ["어머니", "루시우스, 제발……", "sad"],
      "아버지가 모든 걸 알아 버렸다.",
    ] },
    { title: "그 뒤", bg: "manor_study", art: "가문 파탄", lines: [
      "그날 밤 드라코니아 말포이라는 이름은 저택에서, 그리고 가계도에서 지워졌다.",
    ] },
  ],
  "처형": [
    { title: "말포이 저택", bg: "manor_drawing_room_dark", lines: [
      "말포이 저택 응접실. 긴 탁자의 끝자리가 오늘따라 차갑다.",
      ["그분", "말포이의 딸. 네 아비보다 영리하다고 들었다만."],
      ["그분", "……포터의 냄새가 나는구나."],
      ["이모", "꼬마 조카, 내가 말했잖니. 그분은 다 아신다고.", "smirk"],
      ["어머니", "……안 돼.", "sad"],
      "그분은 처음부터 알고 있었다는 듯 웃었다.",
    ] },
    { title: "그 뒤", bg: "manor_drawing_room_dark", art: "처형", lines: [
      "말포이 저택 응접실의 긴 탁자 위로 초록빛이 번쩍였다. 그 뒤로 드라코니아를 본 사람은 없다.",
    ] },
  ],
};

// 원작에서 죽거나 멀어지는 사람을 바꿨으면, 실패 엔딩이 아닐 때 끝에 한 줄씩 붙는다
const EXTRAS = [
  [(p) => p["7-10b"] === 0, "그 이름을 들은 대부는 못마땅한 얼굴로, 그러나 끝까지 승강장을 떠나지 않는다."],
  [(p) => p["5-20c"] === 1 || p["5-20d"] === 0, "시리우스가 아이들을 오토바이에 태워 주겠다고 했다가 드라코니아에게 혼나고 있다."],
  [(p) => p["7-07b"] === 0, "도비는 오늘도 포터 가의 부엌에서, 아무도 시키지 않은 양말을 뜨고 있다."],
  [(p) => p["7-06a"] === 2, "헤르미온느가 드라코니아에게 팔짱을 끼고 수다를 떤다. 론은 아직도 그 광경이 낯설다."],
  [(p) => p["7-09a"] === 0, "지니가 드라코니아의 막내를 번쩍 안아 올린다. \"이모라고 불러!\""],
];

const dead = (g) => (g["의심"] ?? 0) >= 100 || (g["볼드모트"] ?? 0) >= 100;
const starsOk = () => STARS.every(([k, i]) => st.picks[k] === i);

function ending(g) {
  if ((g["의심"] ?? 0) >= 100) return "가문 파탄";
  if ((g["볼드모트"] ?? 0) >= 100) return "처형";
  if (g["호감"] <= 0) return "철천지원수";
  // 12-02 사용자: 라이벌 엔딩이 해리 호감(연인)과 묶인 게 이상함 → 해리 마음이 라이벌에게 더 기울면(라이벌 > 호감 · RIVAL_END 이상)
  const top = RIVALS.reduce((a, b) => ((g[b] ?? 0) > (g[a] ?? 0) ? b : a));
  if ((g[top] ?? 0) > g["호감"] && (g[top] ?? 0) >= RIVAL_END) return "엇갈린 마음 · " + top;
  if (g["호감"] >= 80) {
    if (starsOk() && g["호감"] >= 90 && g["의심"] <= 50 && (g["볼드모트"] ?? 0) <= 50) return "진엔딩";
    return g["의심"] <= 50 ? "해리" : "사랑의 도피";
  }
  return g["호감"] < 30 ? "원작 몰락" : "생존";
}

function harryMood(h) {
  if (h <= 0) return "해리는 이제 드라코니아를 보지도 않는다.";
  if (h < 30) return "해리는 복도에서 마주치면 눈을 피한다.";
  if (h < 55) return "해리가 가끔 인사를 받아 준다.";
  if (h < 80) return "해리가 먼저 말을 걸어 온다.";
  return "기차역에서, 해리는 드라코니아가 보이지 않을 때까지 손을 흔든다.";
}

function rivalLine(g) {
  const top = RIVALS.filter((r) => r in g).sort((a, b) => g[b] - g[a])[0];
  if (!top || g[top] < g["호감"] - 10) return null;
  return {
    "지니": "해리가 웃을 때, 그 옆에는 요즘 자주 지니 위즐리가 있다.",
    "초": "해리의 시선은 요즘 자꾸 래번클로 테이블의 초 챙에게 가 있다.",
  }[top] || "해리 옆자리는 요즘 헤르미온느 그레인저 차지다.";
}

function voldemortLine(v) {
  if (v == null) return null;
  if (v < 40) return "저택의 그분은 드라코니아에게 관심이 없어 보인다.";
  if (v < 70) return "식탁 끝의 그분이 이따금 드라코니아를 오래 바라본다.";
  return "그분이 드라코니아의 이름을 불렀다. 아무 일도 없었다. 아직은.";
}

// 해리와의 사이(호감 단계). [이 호감부터, 이름]. '연인'은 6학년(첫 키스 학년)부터만
const STAGES = [[0, "철천지원수"], [15, "라이벌"], [30, "신경 쓰이는 애"], [45, "친구"], [60, "특별한 사이"], [80, "연인"]];
function stageOf(g, ci) {
  let s = 0;
  STAGES.forEach(([min], i) => { if ((g["호감"] ?? 0) >= min) s = i; });
  return s === STAGES.length - 1 && ci < 5 ? s - 1 : s;
}
// 12-02 사용자: 호감은 단계마다 0~100 으로 보임(다 차면 다음 단계 0 부터, 연인까지 500). 안쪽 값 · 경계(STAGES)는 그대로
function heartView(v, ci) {
  const s = stageOf({ "호감": v }, ci), lo = STAGES[s][0], hi = STAGES[s + 1] ? STAGES[s + 1][0] : 100;
  const pct = Math.max(0, Math.min(100, Math.floor(((v ?? 0) - lo) / (hi - lo) * 100 + 1e-9)));
  return { s, pct, pts: s * 100 + pct };
}
const nowCi = () => { const s = st && steps[st.i]; return s && s.ci != null ? s.ci : STORY.length - 1; };
const heartDelta = (v, d) => heartView(clamp(v + d), nowCi()).pts - heartView(v, nowCi()).pts; // 호감 변화를 단계 점수로
const fmtShowD = (d) => (st && "호감" in d ? { ...d, "호감": heartDelta(st.g["호감"] ?? 0, d["호감"]) } : d);
const fmtShow = (d) => fmt(fmtShowD(d), true);
// 단계가 바뀌었으면 알림 한 줄(처음엔 조용히 기억만). 가장 높이 간 단계는 판을 넘어 남김(인물 사전)
function stageNote(ci) {
  const s = stageOf(st.g, ci), old = st.stage;
  st.stage = s;
  if (s > bestStage) { bestStage = s; store.set(BEST_KEY, s); }
  if (old == null || old === s) return null;
  const up = s > old;
  return { t: `${up ? "♡" : "☁"} 해리와의 사이 — ${STAGES[old][1]} → ${STAGES[s][1]}`, cls: "mood stage mood-" + (up ? "flutter" : "sad") };
}

// ───────── 상태 · 저장 ─────────
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v * 10) / 10)); // 12-02 호감 · 라이벌은 소수 한 자리(0.1 을 더할 때 생기는 오차를 반올림)
const fresh = () => ({ i: 0, g: {}, picks: {}, after: null, drifted: [], log: [] });
let st = null;
let stopGame = null;
let typingStop = null;
let fastForward = false;
let scene = null;   // 지금 읽는 사건 카드 {evId, card, flow, box}
let pending = null; // 클릭 · 스페이스로 다음 줄

const store = {
  get(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch (e) { return fb; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const SLOTS = ["1", "2", "3", "4", "5", "6"];
const TEST_SLOTS = []; // 테스트판: 최선의 선택으로 간 학년 끝 상태(불러오기 전용, 열 때마다 새로 만듦)
const READ_KEY = NS + "-read";       // 읽은 화면(빨리 넘기기)
const CHOSEN_KEY = NS + "-chosen";   // 고른 적 있는 선택지(흐리게)
const YEARS_KEY = NS + "-years";     // 학년마다 시작할 때의 상태(학년 골라 다시 하기)
const ALBUM_KEY = NS + "-album";     // 본 설렘 · 시무룩 장면
const SET_KEY = NS + "-settings";
const MET_KEY = NS + "-met";         // 대사를 들은 인물(인물 사전)
const BEST_KEY = NS + "-best-stage"; // 해리와 가장 가까웠던 단계(인물 사전 숨은 설정)
const read = new Set(store.get(READ_KEY, []));
const chosen = new Set(store.get(CHOSEN_KEY, []));
const album = new Set(store.get(ALBUM_KEY, []));
const met = new Set(store.get(MET_KEY, ["드라코니아"]));
let bestStage = store.get(BEST_KEY, 0);
// speed = 글자 하나에 ms(0 = 바로) · autoK = 자동 진행 기다림 배수 · bgm/sfx = 음량 0~1 · gain = 호감 변화 표시 · peek = 선택 결과 미리 보기(엔딩을 본 뒤)
const settings = Object.assign({ ver: 3, typing: true, sound: true, auto: false, speed: 22, autoK: 1, bgm: 1, sfx: 1, gain: true, peek: false, fs: 1 }, store.get(SET_KEY, {}));
const applyFs = () => document.documentElement.style.setProperty("--fs", settings.fs);
applyFs();
if (!settings.typing) { settings.speed = 0; settings.typing = true; } // 옛 '글자 효과 끔' 저장값
const cleared = () => seenEndings().length > 0;
const remember = (set, key, k) => { if (!set.has(k)) { set.add(k); store.set(key, [...set]); } };

const validSave = (v) => v && v.g && v.picks && Number.isInteger(v.i) && v.i >= 0 && v.i < steps.length;
function save() { if (st && !st.practice) store.set(KEY, st); } // 결투 연습은 자동 저장하지 않음(이어하기가 연습 장면으로 덮였음)
function loadSave(key = KEY) {
  const v = store.get(key, null);
  if (!validSave(v) || v.practice) return null; // 예전에 연습 중 저장된 것은 버림
  v.drifted = v.drifted || [];
  v.log = v.log || [];
  v.ver = v.ver || settings.ver || 3; // 판 없는 옛 저장은 어차피 마지막 고른 판으로 진행 → 그 판을 적어 둠(불러오기 표시용, 12-02)
  return v;
}
const seenEndings = () => store.get(SEEN_KEY, []);
// 12-02 사용자: 진엔딩이 너무 어려움 → 해리 엔딩(또는 진엔딩)을 본 뒤로는 운명을 바꾸는 선택(★)을 선택지에 표시
const starHint = () => seenEndings().some((e) => e === "해리" || e === "진엔딩");
function markSeen(name) {
  const seen = seenEndings();
  if (!seen.includes(name)) { seen.push(name); store.set(SEEN_KEY, seen); }
}

// ───────── 화면 조각 ─────────
const app = document.getElementById("app");
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function button(label, onClick, n) {
  const b = el("button", n == null ? "next" : "");
  if (n != null) { b.append(el("span", "n", NUM[n])); b.dataset.n = n + 1; }
  b.append(label);
  b.onclick = onClick;
  return b;
}
const fmt = (d, sign) => Object.entries(d).map(([k, v]) => `${k} ${sign && v >= 0 ? "+" : ""}${v}`).join(" · ");

// 글 한 줄: 문자열 · {t, who} · 이미 만든 요소
function para(p) {
  if (typeof p === "string") p = { t: p };
  if (p.nodeType || p.tag) return p;
  const n = el("p", p.who ? "line-talk" : p.cls || null);
  if (p.who) n.append(el("span", "who " + (HOUSE[p.who] || ""), p.who));
  n.append(el("span", "tx", (p.t || "").replace(/^[♡☁]\s*/, ""))); // 설렘 · 시무룩은 글 대신 연출(색 · 하트 · 소리)로만 — 11-29 사용자
  return n;
}

function log(entry) {
  if (!st) return;
  st.log.push(entry);
  if (st.log.length > 300) st.log.splice(0, st.log.length - 300);
}

// 한 글자씩. 클릭 · 스페이스 · 엔터로 바로 끝까지
function typeOut(card, box, instant) {
  const spans = [...card.querySelectorAll ? card.querySelectorAll(".tx") : []];
  if (instant || !settings.speed || !spans.length) return;
  const full = spans.map((s) => s.textContent);
  spans.forEach((s) => (s.textContent = ""));
  box.classList.add("typing");
  let si = 0, ci = 0;
  const timer = setInterval(() => {
    if (si >= spans.length) return finish();
    ci++;
    spans[si].textContent = full[si].slice(0, ci);
    if (ci >= full[si].length) { si++; ci = 0; }
  }, settings.speed);
  const finish = () => {
    clearInterval(timer);
    spans.forEach((s, i) => (s.textContent = full[i]));
    box.classList.remove("typing");
    card.onclick = null;
    typingStop = null;
    const first = box.querySelector("button");
    if (first) first.focus({ preventScroll: true });
  };
  card.onclick = finish;
  typingStop = finish;
}

function menuBar() {
  const bar = el("div", "menu-bar");
  if (st.stage != null) { // 해리와의 사이: 하트 · 단계 이름 · 호감 막대(11-30)
    const s = el("span", "stage-now"), fill = el("i"), bar2 = el("span", "sn-bar");
    bar2.append(fill);
    const hv = heartView(st.g["호감"], nowCi()); // 지금 단계와 그 단계 안에서 찬 정도(다 차면 다음 단계 0 부터)
    fill.style.width = hv.pct + "%";
    s.title = `${STAGES[hv.s][1]} ${hv.pct} / 100`;
    s.append(el("b", null, "♥"), el("span", "sn-label", "해리와의 사이"), el("span", "sn-name", STAGES[hv.s][1]), bar2);
    bar.append(s);
  }
  // 12-01 아이콘 버튼 6개(그림 art/ui/icon_*.webp, 이름은 마우스를 올리면) — 나머지는 '메뉴' 안으로
  const mk = (label, fn, on, icon, to = bar) => {
    const b = el("button", "menu" + (on ? " on" : "") + (icon ? " ic ic-" + icon : ""), icon ? "" : label);
    if (icon) { b.title = label; b.ariaLabel = label; }
    b.onclick = fn; to.append(b); return b;
  };
  mk("기록", showLog, false, "log");
  const au = mk("자동 진행 (A)", () => {
    settings.auto = !settings.auto; store.set(SET_KEY, settings);
    au.classList.toggle("on", settings.auto);
    toast(settings.auto ? "자동 진행 켬" : "자동 진행 끔"); // 아이콘만으론 켜진 걸 알기 어려움(12-01)
    if (settings.auto && pending && !typingStop) pending();
  }, settings.auto, "auto");
  au.classList.add("auto");
  mk("숨기기 (H)", hideUI, false, "hide");
  const ff = mk("빨리 넘기기", () => {
    fastForward = !fastForward;
    ff.classList.toggle("on", fastForward);
    toast(fastForward ? "빨리 넘기기 켬 — 읽은 대사는 건너뜀" : "빨리 넘기기 끔");
    if (fastForward && pending) pending();
  }, fastForward, "skip");
  mk("설정", settingsScreen, false, "set");
  const more = el("div", "menu-more");
  mk("메뉴", () => bar.classList.toggle("open"), false, "menu");
  mk("되감기 (B)", rollback, false, null, more);
  mk("빠른 저장 (Q)", quickSave, false, null, more);
  mk("빠른 불러오기 (L)", quickLoad, false, null, more);
  mk("저장", () => slotPicker("저장"), false, null, more);
  mk("타이틀", titleScreen, false, null, more);
  bar.append(more);
  return bar;
}

// id: 읽음 표시용 화면 이름(없으면 기록 안 함). auto: 빨리 넘기기 때 누를 버튼
function screen(chapLabel, title, paras, buttons, extra, id) {
  if (stopGame) { const s = stopGame; stopGame = null; s(); }
  if (typingStop) typingStop();
  scene = null;
  pending = null;
  app.replaceChildren();
  app.classList.remove("playing");
  Stage.mode("panel");
  if (st) app.append(menuBar());
  if (chapLabel) app.append(typeof chapLabel === "string" ? el("div", "chap", chapLabel) : chapLabel); // 사건 화면은 계절 표시(chapBadge)
  const card = el("section", "card");
  if (title) card.append(el(title.big ? "h1" : "h2", null, title.text));
  for (const p of paras) card.append(para(p));
  if (extra) card.append(extra);
  const box = el("div", "choices");
  buttons.forEach((b) => box.append(b));
  card.append(box);
  app.append(card);
  if (DEBUG && st) app.append(el("div", "hud", `${fmt(st.g, false)} · ${st.i + 1}/${steps.length}`));
  window.scrollTo(0, 0);
  const wasRead = id && read.has(id);
  if (id) remember(read, READ_KEY, id);
  // 타이틀 · 목록(게임 진행 전)은 글자 효과 없이 바로 — 숨긴 소개 문장까지 한 글자씩 찍느라 메뉴가 3초쯤 늦게 떴음
  typeOut(card, box, !st || wasRead || fastForward);
  const first = box.querySelector("button");
  if (first && !box.classList.contains("typing")) first.focus({ preventScroll: true });
  // 빨리 넘기기: 읽은 화면이고 '계속'뿐이면 저절로 넘김. 안 읽은 화면 · 선택지에서 멈춤
  if (fastForward && id) {
    const onlyNext = buttons.length === 1 && buttons[0].classList.contains("next");
    if (wasRead && onlyNext) setTimeout(() => { if (buttons[0].isConnected !== false) buttons[0].click(); }, 90);
    else if (!wasRead) fastForward = false;
  }
  return { card, box };
}

// ───────── 겹창: 기록 · 저장 칸 ─────────
function overlay(title, body, buttons) {
  const wrap = el("div", "overlay");
  const card = el("section", "card");
  card.append(el("h2", null, title), body);
  const box = el("div", "choices");
  buttons.forEach((b) => box.append(b));
  box.append(button("닫기", () => wrap.remove()));
  card.append(box);
  wrap.append(card);
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
  document.body.append(wrap);
  return wrap;
}

function showLog() {
  const body = el("div", "log");
  for (const e of (st?.log || []).slice(-150)) {
    if (e.h) body.append(el("p", "log-h", e.h));
    else if (e.pick) body.append(el("p", "log-pick", "▸ " + e.pick));
    else body.append(para({ t: e.t, who: e.who }));
  }
  if (!body.children.length) body.append(el("p", "sub", "아직 기록이 없습니다."));
  const w = overlay("지난 글", body, []);
  w.scrollTop = w.scrollHeight;
}

function slotInfo(v) {
  if (!v) return "비어 있음";
  const s = steps[v.i];
  const chap = s.ci != null ? STORY[s.ci].title : "엔딩";
  const ev = s.k === "ev" ? " · " + STORY[s.ci].events[s.ei].title : "";
  return chap + ev + (v.at ? ` (${v.at})` : "");
}

// 저장 칸 그림 = 그 장면의 배경
function slotThumb(v) {
  if (!v) return "";
  const s = steps[v.i];
  const bg = s.k === "ev" ? BG_OF[STORY[s.ci].events[s.ei].id + BEAT[s.bi]] || BG_OF[STORY[s.ci].events[s.ei].id] : s.k === "yearend" ? BG_YEAREND : BG_CHAPTER;
  return bg ? `url(art/bg/${bg}.webp)` : "";
}
function slotPicker(mode) {
  const body = el("div", "slots");
  const w = overlay(mode === "저장" ? "저장하기" : "불러오기", body, []);
  const keys = (mode === "저장" ? [] : [["자동 저장", KEY]]).concat(SLOTS.map((s) => [`${s}번 칸`, KEY + "-" + s]))
    .concat(mode === "저장" ? [] : TEST_SLOTS.map((n, i) => [n, `${KEY}-test-${i + 1}`]));
  for (const [name, key] of keys) {
    const v = loadSave(key);
    const b = el("button", "slot" + (v ? "" : " empty"));
    b.style.setProperty("--thumb", slotThumb(v) || "none");
    b.append(el("b", null, v && VER_NAME[v.ver] ? `${name} · ${VER_NAME[v.ver]}` : name), el("span", "sub", slotInfo(v))); // 판(라이트 · 노말 · 하드) 표시(12-02 사용자)
    if (v && v.stage != null) b.append(el("span", "sub stage", "해리와의 사이 · " + STAGES[v.stage][1]));
    b.onclick = () => {
      if (mode === "저장") {
        const d = new Date();
        store.set(key, { ...st, at: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` });
        w.remove();
        slotPicker("저장");
      } else if (v) {
        w.remove();
        st = v;
        save();
        render();
      }
    };
    body.append(b);
  }
}

// ───────── 타이틀 · 목록 ─────────
function titleScreen() {
  st = null;
  document.querySelectorAll(".overlay").forEach((o) => o.remove());
  const saved = loadSave();
  const btns = [button("처음부터", pickVersion)];
  if (saved && saved.i > 0) btns.push(button("이어하기", () => { st = saved; render(); }));
  btns.push(button("불러오기", () => slotPicker("불러오기")));
  if (Object.keys(store.get(YEARS_KEY, {})).length > 1) btns.push(button("학년 골라 시작", yearPicker));
  btns.push(button(`엔딩 목록 (${seenEndings().length}/${Object.keys(ENDINGS).length})`, endingList));
  btns.push(button(`설렘 앨범 (${album.size}/${MOODS.length})`, albumScreen));
  btns.push(button(`인물 사전 (${PROFILES.filter((p) => met.has(p.who)).length}/${PROFILES.length})`, profileScreen));
  btns.push(button("설정", settingsScreen));
  btns.push(button("음악 출처", creditsScreen));
  if (UNLOCK) btns.push(button("미니게임 · 결투 연습", () => duelPractice(0))); // 테스트판만: 저장이 따로라 본 게임 기록을 건드리지 않음
  screen("해리포터 팬게임", { text: "악역영애 말포이", big: true }, [
    "원작 세계 그대로. 단 하나, 드레이코 말포이가 여자아이다.",
    "드라코니아 말포이. 가문의 의심을 피하면서, 해리 포터의 마음을 얻을 수 있을까.",
    { t: "비영리 팬 창작물입니다. 원작 저작권은 J.K. 롤링과 워너브라더스에 있습니다.", cls: "sub" },
    ...(starHint() ? [{ t: "★ 해리 엔딩을 보았습니다 — 이제 운명을 바꾸는 선택에 ★ 이 표시됩니다. 여덟 개를 모두 고르면 진엔딩으로 가는 길이 열립니다.", cls: "sub cleared" }] : []),
    ...(cleared() ? [{ t: `✦ 본 엔딩 ${seenEndings().length} / ${Object.keys(ENDINGS).length} — 엔딩 목록에 힌트가, 설정에 '선택 결과 미리 보기'가 열렸습니다.`, cls: "sub cleared" }] : []),
  ], btns);
  Stage.title();
}

// ───────── 쪽 넘김 화면(엔딩 목록 · 앨범 · 인물 사전): 스크롤 없이 한 화면씩 ◀ ▶ ─────────
function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out.length ? out : [[]]; }
function paged(title, pages, page, reopen) {
  if (!Number.isInteger(page)) page = 0; // 버튼에서 바로 부르면 클릭 정보가 들어옴
  page = Math.max(0, Math.min(page, pages.length - 1));
  const body = el("div", "page");
  pages[page].forEach((n) => body.append(n));
  const prev = button("◀ 앞", () => reopen(page - 1)), next = button("뒤 ▶", () => reopen(page + 1));
  prev.disabled = page === 0; next.disabled = page === pages.length - 1;
  prev.classList.add("pg-prev"); next.classList.add("pg-next");
  const btns = pages.length > 1 ? [prev, button("돌아가기", titleScreen), next] : [button("돌아가기", titleScreen)];
  const { box } = screen(null, { text: pages.length > 1 ? `${title} · ${page + 1}/${pages.length}` : title }, [], btns, body);
  box.classList.add("pager-row");
  // 창 높이 = 같은 종류 쪽(앨범의 CG 쪽 · 글 목록 쪽처럼) 중 가장 긴 쪽 높이 — 쪽을 넘겨도 창 · 버튼 자리가 그대로이고 빈 곳이 적음
  const kind = (p) => p.map((n) => n.className || n.tagName).join("|");
  let tall = 0;
  for (const p of pages.filter((q) => kind(q) === kind(pages[page]))) {
    const t = el("div", "page"); t.style.cssText = `position:absolute;visibility:hidden;width:${body.clientWidth}px`;
    p.forEach((n) => t.append(n.cloneNode(true))); body.parentNode.append(t);
    tall = Math.max(tall, t.scrollHeight); t.remove();
  }
  body.style.minHeight = tall + "px";
  Stage.plain("title_bg");
}

// 학년 골라 시작: 그 학년에 처음 들어섰을 때의 수치 · 선택 기록으로 다시(가장 최근에 지나간 판)
function yearPicker() {
  const y = store.get(YEARS_KEY, {});
  const btns = Object.keys(y).sort((a, b) => a - b).map((ci) => {
    const s = y[ci];
    return button(`${STORY[ci].title} — ${VER_NAME[s.ver || 3]} · ${STAGES[heartView(s.g["호감"], +ci).s][1]}`, () => { st = JSON.parse(JSON.stringify(s)); save(); render(); });
  });
  screen(null, { text: "학년 골라 시작", big: true }, [
    "그 학년에 들어섰을 때의 수치와 지난 선택 그대로 다시 시작합니다. 지금 이어하기 기록은 이걸로 바뀝니다.",
  ], [...btns, button("돌아가기", titleScreen)]);
  Stage.plain("title_bg", "title");
}

// 새로 시작: 분량 고르기. 짧은 판은 줄 · 고른 뒤 글 조각 · 사건({2}·{3} 표시)을 건너뜀. 엔딩 조건 · ★ · 미니게임은 같음
function pickVersion() {
  const go = (v) => () => { settings.ver = v; store.set(SET_KEY, settings); st = fresh(); st.ver = v; save(); render(); };
  screen(null, { text: "분량을 고르세요", big: true }, [
    "엔딩 · 중요한 선택 · 미니게임은 세 판이 같습니다. 짧은 판일수록 글이 줄고, 작은 에피소드 몇 개를 건너뜁니다. 게임 중에도 설정에서 바꿀 수 있습니다.",
  ], [button("라이트 — 핵심만 (약 2시간)", go(1)), button("노말 — 대사와 장면을 적당히 (약 3시간)", go(2)),
    button("하드 — 전부 (약 4~5시간)", go(3)), button("돌아가기", titleScreen)]);
  Stage.plain("title_bg", "title"); // 타이틀 배치는 안내 글을 가림 → 일반 안내 화면으로
}

// 설정(겹창): 고르면 바로 적용 · 저장
function settingsScreen() {
  document.querySelectorAll(".overlay").forEach((o) => o.remove());
  const body = el("div", "settings");
  const keep = () => store.set(SET_KEY, settings);
  const pick = (label, key, opts) => {
    const row = el("div", "set-row");
    row.append(el("span", "set-name", label));
    for (const [name, val] of opts) {
      const b = el("button", "set-opt" + (settings[key] === val ? " on" : ""), name);
      b.onclick = () => { settings[key] = val; keep(); Stage.sound.volume(); applyFs(); settingsScreen(); };
      row.append(b);
    }
    body.append(row);
  };
  const slide = (label, key) => {
    const row = el("div", "set-row");
    const r = el("input"), num = el("span", "set-num", Math.round(settings[key] * 100) + "");
    r.type = "range"; r.min = 0; r.max = 100; r.step = 5; r.value = Math.round(settings[key] * 100);
    r.oninput = () => { settings[key] = r.value / 100; num.textContent = r.value; keep(); Stage.sound.volume(); };
    r.onchange = () => { if (key === "sfx") Stage.sound.play("choose"); };
    row.append(el("span", "set-name", label), r, num);
    body.append(row);
  };
  if (st) { // 게임 중: 이 판의 분량을 바꿈
    const row = el("div", "set-row");
    row.append(el("span", "set-name", "분량"));
    for (const v of [1, 2, 3]) {
      const b = el("button", "set-opt" + (verNow() === v ? " on" : ""), VER_NAME[v]);
      b.onclick = () => { st.ver = v; settings.ver = v; store.set(SET_KEY, settings); save(); settingsScreen(); };
      row.append(b);
    }
    body.append(row);
  }
  pick("글자 크기", "fs", [["작게", 0.9], ["보통", 1], ["크게", 1.15], ["아주 크게", 1.3]]);
  pick("글자 속도", "speed", [["느리게", 45], ["보통", 22], ["빠르게", 10], ["바로", 0]]);
  pick("자동 진행", "autoK", [["느긋하게", 1.6], ["보통", 1], ["빠르게", 0.6]]);
  pick("소리", "sound", [["켬", true], ["끔", false]]);
  slide("음악 음량", "bgm");
  slide("효과음 음량", "sfx");
  pick("호감 변화 표시", "gain", [["켬", true], ["끔", false]]);
  if (cleared()) pick("선택 결과 미리 보기", "peek", [["켬", true], ["끔", false]]);
  else body.append(el("p", "sub", "엔딩을 한 번 보면 '선택 결과 미리 보기'가 열립니다."));
  if (Offline.ok) body.append(offlineRow());
  overlay("설정", body, []);
}

// 전부 받아 두기(offline.js, 12-04) — 와이파이에서 한 번 받으면 비행기 모드로도 끝까지. 지우기는 그림 · 음악만(세이브 그대로)
function offlineRow() {
  const row = el("div", "set-row set-wide"), info = el("span", "set-num off-info", "…");
  const get = el("button", "set-opt", "전부 받아 두기"), del = el("button", "set-opt", "받은 것 지우기");
  row.append(el("span", "set-name", "인터넷 없이"), info, get, del);
  const draw = async () => {
    if (!row.isConnected) return off();
    const j = Offline.job();
    if (j) { info.textContent = `받는 중 ${j.done} / ${j.total || "…"}`; get.disabled = del.disabled = true; return; }
    try {
      const s = await Offline.status();
      info.textContent = `그림 · 음악 ${Offline.mb(s.bytes)} / ${Offline.mb(s.totalBytes)}MB 받아 둠`;
      get.textContent = s.n === s.total ? "다 받음" : `전부 받아 두기 (${Offline.mb(s.totalBytes - s.bytes)}MB)`;
      get.disabled = s.n === s.total; del.disabled = !s.n;
    } catch (e) { info.textContent = "목록을 못 읽음 — 인터넷 연결 후 다시"; get.disabled = del.disabled = true; }
  };
  const off = Offline.on(draw);
  get.onclick = () => { const j = Offline.getAll(); j.run.then(() => toast(j.fail ? `${j.fail}개를 못 받음 — 다시 누르면 남은 것만` : "다 받았습니다 — 이제 인터넷 없이도 됩니다")); };
  del.onclick = async () => { if (confirm("받아 둔 그림 · 음악을 지울까요? 세이브는 그대로입니다.")) { await Offline.clear(); toast("받아 둔 그림 · 음악을 지웠습니다"); } };
  setTimeout(draw);
  return row;
}

// 회차 요소: 엔딩을 하나라도 보면 못 본 엔딩의 조건 힌트가 보임
const ENDING_HINT = {
  "진엔딩": "학년마다 운명을 바꾸는 선택이 하나씩, 그리고 최종 결투. 여덟 번 모두 정해진 길 대신 다른 길을 고르고 — '연인' 단계 절반 이상 · 가문 의심 50 이하 · 그분의 의심 50 이하",
  "해리": "'연인' 단계 · 라이벌이 바짝 따라붙지 않게 · 가문 의심 50 이하",
  "사랑의 도피": "'연인' 단계인데 가문 의심이 50을 넘은 채 끝난다",
  "생존": "'신경 쓰이는 애' ~ '특별한 사이' 단계로 7학년을 마친다",
  "엇갈린 마음 · 헤르미온느": "'연인' 단계지만 헤르미온느가 바짝 따라붙었다",
  "엇갈린 마음 · 지니": "'연인' 단계지만 지니가 바짝 따라붙었다",
  "엇갈린 마음 · 초": "'연인' 단계지만 초가 바짝 따라붙었다",
  "원작 몰락": "'라이벌' 단계 이하로 7학년을 마친다",
  "철천지원수": "학년이 끝날 때 호감이 0",
  "가문 파탄": "가문 의심이 100에 닿는다",
  "처형": "그분의 의심이 100에 닿는다",
};

// 음악 출처(12-01 부터 자체 제작 12곡 + 쓴 악기 소리)
function creditsScreen(page = 0) {
  // 14곡이 한 화면을 넘겨 닫기 버튼이 밑으로 밀려서 쪽을 나눔(첫 쪽은 안내 글 + 5곡, 그 뒤 6곡씩)
  const items = CREDITS.map(([use, title, who, lic, url]) => {
    const li = el("li");
    li.append(el("span", "grade", use), `"${title}" — ${who} · ${lic}`, el("div", "sub", url));
    return li;
  });
  const pages = [items.slice(0, 5), ...chunk(items.slice(5), 6)].map((part) => { const list = el("ul", "endings"); part.forEach((li) => list.append(li)); return [list]; });
  pages[0].unshift(el("p", "sub", "배경음악 9곡은 이 게임을 위해 새로 쓴 곡이고(드라코니아의 주제 선율이 곡마다 모습을 바꿔 나옵니다), 3곡은 freesound.org 의 무료 음원입니다. 악기 소리: VSCO 2 Community Edition(CC0) · Splendid Grand Piano(퍼블릭 도메인) · J. Learman Rhodes(CC0) · Sample Pi(CC0) · TR-808 samples by Michael Fischer. 효과음은 게임 안에서 직접 만든 소리입니다."));
  paged("음악 출처", pages, page, creditsScreen);
}

function endingList(page = 0) {
  const seen = seenEndings();
  const items = [];
  for (const [key, [name, grade]] of Object.entries(ENDINGS)) {
    const li = el("li", seen.includes(key) ? "" : "locked"), txt = el("div", "etxt");
    const th = el("div", "ethumb", seen.includes(key) ? "" : "?"); // 엔딩 대표 그림(못 본 엔딩은 가림)
    if (seen.includes(key) && ENDING_ART[key]) th.style.backgroundImage = `url(art/ending/${ENDING_ART[key]}.webp)`;
    txt.append(el("span", "grade", grade), seen.includes(key) ? name : "???");
    if (seen.includes(key)) { const b = el("button", "replay", "▶ 보기"); b.onclick = () => viewEnding(key); txt.append(" ", b); }
    else if (seen.length && ENDING_HINT[key]) txt.append(el("span", "hint", ENDING_HINT[key]));
    li.append(th, txt);
    items.push(li);
  }
  // 힌트가 붙으면 한 화면을 넘겨서 6개씩 쪽을 나눔
  paged("엔딩 목록", chunk(items, 6).map((part) => { const list = el("ul", "endings"); part.forEach((li) => list.append(li)); return [list]; }), page, endingList);
}

// 결투 연습(테스트판): 결투 장면의 처음으로 바로 감. 그 장면이 나오는 조건(앞 선택)과 그 학년까지의 게이지를 맞춰 줌
// 미니게임 · 결투 연습(테스트판): 미니게임이 있는 장면의 처음으로 바로 감. 그 장면이 나오는 조건(앞 선택)과 그 학년까지의 게이지를 맞춰 줌.
// 끝나면(결과 글까지 보고) 이 목록의 같은 쪽으로 돌아옴. 판은 하드로(짧은 판에서 빠지는 사건도 있으니)
const GAME_NAME = { "타이밍": "타이밍", "피하기": "피하기", "순서": "순서 기억", "주문": "주문 따라 쓰기", "마법약": "마법약 불 조절", "스니치": "스니치 추격", "결투": "결투" };
function duelPractice(page = 0) {
  if (!Number.isInteger(page)) page = (st && st.practicePage) || 0;
  const items = [];
  steps.forEach((s, i) => {
    if (s.k !== "ev") return;
    const ev = STORY[s.ci].events[s.ei], beat = ev.beats[s.bi];
    if (!beat.game) return;
    const g = beat.game, n = items.length;
    const li = el("li");
    li.append(el("span", "grade", `${s.ci + 1}학년`), `${ev.title} — ${GAME_NAME[g.kind] || g.kind}${g.kind === "결투" ? ` (${g.foe} · 난이도 ${g.lvl})` : ""} `);
    const b = el("button", "replay", "▶ 해 보기");
    b.onclick = () => {
      st = fresh();
      st.i = i;
      st.ver = 3;
      st.practice = true;
      st.practicePage = Math.floor(n / 8);
      for (let c = 0; c <= s.ci; c++) Object.assign(st.g, STORY[c].appear);
      st.g["호감"] = 100; // 호감 조건 글 · 사건이 막히지 않게(12-02 조건이 학년별로 85 까지)
      if (beat.if) st.picks[beat.if[0]] = beat.if[1][0];
      render();
    };
    li.append(b);
    items.push(li);
  });
  paged("미니게임 · 결투 연습", chunk(items, 8).map((part) => { const list = el("ul", "endings"); part.forEach((li) => list.append(li)); return [list]; }), page, duelPractice);
}

// 엔딩 다시 보기: 엔딩 그림 + 글(기록 · 저장은 건드리지 않음)
function viewEnding(key) {
  endingReplay = true;
  playEnding(key, [], [button("엔딩 목록으로", endingList)]);
}

// 설렘 · 시무룩 장면 전부 [열쇠, 장 제목, 사건 제목, 선택지]
const MOODS = [];
STORY.forEach((c) => c.events.forEach((e) => e.beats.forEach((b, bi) => b.choices.forEach((ch, i) => {
  if (ch.mood) MOODS.push([`${e.id}${BEAT[bi]}:${i}`, c.title, e.title, ch]);
}))));
// 앨범 CG 순서 = 이야기에서 뜨는 순서(사건 · 장면 차례, 같은 장면이면 고른 뒤 CG 가 뒤). 제목 표는 그림을 추가한 순서라 섞여 있었음
const cgPlace = (key) => {
  const [bk, idx] = key.split(":"), id = bk.slice(0, -1), bi = BEAT.indexOf(bk.slice(-1));
  const i = steps.findIndex((s) => s.k === "ev" && STORY[s.ci].events[s.ei].id === id && s.bi === bi);
  return (i < 0 ? 1e6 : i) * 10 + (idx == null ? 0 : 1 + +idx);
};
const CG_KEY = Object.fromEntries([...Object.entries(CG_AT), ...Object.keys(CG_LINE).flatMap((k) => cgLines(k).map(([, v]) => [k, v]))].map(([k, v]) => [v, k])); // CG 이름 → 그 CG 가 뜨는 장면(다시 보기용)
const CG_ORDER = Object.entries(CG_TITLE).filter(([id]) => !CG_ALBUM_SKIP[id]).sort(([a], [b]) => (CG_KEY[a] ? cgPlace(CG_KEY[a]) : 1e9) - (CG_KEY[b] ? cgPlace(CG_KEY[b]) : 1e9));

// 앨범: 1쪽 = CG 모음(그림 크게 보기 · ▶ 장면 다시 보기), 그다음 쪽들 = 설렘 · 시무룩 장면 5개씩(결과 글은 두 줄까지)
function albumScreen(page = 0) {
  const cells = [], PER = 12; // CG 는 12장씩(4칸 × 3줄) 쪽을 나눔 — 4줄은 1600x900 에서 잘림
  for (const [id, name] of CG_ORDER) {
    const cgPage = Math.floor(cells.length / PER);
    const open = Stage.seen.has(id) || Object.keys(CG_ALBUM_SKIP).some((k) => CG_ALBUM_SKIP[k] === id && Stage.seen.has(k));
    const cell = el("div", "cg-cell");
    const b = el("button", "cg-thumb" + (open ? "" : " locked"));
    b.setAttribute("aria-label", open ? name + " 크게 보기" : "아직 못 본 그림");
    if (open) {
      const im = el("img"); im.src = `art/cg/${id}.webp`; im.alt = ""; im.loading = "lazy"; b.append(im);
      b.onclick = () => { Stage.view(`art/cg/${id}.webp`); document.body.classList.add("viewing"); };
    }
    b.append(el("span", "cap", open ? name : "?"));
    cell.append(b);
    if (open && CG_KEY[id]) { const r = el("button", "cg-replay", "▶ 장면"); r.setAttribute("aria-label", name + " 장면 다시 보기"); r.onclick = () => replayScene(CG_KEY[id], cgPage); cell.append(r); }
    cells.push(cell);
  }
  const pages = chunk(cells, PER).map((part) => {
    const grid = el("div", "cg-grid");
    part.forEach((c) => grid.append(c));
    return [el("p", "log-h", `CG (${CG_ORDER.filter(([id]) => Stage.seen.has(id)).length}/${CG_ORDER.length}) · 그림을 누르면 크게, ▶ 장면 을 누르면 그 장면을 다시 봅니다`), grid];
  });
  const cgPages = pages.length;
  let last = null;
  const items = MOODS.map(([key, chap, title, ch], n) => {
    const open = album.has(key);
    const item = el("div", "album-item" + (open ? "" : " locked"));
    if (chap !== last) { item.prepend(el("p", "log-h", chap)); last = chap; }
    item.append(el("div", "t", (ch.mood === "sad" ? "☁ " : "♡ ") + title), el("div", "r", open ? resultParts(ch.result).join(" / ") : "???"));
    if (open) { const b = el("button", "replay", "▶ 장면 다시 보기"); b.onclick = () => replayScene(key, cgPages + Math.floor(n / 5)); item.append(b); }
    return item;
  });
  pages.push(...chunk(items, 5));
  paged(`설렘 앨범 (${album.size}/${MOODS.length})`, pages, page, albumScreen);
}

// 앨범에서 장면 다시 보기: 그 장면의 글(조건 없는 것 + 그 CG 의 조건에 맞는 것) → 고른 선택지 → 고른 뒤 글. 게이지 · 저장은 건드리지 않음
// key = "장면키:선택지" 또는 "장면키"(장면이 시작될 때 뜨는 CG), back = 돌아갈 앨범 쪽
function replayScene(key, back = 0) {
  const [bk, idx] = key.split(":");
  const chap = STORY.find((c) => c.events.some((e) => bk.startsWith(e.id)));
  const ev = chap.events.find((e) => bk.startsWith(e.id));
  const beat = ev.beats[BEAT.indexOf(bk.slice(-1))], c = idx != null ? beat.choices[+idx] : null;
  // 대사 줄에서 뜨는 CG(CG_LINE)가 조건 줄(예: 4-10b 에서 해리를 고른 길)에 있으면 그 조건으로 재생 — 안 그러면 그 줄이 빠져 CG 가 안 뜸
  const lc = cgLines(bk), subs = lc.length ? lc.map(([s]) => s) : [].concat(CG_WAIT[CG_AT[bk]] || []); // CG_WAIT 줄도 조건 줄이면 그 조건으로(7_13)
  const lt = subs.length && beat.text.find((t) => subs.some((s) => (t.t || "").includes(s)));
  const need = CG_IF[bk] || (lt && lt.if ? [lt.if[0], lt.if[1][0]] : null), picks = need ? { [need[0]]: need[1] } : {};
  replayVer = 3;
  const items = beat.text.filter((t) => !t.g && verOk(t) && (!t.if || (need && t.if[0] === need[0] && t.if[1].includes(need[1]))));
  if (c) {
    items.push({ t: `▸ ${c.label}`, cls: "picked", result: [bk, +idx, c.mood] }); // 결과 CG 는 고른 줄에서(장면 첫 줄부터 뜨지 않게)
    for (const line of resultParts(c.result)) items.push(resultItem(line, c.mood)); // 분량 표시({23} 등)를 거르고 지금 판의 줄만
  }
  replayVer = 0;
  const { card, box } = screen("다시 보기 · " + chap.title, { text: ev.title }, [], []);
  Stage.mode("dialog");
  Stage.event(ev.id, STORY.indexOf(chap), picks, { chap: "다시 보기", title: ev.title });
  Stage.beat(bk, picks);
  const flow = el("div", "flow");
  card.insertBefore(flow, box);
  scene = { evId: null, card, flow, box };
  card.onclick = () => { if (pending) pending(); };
  playLines(items, () => { box.replaceChildren(button("앨범으로", () => albumScreen(back))); box.querySelector("button").focus(); }, true, null);
}

// 인물 사전: 대사를 한 번이라도 들은 인물만 열림. 숨은 설정의 조건은 profiles.js 머리 참고
function profileScreen(page = 0) {
  const items = PROFILES.map((p) => {
    const open = met.has(p.who);
    const item = el("div", "album-item profile" + (open ? "" : " locked"));
    // 초상화: 인물 그림의 얼굴 쪽을 확대(안 만난 인물은 실루엣)
    const face = el("div", "portrait");
    if (SPRITE_OF[p.who]) face.style.backgroundImage = `url(art/char/${SPRITE_OF[p.who]}.webp)`;
    if (FACE_POS[SPRITE_OF[p.who]]) face.style.backgroundPosition = FACE_POS[SPRITE_OF[p.who]];
    item.append(face);
    item.append(el("div", "t", open ? `${p.name} · ${p.role}` : "???"));
    if (open) {
      item.append(el("div", "r", p.desc));
      for (const [need, text] of p.secrets) {
        const ok = typeof need === "number" ? bestStage >= need : need.includes(":") ? chosen.has(need) : read.has(need);
        item.append(el("div", "secret" + (ok ? "" : " locked"),
          ok ? "✦ " + text : typeof need === "number" ? `🔒 해리와 '${STAGES[need][1]}' 사이가 되면` : "🔒 어떤 장면을 보면"));
      }
    }
    return item;
  });
  paged("인물 사전", chunk(items, 3), page, profileScreen);
}

// 12-01 왼쪽 위: 계절 그림 + "3학년 · 여름" + 책 제목. 계절은 사건 첫 글의 달 · 계절 말로, 없으면 앞 사건을 이어감(학년은 여름에서 시작)
// 한 학년 안에서 계절은 여름(입학 전) → 가을 → 겨울 → 봄 → 여름(학년 끝)으로 앞으로만 감(12-01 사용자) — 되돌아가는 판정은 무시
const SEASON = (() => {
  const m = {}, ORDER = ["summer", "autumn", "winter", "spring", "summer"];
  const of = (n) => (n >= 3 && n <= 5 ? "spring" : n >= 6 && n <= 8 ? "summer" : n >= 9 && n <= 11 ? "autumn" : "winter");
  for (const ch of STORY) {
    let r = 0; // ORDER 의 자리
    for (const ev of ch.events) {
      // 줄 앞 30자만 봄 — 둘째 줄의 회상("9월에 받은 시간 돌리개")에 끌려가지 않게. 부활절 · 새해 · '방학이 끝난'(1월)을 여름보다 먼저
      const t = ((ev.beats[0] || {}).text || []).slice(0, 2).map((x) => (x.t || "").slice(0, 30)).join(" | ");
      const mo = t.match(/(?:^|\| )(\d{1,2})월/);
      const s = /여름/.test(ev.title) ? "summer" : mo ? of(+mo[1]) : /부활절/.test(t) ? "spring" : /크리스마스|새해|겨울|진눈깨비|눈보라|눈 내리|방학이 끝/.test(t) ? "winter"
        : /핼러윈|가을|낙엽/.test(t) ? "autumn" : /여름/.test(t) ? "summer" : /봄/.test(t) ? "spring" : null;
      if (s) r = Math.max(r, s === "summer" ? (r ? 4 : 0) : ORDER.indexOf(s));
      m[ev.id] = ORDER[r];
    }
  }
  return m;
})();
const SEASON_KO = { spring: "봄", summer: "여름", autumn: "가을", winter: "겨울" };
function chapBadge(chap, ev) {
  const s = SEASON[ev.id] || "summer", yr = chap.title.split(/\s+/)[0], book = (chap.title.match(/『(.+)』/) || [])[1] || "";
  const b = el("div", "chap badge"), img = el("img", "season"), t = el("div", "cb-text");
  img.src = `art/ui/season_${s}.webp`; img.alt = "";
  t.append(el("b", null, `${yr} · ${SEASON_KO[s]}`), el("span", null, book));
  b.append(img, t);
  return b;
}

// ───────── 장면 읽기: 한 사건은 카드 하나에 이어서, 한 줄씩 ─────────
function openScene(chap, ev) {
  if (scene && scene.evId === ev.id) return scene;
  const { card, box } = screen(chapBadge(chap, ev), { text: ev.title }, [], []);
  Stage.mode("dialog");
  Stage.event(ev.id, STORY.indexOf(chap), st ? st.picks : {}, { chap: chap.title, title: ev.title, quick: fastForward });
  const flow = el("div", "flow");
  card.insertBefore(flow, box);
  scene = { evId: ev.id, card, flow, box };
  card.onclick = (e) => {
    if (e.target.closest && e.target.closest("button, .mg")) return;
    if (pending) pending();
  };
  log({ h: ev.title });
  return scene;
}

// 한 줄 타자. 끝나면(저절로든 클릭으로든) onEnd 한 번. 바로 보일 땐 null 을 돌려줌
function typeLine(n, instant, onEnd) {
  const tx = n.querySelector ? n.querySelector(".tx") : null;
  if (instant || !settings.speed || !tx || n.tag) { onEnd(); return null; }
  const full = tx.textContent;
  let i = 0, over = false;
  tx.textContent = "";
  const finish = () => {
    if (over) return;
    over = true;
    clearInterval(timer);
    tx.textContent = full;
    onEnd();
  };
  const timer = setInterval(() => { tx.textContent = full.slice(0, ++i); if (i >= full.length) finish(); }, settings.speed);
  return finish;
}

// 줄들을 하나씩. waitAtEnd 면 마지막 줄 뒤 한 번 더 눌러야 done(결과 · 선택지 없는 장면), 아니면 바로 done(선택지)
function playLines(items, done, waitAtEnd, readId) {
  const wasRead = readId && read.has(readId);
  if (readId) remember(read, READ_KEY, readId);
  if (fastForward && readId && !wasRead) fastForward = false; // 처음 보는 글에서 멈춤
  const q = items.slice();
  let typing = null;
  const finishAll = () => { pending = null; scene && scene.card.classList.remove("waiting"); done(); };
  if (!q.length) return finishAll();
  const next = () => {
    if (typing) return typing();
    if (!q.length) return finishAll();
    scene.card.classList.remove("waiting");
    const item = q.shift();
    const n = para(item);
    scene.flow.append(n);
    if (item.t) log(item);
    if (item.who) remember(met, MET_KEY, item.who);
    Stage.line(item);
    window.scrollTo(0, document.body.scrollHeight || 0);
    // 빨리 넘기기 · 자동 진행: 줄이 다 나온 뒤 저절로 다음 줄(전환 카드가 떠 있으면 걷힐 때까지 기다림)
    const later = () => {
      const go = (ms) => setTimeout(() => { if (pending !== next) return; if (Stage.curtainUp()) return go(300); next(); }, ms);
      if (cgSkip) { if (document.body.classList.contains("cg-on")) return go(30); cgSkip = false; } // CG 장면 넘기기: CG 가 걷히면 멈춤
      if (fastForward) go(60); else if (settings.auto) go((1100 + (item.t || "").length * 45) * settings.autoK);
    };
    typing = typeLine(n, fastForward || wasRead || cgSkip, () => {
      typing = null;
      if (q.length) {
        scene.card.classList.add("waiting");
        later();
      } else if (!waitAtEnd) finishAll();
      else {
        scene.card.classList.add("waiting");
        later();
      }
    });
  };
  pending = next;
  next();
}

// ───────── 진행 ─────────
// 고른 직후 게이지 변화를 잠깐 띄움(설정에서 끔)
function showGain(d) {
  const rows = GAUGE_VIEW.filter(([k]) => d[k]).map(([k, name, risky]) => [name, d[k], risky ? d[k] < 0 : d[k] > 0]);
  if (!settings.gain || !rows.length) return;
  document.querySelectorAll(".gain").forEach((n) => n.remove());
  const box = el("div", "gain");
  for (const [name, v, good] of rows) box.append(el("span", good ? "good" : "bad", `${name === "해리 호감" ? "♡ " : ""}${name} ${v > 0 ? "+" : ""}${v}`));
  document.body.append(box);
  setTimeout(() => box.remove(), 2400);
}

// 12-02 CG 가 너무 짧게 지나감(라이트 판은 한 줄) → 장면을 넘기기 전에 글 상자를 걷고 CG 만 한 번 보여 줌. 누르면(자동 진행이면 잠깐 뒤) 넘어감
let afterHide = null;
const unhide = () => { document.body.classList.remove("ui-hidden"); const f = afterHide; afterHide = null; if (f) f(); };
function advance() {
  const bc = document.body.classList;
  if (bc && bc.contains("cg-on") && !bc.contains("ui-hidden") && !fastForward && !cgSkip && !advance.held) {
    advance.held = true; hideUI(); afterHide = advance;
    if (settings.auto) setTimeout(() => { if (afterHide === advance) unhide(); }, 2500 * (settings.autoK || 1));
    return;
  }
  advance.held = false; cgSkip = false;
  if (st.practice) return duelPractice(st.practicePage || 0); // 결투 연습: 결과까지 보고 목록으로(이야기를 이어 가면 마지막 결투는 바로 엔딩)
  st.after = null;
  st.i = dead(st.g) ? steps.length - 1 : st.i + 1;
  save();
  render();
}

function choose(ev, bi, idx) {
  const c = ev.beats[bi].choices[idx];
  const shown = fmtShowD(c.d); // 바뀌기 전 호감 기준 단계 점수
  for (const [k, v] of Object.entries(c.d)) st.g[k] = clamp((st.g[k] ?? 0) + v); // 옛 저장엔 볼드모트가 5학년 전에 없음
  const key = ev.id + BEAT[bi];
  st.picks[key] = idx;
  st.after = idx;
  remember(chosen, CHOSEN_KEY, `${key}:${idx}`);
  if (c.mood) remember(album, ALBUM_KEY, `${key}:${idx}`);
  log({ pick: ev.beats[bi].game ? (idx === 0 ? "성공" : "실패") : c.label });
  showGain(shown);
  save();
  if (scene) scene.box.replaceChildren();
  render();
}

const visible = (cond) => !cond || cond[1].includes(st.picks[cond[0]]);
// 분량(라이트 1 · 노말 2 · 하드 3): 줄 · 사건 · 고른 뒤 글 조각에 붙은 {23} 같은 표시 = 보이는 판
const VER_NAME = { 1: "라이트", 2: "노말", 3: "하드" };
let replayVer = 0; // 앨범 다시 보기는 늘 하드 판(가장 긴 대사) — 마지막 고른 판이 라이트면 짧게 나왔음(12-02 사용자)
const verNow = () => replayVer || (st && st.ver) || settings.ver || 3;
const verOk = (x) => !x || !x.v || x.v.includes(String(verNow())); // v = 보이는 판의 모음("23" · "3" · "1" …)
const resultParts = (r) => (r || "").split(" / ").filter(Boolean).map((p) => [p.match(/^\{([123]{1,3})\}\s*/), p])
  .filter(([m]) => !m || m[1].includes(String(verNow()))).map(([m, p]) => (m ? p.slice(m[0].length) : p));
// 고른 뒤 글 조각: '해리(웃음): "…"' 꼴이면 일반 대사처럼 이름표 · 표정으로(11-29, 대사가 늘어나 해설처럼 보이던 것)
const RESULT_FACE = { 웃음: "smile", 화남: "angry", 슬픔: "sad", 놀람: "surprised", 부끄럼: "blush", 비웃음: "smirk", 진지: "serious" };
function resultItem(line, mood) {
  const m = line.match(/^([^\s:\[\]"()]{1,8})(?:\(([^)\s]{1,4})\))?: (".+)$/); // 이름(표정): "대사"
  if (m) return { who: m[1], t: m[3], face: RESULT_FACE[m[2]] };
  return { t: line, cls: "result" + (mood ? " result-" + mood : "") };
}
const gaugeOk = (g) => !g || (g[2] === "미만" ? (st.g[g[0]] ?? 0) < g[1] : (st.g[g[0]] ?? 0) >= g[1]);
const choiceOk = (c) => !c.need || (st.g[c.need[0]] ?? 0) >= c.need[1];
// 질투 사건: 그 라이벌이 해리 호감에 RIVAL_MARGIN 이내로 따라붙었을 때만(엇갈린 마음 엔딩과 같은 선) — balance.py 와 같게
const jealousOk = (ev) => !ev.jealous || (st.g[ev.jealous] ?? 0) >= st.g["호감"] - RIVAL_MARGIN;

function render() {
  const step = steps[st.i];
  if (step.k === "end") return endScreen();
  const chap = STORY[step.ci];
  if (step.k === "chap") {
    for (const [k, v] of Object.entries(chap.appear)) if (!(k in st.g)) st.g[k] = v;
    if (!("볼드모트" in st.g)) st.g["볼드모트"] = 0; // 12-02 볼드모트 의심은 1학년부터 쌓임(옛 저장)
    if (st.yearCi !== step.ci) { st.yearStart = { ...st.g }; st.yearCi = step.ci; } // 학년 끝에 '이번 학년 변화'를 보여 주려고
    if (st.stage == null) stageNote(step.ci); // 첫 학년: 알림 없이 시작 단계만
    save();
    if (!st.practice) { const y = store.get(YEARS_KEY, {}); y[step.ci] = JSON.parse(JSON.stringify({ ...st, log: [] })); store.set(YEARS_KEY, y); }
    log({ h: chap.title });
    chap.intro.filter(verOk).forEach((t) => log(t));
    const r = screen(null, { text: chap.title, big: true }, chap.intro.filter(verOk), [button("시작", advance)], null, "chap" + step.ci);
    const tm = chap.title.match(/^(\S+)\s*『(.+)』$/), h = r.card.querySelector("h1"); // "2학년 『비밀의 방』" → 작은 학년 · 큰 제목
    if (tm && h) h.replaceChildren(el("span", "chap-no", tm[1]), el("span", "chap-name", tm[2]));
    Stage.plain(BG_CHAPTER, "school");
    Stage.mode("chapter");
    return r;
  }
  if (step.k === "yearend") {
    if (!st.drifted.includes(step.ci)) { // 학년 끝 저절로 바뀌는 게이지(@학년끝)
      for (const [k, v] of Object.entries(chap.drift || {})) if (k in st.g) st.g[k] = clamp(st.g[k] + v);
      st.drifted.push(step.ci);
      save();
    }
    if (st.g["호감"] <= 0 || dead(st.g)) { st.i = steps.length - 1; save(); return render(); }
    const lines = [harryMood(st.g["호감"]), // 아버지의 편지는 뺌(12-02 사용자)
      rivalLine(st.g), step.ci >= 4 ? voldemortLine(st.g["볼드모트"]) : null, stageNote(step.ci)].filter(Boolean); // 저택의 그분 문구는 5학년부터
    save();
    const r = screen(chap.title, { text: "학년이 끝났다" }, lines, [button("다음 학년으로", advance)], gaugeReport(), "ye" + step.ci);
    Stage.plain(BG_YEAREND, "tender"); // 승강장 배경에 맞춰 저택 음악에서 바꿈(12-02)
    return r;
  }
  const ev = chap.events[step.ei];
  for (let j = st.i + 1, n = 0; j < steps.length && n < 3; j++) { // 다음 사건 셋의 그림을 미리 받기
    const s = steps[j];
    if (s.k === "ev" && s.bi === 0) { Stage.preload(STORY[s.ci].events[s.ei].id); n++; }
  }
  // 진엔딩 길이면 최종 결투가 끝나자마자 '전투가 끝난 아침'(폐허의 포옹)을 보여 줌 — 19년 후 승강장보다 먼저
  if (ev.id === "7-90" && step.bi === 0 && st.after == null && !st.morning && ending(st.g) === "진엔딩") return trueMorning();
  const beat = ev.beats[step.bi];
  const key = ev.id + BEAT[step.bi];
  // 나올지 말지는 고르기 전에만 따짐 — 고른 뒤 게이지가 바뀌어 조건이 깨져도 결과 글은 보여 줘야 함
  if (st.after == null && ((ev.need && st.g["호감"] < ev.need) || !visible(beat.if) || !jealousOk(ev) || !verOk(ev))) { st.i++; return render(); }

  if (st.after != null) { // 고른 뒤: 같은 카드에 이어서
    const c = beat.choices[st.after];
    const sc = openScene(chap, ev);
    sc.box.replaceChildren();
    const items = [{ t: beat.game ? (st.after === 0 ? "성공!" : "실패……") : `▸ ${c.label}`, cls: "picked" }];
    for (const line of resultParts(c.result)) items.push(resultItem(line, c.mood));
    const note = stageNote(step.ci);
    if (note) { items.push(note); save(); }
    Stage.result(key, st.after, c.mood);
    return playLines(items, advance, true, `${key}:r${st.after}`); // 고른 뒤엔 늘 한 번 더 눌러야 넘어감
  }

  const paras = beat.text.filter((t) => visible(t.if) && gaugeOk(t.g) && verOk(t));
  if (!beat.choices.length && !paras.length) { st.i++; return render(); } // 보일 글이 없는 장면은 건너뜀
  const sc = openScene(chap, ev);
  Stage.beat(key, st.picks);
  if (!beat.choices.length) return playLines(paras, advance, true, key);
  playLines(paras, () => (beat.game ? gameInScene(ev, step.bi, beat) : showChoices(ev, step.bi, beat, key)), false, key);
}

// 학년 끝 성적표: 게이지 막대 + 이번 학년 변화. [이름, 높으면 위험인가]
const GAUGE_VIEW = [["호감", "해리 호감", false], ["의심", "가문 의심", true], ["헤르미온느", "해리 ↔ 헤르미온느", true],
  ["지니", "해리 ↔ 지니", true], ["초", "해리 ↔ 초", true], ["볼드모트", "볼드모트 의심", true]];
function gaugeReport() {
  const box = el("div", "gauges");
  box.append(el("p", "log-h", "이번 학년 성적표"));
  for (const [k, name, risky] of GAUGE_VIEW) {
    if (!(k in st.g) || (k === "볼드모트" && !st.g[k])) continue; // 볼드모트 의심은 쌓이기 전엔 안 보임
    let v = st.g[k], d = Math.round(v - ((st.yearStart || {})[k] ?? v)), shownV = Math.round(v);
    if (k === "호감") { // 단계 안 0~100 · 변화는 단계 점수(단계를 넘으면 100 단위로)
      const now = heartView(v, nowCi()), was = heartView((st.yearStart || {})[k] ?? v, nowCi());
      v = now.pct; shownV = `${STAGES[now.s][1]} ${now.pct}`; d = now.pts - was.pts;
    }
    const row = el("div", "gauge" + (risky ? " risky" : ""));
    const bar = el("div", "gauge-bar");
    const fill = el("div", "gauge-fill");
    fill.style.width = v + "%";
    bar.append(fill);
    const delta = el("span", "gauge-delta " + (d > 0 ? "up" : d < 0 ? "down" : ""), d ? (d > 0 ? `+${d}` : `${d}`) : "±0");
    const num = el("span", "gauge-num", String(shownV));
    row.append(el("span", "gauge-name", name), bar, num, delta);
    box.append(row);
  }
  box.append(el("p", "sub", `해리와 이어지려면 7학년 끝에 '연인' 단계 · 라이벌이 바짝 따라붙지 않게 · 가문 의심 50 이하. 의심이나 볼드모트 의심이 100이 되면 그 자리에서 끝.`));
  return box;
}

const history = []; // 되감기: 선택지가 뜰 때의 상태(이번 실행 동안만, 최대 30)
function showChoices(ev, bi, beat, key) {
  const snap = JSON.stringify(st);
  if (history[history.length - 1] !== snap) { history.push(snap); if (history.length > 30) history.shift(); }
  // 조건이 안 맞는 선택지는 숨기고, 번호는 보이는 것끼리 다시 매김(고른 기록은 원래 번호)
  const shown = beat.choices.map((c, i) => [c, i]).filter(([c]) => choiceOk(c));
  if (!shown.length) return advance();
  scene.box.replaceChildren(...shown.map(([c, i], n) => {
    const b = button(c.label, () => choose(ev, bi, i), n);
    if (chosen.has(`${key}:${i}`)) b.classList.add("chosen");
    if (c.star && starHint()) { b.classList.add("star"); const s = el("span", "star-mark", "★"); s.title = "운명을 바꾸는 선택"; b.append(s); }
    if (DEBUG || (settings.peek && cleared())) b.append(el("span", "delta", fmt(c.d, true) + (c.star && !starHint() ? " ★" : "") + (c.need ? ` (${c.need[0]} ${c.need[1]}↑)` : "")));
    else if (chosen.has(`${key}:${i}`) && Object.keys(c.d || {}).length) b.append(el("span", "delta", fmtShow(c.d))); // 고른 적 있는 선택지는 수치만(12-02 사용자) — 호감은 단계 점수
    return b;
  }));
  fastForward = false; cgSkip = false; // 선택지에서 멈춤
  // 12-02 사용자: 글을 넘기다 선택지를 잘못 누름 → 뜬 뒤 0.7초는 잠그고(클릭 · 숫자 키), 첫 선택지에 초점을 주지 않음(스페이스 · 엔터로 ①이 눌렸음)
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const box = scene.box;
  box.classList.add("locked");
  setTimeout(() => box.classList.remove("locked"), 700);
  window.scrollTo(0, document.body.scrollHeight || 0);
}

function gameInScene(ev, bi, beat) {
  fastForward = false; // 미니게임 앞에서 멈춤
  const area = el("div", "mg");
  scene.flow.append(el("p", "mg-prompt", beat.game.prompt), area);
  if (starHint() && beat.choices.some((c) => c.star)) scene.flow.insertBefore(el("p", "mg-prompt star-mark", "★ 여기서 이기면 운명이 바뀝니다"), area);
  const run = () => {
    scene.box.replaceChildren();
    area.replaceChildren();
    app.classList.add("playing");
    stopGame = MINIGAMES[beat.game.kind](area, (ok) => {
      stopGame = null;
      app.classList.remove("playing");
      if (ok) { area.remove(); return choose(ev, bi, 0); }
      // 실패: 바로 넘기지 않고 다시 할지 물음(되감기는 선택지까지만 돌아가서 미니게임 실패를 되돌리기 어려웠음)
      area.replaceChildren(el("p", "mg-info", "실패했습니다. 다시 도전할 수 있습니다."));
      const again = button("다시 도전", run), go = button("실패한 채로 진행", () => { area.remove(); choose(ev, bi, 1); });
      go.classList.add("skip");
      scene.box.replaceChildren(again, go);
      again.focus({ preventScroll: true });
    }, beat.game.prompt, beat.game); // 장면 설명: 피하기 장애물 그림 · 결투 상대(foe · lvl)
  };
  const start = button("시작", run);
  const skip = button("건너뛰기 (실패로 처리)", () => { area.remove(); choose(ev, bi, 1); });
  skip.classList.add("skip");
  scene.box.replaceChildren(start, skip);
  start.focus({ preventScroll: true });
  window.scrollTo(0, document.body.scrollHeight || 0);
}

const MIDGAME_END = new Set(["철천지원수", "가문 파탄", "처형"]); // 학년 중간에 끝나는 엔딩: 그때 학년 그림 그대로
let endingReplay = false;
// 엔딩 재생(11-29): 장면을 차례로 대사로 → THE END 카드. once = 이 장면 하나만 보고 부를 함수(진엔딩 아침은 최종 결투 바로 뒤에 봄)
function playEnding(key, extras, buttons, from = 0, once = null) {
  const [name, grade] = ENDINGS[key], parts = ENDING_SCENES[key], part = parts[from];
  if (!part) {
    screen(null, { text: name, big: true }, [el("p", "end-name", `${grade} · THE END`), ...extras], buttons);
    if (buttons[0] && buttons[0].focus) buttons[0].focus({ preventScroll: true }); // 엔터 = 타이틀로
    return Stage.ending(parts[parts.length - 1].art || key, grade); // 마지막 장면의 그림을 그대로
  }
  const { card, box } = screen(null, { text: part.title }, [], []);
  if (!MIDGAME_END.has(key) || endingReplay) Stage.event("7-13", 6, (st && st.picks) || {}, null); // 7학년 인물 그림(다시 보기에선 학년 정보가 비어 1학년이 나왔음)
  Stage.plain(part.bg, grade === "실패" ? "sad" : "ending");
  if (part.casual) Stage.outfit({ draconia: "outfit_draconia_casual", harry: "outfit_harry_casual", ...part.outfit }); // 시간이 흐른 장면은 사복(part.outfit = 장면별 옷, 12-01 만찬 드레스)
  if (part.art) Stage.ending(part.art, grade);
  Stage.mode("dialog");
  const flow = el("div", "flow");
  card.insertBefore(flow, box);
  scene = { evId: `end:${key}:${from}`, card, flow, box };
  card.onclick = (e) => { if (!(e.target.closest && e.target.closest("button")) && pending) pending(); };
  const p = (st && st.picks) || {}, g = (st && st.g) || {};
  const items = part.lines.map((l) => (typeof l === "string" ? { t: l } : Array.isArray(l) ? { who: l[0], t: l[1], face: l[2] } : l))
    .filter((l) => !l.when || l.when(p, g));
  playLines(items, () => {
    const next = parts[from + 1];
    box.replaceChildren(once ? button("계속", once) : button(next ? `${next.title} ▶` : "▶", () => playEnding(key, extras, buttons, from + 1)));
  }, true);
}
function trueMorning() {
  endingReplay = false;
  playEnding("진엔딩", [], [], 0, () => { st.morning = true; save(); render(); });
}
function endScreen() {
  const key = ending(st.g);
  markSeen(key);
  if (key === "진엔딩") markSeen("해리"); // 진엔딩은 해리 엔딩의 승강장까지 보여 주므로 함께 열림
  fastForward = false;
  endingReplay = false;
  const extras = ENDINGS[key][1] === "실패" ? [] : EXTRAS.filter(([ok]) => ok(st.picks)).map(([, line]) => line);
  // 진엔딩의 '전투가 끝난 아침'은 이미 최종 결투 직후에 봤으므로 그 다음부터
  playEnding(key, extras, [button("타이틀로", titleScreen), button("처음부터 다시", () => { st = fresh(); save(); render(); })], key === "진엔딩" ? 1 : 0); // 기본은 타이틀로(12-02 사용자)
}

// ───────── 편의 기능: 되감기 · 숨기기 · 빠른 저장/불러오기 ─────────
function toast(text) {
  const t = el("div", "toast", text);
  document.body.append(t);
  setTimeout(() => t.remove(), 1400);
}
function rollback() {
  if (!st) return;
  let snap = history.pop();
  // 지금 이 선택지에 머물러 있으면 그 앞 선택지로
  if (snap && JSON.parse(snap).i === st.i && st.after == null) snap = history.pop();
  if (!snap) return toast("되감을 선택지가 없어요");
  st = JSON.parse(snap);
  fastForward = false;
  save(); render();
  toast("바로 앞 선택지로 되감았어요");
}
function hideUI() { document.body.classList.add("ui-hidden"); }
// 12-02 CG 장면 넘기기: CG 가 떠 있는 동안만 보이는 버튼(index.html .cg-skip). 누르면 CG 가 걷힐 때까지(장면이 바뀌거나 선택지) 빠르게 넘김
let cgSkip = false;
{
  const b = el("button", "cg-skip", "장면 넘기기 ▶▶");
  b.onclick = (e) => { e.stopPropagation(); cgSkip = true; if (pending) pending(); };
  document.body.append(b);
}
document.addEventListener("click", (e) => {
  if (!document.body.classList.contains("ui-hidden")) return;
  e.stopPropagation(); e.preventDefault(); unhide();
}, true);
function quickSave() {
  if (!st) return;
  const d = new Date();
  store.set(KEY + "-quick", { ...st, at: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` });
  toast("빠른 저장");
}
function quickLoad() {
  const v = loadSave(KEY + "-quick");
  if (!v) return toast("빠른 저장이 없어요");
  st = v; fastForward = false; save(); render(); toast("빠른 불러오기");
}

// 앨범 CG 크게 보기: 아무 데나 누르거나 Esc 로 닫기
function closeViewer() { document.body.classList.remove("viewing"); Stage.view(null); }
document.addEventListener("click", (e) => {
  if (document.body.classList.contains("viewing") && !e.target.closest(".cg-thumb")) closeViewer();
}, true);

document.addEventListener("keydown", (e) => {
  if (document.body.classList.contains("viewing")) { if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); closeViewer(); } return; }
  if (document.body.classList.contains("ui-hidden")) { e.preventDefault(); unhide(); return; }
  if (Stage.curtainUp() && (e.key === " " || e.key === "Enter")) { e.preventDefault(); Stage.closeCurtain(); return; }
  if (st && !document.querySelector(".overlay") && !app.classList.contains("playing")) {
    const k = e.key.toLowerCase();
    const act = { a: () => app.querySelector(".menu-bar .auto")?.click(), h: hideUI, q: quickSave, l: quickLoad, b: rollback, backspace: rollback }[k];
    if (act) { e.preventDefault(); return act(); }
  }
  if (document.querySelector(".overlay")) return;
  if (app.classList.contains("playing")) return; // 미니게임 중엔 게임이 키를 씀
  if (e.key === " " || e.key === "Enter") {
    if (typingStop) { e.preventDefault(); typingStop(); return; }
    if (pending) { e.preventDefault(); pending(); return; }
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const pg = app.querySelector(e.key === "ArrowLeft" ? ".pg-prev" : ".pg-next"); if (pg && !pg.disabled) return pg.click(); }
  const b = app.querySelector(`button[data-n="${e.key}"]`);
  if (b && !b.closest(".locked")) b.click();
});

// 테스트판(index.html?unlock · test.html): 앨범 · CG · 엔딩 목록 · 인물 사전(숨은 설정까지) 전부 열림. 저장은 NS 로 따로
if (UNLOCK) {
  MOODS.forEach(([k]) => album.add(k));
  Object.keys(CG_TITLE).forEach((c) => Stage.seen.add(c));
  store.set(SEEN_KEY, Object.keys(ENDINGS));
  PROFILES.forEach((p) => { met.add(p.who); p.secrets.forEach(([need]) => { if (typeof need === "string") (need.includes(":") ? chosen : read).add(need); }); });
  bestStage = STAGES.length - 1;
  // 불러오기 칸에 '진엔딩으로 가는 선택(testpath.js, tools/balance.py --export)'으로 간 학년 끝 상태를 넣어 둠
  if (typeof BEST_PICKS !== "undefined") {
    st = fresh(); st.ver = 3; // 수치는 하드 판의 모든 사건을 지나온 값 → 판도 하드로(12-02, 판이 없으면 마지막 고른 판으로 이어져 수치와 어긋났음)
    const snap = (name) => { TEST_SLOTS.push(name); store.set(`${KEY}-test-${TEST_SLOTS.length}`, { ...JSON.parse(JSON.stringify(st)), log: [], at: "최선의 선택" }); };
    for (let i = 0; i < steps.length && steps[i].k !== "end"; i++) {
      const s = steps[i], chap = STORY[s.ci];
      st.i = i;
      if (s.k === "chap") {
        if (s.ci > 0) snap(`테스트 · ${s.ci}학년 끝`);
        for (const [k, v] of Object.entries(chap.appear)) if (!(k in st.g)) st.g[k] = v;
        stageNote(s.ci);
        continue;
      }
      if (s.k === "yearend") {
        for (const [k, v] of Object.entries(chap.drift || {})) if (k in st.g) st.g[k] = clamp(st.g[k] + v);
        st.drifted.push(s.ci);
        stageNote(s.ci);
        continue;
      }
      const ev = chap.events[s.ei], beat = ev.beats[s.bi], key = ev.id + BEAT[s.bi];
      if (ev.id === "7-13" && s.bi === 0) snap("테스트 · 최종 결투 앞");
      if ((ev.need && st.g["호감"] < ev.need) || !visible(beat.if) || !jealousOk(ev) || !beat.choices.length) continue;
      let idx = BEST_PICKS[key];
      if (idx == null || !choiceOk(beat.choices[idx])) idx = beat.choices.findIndex(choiceOk);
      for (const [k, v] of Object.entries(beat.choices[idx].d)) st.g[k] = clamp(st.g[k] + v);
      st.picks[key] = idx;
      stageNote(s.ci);
    }
    st = null;
  }
}
titleScreen();
