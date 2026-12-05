// 테스트판: 주소에 ?unlock 이 있으면 앨범 등이 전부 열리고, 저장도 따로(NS) 씀
const UNLOCK = /[?&]unlock/.test(location.search);
const NS = UNLOCK ? "villainess-malfoy-test" : "villainess-malfoy";

// 무대 데이터: 사건 → 배경, 말하는 사람 → 인물 그림, CG 가 뜨는 자리, 엔딩 그림, 옷.
// 그림 파일은 art/<bg|char|cg|ending>/<이름>.webp (tools/import_art.py 가 만듦).

// 사건(또는 장면) → 배경. 장면 키(예 "4-10b")가 있으면 그게 사건 키보다 먼저
const BG_OF = {
  "1-16a": "corridor_night", "1-19a": "hospital_wing", "4-01b": "forbidden_forest", "6-12a": "grounds_night", // 12-02 장면 첫머리가 다른 곳(뒤는 BG_LINE)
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
  "3-01": "magic_alley", "3-02": "train_compartment", "3-03": "divination_room", "3-04": "paddock", "3-05": "classroom",
  "3-06": "corridor_night", "3-07": "quidditch_pitch", "3-08": "pub", "3-09": "village_snow", "3-10": "corridor_day",
  "3-81": "village_snow", "3-11": "great_hall_day", "3-12": "classroom", "3-20": "quidditch_pitch", "3-21": "potions_dungeon",
  "3-13": "paddock", "3-14": "library", "3-15": "shrieking_shack", "3-16": "hospital_wing", "3-16b": "paddock", "3-16c": "grounds_night", /* 12-02 시간을 되돌린 뒤: 오두막 뒤 호박밭 → 달밤 호숫가(탑 · 병동은 BG_LINE) */ "3-17": "great_hall_day",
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
  "5-16": "entrance_hall", "5-17": "forbidden_forest", "5-18": "potions_dungeon", "5-19": "forbidden_forest", "5-25": "great_hall_day", "6-15": "corridor_night", "7-15": "magic_alley", "7-15b": "wizard_bank", "7-15c": "wizard_bank", "5-20": "mysteries_hall",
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
  "7-13": "great_hall_day", "7-90": "black_lake",
  "7-31": "great_hall_night", "7-32": "corridor_night", "7-33": "manor_drawing_room_dark",
};
// 12-02 장면 도중 글이 다른 곳으로 가는 줄: 장면 → [[그 줄에 든 글(여럿이면 어느 하나), 배경, 교복으로(옷 연결 끔)], …]. 판마다 줄이 달라 글을 여럿 적음
const BG_LINE = {
  "1-13a": [[["밤, 드라코니아의 방", "선물을 보내 줄 가족이 없다는 소문"], "manor_bedroom"]],
  "1-16a": [[["일주일 뒤 밤 열한 시"], "forbidden_forest"]],
  "1-19a": [[["학년말 연회."], "great_hall_night"], [["다음 날 아침 호그스미드 역"], "platform"]],
  "2-09a": [[["그날 밤 슬리데린 휴게실"], "slytherin_common_room"]],
  "3-06a": [[["그날 밤 전교생이 대연회장"], "great_hall_night"], [["이튿날 해 질 녘"], "grounds_day"]],
  "5-25a": [[["현관홀. 해리가 벽을 짚고"], "entrance_hall"], [["엄브리지 방."], "pink_office"]],
  "7-15a": [[["은행 안."], "wizard_bank"]],
  "7-15c": [[["한참을 날아"], "black_lake"]],
  "3-16c": [[["서쪽 탑 창문 앞"], "astronomy_tower"], [["날개가 달을 가로지른다. 둘은 병동 문이"], "hospital_wing"]],
  "3-10a": [[["그날 밤, 불 꺼진 빈 교실", "그날 밤 지하로 내려가던"], "classroom"]],
  "4-05a": [[["밤, 집에 보낼 편지를 들고", "밤, 부엉이 탑"], "owlery"]],
  "4-07a": [[["그날 저녁 복도"], "corridor_night"]],
  "4-11a": [[["눈 덮인 비탈을 내려가는"], "hagrid_hut"]],
  "4-22a": [[["손님들이 아버지 서재에 모인다"], "manor_study"]],
  "5-18a": [[["그날 밤 천문학 실기 시험"], "astronomy_tower"]],
  "6-06b": [[["저녁, 연회장에 소문이"], "great_hall_night", true]],
  "6-12a": [[["며칠 뒤, 호숫가에서", "며칠 뒤, 덤블도어의 장례식"], "black_lake"]],
};
const BG_CHAPTER = "grounds_day"; // 학년 첫 화면
const BG_YEAREND = "platform"; // 학년 끝(돌아가는 기차 승강장 — 아버지의 편지를 빼면서 서재에서 바꿈, 12-02)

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
  "퀴렐": "quirrell", "웜테일": "wormtail", "페티그루": "wormtail", "케이티": "katie", "그레이백": "greyback", "플뢰르": "fleur", "카르카로프": "karkaroff", "버논": "vernon", // 12-01 빠진 인물
};
const YOUNG = new Set(["draconia", "harry", "hermione", "ron", "ginny", "pansy", "crabbe", "goyle", "neville", "fred", "george"]); // 1~2학년은 young_(11-30: 3~4학년은 mid_ 가 있으면 그것)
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
  "4-00": { draconia: "outfit_mid_draconia_casual", harry: "outfit_mid_harry_casual", ginny: "outfit_mid_ginny_casual", fred: "outfit_fred_casual", george: "outfit_george_casual" }, "4-80": { draconia: "outfit_mid_draconia_casual" },
  "5-80": { draconia: "outfit_draconia_casual" }, "6-80": { draconia: "outfit_draconia_casual" },
  "7-04": { harry: "outfit_y7_harry_casual", hermione: "outfit_y7_hermione_casual" },
  // 11-29: 학교 밖 장면 옷 — 1~3학년 어린 판 사복 · 4~7학년 사복 · 그분이 차지한 저택(5-22 · 6-13 · 7학년)은 검은 드레스
  "1-01": { draconia: "outfit_young_draconia_casual" }, "1-02": { draconia: "outfit_young_draconia_casual" }, "1-03": { draconia: "outfit_young_draconia_casual" }, "1-04": { draconia: "outfit_young_draconia_casual" }, "1-05": { draconia: "outfit_young_draconia_casual", harry: "outfit_young_harry_casual" }, "1-13": { draconia: "outfit_young_draconia_casual" }, "1-20": { draconia: "outfit_young_draconia_casual" }, "1-80": { draconia: "outfit_young_draconia_casual" }, "2-01": { draconia: "outfit_young_draconia_casual" }, "2-03": { draconia: "outfit_young_draconia_casual" }, "2-04": { draconia: "outfit_young_draconia_casual", harry: "outfit_young_harry_casual" }, "2-19": { draconia: "outfit_young_draconia_casual" }, "2-80": { draconia: "outfit_young_draconia_casual" }, "3-01": { draconia: "outfit_mid_draconia_casual", harry: "outfit_mid_harry_casual" }, "3-18": { draconia: "outfit_mid_draconia_casual" }, "3-80": { draconia: "outfit_mid_draconia_casual" },
  "5-22": { draconia: "outfit_draconia_dark" }, "6-13": { draconia: "outfit_draconia_dark" }, "7-01": { draconia: "outfit_y7_draconia_dark" }, "7-02": { draconia: "outfit_y7_draconia_dark" }, "7-03": { draconia: "outfit_y7_draconia_dark" }, "7-05": { draconia: "outfit_y7_draconia_dark" }, "7-06": { draconia: "outfit_y7_draconia_dark", harry: "outfit_y7_harry_casual" }, "7-07": { draconia: "outfit_y7_draconia_dark", harry: "outfit_y7_harry_casual" }, "7-15": { draconia: "outfit_y7_draconia_travel", harry: "outfit_y7_harry_casual", hermione: "outfit_y7_hermione_casual" }, "7-33": { draconia: "outfit_y7_draconia_dark" },
  "4-01": { draconia: "outfit_mid_draconia_casual", harry: "outfit_mid_harry_casual", ron: "outfit_mid_ron_casual" }, "5-01": { draconia: "outfit_draconia_casual", harry: "outfit_harry_casual" }, "5-02": { draconia: "outfit_draconia_casual" },
  "4-83": { cho: "outfit_cho_quidditch", harry: "outfit_mid_harry_quidditch" },
  // 12-01 장소와 안 맞던 옷(gen_sprites_1201.py): 승강장 사복 · 슬러그혼 파티 옷 · 7학년 해리 사복(도망 다닌 1년) · 싸우는 장면만 전투 자세
  "1-06": { draconia: "outfit_young_draconia_casual", harry: "outfit_young_harry_casual" },
  "6-04": { draconia: "outfit_draconia_party", harry: "outfit_harry_party" },
  "7-08": { draconia: "outfit_y7_draconia_battle", harry: "outfit_y7_harry_battle" }, "7-09": { draconia: "outfit_y7_draconia_battle", harry: "outfit_y7_harry_battle" },
  "7-13a": { draconia: "outfit_y7_draconia_battle", harry: "outfit_y7_harry_battle" }, "7-13b": { draconia: "outfit_y7_draconia_battle", harry: "outfit_y7_harry_battle" },
  "7-10": { harry: "outfit_y7_harry_casual" }, "7-11": { harry: "outfit_y7_harry_casual" }, "7-12": { harry: "outfit_y7_harry_casual" }, "7-13": { harry: "outfit_y7_harry_casual" }, "7-90": { harry: "outfit_y7_harry_casual" },
  // 12-02 학교 밖인데 교복이던 곳(있는 옷 그림으로)
  "5-24": { draconia: "outfit_draconia_casual", harry: "outfit_harry_casual" }, "6-01": { draconia: "outfit_draconia_casual" },
  // 12-02 새 옷: 호그스미드 겨울옷 · 여름 사복 · 어린/중간 해리 경기복
  "3-08": { draconia: "outfit_mid_draconia_winter", harry: "outfit_mid_harry_winter" }, "3-09": { draconia: "outfit_mid_draconia_winter", harry: "outfit_mid_harry_winter" }, "3-81": { draconia: "outfit_mid_draconia_winter", harry: "outfit_mid_harry_winter" }, "5-07": { draconia: "outfit_draconia_winter", harry: "outfit_harry_winter", ron: "outfit_ron_winter", hermione: "outfit_hermione_winter" }, "5-12": { draconia: "outfit_draconia_winter", harry: "outfit_harry_winter", ron: "outfit_ron_winter", hermione: "outfit_hermione_winter" }, "5-13": { draconia: "outfit_draconia_winter", harry: "outfit_harry_winter", ron: "outfit_ron_winter", hermione: "outfit_hermione_winter" }, "6-06": { draconia: "outfit_draconia_winter", harry: "outfit_harry_winter", ron: "outfit_ron_winter", hermione: "outfit_hermione_winter" }, "1-90": { harry: "outfit_young_harry_casual" }, "1-12": { harry: "outfit_young_harry_quidditch" }, "2-07": { harry: "outfit_young_harry_quidditch" }, "2-10": { harry: "outfit_young_harry_quidditch" }, "3-07": { harry: "outfit_mid_harry_quidditch" }, "3-20": { harry: "outfit_mid_harry_quidditch" },
};

