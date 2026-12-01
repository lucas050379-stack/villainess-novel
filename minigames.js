// 미니게임 셋. MINIGAMES[종류](상자, 끝(성공여부)) — 끝나면 키 · 타이머를 모두 거둔다.
// 숫자(목표 칸 너비, 속도, 시간)는 1학년 기준 첫 안.
const MINIGAMES = (() => {
  // W A S D 를 방향키처럼(방향키까지 손이 멀어서)
  const WASD = { w: "ArrowUp", a: "ArrowLeft", s: "ArrowDown", d: "ArrowRight" };
  const wasd = (e) => WASD[(e.key || "").toLowerCase()] || e.key;
  // 소품 그림(art/props). 피하기 장애물은 장면 설명 낱말로 고름
  const PROP = (n) => `url(art/props/${n}.webp)`;
  const OBST = [[/몽둥이|세면대/, ["club", "stone_shard"]], [/나무뿌리|가지/, ["root"]], [/거미/, ["spider"]], [/늑대인간|발톱/, ["claw"]],
    [/타일/, ["tile_shard", "stun_spell"]], [/기절 주문|주문/, ["stun_spell"]], [/혼테일/, ["fireball"]], [/번개/, ["lightning"]], [/불길/, ["flame", "fireball"]]];
  const obstaclesFor = (prompt) => (OBST.find(([re]) => re.test(prompt || "")) || [0, ["stone_shard"]])[1];
  const pic = (n, name) => { n.style.backgroundImage = PROP(name); n.classList.add("mg-pic"); return n; };
  const mk = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // 움직이는 표시가 목표 칸 안에 있을 때 스페이스 · 클릭. 3번 중 2번 맞히면 성공
  function timing(box, done) {
    const info = mk("div", "mg-info", "스페이스 또는 클릭 — 3번 중 2번");
    const track = mk("div", "mg-track");
    const zone = mk("div", "mg-zone");
    const mark = mk("div", "mg-mark");
    const dots = mk("div", "mg-dots");
    track.append(zone, mark);
    box.append(info, track, dots);
    let round = 0, hits = 0, pos = 0, dir = 1, zoneAt = 0, raf = 0, last = 0, locked = false;
    const W = 16; // 목표 칸 너비(%)
    const newRound = () => {
      zoneAt = 10 + Math.random() * (80 - W);
      zone.style.left = zoneAt + "%";
      zone.style.width = W + "%";
      locked = false;
    };
    const tick = (t) => {
      const dt = last ? (t - last) / 1000 : 0;
      last = t;
      pos += dir * (55 + round * 20) * dt;
      if (pos > 100) { pos = 100; dir = -1; }
      if (pos < 0) { pos = 0; dir = 1; }
      mark.style.left = pos + "%";
      raf = requestAnimationFrame(tick);
    };
    const press = () => {
      if (locked) return;
      locked = true;
      const hit = pos >= zoneAt && pos <= zoneAt + W;
      hits += hit;
      round++;
      dots.textContent = dots.textContent + (hit ? "● " : "○ ");
      track.classList.add(hit ? "mg-hit" : "mg-miss");
      setTimeout(() => {
        track.classList.remove("mg-hit", "mg-miss");
        if (hits >= 2 || round - hits >= 2) return finish(hits >= 2);
        newRound();
      }, 450);
    };
    const key = (e) => { if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); press(); } };
    const finish = (ok) => { cancelAnimationFrame(raf); removeEventListener("keydown", key); done(ok); };
    track.onclick = press;
    addEventListener("keydown", key);
    newRound();
    raf = requestAnimationFrame(tick);
    return () => finish(false);
  }

  // 병 네 개가 순서대로 빛나면, 같은 순서로 누름(1~4 키도 됨). 두 번 기회
  function sequence(box, done) {
    const LEN = 5, COLORS = ["#7d4ea8", "#3f7d5c", "#b0453a", "#c9a24a"];
    const info = mk("div", "mg-info", "순서를 기억하세요 — 1 2 3 4 또는 클릭");
    const row = mk("div", "mg-bottles");
    const bottles = COLORS.map((c, i) => {
      const b = pic(mk("button", "mg-bottle", String(i + 1)), ["potion_purple", "potion_green", "potion_red", "potion_gold"][i]);
      b.style.setProperty("--c", c);
      b.disabled = true;
      row.append(b);
      return b;
    });
    box.append(info, row);
    let seq = [], input = [], tries = 0, timers = [], over = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const flash = (i, ms = 380) => {
      bottles[i].classList.add("on");
      later(() => bottles[i].classList.remove("on"), ms);
    };
    const show = () => {
      seq = Array.from({ length: LEN }, () => Math.floor(Math.random() * 4));
      input = [];
      info.textContent = tries ? "한 번 더 — 순서를 기억하세요" : "순서를 기억하세요";
      bottles.forEach((b) => (b.disabled = true));
      seq.forEach((i, k) => later(() => flash(i), 700 + k * 650));
      later(() => {
        info.textContent = "같은 순서로 고르세요";
        bottles.forEach((b) => (b.disabled = false));
        bottles[0].focus();
      }, 700 + LEN * 650);
    };
    const pick = (i) => {
      if (bottles[i].disabled) return;
      flash(i, 200);
      input.push(i);
      const k = input.length - 1;
      if (input[k] !== seq[k]) {
        tries++;
        return tries >= 2 ? finish(false) : later(show, 500);
      }
      if (input.length === seq.length) finish(true);
    };
    const key = (e) => {
      const i = "1234".indexOf(e.key);
      if (i >= 0) { e.preventDefault(); e.stopPropagation(); pick(i); }
    };
    const finish = (ok) => {
      if (over) return;
      over = true;
      timers.forEach(clearTimeout);
      removeEventListener("keydown", key, true);
      bottles.forEach((b) => (b.disabled = true));
      later(() => done(ok), 300);
      timers = timers.slice(-1);
    };
    bottles.forEach((b, i) => (b.onclick = () => pick(i)));
    addEventListener("keydown", key, true);
    show();
    return () => finish(false);
  }

  // 화살표 주문: 보이는 화살표를 시간 안에 순서대로(방향키 또는 화면 버튼). 3번 중 2번
  function spell(box, done) {
    const ARROWS = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
    const KEYS = Object.keys(ARROWS);
    const info = mk("div", "mg-info", "W A S D(또는 방향키)로 주문을 그대로 — 3번 중 2번");
    const row = mk("div", "mg-spell");
    const bar = mk("div", "mg-timebar");
    const fill = mk("div", "mg-timefill");
    const pad = mk("div", "mg-pad");
    const dots = mk("div", "mg-dots");
    bar.append(fill);
    KEYS.forEach((k) => {
      const b = mk("button", "mg-arrow", ARROWS[k]);
      b.onclick = () => press(k);
      pad.append(b);
    });
    box.append(info, row, bar, pad, dots);
    let round = 0, hits = 0, seq = [], at = 0, left = 0, last = 0, raf = 0, over = false, wait = false;
    const draw = () => {
      row.replaceChildren(...seq.map((k, i) => mk("span", i < at ? "done" : "", ARROWS[k])));
    };
    const next = () => {
      seq = Array.from({ length: 5 + round }, () => KEYS[Math.floor(Math.random() * 4)]);
      at = 0;
      left = 4.5;
      wait = false;
      draw();
    };
    const end = (ok) => {
      wait = true;
      hits += ok;
      round++;
      dots.textContent += ok ? "● " : "○ ";
      row.classList.add(ok ? "mg-hit" : "mg-miss");
      setTimeout(() => {
        row.classList.remove("mg-hit", "mg-miss");
        if (hits >= 2 || round - hits >= 2) return finish(hits >= 2);
        next();
      }, 500);
    };
    const press = (k) => {
      if (wait || over) return;
      if (k !== seq[at]) return end(false);
      at++;
      draw();
      if (at === seq.length) end(true);
    };
    const tick = (t) => {
      const dt = last ? (t - last) / 1000 : 0;
      last = t;
      if (!wait) {
        left -= dt;
        if (left <= 0) end(false);
      }
      fill.style.width = Math.max(0, left / 4.5) * 100 + "%";
      if (!over) raf = requestAnimationFrame(tick);
    };
    const key = (e) => { const k = wasd(e); if (KEYS.includes(k)) { e.preventDefault(); press(k); } };
    const finish = (ok) => {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key);
      done(ok);
    };
    addEventListener("keydown", key);
    next();
    raf = requestAnimationFrame(tick);
    return () => finish(false);
  }

  // 마법약 불 조절: 스페이스(또는 누르고 있기)로 불을 올려 바늘을 초록 칸에. 15초 안에 칸 안에서 7초
  function potion(box, done) {
    const NEED = 7, TIME = 15;
    const info = mk("div", "mg-info", "스페이스(또는 게이지)를 누르고 있으면 불이 세집니다 — 초록 칸에 7초");
    const pot = pic(mk("div", "mg-cauldron"), "cauldron");
    const gauge = mk("div", "mg-heat");
    const zone = mk("div", "mg-heatzone");
    const needle = mk("div", "mg-needle");
    const prog = mk("div", "mg-timebar");
    const fill = mk("div", "mg-timefill");
    gauge.append(zone, needle);
    prog.append(fill);
    box.append(info, pot, gauge, prog);
    let heat = 30, vel = 0, inside = 0, t0 = 0, last = 0, raf = 0, hold = false, over = false, zoneAt = 45;
    const tick = (t) => {
      if (!t0) t0 = last = t;
      const dt = (t - last) / 1000, el = (t - t0) / 1000;
      last = t;
      vel += (hold ? 55 : -38) * dt + (Math.random() - 0.5) * 30 * dt;
      vel = Math.max(-40, Math.min(40, vel));
      heat = Math.max(0, Math.min(100, heat + vel * dt));
      zoneAt = 45 + Math.sin(el * 0.7) * 15; // 칸이 천천히 오르내림
      zone.style.left = zoneAt + "%";
      needle.style.left = heat + "%";
      const ok = heat >= zoneAt && heat <= zoneAt + 18;
      if (ok) inside += dt;
      gauge.classList.toggle("mg-hit", ok);
      fill.style.width = Math.min(1, inside / NEED) * 100 + "%";
      info.textContent = `불 조절 — 초록 칸 ${inside.toFixed(1)} / ${NEED}초 · 남은 시간 ${Math.max(0, Math.ceil(TIME - el))}초`;
      if (inside >= NEED) return finish(true);
      if (el >= TIME) return finish(false);
      raf = requestAnimationFrame(tick);
    };
    const down = (e) => { if (e.code === "Space") { e.preventDefault(); hold = true; } };
    const up = (e) => { if (e.code === "Space") { e.preventDefault(); hold = false; } };
    const finish = (ok) => {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      done(ok);
    };
    gauge.onpointerdown = () => (hold = true);
    gauge.onpointerup = gauge.onpointerleave = () => (hold = false);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    raf = requestAnimationFrame(tick);
    return () => finish(false);
  }

  // ───── 전체 화면 미니게임 틀(피하기 · 스니치, 11-29 다시 만듦): 사건 배경 · 위 안내 줄 · 무대 · 3 2 1 · 끝 알림 ─────
  function fullscreen(title, hint, music = "battle") {  // 12-01 스니치는 quidditch 곡
    const St = typeof Stage !== "undefined" ? Stage : null;
    const root = mk("div");
    root.id = "mgx";
    root.innerHTML = `<div class="mx-bg"></div><div class="mx-sky"></div><div class="mx-lines"></div><div class="mx-field"></div>
      <div class="mx-hud"><b></b><span class="mx-info"></span><span class="mx-lives"></span><div class="mx-bar"><i></i></div></div>
      <div class="mx-banner"></div><div class="mx-flash"></div>`;
    const $ = (s) => root.querySelector(s);
    $(".mx-hud b").textContent = title;
    $(".mx-info").textContent = hint;
    const bg = St && St.bgUrl ? St.bgUrl() : "";
    if (bg) $(".mx-bg").style.backgroundImage = `url(${bg})`;
    document.body.append(root);
    const prev = St && St.sound.now ? St.sound.now() : null;
    if (St && St.sound.bgm) St.sound.bgm(music);
    let timers = [], over = false;
    const ui = {
      root, $, field: $(".mx-field"),
      sfx: (k) => { try { St.sound.play(k); } catch (e) {} },
      later: (fn, ms) => timers.push(setTimeout(fn, ms)),
      isOver: () => over,
      banner(t, cls) { const b = $(".mx-banner"); b.textContent = t; b.className = "mx-banner on " + (cls || ""); },
      hideBanner() { $(".mx-banner").className = "mx-banner"; },
      setBar: (k) => ($(".mx-bar i").style.width = Math.max(0, Math.min(1, k)) * 100 + "%"),
      setLives: (n, max) => ($(".mx-lives").textContent = "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, max - n))),
      setInfo: (t) => ($(".mx-info").textContent = t),
      flash(c) { const f = $(".mx-flash"); f.style.background = c || "#fff"; f.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 320 }); },
      shake(amp = 14) {
        ui.field.animate([...Array(7)].map((_, i) => ({ transform: `translate(${(Math.random() - 0.5) * amp * 2 * (1 - i / 7)}px, ${(Math.random() - 0.5) * amp * 2 * (1 - i / 7)}px)` })), { duration: 320 });
      },
      // 가로 8칸 이펙트 시트를 한 번 재생하고 지움(art/fx)
      burst(x, y, size, name, ms = 420, filter = "") {
        const n = mk("div", "mx-fx");
        n.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;background-image:url(art/fx/${name}.webp);filter:${filter}`;
        ui.field.append(n);
        const t0 = performance.now();
        const step = () => {
          const k = (performance.now() - t0) / ms;
          if (k >= 1 || over) return n.remove();
          n.style.backgroundPosition = `${(Math.min(7, Math.floor(k * 8)) / 7) * 100}% 0`;
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      countdown(go) {
        let n = 3;
        const tick = () => {
          if (over) return;
          if (n === 0) { ui.banner("시작!", "go"); ui.sfx("spell"); ui.later(() => ui.hideBanner(), 450); return go(); }
          ui.banner(String(n), "count"); ui.sfx("line"); n--;
          ui.later(tick, 550);
        };
        tick();
      },
      // 끝: 알림 → 잠깐 뒤 닫고 결과 넘김. quiet = 화면을 떠나며 멈춤(결과 안 넘김)
      end(ok, done, quiet) {
        if (over) return;
        over = true;
        const shut = () => { timers.forEach(clearTimeout); if (St && St.sound.bgm) St.sound.bgm(prev); };
        if (quiet) { shut(); root.remove(); return; }
        ui.banner(ok ? "성공!" : "실패……", ok ? "win" : "lose");
        ui.sfx(ok ? "heart" : "sad");
        setTimeout(() => { shut(); root.style.transition = "opacity .35s"; root.style.opacity = "0"; setTimeout(() => { root.remove(); done(ok); }, 380); }, 1100);
      },
    };
    return ui;
  }

  // 피하기: 빗자루를 타고 떨어지는 것을 피함. A D(← →) 누르고 있기 또는 마우스. 떨어지기 전 그 자리에 경고 표시. 14초 버티면 성공, 목숨 3
  function dodge(box, done, prompt) {
    const kinds = obstaclesFor(prompt), TIME = 14, MAXL = 3;
    const ui = fullscreen("피하기", "A D(또는 ← →, 마우스)로 피하세요");
    const me = pic(mk("div", "mx-me"), "broom_draconia");
    ui.field.append(me);
    let x = 0.5, vx = 0, lives = MAXL, inv = 0, t0 = 0, last = 0, spawn = 0.4, raf = 0, ptr = null;
    const keys = new Set(), rocks = [];
    ui.setLives(lives, MAXL);
    ui.setBar(1);
    me.style.left = "50%";
    const finish = (ok, quiet) => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", down); removeEventListener("keyup", up);
      ui.end(ok, done, quiet);
    };
    const step = () => {
      if (ui.isOver()) return;
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000), el = (now - t0) / 1000;
      last = now;
      const R = ui.field.getBoundingClientRect();
      // 좌우: 누르는 쪽으로 가속, 놓으면 멈춤. 마우스는 그 자리 쪽으로
      let ax = (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0);
      if (!ax && ptr != null && Math.abs(ptr - x) > 0.015) ax = Math.sign(ptr - x) * Math.min(1, Math.abs(ptr - x) * 8);
      vx += (ax * 1.25 - vx) * Math.min(1, dt * 9);
      x = Math.max(0.06, Math.min(0.94, x + vx * dt));
      inv -= dt;
      me.style.left = x * 100 + "%";
      me.style.transform = `translateX(-50%) rotate(${vx * 16}deg)`;
      me.style.opacity = inv > 0 && Math.floor(now / 90) % 2 ? 0.35 : 1;
      ui.$(".mx-lines").style.backgroundPositionY = el * 1400 + "px";
      ui.$(".mx-bg").style.backgroundPositionY = `calc(50% + ${(el * 30) % 60}px)`;
      // 새 장애물: 경고 표시 0.45초 뒤 떨어짐. 갈수록 자주 · 빠르게
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.3, 0.78 - el * 0.035);
        const r = { x: 0.07 + Math.random() * 0.86, y: -0.1, vy: 0.5 + el * 0.035 + Math.random() * 0.18, rot: Math.random() * 360,
          vr: (Math.random() - 0.5) * 260, warn: 0.45, n: pic(mk("div", "mx-rock"), kinds[Math.floor(Math.random() * kinds.length)]), w: mk("div", "mx-warn", "!") };
        r.w.style.left = r.x * 100 + "%";
        ui.field.append(r.w);
        rocks.push(r);
      }
      for (const r of [...rocks]) {
        if (r.warn > 0) {
          r.warn -= dt;
          if (r.warn <= 0) { r.w.remove(); ui.field.append(r.n); }
          continue;
        }
        r.y += r.vy * dt; r.rot += r.vr * dt;
        r.n.style.left = r.x * 100 + "%"; r.n.style.top = r.y * 100 + "%";
        r.n.style.transform = `translate(-50%, -50%) rotate(${r.rot}deg)`;
        const dx = (r.x - x) * R.width, dy = (r.y - 0.8) * R.height;
        if (inv <= 0 && Math.hypot(dx, dy) < R.height * 0.075) { // 맞음: 붉은 번쩍 · 흔들림 · 폭발 · 잠깐 무적
          lives--; inv = 1.1;
          ui.setLives(lives, MAXL); ui.flash("#ff5a45"); ui.shake(); ui.sfx("hit");
          ui.burst(x * R.width, 0.8 * R.height, R.height * 0.28, "explosion", 480);
          r.n.remove(); rocks.splice(rocks.indexOf(r), 1);
          continue;
        }
        if (!r.near && Math.abs(dy) < R.height * 0.04 && Math.abs(dx) < R.height * 0.13) { // 아슬아슬하게 비껴감: 반짝
          r.near = true;
          ui.burst(r.x * R.width, r.y * R.height, R.height * 0.12, "hit_star", 360);
        }
        if (r.y > 1.15) { r.n.remove(); rocks.splice(rocks.indexOf(r), 1); }
      }
      ui.setBar(1 - el / TIME);
      ui.setInfo(`${Math.max(0, Math.ceil(TIME - el))}초 버티기`);
      if (lives <= 0) return finish(false);
      if (el >= TIME) return finish(true);
      raf = requestAnimationFrame(step);
    };
    const down = (e) => { const k = wasd(e); if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); keys.add(k); } };
    const up = (e) => keys.delete(wasd(e));
    ui.field.onpointermove = (e) => { const R = ui.field.getBoundingClientRect(); ptr = (e.clientX - R.left) / R.width; };
    ui.field.onpointerleave = () => (ptr = null);
    addEventListener("keydown", down); addEventListener("keyup", up);
    ui.countdown(() => { t0 = last = performance.now(); raf = requestAnimationFrame(step); });
    return () => finish(false, true);
  }

  // 스니치 추격: 하늘을 날며 스니치를 쫓음. W A S D(방향키) 누르고 있기 또는 마우스. 가까이 가면 스페이스(클릭)로 낚아챔 — 헛손질하면 잠깐 느려짐.
  // 해리(붉은 꼬리)가 먼저 닿거나 25초가 지나면 실패
  function snitch(box, done, prompt) {
    const foe = /지니/.test(prompt || "") ? "지니" : "해리"; // 5-23 은 지니와 겨룸
    const TIME = 25, CATCH = 0.085;
    const ui = fullscreen("스니치 추격", "W A S D(또는 방향키, 마우스)로 날고, 가까워지면 스페이스로 낚아채세요", "quidditch");
    ui.root.classList.add("sky");
    ui.$(".mx-bg").style.backgroundImage = "url(art/bg/quidditch_pitch.webp)"; // 사건 배경이 탈의실이어도(5-23) 추격은 늘 경기장 하늘
    const me = pic(mk("div", "mx-flyer"), "broom_draconia");
    // 해리 = 빗자루 탄 뒷모습 그림(사용자가 만든 broom_scarlet, 11-29). 지니는 그림이 없어 인물 그림 얼굴을 자른 배지 + 붉은 꼬리
    const sprite = foe === "해리";
    const harry = sprite ? pic(mk("div", "mx-flyer mx-foe"), "broom_scarlet") : mk("div", "mx-rival");
    if (sprite) harry.append(mk("span", "", foe));
    const face = mk("i", "mx-face");
    const young = typeof Stage !== "undefined" && Stage.portrait && /young_/.test(Stage.portrait("드라코니아", null));
    face.style.backgroundImage = `url(art/char/${foe === "지니" ? "outfit_ginny_quidditch" : young ? "young_harry" : "outfit_harry_quidditch"}.webp)`;
    face.style.backgroundPosition = foe === "지니" ? "48.3% 6.9%" : young ? "50% 11.8%" : "48.6% 7.4%";
    face.append(mk("span", "", foe)); // 이름은 배지 밑(배지와 함께 늘 바로 섬)
    if (!sprite) harry.append(face);
    const ball = pic(mk("div", "mx-snitch"), "snitch");
    const ring = mk("div", "mx-ring");
    ui.field.append(ring, ball, harry, me);
    const P = { x: 0.3, y: 0.75, vx: 0, vy: 0 }, H = { x: 0.75, y: 0.8, vx: 0, vy: 0 }, S = { x: 0.5, y: 0.3 };
    let goal = { x: 0.5, y: 0.3 }, swap = 0, dash = 0, slow = 0, t0 = 0, last = 0, raf = 0, glitter = 0, ptr = null, near = false, flee = 0, reach = 0;
    const keys = new Set();
    ui.setBar(1);
    const put = (n, p) => { n.style.left = p.x * 100 + "%"; n.style.top = p.y * 100 + "%"; };
    const finish = (ok, quiet) => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", down); removeEventListener("keyup", up);
      ui.end(ok, done, quiet);
    };
    const grab = () => {
      if (ui.isOver() || !t0) return;
      if (near) {
        const R = ui.field.getBoundingClientRect();
        ui.burst(S.x * R.width, S.y * R.height, R.height * 0.35, "hit_star", 520);
        ui.flash("#ffe08a");
        ball.style.transform = "translate(-50%, -50%) scale(1.6)";
        return finish(true);
      }
      slow = 0.6; // 헛손질: 잠깐 느려짐
      ui.setInfo("헛손질! 더 가까이");
      ui.sfx("sad");
    };
    const step = () => {
      if (ui.isOver()) return;
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000), el = (now - t0) / 1000;
      last = now;
      const R = ui.field.getBoundingClientRect(), asp = R.width / R.height;
      // 스니치: 목표를 자꾸 바꾸고, 가끔 확 튐
      swap -= dt; dash -= dt; flee -= dt;
      // 해리가 다가오면 반대쪽으로 확 튐(쿨다운 1.6초) — 곧장 쫓는 해리가 몇 초 만에 잡아 버리던 것(11-29)
      const hNear = Math.hypot((H.x - S.x) * asp, H.y - S.y);
      if (hNear < 0.16 * asp && flee <= 0) {
        flee = 1.6; dash = 0.4; swap = 0.9;
        const ax0 = S.x - H.x, ay0 = S.y - H.y, a0 = Math.hypot(ax0, ay0) || 1;
        goal = { x: Math.max(0.08, Math.min(0.92, S.x + (ax0 / a0) * 0.45)), y: Math.max(0.22, Math.min(0.85, S.y + (ay0 / a0) * 0.45)) };
      } else if (swap <= 0) {
        swap = 0.5 + Math.random() * 0.9;
        goal = { x: 0.08 + Math.random() * 0.84, y: 0.22 + Math.random() * 0.63 }; // 위 안내 줄(0~0.12) 아래에서만
        if (Math.random() < 0.25) dash = 0.35;
      }
      const sp = (dash > 0 ? 0.75 : 0.26) * dt, gx = goal.x - S.x, gy = goal.y - S.y, gd = Math.hypot(gx, gy);
      if (gd > 0.001) { S.x += (gx / gd) * Math.min(gd, sp); S.y += (gy / gd) * Math.min(gd, sp); }
      // 나: 누르는 쪽으로 가속(마우스는 그 자리 쪽)
      let ax = (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0), ay = (keys.has("ArrowDown") ? 1 : 0) - (keys.has("ArrowUp") ? 1 : 0);
      if (!ax && !ay && ptr) { const dx = ptr.x - P.x, dy = ptr.y - P.y, d = Math.hypot(dx, dy); if (d > 0.02) { ax = dx / d; ay = dy / d; } }
      const an = Math.hypot(ax, ay) || 1, top = (slow > 0 ? 0.18 : 0.42);
      slow -= dt;
      P.vx += ((ax / an) * top - P.vx) * Math.min(1, dt * 6);
      P.vy += ((ay / an) * top * asp - P.vy) * Math.min(1, dt * 6);
      P.x = Math.max(0.04, Math.min(0.96, P.x + P.vx * dt));
      P.y = Math.max(0.2, Math.min(0.94, P.y + (P.vy / asp) * dt));
      // 해리: 스니치를 곧장 쫓음, 갈수록 빨라짐
      const hx = S.x - H.x, hy = S.y - H.y, hd = Math.hypot(hx, hy), hs = (0.15 + el * 0.0065);
      H.vx += ((hx / (hd || 1)) * hs - H.vx) * Math.min(1, dt * 3);
      H.vy += ((hy / (hd || 1)) * hs - H.vy) * Math.min(1, dt * 3);
      H.x += H.vx * dt; H.y += H.vy * dt;
      put(me, P); put(harry, H); put(ball, S); put(ring, S);
      me.style.transform = `translate(-50%, -50%) rotate(${P.vx * 30}deg)`;
      const ha = Math.atan2(H.vy, H.vx);
      harry.style.transform = sprite ? `translate(-50%, -50%) rotate(${H.vx * 30}deg)` : `translate(-50%, -50%) rotate(${ha}rad)`;
      face.style.transform = `translate(-50%, -50%) rotate(${-ha}rad)`;
      ball.style.transform = `translate(-50%, -50%) scaleX(${0.75 + Math.abs(Math.sin(now / 45)) * 0.35})`; // 날개 파닥
      // 구름은 내가 움직이는 반대쪽으로 흘러 속도감
      ui.$(".mx-sky").style.backgroundPosition = `${-P.x * 300 - el * 20}px ${-P.y * 120}px, ${-P.x * 520 - el * 35}px ${-P.y * 200}px`;
      // 금빛 가루
      glitter -= dt;
      if (glitter <= 0) {
        glitter = 0.05;
        const g = mk("div", "mx-glitter");
        g.style.left = S.x * 100 + "%"; g.style.top = S.y * 100 + "%";
        ui.field.insertBefore(g, ring);
        g.animate([{ opacity: 0.9, transform: "translate(-50%, -50%) scale(1)" }, { opacity: 0, transform: `translate(${-50 + (Math.random() - 0.5) * 120}%, ${-50 + Math.random() * 160}%) scale(.3)` }], { duration: 600 }).onfinish = () => g.remove();
      }
      const dMe = Math.hypot((P.x - S.x) * asp, P.y - S.y), dHarry = Math.hypot((H.x - S.x) * asp, H.y - S.y);
      near = dMe < CATCH * asp;
      ring.classList.toggle("on", near);
      ui.setBar(1 - el / TIME);
      // 해리는 1초 동안 붙어 있어야 잡음 — 그사이 경고를 보고 끼어들 틈
      reach = dHarry < 0.06 * asp ? reach + dt : Math.max(0, reach - dt * 2);
      ui.setInfo(near ? "지금! 스페이스(클릭)로 낚아채기" : reach > 0 ? `${foe}가 손을 뻗는다!` : `${Math.max(0, Math.ceil(TIME - el))}초 · ${foe}와 스니치 거리 ${Math.round(dHarry * 100)}`);
      if (reach >= 1) { ui.setInfo(`${foe}가 먼저 스니치를 잡았다`); return finish(false); }
      if (el >= TIME) { ui.setInfo("스니치가 구름 속으로 사라졌다"); return finish(false); }
      raf = requestAnimationFrame(step);
    };
    const down = (e) => {
      if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); if (!e.repeat) grab(); return; }
      const k = wasd(e); if (k.startsWith("Arrow")) { e.preventDefault(); keys.add(k); }
    };
    const up = (e) => keys.delete(wasd(e));
    ui.field.onpointermove = (e) => { const R = ui.field.getBoundingClientRect(); ptr = { x: (e.clientX - R.left) / R.width, y: (e.clientY - R.top) / R.height }; };
    ui.field.onpointerleave = () => (ptr = null);
    ui.field.onpointerdown = grab;
    addEventListener("keydown", down); addEventListener("keyup", up);
    put(me, P); put(harry, H); put(ball, S);
    ui.countdown(() => { t0 = last = performance.now(); raf = requestAnimationFrame(step); });
    return () => finish(false, true);
  }

  // ───── 결투(11-29 다시 만듦): 화면 전체를 덮는 전투 화면 ─────
  // 상대 = 왼쪽 안쪽 발판 위, 드라코니아 = 오른쪽 앞. 위 체력 창 둘 · 아래 메시지 창 + 명령.
  // 상대 지팡이 끝에 모이는 빛(빨강 공격 · 파랑 방어 · 금색 무장해제, 못 읽으면 보라)을 보고 고름: A S D · 1 2 3 · ↑↓ + 엔터 · 클릭.
  // 공격 > 무장해제 > 방어 > 공격. 같은 주문이면 빛줄기가 맞부딪침 — 움직이는 표시를 금색 칸에서 스페이스.
  // 이펙트는 art/fx 시트(몬스터 오픈월드에서 가져옴, 가로 8칸, tools/import_fx.py). game = {foe, lvl(1~4)}
  const MOVES = { atk: ["공격", "스투페파이", "#ff6a55"], def: ["방어", "프로테고", "#8cc4ff"], dis: ["무장해제", "엑스펠리아르무스", "#ffd166"] };
  const ORDER = ["atk", "def", "dis"];
  const WINS = { atk: "dis", dis: "def", def: "atk" }; // 키가 값을 이김
  const WORD = { atk: "붉은", def: "푸른", dis: "금빛" };
  // 금 · 흰 시트에 색 입히기(sepia 로 한 색으로 만든 뒤 돌림)
  const TINT = {
    red: "sepia(1) saturate(7) hue-rotate(-38deg) brightness(1.05)", gold: "saturate(1.3) brightness(1.1)",
    green: "sepia(1) saturate(8) hue-rotate(68deg) brightness(.95)", blue: "sepia(1) saturate(5) hue-rotate(172deg) brightness(1.2)",
    violet: "sepia(1) saturate(5) hue-rotate(225deg) brightness(1.1)",
  };
  const TELL = { atk: "red", def: "blue", dis: "gold" };
  // 빛줄기(beam_psy, 분홍)를 돌려 만든 색 — 11-29 색 견본으로 고름
  // 드라코니아의 공격 = 슬리데린 에메랄드(밝음), 어둠의 저주 = 탁한 독초록 — 맞부딪쳐도 구분되게(11-29 사용자: 드라코니아는 초록이 맞음)
  const BEAM_TINT = { red: "hue-rotate(75deg) saturate(3)", emerald: "hue-rotate(225deg) saturate(2.2) brightness(1.2)",
    green: "hue-rotate(165deg) saturate(2.5) brightness(.75) contrast(1.2)", gold: "hue-rotate(115deg) saturate(2.5)" };
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };

  function duel(box, done, prompt, game = {}) {
    const foe = game.foe || "해리", L = Math.max(1, Math.min(4, game.lvl || 2));
    const dark = foe !== "해리"; // 죽음을 먹는 자 · 그분 = 어둠의 저주(초록)
    const ally = foe === "그분"; // 최종 결투: 해리가 곁에 있어 맞부딪침에서 이기면 두 배
    const MAX_ME = 5, MAX_FOE = 3 + L, READ = 0.95 - 0.15 * L, THINK = 5 - 0.6 * L, ZONE = 24 - 3 * L;
    const St = typeof Stage !== "undefined" ? Stage : null;
    const art = (who, face) => (St && St.portrait ? St.portrait(who, face) : "");
    const sfx = (k) => { try { St.sound.play(k); } catch (e) {} };
    const STOP = {};
    let over = false, me = MAX_ME, hp = MAX_FOE, lastMine = null, pickFn = null, pushFn = null, cur = 0;
    const prevBgm = St && St.sound.now ? St.sound.now() : null;

    const root = mk("div");
    root.id = "duel";
    root.innerHTML = `<div class="dz-world"><div class="dz-bg"></div>
        <div class="dz-foe"><div class="dz-plat"></div><img alt=""></div>
        <div class="dz-me"><img alt=""></div><div class="dz-fx"></div></div>
      <div class="dz-panel foe"><b></b><span></span><div class="dz-bar"><i class="lag"></i><i class="cur"></i></div></div>
      <div class="dz-panel me"><b>드라코니아</b><span></span><div class="dz-bar"><i class="lag"></i><i class="cur"></i></div></div>
      <div class="dz-box"><div class="dz-text"></div><div class="dz-menu"></div><div class="dz-timer"><i></i></div>
        <div class="dz-tug"><b></b></div></div>
      <div class="dz-flash"></div><div class="dz-intro"><i></i><i></i></div>`;
    const $ = (s) => root.querySelector(s);
    const world = $(".dz-world"), fxLayer = $(".dz-fx"), text = $(".dz-text"), menu = $(".dz-menu"), flashEl = $(".dz-flash");
    const foeImg = $(".dz-foe img"), meImg = $(".dz-me img"), timer = $(".dz-timer i");
    const tug = $(".dz-tug"), tugMark = $(".dz-tug b");
    tug.style.setProperty("--foe", dark ? "#4f7a1f" : "#e0503c"); // 줄다리기 막대 왼쪽 = 상대 주문 색
    const panel = (s) => ({ cur: $(`.dz-panel.${s} .cur`), lag: $(`.dz-panel.${s} .lag`), num: $(`.dz-panel.${s} span`) });
    const pFoe = panel("foe"), pMe = panel("me");
    $(".dz-panel.foe b").textContent = foe;
    $(".dz-bg").style.backgroundImage = St && St.bgUrl() ? `url(${St.bgUrl()})` : "";
    const items = ORDER.map((k, i) => {
      const b = mk("button", "dz-item");
      b.innerHTML = `<kbd>${"ASD"[i]}</kbd>${MOVES[k][0]}<small>${MOVES[k][1]}</small>`;
      b.style.setProperty("--c", k === "atk" ? "#3ddc97" : MOVES[k][2]); // 내 공격 = 에메랄드(상대 공격의 빛은 그대로 빨강)
      b.onclick = () => pickFn && pickFn(k);
      b.onmouseenter = () => { cur = i; drawMenu(); };
      menu.append(b);
      return b;
    });
    const drawMenu = () => items.forEach((b, i) => b.classList.toggle("on", i === cur && !!pickFn));
    document.body.append(root);

    // ── 시간 도우미: 멈추면(over) 바로 끝남 ──
    const chk = () => { if (over) throw STOP; };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const tween = (ms, f) => new Promise((res) => {
      const t0 = performance.now();
      const step = () => {
        if (over) return res();
        const k = Math.min(1, (performance.now() - t0) / ms);
        f(k);
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    // 시트(가로 8칸) 재생: loops 번 돌거나, 한 번이면 마지막 칸에서 멈춤
    const sheet = (n, name, ms, loops = 1) => {
      n.style.backgroundImage = `url(art/fx/${name}.webp)`;
      return tween(ms, (k) => {
        const i = Math.min(7, Math.floor(k * 8 * loops) % (loops > 1 ? 8 : 9));
        n.style.backgroundPosition = `${(i / 7) * 100}% 0`;
      });
    };
    const fxAt = (p, size, name, ms, tint, extra = "") => {
      const n = mk("div", "dz-sheet");
      n.style.cssText = `left:${p.x}px;top:${p.y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;filter:${TINT[tint] || "none"};${extra}`;
      fxLayer.append(n);
      return n;
    };
    const burst = async (p, size, name, ms, tint) => { const n = fxAt(p, size, name, ms, tint); await sheet(n, name, ms); n.remove(); };
    const pt = (img, fx, fy) => {
      const r = img.getBoundingClientRect(), o = world.getBoundingClientRect();
      return { x: r.left - o.left + r.width * fx, y: r.top - o.top + r.height * fy };
    };
    // 빛줄기는 지금 동작 그림의 지팡이 끝에서(가져올 때 찾아 둔 자리), 없으면 가슴께
    const wandPt = (isMe) => {
      const img = isMe ? meImg : foeImg, w = WAND[img.dataset.pose];
      return w ? pt(img, w[0], w[1]) : isMe ? pt(meImg, 0.2, 0.36) : pt(foeImg, 0.66, 0.42);
    };
    const wandFoe = () => wandPt(false), wandMe = () => wandPt(true);
    // 타격점 = 그림마다 찾아 둔 가슴 자리(ART.body). 동작 그림이 없으면 어림값
    const bodyPt = (isMe) => {
      const img = isMe ? meImg : foeImg, b = BODY[img.dataset.pose];
      return b ? pt(img, b[0], b[1]) : isMe ? pt(meImg, 0.45, 0.3) : pt(foeImg, 0.5, 0.36);
    };
    const bodyFoe = () => bodyPt(false), bodyMe = () => bodyPt(true);
    const flash = (a = 0.6) => tween(260, (k) => (flashEl.style.opacity = a * (1 - k)));
    const shake = (amp = 14) => tween(380, (k) => {
      const d = amp * (1 - k);
      world.style.transform = `translate(${(Math.random() - 0.5) * 2 * d}px, ${(Math.random() - 0.5) * 2 * d}px)`;
    }).then(() => (world.style.transform = ""));
    const say = async (t) => {
      text.textContent = "";
      await tween(Math.min(900, t.length * 22), (k) => (text.textContent = t.slice(0, Math.ceil(t.length * k))));
      chk();
    };
    // 결투 동작 그림(art/duel: <인물>_ready · cast · hit, 지팡이 끝 = ART.wand). 동작 그림이 없는 인물은 표정 그림으로
    const DUEL = (typeof ART !== "undefined" && ART.duel) || [], WAND = (typeof ART !== "undefined" && ART.wand) || {}, BODY = (typeof ART !== "undefined" && ART.body) || {};
    DUEL.forEach((n) => { new Image().src = `art/duel/${n}.webp`; }); // 자세를 바꿀 때 깜빡이지 않게 미리 읽음
    const young = /young_/.test(art("드라코니아", null));
    const KEY = { "해리": "harry", "죽음을 먹는 자": "death_eater", "그분": "voldemort" };
    const poseOf = (isMe, pose) => {
      const k = isMe ? "draconia" : KEY[foe] || "";
      const n = `${young && /^(draconia|harry)$/.test(k) ? "young_" : ""}${k}_${pose}`;
      return DUEL.includes(n) ? n : null;
    };
    const setPose = (isMe, pose) => {
      const img = isMe ? meImg : foeImg;
      img._pose = pose;
      const n = poseOf(isMe, "ready") ? poseOf(isMe, pose) || poseOf(isMe, "ready") : null;
      img.dataset.pose = n || "";
      if (n) { img.src = `art/duel/${n}.webp`; return; }
      const face = { cast: "angry", hit: "surprised", win: "smirk", lose: "sad" }[pose] || null;
      const u = isMe ? art("드라코니아", face) : art(foe, face || "angry");
      if (u) img.src = u;
    };
    root.classList.toggle("posed-me", !!poseOf(true, "ready"));
    root.classList.toggle("posed-foe", !!poseOf(false, "ready"));
    const hpColor = (r) => (r > 0.5 ? "linear-gradient(#7be08f,#3fa860)" : r > 0.2 ? "linear-gradient(#f3d36b,#c99a2a)" : "linear-gradient(#f08a6b,#c0402a)");
    const drawHp = async (isMe) => {
      const p = isMe ? pMe : pFoe, max = isMe ? MAX_ME : MAX_FOE, v = isMe ? me : hp;
      const from = parseFloat(p.cur.style.width) || 100, to = (v / max) * 100;
      p.num.textContent = `${v} / ${max}`;
      await tween(380, (k) => { const w = from + (to - from) * k; p.cur.style.width = w + "%"; p.cur.style.background = hpColor(w / 100); });
      wait(180).then(() => tween(450, (k) => (p.lag.style.width = from + (to - from) * k + "%")));
    };

    // ── 빛줄기: from(지팡이 끝 함수)에서 뻗어 나가 target 에 닿음. 양 끝을 매 프레임 다시 잼 —
    //    시전자가 내딛거나 맞는 쪽이 밀려나도, 창 크기가 바뀌어도 지팡이 끝 · 몸에 붙어 있음 ──
    const at = (v) => (typeof v === "function" ? v() : v);
    const makeBeam = (from, tint) => {
      const n = mk("div", "dz-beam");
      n.style.cssText = `width:0;filter:${BEAM_TINT[tint]}`;
      fxLayer.append(n);
      let alive = true, target = null, k = 0;
      const draw = () => {
        if (!target) return;
        const a = at(from), b = at(target), dx = b.x - a.x, dy = b.y - a.y, full = Math.hypot(dx, dy);
        const th = Math.max(36, Math.min(110, full * 0.22)); // 짧은 줄기는 가늘게(시트가 납작하게 눌려 막대처럼 보임)
        n.style.left = a.x + "px"; n.style.top = a.y + "px";
        n.style.width = full * k + "px"; n.style.height = th + "px"; n.style.marginTop = -th / 2 + "px";
        n.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      };
      (async () => { while (alive && !over) await sheet(n, "beam_psy", 420, 2); })();
      (function loop() { if (!alive || over) return; draw(); requestAnimationFrame(loop); })();
      return {
        to(b, kk = 1) { target = b; k = kk; draw(); },
        async end() { await tween(180, (t) => (n.style.opacity = 1 - t)); alive = false; n.remove(); },
      };
    };
    const shoot = async (a, b, tint) => {
      const bm = makeBeam(a, tint);
      sfx("spell");
      await tween(190, (k) => bm.to(b, k));
      return bm;
    };
    // 공격: 공격 자세로 바꾸며 상대 쪽으로 내딛음. hold 뒤 대기 자세로(그사이 맞았으면 그대로)
    const lunge = (isMe, hold = 750) => {
      const img = isMe ? meImg : foeImg, d = isMe ? -1 : 1;
      setPose(isMe, "cast");
      wait(hold).then(() => { if (!over && img._pose === "cast") setPose(isMe, "ready"); });
      return tween(240, (k) => (img.style.transform = `translateX(${d * 40 * Math.sin(k * Math.PI / 2)}px)`))
        .then(() => wait(200)).then(() => tween(220, (k) => (img.style.transform = `translateX(${d * 40 * (1 - k)}px)`)))
        .then(() => (img.style.transform = ""));
    };
    // 맞음: 흰 번쩍 → 뒤로 밀렸다 돌아옴 · 화면 흔들림 · 체력 깎임
    const hurt = async (isMe, n = 1, at = null) => {
      if (isMe) me = Math.max(0, me - n); else hp = Math.max(0, hp - n);
      const img = isMe ? meImg : foeImg, d = isMe ? 1 : -1;
      const hitAt = at || (isMe ? bodyMe() : bodyFoe());
      burst(hitAt, (isMe ? 380 : 260) * (n > 1 ? 1.4 : 1), "explosion", 480, null); // 가슴에서 터지는 폭발 + 별 불꽃
      burst(hitAt, isMe ? 300 : 210, "hit_star", 420, "gold");
      setPose(isMe, "hit");
      sfx("hit");
      flash(isMe ? 0.3 : 0.22);
      shake(isMe ? 18 : 10);
      drawHp(isMe);
      await tween(520, (k) => { // 확 밀렸다가 천천히 돌아옴
        const s = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75;
        img.style.transform = `translateX(${d * 60 * s}px) rotate(${d * 4 * s}deg)`;
        img.style.filter = k < 0.22 ? "brightness(4) saturate(0)" : `drop-shadow(0 0 ${24 * (1 - k)}px #ff4a30)`;
      });
      img.style.transform = ""; img.style.filter = "";
      await wait(220);
      if (isMe ? me > 0 : hp > 0) setPose(isMe, "ready");
      chk();
    };
    const wandFly = (isMe) => {
      const p = isMe ? wandMe() : wandFoe(), n = mk("div", "dz-prop"); // 지팡이를 쥔 자리에서 튕겨 나감
      n.style.cssText = `left:${p.x - 45}px;top:${p.y - 45}px;background-image:url(art/props/wand_spin.webp)`;
      fxLayer.append(n);
      tween(900, (k) => {
        n.style.transform = `translate(${(isMe ? 1 : -1) * 120 * k}px, ${-260 * k + 380 * k * k}px) rotate(${900 * k}deg)`;
        n.style.opacity = 1 - k * k;
      }).then(() => n.remove());
    };
    // 방패: 공격하는 쪽을 향해 볼록하게(시트는 위로 볼록한 반구 → 돌림)
    const shieldUp = async (isMe) => {
      setPose(isMe, "cast");
      const w = isMe ? wandMe() : wandFoe(), p = { x: w.x + (isMe ? -40 : 40), y: w.y + 30 };
      // 룬 방패(art/props/shield, 정면 원판)를 옆으로 눌러 상대 쪽을 막아선 벽처럼
      const size = isMe ? 420 : 300, n = mk("div", "dz-prop");
      n.style.cssText = `left:${p.x - size / 2}px;top:${p.y - size / 2}px;width:${size}px;height:${size}px;background-image:url(art/props/shield.webp);filter:drop-shadow(0 0 18px #8cc4ff)`;
      fxLayer.append(n);
      await tween(220, (k) => { n.style.transform = `scale(${0.42 * (0.5 + 0.5 * k)}, ${0.5 + 0.5 * k})`; n.style.opacity = 0.9 * k; });
      return { p, async down() { await tween(260, (k) => (n.style.opacity = 0.9 * (1 - k))); n.remove(); if (!over && (isMe ? meImg : foeImg)._pose === "cast") setPose(isMe, "ready"); } };
    };

    // ── 상대 수: 가끔 내 지난 수를 이기는 쪽(같은 버릇을 벌줌) ──
    const foeMove = () => (lastMine && Math.random() < 0.15 + 0.1 * L
      ? ORDER.find((k) => WINS[k] === lastMine) : ORDER[Math.floor(Math.random() * 3)]);
    const beamTint = (isMe, k) => (k === "dis" ? "gold" : isMe ? "emerald" : dark ? "green" : "red");
    const nameOf = (isMe, k) => (!isMe && dark && k === "atk" ? "어둠의 저주" : MOVES[k][1]);

    // 고르기: 시간 안에 못 고르면 null
    const pickMove = () => new Promise((res) => {
      let left = THINK, live = true;
      pickFn = (k) => { if (!live) return; live = false; pickFn = null; drawMenu(); timer.style.width = "0"; res(k); };
      items.forEach((b) => (b.disabled = false));
      drawMenu();
      const t0 = performance.now();
      const step = () => {
        if (!live || over) return;
        left = THINK - (performance.now() - t0) / 1000;
        timer.style.width = Math.max(0, left / THINK) * 100 + "%";
        if (left <= 0) return pickFn(null);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }).then((k) => { items.forEach((b) => (b.disabled = true)); return k; });

    // 맞부딪침(무덤가 결투처럼): 화면이 어두워지고 금빛 돔이 둘을 감쌈. 가는 빛줄기 둘이 가운데 빛 덩어리에서 맞물림.
    // 스페이스(또는 클릭) 연타로 밀어냄 — 상대도 쉬지 않고 밀고 옴. 끝까지(또는 시간이 다 됐을 때 더) 밀린 쪽이 맞음
    const clash = async (mine, intent) => {
      lunge(true, 1e9); lunge(false, 1e9); // 맞부딪치는 동안 공격 자세 그대로(자세를 바꾼 뒤 지팡이 끝을 잼)
      let p = 0.5; // 0 = 상대 지팡이, 1 = 내 지팡이
      const mid = () => { const a = wandFoe(), b = wandMe(); return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p }; };
      const bgEl = $(".dz-bg"), dome = mk("div", "dz-dome");
      world.insertBefore(dome, world.children[1]); // 배경 바로 위, 인물 뒤
      tween(500, (k) => { bgEl.style.filter = `brightness(${0.78 - 0.4 * k}) saturate(${0.95 - 0.35 * k})`; dome.style.opacity = k; });
      const bf = makeBeam(wandFoe, beamTint(false, intent)), bm = makeBeam(wandMe, beamTint(true, mine));
      sfx("spell");
      await tween(220, (k) => { bf.to(mid, k); bm.to(mid, k); });
      const bloom = mk("div", "dz-bloom"), ring = fxAt(mid(), 280, "ring", 0, "gold");
      fxLayer.append(bloom);
      const place = () => {
        const m = mid();
        for (const n of [ring, bloom]) { n.style.left = m.x + "px"; n.style.top = m.y + "px"; }
        tugMark.style.left = p * 100 + "%";
      };
      bf.to(mid); bm.to(mid); // 빛줄기 끝은 만나는 점(함수)을 매 프레임 따라감
      let live = true;
      (function follow() { if (!live || over) return; place(); requestAnimationFrame(follow); })();
      (async () => { while (live && !over) await sheet(ring, "ring", 380); })();
      (async () => { // 만나는 점에서 별 불꽃이 계속 튐
        while (live && !over) {
          const m = mid();
          burst({ x: m.x + (Math.random() - 0.5) * 70, y: m.y + (Math.random() - 0.5) * 70 }, 110 + Math.random() * 90, "hit_star", 380, "gold");
          await wait(160);
        }
      })();
      tug.classList.add("on");
      await say(ally ? "주문이 맞물렸다! 해리와 함께 — 스페이스를 연타해 밀어내세요!" : "주문이 맞물렸다! 스페이스를 연타해 밀어내세요!");
      const PUSH = 0.05, FOE = 0.1 + 0.03 * L - (ally ? 0.07 : 0), TIME = 4.5;
      const win = await new Promise((res) => {
        const t0 = performance.now();
        let last = t0;
        pushFn = () => { p = Math.max(0, p - PUSH); bloom.classList.remove("kick"); void bloom.offsetWidth; bloom.classList.add("kick"); };
        const step = () => {
          if (over) return;
          const t = performance.now(), dt = Math.min(0.05, (t - last) / 1000);
          last = t;
          p = Math.min(1, p + FOE * dt);
          place();
          bloom.style.transform = `translate(-50%, -50%) scale(${1 + Math.sin(t / 60) * 0.08})`;
          if (p <= 0.1 || p >= 0.9 || t - t0 > TIME * 1000) { pushFn = null; return res(p < 0.5); }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      tug.classList.remove("on");
      const goal = win ? 0 : 1, p0 = p;
      await tween(300, (k) => { p = p0 + (goal - p0) * k * k; place(); });
      live = false; ring.remove(); bloom.remove(); bf.end(); bm.end();
      setPose(win, "ready"); // 이긴 쪽은 자세를 풂(진 쪽은 hurt 가 피격 자세로)
      burst(win ? bodyFoe() : bodyMe(), 480, "explosion", 560, null);
      flash(0.7);
      tween(500, (k) => { bgEl.style.filter = `brightness(${0.38 + 0.4 * k}) saturate(${0.6 + 0.35 * k})`; dome.style.opacity = 1 - k; }).then(() => { dome.remove(); bgEl.style.filter = ""; });
      chk();
      return win;
    };

    // 한 합 풀기
    const resolve = async (mine, intent) => {
      const foeSays = `${foe}의 ${nameOf(false, intent)}!`;
      if (!mine) { // 시간 초과
        await say(`망설였다! ${foeSays}`);
        if (intent === "def") { const s = await shieldUp(false); await wait(300); await s.down(); return; }
        lunge(false);
        const at = bodyMe(), bm = await shoot(wandFoe, at, beamTint(false, intent));
        if (intent === "dis") wandFly(true);
        bm.end();
        return hurt(true, 1, at);
      }
      await say(`${MOVES[mine][1]}! ↔ ${nameOf(false, intent)}!`);
      if (mine === intent) {
        if (mine === "def") {
          const [a, b] = await Promise.all([shieldUp(true), shieldUp(false)]);
          await say("둘 다 방패를 세웠다.");
          await Promise.all([a.down(), b.down()]);
          return;
        }
        const hit = await clash(mine, intent);
        if (hit) { await say(ally ? "두 사람의 주문이 하나로 엉켜 밀어낸다!" : "밀어냈다!"); return hurt(false, ally ? 2 : 1); }
        await say("밀렸다!");
        return hurt(true);
      }
      const win = WINS[mine] === intent; // true = 내 주문이 이김
      const atkIsMe = win, k = win ? mine : intent, other = win ? intent : mine;
      if (k === "def") { // 방어가 이김: 상대 공격을 방패로 튕겨 돌려보냄
        const shooterIsMe = !atkIsMe;
        lunge(shooterIsMe);
        const sh = shieldUp(atkIsMe);
        const s = await sh;
        const bm = await shoot(shooterIsMe ? wandMe : wandFoe, s.p, beamTint(shooterIsMe, other));
        burst(s.p, 220, "hit_star", 360, "blue");
        bm.end();
        await wait(120);
        const at = shooterIsMe ? bodyMe() : bodyFoe(), back = await shoot(s.p, at, beamTint(shooterIsMe, other));
        back.end();
        s.down();
        say(atkIsMe ? "프로테고 — 주문을 튕겨 냈다!" : `${josa(foe, "이", "가")} 세운 방패에 주문이 튕겨 돌아온다!`).catch(() => {});
        return hurt(shooterIsMe, 1, at);
      }
      // 공격 · 무장해제가 이김. 진 쪽이 방어였으면 방패째 깨짐
      lunge(atkIsMe);
      let sh = null;
      if (other === "def") sh = await shieldUp(!atkIsMe);
      await wait(130); // 내딛는 동작이 먼저 보이고 주문이 나감
      const at = atkIsMe ? bodyFoe() : bodyMe(); // 맞는 자리를 쏘는 순간에 정함(빛줄기 끝 = 폭발 자리)
      const bm = await shoot(atkIsMe ? wandMe : wandFoe, at, beamTint(atkIsMe, k));
      if (sh) { burst(sh.p, 260, "hit_star", 380, "blue"); sh.down(); }
      if (k === "dis") wandFly(!atkIsMe);
      bm.end();
      say(atkIsMe ? (k === "dis" ? `${foe}의 지팡이가 날아간다!` : `${foe}에게 명중!`)
        : (k === "dis" ? "드라코니아의 지팡이가 날아갔다!" : "드라코니아가 맞았다!")).catch(() => {});
      return hurt(!atkIsMe, 1, at);
    };

    const intro = async () => {
      const bars = root.querySelectorAll(".dz-intro i");
      world.style.transform = "scale(1.12)";
      sfx("spell");
      await wait(120);
      await tween(520, (k) => {
        const e = 1 - (1 - k) * (1 - k);
        bars.forEach((b) => (b.style.transform = `scaleY(${1 - e})`));
        world.style.transform = `scale(${1.12 - 0.12 * e})`;
      });
      $(".dz-intro").remove();
      world.style.transform = "";
    };
    const finish = (ok, quiet) => {
      if (over) return;
      over = true;
      removeEventListener("keydown", key, true);
      if (St && St.sound.bgm) St.sound.bgm(prevBgm);
      if (quiet) { root.remove(); return; }
      root.style.transition = "opacity .35s";
      root.style.opacity = "0";
      setTimeout(() => { root.remove(); done(ok); }, 380);
    };
    const run = async () => {
      setPose(true, "ready"); setPose(false, "ready");
      await Promise.all([foeImg, meImg].map((i) => (i.decode ? i.decode().catch(() => {}) : 0)));
      pFoe.num.textContent = `${hp} / ${MAX_FOE}`; pMe.num.textContent = `${me} / ${MAX_ME}`;
      items.forEach((b) => (b.disabled = true));
      if (St && St.sound.bgm) St.sound.bgm(ally ? "finale" : "battle");  // 12-01 그분과의 최종 결투는 최종 결전 곡
      await intro();
      await say(`${josa(foe, "이", "가")} 지팡이를 든다!`);
      await wait(400);
      for (let round = 1; round <= 14 && me > 0 && hp > 0; round++) {
        chk();
        const intent = foeMove(), seen = Math.random() < READ;
        const ch = fxAt(wandFoe(), 150, "charge_hyper", 0, seen ? TELL[intent] : "violet");
        let charging = true;
        (async () => { while (charging && !over) await sheet(ch, "charge_hyper", 520, 1); })();
        foeImg.style.filter = `drop-shadow(0 0 18px ${seen ? MOVES[intent][2] : "#a77bd8"})`;
        const ask = say(seen ? `${foe}의 지팡이 끝에 ${WORD[intent]} 빛이 모인다…` : `${foe}의 속셈이 읽히지 않는다…`);
        const mine = await pickMove();
        await ask;
        charging = false; ch.remove(); foeImg.style.filter = "";
        lastMine = mine;
        await resolve(mine, intent);
        await wait(250);
      }
      const ok = hp <= 0 || (me > 0 && hp / MAX_FOE < me / MAX_ME);
      const loser = ok ? foeImg : meImg;
      setPose(true, ok ? "win" : "lose"); setPose(!ok, "hit");
      await tween(700, (k) => { loser.style.transform = `translateY(${60 * k}px)`; loser.style.opacity = 1 - k * 0.85; loser.style.filter = `grayscale(${k})`; });
      await say(ok ? `${josa(foe, "을", "를")} 쓰러뜨렸다!` : "드라코니아가 쓰러졌다……");
      await wait(1100);
      finish(ok);
    };
    const key = (e) => {
      const k = (e.key || "").toLowerCase();
      if (pickFn) {
        const i = k.length === 1 ? Math.max("asd".indexOf(k), "123".indexOf(k)) : -1;
        if (i >= 0) { e.preventDefault(); e.stopPropagation(); return pickFn(ORDER[i]); }
        if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); cur = (cur + (e.key === "ArrowUp" ? 2 : 1)) % 3; return drawMenu(); }
        if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); return pickFn(ORDER[cur]); }
      }
      if (pushFn && (e.code === "Space" || e.key === "Enter")) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) pushFn(); } // 누르고 있기는 안 침(연타)
    };
    root.addEventListener("pointerdown", () => pushFn && pushFn()); // 맞물렸을 때 클릭도 밀기
    addEventListener("keydown", key, true);
    run().catch((e) => {
      if (e === STOP) return;
      console.error("결투 오류", e); // 막히지 않게 실패로 넘김
      finish(false);
    });
    return () => finish(false, true);
  }

  return { "타이밍": timing, "피하기": dodge, "순서": sequence, "주문": spell, "마법약": potion, "스니치": snitch, "결투": duel };
})();
