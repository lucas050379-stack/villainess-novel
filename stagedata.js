// 테스트판: 주소에 ?unlock 이 있으면 앨범 등이 전부 열리고, 저장도 따로(NS) 씀
const UNLOCK = /[?&]unlock/.test(location.search);
const NS = UNLOCK ? "villainess-malfoy-test" : "villainess-malfoy";

// 무대 데이터: 사건 → 배경, 말하는 사람 → 인물 그림, CG 가 뜨는 자리, 엔딩 그림, 옷.
// 그림 파일은 art/<bg|char|cg|ending>/<이름>.webp (tools/import_art.py 가 만듦).

// 사건(또는 장면) → 배경. 장면 키(예 "4-10b")가 있으면 그게 사건 키보다 먼저
const BG_OF = {
  "1-01": "manor_drawing_room", "1-02": "manor_bedroom", "1-03": "wizard_bank", "1-04": "wand_shop", "1-05": "robe_shop",
  "1-06": "platform", "1-07": "great_hall_night", "1-08": "potions_dungeon", "1-09": "grounds_day", "1-10": "slytherin_common_room",
  "1-11": "great_hall_night", "1-12": "quidditch_pitch", "1-13": "manor_drawing_room", "1-14": "mirror_room", "1-15": "hagrid_hut",
  "1-16": "forbidden_forest", "1-17": "great_hall_day", "1-18": "corridor_night", "1-19": "great_hall_night", "1-90": "muggle_street",
  "1-20": "manor_study", "1-80": "manor_bedroom",
  "1-31": "library", "1-32": "entrance_hall", "1-33": "corridor_day", "1-34": "potions_dungeon",
  "2-01": "manor_garden", "2-02": "great_hall_day", "2-03": "dark_alley", "2-04": "bookshop", "2-05": "great_hall_day",
  "2-06": "classroom", "2-07": "quidditch_pitch", "2-08": "quidditch_pitch", "2-09": "corridor_night", "2-10": "quidditch_pitch",
  "2-10b": "quidditch_pitch", "2-11": "great_hall_day", "2-81": "slytherin_dorm", "2-12": "slytherin_common_room", "2-13": "slytherin_dorm",
  "2-14": "corridor_day", "2-82": "library", "2-15": "slytherin_common_room", "2-16": "forbidden_forest", "2-17": "chamber_secret",
  "2-18": "corridor_day", "2-90": "corridor_night", "2-19": "manor_study", "2-80": "manor_bedroom",
  "2-31": "greenhouse", "2-32": "library", "2-33": "grounds_day", "2-34": "great_hall_night",
  "3-01": "inn", "3-02": "train_compartment", "3-03": "divination_room", "3-04": "paddock", "3-05": "classroom",
  "3-06": "corridor_night", "3-07": "quidditch_pitch", "3-08": "pub", "3-09": "village_snow", "3-10": "corridor_day",
  "3-81": "village_snow", "3-11": "great_hall_day", "3-12": "classroom", "3-20": "quidditch_pitch", "3-21": "potions_dungeon",
  "3-13": "paddock", "3-14": "library", "3-15": "shrieking_shack", "3-16": "hospital_wing", "3-17": "great_hall_day",
  "3-90": "corridor_night", "3-18": "manor_study", "3-80": "manor_bedroom",
  "3-31": "library", "3-32": "entrance_hall", "3-33": "corridor_day", "3-34": "train_compartment",
  "4-00": "manor_bedroom", "4-01": "world_cup_camp", "4-02": "great_hall_night", "4-03": "corridor_day", "4-04": "classroom",
  "4-05": "great_hall_night", "4-06": "corridor_day", "4-07": "great_hall_day", "4-08": "classroom", "4-09": "grounds_day",
  "4-83": "quidditch_pitch", "4-10": "library", "4-10b": "owlery", "4-10c": "great_hall_yule", "4-84": "great_hall_yule",
  "4-11": "great_hall_day", "4-12": "prefect_bathroom", "4-13": "black_lake", "4-14": "great_hall_day", "4-15": "black_lake",
  "4-82": "classroom", "4-16": "forbidden_forest", "4-17": "headmaster_office", "4-18": "grounds_night", "4-19": "hospital_wing",
  "4-20": "corridor_day", "4-21": "train_compartment", "4-90": "corridor_night", "4-22": "manor_ballroom", "4-80": "manor_bedroom",
  "4-31": "paddock", "4-32": "classroom", "4-33": "library", "4-34": "grounds_day",
  "5-01": "ministry_atrium", "5-02": "manor_drawing_room", "5-03": "train_compartment", "5-04": "grounds_night", "5-05": "corridor_night",
  "5-06": "entrance_hall", "5-07": "pub", "5-07b": "room_of_requirement", "5-08": "classroom", "5-09": "quidditch_pitch",
  "5-23": "changing_room", "5-82": "quidditch_pitch", "5-10": "corridor_night", "5-24": "old_townhouse", "5-11": "potions_dungeon",
  "5-83": "room_of_requirement", "5-12": "village_snow", "5-13": "pub", "5-14": "great_hall_day", "5-15": "corridor_night",
  "5-16": "entrance_hall", "5-17": "forbidden_forest", "5-18": "potions_dungeon", "5-19": "great_hall_day", "5-20": "mysteries_hall",
  "5-21": "slytherin_common_room", "5-90": "corridor_night", "5-22": "manor_drawing_room_dark", "5-80": "manor_bedroom",
  "5-31": "library", "5-32": "corridor_day", "5-33": "owlery", "5-34": "black_lake",
  "6-01": "dark_alley", "6-02": "train_compartment", "6-03": "potions_dungeon", "6-04": "great_hall_yule", "6-81": "slytherin_dorm",
  "6-05": "classroom", "6-06": "village_snow", "6-07": "classroom", "6-08": "slytherin_common_room", "6-14": "quidditch_pitch",
  "6-82": "entrance_hall", "6-09": "girls_bathroom", "6-10": "quidditch_pitch", "6-11": "room_of_requirement", "6-11c": "astronomy_tower",
  "6-31": "library", "6-32": "great_hall_day", "6-33": "slytherin_common_room", "6-34": "corridor_night",
  "6-12": "black_lake", "6-90": "corridor_night", "6-13": "manor_drawing_room_dark", "6-80": "manor_bedroom",
  "7-01": "manor_drawing_room_dark", "7-02": "manor_drawing_room_dark", "7-03": "manor_drawing_room_dark", "7-04": "forbidden_forest",
  "7-05": "manor_cellar", "7-06": "manor_drawing_room_dark", "7-06b": "manor_cellar", "7-07": "manor_drawing_room_dark",
  "7-08": "room_of_requirement", "7-09": "entrance_hall", "7-10": "shrieking_shack", "7-11": "entrance_hall", "7-12": "forbidden_forest",
  "7-13": "great_hall_day", "7-90": "black_lake", "7-14": "platform",
  "7-31": "great_hall_night", "7-32": "corridor_night", "7-33": "manor_drawing_room_dark",
};
const BG_CHAPTER = "grounds_day"; // 학년 첫 화면
const BG_YEAREND = "manor_study"; // 학년 끝(아버지의 편지)

