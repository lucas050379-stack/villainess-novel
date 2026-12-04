// 전부 받아 두기(12-04 사용자: 모바일에서 비행기 모드로도) — files.json 의 그림 · 소리를 서비스 워커(sw.js) 저장소에 미리 넣음.
// 열쇠는 sw.js 와 같게(주소 + 경로) → 넣어 둔 건 sw.js 가 저장본 우선으로 내줌. 세이브(localStorage)와는 무관.
// <script src="offline.js" data-cache="malfoy-"> — data-cache = sw.js 의 VER 앞부분. sub = 경로 앞부분(꼼지락은 책 하나).
// shortcut: sw.js 의 VER 를 올리면 옛 저장소째 지워져 다시 받아야 함 — VER 는 저장 방식이 바뀔 때만 올릴 것.
const Offline = (() => {
  const PREFIX = document.currentScript.dataset.cache;
  const ok = "caches" in window && "serviceWorker" in navigator && location.protocol.startsWith("http");
  const jobs = {}, subs = new Set();
  let list = null;
  const ping = () => subs.forEach((f) => f());
  const key = (p) => { const u = new URL(p, location.href); return u.origin + u.pathname; };
  const cache = async () => caches.open((await caches.keys()).find((k) => k.startsWith(PREFIX)) || PREFIX + "v1");
  const files = async (sub = "") => {
    list = list || (await (await fetch("files.json", { cache: "no-cache" })).json());
    return list.filter(([p]) => p.startsWith(sub));
  };
  const have = async (c) => new Set((await c.keys()).map((r) => r.url));

  // { n, total, bytes, totalBytes } — 받아 둔 것 / 전부
  async function status(sub = "") {
    const fs = await files(sub), h = await have(await cache());
    const s = { n: 0, total: fs.length, bytes: 0, totalBytes: 0 };
    for (const [p, b] of fs) { s.totalBytes += b; if (h.has(key(p))) { s.n++; s.bytes += b; } }
    return s;
  }

  // 아직 없는 것만 넷씩 동시에. 진행은 job(sub) = { done, total, fail }
  function getAll(sub = "") {
    if (jobs[sub]) return jobs[sub];
    const j = (jobs[sub] = { done: 0, total: 0, fail: 0 });
    j.run = (async () => {
      try { await navigator.storage?.persist?.(); } catch (e) {} // 저장 공간이 모자랄 때 브라우저가 먼저 지우지 않게 부탁
      const c = await cache(), h = await have(c);
      const todo = (await files(sub)).filter(([p]) => !h.has(key(p)));
      j.total = todo.length; ping();
      let i = 0;
      const worker = async () => {
        while (i < todo.length) {
          const [p] = todo[i++];
          try { const r = await fetch(p, { cache: "no-cache" }); if (!r.ok) throw r.status; await c.put(key(p), r); }
          catch (e) { j.fail++; }
          j.done++; ping();
        }
      };
      await Promise.all([0, 1, 2, 3].map(worker));
    })().catch(() => { j.fail = j.fail || 1; }).finally(() => { delete jobs[sub]; j.end = true; ping(); });
    ping();
    return j;
  }

  // 받아 둔 그림 · 소리만 지움(코드 · 세이브는 그대로)
  async function clear(sub = "") {
    const c = await cache();
    await Promise.all((await files(sub)).map(([p]) => c.delete(key(p))));
    ping();
  }

  const on = (f) => { subs.add(f); return () => subs.delete(f); };
  const mb = (b) => (b / 1048576).toFixed(b < 10485760 ? 1 : 0);
  return { ok, status, getAll, clear, job: (sub = "") => jobs[sub], on, mb };
})();
