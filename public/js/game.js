(function () {
  const STAGE_WIDTH = 2400;
  const LANE_MIN_Y = 368;
  const LANE_MAX_Y = 582;
  const GRAVITY = 1580;

  const HEROES = window.FATED_HEROES;
  const audio = window.ArcadeAudio;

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

  const btnHitboxes = document.getElementById('btn-hitboxes');
  const btnResetDummies = document.getElementById('btn-reset-dummies');
  const btnSound = document.getElementById('btn-sound');
  const btnRoster = document.getElementById('btn-roster');

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // Asset Store
  let manifest = null;
  const spriteImages = {};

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

  // Entities
  const player = {
    heroIdx: 0,
    x: 260,
    y: 480,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    facing: 1,
    hp: 130,
    maxHp: 130,
    sp: 100,
    state: 'idle', // idle, walk, attack1, attack2, special, hurt, ko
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
  };

  let dummies = [];
  let projectiles = [];
  let particles = [];
  let effects = [];
  let floatTexts = [];
  let stars = [];
  let skyline = [];

  // Initialize decorative stage elements
  function initScenery() {
    stars = [];
    for (let i = 0; i < 95; i++) {
      stars.push({
        x: (i * 197 + 43) % 1600,
        y: (i * 73 + 19) % 185,
        size: (i % 3 === 0) ? 2 : 1,
        phase: i * 0.7,
      });
    }
    skyline = [];
    let bx = 0;
    let idx = 0;
    while (bx < 1900) {
      const bw = 62 + ((idx * 37) % 85);
      const bh = 68 + ((idx * 53) % 120);
      skyline.push({ x: bx, w: bw, h: bh, lit: idx % 2 === 0, spire: idx % 4 === 0 });
      bx += bw + 14;
      idx++;
    }
  }

  function spawnDummies() {
    dummies = [
      { id: 1, label: 'DUMMY 01', kind: 'dummy', x: 560, y: 475, z: 0, vx: 0, vz: 0, hp: 100, maxHp: 100, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
      { id: 2, label: 'DUMMY 02', kind: 'dummy', x: 760, y: 425, z: 0, vx: 0, vz: 0, hp: 100, maxHp: 100, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
      { id: 3, label: 'TARGET BOT', kind: 'bot', x: 1040, y: 515, z: 0, vx: 0, vz: 0, hp: 120, maxHp: 120, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, patrolOrigin: 1040 },
      { id: 4, label: 'DUMMY 03', kind: 'dummy', x: 1360, y: 465, z: 0, vx: 0, vz: 0, hp: 100, maxHp: 100, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
      { id: 5, label: 'TARGET BOT', kind: 'bot', x: 1690, y: 430, z: 0, vx: 0, vz: 0, hp: 120, maxHp: 120, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, patrolOrigin: 1690 },
      { id: 6, label: 'HEAVY BAG', kind: 'heavy', x: 2040, y: 495, z: 0, vx: 0, vz: 0, hp: 180, maxHp: 180, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0 },
    ];
  }

  function currentHero() {
    return HEROES[player.heroIdx];
  }

  // ===== ASSETS LOADING =====
  async function loadAssets() {
    if (window.FATED_EMBEDDED_MANIFEST) {
      manifest = window.FATED_EMBEDDED_MANIFEST;
    } else {
      const res = await fetch('./sprites/manifest.json');
      manifest = await res.json();
    }
    const promises = [];
    for (const hero of HEROES) {
      spriteImages[hero.id] = {};
      for (const anim of ['idle', 'walk', 'attack1', 'attack2', 'special', 'hurt', 'ko']) {
        const img = new Image();
        const p = new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        const src = manifest[hero.id][anim].src;
        img.src = src.startsWith('data:') ? src : (src.startsWith('/') ? `.${src}` : src);
        spriteImages[hero.id][anim] = img;
        promises.push(p);
      }
    }
    await Promise.all(promises);
  }

  function getSpriteSrc(heroId, anim) {
    const src = manifest?.[heroId]?.[anim]?.src || `./sprites/${heroId}/${anim}.png`;
    return src.startsWith('data:') ? src : (src.startsWith('/') ? `.${src}` : src);
  }

  // ===== CHARACTER SELECT UI =====
  function buildRosterUI() {
    rosterGrid.innerHTML = '';
    hudSwitcher.innerHTML = '';

    HEROES.forEach((hero, idx) => {
      // Character select card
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
          <img class="hero-sprite-img" src="${getSpriteSrc(hero.id, 'idle')}" alt="${hero.name}" />
        </div>
        <div class="hero-card-name">${hero.name}</div>
        <div class="hero-card-role">${hero.role}</div>
        <div class="hero-card-tag">${hero.tagline}</div>
      `;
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
    hudPortrait.src = getSpriteSrc(hero.id, 'idle');
    hudName.textContent = hero.name;
    hudRole.textContent = hero.role;
    hudRole.style.color = hero.accent;
    lblAtk1.textContent = hero.moves.attack1.name;
    lblAtk2.textContent = hero.moves.attack2.name;
    lblSpc.textContent = hero.moves.special.name;

    const pills = hudSwitcher.querySelectorAll('.switch-pill');
    pills.forEach((p, i) => p.classList.toggle('active', i === player.heroIdx));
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
    calloutTimer = 1.05;
  }

  function startGame(idx) {
    audio.confirm();
    selectedIdx = idx;
    player.heroIdx = idx;
    const hero = currentHero();
    player.x = 260;
    player.y = 480;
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
    cameraX = 0;
    projectiles = [];
    particles = [];
    effects = [];
    floatTexts = [];
    spawnDummies();
    syncHudToHero();

    selectScreen.classList.remove('active');
    gameScreen.classList.add('active');
    mode = 'play';
    showCallout(`${hero.name} — READY!`, hero.accent);
  }

  function returnToRoster() {
    audio.select();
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

  // ===== ACTIONS & ATTACKS =====
  function triggerAction(action) {
    if (mode !== 'play') return;
    const hero = currentHero();

    if (action === 'hurt') {
      player.state = 'hurt';
      player.stateTime = 0;
      player.stateDuration = 0.48;
      player.vx = -player.facing * 170;
      player.hp = Math.max(15, player.hp - 12);
      audio.hurt();
      shake(0.16, 6);
      spawnBurst(player.x, player.y - 55, '#ff5d73', 10, 140);
      addFloatText(player.x, player.y - 110, 'HURT!', '#ff5d73');
      showCallout(`${hero.name}: HURT ANIMATION`, '#ff5d73');
      updateHudBars();
      return;
    }

    if (action === 'ko') {
      player.state = 'ko';
      player.stateTime = 0;
      player.stateDuration = 1.6;
      player.vx = -player.facing * 230;
      player.vz = 260;
      player.hp = 0;
      audio.ko();
      shake(0.28, 9);
      spawnBurst(player.x, player.y - 40, '#ff5d73', 16, 170);
      addFloatText(player.x, player.y - 105, 'K.O.!', '#ff5d73');
      showCallout(`${hero.name}: KO ANIMATION (AUTO-REVIVES)`, '#ff5d73');
      updateHudBars();
      return;
    }

    // Don't interrupt active attack until near recovery, or hurt/ko
    if (player.state === 'hurt' || player.state === 'ko') return;
    if (
      (player.state === 'attack1' || player.state === 'attack2' || player.state === 'special') &&
      player.stateTime < player.stateDuration * 0.72
    ) {
      return;
    }

    if (action === 'special') {
      if (player.sp < 25) {
        addFloatText(player.x, player.y - 115, 'CHARGING...', '#94a3b8');
        return;
      }
      player.sp = Math.max(0, player.sp - 25);
    }

    const move = hero.moves[action];
    if (!move) return;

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
    player.vz = currentHero().jumpPower;
    audio.jump();
    spawnDust(player.x, player.y, 7);
  }

  // ===== VFX & PARTICLES =====
  function shake(duration, mag) {
    shakeTime = Math.max(shakeTime, duration);
    shakeMag = Math.max(shakeMag, mag);
  }

  function spawnDust(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 70,
        vy: -18 - Math.random() * 35,
        size: 3 + Math.random() * 4,
        color: 'rgba(198, 212, 234, 0.55)',
        life: 0.25 + Math.random() * 0.2,
        maxLife: 0.45,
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

  function spawnMoveVfx(hero, move, action) {
    const f = player.facing;
    const baseY = player.y - player.z - 58;

    switch (move.vfx) {
      case 'solar_orb':
        effects.push({ kind: 'ring', x: player.x + f * 66, y: baseY, r: 8, maxR: 48, color: '#fde047', life: 0.24, maxLife: 0.24 });
        spawnBurst(player.x + f * 62, baseY, '#fbbf24', 10, 160);
        break;
      case 'solar_flare':
        effects.push({ kind: 'starburst', x: player.x + f * 82, y: baseY, r: 16, maxR: 72, color: '#fef08a', life: 0.34, maxLife: 0.34 });
        spawnBurst(player.x + f * 65, baseY, '#facc15', 16, 220);
        shake(0.14, 5);
        break;
      case 'black_hole':
        effects.push({ kind: 'blackhole', x: player.x + f * 84, y: baseY - 10, r: 12, maxR: 62, color: '#a855f7', life: 0.68, maxLife: 0.68 });
        shake(0.28, 7);
        break;
      case 'time_duplicate':
        effects.push({ kind: 'slash_arc', x: player.x + f * 52, y: baseY, facing: f, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
        effects.push({ kind: 'slash_arc', x: player.x - f * 24, y: baseY + 6, facing: f, color: '#a855f7', life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x + f * 48, baseY, '#818cf8', 10, 150);
        break;
      case 'arcane_muzzle':
        effects.push({ kind: 'ring', x: player.x + f * 58, y: baseY - 4, r: 6, maxR: 42, color: '#c4b5fd', life: 0.22, maxLife: 0.22 });
        break;
      case 'time_barrage':
        effects.push({ kind: 'ring', x: player.x, y: baseY, r: 18, maxR: 120, color: '#60a5fa', life: 0.45, maxLife: 0.45 });
        spawnBurst(player.x, baseY, '#c084fc', 20, 250);
        shake(0.2, 6);
        break;
      case 'bolo_arc':
        effects.push({ kind: 'ring', x: player.x + f * 50, y: baseY, r: 8, maxR: 38, color: '#fbbf24', life: 0.22, maxLife: 0.22 });
        break;
      case 'bolo_sweep':
        effects.push({ kind: 'sweep', x: player.x + f * 45, y: player.y - 12, facing: f, color: '#fbbf24', life: 0.34, maxLife: 0.34 });
        spawnDust(player.x + f * 55, player.y, 8);
        break;
      case 'bolo_whirlwind':
        effects.push({ kind: 'whirlwind', x: player.x, y: baseY + 8, r: 115, color: '#fde047', life: 0.62, maxLife: 0.62 });
        shake(0.22, 6);
        break;
      case 'spoon_impact':
        effects.push({ kind: 'ring', x: player.x + f * 66, y: player.y - 10, r: 10, maxR: 54, color: '#fef08a', life: 0.26, maxLife: 0.26 });
        spawnDust(player.x + f * 66, player.y, 9);
        break;
      case 'vine_eruption':
        for (let i = 0; i < 4; i++) {
          effects.push({
            kind: 'vine',
            x: player.x + f * (52 + i * 38),
            y: player.y + (i % 2 === 0 ? -6 : 6),
            h: 58 + (i % 2) * 20,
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
        effects.push({ kind: 'thrust', x: player.x + f * 42, y: baseY + 4, facing: f, len: 86, color: '#e2e8f0', life: 0.18, maxLife: 0.18 });
        break;
      case 'muzzle_smoke':
        effects.push({ kind: 'ring', x: player.x + f * 62, y: baseY + 2, r: 5, maxR: 28, color: '#fde047', life: 0.16, maxLife: 0.16 });
        spawnDust(player.x + f * 66, baseY, 5);
        break;
      case 'golden_aura':
        effects.push({ kind: 'ring', x: player.x, y: baseY + 10, r: 14, maxR: 92, color: '#facc15', life: 0.45, maxLife: 0.45 });
        spawnBurst(player.x, baseY, '#fde047', 18, 220);
        shake(0.22, 6);
        break;
    }
  }

  function fireProjectile(hero, move) {
    const p = move.projectile;
    const f = player.facing;
    projectiles.push({
      kind: p.kind,
      x: player.x + f * 58,
      y: player.y,
      z: player.z + 52,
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
          x: player.x + Math.cos(dir) * 32,
          y: player.y + Math.sin(dir) * 14,
          z: player.z + 52,
          vx: Math.cos(dir) * 700,
          vy: Math.sin(dir) * 180,
          traveled: 0,
          range: 460,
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
          x: player.x + f * (50 + i * 8),
          y: player.y + ang * 22,
          z: player.z + 48,
          vx: f * Math.cos(ang) * 940,
          vy: Math.sin(ang) * 260,
          traveled: 0,
          range: 540,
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
      const pullTargetX = player.x + player.facing * 84;
      dummy.vx = (pullTargetX - dummy.x) * 3.8;
    } else {
      dummy.vx = dir * knockback;
    }

    if (opts.trip || opts.heavy) {
      dummy.vz = opts.trip ? 260 : 185;
      if (opts.trip) dummy.downTimer = 0.72;
    }

    player.combo++;
    player.comboTimer = 2.4;
    player.sp = Math.min(100, player.sp + 7);
    hitstop = opts.heavy ? 0.055 : 0.032;
    shake(opts.heavy ? 0.16 : 0.08, opts.heavy ? 6 : 3);
    audio.hit(!!opts.heavy);

    const hitY = dummy.y - dummy.z - 54;
    spawnBurst(dummy.x, hitY, opts.color || '#ffe18d', opts.heavy ? 14 : 8, opts.heavy ? 210 : 140);
    addFloatText(dummy.x + (Math.random() - 0.5) * 18, hitY - 22, `-${damage}`, opts.heavy ? '#fde047' : '#ffffff');

    if (dummy.hp <= 0) {
      dummy.downTimer = 1.1;
      dummy.respawnTimer = 2.0;
      addFloatText(dummy.x, hitY - 46, 'KO!', '#4ade80');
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

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
    }

    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    const hero = currentHero();

    // Auto recharge special meter slowly so testing is effortless
    if (player.sp < 100) {
      player.sp = Math.min(100, player.sp + dt * 16);
    }

    if (player.swapFlash > 0) {
      player.swapFlash = Math.max(0, player.swapFlash - dt);
    }

    if (player.comboTimer > 0) {
      player.comboTimer -= dt;
      if (player.comboTimer <= 0) {
        player.combo = 0;
        updateHudBars();
      }
    }

    // State timers & movement
    const isLocked =
      player.state === 'attack1' ||
      player.state === 'attack2' ||
      player.state === 'special' ||
      player.state === 'hurt' ||
      player.state === 'ko';

    if (isLocked) {
      player.stateTime += dt;

      // Friction during attacks / knockback
      player.vx *= Math.pow(0.03, dt);
      player.vy *= Math.pow(0.02, dt);

      // Fire projectile / barrage once at activeStart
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
        // Check melee hits
        const hb = getActiveHitbox();
        if (hb) {
          for (const d of dummies) {
            if (d.respawnTimer > 0 || player.moveHitSet.has(d.id)) continue;
            if (d.x + 28 >= hb.x0 && d.x - 28 <= hb.x1 && d.y >= hb.y0 && d.y <= hb.y1) {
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
          // Auto revive in sandbox so player stays ready
          player.hp = player.maxHp;
          addFloatText(player.x, player.y - 105, 'REVIVED!', '#4ade80');
          updateHudBars();
        }
        player.state = 'idle';
        player.stateTime = 0;
      }
    } else {
      // Free movement
      let mx = 0;
      let my = 0;
      if (keys.ArrowLeft || keys.KeyA) mx -= 1;
      if (keys.ArrowRight || keys.KeyD) mx += 1;
      if (keys.ArrowUp || keys.KeyW) my -= 1;
      if (keys.ArrowDown || keys.KeyS) my += 1;

      if (mx !== 0 && my !== 0) {
        const inv = 1 / Math.SQRT2;
        mx *= inv;
        my *= inv;
      }

      player.vx = mx * hero.speedX;
      player.vy = my * hero.speedY;

      if (mx !== 0) player.facing = mx > 0 ? 1 : -1;

      if (mx !== 0 || my !== 0) {
        player.state = 'walk';
        player.walkCycle += dt * (hero.moveLabel === 'RUN' ? 14 : 11);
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
    player.x = Math.max(70, Math.min(STAGE_WIDTH - 70, player.x + player.vx * dt));
    player.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, player.y + player.vy * dt));

    if (player.z > 0 || player.vz !== 0) {
      player.z += player.vz * dt;
      player.vz -= GRAVITY * dt;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        spawnDust(player.x, player.y, 5);
      }
    }

    // Smooth camera follow
    const targetCam = Math.max(0, Math.min(STAGE_WIDTH - canvas.width, player.x - canvas.width * 0.42));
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
        if (Math.abs(d.x - p.x) < p.radius + 26 && Math.abs(d.y - p.y) < 42) {
          p.hitSet.add(d.id);
          applyHitToDummy(d, p.damage, 195, p.facing, { color: p.color });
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
          spawnBurst(d.x, d.y - 45, '#57d8ff', 10, 110);
        }
      }

      if (d.hurtTimer > 0) d.hurtTimer = Math.max(0, d.hurtTimer - dt);
      if (d.downTimer > 0) d.downTimer = Math.max(0, d.downTimer - dt);
      d.wobble *= Math.pow(0.015, dt);

      if (d.kind === 'bot' && d.respawnTimer <= 0 && d.hurtTimer <= 0 && d.downTimer <= 0) {
        const patrolTarget = d.patrolOrigin + Math.sin(worldTime * 1.1 + d.id) * 90;
        d.x += (patrolTarget - d.x) * Math.min(1, dt * 1.8);
      }

      d.x = Math.max(100, Math.min(STAGE_WIDTH - 100, d.x + d.vx * dt));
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
      ft.y -= 48 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    updateHudBars();
  }

  // ===== RENDERING =====
  function drawStageBackground() {
    const W = canvas.width;
    const H = canvas.height;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, LANE_MIN_Y);
    sky.addColorStop(0, '#090e1f');
    sky.addColorStop(0.55, '#152242');
    sky.addColorStop(1, '#24355a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, LANE_MIN_Y);

    // Stars (slow parallax)
    for (const s of stars) {
      const sx = ((s.x - cameraX * 0.12) % W + W) % W;
      const alpha = 0.45 + 0.45 * Math.sin(worldTime * 2.2 + s.phase);
      ctx.fillStyle = `rgba(220, 236, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.floor(sx), s.y, s.size, s.size);
    }

    // Ringed planet in background sky
    const planetX = 960 - cameraX * 0.14;
    const planetY = 104;
    ctx.save();
    const pGrad = ctx.createRadialGradient(planetX - 14, planetY - 12, 8, planetX, planetY, 46);
    pGrad.addColorStop(0, '#93c5fd');
    pGrad.addColorStop(0.6, '#4f46e5');
    pGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(planetX, planetY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 198, 86, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(planetX, planetY + 2, 74, 15, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Distant city silhouette (0.3x parallax)
    ctx.save();
    for (const b of skyline) {
      const sx = b.x - cameraX * 0.3;
      if (sx + b.w < -40 || sx > W + 40) continue;
      const by = 290 - b.h;
      ctx.fillStyle = '#111b33';
      ctx.fillRect(sx, by, b.w, b.h + 40);
      if (b.spire) {
        ctx.fillRect(sx + b.w / 2 - 2, by - 26, 4, 26);
        ctx.fillStyle = 'rgba(87, 216, 255, 0.7)';
        ctx.fillRect(sx + b.w / 2 - 2, by - 28, 4, 4);
      }
      // Subtle lit windows
      ctx.fillStyle = b.lit ? 'rgba(246, 198, 86, 0.22)' : 'rgba(87, 216, 255, 0.18)';
      for (let wy = by + 12; wy < 275; wy += 18) {
        for (let wx = sx + 10; wx < sx + b.w - 14; wx += 16) {
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
    }
    ctx.restore();

    // Midground promenade wall & sector arches (1.0x world space)
    ctx.save();
    ctx.translate(-cameraX, 0);

    // Back wall
    const wallGrad = ctx.createLinearGradient(0, 258, 0, LANE_MIN_Y);
    wallGrad.addColorStop(0, '#1e2c49');
    wallGrad.addColorStop(1, '#141e35');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 260, STAGE_WIDTH, LANE_MIN_Y - 260);

    // Railing / trim along top of wall
    ctx.fillStyle = '#334870';
    ctx.fillRect(0, 254, STAGE_WIDTH, 8);
    ctx.fillStyle = '#57d8ff';
    ctx.fillRect(0, 262, STAGE_WIDTH, 2);

    // Sector pillars, glowing lamps & distance markers every 360px
    for (let sx = 120; sx < STAGE_WIDTH; sx += 360) {
      const secNum = Math.floor(sx / 360) + 1;
      // Pillar
      ctx.fillStyle = '#243456';
      ctx.fillRect(sx - 20, 246, 40, LANE_MIN_Y - 246);
      ctx.fillStyle = '#3b5280';
      ctx.fillRect(sx - 16, 250, 8, LANE_MIN_Y - 252);

      // Sector signboard
      ctx.fillStyle = '#0e1629';
      ctx.fillRect(sx + 58, 282, 168, 44);
      ctx.strokeStyle = 'rgba(246, 198, 86, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 58, 282, 168, 44);
      ctx.fillStyle = '#ffe18d';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(secNum === 1 ? 'THE FATED FIVE' : `TRAINING ZONE 0${secNum}`, sx + 142, 303);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText(`${sx}m · PROMENADE`, sx + 142, 318);

      // Streetlamp glow
      ctx.fillStyle = '#475f8c';
      ctx.fillRect(sx - 4, 188, 8, 62);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sx, 186, 8, 0, Math.PI * 2);
      ctx.fill();
      const lg = ctx.createRadialGradient(sx, 186, 4, sx, 186, 82);
      lg.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(sx, 186, 82, 0, Math.PI * 2);
      ctx.fill();
    }

    // Curb strip
    ctx.fillStyle = '#3c4e72';
    ctx.fillRect(0, LANE_MIN_Y - 12, STAGE_WIDTH, 14);
    ctx.fillStyle = '#f6c656';
    for (let cx = 20; cx < STAGE_WIDTH; cx += 90) {
      ctx.fillRect(cx, LANE_MIN_Y - 8, 42, 4);
    }

    // Walkable 2.5D Street Surface
    const floorGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, H);
    floorGrad.addColorStop(0, '#27344f');
    floorGrad.addColorStop(0.55, '#1f2a41');
    floorGrad.addColorStop(1, '#161f32');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, H - LANE_MIN_Y);

    // Subtle perspective tile lines so walking speed & lane depth feel super clear
    ctx.strokeStyle = 'rgba(130, 165, 225, 0.11)';
    ctx.lineWidth = 1.5;
    for (let ly = LANE_MIN_Y + 38; ly < H; ly += 42) {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(STAGE_WIDTH, ly);
      ctx.stroke();
    }
    for (let gx = 0; gx <= STAGE_WIDTH; gx += 120) {
      ctx.beginPath();
      ctx.moveTo(gx, LANE_MIN_Y);
      ctx.lineTo(gx - 38, H);
      ctx.stroke();
    }

    // Center dashed lane guide
    ctx.fillStyle = 'rgba(246, 198, 86, 0.18)';
    for (let dx = 40; dx < STAGE_WIDTH; dx += 110) {
      ctx.fillRect(dx, 474, 52, 4);
    }

    // Stage boundary end-caps
    ctx.fillStyle = 'rgba(255, 93, 115, 0.35)';
    ctx.fillRect(36, LANE_MIN_Y, 6, LANE_MAX_Y - LANE_MIN_Y + 24);
    ctx.fillRect(STAGE_WIDTH - 42, LANE_MIN_Y, 6, LANE_MAX_Y - LANE_MIN_Y + 24);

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
    // Ground shadow
    const shScale = Math.max(0.45, 1 - z / 320);
    ctx.fillStyle = 'rgba(5, 8, 18, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 30 * shScale, 10 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fading) {
      ctx.globalAlpha = 0.28;
    }

    ctx.translate(x, y - z);
    if (knocked) {
      ctx.rotate(Math.PI / 2 * (d.wobble >= 0 ? 1 : -1));
      ctx.translate(0, -16);
    } else {
      ctx.rotate(d.wobble * 0.25);
    }

    // Simple clean geometric placeholder enemy / training dummy
    if (d.kind === 'bot') {
      // Geometric holographic target bot
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = flash ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-22, -78, 44, 52);
      ctx.strokeRect(-22, -78, 44, 52);
      // Visor
      ctx.fillStyle = flash ? '#fde047' : '#38bdf8';
      ctx.fillRect(-14, -64, 28, 10);
      // Hover base
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-14, -26, 28, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-10, -8, 20, 4);
    } else if (d.kind === 'heavy') {
      // Heavy training bag / pillar
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-26, -98, 52, 92, 10);
      ctx.fill();
      ctx.stroke();
      // Target stripes
      ctx.fillStyle = flash ? '#fde047' : '#f59e0b';
      ctx.fillRect(-24, -68, 48, 10);
      ctx.fillRect(-24, -44, 48, 10);
    } else {
      // Classic wooden training dummy
      // Base & post
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-18, -10, 36, 10);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-6, -86, 12, 78);
      // Crossbar arms
      ctx.fillRect(-28, -62, 56, 9);
      // Torso target pad
      ctx.fillStyle = flash ? '#ffffff' : '#b45309';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-17, -72, 34, 42, 6);
      ctx.fill();
      ctx.stroke();
      // Bullseye
      ctx.strokeStyle = flash ? '#ef4444' : '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, -51, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -51, 4, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = flash ? '#ffffff' : '#d97706';
      ctx.beginPath();
      ctx.arc(0, -86, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.stroke();
    }

    ctx.restore();

    // Label & HP bar above dummy
    if (!fading) {
      const barY = y - z - (d.kind === 'heavy' ? 116 : 112);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(x - 28, barY, 56, 7);
      const pct = Math.max(0, d.hp / d.maxHp);
      ctx.fillStyle = pct > 0.45 ? '#4ade80' : '#f87171';
      ctx.fillRect(x - 27, barY + 1, 54 * pct, 5);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x, barY - 4);
    }

    if (showHitboxes && !fading) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 28, y - 96, 56, 98);
    }
  }

  function drawPlayer() {
    const hero = currentHero();
    const animKey = player.state;
    const img = spriteImages[hero.id]?.[animKey];
    const meta = manifest?.[hero.id]?.[animKey];
    if (!img || !meta) return;

    const x = player.x;
    const y = player.y;
    const z = player.z;

    // Ground shadow
    const shScale = Math.max(0.42, 1 - z / 320);
    ctx.fillStyle = 'rgba(5, 8, 18, 0.56)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 36 * shScale, 12 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Procedural squash/stretch & bounce to bring each sprite pose alive!
    let bobY = 0;
    let scaleX = 1;
    let scaleY = 1;
    let tilt = 0;

    if (animKey === 'idle') {
      const breathe = Math.sin(worldTime * 4.4);
      scaleY = 1 + breathe * 0.025;
      scaleX = 1 - breathe * 0.015;
    } else if (animKey === 'walk') {
      const stride = Math.sin(player.walkCycle);
      bobY = -Math.abs(stride) * 10;
      tilt = stride * 0.055;
      scaleY = 1 + Math.abs(stride) * 0.04;
      scaleX = 1 - Math.abs(stride) * 0.02;
    } else if (animKey === 'attack1' || animKey === 'attack2' || animKey === 'special') {
      const t = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      if (t < 0.22) {
        // Snappy impact pop
        scaleX = 1.12;
        scaleY = 0.93;
      } else if (t < 0.65) {
        scaleX = 1.04;
        scaleY = 1.03;
      }
      if (hero.id === 'bodie' && animKey === 'special') {
        bobY = -10 - Math.sin(worldTime * 28) * 5;
        tilt = Math.sin(worldTime * 34) * 0.14;
      }
      if (hero.id === 'tj' && animKey === 'special') {
        scaleX = Math.cos(worldTime * 22) >= 0 ? 1.04 : -1.04;
      }
    } else if (animKey === 'hurt') {
      tilt = -0.12;
      bobY = -4;
    }

    const drawW = meta.w * hero.scale;
    const drawH = meta.h * hero.scale;
    const anchorX = meta.anchorX * hero.scale;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y - z + bobY));
    ctx.rotate(tilt * player.facing);
    ctx.scale(player.facing * scaleX, scaleY);

    // Subtle hero aura on swap or special
    if (player.swapFlash > 0 || animKey === 'special') {
      ctx.shadowColor = hero.accent;
      ctx.shadowBlur = animKey === 'special' ? 22 : 18;
    }

    ctx.drawImage(img, -anchorX, -drawH, drawW, drawH);
    ctx.restore();

    // Hitbox debug overlay
    if (showHitboxes) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 24, y - z - 100, 48, 102);

      const hb = getActiveHitbox();
      if (hb) {
        ctx.fillStyle = 'rgba(255, 93, 115, 0.22)';
        ctx.strokeStyle = '#ff5d73';
        ctx.lineWidth = 2;
        ctx.fillRect(hb.x0, hb.y0 - 95, hb.x1 - hb.x0, hb.y1 - hb.y0 + 95);
        ctx.strokeRect(hb.x0, hb.y0 - 95, hb.x1 - hb.x0, hb.y1 - hb.y0 + 95);
      }
    }
  }

  function drawProjectiles() {
    for (const p of projectiles) {
      const py = p.y - p.z;
      ctx.save();
      if (p.kind === 'arcane_beam') {
        const g = ctx.createLinearGradient(p.x - p.facing * 64, py, p.x + p.facing * 24, py);
        g.addColorStop(0, 'rgba(139, 92, 246, 0)');
        g.addColorStop(0.65, '#a855f7');
        g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(p.facing === 1 ? p.x - 64 : p.x - 24, py - 10, 88, 20, 10);
        ctx.fill();
      } else if (p.kind === 'chrono_spear') {
        ctx.translate(p.x, py);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#e0f2fe';
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(-18, -7);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-18, 7);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'bolo') {
        ctx.translate(p.x, py);
        ctx.rotate(p.spin);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(16, 0);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(-16, 0, 5.5, 0, Math.PI * 2);
        ctx.arc(16, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Bullet
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(p.x, py, 12, 4, 0, 0, Math.PI * 2);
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
        ctx.lineWidth = 4 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ef.kind === 'starburst') {
        const r = ef.r + (ef.maxR - ef.r) * t;
        ctx.translate(ef.x, ef.y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + t * 1.2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (r * 0.25), Math.sin(a) * (r * 0.25));
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.stroke();
        }
      } else if (ef.kind === 'blackhole') {
        const pulse = Math.sin(t * Math.PI);
        const r = 18 + ef.maxR * pulse;
        const g = ctx.createRadialGradient(ef.x, ef.y, r * 0.22, ef.x, ef.y, r);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
        g.addColorStop(0.45, 'rgba(147, 51, 234, 0.85)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.fill();
        // Swirling orbital ring
        ctx.strokeStyle = 'rgba(233, 213, 255, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r * 0.62, worldTime * 9, worldTime * 9 + Math.PI * 1.3);
        ctx.stroke();
      } else if (ef.kind === 'slash_arc') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 6 * (1 - t * 0.6);
        ctx.beginPath();
        const start = ef.facing === 1 ? -0.9 : Math.PI - 0.9;
        ctx.arc(ef.x, ef.y, 44, start, start + 1.8);
        ctx.stroke();
      } else if (ef.kind === 'sweep') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(ef.x + ef.facing * 24, ef.y, 76, 18, 0, 0, Math.PI * 1.4);
        ctx.stroke();
      } else if (ef.kind === 'whirlwind') {
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 4;
        for (let k = 0; k < 2; k++) {
          ctx.beginPath();
          ctx.ellipse(ef.x, ef.y, ef.r, 28, 0, worldTime * 15 + k * Math.PI, worldTime * 15 + k * Math.PI + 2.2);
          ctx.stroke();
        }
      } else if (ef.kind === 'vine') {
        const grow = Math.min(1, t * 3.5);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y);
        ctx.quadraticCurveTo(ef.x + 14, ef.y - ef.h * 0.5 * grow, ef.x - 4, ef.y - ef.h * grow);
        ctx.stroke();
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ef.x + 5, ef.y);
        ctx.quadraticCurveTo(ef.x - 14, ef.y - ef.h * 0.45 * grow, ef.x + 10, ef.y - ef.h * 0.8 * grow);
        ctx.stroke();
      } else if (ef.kind === 'cyclone') {
        const cx = player.x;
        const cy = player.y - player.z - 50;
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 4;
        for (let r = 0; r < 3; r++) {
          const rad = 42 + r * 22;
          ctx.beginPath();
          ctx.ellipse(cx, cy + (r - 1) * 18, rad, 14, 0, worldTime * 18 + r, worldTime * 18 + r + 3.8);
          ctx.stroke();
        }
      } else if (ef.kind === 'thrust') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5 * (1 - t * 0.5);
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
      ctx.font = '900 18px system-ui, sans-serif';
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
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeMag * 2;
      const sy = (Math.random() - 0.5) * shakeMag * 2;
      ctx.translate(sx, sy);
    }

    drawStageBackground();

    // World-space depth-sorted draw list (player + dummies sorted by Y)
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

    // Subtle minimap / stage progress bar in top-right of canvas
    const mapW = 180;
    const mapH = 8;
    const mx = canvas.width - mapW - 18;
    const my = 16;
    ctx.fillStyle = 'rgba(11, 16, 32, 0.72)';
    ctx.beginPath();
    ctx.roundRect(mx - 6, my - 6, mapW + 12, mapH + 12, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(mx, my, mapW, mapH);
    // Dummy pips
    for (const d of dummies) {
      if (d.respawnTimer > 0) continue;
      ctx.fillStyle = '#f87171';
      ctx.fillRect(mx + (d.x / STAGE_WIDTH) * mapW - 2, my + 1, 4, mapH - 2);
    }
    // Player pip
    ctx.fillStyle = currentHero().accent;
    ctx.fillRect(mx + (player.x / STAGE_WIDTH) * mapW - 3, my - 1, 6, mapH + 2);

    ctx.restore();
  }

  // ===== MAIN LOOP =====
  let lastTs = 0;
  function frame(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (mode === 'play') {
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
    btnSound.textContent = on ? 'SFX On' : 'SFX Off';
    btnSound.classList.toggle('active', on);
  }

  btnStart.addEventListener('click', () => startGame(selectedIdx));
  btnHitboxes.addEventListener('click', toggleHitboxes);
  btnResetDummies.addEventListener('click', resetDummies);
  btnSound.addEventListener('click', toggleSound);
  btnRoster.addEventListener('click', returnToRoster);

  document.querySelectorAll('.action-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-action');
      if (act === 'jump') triggerJump();
      else triggerAction(act);
    });
  });

  document.querySelectorAll('[data-hold]').forEach((btn) => {
    const code = btn.getAttribute('data-hold');
    const press = (e) => {
      e.preventDefault();
      keys[code] = true;
      btn.classList.add('pressed');
    };
    const release = (e) => {
      e.preventDefault();
      keys[code] = false;
      btn.classList.remove('pressed');
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  // Boot
  initScenery();
  loadAssets().then(() => {
    buildRosterUI();
    requestAnimationFrame(frame);
  });
})();