// 대사 이름 → 인물 그림(art/char/<이름>.webp). 없는 이름은 그림 없이 대사만
const SPRITE_OF = {
  "드라코니아": "draconia", "해리": "harry", "헤르미온느": "hermione", "지니": "ginny", "초": "cho", "론": "ron", "팬지": "pansy",
  "아버지": "lucius", "루시우스": "lucius", "어머니": "narcissa", "나르시사": "narcissa", "대부": "snape", "스네이프": "snape",
  "크레이브": "crabbe", "고일": "goyle", "해그리드": "hagrid", "덤블도어": "dumbledore", "맥고나걸": "mcgonagall", "엄브리지": "umbridge",
  "루나": "luna", "크룸": "krum", "그분": "voldemort", "슬러그혼": "slughorn", "크라우치": "crouch", "죽음을 먹는 자": "death_eater", "톰": "tom", "이모": "bellatrix", "시리우스": "sirius", "루핀": "lupin",
  "프레드": "fred", "조지": "george", "네빌": "neville", "아서": "arthur", "몰리": "molly", "위즐리부인": "molly", "무디": "moody",
  "모자": "hat", "아라고그": "aragog", "그롭": "grawp", "도비": "dobby", "크리처": "kreacher", "머틀": "myrtle", "록하트": "lockhart", "올리밴더": "ollivander", "필치": "filch",
  "퍼지": "fudge", "트릴로니": "trelawney", "리타": "rita", "자비니": "zabini", "블레이즈": "zabini", "우드": "wood", "올리버": "wood",
  "플린트": "flint", "후치": "hooch", "버크": "burke", "마리에타": "marietta", "세드릭": "cedric",
};
const YOUNG = new Set(["draconia", "harry", "hermione", "ron", "ginny", "pansy", "crabbe", "goyle", "neville", "fred", "george"]); // 1~3학년은 young_
const SMALL = { dobby: 0.55, kreacher: 0.55, hagrid: 1.0, hat: 0.6, aragog: 1.3 }; // 그림 높이 비율(기본 1). 집요정은 온몸 그림이라 작게

