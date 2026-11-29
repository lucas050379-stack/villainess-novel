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

  // 다섯 줄 중 하나에 서서 떨어지는 것을 피함. ← → 또는 화면 왼쪽 · 오른쪽 클릭. 12초 버티면 성공, 목숨 3
  function dodge(box, done, prompt) {
    const kinds = obstaclesFor(prompt);
    const LANES = 5, TIME = 12;
    const info = mk("div", "mg-info", "A D(또는 ← →)로 피하기 — 12초");
    const arena = mk("div", "mg-arena");
    const me = pic(mk("div", "mg-me"), "broom_draconia");
    const hud = mk("div", "mg-dots");
    arena.append(me);
    box.append(info, arena, hud);
    let lane = 2, lives = 3, t0 = 0, last = 0, spawn = 0, raf = 0, over = false;
    const rocks = [];
    const place = () => { me.style.left = (lane + 0.5) * (100 / LANES) + "%"; };
    const draw = () => { hud.textContent = "♥ ".repeat(lives) + "♡ ".repeat(3 - lives); };
    const move = (d) => { lane = Math.max(0, Math.min(LANES - 1, lane + d)); place(); };
    const tick = (t) => {
      if (!t0) t0 = last = t;
      const dt = (t - last) / 1000, el = (t - t0) / 1000;
      last = t;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.35, 0.75 - el * 0.03);
        const r = { lane: Math.floor(Math.random() * LANES), y: -8, n: pic(mk("div", "mg-rock"), kinds[Math.floor(Math.random() * kinds.length)]) };
        r.n.style.left = (r.lane + 0.5) * (100 / LANES) + "%";
        arena.append(r.n);
        rocks.push(r);
      }
      for (const r of [...rocks]) {
        r.y += (45 + el * 3) * dt;
        r.n.style.top = r.y + "%";
        if (r.y > 78 && r.y < 92 && r.lane === lane && !r.hit) {
          r.hit = true;
          lives--;
          draw();
          arena.classList.add("mg-miss");
          setTimeout(() => arena.classList.remove("mg-miss"), 200);
        }
        if (r.y > 105) { r.n.remove(); rocks.splice(rocks.indexOf(r), 1); }
      }
      info.textContent = `A D(또는 ← →)로 피하기 — ${Math.max(0, Math.ceil(TIME - el))}초`;
      if (lives <= 0) return finish(false);
      if (el >= TIME) return finish(true);
      raf = requestAnimationFrame(tick);
    };
    const key = (e) => {
      const k = wasd(e);
      if (k === "ArrowLeft") { e.preventDefault(); move(-1); }
      if (k === "ArrowRight") { e.preventDefault(); move(1); }
    };
    const finish = (ok) => {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key);
      done(ok);
    };
    arena.onclick = (e) => {
      const r = arena.getBoundingClientRect();
      move(e.clientX - r.left < r.width / 2 ? -1 : 1);
    };
    addEventListener("keydown", key);
    place();
    draw();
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

  // 스니치 추격: 방향키(누르고 있기) 또는 클릭한 곳으로 이동. 해리보다 먼저 스니치에 닿으면 성공. 20초
  function snitch(box, done) {
    const TIME = 20;
    const info = mk("div", "mg-info", "W A S D(또는 방향키)로 날기 — 상대(빨강)보다 먼저 스니치를!");
    const sky = mk("div", "mg-sky");
    const me = pic(mk("div", "mg-me mg-green"), "broom_draconia");
    const harry = mk("div", "mg-me mg-red");
    const ball = pic(mk("div", "mg-snitch"), "snitch");
    sky.append(ball, harry, me);
    box.append(info, sky);
    const P = { x: 20, y: 80 }, H = { x: 80, y: 80 }, S = { x: 50, y: 30 };
    let goal = { x: 50, y: 30 }, swap = 0, target = null, t0 = 0, last = 0, raf = 0, over = false;
    const keys = new Set();
    const put = (n, p) => { n.style.left = p.x + "%"; n.style.top = p.y + "%"; };
    const step = (p, to, sp) => {
      const dx = to.x - p.x, dy = to.y - p.y, d = Math.hypot(dx, dy);
      if (d > 0.01) { const k = Math.min(1, sp / d); p.x += dx * k; p.y += dy * k; }
    };
    const tick = (t) => {
      if (!t0) t0 = last = t;
      const dt = (t - last) / 1000, el = (t - t0) / 1000;
      last = t;
      swap -= dt;
      if (swap <= 0) {
        swap = 0.5 + Math.random() * 0.8;
        goal = { x: 8 + Math.random() * 84, y: 8 + Math.random() * 84 };
      }
      step(S, goal, (34 + (Math.random() < 0.05 ? 60 : 0)) * dt);
      let vx = (keys.has("ArrowRight") - keys.has("ArrowLeft")), vy = (keys.has("ArrowDown") - keys.has("ArrowUp"));
      if (vx || vy) {
        const n = Math.hypot(vx, vy);
        P.x = Math.max(0, Math.min(100, P.x + (vx / n) * 40 * dt));
        P.y = Math.max(0, Math.min(100, P.y + (vy / n) * 40 * dt));
        target = null;
      } else if (target) step(P, target, 40 * dt);
      step(H, S, (24 + el * 0.6) * dt);
      put(me, P); put(harry, H); put(ball, S);
      info.textContent = `W A S D(또는 방향키)로 날기 — 상대(빨강)보다 먼저 스니치를! ${Math.max(0, Math.ceil(TIME - el))}초`;
      if (Math.hypot(P.x - S.x, P.y - S.y) < 5) return finish(true);
      if (Math.hypot(H.x - S.x, H.y - S.y) < 5 || el >= TIME) return finish(false);
      raf = requestAnimationFrame(tick);
    };
    const down = (e) => { const k = wasd(e); if (k.startsWith("Arrow")) { e.preventDefault(); keys.add(k); } };
    const up = (e) => keys.delete(wasd(e));
    const finish = (ok) => {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      done(ok);
    };
    sky.onclick = (e) => {
      const r = sky.getBoundingClientRect();
      target = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
    };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    put(me, P); put(harry, H); put(ball, S);
    raf = requestAnimationFrame(tick);
    return () => finish(false);
  }

  // 결투(11-29): 상대 지팡이 빛(공격 빨강 · 방어 파랑 · 무장해제 금색, 안 보이면 ?)을 읽고 A S D(1 2 3 · 버튼)로 고름.
  // 공격 > 무장해제 > 방어 > 공격. 같은 주문끼리면 맞부딪침 — 스페이스 타이밍. game = {foe, lvl(1~4)}
  // 왼쪽 = 상대, 오른쪽 = 드라코니아(무대 배치와 같게)
  const MOVES = { atk: ["공격", "스투페파이", "#e0503c"], def: ["방어", "프로테고", "#7fb6ff"], dis: ["무장해제", "엑스펠리아르무스", "#e8b84a"] };
  const ORDER = ["atk", "def", "dis"];
  const WINS = { atk: "dis", dis: "def", def: "atk" }; // 키가 값을 이김
  function duel(box, done, prompt, game = {}) {
    const foe = game.foe || "해리", L = Math.max(1, Math.min(4, game.lvl || 2));
    const dark = foe !== "해리"; // 죽음을 먹는 자 · 그분은 어둠의 저주
    const ally = foe === "그분"; // 최종 결투: 해리가 곁에 있어 맞부딪침에서 이기면 두 배
    const MAX_ME = 5, MAX_FOE = 3 + L, READ = 0.95 - 0.15 * L, THINK = 5 - 0.6 * L, ZONE = 24 - 3 * L;
    const info = mk("div", "mg-info", "A 공격 · S 방어 · D 무장해제 — 공격은 무장해제를, 무장해제는 방어를, 방어는 공격을 이깁니다");
    const arena = mk("div", "mg-duel");
    const bar = (cls, name) => { const b = mk("div", "d-hp " + cls); b.append(mk("span", "", name), mk("i")); return b; };
    const hpFoe = bar("foe", foe), hpMe = bar("me", "드라코니아");
    const art = (who, face) => (typeof Stage !== "undefined" && Stage.portrait ? Stage.portrait(who, face) : "");
    const imgFoe = mk("img", "d-foe"), imgMe = mk("img", "d-me");
    imgFoe.src = art(foe, "angry"); imgMe.src = art("드라코니아", "serious");
    const tell = mk("div", "d-tell"), msg = mk("div", "d-msg");
    const track = mk("div", "mg-track d-clash"), zone = mk("div", "mg-zone"), mark = mk("div", "mg-mark");
    track.append(zone, mark);
    arena.append(imgFoe, imgMe, hpFoe, hpMe, tell, msg, track);
    const tbar = mk("div", "mg-timebar"), fill = mk("div", "mg-timefill");
    tbar.append(fill);
    const pad = mk("div", "mg-pad d-pad");
    const btns = ORDER.map((k, i) => {
      const b = mk("button", "d-btn", `${"ASD"[i]} ${MOVES[k][0]}`);
      b.style.setProperty("--c", MOVES[k][2]);
      b.onclick = () => pick(k);
      pad.append(b);
      return b;
    });
    box.append(info, arena, tbar, pad);
    let me = MAX_ME, hp = MAX_FOE, round = 0, intent = "atk", lastMine = null, phase = "", left = 0, pos = 0, dir = 1, zoneAt = 0, last = 0, raf = 0, over = false;
    let timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const sfx = (k) => { try { Stage.sound.play(k); } catch (e) {} };
    const drawHp = () => {
      hpFoe.querySelector("i").style.width = (hp / MAX_FOE) * 100 + "%";
      hpMe.querySelector("i").style.width = (me / MAX_ME) * 100 + "%";
    };
    // 주문 그림이 시전자 → 대상으로 날아감. 그림 방향: disarm 오른쪽 · dark 왼쪽 · stun 아래
    const TURN = { stun_spell: [90, -90], disarm_spell: ["flip", ""], dark_spell: ["", "flip"] }; // [내 것(←), 상대 것(→)]
    const bolt = (fromMe, name) => {
      const n = pic(mk("div", "d-bolt"), name);
      const t = TURN[name][fromMe ? 0 : 1];
      n.style.transform = t === "flip" ? "scaleX(-1)" : t ? `rotate(${t}deg)` : "";
      arena.append(n);
      const [a, b] = fromMe ? ["72%", "22%"] : ["22%", "72%"];
      n.animate([{ left: a, opacity: 0.6 }, { left: b, opacity: 1 }], { duration: 380, easing: "ease-in", fill: "forwards" });
      later(() => n.remove(), 520);
      sfx("spell");
    };
    const shield = (onMe) => {
      const n = pic(mk("div", "d-shield " + (onMe ? "me" : "foe")), "shield");
      arena.append(n);
      later(() => n.remove(), 700);
    };
    const hurt = (onMe, n = 1) => {
      if (onMe) me = Math.max(0, me - n); else hp = Math.max(0, hp - n);
      const img = onMe ? imgMe : imgFoe;
      img.classList.remove("hurt"); void img.offsetWidth; img.classList.add("hurt");
      sfx("hit");
      drawHp();
    };
    const say = (t) => { msg.textContent = t; };
    // 상대의 주문: 가끔 내 지난 주문을 이기는 쪽을 고름(같은 버릇을 벌줌)
    const foeMove = () => lastMine && Math.random() < 0.15 + 0.1 * L
      ? ORDER.find((k) => WINS[k] === lastMine) : ORDER[Math.floor(Math.random() * 3)];
    const castOf = (fromMe, k) => (k === "atk" ? (fromMe || !dark ? "stun_spell" : "dark_spell") : "disarm_spell");

    const next = () => {
      if (hp <= 0 || me <= 0 || round >= 14) return finish(hp <= 0 || (me > 0 && hp / MAX_FOE < me / MAX_ME));
      round++;
      intent = foeMove();
      const seen = Math.random() < READ;
      tell.textContent = seen ? "" : "?";
      tell.style.setProperty("--c", seen ? MOVES[intent][2] : "#8a6fb0");
      tell.classList.add("on");
      say(`${round}합 — 상대 지팡이 빛을 읽으세요`);
      track.classList.remove("on");
      btns.forEach((b) => (b.disabled = false));
      left = THINK;
      phase = "pick";
    };
    const pick = (mine) => {
      if (phase !== "pick" || over) return;
      phase = "show";
      lastMine = mine;
      btns.forEach((b) => (b.disabled = true));
      tell.classList.remove("on");
      const foeName = dark && intent === "atk" ? "어둠의 저주" : MOVES[intent][1];
      if (!mine) { // 시간 초과
        say(`망설였다! 상대의 ${foeName}`);
        if (intent !== "def") { bolt(false, castOf(false, intent)); later(() => hurt(true), 380); }
        return later(next, 1100);
      }
      say(`${MOVES[mine][1]}! ↔ ${foeName}!`);
      if (mine === intent) {
        if (mine === "def") { shield(true); shield(false); say("둘 다 방패를 세운다"); return later(next, 1000); }
        bolt(true, castOf(true, mine)); bolt(false, castOf(false, intent));
        return later(clash, 420);
      }
      const win = WINS[mine] === intent;
      const [atkMe, k] = win ? [true, mine] : [false, intent];
      // 방어가 이기면 상대 주문을 튕겨 냄: 날아온 쪽으로 되돌아감
      if (k === "def") {
        bolt(!atkMe, castOf(!atkMe, atkMe ? intent : mine));
        shield(atkMe);
        later(() => { bolt(atkMe, castOf(atkMe, atkMe ? intent : mine)); }, 300);
        later(() => { hurt(!atkMe); say(atkMe ? "프로테고 — 주문을 튕겨 냈다!" : "막혔다 — 주문이 되튕겨 온다!"); }, 680);
        return later(next, 1500);
      }
      bolt(atkMe, castOf(atkMe, k));
      if ((atkMe ? intent : mine) === "def") shield(!atkMe);
      later(() => {
        hurt(!atkMe);
        if (k === "dis") { const w = pic(mk("div", "d-wand " + (atkMe ? "foe" : "me")), "wand_spin"); arena.append(w); later(() => w.remove(), 900); }
        say(win ? "명중!" : "맞았다!");
      }, 380);
      later(next, 1300);
    };
    // 같은 주문이 맞부딪침: 움직이는 표시를 목표 칸에서 스페이스(또는 클릭)
    const clash = () => {
      phase = "clash";
      zoneAt = 15 + Math.random() * (70 - ZONE);
      zone.style.left = zoneAt + "%"; zone.style.width = ZONE + "%";
      pos = 0; dir = 1; left = 2.4;
      track.classList.add("on");
      say(ally ? "주문이 맞부딪친다 — 해리와 함께, 스페이스!" : "주문이 맞부딪친다 — 스페이스!");
    };
    const push = () => {
      if (phase !== "clash") return;
      phase = "show";
      const hit = pos >= zoneAt && pos <= zoneAt + ZONE;
      track.classList.add(hit ? "mg-hit" : "mg-miss");
      later(() => track.classList.remove("on", "mg-hit", "mg-miss"), 500);
      hurt(!hit, hit && ally ? 2 : 1);
      say(hit ? (ally ? "두 사람의 주문이 하나로 — 밀어낸다!" : "밀어냈다!") : "밀렸다!");
      later(next, 1100);
    };
    const tick = (t) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      if (phase === "pick") {
        left -= dt;
        if (left <= 0) pick(null);
      }
      if (phase === "clash") {
        pos += dir * (70 + 18 * L) * dt;
        if (pos > 100) { pos = 100; dir = -1; }
        if (pos < 0) { pos = 0; dir = 1; }
        mark.style.left = pos + "%";
        left -= dt;
        if (left <= 0) push();
      }
      fill.style.width = (phase === "pick" ? left / THINK : phase === "clash" ? left / 2.4 : 0) * 100 + "%";
      if (!over) raf = requestAnimationFrame(tick);
    };
    const key = (e) => {
      const k = (e.key || "").toLowerCase();
      const i = "asd".indexOf(k) >= 0 ? "asd".indexOf(k) : "123".indexOf(k);
      if (i >= 0 && k) { e.preventDefault(); return pick(ORDER[i]); }
      if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); push(); }
    };
    const finish = (ok, quiet) => {
      if (over) return;
      over = true;
      phase = "";
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key);
      btns.forEach((b) => (b.disabled = true));
      timers.forEach(clearTimeout);
      timers = [];
      if (quiet) return; // 화면을 떠나며 멈춤: 결과를 넘기지 않음
      say(ok ? "이겼다!" : "졌다……");
      later(() => done(ok), 700);
    };
    track.onclick = push;
    addEventListener("keydown", key);
    drawHp();
    btns.forEach((b) => (b.disabled = true));
    say("지팡이를 든다");
    later(next, 700);
    raf = requestAnimationFrame(tick);
    return () => finish(false, true);
  }

  return { "타이밍": timing, "피하기": dodge, "순서": sequence, "주문": spell, "마법약": potion, "스니치": snitch, "결투": duel };
})();