// CG: "장면키:선택지번호" = 그 선택지를 고른 뒤 결과 글에서, "장면키" = 그 장면 글이 시작될 때.
// if = [장면키, 선택지번호] 그 선택을 했을 때만
const CG_AT = {
  "1-06a:1": "1_06", "1-13a:1": "1_13", "1-14a:0": "1_14", "1-16a:1": "1_16", "1-80a:1": "1_80",
  "2-10b:1": "2_10", "2-10b:2": "2_10b", 
  "3-04a:1": "3_04", "3-07a:0": "3_07", "3-08a:0": "3_08", "3-12a:0": "3_12",
  "4-08a:0": "4_08", "4-13a:0": "4_13", "4-18a:2": "4_18", "1-18b:0": "1_18b", "3-16a:0": "3_16b",
  "5-05a:0": "5_05", "5-12a:0": "5_12", "5-20b:0": "5_20",
  "6-02a:2": "6_02", "6-04a:0": "6_04", "6-10a:0": "6_10", "6-80a:0": "6_80",
  "7-11a:1": "7_11", "7-13b:0": "7_13b", "7-13b:1": "7_13c", "7-13c": "7_13",
  // 11-29 보강
  "2-14a:0": "2_14", "3-02a:1": "3_02", "3-10a:2": "3_10", "4-03a:1": "4_03", "4-14a:0": "4_14", "6-09c:1": "6_09b",
  "5-23b:0": "5_23", "6-13b:1": "6_13", "7-02a:0": "7_02",
  "7-04a:0": "7_04", "7-10b:0": "7_10", "7-10b:1": "7_10",
  "1-09a:0": "1_09", "1-09a:1": "1_09", "5-15a:0": "5_15", "5-15a:2": "5_15", "7-07a:0": "7_07", "2-18a:1": "2_18", // 12-01 선택 결과에서만
  // 12-02 시무룩(☁) 선택 결과 CG
  "1-06a:0": "1_06s", "1-17a:2": "1_17s", "4-18a:1": "4_18s", "1-16a:0": "1_16s", "2-11b:1": "2_11s", "3-11a:0": "3_11s", "4-10b:1": "4_10s", "5-05a:2": "5_05s", "5-20b:2": "5_20s", "5-82a:1": "5_82s", "6-02a:0": "6_02s", "6-10a:1": "6_10s", "7-06a:0": "7_06s", "7-13a:2": "7_13s",
  "2-81a:0": "2_81", "3-13a:1": "3_13", "4-00b:1": "4_00", "6-81a:0": "6_81", "2-04a:2": "2_04", // 11-29 설렘 CG
};
// CG 를 선택 결과 · 장면 시작이 아니라 이 글이 든 대사 줄에서 띄움(11-29 사용자: 벅빅에 인사도 안 했는데 타고 있음 — 그림 속 순간에 맞춤). 배열 = 어느 하나
// 12-02 앨범에서는 앞 그림 칸에 합침(그 장면 다시 보기에 같이 나옴)
const CG_ALBUM_SKIP = { "2_17b": "2_17" };
const CG_WAIT = {
  "1_18b": ["하얀 여왕의 칼이 내려온다"], "3_16b": ["시간 돌리개의 사슬을 해리의 목에도 건다"], // 12-02 3_16b 해리는 그리핀도르 색(새 구도) // 12-02 체스 희생(1-18b ① 결과)
  "2_04": "숨을 고르다",
  "4_03": "흰 족제비가 된 건", // 앞 그림(족제비)도 그 줄에서, 본 그림은 "웃었어?! 포터!" 에서
  "6_04": "발코니로 빠져나간다", "6_80": "뚜껑 안쪽에 새긴",
  "7_13b": "주문이 하나로 엉켜", "7_13c": "드라코니아 앞을 막아선다", "7_13": ["해리가 돌아본다", "무릎을 꿇고 드라코니아를 일으킨다"], "6_81": "은빛 실로 수놓은 이니셜",
};
const CG_IF = {};
// 장면 첫 줄이 아니라 이 글이 나오는 줄에서 띄우는 CG: 장면 → [줄에 든 글, CG]. 그림 속 순간이 장면 뒤쪽에 있을 때(11-29)
// 조건 줄(예: 2-17a 의 비밀의 방은 2-13① 길에만)에 든 글이면 그 길에서만 뜸
// 한 장면에 여러 줄을 걸려면 [[말, CG], [말, CG], …] (12-02 비밀의 방: 톰 → 바실리스크 → 구출)
const cgLines = (k) => { const v = CG_LINE[k]; return !v ? [] : Array.isArray(v[0]) ? v : [v]; };
const CG_LINE = {
  "2-11b": ["검은 뱀이 튀어나와", "2_11"], "2-16b": ["신선한 고기를 마다할", "2_16"], "2-17a": [["흐릿한 소년이 돌바닥", "2_17"], ["돌기둥 사이로 거대한 것이", "2_17b"], ["다시 눈을 뜬다. 해리가 바실리스크의 송곳니로", "2_17"]], "4-18a": ["해리가 세드릭의 시신을 끌어안은 채", "4_18c"], "4-10c": ["해리가 드라코니아의 손을 잡고 무도장", "4_10"],
  "4-83a": ["초 챙이잖아", "4_83"], "5-11a": ["대부는 한참 숙제 더미만", "5_11"], "5-24b": ["진짜 왔네", "5_24"],
  "6-09a": ["그분의 편지는 이제 날짜만 적혀 온다", "6_09"], "6-11c": ["천문탑 꼭대기.", "6_11"], "7-06a": ["아이 셋", "7_06"],
  "7-12a": ["금지된 숲, 새벽", "7_12"],
  // 12-01 줄거리 큰 사건 CG
  "1-18c": ["마지막 방에는 일곱 개의 병", "1_18"], "7-15c": ["용이 은행 천장을 뚫고 솟아오른다", "7_15"], "5-19b": ["구름이 걷힌다. 런던의 불빛이 보인다", "5_19"], "6-15a": ["투명 망토를 팔에 걸친 채", "6_15"], "2-13a": ["검은 일기장을 편다", "2_13"], "3-05a": ["보가트란다", "3_05"], "4-02a": ["손님들이 온다", "4_02"],
  "4-07a": ["선수들 지팡이 검사 날", "4_07"], "5-21a": ["감찰반 배지는 하룻밤", "5_21"], "6-06a": ["그분의 명령대로", "6_06"],
  "6-07a": ["빈 교실로 끌고 들어간다", "6_07"], "6-12a": ["덤블도어의 장례식", "6_12"],
  "1-04a": ["세 번째로 쥔 지팡이", "1_04"], "1-19a": ["깃발이 빨간색으로 바뀐다", "1_19"], "2-09a": ["복도 벽에 붉은 글씨가", "2_09"], "3-15a": ["쥐는 루핀의 주문에", "3_15"],
  "3-16c": ["그건 너야", "3_16"], "4-05a": ["네 번째 이름을 토해", "4_05"], "4-21a": ["깃발은 올해 검은색", "4_21"], "7-01a": ["응접실은 이제 그분의 회의실", "7_01"],
  "1-07a": ["조금 뒤 해리의 이름이 불리자", "1_07"], "4-01b": ["하늘에 초록빛 해골이", "4_01"], "4-09a": ["파이어볼트를 타고 혼테일 위로", "4_09"], "5-14a": ["벨라트릭스 레스트레인지", "5_14"], "5-16a": ["빗자루에 올라탄다", "5_16"], "7-09c": ["대리석 계단 위에서 가면 셋이", "7_09"], "7-08a": ["악마의 불이 터져 나온다", "7_08"],
};
// CG 이름 → 앨범에 붙일 제목
// 12-02 라이트 판에서는 뜨지 않는 CG(곁가지 · 선물 설렘 · 시무룩). 그 장면 글도 CG 줄 + 두 줄만 라이트에(tools/light_cg_1202.py)
const CG_LIGHT_OFF = new Set(["1_04", "1_09", "1_13", "1_80", "2_04", "2_10b", "2_14", "2_81", "3_02", "3_05", "3_08", "3_10", "4_00", "4_01", "4_02", "4_03", "4_08", "4_14", "4_83", "5_05", "5_11", "5_14", "5_16", "5_23", "5_24", "6_09b", "6_13", "6_80", "6_81", "1_06s", "1_16s", "1_17s", "2_11s", "3_11s", "4_10s", "4_18s", "5_05s", "5_20s", "5_82s", "6_02s", "6_10s", "7_06s", "7_13s"]);
const CG_TITLE = {
  "1_06s": "잡히지 않은 손", "1_17s": "말없는 수프", "4_18s": "빛이 꺼진 눈", "1_16s": "빈터에 남은 아이", "2_11s": "한 발 늦은 말", "3_11s": "넌 결국 말포이야", "4_10s": "벌써 약속 있어", "5_05s": "봤으면 그냥 가", "5_20s": "돌아보지 못한 이름", "5_82s": "겹친 그림자", "6_02s": "올려다보는 눈", "6_10s": "내려간 손", "7_06s": "포터 맞아요", "7_13s": "기둥 뒤의 손", // 12-02 시무룩
  "1_18": "일곱 개의 병", "2_13": "검은 일기장", "3_05": "리디큘러스", "4_02": "손님들", "4_07": "네 명의 선수", "5_21": "작게, 더 작게",
  "6_06": "갈색 꾸러미", "6_07": "깨지지 않는 맹세", "6_12": "흰 무덤", // 12-01
  "1_04": "산사나무 지팡이", "1_09": "기억구슬", "1_19": "바뀌는 깃발", "2_09": "벽의 붉은 글씨", "3_15": "쥐의 정체", "3_16": "호수 위의 은빛",
  "4_05": "네 번째 이름", "4_21": "검은 깃발", "5_15": "감찰반", "7_01": "저택의 식탁", "7_07": "준 거야",
  "1_07": "식탁 밑의 손", "2_18": "양말 한 짝", "4_01": "엎드려, 포터", "4_09": "난간을 쥔 손", "5_14": "어머니의 언니", "5_16": "폭죽 속의 두 그림자",
  "1_06": "기차의 악수", "1_13": "이름 없는 선물", "1_14": "소망의 거울", "1_16": "금지된 숲의 소매", "1_80": "부치지 못한 카드",
  "2_10": "경기장의 무릎베개", "2_10b": "레몬 사탕", "2_11": "뱀의 말","2_16": "거미 숲 탈출", "2_17": "비밀의 방", "1_18b": "체스판의 기사", "3_16b": "세 바퀴의 사슬", "7_15": "눈먼 용의 등 위에서", "5_19": "보이지 않는 날개", "6_15": "행운이 데려간 복도", "2_17b": "눈먼 뱀과 은빛 칼", "4_18c": "돌아온 우승컵",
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
  "1년 뒤 · 크리스마스 밤": "ya_xmas", "1년 뒤 · 청혼": "ya_proposal", "1년 뒤 · 여름 바닷가": "ya_summer", "1년 뒤 · 우산 하나": "ya_umbrella", "1년 뒤 · 오두막 아침": "ya_cottage", // 11-29 엔딩 1년 뒤 설렘 CG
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
  "초": "rav", "루나": "rav", "마리에타": "rav", "세드릭": "huf", "케이티": "gry", "플뢰르": "rav", "퀴렐": "rav", "웜테일": "dark", "페티그루": "dark", "그레이백": "dark", "카르카로프": "dark", // 12-01
  "그분": "dark", "죽음을 먹는 자": "dark", "이모": "dark", "아버지": "dark", "루시우스": "dark",
};