// 옷(4학년부터 — 1~3학년은 어린 판이 교복뿐). 사건/장면 키 → {그림: 옷 그림}
const OUTFIT_OF = {
  "4-10c": { draconia: "outfit_draconia_ball", harry: "outfit_harry_ball", hermione: "outfit_hermione_ball" },
  "4-84": { draconia: "outfit_draconia_ball", harry: "outfit_harry_ball", hermione: "outfit_hermione_ball" },
  "4-22": { draconia: "outfit_draconia_ball" },
  "5-09": { draconia: "outfit_draconia_quidditch" }, "5-23": { draconia: "outfit_draconia_quidditch", ginny: "outfit_ginny_quidditch" },
  "5-82": { ginny: "outfit_ginny_quidditch", harry: "outfit_harry_quidditch" },
  "6-14": { draconia: "outfit_draconia_quidditch", harry: "outfit_harry_quidditch", ginny: "outfit_ginny_quidditch" },
  "6-10": { harry: "outfit_harry_quidditch", ginny: "outfit_ginny_quidditch" },
  "6-82": { harry: "outfit_harry_quidditch", ginny: "outfit_ginny_quidditch" },
  "4-00": { draconia: "outfit_draconia_casual" }, "4-80": { draconia: "outfit_draconia_casual" },
  "5-80": { draconia: "outfit_draconia_casual" }, "6-80": { draconia: "outfit_draconia_casual" },
  "7-04": { harry: "outfit_harry_casual" },
  // 11-29: 학교 밖 장면 옷 — 1~3학년 어린 판 사복 · 4~7학년 사복 · 그분이 차지한 저택(5-22 · 6-13 · 7학년)은 검은 드레스
  "1-01": { draconia: "outfit_young_draconia_casual" }, "1-02": { draconia: "outfit_young_draconia_casual" }, "1-03": { draconia: "outfit_young_draconia_casual" }, "1-04": { draconia: "outfit_young_draconia_casual" }, "1-05": { draconia: "outfit_young_draconia_casual" }, "1-13": { draconia: "outfit_young_draconia_casual" }, "1-20": { draconia: "outfit_young_draconia_casual" }, "1-80": { draconia: "outfit_young_draconia_casual" }, "2-01": { draconia: "outfit_young_draconia_casual" }, "2-03": { draconia: "outfit_young_draconia_casual" }, "2-04": { draconia: "outfit_young_draconia_casual" }, "2-19": { draconia: "outfit_young_draconia_casual" }, "2-80": { draconia: "outfit_young_draconia_casual" }, "3-01": { draconia: "outfit_young_draconia_casual" }, "3-18": { draconia: "outfit_young_draconia_casual" }, "3-80": { draconia: "outfit_young_draconia_casual" },
  "5-22": { draconia: "outfit_draconia_dark" }, "6-13": { draconia: "outfit_draconia_dark" }, "7-01": { draconia: "outfit_draconia_dark" }, "7-02": { draconia: "outfit_draconia_dark" }, "7-03": { draconia: "outfit_draconia_dark" }, "7-05": { draconia: "outfit_draconia_dark" }, "7-06": { draconia: "outfit_draconia_dark" }, "7-07": { draconia: "outfit_draconia_dark" }, "7-33": { draconia: "outfit_draconia_dark" },
  "4-01": { draconia: "outfit_draconia_casual" }, "5-01": { draconia: "outfit_draconia_casual", harry: "outfit_harry_casual" }, "5-02": { draconia: "outfit_draconia_casual" },
  "4-83": { cho: "outfit_cho_quidditch" },
};

