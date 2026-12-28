(function () {
  // Zoomed-in arcade camera logical dimensions (rendered at crisp HiDPI 2x backing scale)
  const VIEW_W = 920;
  const VIEW_H = 460;
  const STAGE_WIDTH = 2200;
  const LANE_MIN_Y = 264;
  const LANE_MAX_Y = 434;
  const GRAVITY = 1520;

  const HEROES = window.FATED_HEROES;
  const audio = window.ArcadeAudio;
  const renderer = window.FatedRenderer;

  const HERO_RIG_SCALE = {
    spree: 1.22,
    doggins: 1.12,
    tj: 1.12,
    bodie: 1.16,
    remy: 1.08,
  };

  // DOM Elements
  const selectScreen = document.getElementById('select-screen');
  const gameScreen = document.getElementById('game-screen');
  const rosterGrid = document.getElementById('roster-grid');
  const detailName = document.getElementById('detail-name');
  const detailRole = document.getElementById('detail-role');
  const detailBio = document.getElementById('detail-bio');
  const detailMoves = document.getElementById('detail-moves');
  const detailStats = document.getElementById('detail-stats');
  const btnStart = document.getElementById('btn-start');

  const hudPortrait = document.getElementById('hud-portrait');
  const hudPortraitCtx = hudPortrait.getContext('2d');
  const hudName = document.getElementById('hud-name');
  const hudRole = document.getElementById('hud-role');
  const hudHp = document.getElementById('hud-hp');
  const hudHpText = document.getElementById('hud-hp-text');
  const hudSp = document.getElementById('hud-sp');
  const hudSpText = document.getElementById('hud-sp-text');
  const comboBadge = document.getElementById('combo-badge');
  const comboCount = document.getElementById('combo-count');
  const hudSwitcher = document.getElementById('hud-switcher');
  const moveCallout = document.getElementById('move-callout');

  const lblAtk1 = document.getElementById('lbl-atk1');
  const lblAtk2 = document.getElementById('lbl-atk2');
  const lblSpc = document.getElementById('lbl-spc');

  const btnHurt = document.getElementById('btn-hurt');
  const btnKo = document.getElementById('btn-ko');
  const btnHitboxes = document.getElementById('btn-hitboxes');
  const btnResetDummies = document.getElementById('btn-reset-dummies');
  const btnSound = document.getElementById('btn-sound');
  const btnRoster = document.getElementById('btn-roster');

  const stageViewport = document.getElementById('stage-viewport');
  const floatingJoystick = document.getElementById('floating-joystick');
  const joyKnob = document.getElementById('joy-knob');
  const diamondPad = document.getElementById('diamond-pad');
  const diamondButtons = {
    attack1: diamondPad.querySelector('[data-action="attack1"]'),
    attack2: diamondPad.querySelector('[data-action="attack2"]'),
    special: diamondPad.querySelector('[data-action="special"]'),
    jump: diamondPad.querySelector('[data-action="jump"]'),
  };

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  let dpr = 2;

  function configureHiDpiCanvas() {
    dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 2));
    canvas.width = Math.round(VIEW_W * dpr);
    canvas.height = Math.round(VIEW_H * dpr);
  }
  configureHiDpiCanvas();
  window.addEventListener('resize', configureHiDpiCanvas);

  // Character Select Live Preview Canvases
  const selectCanvases = [];

  // Game State
  let mode = 'select'; // 'select' | 'play'
  let selectedIdx = 0;
  let showHitboxes = false;
  let cameraX = 0;
  let hitstop = 0;
  let shakeTime = 0;
  let shakeMag = 0;
  let calloutTimer = 0;
  let worldTime = 0;

  const keys = {};

  // Floating Click/Touch-Anywhere Joystick State
  const JOY_MAX_R = 46;
  const joystick = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    dx: 0,
    dy: 0,
  };

  // Player Entity
  const player = {
    heroIdx: 0,
    x: 240,
    y: 356,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    facing: 1,
    hp: 130,
    maxHp: 130,
    sp: 100,
    state: 'idle',
    stateTime: 0,
    stateDuration: 0,
    moveHitSet: new Set(),
    projectileFired: false,
    barrageFired: false,
    combo: 0,
    comboTimer: 0,
    walkCycle: 0,
    dustTimer: 0,
    swapFlash: 0,
    landSquash: 0,
  };

  let dummies = [];
  let projectiles = [];
  let particles = [];
  let effects = [];
  let floatTexts = [];
  let stars = [];
  let skyline = [];

  function initScenery() {
    stars = [];
    for (let i = 0; i < 95; i++) {
      stars.push({
        x: (i * 197 + 43) % 1400,
        y: (i * 59 + 15) % 135,
        size: i % 3 === 0 ? 2 : 1,
        phase: i * 0.7,
      });
    }
    skyline = [];
    let bx = 0;
    let idx = 0;
    while (bx < 1800) {
      const bw = 54 + ((idx * 37) % 72);
      const bh = 52 + ((idx * 53) % 95);
      skyline.push({ x: bx, w: bw, h: bh, lit: idx % 2 === 0, spire: idx % 4 === 0 });
      bx += bw + 12;
      idx++;
    }
  }

  function spawnDummies() {
    dummies = [
      { id: 1, label: 'DUMMY 01', kind: 'dummy', x: 520, y: 354, z: 0, vx: 0, vz: 0, hp: 100, maxHp: 100, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
      { id: 2, label: 'DUMMY 02', kind: 'dummy', x: 740, y: 314, z: 0, vx: 0, vz: 0, hp: 100, maxHp: 100, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
      { id: 3, label: 'TARGET BOT', kind: 'bot', x: 990, y: 382, z: 0, vx: 0, vz: 0, hp: 120, maxHp: 120, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, patrolOrigin: 990 },
      { id: 4, label: 'DUMMY 03', kind: 'dummy', x: 1290, y: 344, z: 0, vx: 0, vz: 0, hp: 100, maxHp: 100, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
      { id: 5, label: 'TARGET BOT', kind: 'bot', x: 1600, y: 318, z: 0, vx: 0, vz: 0, hp: 120, maxHp: 120, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, patrolOrigin: 1600 },
      { id: 6, label: 'HEAVY BAG', kind: 'heavy', x: 1920, y: 368, z: 0, vx: 0, vz: 0, hp: 180, maxHp: 180, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
    ];
  }

  function currentHero() {
    return HEROES[player.heroIdx];
  }

  // ===== CHARACTER SELECT LIVE ANIMATED CARDS =====
  function buildRosterUI() {
    rosterGrid.innerHTML = '';
    hudSwitcher.innerHTML = '';
    selectCanvases.length = 0;

    HEROES.forEach((hero, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'hero-card' + (idx === selectedIdx ? ' selected' : '');
      card.style.setProperty('--accent', hero.accent);
      card.style.setProperty('--accent-glow', hero.accentGlow);
      card.setAttribute('role', 'option');
      card.setAttribute('aria-selected', idx === selectedIdx ? 'true' : 'false');
      card.innerHTML = `
        <span class="hero-card-key">${idx + 1}</span>
        <div class="hero-stage">
          <canvas class="hero-sprite-canvas" width="312" height="264" aria-label="${hero.name}"></canvas>
        </div>
        <div class="hero-card-name">${hero.name}</div>
        <div class="hero-card-role">${hero.role}</div>
        <div class="hero-card-tag">${hero.tagline}</div>
      `;

      const cv = card.querySelector('canvas');
      selectCanvases.push({ heroId: hero.id, idx, ctx: cv.getContext('2d'), w: cv.width, h: cv.height });

      card.addEventListener('click', () => {
        if (selectedIdx === idx) {
          startGame(idx);
        } else {
          selectHeroCard(idx);
          audio.select();
        }
      });
      card.addEventListener('dblclick', () => startGame(idx));
      rosterGrid.appendChild(card);

      // In-game quick switcher pill
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'switch-pill' + (idx === selectedIdx ? ' active' : '');
      pill.innerHTML = `<kbd>${idx + 1}</kbd><span>${hero.name}</span>`;
      pill.addEventListener('click', () => switchHeroInGame(idx));
      hudSwitcher.appendChild(pill);
    });

    updateSelectDetail();
  }

  function renderSelectPreviews() {
    for (const item of selectCanvases) {
      const c = item.ctx;
      c.clearRect(0, 0, item.w, item.h);
      c.save();
      const selBoost = item.idx === selectedIdx ? 1.08 : 0.98;
      const sc = (HERO_RIG_SCALE[item.heroId] || 1.1) * 1.65 * selBoost;
      c.translate(item.w / 2, item.h - 24);
      c.scale(sc, sc);
      renderer.drawHero(c, item.heroId, {
        state: 'idle',
        p: 0,
        walk: 0,
        t: worldTime + item.idx * 0.65,
        air: false,
        vz: 0,
      });
      c.restore();
    }
  }

  function renderHudPortrait() {
    const hero = currentHero();
    const c = hudPortraitCtx;
    c.clearRect(0, 0, hudPortrait.width, hudPortrait.height);
    c.save();
    const offsetY = hero.id === 'spree' ? 166 : hero.id === 'remy' ? 138 : hero.id === 'bodie' ? 148 : 154;
    const offsetX = hero.id === 'spree' ? -18 : -4;
    const sc = hero.id === 'spree' ? 1.28 : 1.38;
    c.translate(hudPortrait.width / 2 + offsetX, offsetY);
    c.scale(sc, sc);
    renderer.drawHero(c, hero.id, {
      state: 'idle',
      p: 0,
      walk: 0,
      t: worldTime,
      air: false,
      vz: 0,
    });
    c.restore();
  }

  function selectHeroCard(idx) {
    selectedIdx = (idx + HEROES.length) % HEROES.length;
    const cards = rosterGrid.querySelectorAll('.hero-card');
    cards.forEach((c, i) => {
      const sel = i === selectedIdx;
      c.classList.toggle('selected', sel);
      c.setAttribute('aria-selected', sel ? 'true' : 'false');
    });
    updateSelectDetail();
  }

  function updateSelectDetail() {
    const hero = HEROES[selectedIdx];
    detailName.textContent = hero.name;
    detailRole.textContent = hero.role;
    detailRole.style.color = hero.accent;
    detailRole.style.borderColor = hero.accentGlow;
    detailBio.textContent = hero.bio;

    detailMoves.innerHTML = `
      <div class="move-pill">
        <div class="move-pill-key">J · Attack 1</div>
        <div class="move-pill-name">${hero.moves.attack1.name}</div>
      </div>
      <div class="move-pill">
        <div class="move-pill-key">K · Attack 2</div>
        <div class="move-pill-name">${hero.moves.attack2.name}</div>
      </div>
      <div class="move-pill">
        <div class="move-pill-key">L · Special</div>
        <div class="move-pill-name">${hero.moves.special.name}</div>
      </div>
    `;

    const statPairs = [
      ['POWER', hero.stats.power],
      ['SPEED', hero.stats.speed],
      ['REACH', hero.stats.reach],
      ['SPECIAL', hero.stats.special],
    ];
    detailStats.innerHTML = statPairs
      .map(
        ([label, val]) => `
        <div class="stat-row">
          <div class="stat-label"><span>${label}</span><span>${val}</span></div>
          <div class="stat-bar"><div class="stat-fill" style="width:${val}%"></div></div>
        </div>`
      )
      .join('');
  }

  function syncHudToHero() {
    const hero = currentHero();
    hudName.textContent = hero.name;
    hudRole.textContent = hero.role;
    hudRole.style.color = hero.accent;
    lblAtk1.textContent = hero.moves.attack1.name;
    lblAtk2.textContent = hero.moves.attack2.name;
    lblSpc.textContent = hero.moves.special.name;

    const pills = hudSwitcher.querySelectorAll('.switch-pill');
    pills.forEach((p, i) => p.classList.toggle('active', i === player.heroIdx));
    renderHudPortrait();
    updateHudBars();
  }

  function updateHudBars() {
    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    hudHp.style.width = `${hpPct}%`;
    hudHpText.textContent = `HP ${Math.ceil(player.hp)} / ${player.maxHp}`;

    const spPct = Math.max(0, Math.min(100, player.sp));
    hudSp.style.width = `${spPct}%`;
    hudSpText.textContent = spPct >= 25 ? 'SPECIAL READY' : `CHARGING ${Math.floor(spPct)}%`;

    if (player.combo >= 2) {
      comboBadge.classList.remove('hidden');
      comboCount.textContent = String(player.combo);
    } else {
      comboBadge.classList.add('hidden');
    }
  }

  function showCallout(text, accent) {
    moveCallout.textContent = text;
    moveCallout.style.borderColor = accent || 'rgba(246, 198, 86, 0.6)';
    moveCallout.classList.add('show');
    calloutTimer = 1.0;
  }

  function flashDiamondBtn(action) {
    const btn = diamondButtons[action];
    if (!btn) return;
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 130);
  }

  function startGame(idx) {
    audio.confirm();
    selectedIdx = idx;
    player.heroIdx = idx;
    const hero = currentHero();
    player.x = 240;
    player.y = 356;
    player.z = 0;
    player.vx = 0;
    player.vy = 0;
    player.vz = 0;
    player.facing = 1;
    player.hp = hero.maxHp;
    player.maxHp = hero.maxHp;
    player.sp = 100;
    player.state = 'idle';
    player.stateTime = 0;
    player.combo = 0;
    player.comboTimer = 0;
    player.landSquash = 0;
    cameraX = 0;
    projectiles = [];
    particles = [];
    effects = [];
    floatTexts = [];
    resetJoystick();
    spawnDummies();
    syncHudToHero();

    selectScreen.classList.remove('active');
    gameScreen.classList.add('active');
    mode = 'play';
    showCallout(`${hero.name} — READY!`, hero.accent);
  }

  function returnToRoster() {
    audio.select();
    resetJoystick();
    mode = 'select';
    selectHeroCard(player.heroIdx);
    gameScreen.classList.remove('active');
    selectScreen.classList.add('active');
  }

  function switchHeroInGame(idx) {
    if (idx < 0 || idx >= HEROES.length) return;
    player.heroIdx = idx;
    const hero = currentHero();
    player.maxHp = hero.maxHp;
    player.hp = hero.maxHp;
    player.sp = Math.max(player.sp, 60);
    player.state = 'idle';
    player.stateTime = 0;
    player.swapFlash = 0.28;
    syncHudToHero();
    audio.select();
    spawnBurst(player.x, player.y - 45, hero.accent, 14, 150);
    showCallout(`TAG IN: ${hero.name}`, hero.accent);
  }

  // ===== FLOATING CLICK/TOUCH-ANYWHERE JOYSTICK =====
  function resetJoystick() {
    joystick.active = false;
    joystick.pointerId = null;
    joystick.dx = 0;
    joystick.dy = 0;
    floatingJoystick.classList.add('hidden');
    joyKnob.style.transform = 'translate(0px, 0px)';
  }

  function updateJoystickFromEvent(e) {
    const rect = stageViewport.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    let dx = px - joystick.originX;
    let dy = py - joystick.originY;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_MAX_R) {
      dx = (dx / dist) * JOY_MAX_R;
      dy = (dy / dist) * JOY_MAX_R;
    }
    joystick.dx = dist > 6 ? dx / JOY_MAX_R : 0;
    joystick.dy = dist > 6 ? dy / JOY_MAX_R : 0;
    joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  }

  stageViewport.addEventListener('pointerdown', (e) => {
    if (mode !== 'play') return;
    // Ignore clicks on the diamond buttons
    if (e.target.closest('.diamond-pad')) return;
    if (joystick.active) return;

    const rect = stageViewport.getBoundingClientRect();
    joystick.active = true;
    joystick.pointerId = e.pointerId;
    joystick.originX = e.clientX - rect.left;
    joystick.originY = e.clientY - rect.top;
    joystick.dx = 0;
    joystick.dy = 0;

    floatingJoystick.style.left = `${joystick.originX}px`;
    floatingJoystick.style.top = `${joystick.originY}px`;
    joyKnob.style.transform = 'translate(0px, 0px)';
    floatingJoystick.classList.remove('hidden');

    if (stageViewport.setPointerCapture) {
      try { stageViewport.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  stageViewport.addEventListener('pointermove', (e) => {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    updateJoystickFromEvent(e);
  });

  const endJoystick = (e) => {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    resetJoystick();
  };
  stageViewport.addEventListener('pointerup', endJoystick);
  stageViewport.addEventListener('pointercancel', endJoystick);

  // ===== ACTIONS & JUMP =====
  function triggerAction(action) {
    if (mode !== 'play') return;
    const hero = currentHero();

    if (action === 'jump') {
      triggerJump();
      return;
    }

    if (action === 'hurt') {
      player.state = 'hurt';
      player.stateTime = 0;
      player.stateDuration = 0.48;
      player.vx = -player.facing * 165;
      player.hp = Math.max(15, player.hp - 12);
      audio.hurt();
      shake(0.16, 5);
      spawnBurst(player.x, player.y - 52, '#ff5d73', 10, 140);
      addFloatText(player.x, player.y - 102, 'HURT!', '#ff5d73');
      showCallout(`${hero.name}: HURT`, '#ff5d73');
      updateHudBars();
      return;
    }

    if (action === 'ko') {
      player.state = 'ko';
      player.stateTime = 0;
      player.stateDuration = 1.6;
      player.vx = -player.facing * 210;
      player.vz = 250;
      player.hp = 0;
      audio.ko();
      shake(0.28, 8);
      spawnBurst(player.x, player.y - 38, '#ff5d73', 16, 170);
      addFloatText(player.x, player.y - 98, 'K.O.!', '#ff5d73');
      showCallout(`${hero.name}: KO (AUTO-REVIVES)`, '#ff5d73');
      updateHudBars();
      return;
    }

    if (player.state === 'hurt' || player.state === 'ko') return;
    if (
      (player.state === 'attack1' || player.state === 'attack2' || player.state === 'special') &&
      player.stateTime < player.stateDuration * 0.72
    ) {
      return;
    }

    if (action === 'special') {
      if (player.sp < 25) {
        addFloatText(player.x, player.y - 108, 'CHARGING...', '#94a3b8');
        return;
      }
      player.sp = Math.max(0, player.sp - 25);
    }

    const move = hero.moves[action];
    if (!move) return;

    flashDiamondBtn(action);
    player.state = action;
    player.stateTime = 0;
    player.stateDuration = move.duration;
    player.moveHitSet = new Set();
    player.projectileFired = false;
    player.barrageFired = false;

    if (move.lunge) {
      player.vx = player.facing * move.lunge;
    }
    audio.attack(move.sfx);
    spawnMoveVfx(hero, move, action);
    showCallout(`${hero.name}: ${move.name.toUpperCase()}!`, hero.accent);
    updateHudBars();
  }

  function triggerJump() {
    if (mode !== 'play') return;
    if (player.z > 0.5 || player.state === 'hurt' || player.state === 'ko') return;
    flashDiamondBtn('jump');
    player.vz = currentHero().jumpPower;
    player.landSquash = 0;
    audio.jump();
    spawnDust(player.x, player.y, 8);
    effects.push({ kind: 'ring', x: player.x, y: player.y, r: 8, maxR: 34, color: 'rgba(226, 232, 240, 0.7)', life: 0.22, maxLife: 0.22 });
  }

  // ===== VFX & PARTICLES =====
  function shake(duration, mag) {
    shakeTime = Math.max(shakeTime, duration);
    shakeMag = Math.max(shakeMag, mag);
  }

  function spawnDust(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 75,
        vy: -16 - Math.random() * 32,
        size: 3 + Math.random() * 3.5,
        color: 'rgba(204, 218, 240, 0.6)',
        life: 0.24 + Math.random() * 0.2,
        maxLife: 0.44,
      });
    }
  }

  function spawnBurst(x, y, color, count = 10, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 4,
        color,
        life: 0.22 + Math.random() * 0.22,
        maxLife: 0.44,
      });
    }
  }

  function addFloatText(x, y, text, color = '#ffe18d') {
    floatTexts.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function spawnMoveVfx(hero, move) {
    const f = player.facing;
    const baseY = player.y - player.z - 54;

    switch (move.vfx) {
      case 'solar_orb':
        effects.push({ kind: 'ring', x: player.x + f * 64, y: baseY, r: 8, maxR: 46, color: '#fde047', life: 0.24, maxLife: 0.24 });
        spawnBurst(player.x + f * 60, baseY, '#fbbf24', 10, 160);
        break;
      case 'solar_flare':
        effects.push({ kind: 'starburst', x: player.x + f * 78, y: baseY, r: 14, maxR: 68, color: '#fef08a', life: 0.34, maxLife: 0.34 });
        spawnBurst(player.x + f * 62, baseY, '#facc15', 16, 220);
        shake(0.14, 5);
        break;
      case 'black_hole':
        effects.push({ kind: 'blackhole', x: player.x + f * 80, y: baseY - 10, r: 12, maxR: 60, color: '#a855f7', life: 0.68, maxLife: 0.68 });
        shake(0.28, 7);
        break;
      case 'time_duplicate':
        effects.push({ kind: 'slash_arc', x: player.x + f * 48, y: baseY, facing: f, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
        effects.push({ kind: 'slash_arc', x: player.x - f * 24, y: baseY + 6, facing: f, color: '#a855f7', life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x + f * 44, baseY, '#818cf8', 10, 150);
        break;
      case 'arcane_muzzle':
        effects.push({ kind: 'ring', x: player.x + f * 52, y: baseY - 4, r: 6, maxR: 38, color: '#c4b5fd', life: 0.22, maxLife: 0.22 });
        break;
      case 'time_barrage':
        effects.push({ kind: 'ring', x: player.x, y: baseY, r: 18, maxR: 112, color: '#60a5fa', life: 0.45, maxLife: 0.45 });
        spawnBurst(player.x, baseY, '#c084fc', 20, 240);
        shake(0.2, 6);
        break;
      case 'bolo_arc':
        effects.push({ kind: 'ring', x: player.x + f * 46, y: baseY, r: 8, maxR: 34, color: '#fbbf24', life: 0.22, maxLife: 0.22 });
        break;
      case 'bolo_sweep':
        effects.push({ kind: 'sweep', x: player.x + f * 42, y: player.y - 10, facing: f, color: '#fbbf24', life: 0.34, maxLife: 0.34 });
        spawnDust(player.x + f * 52, player.y, 8);
        break;
      case 'bolo_whirlwind':
        effects.push({ kind: 'whirlwind', x: player.x, y: baseY + 8, r: 108, color: '#fde047', life: 0.62, maxLife: 0.62 });
        shake(0.22, 6);
        break;
      case 'spoon_impact':
        effects.push({ kind: 'ring', x: player.x + f * 60, y: player.y - 10, r: 10, maxR: 50, color: '#fef08a', life: 0.26, maxLife: 0.26 });
        spawnDust(player.x + f * 60, player.y, 9);
        break;
      case 'vine_eruption':
        for (let i = 0; i < 4; i++) {
          effects.push({
            kind: 'vine',
            x: player.x + f * (48 + i * 36),
            y: player.y + (i % 2 === 0 ? -6 : 6),
            h: 54 + (i % 2) * 18,
            color: '#4ade80',
            life: 0.46,
            maxLife: 0.46,
            delay: i * 0.05,
          });
        }
        shake(0.2, 6);
        break;
      case 'shell_cyclone':
        effects.push({ kind: 'cyclone', followPlayer: true, color: '#4ade80', life: 0.66, maxLife: 0.66 });
        shake(0.24, 6);
        break;
      case 'saber_flash':
        effects.push({ kind: 'thrust', x: player.x + f * 40, y: baseY + 4, facing: f, len: 82, color: '#e2e8f0', life: 0.18, maxLife: 0.18 });
        break;
      case 'muzzle_smoke':
        effects.push({ kind: 'ring', x: player.x + f * 56, y: baseY + 2, r: 5, maxR: 26, color: '#fde047', life: 0.16, maxLife: 0.16 });
        spawnDust(player.x + f * 60, baseY, 5);
        break;
      case 'golden_aura':
        effects.push({ kind: 'ring', x: player.x, y: baseY + 10, r: 14, maxR: 86, color: '#facc15', life: 0.45, maxLife: 0.45 });
        spawnBurst(player.x, baseY, '#fde047', 18, 210);
        shake(0.22, 6);
        break;
    }
  }

  function fireProjectile(hero, move) {
    const p = move.projectile;
    const f = player.facing;
    projectiles.push({
      kind: p.kind,
      x: player.x + f * 52,
      y: player.y,
      z: player.z + 48,
      vx: f * p.speed,
      vy: 0,
      traveled: 0,
      range: p.range,
      damage: p.damage,
      radius: p.radius,
      color: p.color,
      facing: f,
      hitSet: new Set(),
      spin: 0,
    });
  }

  function fireBarrage(hero, move) {
    const f = player.facing;
    if (move.barrage === 'chrono_spears') {
      const angles = [-0.36, -0.14, 0, 0.14, 0.36, Math.PI - 0.18, Math.PI + 0.18];
      angles.forEach((ang) => {
        const dir = f === 1 ? ang : Math.PI - ang;
        projectiles.push({
          kind: 'chrono_spear',
          x: player.x + Math.cos(dir) * 28,
          y: player.y + Math.sin(dir) * 14,
          z: player.z + 48,
          vx: Math.cos(dir) * 680,
          vy: Math.sin(dir) * 170,
          traveled: 0,
          range: 440,
          damage: 14,
          radius: 20,
          color: '#93c5fd',
          facing: Math.cos(dir) >= 0 ? 1 : -1,
          hitSet: new Set(),
          spin: 0,
        });
      });
    } else if (move.barrage === 'golden_bullets') {
      const angles = [-0.26, -0.13, 0, 0.13, 0.26];
      angles.forEach((ang, i) => {
        projectiles.push({
          kind: 'bullet',
          x: player.x + f * (44 + i * 7),
          y: player.y + ang * 20,
          z: player.z + 44,
          vx: f * Math.cos(ang) * 900,
          vy: Math.sin(ang) * 240,
          traveled: 0,
          range: 520,
          damage: 14,
          radius: 17,
          color: '#fde047',
          facing: f,
          hitSet: new Set(),
          spin: 0,
        });
      });
    }
  }

  // ===== COMBAT & HIT DETECTION =====
  function getActiveHitbox() {
    if (player.state !== 'attack1' && player.state !== 'attack2' && player.state !== 'special') {
      return null;
    }
    const move = currentHero().moves[player.state];
    if (!move) return null;
    if (player.stateTime < move.activeStart || player.stateTime > move.activeEnd) {
      return null;
    }
    const f = player.facing;
    if (move.radial) {
      return {
        x0: player.x - move.reachX * 0.85,
        x1: player.x + move.reachX * 0.85,
        y0: player.y - move.depthZ,
        y1: player.y + move.depthZ,
        move,
      };
    }
    const cx = player.x + f * move.offsetX;
    const x0 = f === 1 ? cx - 22 : cx - move.reachX;
    const x1 = f === 1 ? cx + move.reachX : cx + 22;
    return {
      x0,
      x1,
      y0: player.y - move.depthZ,
      y1: player.y + move.depthZ,
      move,
    };
  }

  function applyHitToDummy(dummy, damage, knockback, dir, opts = {}) {
    if (dummy.respawnTimer > 0) return;
    dummy.hp = Math.max(0, dummy.hp - damage);
    dummy.hurtTimer = 0.26;
    dummy.wobble = dir * (opts.heavy ? 1.0 : 0.65);

    if (opts.pull) {
      const pullTargetX = player.x + player.facing * 78;
      dummy.vx = (pullTargetX - dummy.x) * 3.8;
    } else {
      dummy.vx = dir * knockback;
    }

    if (opts.trip || opts.heavy) {
      dummy.vz = opts.trip ? 250 : 180;
      if (opts.trip) dummy.downTimer = 0.72;
    }

    player.combo++;
    player.comboTimer = 2.4;
    player.sp = Math.min(100, player.sp + 7);
    hitstop = opts.heavy ? 0.052 : 0.03;
    shake(opts.heavy ? 0.16 : 0.08, opts.heavy ? 5.5 : 2.8);
    audio.hit(!!opts.heavy);

    const hitY = dummy.y - dummy.z - 48;
    spawnBurst(dummy.x, hitY, opts.color || '#ffe18d', opts.heavy ? 14 : 8, opts.heavy ? 200 : 135);
    addFloatText(dummy.x + (Math.random() - 0.5) * 16, hitY - 22, `-${damage}`, opts.heavy ? '#fde047' : '#ffffff');

    if (dummy.hp <= 0) {
      dummy.downTimer = 1.1;
      dummy.respawnTimer = 2.0;
      addFloatText(dummy.x, hitY - 44, 'KO!', '#4ade80');
    }
    updateHudBars();
  }

  // ===== UPDATE LOOP =====
  function update(dt) {
    worldTime += dt;

    if (calloutTimer > 0) {
      calloutTimer -= dt;
      if (calloutTimer <= 0) moveCallout.classList.remove('show');
    }

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (player.landSquash > 0) player.landSquash = Math.max(0, player.landSquash - dt);

    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    const hero = currentHero();
    if (player.sp < 100) player.sp = Math.min(100, player.sp + dt * 16);
    if (player.swapFlash > 0) player.swapFlash = Math.max(0, player.swapFlash - dt);

    if (player.comboTimer > 0) {
      player.comboTimer -= dt;
      if (player.comboTimer <= 0) {
        player.combo = 0;
        updateHudBars();
      }
    }

    const isLocked =
      player.state === 'attack1' ||
      player.state === 'attack2' ||
      player.state === 'special' ||
      player.state === 'hurt' ||
      player.state === 'ko';

    if (isLocked) {
      player.stateTime += dt;
      player.vx *= Math.pow(0.03, dt);
      player.vy *= Math.pow(0.02, dt);

      if (player.state === 'attack1' || player.state === 'attack2' || player.state === 'special') {
        const move = hero.moves[player.state];
        if (move.projectile && !player.projectileFired && player.stateTime >= move.activeStart) {
          player.projectileFired = true;
          fireProjectile(hero, move);
        }
        if (move.barrage && !player.barrageFired && player.stateTime >= move.activeStart) {
          player.barrageFired = true;
          fireBarrage(hero, move);
        }
        const hb = getActiveHitbox();
        if (hb) {
          for (const d of dummies) {
            if (d.respawnTimer > 0 || player.moveHitSet.has(d.id)) continue;
            if (d.x + 26 >= hb.x0 && d.x - 26 <= hb.x1 && d.y >= hb.y0 && d.y <= hb.y1) {
              player.moveHitSet.add(d.id);
              const dir = hb.move.radial ? (d.x >= player.x ? 1 : -1) : player.facing;
              applyHitToDummy(d, hb.move.damage, hb.move.knockback, dir, {
                heavy: hb.move.heavy,
                trip: hb.move.trip,
                pull: hb.move.pull,
                color: hero.accent,
              });
            }
          }
        }
      }

      if (player.stateTime >= player.stateDuration) {
        if (player.state === 'ko') {
          player.hp = player.maxHp;
          addFloatText(player.x, player.y - 98, 'REVIVED!', '#4ade80');
          updateHudBars();
        }
        player.state = 'idle';
        player.stateTime = 0;
      }
    } else {
      // Combine keyboard + floating click/touch joystick input
      let mx = 0;
      let my = 0;
      if (keys.ArrowLeft || keys.KeyA) mx -= 1;
      if (keys.ArrowRight || keys.KeyD) mx += 1;
      if (keys.ArrowUp || keys.KeyW) my -= 1;
      if (keys.ArrowDown || keys.KeyS) my += 1;

      if (mx === 0 && my === 0 && joystick.active) {
        mx = joystick.dx;
        my = joystick.dy;
      } else if (mx !== 0 && my !== 0) {
        const inv = 1 / Math.SQRT2;
        mx *= inv;
        my *= inv;
      }

      player.vx = mx * hero.speedX;
      player.vy = my * hero.speedY;

      if (Math.abs(mx) > 0.08) player.facing = mx > 0 ? 1 : -1;

      if (Math.hypot(mx, my) > 0.08) {
        player.state = 'walk';
        player.walkCycle += dt * (hero.moveLabel === 'RUN' ? 14 : 11.5) * Math.max(0.55, Math.hypot(mx, my));
        player.dustTimer -= dt;
        if (player.z <= 1 && player.dustTimer <= 0) {
          spawnDust(player.x - player.facing * 12, player.y, 2);
          player.dustTimer = 0.22;
        }
      } else {
        player.state = 'idle';
        player.walkCycle = 0;
      }
    }

    // Integrate player position
    player.x = Math.max(60, Math.min(STAGE_WIDTH - 60, player.x + player.vx * dt));
    player.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, player.y + player.vy * dt));

    if (player.z > 0 || player.vz !== 0) {
      player.z += player.vz * dt;
      player.vz -= GRAVITY * dt;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        player.landSquash = 0.16;
        spawnDust(player.x, player.y, 6);
        effects.push({ kind: 'ring', x: player.x, y: player.y, r: 8, maxR: 32, color: 'rgba(203, 213, 225, 0.55)', life: 0.18, maxLife: 0.18 });
      }
    }

    // Smooth zoomed-in camera tracking
    const targetCam = Math.max(0, Math.min(STAGE_WIDTH - VIEW_W, player.x - VIEW_W * 0.42));
    cameraX += (targetCam - cameraX) * Math.min(1, dt * 8.5);

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      const stepX = p.vx * dt;
      const stepY = p.vy * dt;
      p.x += stepX;
      p.y += stepY;
      p.traveled += Math.hypot(stepX, stepY);
      p.spin += dt * 22;

      let consumed = false;
      for (const d of dummies) {
        if (d.respawnTimer > 0 || p.hitSet.has(d.id)) continue;
        if (Math.abs(d.x - p.x) < p.radius + 24 && Math.abs(d.y - p.y) < 38) {
          p.hitSet.add(d.id);
          applyHitToDummy(d, p.damage, 190, p.facing, { color: p.color });
          if (p.kind === 'bullet' || p.kind === 'bolo') {
            consumed = true;
            break;
          }
        }
      }

      if (consumed || p.traveled >= p.range || p.x < 0 || p.x > STAGE_WIDTH) {
        projectiles.splice(i, 1);
      }
    }

    // Update training dummies
    for (const d of dummies) {
      if (d.respawnTimer > 0) {
        d.respawnTimer -= dt;
        if (d.respawnTimer <= 0) {
          d.hp = d.maxHp;
          d.downTimer = 0;
          d.hurtTimer = 0;
          d.vx = 0;
          spawnBurst(d.x, d.y - 42, '#57d8ff', 10, 110);
        }
      }

      if (d.hurtTimer > 0) d.hurtTimer = Math.max(0, d.hurtTimer - dt);
      if (d.downTimer > 0) d.downTimer = Math.max(0, d.downTimer - dt);
      d.wobble *= Math.pow(0.015, dt);

      if (d.kind === 'bot' && d.respawnTimer <= 0 && d.hurtTimer <= 0 && d.downTimer <= 0) {
        const patrolTarget = d.patrolOrigin + Math.sin(worldTime * 1.1 + d.id) * 80;
        d.x += (patrolTarget - d.x) * Math.min(1, dt * 1.8);
      }

      d.x = Math.max(90, Math.min(STAGE_WIDTH - 90, d.x + d.vx * dt));
      d.vx *= Math.pow(0.008, dt);

      if (d.z > 0 || d.vz !== 0) {
        d.z += d.vz * dt;
        d.vz -= GRAVITY * dt;
        if (d.z <= 0) {
          d.z = 0;
          d.vz = 0;
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Update effects
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      if (ef.delay && ef.delay > 0) {
        ef.delay -= dt;
        continue;
      }
      ef.life -= dt;
      if (ef.life <= 0) effects.splice(i, 1);
    }

    // Update floating text
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 44 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    updateHudBars();
  }

  // ===== RENDERING =====
  function drawStageBackground() {
    const W = VIEW_W;
    const H = VIEW_H;

    const sky = ctx.createLinearGradient(0, 0, 0, LANE_MIN_Y);
    sky.addColorStop(0, '#090e1f');
    sky.addColorStop(0.55, '#152242');
    sky.addColorStop(1, '#24355a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, LANE_MIN_Y);

    for (const s of stars) {
      const sx = ((s.x - cameraX * 0.12) % W + W) % W;
      const alpha = 0.45 + 0.45 * Math.sin(worldTime * 2.2 + s.phase);
      ctx.fillStyle = `rgba(220, 236, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.floor(sx), s.y, s.size, s.size);
    }

    // Ringed planet
    const planetX = 680 - cameraX * 0.14;
    const planetY = 74;
    ctx.save();
    const pGrad = ctx.createRadialGradient(planetX - 12, planetY - 10, 6, planetX, planetY, 36);
    pGrad.addColorStop(0, '#93c5fd');
    pGrad.addColorStop(0.6, '#4f46e5');
    pGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(planetX, planetY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 198, 86, 0.45)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(planetX, planetY + 2, 58, 12, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Distant skyline
    ctx.save();
    for (const b of skyline) {
      const sx = b.x - cameraX * 0.3;
      if (sx + b.w < -40 || sx > W + 40) continue;
      const by = 212 - b.h;
      ctx.fillStyle = '#111b33';
      ctx.fillRect(sx, by, b.w, b.h + 36);
      if (b.spire) {
        ctx.fillRect(sx + b.w / 2 - 2, by - 20, 4, 20);
        ctx.fillStyle = 'rgba(87, 216, 255, 0.7)';
        ctx.fillRect(sx + b.w / 2 - 2, by - 22, 4, 4);
      }
      ctx.fillStyle = b.lit ? 'rgba(246, 198, 86, 0.22)' : 'rgba(87, 216, 255, 0.18)';
      for (let wy = by + 10; wy < 196; wy += 16) {
        for (let wx = sx + 8; wx < sx + b.w - 12; wx += 14) {
          ctx.fillRect(wx, wy, 5, 7);
        }
      }
    }
    ctx.restore();

    // Midground promenade wall & street (world-space)
    ctx.save();
    ctx.translate(-cameraX, 0);

    const wallGrad = ctx.createLinearGradient(0, 180, 0, LANE_MIN_Y);
    wallGrad.addColorStop(0, '#1e2c49');
    wallGrad.addColorStop(1, '#141e35');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 182, STAGE_WIDTH, LANE_MIN_Y - 182);

    ctx.fillStyle = '#334870';
    ctx.fillRect(0, 176, STAGE_WIDTH, 7);
    ctx.fillStyle = '#57d8ff';
    ctx.fillRect(0, 183, STAGE_WIDTH, 2);

    for (let sx = 110; sx < STAGE_WIDTH; sx += 340) {
      const secNum = Math.floor(sx / 340) + 1;
      ctx.fillStyle = '#243456';
      ctx.fillRect(sx - 18, 170, 36, LANE_MIN_Y - 170);
      ctx.fillStyle = '#3b5280';
      ctx.fillRect(sx - 14, 174, 7, LANE_MIN_Y - 176);

      ctx.fillStyle = '#0e1629';
      ctx.fillRect(sx + 54, 198, 158, 40);
      ctx.strokeStyle = 'rgba(246, 198, 86, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(sx + 54, 198, 158, 40);
      ctx.fillStyle = '#ffe18d';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(secNum === 1 ? 'THE FATED FIVE' : `TRAINING ZONE 0${secNum}`, sx + 133, 217);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.fillText(`${sx}m · PROMENADE`, sx + 133, 231);

      ctx.fillStyle = '#475f8c';
      ctx.fillRect(sx - 3.5, 124, 7, 50);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sx, 122, 7, 0, Math.PI * 2);
      ctx.fill();
      const lg = ctx.createRadialGradient(sx, 122, 3, sx, 122, 72);
      lg.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(sx, 122, 72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Curb
    ctx.fillStyle = '#3c4e72';
    ctx.fillRect(0, LANE_MIN_Y - 10, STAGE_WIDTH, 12);
    ctx.fillStyle = '#f6c656';
    for (let cx = 18; cx < STAGE_WIDTH; cx += 84) {
      ctx.fillRect(cx, LANE_MIN_Y - 7, 38, 3.5);
    }

    // Street surface
    const floorGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, H);
    floorGrad.addColorStop(0, '#27344f');
    floorGrad.addColorStop(0.55, '#1f2a41');
    floorGrad.addColorStop(1, '#161f32');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, H - LANE_MIN_Y);

    ctx.strokeStyle = 'rgba(130, 165, 225, 0.11)';
    ctx.lineWidth = 1.4;
    for (let ly = LANE_MIN_Y + 34; ly < H; ly += 36) {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(STAGE_WIDTH, ly);
      ctx.stroke();
    }
    for (let gx = 0; gx <= STAGE_WIDTH; gx += 110) {
      ctx.beginPath();
      ctx.moveTo(gx, LANE_MIN_Y);
      ctx.lineTo(gx - 34, H);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(246, 198, 86, 0.18)';
    for (let dx = 36; dx < STAGE_WIDTH; dx += 100) {
      ctx.fillRect(dx, 352, 48, 3.5);
    }

    ctx.fillStyle = 'rgba(255, 93, 115, 0.35)';
    ctx.fillRect(32, LANE_MIN_Y, 5, LANE_MAX_Y - LANE_MIN_Y + 20);
    ctx.fillRect(STAGE_WIDTH - 37, LANE_MIN_Y, 5, LANE_MAX_Y - LANE_MIN_Y + 20);

    ctx.restore();
  }

  function drawDummy(d) {
    const x = d.x;
    const y = d.y;
    const z = d.z;
    const flash = d.hurtTimer > 0.12;
    const knocked = d.downTimer > 0;
    const fading = d.respawnTimer > 0;

    ctx.save();
    const shScale = Math.max(0.45, 1 - z / 320);
    ctx.fillStyle = 'rgba(5, 8, 18, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 28 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fading) ctx.globalAlpha = 0.28;

    ctx.translate(x, y - z);
    if (knocked) {
      ctx.rotate((Math.PI / 2) * (d.wobble >= 0 ? 1 : -1));
      ctx.translate(0, -14);
    } else {
      ctx.rotate(d.wobble * 0.25);
    }

    if (d.kind === 'bot') {
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = flash ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.fillRect(-20, -74, 40, 48);
      ctx.strokeRect(-20, -74, 40, 48);
      ctx.fillStyle = flash ? '#fde047' : '#38bdf8';
      ctx.fillRect(-13, -61, 26, 9);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-12, -26, 24, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-9, -8, 18, 4);
    } else if (d.kind === 'heavy') {
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-24, -92, 48, 86, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#fde047' : '#f59e0b';
      ctx.fillRect(-22, -64, 44, 9);
      ctx.fillRect(-22, -42, 44, 9);
    } else {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-16, -9, 32, 9);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-5.5, -80, 11, 72);
      ctx.fillRect(-26, -58, 52, 8);
      ctx.fillStyle = flash ? '#ffffff' : '#b45309';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-16, -68, 32, 39, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = flash ? '#ef4444' : '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, -48, 8.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -48, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : '#d97706';
      ctx.beginPath();
      ctx.arc(0, -80, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.stroke();
    }

    ctx.restore();

    if (!fading) {
      const barY = y - z - (d.kind === 'heavy' ? 108 : 104);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(x - 26, barY, 52, 6.5);
      const pct = Math.max(0, d.hp / d.maxHp);
      ctx.fillStyle = pct > 0.45 ? '#4ade80' : '#f87171';
      ctx.fillRect(x - 25, barY + 1, 50 * pct, 4.5);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x, barY - 4);
    }

    if (showHitboxes && !fading) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 26, y - 90, 52, 92);
    }
  }

  function drawPlayer() {
    const hero = currentHero();
    const x = player.x;
    const y = player.y;
    const z = player.z;
    const rigScale = HERO_RIG_SCALE[hero.id] || 1.12;

    // Ground shadow
    const shScale = Math.max(0.38, 1 - z / 280);
    ctx.fillStyle = 'rgba(5, 8, 18, 0.56)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, (hero.id === 'spree' ? 42 : 30) * shScale, 10 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Landing squash-and-stretch rebound!
    let sx = 1;
    let sy = 1;
    if (player.landSquash > 0) {
      const k = Math.sin((player.landSquash / 0.16) * Math.PI);
      sx = 1 + k * 0.16;
      sy = 1 - k * 0.14;
    }

    const p = player.stateDuration > 0 ? Math.min(1, player.stateTime / player.stateDuration) : 0;

    ctx.save();
    ctx.translate(x, y - z);
    ctx.scale(player.facing * rigScale * sx, rigScale * sy);

    if (player.swapFlash > 0) {
      ctx.shadowColor = hero.accent;
      ctx.shadowBlur = 18;
    }

    renderer.drawHero(ctx, hero.id, {
      state: player.state,
      p,
      walk: player.walkCycle,
      t: worldTime,
      air: player.z > 2,
      vz: player.vz,
    });
    ctx.restore();

    if (showHitboxes) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(x - 24, y - z - 98, 48, 100);

      const hb = getActiveHitbox();
      if (hb) {
        ctx.fillStyle = 'rgba(255, 93, 115, 0.22)';
        ctx.strokeStyle = '#ff5d73';
        ctx.lineWidth = 1.8;
        ctx.fillRect(hb.x0, hb.y0 - 92, hb.x1 - hb.x0, hb.y1 - hb.y0 + 92);
        ctx.strokeRect(hb.x0, hb.y0 - 92, hb.x1 - hb.x0, hb.y1 - hb.y0 + 92);
      }
    }
  }

  function drawProjectiles() {
    for (const p of projectiles) {
      const py = p.y - p.z;
      ctx.save();
      if (p.kind === 'arcane_beam') {
        const g = ctx.createLinearGradient(p.x - p.facing * 60, py, p.x + p.facing * 24, py);
        g.addColorStop(0, 'rgba(139, 92, 246, 0)');
        g.addColorStop(0.65, '#a855f7');
        g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(p.facing === 1 ? p.x - 60 : p.x - 24, py - 9, 84, 18, 9);
        ctx.fill();
      } else if (p.kind === 'chrono_spear') {
        ctx.translate(p.x, py);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#e0f2fe';
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(-16, -6.5);
        ctx.lineTo(-9, 0);
        ctx.lineTo(-16, 6.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'bolo') {
        ctx.translate(p.x, py);
        ctx.rotate(p.spin);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(15, 0);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(-15, 0, 5, 0, Math.PI * 2);
        ctx.arc(15, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(p.x, py, 11, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawEffects() {
    for (const ef of effects) {
      if (ef.delay && ef.delay > 0) continue;
      const t = 1 - ef.life / ef.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();

      if (ef.kind === 'ring') {
        const r = ef.r + (ef.maxR - ef.r) * t;
        ctx.strokeStyle = ef.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 3.5 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ef.kind === 'starburst') {
        const r = ef.r + (ef.maxR - ef.r) * t;
        ctx.translate(ef.x, ef.y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 2.8;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + t * 1.2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (r * 0.25), Math.sin(a) * (r * 0.25));
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.stroke();
        }
      } else if (ef.kind === 'blackhole') {
        const pulse = Math.sin(t * Math.PI);
        const r = 16 + ef.maxR * pulse;
        const g = ctx.createRadialGradient(ef.x, ef.y, r * 0.22, ef.x, ef.y, r);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
        g.addColorStop(0.45, 'rgba(147, 51, 234, 0.85)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(233, 213, 255, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r * 0.62, worldTime * 9, worldTime * 9 + Math.PI * 1.3);
        ctx.stroke();
      } else if (ef.kind === 'slash_arc') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5.5 * (1 - t * 0.6);
        ctx.beginPath();
        const start = ef.facing === 1 ? -0.9 : Math.PI - 0.9;
        ctx.arc(ef.x, ef.y, 40, start, start + 1.8);
        ctx.stroke();
      } else if (ef.kind === 'sweep') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(ef.x + ef.facing * 22, ef.y, 70, 16, 0, 0, Math.PI * 1.4);
        ctx.stroke();
      } else if (ef.kind === 'whirlwind') {
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3.5;
        for (let k = 0; k < 2; k++) {
          ctx.beginPath();
          ctx.ellipse(ef.x, ef.y, ef.r, 26, 0, worldTime * 15 + k * Math.PI, worldTime * 15 + k * Math.PI + 2.2);
          ctx.stroke();
        }
      } else if (ef.kind === 'vine') {
        const grow = Math.min(1, t * 3.5);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y);
        ctx.quadraticCurveTo(ef.x + 12, ef.y - ef.h * 0.5 * grow, ef.x - 4, ef.y - ef.h * grow);
        ctx.stroke();
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(ef.x + 5, ef.y);
        ctx.quadraticCurveTo(ef.x - 12, ef.y - ef.h * 0.45 * grow, ef.x + 9, ef.y - ef.h * 0.8 * grow);
        ctx.stroke();
      } else if (ef.kind === 'cyclone') {
        const cx = player.x;
        const cy = player.y - player.z - 46;
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3.5;
        for (let r = 0; r < 3; r++) {
          const rad = 38 + r * 20;
          ctx.beginPath();
          ctx.ellipse(cx, cy + (r - 1) * 16, rad, 13, 0, worldTime * 18 + r, worldTime * 18 + r + 3.8);
          ctx.stroke();
        }
      } else if (ef.kind === 'thrust') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 4.5 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y);
        ctx.lineTo(ef.x + ef.facing * ef.len, ef.y);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawParticlesAndTexts() {
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    for (const ft of floatTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(5, 8, 18, 0.9)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeMag * 2;
      const sy = (Math.random() - 0.5) * shakeMag * 2;
      ctx.translate(sx, sy);
    }

    drawStageBackground();

    ctx.save();
    ctx.translate(-cameraX, 0);

    const drawables = [
      { y: player.y, draw: drawPlayer },
      ...dummies.map((d) => ({ y: d.y, draw: () => drawDummy(d) })),
    ];
    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) {
      item.draw();
    }

    drawEffects();
    drawProjectiles();
    drawParticlesAndTexts();
    ctx.restore();

    // Minimap progress strip
    const mapW = 156;
    const mapH = 7;
    const mx = VIEW_W - mapW - 14;
    const my = 12;
    ctx.fillStyle = 'rgba(11, 16, 32, 0.72)';
    ctx.beginPath();
    ctx.roundRect(mx - 5, my - 5, mapW + 10, mapH + 10, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(mx, my, mapW, mapH);
    for (const d of dummies) {
      if (d.respawnTimer > 0) continue;
      ctx.fillStyle = '#f87171';
      ctx.fillRect(mx + (d.x / STAGE_WIDTH) * mapW - 2, my + 1, 4, mapH - 2);
    }
    ctx.fillStyle = currentHero().accent;
    ctx.fillRect(mx + (player.x / STAGE_WIDTH) * mapW - 3, my - 1, 6, mapH + 2);

    ctx.restore();
  }

  // ===== MAIN LOOP =====
  let lastTs = 0;
  function frame(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (mode === 'select') {
      worldTime += dt;
      renderSelectPreviews();
    } else if (mode === 'play') {
      update(dt);
      render();
    }
    requestAnimationFrame(frame);
  }

  // ===== INPUT HANDLERS =====
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (mode === 'select') {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        selectHeroCard(selectedIdx + 1);
        audio.select();
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        selectHeroCard(selectedIdx - 1);
        audio.select();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        startGame(selectedIdx);
      } else if (e.code >= 'Digit1' && e.code <= 'Digit5') {
        selectHeroCard(Number(e.code.slice(-1)) - 1);
        audio.select();
      }
      return;
    }

    keys[e.code] = true;
    if (e.repeat) return;

    if (e.code === 'Space') triggerJump();
    else if (e.code === 'KeyJ' || e.code === 'KeyZ') triggerAction('attack1');
    else if (e.code === 'KeyK' || e.code === 'KeyX') triggerAction('attack2');
    else if (e.code === 'KeyL' || e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerAction('special');
    else if (e.code === 'KeyH') triggerAction('hurt');
    else if (e.code === 'KeyO') triggerAction('ko');
    else if (e.code === 'KeyB') toggleHitboxes();
    else if (e.code === 'KeyR') resetDummies();
    else if (e.code === 'KeyM') toggleSound();
    else if (e.code === 'Escape') returnToRoster();
    else if (e.code >= 'Digit1' && e.code <= 'Digit5') switchHeroInGame(Number(e.code.slice(-1)) - 1);
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  function toggleHitboxes() {
    showHitboxes = !showHitboxes;
    btnHitboxes.classList.toggle('active', showHitboxes);
  }

  function resetDummies() {
    spawnDummies();
    audio.select();
    showCallout('TRAINING DUMMIES RESET', '#57d8ff');
  }

  function toggleSound() {
    const on = audio.toggle();
    btnSound.textContent = on ? 'SFX' : 'Muted';
    btnSound.classList.toggle('active', on);
  }

  btnStart.addEventListener('click', () => startGame(selectedIdx));
  btnHurt.addEventListener('click', () => triggerAction('hurt'));
  btnKo.addEventListener('click', () => triggerAction('ko'));
  btnHitboxes.addEventListener('click', toggleHitboxes);
  btnResetDummies.addEventListener('click', resetDummies);
  btnSound.addEventListener('click', toggleSound);
  btnRoster.addEventListener('click', returnToRoster);

  // Instant pointerdown trigger on diamond buttons (prevent joystick activation)
  diamondPad.querySelectorAll('.diamond-btn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const act = btn.getAttribute('data-action');
      triggerAction(act);
    });
  });

  // Boot
  initScenery();
  buildRosterUI();
  renderSelectPreviews();
  requestAnimationFrame(frame);
})();
