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
  "2-01": "manor_garden", "2-02": "great_hall_day", "2-03": "dark_alley", "2-04": "bookshop", "2-05": "great_hall_day",
  "2-06": "classroom", "2-07": "quidditch_pitch", "2-08": "quidditch_pitch", "2-09": "corridor_night", "2-10": "quidditch_pitch",
  "2-10b": "quidditch_pitch", "2-11": "great_hall_day", "2-81": "slytherin_dorm", "2-12": "slytherin_common_room", "2-13": "slytherin_dorm",
  "2-14": "corridor_day", "2-82": "library", "2-15": "slytherin_common_room", "2-16": "forbidden_forest", "2-17": "chamber_secret",
  "2-18": "corridor_day", "2-90": "corridor_night", "2-19": "manor_study", "2-80": "manor_bedroom",
  "3-01": "inn", "3-02": "train_compartment", "3-03": "divination_room", "3-04": "paddock", "3-05": "classroom",
  "3-06": "corridor_night", "3-07": "quidditch_pitch", "3-08": "pub", "3-09": "village_snow", "3-10": "corridor_day",
  "3-81": "village_snow", "3-11": "great_hall_day", "3-12": "classroom", "3-20": "quidditch_pitch", "3-21": "potions_dungeon",
  "3-13": "paddock", "3-14": "library", "3-15": "shrieking_shack", "3-16": "hospital_wing", "3-17": "great_hall_day",
  "3-90": "corridor_night", "3-18": "manor_study", "3-80": "manor_bedroom",
  "4-00": "manor_bedroom", "4-01": "world_cup_camp", "4-02": "great_hall_night", "4-03": "corridor_day", "4-04": "classroom",
  "4-05": "great_hall_night", "4-06": "corridor_day", "4-07": "great_hall_day", "4-08": "classroom", "4-09": "grounds_day",
  "4-83": "quidditch_pitch", "4-10": "library", "4-10b": "owlery", "4-10c": "great_hall_yule", "4-84": "great_hall_yule",
  "4-11": "great_hall_day", "4-12": "prefect_bathroom", "4-13": "black_lake", "4-14": "great_hall_day", "4-15": "black_lake",
  "4-82": "classroom", "4-16": "forbidden_forest", "4-17": "headmaster_office", "4-18": "grounds_night", "4-19": "hospital_wing",
  "4-20": "corridor_day", "4-21": "train_compartment", "4-90": "corridor_night", "4-22": "manor_ballroom", "4-80": "manor_bedroom",
  "5-01": "ministry_atrium", "5-02": "manor_drawing_room", "5-03": "train_compartment", "5-04": "grounds_night", "5-05": "corridor_night",
  "5-06": "entrance_hall", "5-07": "pub", "5-07b": "room_of_requirement", "5-08": "classroom", "5-09": "quidditch_pitch",
  "5-23": "changing_room", "5-82": "quidditch_pitch", "5-10": "corridor_night", "5-24": "old_townhouse", "5-11": "potions_dungeon",
  "5-83": "room_of_requirement", "5-12": "village_snow", "5-13": "pub", "5-14": "great_hall_day", "5-15": "corridor_night",
  "5-16": "entrance_hall", "5-17": "forbidden_forest", "5-18": "potions_dungeon", "5-19": "great_hall_day", "5-20": "mysteries_hall",
  "5-21": "slytherin_common_room", "5-90": "corridor_night", "5-22": "manor_drawing_room_dark", "5-80": "manor_bedroom",
  "6-01": "dark_alley", "6-02": "train_compartment", "6-03": "potions_dungeon", "6-04": "great_hall_yule", "6-81": "slytherin_dorm",
  "6-05": "classroom", "6-06": "village_snow", "6-07": "classroom", "6-08": "slytherin_common_room", "6-14": "quidditch_pitch",
  "6-82": "entrance_hall", "6-09": "girls_bathroom", "6-10": "quidditch_pitch", "6-11": "room_of_requirement", "6-11c": "astronomy_tower",
  "6-12": "black_lake", "6-90": "corridor_night", "6-13": "manor_drawing_room_dark", "6-80": "manor_bedroom",
  "7-01": "manor_drawing_room_dark", "7-02": "manor_drawing_room_dark", "7-03": "manor_drawing_room_dark", "7-04": "forbidden_forest",
  "7-05": "manor_cellar", "7-06": "manor_drawing_room_dark", "7-06b": "manor_cellar", "7-07": "manor_drawing_room_dark",
  "7-08": "room_of_requirement", "7-09": "entrance_hall", "7-10": "shrieking_shack", "7-11": "entrance_hall", "7-12": "forbidden_forest",
  "7-13": "great_hall_day", "7-90": "black_lake", "7-14": "platform",
};
const BG_CHAPTER = "grounds_day"; // 학년 첫 화면
const BG_YEAREND = "manor_study"; // 학년 끝(아버지의 편지)