// CG: "장면키:선택지번호" = 그 선택지를 고른 뒤 결과 글에서, "장면키" = 그 장면 글이 시작될 때.
// if = [장면키, 선택지번호] 그 선택을 했을 때만
const CG_AT = {
  "1-06a:1": "1_06", "1-13a:1": "1_13", "1-14a:0": "1_14", "1-16a:1": "1_16", "1-80a:1": "1_80",
  "2-10b:1": "2_10", "2-10b:2": "2_10b", 
  "3-04a:1": "3_04", "3-07a:0": "3_07", "3-08a:0": "3_08", "3-12a:0": "3_12",
  "4-08a:0": "4_08", "4-13a:0": "4_13", "4-18a:2": "4_18",
  "5-05a:0": "5_05", "5-12a:0": "5_12", "5-20b:0": "5_20",
  "6-02a:2": "6_02", "6-04a:0": "6_04", "6-10a:0": "6_10", "6-80a:0": "6_80",
  "7-11a:1": "7_11", "7-13b:0": "7_13b", "7-13b:1": "7_13c", "7-13c": "7_13",
  // 11-29 보강
  "2-14a:0": "2_14", "3-02a:1": "3_02", "3-10a:2": "3_10", "4-03a:1": "4_03", "4-14a:0": "4_14", "6-09c:1": "6_09b",
  "5-23b:0": "5_23", "6-13b:1": "6_13", "7-02a:0": "7_02",
  "7-04a:0": "7_04", "7-10b:0": "7_10", "7-10b:1": "7_10",
  "2-81a:0": "2_81", "3-13a:1": "3_13", "4-00b:1": "4_00", "6-81a:0": "6_81", "2-04a:2": "2_04", // 11-29 설렘 CG
};
// CG 를 선택 결과 · 장면 시작이 아니라 이 글이 든 대사 줄에서 띄움(11-29 사용자: 벅빅에 인사도 안 했는데 타고 있음 — 그림 속 순간에 맞춤). 배열 = 어느 하나
const CG_WAIT = {
  "2_04": "숨을 고르다",
  "4_03": "흰 족제비가 된 건", // 앞 그림(족제비)도 그 줄에서, 본 그림은 "웃었어?! 포터!" 에서
  "6_04": "발코니로 빠져나간다", "6_80": "뚜껑 안쪽에 새긴",
  "7_13b": "주문이 하나로 엉켜", "7_13c": "드라코니아 앞을 막아선다", "7_13": ["해리가 돌아본다", "무릎을 꿇고 드라코니아를 일으킨다"], "6_81": "목도리 두 개를 겹쳐",
};
const CG_IF = {};
// 장면 첫 줄이 아니라 이 글이 나오는 줄에서 띄우는 CG: 장면 → [줄에 든 글, CG]. 그림 속 순간이 장면 뒤쪽에 있을 때(11-29)
// 조건 줄(예: 2-17a 의 비밀의 방은 2-13① 길에만)에 든 글이면 그 길에서만 뜸
const CG_LINE = {
  "2-11b": ["검은 뱀이 튀어나와", "2_11"], "2-16b": ["신선한 고기를 마다할", "2_16"], "2-17a": ["흐릿한 소년이 돌바닥", "2_17"], "4-10c": ["해리가 드라코니아의 손을 잡고 무도장", "4_10"],
  "4-83a": ["초 챙이잖아", "4_83"], "5-11a": ["대부는 한참 숙제 더미만", "5_11"], "5-24b": ["진짜 왔네", "5_24"],
  "6-09a": ["그분의 편지는 이제 날짜만 적혀 온다", "6_09"], "6-11c": ["천문탑 꼭대기.", "6_11"], "7-06a": ["아이 셋", "7_06"],
  "7-12a": ["금지된 숲, 새벽", "7_12"], "7-09c": ["대리석 계단 위에서 가면 셋이", "7_09"], "7-08a": ["악마의 불이 터져 나온다", "7_08"],
};
// CG 이름 → 앨범에 붙일 제목
const CG_TITLE = {
  "1_06": "기차의 악수", "1_13": "이름 없는 선물", "1_14": "소망의 거울", "1_16": "금지된 숲의 소매", "1_80": "부치지 못한 카드",
  "2_10": "경기장의 무릎베개", "2_10b": "레몬 사탕", "2_11": "뱀의 말","2_16": "거미 숲 탈출", "2_17": "비밀의 방",
  "3_04": "호수 위의 벅빅", "3_07": "폭풍 속에서", "3_08": "거품 수염", "3_12": "은빛 암사슴과 수사슴",
  "4_08": "새벽 세 시의 연습", "4_10": "첫 춤", "4_13": "호숫가의 담요", "4_18": "커튼 뒤에서",
  "5_05": "손등의 약", "5_12": "우산 하나", "5_20": "가면 아래의 아버지",
  "6_02": "에피스키", "6_04": "눈 내리는 발코니", "6_09": "머틀의 화장실", "6_10": "난간 너머의 손", "6_11": "천문탑", "6_80": "회중시계",
  "7_06": "말포이 저택", "7_09": "네빌과 등을 맞대고", "7_11": "돌아오기만 해", "7_13": "동트는 대연회장", "7_08": "불길 위의 빗자루", "7_13b": "쓰러지는 그분", "7_13c": "내 뒤에 있어",
  "2_14": "밸런타인의 난쟁이", "3_02": "초콜릿 반쪽", "3_10": "깍지 낀 손", "4_03": "웃었어?! 포터!", "4_14": "질투해?", "6_09b": "젖은 소매",
  "4_83": "래번클로의 수색꾼", "5_23": "지니의 악수", "2_81": "짝짝이 장갑", "3_13": "손수건", "4_00": "연고", "6_81": "목도리 두 개", "2_04": "서가 뒤에서", "5_24": "겨우살이 아래", "6_13": "다 진짜예요", "7_02": "세 번째의 은빛", "7_12": "나르시사의 거짓말", "5_11": "폐심술", "7_04": "은빛 암사슴", "7_10": "네가 고른 아이",
};
const ENDING_ART = {
  "진엔딩": "true", "해리": "harry", "사랑의 도피": "elope", "생존": "survive", "엇갈린 마음 · 헤르미온느": "rival_hermione",
  "엇갈린 마음 · 지니": "rival_ginny", "엇갈린 마음 · 초": "rival_cho", "원작 몰락": "fall", "철천지원수": "enemy",
  "가문 파탄": "disowned", "처형": "executed",
  "해리 아침": "harry_morning", "사랑의 도피 아침": "elope_morning", "생존 아침": "survive_morning", "원작 몰락 아침": "fall_morning",
  "엇갈린 마음 · 헤르미온느 아침": "rival_hermione_morning", "엇갈린 마음 · 초 아침": "rival_cho_morning", "엇갈린 마음 · 지니 아침": "rival_ginny_morning",
};

