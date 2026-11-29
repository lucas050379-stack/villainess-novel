// 무대: 배경 · 인물(왼쪽 = 상대, 오른쪽 = 드라코니아) · CG · 연출 · 소리. 데이터는 stagedata.js, 진행은 game.js 가 부름.
const Stage = (() => {
  const root = document.createElement("div");
  root.id = "stage";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `<img class="bg">
    <div class="chars">
      <div class="slot left"><img class="ch"><img class="blink"></div>
      <div class="slot right"><img class="ch"><img class="blink"></div>
    </div>
    <img class="cg"><img class="cg cgx"><img class="logo"><canvas class="fx"></canvas><div class="tint"></div>`;
  document.body.prepend(root);
  // 장면 전환 카드: 무대 · 글 위를 덮음(누르면 바로 걷힘)
  const curtain = document.createElement("div");
  curtain.id = "curtain";
  curtain.innerHTML = `<div class="c-chap"></div><div class="c-place"></div><div class="c-title"></div>`;
  document.body.append(curtain);
  const q = (s) => root.querySelector(s);
  const bg = q(".bg"), cg = q(".cg"), cgx = q(".cgx"), logo = q(".logo"), tint = q(".tint"), canvas = q(".fx");
  const L = q(".left"), R = q(".right");
  const CG_SEEN_KEY = NS + "-cg";
  let seen;
  try { seen = new Set(JSON.parse(localStorage.getItem(CG_SEEN_KEY)) || []); } catch (e) { seen = new Set(); }

  let ctx = { ev: null, ci: 0, beat: null, picks: {} };
  let other = null, mood = null, speaking = null, faces = {}, interlude = false;

  const src = (dir, name) => `art/${dir}/${name}.webp`;
  const nameOf = (img) => (img.getAttribute("src") || "").replace(/^.*\/|\.webp$/g, "");
  let moveT = 0, moveAt = null, moveNow = null, cgT0 = 0, waitCg = null;
  const hits = (t, s) => [].concat(s).some((x) => t.includes(x));
  // 움직이는 CG: 시작 장면(<CG>_start)을 CG 위에 겹쳐 두었다가 CG_MOVE 의 대사 줄에서 스르륵 바꿈(고개 · 팔만 움직이는 정도).
  // 거꾸로(rev)는 CG 를 먼저 보여 주고 그 줄에서 시작 장면으로. 앨범(auto)은 대사가 없으니 잠깐 뒤 바로
  function startMove(name, auto = false) {
    if (!(ART.cgmove || []).includes(name + "_start")) return;
    const [text, delay = 0, rev = false] = CG_MOVE[name] || [];
    const overlay = () => { cgx.style.animationDelay = `-${(performance.now() - cgT0) / 1000}s`; show(cgx, src("cgmove", name + "_start")); cgx.classList.add("kb"); };
    const swap = () => (rev && !auto ? overlay() : cgx.classList.remove("on"));
    if (!rev || auto) { cgx.style.transition = "none"; overlay(); void cgx.offsetWidth; cgx.style.transition = ""; }
    // 바뀌는 도중 다음 줄로 넘기면 끝 장면으로 바로(막지 않음)
    const go = (ms) => { moveT = setTimeout(swap, ms); moveNow = () => { clearTimeout(moveT); cgx.style.transition = "none"; swap(); void cgx.offsetWidth; cgx.style.transition = ""; moveNow = null; }; };
    if (auto || !text) go(1200);
    else moveAt = { text, go: () => go(delay) };
  }
  function show(img, url) {
    if (img === cg) { clearTimeout(moveT); moveAt = null; moveNow = null; cgx.classList.remove("on", "kb"); } // CG 가 바뀌면 움직이는 CG 의 시작 장면도 걷음
    if (!url) { img.classList.remove("on"); img.removeAttribute("src"); return; }
    if (img.getAttribute("src") !== url) img.setAttribute("src", url);
    img.classList.add("on");
  }
  function setBg(name) { show(bg, name ? src(name.startsWith("title") ? "title" : "bg", name) : null); weather(); }

  // 인물 그림 이름: 옷(4학년~) → 표정(대사 표정 > 설렘 · 시무룩) → 어린 판(1~3학년) → 기본
  function sprite(who, m) {
    const base = SPRITE_OF[who];
    if (!base) return null;
    const outfit = (OUTFIT_OF[ctx.beat] || OUTFIT_OF[ctx.ev] || ctx.outfit || {})[base]; // ctx.outfit = 엔딩 '그 뒤의 일'의 사복
    if (outfit) return outfit;
    const young = ctx.ci <= 2 && YOUNG.has(base);
    const face = faces[who] || (m === "flutter" ? (base === "draconia" && !young ? "blush" : "smile") : m === "sad" ? "sad" : null);
    const cand = young ? [face && `young_${base}_${face}`, `young_${base}`] : [face && `${base}_${face}`, base];
    return cand.filter(Boolean).find((n) => CHARS.has(n)) || base;
  }
  function place(slot, who, m, active) {
    const img = slot.querySelector(".ch"), blink = slot.querySelector(".blink");
    const name = who && sprite(who, m);
    const url = name ? src("char", name) : null;
    if (url && !slot.classList.contains("on")) { slot.classList.remove("enter"); void slot.offsetWidth; slot.classList.add("enter"); } // 처음 나올 때만 미끄러져 등장
    show(img, url);
    slot.classList.toggle("on", !!url);
    slot.style.setProperty("--h", SMALL[SPRITE_OF[who]] || 1);
    slot.classList.toggle("dim", !active);
    // 깜빡임은 드라코니아 기본 판 · 어린 기본 판만(눈 감은 판이 그 둘뿐)
    const bl = (name === "draconia" || name === "young_draconia") && CHARS.has("blink_" + name) ? src("char", "blink_" + name) : null;
    if (bl) blink.setAttribute("src", bl); else blink.removeAttribute("src");
  }
  function redraw() {
    place(R, interlude ? null : "드라코니아", mood, speaking === "드라코니아" || !speaking);
    place(L, other, other === "해리" ? mood : null, speaking === other || !speaking);
  }
  (function blinkLoop() { // 몇 초마다 눈 깜빡임
    setTimeout(() => {
      [L, R].forEach((s) => { if (s.querySelector(".blink").getAttribute("src")) { s.classList.add("blinking"); setTimeout(() => s.classList.remove("blinking"), 130); } });
      blinkLoop();
    }, 2600 + Math.random() * 3200);
  })();

  // ───── 입자(눈 · 비 · 촛불 · 먼지 · 하트) ─────
  const g = canvas.getContext ? canvas.getContext("2d") : null;
  let parts = [], mode = null, raf = 0;
  function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
  addEventListener("resize", resize); resize();
  function weather() {
    const c = cg.classList.contains("on") ? CG_FX[nameOf(cg)] : null; // CG 가 떠 있으면 CG 의 입자가 먼저
    const m = c || WEATHER[ctx.beat] || WEATHER[ctx.ev] || WEATHER[nameOf(bg)] || null;
    if (m === mode) return;
    mode = m; parts = parts.filter((p) => p.k === "heart");
    if (!raf) tick();
  }
  function spawn(k, x, y) {
    const W = canvas.width, H = canvas.height, r = Math.random;
    if (k === "snow") return { k, x: r() * W, y: -10, vx: r() * .6 - .3, vy: .6 + r() * 1.2, r: 1 + r() * 2.6, a: .5 + r() * .5 };
    if (k === "rain") return { k, x: r() * W * 1.2, y: -20, vx: -2, vy: 12 + r() * 6, r: 10 + r() * 10, a: .25 + r() * .25 };
    if (k === "candle") return { k, x: r() * W, y: H * (.15 + r() * .5), vx: 0, vy: -.15 - r() * .25, r: 1.5 + r() * 2, a: 0, life: 0 };
    if (k === "dust") return { k, x: r() * W, y: r() * H, vx: .1 + r() * .2, vy: -.05, r: .8 + r() * 1.4, a: 0, life: 0 };
    if (k === "sparkle") return { k, x: r() * W, y: r() * H, vx: 0, vy: -.1 - r() * .15, r: 1 + r() * 2, a: 0, life: 0, ph: r() * 7 };
    if (k === "ember") return { k, x: r() * W, y: H + 10, vx: r() * 1.2 - .6, vy: -1 - r() * 2, r: 1 + r() * 2, a: 0, life: 0 };
    if (k === "confetti" || k === "petal") return { k, x: r() * W, y: -10, vx: r() * 1.4 - .7, vy: .8 + r() * 1.4, r: 3 + r() * 4, a: .9, rot: r() * 7, vr: r() * .2 - .1, c: k === "petal" ? "#f6b8c8" : ["#c8323c", "#e8b83a", "#f4e3b0", "#2f6b45"][r() * 4 | 0] };
    return { k, x, y, vx: (r() - .5) * 3, vy: -1.5 - r() * 2.5, r: 7 + r() * 8, a: 1, life: 0 }; // heart
  }
  const RATE = { snow: 2, rain: 6, candle: .15, dust: .25, sparkle: .3, ember: .8, confetti: 1.5, petal: .4 };
  const FADE = ["candle", "dust", "sparkle", "ember"]; // 천천히 나타났다 사라지는 입자
  function tick() {
    raf = 0;
    if (!g) return;
    const W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    for (let n = RATE[mode] || 0; n > 0; n -= 1) if (n >= 1 || Math.random() < n) parts.push(spawn(mode));
    parts = parts.filter((p) => p.y < H + 30 && p.y > -40 && p.x > -60 && p.x < W + 60 && (p.k !== "heart" || p.life < 90) && (!FADE.includes(p.k) || p.life < 400));
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.life = (p.life || 0) + 1;
      if (FADE.includes(p.k)) p.a = Math.min(.8, p.life / 60) * (p.life > 340 ? (400 - p.life) / 60 : 1);
      if (p.k === "sparkle") p.a *= .55 + .45 * Math.sin(p.life / 9 + p.ph); // 반짝임
      if (p.k === "confetti" || p.k === "petal") {
        p.rot += p.vr; p.x += Math.sin(p.life / 25 + p.rot) * .6;
        g.globalAlpha = p.a; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
        if (p.k === "petal") { g.beginPath(); g.ellipse(0, 0, p.r, p.r * .55, 0, 0, 7); g.fill(); } else g.fillRect(-p.r / 2, -p.r, p.r, p.r * 2 * Math.abs(Math.cos(p.life / 12 + p.rot)) + 1);
        g.restore(); continue;
      }
      if (p.k === "heart") { p.vy += .02; p.a = 1 - p.life / 90; }
      g.globalAlpha = Math.max(0, p.a);
      if (p.k === "rain") { g.strokeStyle = "#cfe3ff"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.vx * 1.5, p.y + p.r); g.stroke(); continue; }
      if (p.k === "heart") { g.fillStyle = "#f29cbf"; g.font = `${p.r * 2}px serif`; g.fillText("♥", p.x, p.y); continue; }
      g.fillStyle = p.k === "candle" ? "#ffd27a" : p.k === "dust" ? "#fff2cf" : p.k === "ember" ? "#ff9a3c" : p.k === "sparkle" ? "#e6f0ff" : "#ffffff";
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (mode || parts.length) raf = requestAnimationFrame(tick);
  }
  function hearts() {
    const W = canvas.width, H = canvas.height;
    for (let i = 0; i < 18; i++) parts.push(spawn("heart", W * (.35 + Math.random() * .3), H * (.55 + Math.random() * .1)));
    if (!raf) tick();
  }

  // ───── 순간 연출: 흔들림 · 번쩍임 ─────
  const SPELL = /엑스펠리아르무스|스투페파이|섹튬셈프라|크루시|아바다|익스펙토|패트로누스|아씨오|에피스키|프로테고|페트리피쿠스|오큘러스|초록빛|번쩍/;
  const HIT = /쾅|펑|폭발|무너진|무너지|터져 나온|터진다|비명을 지르|와르르|부서진|박살|들이받/;
  function pulse(cls, ms) { document.body.classList.remove(cls); void document.body.offsetWidth; document.body.classList.add(cls); setTimeout(() => document.body.classList.remove(cls), ms); }

  // ───── 소리: 효과음은 즉석 합성(파일 없음), 배경음악은 sound/bgm/<이름>.mp3(없으면 조용히) ─────
  const S = (() => {
    let ac = null;
    const ok = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return true; } catch (e) { return false; } };
    function tone(freq, t0, dur, type = "sine", vol = .08, slide = 0) {
      vol *= settings.sfx ?? 1;
      if (!vol) return;
      const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + t0;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(v).connect(ac.destination); o.start(t); o.stop(t + dur + .05);
    }
    function noise(t0, dur, vol, from, to) {
      vol *= settings.sfx ?? 1;
      if (!vol) return;
      const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0), t = ac.currentTime + t0;
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
      s.buffer = b; f.type = "bandpass"; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
      v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(v).connect(ac.destination); s.start(t);
    }
    const SFX = {
      line: () => tone(1320, 0, .05, "sine", .015),
      choose: () => { tone(880, 0, .18, "triangle", .06); tone(1320, .06, .22, "triangle", .05); },
      heart: () => [660, 830, 990, 1320].forEach((f, i) => tone(f, i * .07, .3, "sine", .05)),
      sad: () => { tone(440, 0, .5, "sine", .05, .8); tone(330, .15, .6, "sine", .04, .8); },
      spell: () => { noise(0, .5, .12, 500, 5000); tone(1800, 0, .35, "sine", .04, 2); },
      hit: () => { noise(0, .35, .25, 900, 80); tone(90, 0, .3, "sine", .2, .5); },
      page: () => noise(0, .45, .05, 3000, 700),
    };
    const music = new Audio();
    music.loop = true; music.volume = 0;
    let want, asked = null, fade = 0;
    function bgm(name) {
      if (name) asked = name; // 소리를 다시 켰을 때 이어 틀 곡
      if (!settings.sound) name = null;
      if (name === want) return;
      want = name;
      clearInterval(fade);
      fade = setInterval(() => { // 지금 곡을 줄였다가 새 곡으로
        const cur = music.getAttribute("data-n");
        if (cur !== (name || "") && music.volume > .04) { music.volume = Math.max(0, music.volume - .04); return; }
        if (cur !== (name || "")) {
          music.setAttribute("data-n", name || "");
          if (!name) { music.pause(); clearInterval(fade); return; }
          music.src = `sound/bgm/${name}.mp3`; music.play().catch(() => {});
        }
        const cap = .4 * (settings.bgm ?? 1);
        music.volume = Math.min(cap, music.volume + .03);
        if (music.volume >= cap) clearInterval(fade);
      }, 60);
    }
    return { play: (k) => { if (settings.sound && ok() && SFX[k]) SFX[k](); }, bgm, now: () => want,
      // 설정을 바꾼 직후: 음악 음량 · 소리 끔을 바로 반영
      volume() { if (!settings.sound) return bgm(null); music.volume = Math.min(music.volume, .4 * (settings.bgm ?? 1)); want = undefined; bgm(asked); },
      unlock: () => { ok(); if (want) music.play().catch(() => {}); } };
  })();
  addEventListener("pointerdown", () => S.unlock(), { once: true });
  addEventListener("keydown", () => S.unlock(), { once: true });
  const musicFor = () => BGM_OF_EVENT[ctx.ev] || BGM_OF_BG[nameOf(bg)] || "school";

  // ───── 장면 전환 카드: 검게 닫힘 → 학년 · 장소 · 사건 이름 → 새 장면 ─────
  let curtainTimer = 0;
  function openCurtain(chap, placeName, title, quick) {
    curtain.querySelector(".c-chap").textContent = chap || "";
    curtain.querySelector(".c-place").textContent = placeName || "";
    curtain.querySelector(".c-title").textContent = title || "";
    curtain.classList.remove("out"); curtain.classList.add("show");
    clearTimeout(curtainTimer);
    curtainTimer = setTimeout(closeCurtain, quick ? 250 : 1700);
    S.play("page");
  }
  function closeCurtain() {
    clearTimeout(curtainTimer);
    if (!curtain.classList.contains("show") || curtain.classList.contains("out")) return;
    curtain.classList.add("out");
    setTimeout(() => curtain.classList.remove("show", "out"), 650);
  }
  curtain.addEventListener("click", (e) => { e.stopPropagation(); closeCurtain(); });

  // 미리 받기(11-29): 웹에서 CG · 앞 그림이 뜨는 순간에 받느라 늦게 뜨거나 비어 보이지 않게, 다가올 사건의 그림을 먼저 받아 둠
  const fetched = new Set();
  const prefetch = (u) => { if (!fetched.has(u)) { fetched.add(u); new Image().src = u; } };
  return {
    outfit(map) { ctx.outfit = map; redraw(); },
    preload(evId) {
      const mine = (k) => k === evId || (k.startsWith(evId) && /^[a-e](:|$)/.test(k.slice(evId.length)));
      for (const [k, b] of Object.entries(BG_OF)) if (mine(k)) prefetch(src("bg", b));
      const cgs = [...Object.entries(CG_AT).filter(([k]) => mine(k)).map(([, c]) => c), ...Object.entries(CG_LINE).filter(([k]) => mine(k)).map(([, v]) => v[1])];
      for (const c of cgs) { prefetch(src("cg", c)); if ((ART.cgmove || []).includes(c + "_start")) prefetch(src("cgmove", c + "_start")); }
    },
    seen,
    sound: S,
    curtainUp: () => curtain.classList.contains("show") && !curtain.classList.contains("out"),
    closeCurtain,
    // 화면 종류: title · panel · chapter · dialog · ending
    mode(m) {
      document.body.dataset.mode = m;
      if (m !== "dialog") { [L, R].forEach((s) => s.classList.remove("on")); tint.className = "tint"; root.classList.remove("interlude"); }
    },
    title() { show(cg, null); setBg("title_bg"); show(logo, "art/title/logo.webp"); document.body.classList.remove("cg-on"); this.mode("title"); S.bgm("title"); },
    plain(name, music) { show(cg, null); setBg(name); show(logo, null); document.body.classList.remove("cg-on"); if (music) S.bgm(music); },
    // 사건 시작. info = {chap, title, quick} 이면 전환 카드
    event(evId, ci, picks, info) {
      ctx = { ev: evId, ci, beat: evId + "a", picks }; waitCg = null;
      other = null; mood = null; speaking = null; faces = {};
      interlude = /-9\d$/.test(evId); // 해리 시점 막간: 회상 톤, 해리만
      root.classList.toggle("interlude", interlude);
      if (interlude) other = "해리";
      tint.className = "tint";
      const b = BG_OF[evId] || "great_hall_day";
      if (info) openCurtain(info.chap, interlude ? "— 그날, 해리는 —" : PLACE[b] || "", info.title, info.quick);
      show(cg, null); setBg(b); show(logo, null); document.body.classList.remove("cg-on");
      redraw();
      S.bgm(musicFor());
    },
    // 장면(a~d) 시작: 장면별 배경 · 장면 CG
    beat(key, picks) {
      ctx.beat = key; ctx.picks = picks;
      if (BG_OF[key] && BG_OF[key] !== nameOf(bg)) { setBg(BG_OF[key]); S.play("page"); } else weather();
      const c = CG_AT[key], need = CG_IF[key], ok = c && (!need || picks[need[0]] === need[1]);
      waitCg = ok && CG_WAIT[c] ? c : null; // 그림 속 순간을 말하는 줄에서 띄움
      this.cg(ok && !waitCg ? c : null);
      mood = null; tint.className = "tint"; redraw();
    },
    // 고른 뒤: 결과 CG · 표정 · 감정 색 · 하트
    result(key, idx, m) {
      mood = m || null; faces = {};
      S.play("choose");
      const rc = CG_AT[`${key}:${idx}`];
      if (rc && CG_WAIT[rc]) waitCg = rc; else if (rc) this.cg(rc);
      tint.className = "tint" + (m ? " " + m : "");
      if (m === "flutter") { hearts(); setTimeout(() => S.play("heart"), 200); }
      if (m === "sad") setTimeout(() => S.play("sad"), 200);
      redraw();
    },
    // 대사 · 지문 한 줄
    line(item) {
      if (item.who) {
        if (item.who !== "드라코니아" && SPRITE_OF[item.who]) other = item.who;
        speaking = item.who;
        if (item.face) faces[item.who] = item.face; else delete faces[item.who];
        const slot = item.who === "드라코니아" ? R : item.who === other ? L : null;
        if (slot) { slot.classList.remove("talk"); void slot.offsetWidth; slot.classList.add("talk"); }
      } else if (!item.cls) speaking = null;
      redraw();
      const t = item.t || "";
      const lc = CG_LINE[ctx.beat]; // 그 순간을 말하는 줄에서 CG
      if (lc && t.includes(lc[0]) && nameOf(cg) !== lc[1]) this.cg(lc[1]);
      if (item.result) this.result(...item.result); // 다시 보기: 고른 줄에서 결과 연출 · CG
      if (moveNow) moveNow(); // 앞 줄에서 시작한 움직임은 끝 장면으로
      if (waitCg && hits(t, CG_WAIT[waitCg])) { this.cg(waitCg); waitCg = null; }
      if (moveAt && hits(t, moveAt.text)) { moveAt.go(); moveAt = null; } // 움직이는 CG: 이 줄에서 고개 · 팔이 움직임
      if (SPELL.test(t)) { pulse("flash", 500); S.play("spell"); } else if (HIT.test(t)) { pulse("shake", 450); S.play("hit"); } else S.play("line");
    },
    cg(name) {
      if (name) show(logo, null); // 타이틀 로고가 CG 위에 남지 않게
      show(cg, name ? src("cg", name) : null);
      if (name) { cg.classList.remove("kb"); void cg.offsetWidth; cg.classList.add("kb"); cgT0 = performance.now(); }
      if (name) startMove(name);
      document.body.classList.toggle("cg-on", !!name); weather();
      if (name) S.bgm(/^(7_09|7_13[bc]?|7_12|2_17|2_16|5_20|6_11|6_09)$/.test(name) ? musicFor() : "romance");
      if (name && !seen.has(name)) { seen.add(name); try { localStorage.setItem(CG_SEEN_KEY, JSON.stringify([...seen])); } catch (e) {} }
    },
    ending(key, grade) {
      const a = ENDING_ART[key];
      show(logo, null); show(cg, a ? src("ending", a) : null);
      if (a) { cg.classList.remove("kb"); void cg.offsetWidth; cg.classList.add("kb"); }
      document.body.classList.toggle("cg-on", !!a); this.mode("ending"); weather();
      S.bgm(grade === "실패" ? "sad" : "ending");
    },
    view(url) { show(cg, url); if (url) startMove(nameOf(cg), true); document.body.classList.toggle("cg-on", !!url); weather(); }, // 앨범 크게 보기
    bgUrl: () => bg.getAttribute("src") || "", // 결투 화면 배경
    // 지금 장면 기준(어린 판 · 옷 포함) 인물 그림 주소 — 결투 화면이 씀
    portrait(who, face) {
      const keep = faces[who];
      faces[who] = face;
      const n = sprite(who);
      if (keep) faces[who] = keep; else delete faces[who];
      return n ? src("char", n) : "";
    },
  };
})();