// 대사 이름 → 인물 그림(art/char/<이름>.webp). 없는 이름은 그림 없이 대사만
const SPRITE_OF = {
  "드라코니아": "draconia", "해리": "harry", "헤르미온느": "hermione", "지니": "ginny", "초": "cho", "론": "ron", "판지": "pansy",
  "아버지": "lucius", "루시우스": "lucius", "어머니": "narcissa", "나시사": "narcissa", "대부": "snape", "스네이프": "snape",
  "크래브": "crabbe", "고일": "goyle", "해그리드": "hagrid", "덤블도어": "dumbledore", "맥고나걸": "mcgonagall", "엄브릿지": "umbridge",
  "루나": "luna", "크룸": "krum", "그분": "voldemort", "죽음을 먹는 자": "death_eater", "톰": "tom", "이모": "bellatrix", "시리우스": "sirius", "루핀": "lupin",
  "프레드": "fred", "조지": "george", "네빌": "neville", "아서": "arthur", "몰리": "molly", "위즐리부인": "molly", "무디": "moody",
  "도비": "dobby", "크리처": "kreacher", "머틀": "myrtle", "록하트": "lockhart", "올리밴더": "ollivander", "필치": "filch",
  "퍼지": "fudge", "트릴로니": "trelawney", "리타": "rita", "자비니": "zabini", "블레이즈": "zabini", "우드": "wood", "올리버": "wood",
  "플린트": "flint", "후치": "hooch", "버크": "burke", "마리에타": "marietta", "세드릭": "cedric",
};
const YOUNG = new Set(["draconia", "harry", "hermione", "ron", "ginny", "pansy", "crabbe", "goyle", "neville", "fred", "george"]); // 1~3학년은 young_
const SMALL = { dobby: 0.55, kreacher: 0.55, hagrid: 1.0 }; // 그림 높이 비율(기본 1). 집요정은 온몸 그림이라 작게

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
  "5-01": { harry: "outfit_harry_casual" }, "7-04": { harry: "outfit_harry_casual" },
};

// CG: "장면키:선택지번호" = 그 선택지를 고른 뒤 결과 글에서, "장면키" = 그 장면 글이 시작될 때.
// if = [장면키, 선택지번호] 그 선택을 했을 때만
const CG_AT = {
  "1-06a:1": "1_06", "1-13a:1": "1_13", "1-14a:0": "1_14", "1-16a:1": "1_16", "1-80a:1": "1_80",
  "2-10b:1": "2_10", "2-10b:2": "2_10b", "2-16b:0": "2_16", "2-17a": "2_17",
  "3-04a:1": "3_04", "3-07a:0": "3_07", "3-08a:0": "3_08", "3-12a:0": "3_12",
  "4-08a:0": "4_08", "4-13a:0": "4_13", "4-18a:2": "4_18",
  "5-05a:0": "5_05", "5-12a:0": "5_12", "5-20b:0": "5_20",
  "6-02a:2": "6_02", "6-04a:0": "6_04", "6-09a": "6_09", "6-10a:0": "6_10", "6-11c": "6_11", "6-80a:0": "6_80",
  "7-06a": "7_06", "7-09b:0": "7_09", "7-11a:1": "7_11", "7-13b:0": "7_13",
};
const CG_IF = { "4-10c": ["4-10b", 0] };
CG_AT["4-10c"] = "4_10";
// CG 이름 → 앨범에 붙일 제목
const CG_TITLE = {
  "1_06": "기차의 악수", "1_13": "이름 없는 선물", "1_14": "소망의 거울", "1_16": "금지된 숲의 소매", "1_80": "부치지 못한 카드",
  "2_10": "경기장의 무릎베개", "2_10b": "레몬 사탕", "2_16": "거미 숲 탈출", "2_17": "비밀의 방",
  "3_04": "호수 위의 벅빅", "3_07": "폭풍 속에서", "3_08": "거품 수염", "3_12": "은빛 암사슴과 수사슴",
  "4_08": "새벽 세 시의 연습", "4_10": "첫 춤", "4_13": "호숫가의 담요", "4_18": "커튼 뒤에서",
  "5_05": "손등의 약", "5_12": "우산 하나", "5_20": "가면 아래의 아버지",
  "6_02": "에피스키", "6_04": "눈 내리는 발코니", "6_09": "머틀의 화장실", "6_10": "우승 뒤의 키스", "6_11": "천문탑", "6_80": "회중시계",
  "7_06": "말포이 저택", "7_09": "등을 맞대고", "7_11": "돌아오기만 해", "7_13": "동트는 대연회장",
};
const ENDING_ART = {
  "진엔딩": "true", "해리": "harry", "사랑의 도피": "elope", "생존": "survive", "엇갈린 마음 · 헤르미온느": "rival_hermione",
  "엇갈린 마음 · 지니": "rival_ginny", "엇갈린 마음 · 초": "rival_cho", "원작 몰락": "fall", "철천지원수": "enemy",
  "가문 파탄": "disowned", "처형": "executed",
};

// 장면 전환 카드에 보여 줄 장소 이름(배경 → 이름)
const PLACE = {
  great_hall_day: "대연회장", great_hall_night: "대연회장 · 밤", great_hall_yule: "대연회장 · 크리스마스 무도회", slytherin_common_room: "슬리데린 휴게실",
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
  "드라코니아": "sly", "판지": "sly", "크래브": "sly", "고일": "sly", "자비니": "sly", "블레이즈": "sly", "플린트": "sly", "톰": "sly", "대부": "sly", "스네이프": "sly",
  "해리": "gry", "헤르미온느": "gry", "론": "gry", "지니": "gry", "네빌": "gry", "프레드": "gry", "조지": "gry", "우드": "gry", "올리버": "gry", "맥고나걸": "gry",
  "초": "rav", "루나": "rav", "마리에타": "rav", "세드릭": "huf",
  "그분": "dark", "이모": "dark", "아버지": "dark", "루시우스": "dark",
};

// 날씨 · 분위기 입자: 배경 또는 사건 → snow · rain · candle · dust
const WEATHER = {
  village_snow: "snow", great_hall_yule: "snow", great_hall_night: "candle", great_hall_day: "dust", library: "dust", potions_dungeon: "candle",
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
