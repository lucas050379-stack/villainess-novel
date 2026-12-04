// 악역영애 말포이 PWA(12-04) — 주소창 설치 아이콘 · 따로 창 · 한 번 본 것은 인터넷 없이도.
// 코드 · 대본은 깔 때 받아 두고 늘 새 판을 먼저 찾음(네트워크 우선 → 안 되면 저장본).
// 그림 · 음악(약 160MB)은 처음에 다 받지 않고 한 번 쓴 것만 저장(저장본 우선). 세이브는 localStorage 라 여기와 상관없음.
const VER = 'malfoy-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'offline.js', 'story.js', 'art/manifest.js', 'stagedata.js', 'minigames.js', 'profiles.js', 'stage.js', 'testpath.js', 'game.js', 'art/ui/icon-192.png'];
const FRESH = /\.(html|css|js|json|webmanifest)$|\/$/; // files.json(전부 받아 두기 목록)도 늘 새 판 먼저

self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  const key = url.origin + url.pathname + (same ? '' : url.search); // 음악의 Range 요청도 같은 열쇠(통째로 저장 · 통째로 돌려줌)
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(VER).then(ca => ca.put(key, c)); } return res; };
  const net = () => fetch(same ? key : req).then(save);
  e.respondWith(same && FRESH.test(url.pathname)
    ? net().catch(() => caches.match(key))
    : caches.match(key).then(hit => hit || net()));
});