// 날씨 · 분위기 입자: 배경 또는 사건 → snow · rain · candle · dust
// 움직이는 CG(11-29): CG → [이 글이 든 대사 줄이 나오기 시작할 때 바뀜, 그 줄에서 몇 ms 뒤(기본 0 — 사용자: 대사 시작점에), 거꾸로(CG → 시작 장면)]. 시작 장면 그림은 art/cgmove/<CG>_start
// 바뀌는 줄은 세 분량(라이트 · 노말 · 하드)에 다 있는 줄로 고름
const CG_MOVE = { // 12-02 CG 장면을 20~25줄로 늘리며, 그림 속 움직임이 일어나는 새 줄로 옮김(학년별 하위 에이전트가 그림을 보고 고름)
  "6_04": ["드레스 칭찬은 안 해", 300], // 성을 보던 뒷모습 → 해리 쪽으로 돌아서며 말을 걺(12-02 장면을 늘리며 늦춤 — 물음 줄에선 너무 이르다)
  "5_12": ["해리가 우산을 조금 들어 올리고"], // 우산에 가린 얼굴 → 우산이 들리며 웃는 얼굴
  "6_10": ["손끝이 먼저 닿는다"], // 닿기 직전의 두 손 → 맞잡음
  "7_13": [["손가락이 천천히 감겨 온다", "오른손으로 그 손을 맞잡는다"], 300], // 떨어져 선 둘 → 손을 맞잡음
  "4_10": ["놓았던 손을 다시 잡는다"], // 눈을 내리깐 채 → 손을 잡음
  "6_11": ["팔이 어깨에서부터 무거워진다", 0, true], // 지팡이를 겨눔 → 덤블도어의 말에 내려감
  "7_11": ["드라코니아가 먼저 눈을 감는다"], // 이마를 맞댄 채 → 입맞춤
  // 11-29 앞 그림(장면 두 단계): 앞 그림이 먼저 뜨고, 이 대사에서 본 CG 로
  "1_06": ["이번엔 망설이지 않는다"], "1_16": ["소리 나는 쪽으로 돌아선다"], "1_80": ["촛불 아래 나란히 펴 본다"],
  "2_10": ["진흙 위에 해리의 안경이"], "2_10b": ["성한 손을 이불 밖으로 내민다"], "2_81": ["짝짝이 장갑을 끼고"],
  "3_02": ["덜덜 떨리는 손으로"], "3_07": ["그래도 놓지 않는다"], "3_13": ["흐린 눈앞에 하얀 천이 들어온다"],
  "4_00": ["차가운 연고가 물린 자리에 닿는다"], "4_03": ["웃었어?! 포터!"], "4_14": ["질투해?"],
  "4_18": ["머리를 조용히 끌어안는다"], "5_05": ["해리가 고개를 들어 이쪽을 본다"], "5_20": ["아버지의 손이 반쯤 올라온다"],
  "5_23": ["스니치를 왼손으로 옮겨 쥐고"], "6_02": ["지팡이를 다시 든다"], "6_13": ["어머니가 딸을 오래"],
  "7_02": ["세 번째에야 은빛이"], "7_04": ["해리 앞으로 나선다"], "2_16": ["뒷문이 저절로 벌컥 열린다"],
  "2_17": ["해리가 은빛 칼을 쥔 채 달려와"], "1_04": ["세 번째로 쥔 지팡이", 1000], "1_19": ["깃발이 빨간색으로 바뀐다", 1200], "1_13": ["크리스마스 아침, 해리는 투명 망토와", 1000], "1_18b": ["하얀 여왕의 칼이 내려온다", 900], "4_83": ["초가 스니치를 낚아채고"], "5_24": ["얼굴이 한 뼘 거리다"],
  "6_09": ["칸막이 위로 은빛 안개"], "7_06": ["어깨를 짓누른다"], "7_12": ["해리 위로 몸을 숙인다"],
  "7_08": ["불길 위로 솟구친다"],
  // 11-29 앞 그림 다시 뽑기
  "1_14": ["거울 속의 둘이 어깨를 맞댄다"], "2_14": ["가방 끈이 툭 끊어진다"], "3_04": ["벅빅의 등에 올라"],
  "3_08": ["손가락이 해리의 코밑에 멈춘"], "3_10": ["손가락 마디마디가 맞물린다"], "3_12": ["은빛이 교실 구석까지 번진다"],
  "4_13": ["흘러내린 담요를 끌어 올려"], "7_10": [["드라코니아에게로 천천히 옮겨 온다", "은빛 기억을 해리에게 건네고 눈을 감는다"]], "2_11": ["해리의 팔 하나가 드라코니아 앞을 가로막고"],
  "4_08": ["지팡이 쥔 손 위에 제 손을 다시 포갠다"], "6_09b": ["젖은 소매로"],
  // 12-01 앞 그림 2차(gen_pre2.py, 해리는 얼굴이 보이게). 앞 그림이 더 일찍 뜨게 CG_LINE · CG_WAIT 의 뜨는 줄도 앞으로(3_16 · 4_01 · 5_21 · 6_81). 같은 줄이면 숫자 = 앞 그림을 보여 줄 ms
  "2_09": ["아이들이 몰려든다"], "2_13": ["다른 글씨가 떠오른다"], "2_18": ["고개를 깊이 숙인다"], "3_05": ["독수리 모자를 쓴다"],
  "3_16": ["은빛 수사슴이 호수를 가로지"], "4_01": ["함께 흙바닥에 엎드린다"], "4_07": ["검사가 끝나고 사진을 찍는다"], "4_09": ["불길이 하늘을 가르고"],
  "5_14": ["벨라트릭스 레스트레인지", 1500], "5_16": ["웃음이 터진다. 입을"], "5_21": [["토스트를 자른다", "해리가 그리핀도르 테이블에서 일어나"]], "6_06": ["술집 뒷문이 열리고"],
  "6_07": ["나를 보고 말해라"], "6_80": ["칼끝으로 한 자씩"], "6_81": ["목도리 두 개를 겹쳐"], "7_01": ["아즈카반에서 풀려난 아버지는"],
  "4_02": ["손님들이 온다", 1200], "4_05": ["해리가 일어서는데"], "5_11": ["깃펜을 내려놓은 대부가 팔짱을"], // 다시 뽑아 성공. 7_09 앞 그림(네빌이 달려옴)은 사용자가 뺌
};
// CG · 엔딩 그림 위에 흘리는 입자(11-29). 없으면 배경의 날씨를 그대로
const CG_FX = {
  "1_06s": "dust", "1_17s": "dust", "4_18s": "candle", "1_16s": "dust", "2_11s": "dust", "3_11s": "dust", "4_10s": "snow", "5_05s": "dust", "5_20s": "sparkle", "5_82s": "dust", "6_02s": "rain", "6_10s": "confetti", "7_06s": "candle", "7_13s": "ember", // 12-02 시무룩
  "1_18": "ember", "2_13": "candle", "3_05": "dust", "4_02": "sparkle", "4_07": "dust", "5_21": "dust", "6_06": "snow", "6_07": "candle", "6_12": "dust", // 12-01
  "1_04": "sparkle", "1_09": "dust", "1_19": "candle", "2_09": "candle", "3_15": "dust", "3_16": "sparkle", "4_05": "ember", "4_21": "candle", "5_15": "dust", "7_01": "candle", "7_07": "sparkle", "1_07": "candle", "2_18": "dust", "4_01": "ember", "4_09": "ember", "5_14": "dust", "5_16": "confetti",
  "1_06": "dust", "1_13": "snow", "1_14": "sparkle", "1_16": "candle", "1_80": "candle", "2_10": "dust", "2_10b": "dust",
  "2_11": "candle", "2_14": "petal", "2_16": "rain", "2_17": "dust", "1_18b": "dust", "3_16b": "sparkle", "7_15": "dust", "5_19": "sparkle", "6_15": "sparkle", "2_17b": "dust", "4_18c": "dust", "3_02": "dust", "3_04": "dust", "3_07": "rain",
  "3_08": "candle", "3_10": "dust", "3_12": "sparkle", "4_03": "dust", "4_08": "candle", "4_10": "sparkle", "4_13": "dust",
  "4_14": "candle", "4_18": "candle", "4_83": "dust", "5_05": "dust", "5_11": "dust", "5_12": "rain", "5_20": "dust",
  "5_23": "dust", "5_24": "candle", "6_02": "sparkle", "6_04": "snow", "6_09": "dust", "6_09b": "rain", "6_10": "confetti",
  "6_11": "dust", "6_13": "candle", "6_80": "candle", "7_02": "sparkle", "7_04": "snow", "7_06": "candle", "7_08": "ember",
  "7_09": "ember", "7_10": "dust", "7_11": "dust", "7_12": "dust", "7_13": "dust", "7_13b": "ember", "7_13c": "ember",
  "true": "dust", harry: "dust", elope: "dust", survive: "dust", rival_hermione: "dust", rival_ginny: "dust", rival_cho: "dust",
  rival_hermione_morning: "dust", rival_cho_morning: "dust", harry_morning: "dust", ya_xmas: "candle", ya_proposal: "sparkle", ya_summer: "dust", ya_umbrella: "rain", ya_cottage: "dust", elope_morning: "dust", survive_morning: "dust", fall_morning: "dust",
  "2_81": "candle", "3_13": "dust", "4_00": "dust", "6_81": "candle", "2_04": "dust", rival_ginny_morning: "dust", fall: "dust", executed: "ember",
};
const WEATHER = {
  village_snow: "snow", great_hall_yule: "snow", great_hall_night: "candle", great_hall_day: "dust", great_hall_ruined: "dust", library: "dust", potions_dungeon: "candle",
  "1-13": "snow", "2-81": "snow", "3-81": "snow", "6-04": "snow", "6-81": "snow", "7-04": "snow", "5-24": "snow",
  "3-02": "rain", "3-07": "rain", "5-12": "rain",
  // 12-01 장면 분위기: 배경마다 입자(촛불 · 먼지 · 반짝임)
  potions_dungeon: "candle", slytherin_common_room: "candle", slytherin_dorm: "candle", corridor_night: "candle", grounds_night: "dust", pub: "candle", inn: "candle",
  hagrid_hut: "candle", headmaster_office: "candle", manor_drawing_room: "candle", manor_drawing_room_dark: "candle", manor_study: "candle", manor_bedroom: "candle",
  manor_cellar: "candle", manor_ballroom: "sparkle", classroom: "dust", corridor_day: "dust", entrance_hall: "dust", wand_shop: "dust",
  bookshop: "dust", robe_shop: "dust", old_townhouse: "dust", owlery: "dust", shrieking_shack: "dust", chamber_secret: "dust", mysteries_hall: "sparkle",
  room_of_requirement: "sparkle", mirror_room: "sparkle", prefect_bathroom: "sparkle", astronomy_tower: "sparkle", divination_room: "candle", hospital_wing: "dust",
  greenhouse: "dust", tea_shop: "candle", dark_alley: "dust", graveyard: "ember",
};