// 장면 전환 카드에 보여 줄 장소 이름(배경 → 이름)
const PLACE = {
  great_hall_day: "대연회장", great_hall_ruined: "무너진 대연회장", great_hall_night: "대연회장 · 밤", great_hall_yule: "대연회장 · 크리스마스 무도회", slytherin_common_room: "슬리데린 휴게실",
  slytherin_dorm: "슬리데린 여학생 기숙사", potions_dungeon: "지하 마법약 교실", classroom: "빈 교실", corridor_day: "호그와트 복도",
  corridor_night: "호그와트 복도 · 밤", library: "도서관", grounds_day: "호그와트 운동장", grounds_night: "호그와트 운동장 · 밤",
  quidditch_pitch: "퀴디치 경기장", forbidden_forest: "금지된 숲", hagrid_hut: "해그리드의 오두막", hospital_wing: "병동",
  astronomy_tower: "천문탑", girls_bathroom: "머틀의 화장실", room_of_requirement: "필요의 방", headmaster_office: "교장실",
  black_lake: "검은 호수", mirror_room: "빈 교실 · 소망의 거울", chamber_secret: "비밀의 방", owlery: "부엉이 탑",
  manor_drawing_room: "말포이 저택 · 응접실", manor_drawing_room_dark: "말포이 저택 · 응접실", manor_study: "말포이 저택 · 서재",
  manor_bedroom: "말포이 저택 · 드라코니아의 방", manor_cellar: "말포이 저택 · 지하실", manor_garden: "말포이 저택 · 정원",
  manor_ballroom: "말포이 저택 · 무도회장", magic_alley: "다이애건 앨리", dark_alley: "녹턴 앨리", wizard_bank: "그린고츠",
  wand_shop: "올리밴더의 가게", robe_shop: "마담 말킨의 옷가게", bookshop: "플러리시 앤 블러츠", platform: "9와 3/4 승강장",
  train_compartment: "호그와트 급행", village_snow: "호그스미드", tea_shop: "마담 퍼디풋 찻집", pub: "스리 브룸스틱스",
  shrieking_shack: "비명 지르는 오두막", inn: "리키 콜드런", burrow: "버로우", world_cup_camp: "퀴디치 월드컵 야영지",
  graveyard: "리틀 행글턴 묘지", ministry_atrium: "마법부 아트리움", mysteries_hall: "신비부", old_townhouse: "그리몰드가 12번지",
  muggle_street: "프리벳가", entrance_hall: "호그와트 현관 홀", divination_room: "점술 교실", greenhouse: "온실",
  prefect_bathroom: "반장 욕실", courtroom: "마법부 법정", paddock: "해그리드의 방목장", changing_room: "퀴디치 탈의실",
};

