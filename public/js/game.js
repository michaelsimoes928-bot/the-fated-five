(function () {
  // Balanced arcade beat 'em up viewport
  const VIEW_W = 1120;
  const VIEW_H = 560;
  const STAGE_WIDTH = 2400;
  const LANE_MIN_Y = 324;
  const LANE_MAX_Y = 524;
  const GRAVITY = 1560;
  const COMBO_TIMEOUT = 2.6;

  const FRAMES_12 = [
    'idle1', 'idle2', 'walk1', 'walk2',
    'jump', 'fall', 'attack1_windup', 'attack1',
    'attack2', 'special', 'hurt', 'ko',
  ];

  const HERO_DRAW_SCALE = {
    spree: 1.24,   // Large-sized Unitar Solarian
    doggins: 0.94, // Medium
    tj: 0.96,      // Medium
    bodie: 0.96,   // Medium
    remy: 0.86,    // Small-sized Halfling
  };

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
  const comboRank = document.getElementById('combo-rank');
  const comboCount = document.getElementById('combo-count');
  const comboTimerFill = document.getElementById('combo-timer-fill');
  const comboChainEl = document.getElementById('combo-chain');
  const hudSwitcher = document.getElementById('hud-switcher');
  const moveCallout = document.getElementById('move-callout');

  const lblAtk1 = document.getElementById('lbl-atk1');
  const lblAtk2 = document.getElementById('lbl-atk2');
  const lblSpc = document.getElementById('lbl-spc');

  const btnParty = document.getElementById('btn-party');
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

  // Sprite Store
  let manifest = null;
  const spriteImages = {};

  // Game State
  let mode = 'select';
  let selectedIdx = 0;
  let showHitboxes = false;
  let partyFollow = true;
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

  // Attack move state keys (5-hit light, 3-hit heavy, air, special)
  const LIGHT_CHAIN = ['light1', 'light2', 'light3', 'light4', 'light5'];
  const HEAVY_CHAIN = ['heavy1', 'heavy2', 'heavy3'];
  const ATTACK_STATES = new Set([...LIGHT_CHAIN, ...HEAVY_CHAIN, 'air1', 'air2', 'special']);

  // Formation slots for the 4 non-controlled party members around P1
  const ALLY_SLOTS = [
    { ox: -115, oy: -68 },
    { ox: -235, oy: -46 },
    { ox: -96, oy: 68 },
    { ox: -225, oy: 52 },
  ];

  // Player Entity (5-hit light chain, 3-hit heavy chain, cancel & air-juggle state)
  const player = {
    heroIdx: 0,
    x: 340,
    y: 425,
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
    hasHitThisMove: false,
    projectileFired: false,
    barrageFired: false,
    combo: 0,
    comboTimer: 0,
    lightStep: 0,         // 0..4 for 5-hit ground light chain
    heavyStep: 0,         // 0..2 for 3-hit ground heavy chain
    chainWindow: 0,       // Grace window after move finishes to continue chain
    airHitsUsed: 0,       // Up to 2 air1 hits per jump
    airDiveUsed: false,   // 1 air2 meteor dive per jump
    bufferedAction: null, // { action, timer }
    chainHistory: [],     // Live move breadcrumb list
    cancelBonus: 1,       // Damage multiplier on link/super cancels
    walkCycle: 0,
    dustTimer: 0,
    swapFlash: 0,
    landSquash: 0,
  };

  let allies = [];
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
        x: (i * 197 + 43) % 1500,
        y: (i * 67 + 16) % 162,
        size: i % 3 === 0 ? 2 : 1,
        phase: i * 0.7,
      });
    }
    skyline = [];
    let bx = 0;
    let idx = 0;
    while (bx < 1900) {
      const bw = 58 + ((idx * 37) % 78);
      const bh = 62 + ((idx * 53) % 108);
      skyline.push({ x: bx, w: bw, h: bh, lit: idx % 2 === 0, spire: idx % 4 === 0 });
      bx += bw + 13;
      idx++;
    }
  }

  function spawnDummies() {
    dummies = [
      { id: 1, label: 'DUMMY 01', kind: 'dummy', x: 560, y: 425, z: 0, vx: 0, vz: 0, hp: 140, maxHp: 140, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, spiked: false },
      { id: 2, label: 'DUMMY 02', kind: 'dummy', x: 780, y: 378, z: 0, vx: 0, vz: 0, hp: 140, maxHp: 140, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, spiked: false },
      { id: 3, label: 'TARGET BOT', kind: 'bot', x: 1060, y: 462, z: 0, vx: 0, vz: 0, hp: 160, maxHp: 160, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, patrolOrigin: 1060, spiked: false },
      { id: 4, label: 'DUMMY 03', kind: 'dummy', x: 1380, y: 416, z: 0, vx: 0, vz: 0, hp: 140, maxHp: 140, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, spiked: false },
      { id: 5, label: 'TARGET BOT', kind: 'bot', x: 1710, y: 382, z: 0, vx: 0, vz: 0, hp: 160, maxHp: 160, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, patrolOrigin: 1710, spiked: false },
      { id: 6, label: 'HEAVY BAG', kind: 'heavy', x: 2050, y: 444, z: 0, vx: 0, vz: 0, hp: 240, maxHp: 240, hurtTimer: 0, downTimer: 0, wobble: 0, respawnTimer: 0, spiked: false },
    ];
  }

  function currentHero() {
    return HEROES[player.heroIdx];
  }

  // ===== SPRITE LOADING (SUPPORTS BOTH 12-FRAME & 36-FRAME MULTI-SHEET HEROES) =====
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
      const heroEntries = manifest[hero.id] || {};
      for (const [anim, entry] of Object.entries(heroEntries)) {
        if (anim.startsWith('_') || !entry?.src) continue;
        const img = new Image();
        const p = new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        const src = entry.src;
        img.src = src.startsWith('data:') ? src : (src.startsWith('/') ? `.${src}` : src);
        spriteImages[hero.id][anim] = img;
        promises.push(p);
      }
    }
    await Promise.all(promises);
  }

  function getHeroSeq(heroId, seqName) {
    const seqs = manifest?.[heroId]?._seqs;
    if (seqs && seqs[seqName] && seqs[seqName].length > 0) return seqs[seqName];
    // Legacy 12-frame fallback
    switch (seqName) {
      case 'idle': return ['idle1', 'idle2'];
      case 'walk': return ['walk1', 'walk2'];
      case 'jump': return ['jump'];
      case 'fall': return ['fall'];
      case 'atk1': return ['attack1_windup', 'attack1'];
      case 'atk2': return ['attack1_windup', 'attack2'];
      case 'special': return ['special'];
      case 'hurt': return ['hurt'];
      case 'ko': return ['ko'];
      default: return ['idle1'];
    }
  }

  function getSpriteSrc(heroId, anim) {
    const key = anim === 'idle1' ? getHeroSeq(heroId, 'idle')[0] : anim;
    const src = manifest?.[heroId]?.[key]?.src || `./sprites/${heroId}/${key}.png`;
    return src.startsWith('data:') ? src : (src.startsWith('/') ? `.${src}` : src);
  }

  // ===== CHARACTER SELECT UI =====
  function buildRosterUI() {
    rosterGrid.innerHTML = '';
    hudSwitcher.innerHTML = '';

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
          <img class="hero-sprite-img" src="${getSpriteSrc(hero.id, 'idle1')}" alt="${hero.name}" />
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
        <div class="move-pill-key">J×5 · Light Chain</div>
        <div class="move-pill-name">${hero.moves.light1.name} → ${hero.moves.light5.name}</div>
      </div>
      <div class="move-pill">
        <div class="move-pill-key">K×3 · Heavy Chain</div>
        <div class="move-pill-name">${hero.moves.heavy1.name} → ${hero.moves.heavy3.name}</div>
      </div>
      <div class="move-pill">
        <div class="move-pill-key">L · Super Cancel</div>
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

  function updateActionLabels() {
    const hero = currentHero();
    if (player.z > 6) {
      lblAtk1.textContent = hero.moves.air1.name;
      lblAtk2.textContent = hero.moves.air2.name;
    } else {
      const lIdx = LIGHT_CHAIN.indexOf(player.state);
      const nextL =
        lIdx >= 0 && lIdx < LIGHT_CHAIN.length - 1
          ? LIGHT_CHAIN[lIdx + 1]
          : player.chainWindow > 0 && player.lightStep > 0 && player.lightStep < LIGHT_CHAIN.length
          ? LIGHT_CHAIN[player.lightStep]
          : 'light1';
      const hIdx = HEAVY_CHAIN.indexOf(player.state);
      const nextH =
        hIdx >= 0 && hIdx < HEAVY_CHAIN.length - 1
          ? HEAVY_CHAIN[hIdx + 1]
          : player.chainWindow > 0 && player.heavyStep > 0 && player.heavyStep < HEAVY_CHAIN.length
          ? HEAVY_CHAIN[player.heavyStep]
          : 'heavy1';
      lblAtk1.textContent = hero.moves[nextL].name;
      lblAtk2.textContent = hero.moves[nextH].name;
    }
    lblSpc.textContent = hero.moves.special.name;
  }

  function syncHudToHero() {
    const hero = currentHero();
    hudPortrait.src = getSpriteSrc(hero.id, 'idle1');
    hudName.textContent = hero.name;
    hudRole.textContent = hero.role;
    hudRole.style.color = hero.accent;
    updateActionLabels();

    const pills = hudSwitcher.querySelectorAll('.switch-pill');
    pills.forEach((p, i) => p.classList.toggle('active', i === player.heroIdx));
    updateHudBars();
  }

  function getComboRank(hits) {
    if (hits >= 22) return { label: 'FATED!', cls: 'rank-fated' };
    if (hits >= 15) return { label: 'S', cls: 'rank-s' };
    if (hits >= 10) return { label: 'A', cls: 'rank-a' };
    if (hits >= 6) return { label: 'B', cls: 'rank-b' };
    if (hits >= 4) return { label: 'C', cls: 'rank-c' };
    return { label: 'D', cls: '' };
  }

  function updateComboChainUI() {
    if (player.chainHistory.length > 0 && player.comboTimer > 0) {
      comboChainEl.textContent = player.chainHistory.slice(-5).join('  →  ');
      comboChainEl.classList.remove('hidden');
    } else {
      comboChainEl.classList.add('hidden');
    }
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
      const rank = getComboRank(player.combo);
      comboRank.textContent = rank.label;
      comboRank.className = `combo-rank ${rank.cls}`;
      const tPct = Math.max(0, Math.min(100, (player.comboTimer / COMBO_TIMEOUT) * 100));
      comboTimerFill.style.width = `${tPct}%`;
    } else {
      comboBadge.classList.add('hidden');
    }
    updateComboChainUI();
    updateActionLabels();
  }

  function popComboBadge() {
    comboBadge.classList.add('pop');
    setTimeout(() => comboBadge.classList.remove('pop'), 90);
  }

  function showCallout(text, accent) {
    moveCallout.textContent = text;
    moveCallout.style.borderColor = accent || 'rgba(246, 198, 86, 0.6)';
    moveCallout.classList.add('show');
    calloutTimer = 1.05;
  }

  function flashDiamondBtn(action) {
    const btn = diamondButtons[action];
    if (!btn) return;
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 130);
  }

  function spawnAllies() {
    allies = [];
    let slotIdx = 0;
    for (let i = 0; i < HEROES.length; i++) {
      if (i === player.heroIdx) continue;
      const slot = ALLY_SLOTS[slotIdx % ALLY_SLOTS.length];
      allies.push({
        heroIdx: i,
        slotIdx,
        x: Math.max(70, Math.min(STAGE_WIDTH - 70, player.x + slot.ox)),
        y: Math.max(LANE_MIN_Y + 8, Math.min(LANE_MAX_Y - 8, player.y + slot.oy)),
        facing: 1,
        state: 'idle',
        walkCycle: i * 1.1,
        phase: i * 0.6,
      });
      slotIdx++;
    }
  }

  function startGame(idx) {
    audio.confirm();
    selectedIdx = idx;
    player.heroIdx = idx;
    const hero = currentHero();
    player.x = 360;
    player.y = 428;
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
    player.lightStep = 0;
    player.heavyStep = 0;
    player.chainWindow = 0;
    player.airHitsUsed = 0;
    player.airDiveUsed = false;
    player.bufferedAction = null;
    player.chainHistory = [];
    player.landSquash = 0;
    cameraX = 0;
    projectiles = [];
    particles = [];
    effects = [];
    floatTexts = [];
    resetJoystick();
    spawnAllies();
    spawnDummies();
    syncHudToHero();

    selectScreen.classList.remove('active');
    gameScreen.classList.add('active');
    mode = 'play';
    showCallout(`THE FATED FIVE — CONTROLLING ${hero.name}!`, hero.accent);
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
    if (idx < 0 || idx >= HEROES.length || idx === player.heroIdx) return;
    const prevIdx = player.heroIdx;
    const prevX = player.x;
    const prevY = player.y;
    const prevFacing = player.facing;

    // Swap active control directly onto the target ally's position on screen!
    const targetAlly = allies.find((a) => a.heroIdx === idx);
    if (targetAlly) {
      player.x = targetAlly.x;
      player.y = targetAlly.y;
      player.facing = targetAlly.facing;
      targetAlly.heroIdx = prevIdx;
      targetAlly.x = prevX;
      targetAlly.y = prevY;
      targetAlly.facing = prevFacing;
      targetAlly.state = 'idle';
    }

    player.heroIdx = idx;
    const hero = currentHero();
    player.maxHp = hero.maxHp;
    player.hp = hero.maxHp;
    player.sp = Math.max(player.sp, 60);
    player.z = 0;
    player.vz = 0;
    player.state = 'idle';
    player.stateTime = 0;
    player.lightStep = 0;
    player.heavyStep = 0;
    player.chainWindow = 0;
    player.bufferedAction = null;
    player.swapFlash = 0.28;
    syncHudToHero();
    audio.select();
    spawnBurst(player.x, player.y - 52, hero.accent, 14, 150);
    showCallout(`NOW CONTROLLING: ${hero.name}`, hero.accent);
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

  // ===== COMBO, CANCEL & INPUT BUFFER ENGINE (5-HIT LIGHT, 3-HIT HEAVY) =====
  function resolveCancelMove(action) {
    const hero = currentHero();
    const st = player.state;
    const isAttacking = ATTACK_STATES.has(st);
    const curMove = isAttacking ? hero.moves[st] : null;
    const pastCancel = !isAttacking || (curMove && player.stateTime >= (curMove.cancelStart ?? curMove.duration * 0.65));

    if (st === 'hurt' || st === 'ko') return null;

    // JUMP / JUMP CANCEL from Launchers (light5 or heavy3)!
    if (action === 'jump') {
      if (player.z > 0.5) return null;
      if (!isAttacking) return { moveKey: 'jump', cancelType: null };
      if (curMove?.jumpCancelable && pastCancel) {
        return { moveKey: 'jump', cancelType: 'JUMP CANCEL' };
      }
      return null;
    }

    // SPECIAL / SUPER CANCEL from any light, heavy, or air move!
    if (action === 'special') {
      if (player.sp < 25) return { blockedReason: 'CHARGING...' };
      if (!isAttacking) return { moveKey: 'special', cancelType: null };
      if (st !== 'special' && pastCancel) {
        return { moveKey: 'special', cancelType: 'SUPER CANCEL' };
      }
      return null;
    }

    // AIR ATTACKS (when airborne!)
    if (player.z > 6) {
      if (action === 'attack1') {
        if (player.airHitsUsed >= 2) return null;
        if (!isAttacking) return { moveKey: 'air1', cancelType: null };
        if (st === 'air1' && pastCancel) return { moveKey: 'air1', cancelType: 'AIR CHAIN' };
        return null;
      }
      if (action === 'attack2') {
        if (player.airDiveUsed) return null;
        if (!isAttacking) return { moveKey: 'air2', cancelType: null };
        if (st === 'air1' && pastCancel) return { moveKey: 'air2', cancelType: 'AIR FINISH' };
        return null;
      }
      return null;
    }

    // GROUND LIGHT ATTACK -> 5-HIT LIGHT COMBO CHAIN (light1 -> light2 -> light3 -> light4 -> light5)
    if (action === 'attack1') {
      if (!isAttacking) {
        if (player.chainWindow > 0 && player.lightStep > 0 && player.lightStep < LIGHT_CHAIN.length) {
          return { moveKey: LIGHT_CHAIN[player.lightStep], cancelType: null };
        }
        return { moveKey: 'light1', cancelType: null };
      }
      const lIdx = LIGHT_CHAIN.indexOf(st);
      if (lIdx >= 0 && lIdx < LIGHT_CHAIN.length - 1 && pastCancel) {
        const nextKey = LIGHT_CHAIN[lIdx + 1];
        return { moveKey: nextKey, cancelType: nextKey === 'light5' ? 'LAUNCHER' : 'CHAIN' };
      }
      return null;
    }

    // GROUND HEAVY ATTACK -> 3-HIT HEAVY COMBO CHAIN (heavy1 -> heavy2 -> heavy3) + LINK CANCEL from ANY light1..light5!
    if (action === 'attack2') {
      if (!isAttacking) {
        if (player.chainWindow > 0 && player.heavyStep > 0 && player.heavyStep < HEAVY_CHAIN.length) {
          return { moveKey: HEAVY_CHAIN[player.heavyStep], cancelType: null };
        }
        return { moveKey: 'heavy1', cancelType: null };
      }
      if (LIGHT_CHAIN.includes(st) && pastCancel) {
        return { moveKey: 'heavy1', cancelType: 'LINK CANCEL' };
      }
      const hIdx = HEAVY_CHAIN.indexOf(st);
      if (hIdx >= 0 && hIdx < HEAVY_CHAIN.length - 1 && pastCancel) {
        const nextKey = HEAVY_CHAIN[hIdx + 1];
        return { moveKey: nextKey, cancelType: nextKey === 'heavy3' ? 'HEAVY FINISHER' : 'HEAVY CHAIN' };
      }
      return null;
    }

    return null;
  }

  function executeResolvedAction(action, resolved) {
    const hero = currentHero();
    const { moveKey, cancelType } = resolved;

    if (moveKey === 'jump') {
      flashDiamondBtn('jump');
      player.state = 'idle';
      player.stateTime = 0;
      player.vz = hero.jumpPower * (cancelType ? 1.08 : 1);
      player.vx = player.facing * (cancelType ? hero.speedX * 0.55 : player.vx * 0.7);
      player.landSquash = 0;
      player.airHitsUsed = 0;
      player.airDiveUsed = false;
      audio.jump();
      if (cancelType) {
        audio.cancelFlash(false);
        player.chainHistory.push('JUMP CANCEL');
        addFloatText(player.x, player.y - 118, 'JUMP CANCEL!', '#4ade80');
        showCallout(`${hero.name}: JUMP CANCEL!`, '#4ade80');
        effects.push({ kind: 'ring', x: player.x, y: player.y - 20, r: 10, maxR: 54, color: '#4ade80', life: 0.25, maxLife: 0.25 });
      }
      spawnDust(player.x, player.y, 8);
      effects.push({ kind: 'ring', x: player.x, y: player.y, r: 8, maxR: 38, color: 'rgba(226, 232, 240, 0.7)', life: 0.22, maxLife: 0.22 });
      updateHudBars();
      return;
    }

    const move = hero.moves[moveKey];
    if (!move) return;

    if (moveKey === 'special') {
      player.sp = Math.max(0, player.sp - 25);
    }

    // Track 5-hit light step, 3-hit heavy step, and air counts
    const lIdx = LIGHT_CHAIN.indexOf(moveKey);
    const hIdx = HEAVY_CHAIN.indexOf(moveKey);
    if (lIdx >= 0) {
      player.heavyStep = 0;
      if (lIdx < LIGHT_CHAIN.length - 1) {
        player.lightStep = lIdx + 1;
        player.chainWindow = 0.46;
      } else {
        player.lightStep = 0;
        player.chainWindow = 0;
      }
    } else if (hIdx >= 0) {
      player.lightStep = 0;
      if (hIdx < HEAVY_CHAIN.length - 1) {
        player.heavyStep = hIdx + 1;
        player.chainWindow = 0.48;
      } else {
        player.heavyStep = 0;
        player.chainWindow = 0;
      }
    } else if (moveKey === 'air1') {
      player.airHitsUsed++;
      player.vz = Math.max(player.vz, 250);
    } else if (moveKey === 'air2') {
      player.airDiveUsed = true;
      if (move.diveVx) player.vx = player.facing * move.diveVx;
      if (move.diveVz) player.vz = move.diveVz;
    } else {
      player.lightStep = 0;
      player.heavyStep = 0;
      player.chainWindow = 0;
    }

    // Cancel bonus & anime cancel feedback
    if (cancelType === 'SUPER CANCEL') {
      player.cancelBonus = 1.25;
      audio.cancelFlash(true);
      effects.push({ kind: 'ring', x: player.x, y: player.y - player.z - 55, r: 12, maxR: 110, color: '#e879f9', life: 0.34, maxLife: 0.34 });
      addFloatText(player.x, player.y - player.z - 128, 'SUPER CANCEL!', '#f0abfc');
      hitstop = Math.max(hitstop, 0.06);
    } else if (cancelType === 'LINK CANCEL' || cancelType === 'AIR FINISH') {
      player.cancelBonus = 1.15;
      audio.cancelFlash(false);
      effects.push({ kind: 'ring', x: player.x, y: player.y - player.z - 55, r: 10, maxR: 68, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
      addFloatText(player.x, player.y - player.z - 120, `${cancelType}!`, '#38bdf8');
    } else if (cancelType === 'HEAVY FINISHER') {
      player.cancelBonus = 1.15;
      audio.cancelFlash(false);
    } else {
      player.cancelBonus = 1;
    }

    if (player.comboTimer <= 0) {
      player.chainHistory = [];
    }
    player.chainHistory.push(move.name);
    if (player.chainHistory.length > 8) player.chainHistory.shift();

    flashDiamondBtn(action);
    player.state = moveKey;
    player.stateTime = 0;
    player.stateDuration = move.duration;
    player.moveHitSet = new Set();
    player.hasHitThisMove = false;
    player.projectileFired = false;
    player.barrageFired = false;

    if (move.lunge && moveKey !== 'air2') {
      player.vx = player.facing * move.lunge;
    }

    audio.attack(move.sfx);
    spawnMoveVfx(hero, move);
    const stepTag = lIdx >= 0 ? ` [${lIdx + 1}/5]` : hIdx >= 0 ? ` [${hIdx + 1}/3]` : '';
    const prefix = cancelType === 'SUPER CANCEL' ? 'SUPER CANCEL · ' : cancelType === 'LINK CANCEL' ? 'LINK · ' : '';
    showCallout(`${prefix}${hero.name}: ${move.name.toUpperCase()}${stepTag}!`, hero.accent);
    updateHudBars();
  }

  function triggerAction(action) {
    if (mode !== 'play') return;
    const hero = currentHero();

    if (action === 'hurt') {
      player.state = 'hurt';
      player.stateTime = 0;
      player.stateDuration = 0.48;
      player.lightStep = 0;
      player.heavyStep = 0;
      player.chainWindow = 0;
      player.bufferedAction = null;
      player.vx = -player.facing * 170;
      player.hp = Math.max(15, player.hp - 12);
      audio.hurt();
      shake(0.16, 5);
      spawnBurst(player.x, player.y - 56, '#ff5d73', 10, 140);
      addFloatText(player.x, player.y - 115, 'HURT!', '#ff5d73');
      showCallout(`${hero.name}: HURT`, '#ff5d73');
      updateHudBars();
      return;
    }

    if (action === 'ko') {
      player.state = 'ko';
      player.stateTime = 0;
      player.stateDuration = 1.6;
      player.lightStep = 0;
      player.heavyStep = 0;
      player.chainWindow = 0;
      player.bufferedAction = null;
      player.vx = -player.facing * 220;
      player.vz = 260;
      player.hp = 0;
      audio.ko();
      shake(0.28, 8);
      spawnBurst(player.x, player.y - 42, '#ff5d73', 16, 170);
      addFloatText(player.x, player.y - 110, 'K.O.!', '#ff5d73');
      showCallout(`${hero.name}: KO (AUTO-REVIVES)`, '#ff5d73');
      updateHudBars();
      return;
    }

    const resolved = resolveCancelMove(action);
    if (resolved?.blockedReason) {
      addFloatText(player.x, player.y - player.z - 118, resolved.blockedReason, '#94a3b8');
      return;
    }
    if (resolved) {
      player.bufferedAction = null;
      executeResolvedAction(action, resolved);
    } else if (ATTACK_STATES.has(player.state)) {
      // Queue input buffer so pressing slightly early fires on the exact first cancel frame!
      player.bufferedAction = { action, timer: 0.24 };
    }
  }

  function triggerJump() {
    triggerAction('jump');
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
    floatTexts.push({ x, y, text, color, life: 0.88, maxLife: 0.88 });
  }

  function spawnMoveVfx(hero, move) {
    const f = player.facing;
    const baseY = player.y - player.z - (hero.id === 'spree' ? 84 : 62);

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
        effects.push({ kind: 'blackhole', x: player.x + f * 175, y: baseY - 12, r: 22, maxR: 126, color: '#a855f7', life: 0.82, maxLife: 0.82 });
        effects.push({ kind: 'ring', x: player.x + f * 175, y: baseY - 12, r: 14, maxR: 155, color: '#c084fc', life: 0.56, maxLife: 0.56 });
        spawnBurst(player.x + f * 175, baseY - 12, '#c084fc', 24, 240);
        shake(0.36, 9);
        break;
      case 'time_duplicate':
        effects.push({ kind: 'slash_arc', x: player.x + f * 52, y: baseY, facing: f, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
        effects.push({ kind: 'slash_arc', x: player.x - f * 24, y: baseY + 6, facing: f, color: '#a855f7', life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x + f * 48, baseY, '#818cf8', 10, 150);
        break;
      case 'arcane_muzzle':
        effects.push({ kind: 'ring', x: player.x + f * 56, y: baseY - 4, r: 6, maxR: 40, color: '#c4b5fd', life: 0.22, maxLife: 0.22 });
        break;
      case 'time_barrage':
        effects.push({ kind: 'ring', x: player.x, y: baseY, r: 18, maxR: 118, color: '#60a5fa', life: 0.45, maxLife: 0.45 });
        spawnBurst(player.x, baseY, '#c084fc', 20, 240);
        shake(0.2, 6);
        break;
      case 'bolo_arc':
        effects.push({ kind: 'ring', x: player.x + f * 48, y: baseY, r: 8, maxR: 36, color: '#fbbf24', life: 0.22, maxLife: 0.22 });
        break;
      case 'bolo_sweep':
        effects.push({ kind: 'sweep', x: player.x + f * 44, y: player.y - 12, facing: f, color: '#fbbf24', life: 0.34, maxLife: 0.34 });
        spawnDust(player.x + f * 54, player.y, 8);
        break;
      case 'bolo_whirlwind':
        effects.push({ kind: 'whirlwind', x: player.x, y: baseY + 8, r: 112, color: '#fde047', life: 0.62, maxLife: 0.62 });
        shake(0.22, 6);
        break;
      case 'spoon_impact':
        effects.push({ kind: 'ring', x: player.x + f * 64, y: player.y - 10, r: 10, maxR: 52, color: '#fef08a', life: 0.26, maxLife: 0.26 });
        spawnDust(player.x + f * 64, player.y, 9);
        break;
      case 'vine_eruption':
        for (let i = 0; i < 4; i++) {
          effects.push({
            kind: 'vine',
            x: player.x + f * (50 + i * 38),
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
        effects.push({ kind: 'ring', x: player.x + f * 60, y: baseY + 2, r: 5, maxR: 28, color: '#fde047', life: 0.16, maxLife: 0.16 });
        spawnDust(player.x + f * 64, baseY, 5);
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
      x: player.x + f * 56,
      y: player.y,
      z: player.z + 52,
      vx: f * p.speed,
      vy: 0,
      traveled: 0,
      range: p.range,
      damage: Math.round(p.damage * player.cancelBonus),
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
          x: player.x + Math.cos(dir) * 30,
          y: player.y + Math.sin(dir) * 14,
          z: player.z + 52,
          vx: Math.cos(dir) * 700,
          vy: Math.sin(dir) * 180,
          traveled: 0,
          range: 460,
          damage: Math.round(14 * player.cancelBonus),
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
          x: player.x + f * (48 + i * 8),
          y: player.y + ang * 22,
          z: player.z + 48,
          vx: f * Math.cos(ang) * 920,
          vy: Math.sin(ang) * 250,
          traveled: 0,
          range: 540,
          damage: Math.round(14 * player.cancelBonus),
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
    if (!ATTACK_STATES.has(player.state)) return null;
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
    const x0 = f === 1 ? cx - 24 : cx - move.reachX;
    const x1 = f === 1 ? cx + move.reachX : cx + 24;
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
    const finalDmg = Math.max(1, Math.round(damage * (opts.mult || 1)));
    dummy.hp = Math.max(0, dummy.hp - finalDmg);
    dummy.hurtTimer = 0.28;
    dummy.wobble = dir * (opts.heavy ? 1.0 : 0.65);
    player.hasHitThisMove = true;

    if (opts.pull) {
      const pullTargetX = player.x + player.facing * 175;
      dummy.vx = (pullTargetX - dummy.x) * 3.8;
    } else {
      dummy.vx = dir * knockback;
    }

    if (opts.spike) {
      // Meteor air spike slams target downward for a juicy ground bounce!
      dummy.vz = -540;
      dummy.spiked = true;
      dummy.downTimer = 0.5;
    } else if (opts.launchZ) {
      dummy.vz = opts.launchZ;
      dummy.z = Math.max(dummy.z, 4);
      audio.launch();
      addFloatText(dummy.x, dummy.y - dummy.z - 98, 'LAUNCH!', '#38bdf8');
    } else if (opts.juggleZ) {
      dummy.vz = Math.max(dummy.vz, opts.juggleZ);
      dummy.z = Math.max(dummy.z, 10);
    } else if (dummy.z > 6) {
      // Any hit on an airborne dummy keeps the juggle alive slightly!
      dummy.vz = Math.max(dummy.vz, 220);
    } else if (opts.trip || opts.heavy) {
      dummy.vz = opts.trip ? 250 : 185;
      if (opts.trip) dummy.downTimer = 0.72;
    }

    player.combo++;
    player.comboTimer = COMBO_TIMEOUT;
    // Higher combo rank charges Special faster!
    const spGain = 6 + Math.min(6, Math.floor(player.combo / 4));
    player.sp = Math.min(100, player.sp + spGain);

    hitstop = opts.heavy ? 0.052 : 0.028;
    shake(opts.heavy ? 0.16 : 0.075, opts.heavy ? 5.5 : 2.6);
    audio.hit(!!opts.heavy, player.combo);
    popComboBadge();

    const hitY = dummy.y - dummy.z - 54;
    spawnBurst(dummy.x, hitY, opts.color || '#ffe18d', opts.heavy ? 14 : 8, opts.heavy ? 210 : 140);
    addFloatText(dummy.x + (Math.random() - 0.5) * 18, hitY - 22, `-${finalDmg}`, opts.heavy ? '#fde047' : '#ffffff');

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

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (player.landSquash > 0) player.landSquash = Math.max(0, player.landSquash - dt);
    if (player.chainWindow > 0 && !ATTACK_STATES.has(player.state)) {
      player.chainWindow = Math.max(0, player.chainWindow - dt);
      if (player.chainWindow <= 0) {
        player.lightStep = 0;
        player.heavyStep = 0;
      }
    }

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
        player.chainHistory = [];
        updateHudBars();
      }
    }

    // Consume buffered input on the exact first cancelable frame!
    if (player.bufferedAction) {
      player.bufferedAction.timer -= dt;
      if (player.bufferedAction.timer <= 0) {
        player.bufferedAction = null;
      } else {
        const res = resolveCancelMove(player.bufferedAction.action);
        if (res && !res.blockedReason) {
          const act = player.bufferedAction.action;
          player.bufferedAction = null;
          executeResolvedAction(act, res);
        }
      }
    }

    const isAttacking = ATTACK_STATES.has(player.state);
    const isLocked = isAttacking || player.state === 'hurt' || player.state === 'ko';

    if (isLocked) {
      player.stateTime += dt;
      if (player.state !== 'air2') {
        player.vx *= Math.pow(0.03, dt);
        player.vy *= Math.pow(0.02, dt);
      }

      if (isAttacking) {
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
            // Generous vertical check so air attacks & launchers connect cleanly!
            const zDiff = Math.abs(player.z - d.z);
            if (d.x + 28 >= hb.x0 && d.x - 28 <= hb.x1 && d.y >= hb.y0 && d.y <= hb.y1 && zDiff < 115) {
              player.moveHitSet.add(d.id);
              const dir = hb.move.radial ? (d.x >= player.x ? 1 : -1) : player.facing;
              applyHitToDummy(d, hb.move.damage, hb.move.knockback, dir, {
                heavy: hb.move.heavy,
                trip: hb.move.trip,
                pull: hb.move.pull,
                launchZ: hb.move.launchZ,
                juggleZ: hb.move.juggleZ,
                spike: hb.move.spike,
                mult: player.cancelBonus,
                color: hero.accent,
              });
            }
          }
        }
      }

      if (player.stateTime >= player.stateDuration) {
        if (player.state === 'ko') {
          player.hp = player.maxHp;
          addFloatText(player.x, player.y - 108, 'REVIVED!', '#4ade80');
          updateHudBars();
        }
        player.state = 'idle';
        player.stateTime = 0;
        player.cancelBonus = 1;
      }
    } else {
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
        player.walkCycle += dt * (hero.moveLabel === 'RUN' ? 13 : 10.5) * Math.max(0.55, Math.hypot(mx, my));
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

    player.x = Math.max(70, Math.min(STAGE_WIDTH - 70, player.x + player.vx * dt));
    player.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, player.y + player.vy * dt));

    if (player.z > 0 || player.vz !== 0) {
      player.z += player.vz * dt;
      player.vz -= GRAVITY * dt;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        player.airHitsUsed = 0;
        player.airDiveUsed = false;
        player.landSquash = 0.16;
        if (player.state === 'air1' || player.state === 'air2') {
          if (player.state === 'air2') {
            audio.groundBounce();
            shake(0.16, 5.5);
          }
          player.state = 'idle';
          player.stateTime = 0;
        }
        spawnDust(player.x, player.y, 6);
        effects.push({ kind: 'ring', x: player.x, y: player.y, r: 8, maxR: 34, color: 'rgba(203, 213, 225, 0.55)', life: 0.18, maxLife: 0.18 });
      }
    }

    const targetCam = Math.max(0, Math.min(STAGE_WIDTH - VIEW_W, player.x - VIEW_W * 0.42));
    cameraX += (targetCam - cameraX) * Math.min(1, dt * 8.5);

    // Update the 4 party allies on screen (follow in formation or hold position)
    for (const ally of allies) {
      const aHero = HEROES[ally.heroIdx];
      if (!partyFollow) {
        ally.state = 'idle';
        continue;
      }
      const slot = ALLY_SLOTS[ally.slotIdx % ALLY_SLOTS.length];
      const tx = Math.max(70, Math.min(STAGE_WIDTH - 70, player.x + slot.ox * player.facing));
      const ty = Math.max(LANE_MIN_Y + 8, Math.min(LANE_MAX_Y - 8, player.y + slot.oy));
      const dx = tx - ally.x;
      const dy = ty - ally.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const spd = Math.min(aHero.speedX * 0.96, dist * 4.5);
        ally.x += (dx / dist) * spd * dt;
        ally.y += (dy / dist) * (spd * 0.72) * dt;
        if (Math.abs(dx) > 4) ally.facing = dx > 0 ? 1 : -1;
        ally.state = 'walk';
        ally.walkCycle += dt * (aHero.moveLabel === 'RUN' ? 12.5 : 10);
      } else {
        ally.state = 'idle';
        ally.facing = player.facing;
      }
    }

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

    // Update dummies with floaty juggle gravity & ground bounce!
    for (const d of dummies) {
      if (d.respawnTimer > 0) {
        d.respawnTimer -= dt;
        if (d.respawnTimer <= 0) {
          d.hp = d.maxHp;
          d.downTimer = 0;
          d.hurtTimer = 0;
          d.vx = 0;
          d.spiked = false;
          spawnBurst(d.x, d.y - 46, '#57d8ff', 10, 110);
        }
      }

      if (d.hurtTimer > 0) d.hurtTimer = Math.max(0, d.hurtTimer - dt);
      if (d.downTimer > 0) d.downTimer = Math.max(0, d.downTimer - dt);
      d.wobble *= Math.pow(0.015, dt);

      if (d.kind === 'bot' && d.respawnTimer <= 0 && d.hurtTimer <= 0 && d.downTimer <= 0 && d.z <= 0) {
        const patrolTarget = d.patrolOrigin + Math.sin(worldTime * 1.1 + d.id) * 85;
        d.x += (patrolTarget - d.x) * Math.min(1, dt * 1.8);
      }

      d.x = Math.max(95, Math.min(STAGE_WIDTH - 95, d.x + d.vx * dt));
      d.vx *= Math.pow(d.z > 2 ? 0.14 : 0.008, dt);

      if (d.z > 0 || d.vz !== 0) {
        d.z += d.vz * dt;
        // Slightly floatier gravity on juggled dummies so air combos connect smoothly
        d.vz -= GRAVITY * (d.spiked ? 1.1 : 0.72) * dt;
        if (d.z <= 0) {
          d.z = 0;
          if (d.spiked) {
            // Ground Bounce!!
            d.spiked = false;
            d.vz = 250;
            d.downTimer = 0;
            audio.groundBounce();
            shake(0.14, 5);
            spawnDust(d.x, d.y, 10);
            effects.push({ kind: 'ring', x: d.x, y: d.y, r: 10, maxR: 54, color: '#facc15', life: 0.28, maxLife: 0.28 });
            addFloatText(d.x, d.y - 72, 'BOUNCE!', '#fde047');
          } else {
            d.vz = 0;
          }
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      if (ef.delay && ef.delay > 0) {
        ef.delay -= dt;
        continue;
      }
      ef.life -= dt;
      if (ef.life <= 0) effects.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 46 * dt;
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

    const planetX = 830 - cameraX * 0.14;
    const planetY = 90;
    ctx.save();
    const pGrad = ctx.createRadialGradient(planetX - 13, planetY - 11, 7, planetX, planetY, 42);
    pGrad.addColorStop(0, '#93c5fd');
    pGrad.addColorStop(0.6, '#4f46e5');
    pGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(planetX, planetY, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 198, 86, 0.45)';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(planetX, planetY + 2, 68, 14, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    for (const b of skyline) {
      const sx = b.x - cameraX * 0.3;
      if (sx + b.w < -40 || sx > W + 40) continue;
      const by = 256 - b.h;
      ctx.fillStyle = '#111b33';
      ctx.fillRect(sx, by, b.w, b.h + 40);
      if (b.spire) {
        ctx.fillRect(sx + b.w / 2 - 2, by - 22, 4, 22);
        ctx.fillStyle = 'rgba(87, 216, 255, 0.7)';
        ctx.fillRect(sx + b.w / 2 - 2, by - 24, 4, 4);
      }
      ctx.fillStyle = b.lit ? 'rgba(246, 198, 86, 0.22)' : 'rgba(87, 216, 255, 0.18)';
      for (let wy = by + 11; wy < 240; wy += 17) {
        for (let wx = sx + 9; wx < sx + b.w - 13; wx += 15) {
          ctx.fillRect(wx, wy, 5.5, 7.5);
        }
      }
    }
    ctx.restore();

    ctx.save();
    ctx.translate(-cameraX, 0);

    const wallGrad = ctx.createLinearGradient(0, 224, 0, LANE_MIN_Y);
    wallGrad.addColorStop(0, '#1e2c49');
    wallGrad.addColorStop(1, '#141e35');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 226, STAGE_WIDTH, LANE_MIN_Y - 226);

    ctx.fillStyle = '#334870';
    ctx.fillRect(0, 220, STAGE_WIDTH, 7.5);
    ctx.fillStyle = '#57d8ff';
    ctx.fillRect(0, 227.5, STAGE_WIDTH, 2);

    for (let sx = 120; sx < STAGE_WIDTH; sx += 360) {
      const secNum = Math.floor(sx / 360) + 1;
      ctx.fillStyle = '#243456';
      ctx.fillRect(sx - 19, 214, 38, LANE_MIN_Y - 214);
      ctx.fillStyle = '#3b5280';
      ctx.fillRect(sx - 15, 218, 7.5, LANE_MIN_Y - 220);

      ctx.fillStyle = '#0e1629';
      ctx.fillRect(sx + 56, 244, 166, 42);
      ctx.strokeStyle = 'rgba(246, 198, 86, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 56, 244, 166, 42);
      ctx.fillStyle = '#ffe18d';
      ctx.font = 'bold 12.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(secNum === 1 ? 'THE FATED FIVE' : `TRAINING ZONE 0${secNum}`, sx + 139, 264);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText(`${sx}m · PROMENADE`, sx + 139, 279);

      ctx.fillStyle = '#475f8c';
      ctx.fillRect(sx - 3.5, 160, 7, 56);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sx, 158, 7.5, 0, Math.PI * 2);
      ctx.fill();
      const lg = ctx.createRadialGradient(sx, 158, 3, sx, 158, 78);
      lg.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(sx, 158, 78, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3c4e72';
    ctx.fillRect(0, LANE_MIN_Y - 11, STAGE_WIDTH, 13);
    ctx.fillStyle = '#f6c656';
    for (let cx = 20; cx < STAGE_WIDTH; cx += 88) {
      ctx.fillRect(cx, LANE_MIN_Y - 7.5, 40, 3.8);
    }

    const floorGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, H);
    floorGrad.addColorStop(0, '#27344f');
    floorGrad.addColorStop(0.55, '#1f2a41');
    floorGrad.addColorStop(1, '#161f32');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, H - LANE_MIN_Y);

    ctx.strokeStyle = 'rgba(130, 165, 225, 0.11)';
    ctx.lineWidth = 1.5;
    for (let ly = LANE_MIN_Y + 38; ly < H; ly += 40) {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(STAGE_WIDTH, ly);
      ctx.stroke();
    }
    for (let gx = 0; gx <= STAGE_WIDTH; gx += 116) {
      ctx.beginPath();
      ctx.moveTo(gx, LANE_MIN_Y);
      ctx.lineTo(gx - 36, H);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(246, 198, 86, 0.18)';
    for (let dx = 40; dx < STAGE_WIDTH; dx += 106) {
      ctx.fillRect(dx, 424, 50, 4);
    }

    ctx.fillStyle = 'rgba(255, 93, 115, 0.35)';
    ctx.fillRect(36, LANE_MIN_Y, 5.5, LANE_MAX_Y - LANE_MIN_Y + 22);
    ctx.fillRect(STAGE_WIDTH - 41.5, LANE_MIN_Y, 5.5, LANE_MAX_Y - LANE_MIN_Y + 22);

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
    const shScale = Math.max(0.42, 1 - z / 340);
    ctx.fillStyle = 'rgba(5, 8, 18, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 29 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fading) ctx.globalAlpha = 0.28;

    ctx.translate(x, y - z);
    if (knocked) {
      ctx.rotate((Math.PI / 2) * (d.wobble >= 0 ? 1 : -1));
      ctx.translate(0, -15);
    } else if (z > 6) {
      // Tumbling spin slightly while juggled mid-air!
      ctx.rotate(d.wobble * 0.45);
    } else {
      ctx.rotate(d.wobble * 0.25);
    }

    if (d.kind === 'bot') {
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = flash ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.fillRect(-21, -76, 42, 50);
      ctx.strokeRect(-21, -76, 42, 50);
      ctx.fillStyle = flash ? '#fde047' : '#38bdf8';
      ctx.fillRect(-13, -63, 26, 9.5);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-13, -26, 26, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-9, -8, 18, 4);
    } else if (d.kind === 'heavy') {
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-25, -95, 50, 89, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#fde047' : '#f59e0b';
      ctx.fillRect(-23, -66, 46, 9.5);
      ctx.fillRect(-23, -43, 46, 9.5);
    } else {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-17, -9.5, 34, 9.5);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-5.5, -83, 11, 75);
      ctx.fillRect(-27, -60, 54, 8.5);
      ctx.fillStyle = flash ? '#ffffff' : '#b45309';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-16.5, -70, 33, 40, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = flash ? '#ef4444' : '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, -49.5, 8.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -49.5, 3.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : '#d97706';
      ctx.beginPath();
      ctx.arc(0, -83, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.stroke();
    }

    ctx.restore();

    if (!fading) {
      const barY = y - z - (d.kind === 'heavy' ? 112 : 108);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(x - 27, barY, 54, 6.8);
      const pct = Math.max(0, d.hp / d.maxHp);
      ctx.fillStyle = pct > 0.45 ? '#4ade80' : '#f87171';
      ctx.fillRect(x - 26, barY + 1, 52 * pct, 4.8);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.font = 'bold 9.8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x, barY - 4);
    }

    if (showHitboxes && !fading) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 27, y - z - 93, 54, 95);
    }
  }

  function pickFrameFromSeq(seq, progress) {
    if (!seq || seq.length === 0) return 'idle1';
    const idx = Math.min(seq.length - 1, Math.max(0, Math.floor(progress * seq.length)));
    return seq[idx];
  }

  function pickSpriteFrameKey() {
    const heroId = currentHero().id;
    const st = player.state;
    const p = player.stateDuration > 0 ? Math.min(0.999, player.stateTime / player.stateDuration) : 0;

    if (st === 'hurt') return pickFrameFromSeq(getHeroSeq(heroId, 'hurt'), p);
    if (st === 'ko') return pickFrameFromSeq(getHeroSeq(heroId, 'ko'), Math.min(0.999, p * 2.2));
    if (st === 'special') return pickFrameFromSeq(getHeroSeq(heroId, 'special'), p);
    if (st === 'light1' || st === 'light2' || st === 'light3' || st === 'light4') {
      return pickFrameFromSeq(getHeroSeq(heroId, 'atk1'), p);
    }
    if (st === 'light5' || st === 'heavy1' || st === 'heavy2' || st === 'heavy3') {
      return pickFrameFromSeq(getHeroSeq(heroId, 'atk2'), p);
    }
    if (st === 'air1') {
      const seq = getHeroSeq(heroId, 'atk1');
      return seq[Math.min(seq.length - 1, Math.floor(seq.length * 0.55))];
    }
    if (st === 'air2') {
      const seq = getHeroSeq(heroId, 'atk2');
      return seq[Math.min(seq.length - 1, Math.floor(seq.length * 0.55))];
    }
    if (player.z > 2) {
      return player.vz > 40 ? getHeroSeq(heroId, 'jump')[0] : getHeroSeq(heroId, 'fall')[0];
    }
    if (st === 'walk') {
      const seq = getHeroSeq(heroId, 'walk');
      const fps = seq.length >= 6 ? 2.4 : 1.0;
      const idx = Math.floor((player.walkCycle / Math.PI) * fps) % seq.length;
      return seq[idx];
    }
    const idleSeq = getHeroSeq(heroId, 'idle');
    const idleFps = idleSeq.length >= 4 ? 4.8 : 2.2;
    return idleSeq[Math.floor(worldTime * idleFps) % idleSeq.length];
  }

  function drawPlayer() {
    const hero = currentHero();
    const frameKey = pickSpriteFrameKey();
    const fallbackKey = getHeroSeq(hero.id, 'idle')[0];
    const img = spriteImages[hero.id]?.[frameKey] || spriteImages[hero.id]?.[fallbackKey];
    const meta = manifest?.[hero.id]?.[frameKey] || manifest?.[hero.id]?.[fallbackKey];
    if (!img || !meta) return;

    const x = player.x;
    const y = player.y;
    const z = player.z;

    const shScale = Math.max(0.4, 1 - z / 300);
    // Glowing P1 ring under the active controlled hero so you always know who you control
    ctx.save();
    ctx.strokeStyle = hero.accent;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(x, y + 2, (hero.id === 'spree' ? 62 : hero.id === 'remy' ? 34 : 38) * shScale, (hero.id === 'spree' ? 17 : 13) * shScale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(5, 8, 18, 0.56)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, (hero.id === 'spree' ? 56 : hero.id === 'remy' ? 28 : 32) * shScale, (hero.id === 'spree' ? 14 : 11) * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    let bobY = 0;
    let scaleX = 1;
    let scaleY = 1;
    let tilt = 0;

    if (player.landSquash > 0) {
      const k = Math.sin((player.landSquash / 0.16) * Math.PI);
      scaleX = 1 + k * 0.14;
      scaleY = 1 - k * 0.12;
    } else if (player.state === 'air2') {
      tilt = 0.28;
      scaleX = 1.06;
      scaleY = 0.94;
    } else if (player.state === 'light5' || player.state === 'heavy3') {
      const p = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      tilt = p > 0.18 ? -0.14 : 0.1;
      scaleX = p > 0.18 && p < 0.58 ? 1.14 : 1;
      scaleY = p > 0.18 && p < 0.58 ? 1.06 : 1;
    } else if (player.state === 'light2' || player.state === 'light4') {
      const p = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      tilt = p > 0.18 ? 0.08 : -0.06;
      scaleX = p > 0.18 && p < 0.5 ? 1.09 : 1;
    } else if (player.z > 2 && !ATTACK_STATES.has(player.state)) {
      scaleX = 0.96;
      scaleY = 1.05;
    } else if (player.state === 'walk') {
      const stride = Math.sin(player.walkCycle);
      bobY = -Math.abs(stride) * 7;
      tilt = stride * 0.035;
    } else if (ATTACK_STATES.has(player.state)) {
      const p = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      if (p < 0.22) {
        scaleX = 0.95;
        scaleY = 1.05;
      } else if (p < 0.55) {
        scaleX = 1.09;
        scaleY = 0.95;
      }
      if (hero.id === 'bodie' && player.state === 'special') {
        bobY = -10 - Math.sin(worldTime * 28) * 5;
        tilt = Math.sin(worldTime * 34) * 0.14;
      }
      if (hero.id === 'tj' && player.state === 'special') {
        scaleX = Math.cos(worldTime * 22) >= 0 ? 1.04 : -1.04;
      }
    }

    const baseScale = HERO_DRAW_SCALE[hero.id] || 0.95;
    const drawW = meta.w * baseScale;
    const drawH = meta.h * baseScale;
    const anchorX = meta.anchorX * baseScale;

    ctx.save();
    ctx.imageSmoothingEnabled = hero.id === 'spree' || hero.id === 'tj';
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(Math.round(x), Math.round(y - z + bobY));
    ctx.rotate(tilt * player.facing);
    ctx.scale(player.facing * scaleX, scaleY);

    if (player.swapFlash > 0 || player.state === 'special' || player.cancelBonus > 1) {
      ctx.shadowColor = player.cancelBonus > 1.2 ? '#f0abfc' : hero.accent;
      ctx.shadowBlur = player.state === 'special' ? 20 : 16;
    }

    ctx.drawImage(img, -anchorX, -drawH, drawW, drawH);
    ctx.restore();

    if (showHitboxes) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(x - 26, y - z - 110, 52, 112);

      const hb = getActiveHitbox();
      if (hb) {
        ctx.fillStyle = 'rgba(255, 93, 115, 0.22)';
        ctx.strokeStyle = '#ff5d73';
        ctx.lineWidth = 1.8;
        ctx.fillRect(hb.x0, hb.y0 - 102, hb.x1 - hb.x0, hb.y1 - hb.y0 + 102);
        ctx.strokeRect(hb.x0, hb.y0 - 102, hb.x1 - hb.x0, hb.y1 - hb.y0 + 102);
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
        ctx.roundRect(p.facing === 1 ? p.x - 64 : p.x - 24, py - 9.5, 88, 19, 9.5);
        ctx.fill();
      } else if (p.kind === 'chrono_spear') {
        ctx.translate(p.x, py);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#e0f2fe';
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(23, 0);
        ctx.lineTo(-17, -6.5);
        ctx.lineTo(-9.5, 0);
        ctx.lineTo(-17, 6.5);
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
        ctx.arc(-15, 0, 5.2, 0, Math.PI * 2);
        ctx.arc(15, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(p.x, py, 11.5, 4, 0, 0, Math.PI * 2);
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
        ctx.lineWidth = 3.8 * (1 - t) + 1;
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
        const r = 24 + ef.maxR * pulse;
        const g = ctx.createRadialGradient(ef.x, ef.y, r * 0.24, ef.x, ef.y, r);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.98)');
        g.addColorStop(0.32, 'rgba(30, 8, 60, 0.95)');
        g.addColorStop(0.58, 'rgba(147, 51, 234, 0.88)');
        g.addColorStop(0.82, 'rgba(192, 132, 252, 0.42)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.fill();

        for (let k = 0; k < 3; k++) {
          ctx.save();
          ctx.translate(ef.x, ef.y);
          ctx.rotate(k * 0.9 + worldTime * (k % 2 === 0 ? 5 : -6));
          ctx.strokeStyle = k === 0 ? 'rgba(243, 232, 255, 0.92)' : 'rgba(192, 132, 252, 0.78)';
          ctx.lineWidth = k === 0 ? 4 : 2.8;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * (0.72 + k * 0.14), r * (0.28 + k * 0.08), 0, 0, Math.PI * 1.45);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = '#04010a';
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, Math.max(8, r * 0.3), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (ef.kind === 'slash_arc') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5.5 * (1 - t * 0.6);
        ctx.beginPath();
        const start = ef.facing === 1 ? -0.9 : Math.PI - 0.9;
        ctx.arc(ef.x, ef.y, 42, start, start + 1.8);
        ctx.stroke();
      } else if (ef.kind === 'sweep') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(ef.x + ef.facing * 24, ef.y, 74, 17, 0, 0, Math.PI * 1.4);
        ctx.stroke();
      } else if (ef.kind === 'whirlwind') {
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3.8;
        for (let k = 0; k < 2; k++) {
          ctx.beginPath();
          ctx.ellipse(ef.x, ef.y, ef.r, 27, 0, worldTime * 15 + k * Math.PI, worldTime * 15 + k * Math.PI + 2.2);
          ctx.stroke();
        }
      } else if (ef.kind === 'vine') {
        const grow = Math.min(1, t * 3.5);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y);
        ctx.quadraticCurveTo(ef.x + 13, ef.y - ef.h * 0.5 * grow, ef.x - 4, ef.y - ef.h * grow);
        ctx.stroke();
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(ef.x + 5, ef.y);
        ctx.quadraticCurveTo(ef.x - 13, ef.y - ef.h * 0.45 * grow, ef.x + 9, ef.y - ef.h * 0.8 * grow);
        ctx.stroke();
      } else if (ef.kind === 'cyclone') {
        const cx = player.x;
        const cy = player.y - player.z - 48;
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3.8;
        for (let r = 0; r < 3; r++) {
          const rad = 40 + r * 21;
          ctx.beginPath();
          ctx.ellipse(cx, cy + (r - 1) * 17, rad, 13.5, 0, worldTime * 18 + r, worldTime * 18 + r + 3.8);
          ctx.stroke();
        }
      } else if (ef.kind === 'thrust') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 4.8 * (1 - t * 0.5);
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

  function drawAlly(ally) {
    const hero = HEROES[ally.heroIdx];
    const seq = ally.state === 'walk' ? getHeroSeq(hero.id, 'walk') : getHeroSeq(hero.id, 'idle');
    const rate = ally.state === 'walk' ? (seq.length >= 6 ? 2.2 : 1.0) : (seq.length >= 4 ? 4.4 : 2.1);
    const frameIdx =
      ally.state === 'walk'
        ? Math.floor((ally.walkCycle / Math.PI) * rate) % seq.length
        : Math.floor((worldTime + ally.phase) * rate) % seq.length;
    const frameKey = seq[frameIdx];
    const fallbackKey = getHeroSeq(hero.id, 'idle')[0];
    const img = spriteImages[hero.id]?.[frameKey] || spriteImages[hero.id]?.[fallbackKey];
    const meta = manifest?.[hero.id]?.[frameKey] || manifest?.[hero.id]?.[fallbackKey];
    if (!img || !meta) return;

    const x = ally.x;
    const y = ally.y;
    const baseScale = HERO_DRAW_SCALE[hero.id] || 0.95;
    const drawW = meta.w * baseScale;
    const drawH = meta.h * baseScale;
    const anchorX = meta.anchorX * baseScale;
    const bobY = ally.state === 'walk' ? -Math.abs(Math.sin(ally.walkCycle)) * 6 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(5, 8, 18, 0.48)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, hero.id === 'spree' ? 52 : hero.id === 'remy' ? 26 : 30, hero.id === 'spree' ? 13 : 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.imageSmoothingEnabled = hero.id === 'spree' || hero.id === 'tj';
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(Math.round(x), Math.round(y + bobY));
    ctx.scale(ally.facing, 1);
    ctx.drawImage(img, -anchorX, -drawH, drawW, drawH);
    ctx.restore();

    // Crisp subtle hero name tag + swap key above ally
    ctx.save();
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(11, 16, 32, 0.72)';
    const label = `[${ally.heroIdx + 1}] ${hero.name}`;
    const tw = ctx.measureText(label).width + 10;
    const ly = y - drawH - 12;
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, ly - 10, tw, 14, 4);
    ctx.fill();
    ctx.fillStyle = hero.accent;
    ctx.fillText(label, x, ly);
    ctx.restore();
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
      ...allies.map((a) => ({ y: a.y, draw: () => drawAlly(a) })),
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

    const mapW = 168;
    const mapH = 7.5;
    const mx = VIEW_W - mapW - 16;
    const my = 14;
    ctx.fillStyle = 'rgba(11, 16, 32, 0.72)';
    ctx.beginPath();
    ctx.roundRect(mx - 6, my - 5, mapW + 12, mapH + 10, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(mx, my, mapW, mapH);
    for (const d of dummies) {
      if (d.respawnTimer > 0) continue;
      ctx.fillStyle = '#f87171';
      ctx.fillRect(mx + (d.x / STAGE_WIDTH) * mapW - 2, my + 1, 4, mapH - 2);
    }
    for (const a of allies) {
      ctx.fillStyle = HEROES[a.heroIdx].accent;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(mx + (a.x / STAGE_WIDTH) * mapW - 2, my + 1, 4, mapH - 2);
    }
    ctx.globalAlpha = 1;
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
    else if (e.code === 'KeyP') togglePartyFollow();
    else if (e.code === 'KeyB') toggleHitboxes();
    else if (e.code === 'KeyR') resetDummies();
    else if (e.code === 'KeyM') toggleSound();
    else if (e.code === 'Escape') returnToRoster();
    else if (e.code >= 'Digit1' && e.code <= 'Digit5') switchHeroInGame(Number(e.code.slice(-1)) - 1);
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  function togglePartyFollow() {
    partyFollow = !partyFollow;
    btnParty.textContent = partyFollow ? 'Party: Follow' : 'Party: Stand';
    btnParty.classList.toggle('active', partyFollow);
    showCallout(partyFollow ? 'PARTY: FOLLOW IN FORMATION' : 'PARTY: HOLD POSITION', '#57d8ff');
  }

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
  btnParty.addEventListener('click', togglePartyFollow);
  btnHurt.addEventListener('click', () => triggerAction('hurt'));
  btnKo.addEventListener('click', () => triggerAction('ko'));
  btnHitboxes.addEventListener('click', toggleHitboxes);
  btnResetDummies.addEventListener('click', resetDummies);
  btnSound.addEventListener('click', toggleSound);
  btnRoster.addEventListener('click', returnToRoster);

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
  loadAssets().then(() => {
    buildRosterUI();
    requestAnimationFrame(frame);
  });
})();