// 배경음악(sound/bgm/<이름>.mp3). 사건 → 곡이 먼저, 없으면 배경 → 곡, 그것도 없으면 school
const BGM_OF_EVENT = {
  "2-17": "battle", "4-18": "battle", "5-20": "battle", "7-15": "battle", "4-09": "battle", "1-18": "battle",
  "7-08": "finale", "7-09": "finale", "7-13": "finale", // 12-01 최종 결전 곡(호그와트 전투 · 그분과의 결투)
  "5-23": "quidditch", // 12-01 드라코니아가 수색꾼인 경기(배경이 탈의실이라 따로)
  "6-12": "sad", "5-21": "sad", "7-10": "sad", "7-12": "sad", "6-13": "manor", "6-09": "sad",
  // 11-29: 학교 곡 하나로 나오던 사건을 나눔(사용자: BGM 이 처음부터 끝까지 하나 같음)
  "1-14": "winter", "1-33": "winter", "2-81": "winter", "3-09": "winter", "3-81": "winter", "4-10": "winter", "4-84": "winter", "5-12": "winter", "5-83": "winter", "6-04": "winter", "6-81": "winter",
  "1-31": "mystery", "1-11": "mystery", "2-13": "mystery", "2-15": "mystery", "3-10": "mystery", "3-31": "mystery", "4-01": "mystery", "4-04": "mystery", "4-17": "mystery", "4-19": "mystery",
  "5-11": "mystery", "5-14": "mystery", "5-19": "mystery", "6-06": "mystery", "6-07": "mystery", "6-08": "mystery", "6-33": "mystery", "6-11": "mystery", "7-31": "mystery",
  "1-90": "tender", "2-02": "tender", "3-13": "tender", "3-17": "tender", "3-34": "tender", "4-21": "tender", "5-33": "tender", "6-82": "tender", "7-11": "tender", "7-90": "tender",
  "2-05": "comic", "2-06": "comic", "2-14": "comic", "4-03": "comic", "4-06": "comic", "4-31": "comic", "5-16": "comic", "6-05": "comic",
};
const BGM_OF_BG = {
  manor_drawing_room: "manor", manor_drawing_room_dark: "manor", manor_study: "manor", manor_cellar: "manor", manor_garden: "manor",
  manor_ballroom: "manor", manor_bedroom: "manor", dark_alley: "night", forbidden_forest: "night", corridor_night: "night",
  quidditch_pitch: "quidditch", // 12-01 퀴디치 경기장(11 사건) — 학교 곡(로파이)이 경기와 안 맞음
  graveyard: "battle", chamber_secret: "night", shrieking_shack: "night", mysteries_hall: "night", grounds_night: "night",
  astronomy_tower: "night", old_townhouse: "night", courtroom: "manor",
};