// 이름표 색(기숙사 · 어른)
const HOUSE = {
  "드라코니아": "sly", "팬지": "sly", "크레이브": "sly", "고일": "sly", "자비니": "sly", "블레이즈": "sly", "플린트": "sly", "톰": "sly", "대부": "sly", "스네이프": "sly",
  "해리": "gry", "헤르미온느": "gry", "론": "gry", "지니": "gry", "네빌": "gry", "프레드": "gry", "조지": "gry", "우드": "gry", "올리버": "gry", "맥고나걸": "gry",
  "초": "rav", "루나": "rav", "마리에타": "rav", "세드릭": "huf",
  "그분": "dark", "죽음을 먹는 자": "dark", "이모": "dark", "아버지": "dark", "루시우스": "dark",
};

// 날씨 · 분위기 입자: 배경 또는 사건 → snow · rain · candle · dust
// 움직이는 CG(11-29): CG → [이 글이 든 대사 줄이 나오기 시작할 때 바뀜, 그 줄에서 몇 ms 뒤(기본 0 — 사용자: 대사 시작점에), 거꾸로(CG → 시작 장면)]. 시작 장면 그림은 art/cgmove/<CG>_start
// 바뀌는 줄은 세 분량(라이트 · 노말 · 하드)에 다 있는 줄로 고름
const CG_MOVE = {
  "6_04": ["요즘 무슨 일 있지", 1800], // 성을 보던 뒷모습 → 해리가 묻자 돌아봄(발코니 줄에서 CG 가 뜨고, 같은 줄 끝의 물음에서)
  "5_12": ["비가 쏟아진다"], // 우산에 가린 얼굴 → 우산이 들리며 웃는 얼굴
  "6_10": ["모두 앞에서"], // 닿기 직전의 두 손 → 맞잡음
  "7_13": [["해리가 돌아본다", "이겼잖아"], 1500], // 떨어져 선 둘 → 손을 맞잡음
  "4_10": ["손을 잡고 무도장"], // 눈을 내리깐 채 → 손을 잡음
  "6_11": ["넌 살인자가 아니란다", 0, true], // 지팡이를 겨눔 → 덤블도어의 말에 내려감
  "7_11": ["처음으로 드라코니아에게 입을 맞춘다"], // 이마를 맞댄 채 → 입맞춤
  // 11-29 앞 그림(장면 두 단계): 앞 그림이 먼저 뜨고, 이 대사에서 본 CG 로
  "1_06": ["그리고 손을 잡는다"], "1_16": ["켄타우로스가 나타날 때까지"], "1_80": ["작년 카드의 글씨"],
  "2_10": ["무릎을 꿇고"], "2_10b": ["잠든 줄 알았던 해리가"], "2_81": ["짝짝이 장갑을 끼고"],
  "3_02": ["덜덜 떨리는 손으로"], "3_07": ["떨어지는 해리를"], "3_13": ["손수건을 건넨다"],
  "4_00": ["연고를 찾아와"], "4_03": ["웃었어?! 포터!"], "4_14": ["질투해?"],
  "4_18": ["머리를 조용히 끌어안는다"], "5_05": ["약을 바르며"], "5_20": ["엑스펠리아르무스"],
  "5_23": ["악수를 청한다"], "6_02": ["에피스키"], "6_13": ["어머니가 딸을 오래"],
  "7_02": ["세 번째에야 은빛이"], "7_04": ["해리가 숨을 멈춘다"], "2_16": ["낡은 포드 앵글리아"],
  "2_17": ["눈을 뜨니 비밀의 방"], "4_83": ["초가 스니치를 낚아채고"], "5_24": ["별을 다는 해리를 받쳐 주다"],
  "6_09": ["문을 닫자마자 다리가 풀린다"], "7_06": ["이모가 드라코니아의 어깨를 움켜쥔다"], "7_12": ["해리 위로 몸을 숙인다"],
  "7_08": ["불길 위로 빗자루 소리가 들린다"],
  // 11-29 앞 그림 다시 뽑기
  "1_14": ["나는 네 옆에 있었어"], "2_14": ["난쟁이가 해리를 깔고"], "3_04": ["벅빅의 등에 올라"],
  "3_08": ["거품 수염이 생겼다"], "3_10": ["손가락이 깍지"], "3_12": ["은빛 암사슴이 튀어나와"],
  "4_13": ["담요 끝을 여며"], "7_10": [["대부의 숨이 돌아온다", "은빛 기억을 해리에게 건네고 눈을 감는다"]], "2_11": ["해리가 앞으로 나서"],
  "4_08": ["손이 겹친다"], "6_09b": ["젖은 소매로"],
};
// CG · 엔딩 그림 위에 흘리는 입자(11-29). 없으면 배경의 날씨를 그대로
const CG_FX = {
  "1_06": "dust", "1_13": "snow", "1_14": "sparkle", "1_16": "candle", "1_80": "candle", "2_10": "dust", "2_10b": "dust",
  "2_11": "candle", "2_14": "petal", "2_16": "rain", "2_17": "dust", "3_02": "dust", "3_04": "dust", "3_07": "rain",
  "3_08": "candle", "3_10": "dust", "3_12": "sparkle", "4_03": "dust", "4_08": "candle", "4_10": "sparkle", "4_13": "dust",
  "4_14": "candle", "4_18": "candle", "4_83": "dust", "5_05": "dust", "5_11": "dust", "5_12": "rain", "5_20": "dust",
  "5_23": "dust", "5_24": "candle", "6_02": "sparkle", "6_04": "snow", "6_09": "dust", "6_09b": "rain", "6_10": "confetti",
  "6_11": "dust", "6_13": "candle", "6_80": "candle", "7_02": "sparkle", "7_04": "snow", "7_06": "candle", "7_08": "ember",
  "7_09": "ember", "7_10": "dust", "7_11": "dust", "7_12": "dust", "7_13": "dust", "7_13b": "ember", "7_13c": "ember",
  "true": "dust", harry: "dust", elope: "dust", survive: "dust", rival_hermione: "dust", rival_ginny: "dust", rival_cho: "dust",
  rival_hermione_morning: "dust", rival_cho_morning: "dust", harry_morning: "dust", elope_morning: "dust", survive_morning: "dust", fall_morning: "dust",
  "2_81": "candle", "3_13": "dust", "4_00": "dust", "6_81": "candle", "2_04": "dust", rival_ginny_morning: "dust", fall: "dust", executed: "ember",
};
const WEATHER = {
  village_snow: "snow", great_hall_yule: "snow", great_hall_night: "candle", great_hall_day: "dust", great_hall_ruined: "dust", library: "dust", potions_dungeon: "candle",
  "1-13": "snow", "2-81": "snow", "3-81": "snow", "6-04": "snow", "6-81": "snow", "7-04": "snow", "5-24": "snow",
  "3-02": "rain", "3-07": "rain", "5-12": "rain",
};

// 배경음악(sound/bgm/<이름>.mp3). 사건 → 곡이 먼저, 없으면 배경 → 곡, 그것도 없으면 school
const BGM_OF_EVENT = {
  "2-17": "battle", "4-18": "battle", "5-20": "battle", "7-08": "battle", "7-09": "battle", "7-13": "battle", "4-09": "battle", "1-18": "battle",
  "6-12": "sad", "5-21": "sad", "7-10": "sad", "7-12": "sad", "6-13": "manor", "6-09": "sad",
};
const BGM_OF_BG = {
  manor_drawing_room: "manor", manor_drawing_room_dark: "manor", manor_study: "manor", manor_cellar: "manor", manor_garden: "manor",
  manor_ballroom: "manor", manor_bedroom: "manor", dark_alley: "night", forbidden_forest: "night", corridor_night: "night",
  graveyard: "battle", chamber_secret: "night", shrieking_shack: "night", mysteries_hall: "night", grounds_night: "night",
  astronomy_tower: "night", old_townhouse: "night", courtroom: "manor",
};

// 음악 출처(CC-BY 는 밝혀야 함). 원본 · 링크는 C:/dev/source/villainess-malfoy/sound/CREDITS.md
const CREDITS = [
  ["타이틀", "Peaceful Fantasy Music", "TheoJT", "CC BY 4.0", "freesound.org/people/TheoJT/sounds/698282"],
  ["학교", "The Clockmaker Song Loop", "StephieQueen", "CC BY 4.0", "freesound.org/people/StephieQueen/sounds/587385"],
  ["밤", "Shadow Maker - Library", "TheMovieMacher", "CC0", "freesound.org/people/TheMovieMacher/sounds/481652"],
  ["저택", "Suspenseful Strings Music 01", "Magmi.Soundtracks", "CC0", "freesound.org/people/Magmi.Soundtracks/sounds/475737"],
  ["설렘", "Beautiful Romantic Piano", "UNIVERSFIELD", "CC BY 4.0", "freesound.org/people/UNIVERSFIELD/sounds/702866"],
  ["슬픔", "Melancholy violin, piano", "Ixwolf", "CC0", "freesound.org/people/Ixwolf/sounds/547076"],
  ["전투", "Epic Orchestral Battle/Film Score", "Leonard.B.Blaesing", "CC BY 4.0", "freesound.org/people/Leonard.B.Blaesing/sounds/527314"],
  ["엔딩", "Emotional Lil Orchestra", "luhenriking", "CC0", "freesound.org/people/luhenriking/sounds/435924"],
];

// 인물 사전 초상화: 얼굴 위치가 기본(가운데 위)과 다른 그림만. background-position
const FACE_POS = { dobby: "50% 4%", kreacher: "50% 6%", hagrid: "50% 2%", myrtle: "50% 6%" };