// 음악 출처(12-01 최종: 9곡은 이 게임을 위해 새로 씀 · 3곡(설렘 · 수수께끼 · 소동)은 예전 freesound 곡을 다시 씀 — earshot 비교로 선별. 처음엔 12곡 모두 새로 씀 — _tools/orch, 드라코니아 주제 선율로 묶음). 예전 곡(freesound)은 C:/dev/_source/villainess-malfoy/sound/bgm_old_1201
// [쓰는 곳, 곡 제목, 만든 이, 라이선스, 악기 소리]
const CREDITS = [
  ["타이틀", "말포이 가의 딸", "이 게임을 위해 작곡", "자체 제작", "현악 · 호른 · 하프 · 그랜드 피아노"],
  ["학교", "쉬는 시간", "이 게임을 위해 작곡", "자체 제작", "로즈 · 그랜드 피아노 · 베이스 · 드럼 샘플"],
  ["밤", "달 없는 정원", "이 게임을 위해 작곡", "자체 제작", "현악 · 호른 패드 · 피아노 · 앰비언트 소리"],
  ["저택", "드라코니아의 왈츠", "이 게임을 위해 작곡", "자체 제작", "피아노 · 오보에 · 현악 · 호른 · 하프"],
  ["설렘", "Beautiful Romantic Piano", "UNIVERSFIELD", "CC BY 4.0", "freesound.org/people/UNIVERSFIELD/sounds/702866"],
  ["슬픔", "은빛 눈물", "이 게임을 위해 작곡", "자체 제작", "그랜드 피아노 · 첼로 · 바이올린 · 오보에"],
  ["전투", "결투", "이 게임을 위해 작곡", "자체 제작", "현악 · 금관 · 팀파니 · 큰북 · TR-808"],
  ["엔딩", "그리고, 아침", "이 게임을 위해 작곡", "자체 제작", "오케스트라 · 하프 · 팀파니"],
  ["겨울", "눈 내리는 왈츠", "이 게임을 위해 작곡", "자체 제작", "그랜드 피아노 · 플루트 · 현악 · 호른"],
  ["수수께끼", "Mystery And Thriller Music", "akisloukas", "CC0", "freesound.org/people/akisloukas/sounds/418210"],
  ["애틋함", "부치지 못한 편지", "이 게임을 위해 작곡", "자체 제작", "그랜드 피아노 · 현악 · 하프 · 호른"],
  ["소동", "Numskull", "Beetlemuse", "CC0", "freesound.org/people/Beetlemuse/sounds/650939"],
  ["최종 결전", "Epic Orchestral Battle/Film Score", "Leonard.B.Blaesing", "CC BY 4.0", "freesound.org/people/Leonard.B.Blaesing/sounds/527314"],
  ["퀴디치", "날아라, 수색꾼", "이 게임을 위해 작곡", "자체 제작", "금관 · 현악 · 팀파니 · 스네어"],
];

// 인물 사전 초상화: 얼굴 위치가 기본(가운데 위)과 다른 그림만. background-position
const FACE_POS = { dobby: "50% 4%", kreacher: "50% 6%", hagrid: "50% 2%", myrtle: "50% 6%" };
