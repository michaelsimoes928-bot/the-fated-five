(function () {
  // Zoomed-out widescreen arcade beat 'em up viewport with deep multi-lane battlefield
  let currentLevelId = 'level1';
  let CURRENT_LEVEL = window.FATED_LEVELS?.level1 || null;
  const VIEW_W = 1360;
  const VIEW_H = 680;
  let STAGE_WIDTH = CURRENT_LEVEL?.stageWidth || 5400;
  let BOSS_ARENA_X = CURRENT_LEVEL?.bossArenaX || 3920;
  const LANE_MIN_Y = 348;
  const LANE_MAX_Y = 652;
  const LANE_MID_Y = Math.round((LANE_MIN_Y + LANE_MAX_Y) * 0.5);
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
    tj: 0.98,      // Tall, lean Gnoll Investigator
    bodie: 0.96,   // Medium
    remy: 0.68,    // Small-sized Halfling
  };

  const HEROES = window.FATED_HEROES;
  const audio = window.ArcadeAudio;
  // Debug/test surface (Hurt/KO buttons, hitboxes, __fatedDebug) only with ?debug in the URL
  const DEBUG = new URLSearchParams(window.location.search).has('debug');
  const MAX_REVIVES = 2;
  const SWAP_COOLDOWN = 3;

  // DOM Elements
  const selectScreen = document.getElementById('select-screen');
  const gameScreen = document.getElementById('game-screen');
  const stagePickerEl = document.getElementById('stage-picker');
  const selectEyebrowEl = document.getElementById('select-eyebrow');
  const selectSubtitleEl = document.getElementById('select-subtitle');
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
  const hudRevivesEl = document.getElementById('hud-revives');
  const hudSp = document.getElementById('hud-sp');
  const hudSpText = document.getElementById('hud-sp-text');
  const actionPipEls = Array.from(document.querySelectorAll('#action-pips .act-pip'));
  const comboBadge = document.getElementById('combo-badge');
  const comboRank = document.getElementById('combo-rank');
  const comboCount = document.getElementById('combo-count');
  const comboTimerFill = document.getElementById('combo-timer-fill');
  const comboChainEl = document.getElementById('combo-chain');
  const hudSwitcher = document.getElementById('hud-switcher');
  const moveCallout = document.getElementById('move-callout');
  const zoneCodeEl = document.getElementById('zone-code');
  const zoneNameEl = document.getElementById('zone-name');
  const goArrowEl = document.getElementById('go-arrow');
  const bossHudEl = document.getElementById('boss-hud');
  const bossPhaseEl = document.getElementById('boss-phase');
  const bossNameEl = document.getElementById('boss-name');
  const bossHpTextEl = document.getElementById('boss-hp-text');
  const bossHpFillEl = document.getElementById('boss-hp-fill');
  const victoryOverlayEl = document.getElementById('victory-overlay');
  const victorySlamEl = document.getElementById('victory-slam');
  const victorySlamSubEl = document.getElementById('victory-slam-sub');
  const victoryEyebrowEl = document.getElementById('victory-eyebrow');
  const victorySubEl = document.getElementById('victory-sub');
  const victoryStatsEl = document.getElementById('victory-stats');
  const btnNextStage = document.getElementById('btn-next-stage');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnVictoryRoster = document.getElementById('btn-victory-roster');
  const gameoverOverlayEl = document.getElementById('gameover-overlay');
  const gameoverSubEl = document.getElementById('gameover-sub');
  const gameoverStatsEl = document.getElementById('gameover-stats');
  const btnRetryStage = document.getElementById('btn-retry-stage');
  const btnGameoverRoster = document.getElementById('btn-gameover-roster');
  const cutsceneOverlayEl = document.getElementById('cutscene-overlay');
  const cutsceneDialogEl = document.getElementById('cutscene-dialog');
  const cutscenePortraitEl = document.getElementById('cutscene-portrait');
  const cutsceneSpeakerEl = document.getElementById('cutscene-speaker');
  const cutsceneTitleEl = document.getElementById('cutscene-title');
  const cutsceneStepEl = document.getElementById('cutscene-step');
  const cutsceneTextEl = document.getElementById('cutscene-text');
  const btnCutsceneNext = document.getElementById('btn-cutscene-next');
  const btnCutsceneSkip = document.getElementById('btn-cutscene-skip');

  function selectStage(levelId) {
    const lvl = window.FATED_LEVELS?.[levelId];
    if (!lvl) return;
    currentLevelId = levelId;
    CURRENT_LEVEL = lvl;
    STAGE_WIDTH = lvl.stageWidth || 5200;
    BOSS_ARENA_X = lvl.bossArenaX || 3840;
    if (selectEyebrowEl) selectEyebrowEl.textContent = `${lvl.code} · ${lvl.name}`;
    if (selectSubtitleEl) {
      selectSubtitleEl.textContent =
        levelId === 'level2'
          ? 'Cross the bizarre desert asteroid mining temple, battle warped time-duplicates of Doggins & defeat Lazarus'
          : 'Storm the interdimensional academy, dismantle the Corrupted Faculty Robots & confront Principal Lyra';
    }
    stagePickerEl?.querySelectorAll('.stage-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.level === levelId);
    });
  }

  const lblAtk1 = document.getElementById('lbl-atk1');
  const lblAtk2 = document.getElementById('lbl-atk2');
  const lblSpc = document.getElementById('lbl-spc');

  const btnParty = document.getElementById('btn-party');
  const btnHurt = document.getElementById('btn-hurt');
  const btnKo = document.getElementById('btn-ko');
  const btnHitboxes = document.getElementById('btn-hitboxes');
  const btnResetDummies = document.getElementById('btn-reset-dummies');
  const btnMusic = document.getElementById('btn-music');
  const btnSound = document.getElementById('btn-sound');
  const btnRoster = document.getElementById('btn-roster');
  if (!DEBUG) [btnHurt, btnKo, btnHitboxes].forEach((b) => b?.classList.add('debug-hidden'));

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

  // ===== FORCED LANDSCAPE =====
  // Must match the CSS rule in styles.css that rotates #app 90deg on portrait touch devices.
  const FORCED_LANDSCAPE_MQ = window.matchMedia
    ? window.matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 960px)')
    : null;
  function isForcedLandscape() {
    return !!(FORCED_LANDSCAPE_MQ && FORCED_LANDSCAPE_MQ.matches);
  }
  // Converts a pointer event into un-rotated stage-local coordinates.
  function stagePointFromEvent(e) {
    const rect = stageViewport.getBoundingClientRect();
    if (isForcedLandscape()) {
      // #app is rotated +90deg: stage x runs down the screen, stage y runs right-to-left.
      return { x: e.clientY - rect.top, y: rect.right - e.clientX };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  // Real orientation lock where the browser allows it (Android Chrome etc. — requires fullscreen
  // and a user gesture). iOS Safari has no lock API, so the CSS rotation fallback handles it.
  function requestLandscape() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (!coarse) return;
    const lock = () => {
      try {
        if (screen.orientation && typeof screen.orientation.lock === 'function') {
          const p = screen.orientation.lock('landscape');
          if (p && p.catch) p.catch(() => {});
        }
      } catch (_) {}
    };
    try {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!document.fullscreenElement && !document.webkitFullscreenElement && req) {
        const p = req.call(el, { navigationUI: 'hide' });
        if (p && p.then) { p.then(lock, lock); return; }
      }
    } catch (_) {}
    lock();
  }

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
    { ox: -128, oy: -94 },
    { ox: -256, oy: -58 },
    { ox: -112, oy: 94 },
    { ox: -244, oy: 66 },
  ];

  // Player Entity (5-hit light chain, 3-hit heavy chain, cancel & air-juggle state)
  const player = {
    heroIdx: 0,
    x: 360,
    y: LANE_MID_Y,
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
    swapCooldown: 0,
    landSquash: 0,
    stackedDups: [],          // Live stacked multiverse duplicates during Doggins 5-hit light combo
    stackedDupTimer: 0,
    stackedFinisherDups: [],
    pendingExtraHits: [],     // Scheduled multi-hit ticks (stacked finisher & Hyper Beam)
    chargeActive: false,      // Chargeable Heavy state (Doggins Magic Beam)
    chargeTime: 0,
    chargeTier: 0,
    heavyHeld: false,
    specialHeld: false,
    specialChargeCancelType: null,
    stratagemTargets: [],     // Enemy IDs currently highlighted while TJ holds Stratagem
    summonFired: false,
    poise: 100,               // Hidden Poise value (flinch resistance + continuous regen)
    maxPoise: 100,
    poiseRegen: 45,
    poiseBroken: false,
    koKeepHurt: false,        // Keep 'hurt' animation if HP hits 0 during hit-stun
    hitFlash: 0,
    lockedTarget: null,       // Active auto lock-on enemy for single-target ranged attacks
    lockRange: 0,
    maxCombo: 0,
    actionPips: 3,            // Pathfinder 2e 3-Action Economy pips (◆ ◆ ◆)
    actionPipTimer: 0,
    actionSynergyTimer: 0,
  };

  let allies = [];
  let summons = [];           // Autonomous fighting duplicates deployed by Doggins's Special
  const holoSpriteCache = {}; // Cached colored holographic canvases for Doggins duplicates
  let dummies = [];
  let pickups = [];           // +HP Med-Pack drops along the stage
  let projectiles = [];
  let enemyProjectiles = [];  // Enemy & Boss ranged bolts, detention beams, rift slashes & plasma
  let sigilHazards = [];      // Telegraphed floor dimensional sigils (Principal Lyra Phase 1)
  let particles = [];
  let effects = [];
  let floatTexts = [];
  let stars = [];
  let skyline = [];
  let nextEnemyId = 100;
  let stageState = {
    bossActivated: false,
    bossEnraged: false,
    bossDefeated: false,
    victoryCheer: false,
    victorySlamShown: false,
    victoryShown: false,
    victoryDelay: 0,
    kills: 0,
    startTime: 0,
    currentZone: 0,
    revives: MAX_REVIVES,
    gameOver: false,
  };
  const cutscene = {
    active: false,
    kind: 'intro',
    lines: [],
    index: 0,
    charIdx: 0,
    charTimer: 0,
    boss: null,
    targetCamX: 0,
    villainLineup: [],
    heroLineup: [],
  };

  function initScenery() {
    stars = [];
    skyline = [];
  }

  function createEnemy(opts) {
    const arch = CURRENT_LEVEL?.enemyArchetypes?.[opts.kind] || {};
    const isBoss = opts.kind === 'boss';
    return {
      id: opts.id,
      label: opts.label,
      kind: opts.kind,
      bossKind: arch.bossKind || (isBoss ? 'lyra' : null),
      spriteId: arch.spriteId || opts.kind,
      drawScale: arch.drawScale || 1.0,
      phase2Scale: arch.phase2Scale || 1.12,
      hoverHeight: arch.hoverHeight || 0,
      ringColor: arch.ringColor || '#c084fc',
      phase2RingColor: arch.phase2RingColor || '#f43f5e',
      shadowRx: arch.shadowRx || 30,
      shadowRy: arch.shadowRy || 9.5,
      phase2ShadowRx: arch.phase2ShadowRx || 66,
      phase2ShadowRy: arch.phase2ShadowRy || 18,
      minimapColor: arch.minimapColor || '#fb7185',
      x: opts.x,
      y: opts.y,
      z: 0,
      vx: 0,
      vz: 0,
      facing: -1,
      hp: opts.hp || arch.hp || 100,
      maxHp: opts.hp || arch.hp || 100,
      poise: opts.maxPoise || arch.maxPoise || 45,
      maxPoise: opts.maxPoise || arch.maxPoise || 45,
      poiseRegen: opts.poiseRegen || arch.poiseRegen || 20,
      phase2MaxPoise: arch.phase2MaxPoise || 155,
      phase2PoiseRegen: arch.phase2PoiseRegen || 68,
      poiseBroken: false,
      diedInHitstun: false,
      hitFlash: 0,
      lockedTarget: null,
      pendingHitscan: null,
      speed: opts.speed || arch.speed || 132,
      phase2Speed: arch.phase2Speed || 132,
      atkRange: opts.atkRange || arch.atkRange || 88,
      phase2AtkRange: arch.phase2AtkRange || 154,
      preferredRange: arch.preferredRange || 82,
      atkDamage: opts.atkDamage || arch.atkDamage || 10,
      phase2AtkDamage: arch.phase2AtkDamage || 20,
      windupDur: opts.windupDur || arch.windupDur || 0.48,
      strikeDur: arch.strikeDur || 0.24,
      recoverDur: opts.recoverDur || arch.recoverDur || 0.62,
      isRanged: !!arch.isRanged,
      isSupport: !!arch.isSupport,
      heavyArmor: !!arch.heavyArmor,
      shieldAmount: arch.shieldAmount || 42,
      shieldCd: arch.shieldCd || 6.2,
      projColor: arch.projColor || '#a855f7',
      projCore: arch.projCore || '#fde047',
      projSpeed: arch.projSpeed || 380,
      projKind: arch.projKind || 'rune_bolt',
      aiState: 'idle',
      aiTimer: 0,
      attackCd: 0.55 + (opts.id % 4) * 0.22,
      supportCd: 1.8 + (opts.id % 3) * 0.7,
      attackHitDone: false,
      attackPattern: 'strike',
      attackCount: 0,
      flankSide: opts.id % 2 === 0 ? 1 : -1,
      laneBias: ((opts.id % 3) - 1) * 18,
      aggroed: false,
      dropsHeal: !!opts.dropsHeal,
      dead: false,
      deathFade: 0,
      hurtTimer: 0,
      downTimer: 0,
      wobble: 0,
      respawnTimer: 0,
      spiked: false,
      snareTimer: 0,
      shieldHp: 0,
      shieldMax: 0,
      shieldTimer: 0,
      stratagemMarked: false,
      stratagemTimer: 0,
      walkPhase: opts.id * 0.9,
      chargeTargetX: 0,
      bossPhase: isBoss ? 1 : 0,
      phaseTransTimer: 0,
      mechDropZ: 0,
    };
  }

  function spawnDummies() {
    nextEnemyId = 100;
    pickups = [];
    enemyProjectiles = [];
    sigilHazards = [];
    player.actionPips = 3;
    player.actionPipTimer = 0;
    player.actionSynergyTimer = 0;
    stageState = {
      bossActivated: false,
      bossEnraged: false,
      bossDefeated: false,
      victoryCheer: false,
      victorySlamShown: false,
      victoryShown: false,
      victoryDelay: 0,
      kills: 0,
      startTime: worldTime,
      currentZone: 0,
      revives: MAX_REVIVES,
      gameOver: false,
    };
    victorySlamEl?.classList.add('hidden');
    victorySlamEl?.classList.remove('slam-active');
    bossHudEl?.classList.add('hidden');
    bossHudEl?.classList.remove('enraged');
    goArrowEl?.classList.add('hidden');
    victoryOverlayEl?.classList.add('hidden');
    gameoverOverlayEl?.classList.add('hidden');

    const spawns = CURRENT_LEVEL?.enemySpawns || [];
    dummies = spawns.map((s) => createEnemy(s));
  }

  function currentHero() {
    return HEROES[player.heroIdx];
  }

  // ===== SPRITE LOADING (LOADS ALL HEROES, CORRUPTED FACULTY ROBOTS & BOSS PHASES) =====
  async function loadAssets() {
    if (window.FATED_EMBEDDED_MANIFEST) {
      manifest = window.FATED_EMBEDDED_MANIFEST;
    } else {
      const res = await fetch('./sprites/manifest.json');
      manifest = await res.json();
    }
    const promises = [];
    for (const [entityId, entries] of Object.entries(manifest || {})) {
      spriteImages[entityId] = {};
      for (const [anim, entry] of Object.entries(entries || {})) {
        if (anim.startsWith('_') || !entry?.src) continue;
        const img = new Image();
        const p = new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        const src = entry.src;
        img.src = src.startsWith('data:') ? src : (src.startsWith('/') ? `.${src}` : src);
        spriteImages[entityId][anim] = img;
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

    const heavyKeyLabel = hero.chargeableHeavy ? 'Hold K · Charge Beam' : 'K×3 · Heavy Chain';
    const specialKeyLabel =
      hero.specialKind === 'stratagem'
        ? 'Hold L · Highlight Foes'
        : hero.chargeableSpecial
        ? 'Hold L · Charge & Throw'
        : 'L · Super Cancel';
    detailMoves.innerHTML = `
      <div class="move-pill">
        <div class="move-pill-key">J×5 · Light Chain</div>
        <div class="move-pill-name">${hero.moves.light1.name} → ${hero.moves.light5.name}</div>
      </div>
      <div class="move-pill">
        <div class="move-pill-key">${heavyKeyLabel}</div>
        <div class="move-pill-name">${hero.moves.heavy1.name} → ${hero.moves.heavy3.name}</div>
      </div>
      <div class="move-pill">
        <div class="move-pill-key">${specialKeyLabel}</div>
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
      lblAtk1.textContent = hero.moves[nextL].name;

      if (hero.chargeableHeavy) {
        if (player.state === 'charging') {
          lblAtk2.textContent =
            player.chargeTier >= 2 ? 'MAX HYPER!' : player.chargeTier === 1 ? 'MEGA READY!' : 'CHARGING...';
        } else {
          lblAtk2.textContent = 'Hold: Magic Beam';
        }
      } else {
        const hIdx = HEAVY_CHAIN.indexOf(player.state);
        const nextH =
          hIdx >= 0 && hIdx < HEAVY_CHAIN.length - 1
            ? HEAVY_CHAIN[hIdx + 1]
            : player.chainWindow > 0 && player.heavyStep > 0 && player.heavyStep < HEAVY_CHAIN.length
            ? HEAVY_CHAIN[player.heavyStep]
            : 'heavy1';
        lblAtk2.textContent = hero.moves[nextH].name;
      }
    }
    if (hero.specialKind === 'stratagem') {
      if (player.state === 'special_charging') {
        const n = player.stratagemTargets.length;
        lblSpc.textContent = n > 0 ? `LOCK ×${n} · RELEASE` : 'JUDGING...';
      } else {
        lblSpc.textContent = 'Hold: Stratagem';
      }
    } else if (hero.chargeableSpecial && hero.specialKind === 'drain_vines') {
      if (player.state === 'special_charging') {
        lblSpc.textContent =
          player.chargeTier >= 2 ? 'MAX DRAIN!' : player.chargeTier === 1 ? 'LV.2 · DRAIN!' : 'CHARGING...';
      } else {
        lblSpc.textContent = 'Hold: Drain Vines';
      }
    } else if (hero.chargeableSpecial && hero.specialKind === 'erratta_cannon') {
      if (player.state === 'special_charging') {
        lblSpc.textContent =
          player.chargeTier >= 2 ? 'MAX CHAOS!' : player.chargeTier === 1 ? 'LV.2 · BLAST!' : 'CHARGING...';
      } else {
        lblSpc.textContent = 'Hold: Erratta';
      }
    } else if (hero.chargeableSpecial) {
      if (player.state === 'special_charging') {
        lblSpc.textContent =
          player.chargeTier >= 2 ? 'MAX · RELEASE!' : player.chargeTier === 1 ? 'CHARGED · THROW' : 'CHARGING...';
      } else {
        lblSpc.textContent = 'Hold: Black Hole';
      }
    } else {
      lblSpc.textContent = hero.moves.special.name;
    }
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
    if (hudRevivesEl) {
      const left = Math.max(0, stageState.revives);
      hudRevivesEl.textContent = `REVIVES ${'\u2665'.repeat(left)}${'\u2661'.repeat(Math.max(0, MAX_REVIVES - left))}`;
    }
    hudSwitcher.querySelectorAll('.switch-pill').forEach((pill, i) => {
      pill.classList.toggle('cooldown', player.swapCooldown > 0 && i !== player.heroIdx);
    });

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
    if (actionPipEls && actionPipEls.length) {
      const synergy = player.actionSynergyTimer > 0;
      actionPipEls.forEach((pip, idx) => {
        pip.classList.toggle('ready', !synergy && idx < player.actionPips);
        pip.classList.toggle('synergy', synergy);
      });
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

  function clearChargeAndStack(withSparkle = false) {
    if (withSparkle && player.stackedDups.length > 0) {
      spawnBurst(player.x - player.facing * 28, player.y - player.z - 62, '#c084fc', 10, 130);
    }
    player.stackedDups = [];
    player.stackedDupTimer = 0;
    player.stackedFinisherDups = [];
    player.chargeActive = false;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.heavyHeld = false;
    player.specialHeld = false;
    player.specialChargeCancelType = null;
    player.stratagemTargets = [];
    diamondButtons.attack2?.classList.remove('pressed');
    diamondButtons.special?.classList.remove('pressed');
  }

  function startGame(idx, levelId) {
    if (levelId) selectStage(levelId);
    requestLandscape();
    audio.confirm();
    selectedIdx = idx;
    player.heroIdx = idx;
    const hero = currentHero();
    player.x = 360;
    player.y = LANE_MID_Y;
    player.z = 0;
    player.vx = 0;
    player.vy = 0;
    player.vz = 0;
    player.facing = 1;
    player.hp = hero.maxHp;
    player.maxHp = hero.maxHp;
    player.maxPoise = hero.maxPoise || 50;
    player.poise = player.maxPoise;
    player.poiseRegen = hero.poiseRegen || 22;
    player.poiseBroken = false;
    player.koKeepHurt = false;
    player.hitFlash = 0;
    player.lockedTarget = null;
    player.lockRange = 0;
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
    player.pendingExtraHits = [];
    player.summonFired = false;
    player.maxCombo = 0;
    player.swapCooldown = 0;
    clearChargeAndStack(false);
    cameraX = 0;
    summons = [];
    projectiles = [];
    particles = [];
    effects = [];
    floatTexts = [];
    cutscene.active = false;
    cutsceneOverlayEl?.classList.add('hidden');
    victorySlamEl?.classList.add('hidden');
    victorySlamEl?.classList.remove('slam-active');
    gameScreen.classList.remove('in-cutscene');
    resetJoystick();
    spawnAllies();
    spawnDummies();
    syncHudToHero();
    updateStageHud();

    selectScreen.classList.remove('active');
    gameScreen.classList.add('active');
    mode = 'play';
    audio.playTrack(CURRENT_LEVEL?.stageTrack || 'stage');
    const stgLabel = CURRENT_LEVEL ? `${CURRENT_LEVEL.code} · ${CURRENT_LEVEL.name}` : 'THE FATED FIVE';
    showCallout(`${stgLabel} — CONTROLLING ${hero.name}!`, hero.accent);
  }

  function returnToRoster() {
    gameoverOverlayEl?.classList.add('hidden');
    audio.select();
    audio.playTrack('select');
    cutscene.active = false;
    cutsceneOverlayEl?.classList.add('hidden');
    victorySlamEl?.classList.add('hidden');
    victorySlamEl?.classList.remove('slam-active');
    gameScreen.classList.remove('in-cutscene');
    resetJoystick();
    clearChargeAndStack(false);
    mode = 'select';
    selectHeroCard(player.heroIdx);
    gameScreen.classList.remove('active');
    selectScreen.classList.add('active');
  }

  function switchHeroInGame(idx) {
    if (idx < 0 || idx >= HEROES.length || idx === player.heroIdx) return;
    if (stageState.gameOver || player.state === 'ko') return;
    if (player.swapCooldown > 0) {
      addFloatText(player.x, player.y - player.z - 118, `SWAP IN ${player.swapCooldown.toFixed(1)}s`, '#94a3b8');
      return;
    }
    // Swapping is a tactical choice, not a heal: HP/poise carry over as percentages.
    const hpPct = player.maxHp > 0 ? player.hp / player.maxHp : 1;
    const poisePct = player.maxPoise > 0 ? player.poise / player.maxPoise : 1;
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
    player.hp = Math.max(1, Math.round(hero.maxHp * hpPct));
    player.maxPoise = hero.maxPoise || 50;
    player.poise = player.maxPoise * poisePct;
    player.poiseRegen = hero.poiseRegen || 22;
    player.koKeepHurt = false;
    player.lockedTarget = null;
    player.lockRange = 0;
    player.swapCooldown = SWAP_COOLDOWN;
    player.z = 0;
    player.vz = 0;
    player.state = 'idle';
    player.stateTime = 0;
    player.lightStep = 0;
    player.heavyStep = 0;
    player.chainWindow = 0;
    player.bufferedAction = null;
    player.swapFlash = 0.28;
    clearChargeAndStack(true);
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
    const { x: px, y: py } = stagePointFromEvent(e);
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
    if (mode !== 'play' || cutscene.active) return;
    if (e.target.closest('.diamond-pad')) return;
    if (joystick.active) return;

    const pt = stagePointFromEvent(e);
    joystick.active = true;
    joystick.pointerId = e.pointerId;
    joystick.originX = pt.x;
    joystick.originY = pt.y;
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

  // ===== COMBO, CANCEL & INPUT BUFFER ENGINE (5-HIT LIGHT, 3-HIT HEAVY / CHARGEABLE) =====
  function resolveCancelMove(action) {
    const hero = currentHero();
    const st = player.state;
    const isAttacking = ATTACK_STATES.has(st);
    const isCharging = st === 'charging' || st === 'special_charging';
    const curMove = isAttacking ? hero.moves[st] : null;
    const pastCancel = !isAttacking || (curMove && player.stateTime >= (curMove.cancelStart ?? curMove.duration * 0.65));

    if (st === 'hurt' || st === 'ko') return null;

    // JUMP / JUMP CANCEL from Launchers (light5 or heavy3) or out of beam charge!
    if (action === 'jump') {
      if (st === 'special_charging') return null;
      if (player.z > 0.5) return null;
      if (!isAttacking) return { moveKey: 'jump', cancelType: null };
      if (curMove?.jumpCancelable && pastCancel) {
        return { moveKey: 'jump', cancelType: 'JUMP CANCEL' };
      }
      return null;
    }

    // SPECIAL / SUPER CANCEL from any light, heavy, air move, or beam charge!
    if (action === 'special') {
      if (st === 'special_charging') return null;
      if (player.sp < 25) return { blockedReason: 'CHARGING...' };
      const targetKey = hero.chargeableSpecial ? 'special_charge_start' : 'special';
      if (!isAttacking) return { moveKey: targetKey, cancelType: null };
      if (st !== 'special' && pastCancel) {
        return { moveKey: targetKey, cancelType: 'SUPER CANCEL' };
      }
      return null;
    }

    if (isCharging) return null;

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

    // GROUND HEAVY ATTACK -> Chargeable Heavy OR 3-HIT HEAVY COMBO CHAIN + LINK CANCEL from ANY light1..light5!
    if (action === 'attack2') {
      if (hero.chargeableHeavy) {
        if (!isAttacking) return { moveKey: 'charge_start', cancelType: null };
        if (LIGHT_CHAIN.includes(st) && pastCancel) return { moveKey: 'charge_start', cancelType: 'LINK CANCEL' };
        return null;
      }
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

  function enterBeamCharge(cancelType = null) {
    const hero = currentHero();
    player.state = 'charging';
    player.stateTime = 0;
    player.stateDuration = 2.4;
    player.chargeActive = true;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.lightStep = 0;
    player.heavyStep = 0;
    player.chainWindow = 0;
    player.vx *= 0.25;
    player.vy = 0;
    if (cancelType === 'LINK CANCEL') {
      player.cancelBonus = 1.15;
      audio.cancelFlash(false);
      addFloatText(player.x, player.y - player.z - 122, 'LINK CHARGE!', '#38bdf8');
    } else {
      player.cancelBonus = 1;
    }
    diamondButtons.attack2?.classList.add('pressed');
    audio.chargePulse(0);
    effects.push({ kind: 'ring', x: player.x, y: player.y - 62, r: 44, maxR: 12, color: '#c084fc', life: 0.26, maxLife: 0.26 });
    showCallout(`${hero.name}: CHARGING MAGIC BEAM...`, hero.accent);
    updateHudBars();
  }

  function releaseChargedBeam() {
    if (player.state !== 'charging') return;
    const hero = currentHero();
    const tier = player.chargeTime >= 0.92 ? 3 : player.chargeTime >= 0.42 ? 2 : 1;
    const moveKey = tier === 3 ? 'heavy3' : tier === 2 ? 'heavy2' : 'heavy1';
    const cancelType = tier === 3 ? 'MAX CHARGE' : tier === 2 ? 'CHARGED' : null;
    player.chargeActive = false;
    player.chargeTime = 0;
    player.chargeTier = 0;
    diamondButtons.attack2?.classList.remove('pressed');
    audio.hyperBeam(tier - 1);
    executeResolvedAction('attack2', { moveKey, cancelType });
  }

  function startHeavyHold() {
    if (mode !== 'play') return;
    const hero = currentHero();
    if (hero.chargeableHeavy && player.z <= 6) {
      player.heavyHeld = true;
      const resolved = resolveCancelMove('attack2');
      if (resolved?.moveKey === 'charge_start') {
        player.bufferedAction = null;
        enterBeamCharge(resolved.cancelType);
      } else if (ATTACK_STATES.has(player.state)) {
        player.bufferedAction = { action: 'attack2', timer: 0.28 };
      }
      return;
    }
    triggerAction('attack2');
  }

  function releaseHeavyHold() {
    player.heavyHeld = false;
    if (mode === 'play' && player.state === 'charging') {
      releaseChargedBeam();
    }
  }

  function pickNextStratagemTarget() {
    const existing = new Set(player.stratagemTargets);
    const candidates = dummies
      .filter((d) => d.respawnTimer <= 0 && !existing.has(d.id))
      .map((d) => {
        const dx = d.x - player.x;
        const dy = d.y - player.y;
        const inFront = dx * player.facing >= -40;
        // Prefer targets in front of TJ first, sorted by distance
        const score = Math.hypot(dx, dy * 1.4) + (inFront ? 0 : 420);
        return { d, score };
      })
      .sort((a, b) => a.score - b.score);

    if (candidates.length === 0) return null;
    const picked = candidates[0].d;
    player.stratagemTargets.push(picked.id);
    const count = player.stratagemTargets.length;
    audio.stratagemLock(count);
    effects.push({ kind: 'ring', x: picked.x, y: picked.y - picked.z - 54, r: 46, maxR: 12, color: '#fde047', life: 0.28, maxLife: 0.28 });
    spawnBurst(picked.x, picked.y - picked.z - 54, '#fbbf24', 10, 145);
    addFloatText(picked.x, picked.y - picked.z - 104, `TARGET #${count}`, '#fde047');
    return picked;
  }

  function enterSpecialCharge(cancelType = null) {
    const hero = currentHero();
    player.sp = Math.max(0, player.sp - 25);
    player.state = 'special_charging';
    player.stateTime = 0;
    player.stateDuration = hero.specialKind === 'stratagem' ? 2.4 : 2.8;
    player.chargeActive = true;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.specialChargeCancelType = cancelType || null;
    player.stratagemTargets = [];
    player.lightStep = 0;
    player.heavyStep = 0;
    player.chainWindow = 0;
    player.vx *= 0.25;
    player.vy = 0;

    if (cancelType === 'SUPER CANCEL') {
      player.cancelBonus = 1.25;
      audio.cancelFlash(true);
      effects.push({ kind: 'ring', x: player.x, y: player.y - player.z - 64, r: 12, maxR: 112, color: '#e879f9', life: 0.34, maxLife: 0.34 });
      addFloatText(player.x, player.y - player.z - 134, 'SUPER CANCEL!', '#f0abfc');
      hitstop = Math.max(hitstop, 0.06);
    } else {
      player.cancelBonus = 1;
    }

    diamondButtons.special?.classList.add('pressed');

    if (hero.specialKind === 'stratagem') {
      const first = pickNextStratagemTarget();
      if (first && Math.abs(first.x - player.x) > 12) {
        player.facing = first.x >= player.x ? 1 : -1;
      }
      effects.push({ kind: 'ring', x: player.x, y: player.y - player.z - 72, r: 14, maxR: 58, color: '#fde047', life: 0.28, maxLife: 0.28 });
      showCallout(`${hero.name}: DEVISE A STRATAGEM — HOLD TO HIGHLIGHT MORE!`, '#fde047');
    } else if (hero.specialKind === 'drain_vines') {
      audio.chargePulse(0);
      effects.push({ kind: 'ring', x: player.x, y: player.y - player.z - 54, r: 58, maxR: 12, color: '#4ade80', life: 0.28, maxLife: 0.28 });
      spawnBurst(player.x, player.y - player.z - 46, '#4ade80', 10, 140);
      showCallout(`${hero.name}: CHANNELING SIPHONING BRAMBLE... (RELEASE TO DRAIN & HEAL!)`, '#4ade80');
    } else if (hero.specialKind === 'erratta_cannon') {
      audio.chargePulse(0);
      const mx = player.x + player.facing * 52;
      const my = player.y - player.z - 42;
      effects.push({ kind: 'ring', x: mx, y: my, r: 44, maxR: 10, color: '#fbbf24', life: 0.26, maxLife: 0.26 });
      spawnBurst(mx, my, '#f97316', 6, 120);
      spawnBurst(mx, my, '#38bdf8', 6, 120);
      showCallout(`${hero.name}: CHARGING ERRATTA CANNON... (RELEASE FOR ELEMENTAL CONE!)`, '#fbbf24');
    } else {
      audio.chargePulse(0);
      const ox = player.x + player.facing * 88;
      const oy = player.y - player.z - 82;
      effects.push({ kind: 'ring', x: ox, y: oy, r: 52, maxR: 10, color: '#c084fc', life: 0.26, maxLife: 0.26 });
      showCallout(`${hero.name}: CHARGING BLACK HOLE... (RELEASE TO THROW!)`, '#c084fc');
    }
    updateActionLabels();
    updateHudBars();
  }

  function releaseErrattaCannon() {
    if (player.state !== 'special_charging') return;
    const hero = currentHero();
    const move = hero.moves.special;
    const maxCharge = move?.maxChargeTime || 1.3;
    const ratio = Math.max(0, Math.min(1, player.chargeTime / maxCharge));
    const tier = ratio >= 0.94 ? 2 : ratio >= 0.44 ? 1 : 0;
    const f = player.facing;
    const cancelType = player.specialChargeCancelType;

    player.chargeActive = false;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.specialChargeCancelType = null;
    diamondButtons.special?.classList.remove('pressed');

    if (player.comboTimer <= 0) player.chainHistory = [];
    player.chainHistory.push(move.name);
    if (player.chainHistory.length > 8) player.chainHistory.shift();

    player.state = 'special';
    player.stateTime = 0;
    player.stateDuration = move?.duration || 0.72;
    player.moveHitSet = new Set();
    player.hasHitThisMove = false;
    player.projectileFired = true;
    player.barrageFired = true;
    player.vx = -f * (68 + ratio * 64);

    // Tier 0 (Tap): 5 elemental shots | Tier 1 (Charged): 9 shots | Tier 2 (MAX): 13-shot Super Elemental Cone!
    const count = tier === 2 ? 13 : tier === 1 ? 9 : 5;
    const halfSpread = tier === 2 ? 0.50 : tier === 1 ? 0.40 : 0.28;
    const coneRange = 430 + ratio * 300;
    const elems = [
      { kind: 'elem_fire', color: '#f97316', speed: 840, dmg: 16, r: 22 },
      { kind: 'elem_ice', color: '#38bdf8', speed: 940, dmg: 15, r: 20 },
      { kind: 'elem_lightning', color: '#fde047', speed: 1060, dmg: 17, r: 20 },
      { kind: 'elem_acid', color: '#4ade80', speed: 790, dmg: 16, r: 22 },
      { kind: 'elem_arcane', color: '#c084fc', speed: 960, dmg: 17, r: 22 },
    ];

    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const ang = frac * halfSpread;
      const e = elems[i % elems.length];
      const isCenter = Math.abs(frac) < 0.16;
      const spd = e.speed * (0.94 + ratio * 0.22);
      const dmg = Math.round((e.dmg + ratio * 11 + (isCenter ? 5 : 0)) * player.cancelBonus);
      projectiles.push({
        kind: e.kind,
        ownerId: hero.id,
        x: player.x + f * (52 + (i % 3) * 10),
        y: player.y + ang * 30,
        z: player.z + 38 + ((i % 3) - 1) * 7,
        vx: f * Math.cos(ang) * spd,
        vy: Math.sin(ang) * (spd * 0.46),
        vz: 0,
        traveled: 0,
        range: coneRange,
        damage: dmg,
        radius: e.r + (tier === 2 ? 4 : 0),
        color: e.color,
        pierce: tier === 2 || e.kind === 'elem_lightning' || e.kind === 'elem_ice',
        heavy: tier >= 1 || isCenter,
        finisher: tier === 2 && isCenter,
        launchZ: isCenter || tier === 2 ? (220 + ratio * 170) : 0,
        facing: f,
        hitSet: new Set(),
        spin: i * 0.7,
      });
    }

    audio.attack('erratta_cannon');
    const bx = player.x + f * 64;
    const by = player.y - player.z - 42;
    effects.push({ kind: 'starburst', x: bx, y: by, r: 16, maxR: 84 + ratio * 46, color: '#fef08a', life: 0.36, maxLife: 0.36 });
    effects.push({ kind: 'ring', x: bx, y: by, r: 12, maxR: 72 + ratio * 48, color: '#f97316', life: 0.34, maxLife: 0.34 });
    effects.push({ kind: 'ring', x: bx, y: by, r: 10, maxR: 60 + ratio * 40, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
    spawnBurst(bx, by, '#f97316', 10 + tier * 5, 220 + ratio * 60);
    spawnBurst(bx, by, '#38bdf8', 10 + tier * 5, 220 + ratio * 60);
    spawnBurst(bx, by, '#4ade80', 8 + tier * 4, 210 + ratio * 60);
    spawnBurst(bx, by, '#fde047', 8 + tier * 4, 230 + ratio * 60);
    shake(0.22 + ratio * 0.16, 6.2 + ratio * 4.2);

    const tierLabel = tier === 2 ? 'MAX SUPER ERRATTA CANNON!' : tier === 1 ? 'CHARGED ERRATTA CONE!' : 'ERRATTA CANNON!';
    const prefix = cancelType === 'SUPER CANCEL' ? 'SUPER CANCEL · ' : '';
    addFloatText(player.x, player.y - player.z - 122, tier === 2 ? 'MAX CHAOS BLAST!' : `CONE ×${count}!`, tier === 2 ? '#fde047' : '#fb923c');
    showCallout(`${prefix}${hero.name}: ${tierLabel}`, tier === 2 ? '#fde047' : hero.accent);
    updateActionLabels();
    updateHudBars();
  }

  function releaseDrainVines() {
    if (player.state !== 'special_charging') return;
    const hero = currentHero();
    const move = hero.moves.special;
    const maxCharge = move?.maxChargeTime || 1.3;
    const ratio = Math.max(0, Math.min(1, player.chargeTime / maxCharge));
    const cancelType = player.specialChargeCancelType;

    player.chargeActive = false;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.specialChargeCancelType = null;
    diamondButtons.special?.classList.remove('pressed');

    if (player.comboTimer <= 0) player.chainHistory = [];
    player.chainHistory.push(move.name);
    if (player.chainHistory.length > 8) player.chainHistory.shift();

    player.state = 'special';
    player.stateTime = 0;
    player.stateDuration = move?.duration || 0.76;
    player.moveHitSet = new Set();
    player.hasHitThisMove = false;
    player.projectileFired = true;
    player.barrageFired = true;
    player.vx = 0;

    const aoeRadius = 175 + ratio * 155;
    const aoeDepth = 95 + ratio * 55;
    const dmg = Math.round((24 + ratio * 28) * player.cancelBonus);
    const drainFraction = 0.48 + ratio * 0.22;

    // Erupt radial ring of thorny emerald vines around Bodie!
    const vineCount = 8 + Math.round(ratio * 8);
    for (let i = 0; i < vineCount; i++) {
      const ang = (i / vineCount) * Math.PI * 2;
      const dist = aoeRadius * (0.48 + (i % 2) * 0.36);
      effects.push({
        kind: 'vine',
        x: player.x + Math.cos(ang) * dist,
        y: Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, player.y + Math.sin(ang) * (aoeDepth * 0.65))),
        h: 64 + ratio * 44 + (i % 3) * 14,
        color: i % 3 === 0 ? '#86efac' : '#22c55e',
        life: 0.62,
        maxLife: 0.62,
        delay: (i % 4) * 0.03,
      });
    }
    effects.push({ kind: 'ring', x: player.x, y: player.y - 24, r: 22, maxR: aoeRadius, color: ratio >= 0.92 ? '#fde047' : '#4ade80', life: 0.48, maxLife: 0.48 });
    effects.push({ kind: 'ring', x: player.x, y: player.y - 24, r: 12, maxR: aoeRadius * 0.72, color: '#86efac', life: 0.38, maxLife: 0.38 });
    spawnBurst(player.x, player.y - 52, '#4ade80', 18 + Math.round(ratio * 16), 210 + ratio * 80);

    let hitCount = 0;
    let totalDrainRaw = 0;
    for (const d of dummies) {
      if (d.respawnTimer > 0) continue;
      const dx = d.x - player.x;
      const dy = d.y - player.y;
      const norm = Math.hypot(dx / aoeRadius, dy / aoeDepth);
      if (norm <= 1.05) {
        hitCount++;
        const outDir = Math.abs(dx) > 6 ? (dx >= 0 ? 1 : -1) : player.facing;
        applyHitToDummy(d, dmg, 130 + ratio * 150, outDir, {
          heroId: 'bodie',
          heavy: ratio >= 0.42,
          finisher: ratio >= 0.9,
          launchZ: ratio >= 0.42 ? 190 + ratio * 175 : 0,
          color: '#4ade80',
          mult: 1,
        });
        totalDrainRaw += Math.max(8, Math.round(dmg * drainFraction));

        // Spawn glowing green life-drain orbs curving from enemy back into Bodie!
        const orbCount = ratio >= 0.9 ? 4 : 3;
        for (let k = 0; k < orbCount; k++) {
          effects.push({
            kind: 'drain_orb',
            sx: d.x + (Math.random() - 0.5) * 24,
            sy: d.y - d.z - 56 + (Math.random() - 0.5) * 24,
            tx: player.x,
            ty: player.y - player.z - 64,
            arc: (k % 2 === 0 ? -1 : 1) * (36 + Math.random() * 34),
            color: k === 0 ? '#fde047' : '#4ade80',
            life: 0.46 + k * 0.06,
            maxLife: 0.46 + k * 0.06,
            delay: k * 0.04,
          });
        }
      }
    }

    const beforeHp = player.hp;
    if (totalDrainRaw > 0) {
      player.hp = Math.min(player.maxHp, player.hp + totalDrainRaw);
    }
    const actualHealed = Math.round(player.hp - beforeHp);

    audio.lifeDrain(hitCount > 0);
    shake(0.22 + ratio * 0.16, 5.5 + ratio * 4.5);

    if (hitCount > 0) {
      effects.push({ kind: 'heal_pillar', x: player.x, y: player.y, r: 42 + ratio * 18, life: 0.64, maxLife: 0.64 });
      spawnBurst(player.x, player.y - 64, '#86efac', 16, 170);
      spawnBurst(player.x, player.y - 64, '#fde047', 10, 140);
      const healLabel = actualHealed > 0 ? `+${actualHealed} HP HEAL!` : `DRAINED ×${hitCount} (FULL HP)`;
      addFloatText(player.x, player.y - player.z - 142, healLabel, '#4ade80');
      const prefix = cancelType === 'SUPER CANCEL' ? 'SUPER CANCEL · ' : '';
      const tierTxt = ratio >= 0.92 ? 'MAX SIPHONING BRAMBLE' : ratio >= 0.44 ? 'CHARGED SIPHONING BRAMBLE' : 'SIPHONING BRAMBLE';
      showCallout(`${prefix}${hero.name}: ${tierTxt} (${actualHealed > 0 ? `+${actualHealed} HP` : `${hitCount} DRAINED`})!`, '#4ade80');
    } else {
      addFloatText(player.x, player.y - player.z - 134, 'BRAMBLE BURST!', '#4ade80');
      showCallout(`${hero.name}: SIPHONING BRAMBLE!`, '#4ade80');
    }

    updateActionLabels();
    updateHudBars();
  }

  function releaseStratagem() {
    if (player.state !== 'special_charging') return;
    const hero = currentHero();
    const move = hero.moves.special;
    const cancelType = player.specialChargeCancelType;
    const lockedIds = [...player.stratagemTargets];

    player.chargeActive = false;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.specialChargeCancelType = null;
    player.stratagemTargets = [];
    diamondButtons.special?.classList.remove('pressed');

    if (player.comboTimer <= 0) player.chainHistory = [];
    player.chainHistory.push(move.name);
    if (player.chainHistory.length > 8) player.chainHistory.shift();

    player.state = 'special';
    player.stateTime = 0;
    player.stateDuration = move?.duration || 0.44;
    player.moveHitSet = new Set();
    player.hasHitThisMove = false;
    player.projectileFired = true;
    player.barrageFired = true;

    let count = 0;
    for (const id of lockedIds) {
      const d = dummies.find((item) => item.id === id && item.respawnTimer <= 0);
      if (!d) continue;
      d.stratagemMarked = true;
      d.stratagemTimer = 16.0;
      count++;
      effects.push({ kind: 'starburst', x: d.x, y: d.y - d.z - 54, r: 12, maxR: 58, color: '#fde047', life: 0.34, maxLife: 0.34 });
      effects.push({ kind: 'ring', x: d.x, y: d.y - d.z - 54, r: 10, maxR: 56, color: '#f59e0b', life: 0.3, maxLife: 0.3 });
      spawnBurst(d.x, d.y - d.z - 54, '#fde047', 12, 165);
      addFloatText(d.x, d.y - d.z - 112, '+50% CRIT!', '#fde047');
    }

    audio.stratagemLock(6);
    effects.push({ kind: 'starburst', x: player.x + player.facing * 32, y: player.y - player.z - 84, r: 8, maxR: 48, color: '#fde047', life: 0.26, maxLife: 0.26 });
    shake(0.12, 3.2);
    const prefix = cancelType === 'SUPER CANCEL' ? 'SUPER CANCEL · ' : '';
    const msg = count > 0 ? `STRATAGEM LOCKED (${count} ${count === 1 ? 'FOE' : 'FOES'} · +50% CRIT)!` : 'DEVISE A STRATAGEM!';
    addFloatText(player.x, player.y - player.z - 138, count > 0 ? `LOCKED ×${count}!` : 'ANALYZED!', '#fde047');
    showCallout(`${prefix}${hero.name}: ${msg}`, '#fde047');
    updateActionLabels();
    updateHudBars();
  }

  function releaseChargedBlackHole() {
    if (player.state !== 'special_charging') return;
    if (currentHero().specialKind === 'stratagem') {
      releaseStratagem();
      return;
    }
    if (currentHero().specialKind === 'drain_vines') {
      releaseDrainVines();
      return;
    }
    if (currentHero().specialKind === 'erratta_cannon') {
      releaseErrattaCannon();
      return;
    }
    const hero = currentHero();
    const move = hero.moves.special;
    const maxCharge = move?.maxChargeTime || 1.25;
    const ratio = Math.max(0, Math.min(1, player.chargeTime / maxCharge));
    const f = player.facing;
    const cancelType = player.specialChargeCancelType;

    player.chargeActive = false;
    player.chargeTime = 0;
    player.chargeTier = 0;
    player.specialChargeCancelType = null;
    diamondButtons.special?.classList.remove('pressed');

    if (player.comboTimer <= 0) player.chainHistory = [];
    player.chainHistory.push(move.name);
    if (player.chainHistory.length > 8) player.chainHistory.shift();

    player.state = 'special';
    player.stateTime = 0;
    player.stateDuration = move?.duration || 0.48;
    player.moveHitSet = new Set();
    player.hasHitThisMove = false;
    player.projectileFired = true;
    player.barrageFired = false;
    player.vx = f * (85 + ratio * 55);

    const orbRadius = 24 + ratio * 32;
    const pullRadius = 155 + ratio * 155;
    const life = 1.05 + ratio * 0.95;
    const launchX = player.x + f * 96;
    const launchZ = player.z + 82;

    projectiles.push({
      kind: 'black_hole',
      x: launchX,
      y: player.y,
      z: launchZ,
      vx: f * (520 + ratio * 165),
      vy: 0,
      traveled: 0,
      range: 9999,
      damage: Math.round((8 + ratio * 9) * player.cancelBonus),
      burstDamage: Math.round((34 + ratio * 46) * player.cancelBonus),
      radius: orbRadius,
      pullRadius,
      chargeRatio: ratio,
      launchZ: 250 + ratio * 175,
      life,
      maxLife: life,
      tickTimer: 0.08,
      tickInterval: 0.16,
      color: '#c084fc',
      facing: f,
      hitSet: new Set(),
      spin: 0,
    });

    audio.attack('black_hole');
    shake(0.2 + ratio * 0.18, 5 + ratio * 5.5);
    effects.push({
      kind: 'ring',
      x: launchX,
      y: player.y - launchZ,
      r: 14,
      maxR: 78 + ratio * 72,
      color: ratio >= 0.95 ? '#fde047' : '#c084fc',
      life: 0.36,
      maxLife: 0.36,
    });
    spawnBurst(launchX, player.y - launchZ, ratio >= 0.95 ? '#fde047' : '#c084fc', 16 + Math.round(ratio * 18), 220);

    const tierLabel = ratio >= 0.95 ? 'SUPERMASSIVE BLACK HOLE!' : ratio >= 0.44 ? 'CHARGED BLACK HOLE!' : 'BLACK HOLE THROW!';
    const prefix = cancelType === 'SUPER CANCEL' ? 'SUPER CANCEL · ' : '';
    addFloatText(player.x, player.y - player.z - 134, ratio >= 0.95 ? 'MAX THROW!' : 'THROW!', ratio >= 0.95 ? '#fde047' : '#c084fc');
    showCallout(`${prefix}${hero.name}: ${tierLabel}`, ratio >= 0.95 ? '#fde047' : hero.accent);
    updateActionLabels();
    updateHudBars();
  }

  function startSpecialHold() {
    if (mode !== 'play') return;
    const hero = currentHero();
    if (hero.chargeableSpecial) {
      player.specialHeld = true;
      const resolved = resolveCancelMove('special');
      if (resolved?.blockedReason) {
        addFloatText(player.x, player.y - player.z - 118, resolved.blockedReason, '#94a3b8');
        return;
      }
      if (resolved?.moveKey === 'special_charge_start') {
        player.bufferedAction = null;
        enterSpecialCharge(resolved.cancelType);
      } else if (ATTACK_STATES.has(player.state)) {
        player.bufferedAction = { action: 'special', timer: 0.28 };
      }
      return;
    }
    triggerAction('special');
  }

  function releaseSpecialHold() {
    player.specialHeld = false;
    if (mode === 'play' && player.state === 'special_charging' && player.chargeTime >= 0.14) {
      releaseChargedBlackHole();
    }
  }

  function executeResolvedAction(action, resolved) {
    const hero = currentHero();
    const { moveKey, cancelType } = resolved;

    if (moveKey === 'special_charge_start') {
      enterSpecialCharge(cancelType);
      return;
    }

    if (moveKey === 'charge_start') {
      if (player.heavyHeld) {
        enterBeamCharge(cancelType);
      } else {
        audio.hyperBeam(0);
        executeResolvedAction('attack2', { moveKey: 'heavy1', cancelType });
      }
      return;
    }

    if (player.state === 'charging' || player.state === 'special_charging') {
      player.chargeActive = false;
      player.chargeTime = 0;
      player.chargeTier = 0;
      player.specialChargeCancelType = null;
      diamondButtons.attack2?.classList.remove('pressed');
      diamondButtons.special?.classList.remove('pressed');
    }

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
        player.chainWindow = 0.78;
      } else {
        player.lightStep = 0;
        player.chainWindow = 0;
      }
    } else if (hIdx >= 0) {
      player.lightStep = 0;
      if (!hero.chargeableHeavy && hIdx < HEAVY_CHAIN.length - 1) {
        player.heavyStep = hIdx + 1;
        player.chainWindow = 0.76;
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

    // Doggins Stacked Multiverse Duplicate progression (Hits 2 -> 3 -> 4 -> 5!)
    if (move.stackDup) {
      if (!player.stackedDups.includes(move.stackDup)) {
        player.stackedDups.push(move.stackDup);
        const dupColor = move.stackDup === 'pirate' ? '#38bdf8' : '#f472b6';
        const dupTag = move.stackDup === 'pirate' ? '+PIRATE STACKED!' : '+FLAME STACKED! ×2';
        addFloatText(player.x - player.facing * 26, player.y - player.z - 124, dupTag, dupColor);
        spawnBurst(player.x - player.facing * 22, player.y - player.z - 62, dupColor, 10, 140);
      }
      player.stackedDupTimer = 1.2;
      player.stackedFinisherDups = [];
    } else if (move.stackedFinisher) {
      // Capture all stacked duplicates so ALL of them hit on the final blast!
      player.stackedFinisherDups = [...player.stackedDups];
      player.stackedDupTimer = move.duration + 0.05;
    } else if (moveKey === 'light1') {
      player.stackedDups = [];
      player.stackedDupTimer = 0;
      player.stackedFinisherDups = [];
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
    } else if (cancelType === 'MAX CHARGE') {
      player.cancelBonus = Math.max(player.cancelBonus, 1.25);
      audio.cancelFlash(true);
      addFloatText(player.x, player.y - player.z - 128, 'MAX HYPER BEAM!', '#f0abfc');
    } else if (cancelType === 'CHARGED' || cancelType === 'HEAVY FINISHER') {
      player.cancelBonus = Math.max(player.cancelBonus, 1.15);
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
    player.summonFired = false;

    if (move.lunge && moveKey !== 'air2') {
      player.vx = player.facing * move.lunge;
    }

    if (!move.beamTier) {
      audio.attack(move.sfx);
    }
    spawnMoveVfx(hero, move);
    const stepTag = lIdx >= 0 ? ` [${lIdx + 1}/5]` : !hero.chargeableHeavy && hIdx >= 0 ? ` [${hIdx + 1}/3]` : '';
    const stackTag = move.stackedFinisher && player.stackedFinisherDups.length > 0 ? ` (×${player.stackedFinisherDups.length + 1} STACKED!)` : '';
    const prefix = cancelType === 'SUPER CANCEL' ? 'SUPER CANCEL · ' : cancelType === 'LINK CANCEL' ? 'LINK · ' : '';
    showCallout(`${prefix}${hero.name}: ${move.name.toUpperCase()}${stepTag}${stackTag}!`, hero.accent);
    updateHudBars();
  }

  function triggerAction(action) {
    if (mode !== 'play') return;
    const hero = currentHero();

    if (action === 'hurt') {
      clearChargeAndStack(true);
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
      clearChargeAndStack(true);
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
      showCallout(stageState.revives > 0 ? `${hero.name}: KO — REVIVING (${stageState.revives - 1} LEFT AFTER)` : `${hero.name}: KO — NO REVIVES LEFT!`, '#ff5d73');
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
      player.bufferedAction = { action, timer: 0.28 };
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
      case 'doggins_punch':
        effects.push({ kind: 'ring', x: player.x + f * 68, y: baseY - 2, r: 6, maxR: 38, color: '#e879f9', life: 0.2, maxLife: 0.2 });
        spawnBurst(player.x + f * 66, baseY - 2, '#d946ef', 9, 155);
        break;
      case 'doggins_pirate':
        effects.push({ kind: 'slash_arc', x: player.x + f * 92, y: baseY - 4, facing: f, color: '#38bdf8', life: 0.26, maxLife: 0.26 });
        effects.push({ kind: 'pirate_wave', x: player.x + f * 72, y: baseY - 4, facing: f, len: 105, color: '#22d3ee', life: 0.25, maxLife: 0.25 });
        spawnBurst(player.x + f * 88, baseY - 4, '#38bdf8', 12, 175);
        break;
      case 'doggins_pirate_wide':
        effects.push({ kind: 'slash_arc', x: player.x + f * 102, y: baseY - 8, facing: f, color: '#67e8f9', life: 0.28, maxLife: 0.28 });
        effects.push({ kind: 'pirate_wave', x: player.x + f * 80, y: baseY + 4, facing: f, len: 138, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x + f * 98, baseY, '#22d3ee', 14, 195);
        break;
      case 'doggins_flame':
        effects.push({ kind: 'flame_pillar', x: player.x + f * 98, y: baseY - 2, facing: f, r: 58, color: '#f472b6', life: 0.3, maxLife: 0.3 });
        effects.push({ kind: 'ring', x: player.x + f * 92, y: baseY - 2, r: 10, maxR: 56, color: '#e879f9', life: 0.26, maxLife: 0.26 });
        spawnBurst(player.x + f * 94, baseY - 4, '#f472b6', 16, 200);
        shake(0.11, 3.8);
        break;
      case 'doggins_stacked_blast': {
        const hasPirate = player.stackedFinisherDups.includes('pirate');
        const hasFlame = player.stackedFinisherDups.includes('flame');
        effects.push({ kind: 'magic_beam', x: player.x + f * 62, y: baseY - 4, facing: f, width: 220, height: 34, tier: 1, color: '#d946ef', life: 0.34, maxLife: 0.34 });
        effects.push({ kind: 'starburst', x: player.x + f * 112, y: baseY - 4, r: 18, maxR: 88, color: '#f0abfc', life: 0.36, maxLife: 0.36 });
        if (hasPirate) {
          effects.push({ kind: 'pirate_wave', x: player.x + f * 72, y: baseY - 18, facing: f, len: 175, color: '#22d3ee', life: 0.34, maxLife: 0.34 });
          spawnBurst(player.x + f * 124, baseY - 12, '#38bdf8', 14, 230);
        }
        if (hasFlame) {
          effects.push({ kind: 'flame_pillar', x: player.x + f * 118, y: baseY + 6, facing: f, r: 78, color: '#f472b6', life: 0.36, maxLife: 0.36 });
          spawnBurst(player.x + f * 124, baseY + 6, '#f472b6', 16, 240);
        }
        spawnBurst(player.x + f * 110, baseY - 4, '#e879f9', 20, 250);
        shake(0.22, 6.5);
        break;
      }
      case 'magic_beam_std':
        effects.push({ kind: 'magic_beam', x: player.x + f * 58, y: baseY - 6, facing: f, width: 420, height: 28, tier: 1, color: '#c084fc', life: 0.3, maxLife: 0.3 });
        effects.push({ kind: 'ring', x: player.x + f * 58, y: baseY - 6, r: 8, maxR: 48, color: '#e879f9', life: 0.24, maxLife: 0.24 });
        spawnBurst(player.x + f * 62, baseY - 6, '#c084fc', 12, 180);
        shake(0.14, 4.5);
        break;
      case 'magic_beam_med':
        effects.push({ kind: 'magic_beam', x: player.x + f * 58, y: baseY - 6, facing: f, width: 560, height: 46, tier: 2, color: '#d946ef', life: 0.38, maxLife: 0.38 });
        effects.push({ kind: 'ring', x: player.x + f * 58, y: baseY - 6, r: 12, maxR: 72, color: '#38bdf8', life: 0.3, maxLife: 0.3 });
        spawnBurst(player.x + f * 66, baseY - 6, '#e879f9', 18, 230);
        shake(0.22, 6.5);
        break;
      case 'magic_beam_max':
        effects.push({ kind: 'magic_beam', x: player.x + f * 58, y: baseY - 6, facing: f, width: 760, height: 74, tier: 3, color: '#f0abfc', life: 0.52, maxLife: 0.52 });
        effects.push({ kind: 'ring', x: player.x + f * 58, y: baseY - 6, r: 16, maxR: 112, color: '#f0abfc', life: 0.4, maxLife: 0.4 });
        effects.push({ kind: 'ring', x: player.x + f * 58, y: baseY - 6, r: 10, maxR: 88, color: '#38bdf8', life: 0.34, maxLife: 0.34 });
        spawnBurst(player.x + f * 72, baseY - 6, '#f0abfc', 28, 300);
        shake(0.36, 9.5);
        break;
      case 'multiverse_summon':
        effects.push({ kind: 'rift_portal', x: player.x - 56, y: baseY, color: '#38bdf8', life: 0.65, maxLife: 0.65 });
        effects.push({ kind: 'rift_portal', x: player.x + 56, y: baseY, color: '#f472b6', life: 0.65, maxLife: 0.65 });
        effects.push({ kind: 'ring', x: player.x, y: baseY, r: 18, maxR: 145, color: '#d946ef', life: 0.5, maxLife: 0.5 });
        spawnBurst(player.x, baseY, '#38bdf8', 14, 220);
        spawnBurst(player.x, baseY, '#f472b6', 14, 220);
        shake(0.26, 7);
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
      case 'bite_snap':
        effects.push({ kind: 'slash_arc', x: player.x + f * 60, y: baseY - 10, facing: f, color: '#fde047', life: 0.22, maxLife: 0.22 });
        spawnBurst(player.x + f * 64, baseY - 10, '#fbbf24', 10, 165);
        break;
      case 'bite_chomp':
        effects.push({ kind: 'starburst', x: player.x + f * 72, y: baseY - 8, r: 10, maxR: 52, color: '#fde047', life: 0.26, maxLife: 0.26 });
        effects.push({ kind: 'ring', x: player.x + f * 68, y: baseY - 8, r: 8, maxR: 46, color: '#f59e0b', life: 0.24, maxLife: 0.24 });
        spawnBurst(player.x + f * 70, baseY - 8, '#fde047', 14, 190);
        shake(0.1, 3.5);
        break;
      case 'bite_apex':
        effects.push({ kind: 'starburst', x: player.x + f * 78, y: baseY - 22, r: 16, maxR: 76, color: '#fde047', life: 0.34, maxLife: 0.34 });
        effects.push({ kind: 'ring', x: player.x + f * 78, y: baseY - 22, r: 12, maxR: 70, color: '#f59e0b', life: 0.3, maxLife: 0.3 });
        spawnBurst(player.x + f * 76, baseY - 20, '#fde047', 18, 230);
        shake(0.18, 5.5);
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
      case 'knife_arc':
        effects.push({ kind: 'slash_arc', x: player.x + f * 66, y: baseY - 4, facing: f, color: '#f1f5f9', life: 0.22, maxLife: 0.22 });
        spawnBurst(player.x + f * 66, baseY - 4, '#e2e8f0', 10, 175);
        break;
      case 'shield_sparks':
        effects.push({ kind: 'ring', x: player.x + f * 60, y: baseY, r: 8, maxR: 48, color: '#fbbf24', life: 0.24, maxLife: 0.24 });
        effects.push({ kind: 'slash_arc', x: player.x + f * 68, y: baseY - 4, facing: f, color: '#fef08a', life: 0.22, maxLife: 0.22 });
        spawnBurst(player.x + f * 64, baseY, '#fcd34d', 12, 185);
        break;
      case 'shell_ram_vfx':
        effects.push({ kind: 'ring', x: player.x - f * 18, y: baseY + 10, r: 12, maxR: 56, color: '#4ade80', life: 0.28, maxLife: 0.28 });
        spawnDust(player.x - f * 20, player.y, 10);
        spawnBurst(player.x + f * 26, baseY + 8, '#fde047', 12, 190);
        shake(0.12, 4.2);
        break;
      case 'pan_smash':
        effects.push({ kind: 'starburst', x: player.x + f * 76, y: player.y - 16, r: 16, maxR: 82, color: '#fef08a', life: 0.34, maxLife: 0.34 });
        effects.push({ kind: 'ring', x: player.x + f * 76, y: player.y - 10, r: 12, maxR: 78, color: '#fbbf24', life: 0.3, maxLife: 0.3 });
        spawnDust(player.x + f * 76, player.y, 12);
        spawnBurst(player.x + f * 76, player.y - 24, '#fde047', 18, 230);
        shake(0.22, 7.2);
        break;
      case 'wind_gust_vfx':
        effects.push({ kind: 'ring', x: player.x + f * 56, y: baseY - 2, r: 10, maxR: 58, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x + f * 66, baseY - 2, '#7dd3fc', 12, 200);
        spawnBurst(player.x + f * 66, baseY - 2, '#4ade80', 8, 175);
        break;
      case 'tempest_bramble_vfx':
        effects.push({ kind: 'ring', x: player.x + f * 64, y: baseY - 4, r: 16, maxR: 92, color: '#38bdf8', life: 0.38, maxLife: 0.38 });
        effects.push({ kind: 'starburst', x: player.x + f * 84, y: baseY - 4, r: 16, maxR: 84, color: '#86efac', life: 0.36, maxLife: 0.36 });
        for (let i = 0; i < 5; i++) {
          effects.push({
            kind: 'vine',
            x: player.x + f * (62 + i * 54),
            y: player.y + (i % 2 === 0 ? -8 : 8),
            h: 66 + (i % 2) * 24,
            color: i % 2 === 0 ? '#4ade80' : '#38bdf8',
            life: 0.52,
            maxLife: 0.52,
            delay: i * 0.04,
          });
        }
        spawnBurst(player.x + f * 76, baseY, '#38bdf8', 16, 240);
        spawnBurst(player.x + f * 76, baseY, '#4ade80', 16, 220);
        shake(0.26, 7.5);
        break;
      case 'vine_eruption':
        for (let i = 0; i < 5; i++) {
          effects.push({
            kind: 'vine',
            x: player.x + f * (52 + i * 48),
            y: player.y + (i % 2 === 0 ? -6 : 6),
            h: 60 + (i % 2) * 22,
            color: '#4ade80',
            life: 0.48,
            maxLife: 0.48,
            delay: i * 0.045,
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
      case 'rifle_blast_vfx':
        effects.push({ kind: 'starburst', x: player.x + f * 74, y: baseY, r: 12, maxR: 68, color: '#fb923c', life: 0.28, maxLife: 0.28 });
        effects.push({ kind: 'ring', x: player.x + f * 72, y: baseY, r: 10, maxR: 58, color: '#fef08a', life: 0.24, maxLife: 0.24 });
        spawnBurst(player.x + f * 76, baseY, '#fb923c', 16, 220);
        spawnDust(player.x - f * 16, player.y, 8);
        shake(0.18, 6.2);
        break;
      case 'sniper_flash':
        effects.push({ kind: 'ring', x: player.x + f * 78, y: baseY + 4, r: 6, maxR: 46, color: '#38bdf8', life: 0.22, maxLife: 0.22 });
        spawnBurst(player.x + f * 82, baseY + 4, '#e0f2fe', 10, 210);
        shake(0.11, 3.8);
        break;
      case 'sniper_max_vfx':
        effects.push({ kind: 'starburst', x: player.x + f * 84, y: baseY + 2, r: 14, maxR: 84, color: '#fef08a', life: 0.34, maxLife: 0.34 });
        effects.push({ kind: 'ring', x: player.x + f * 82, y: baseY + 2, r: 10, maxR: 72, color: '#38bdf8', life: 0.3, maxLife: 0.3 });
        spawnBurst(player.x + f * 84, baseY + 2, '#38bdf8', 16, 260);
        spawnBurst(player.x + f * 84, baseY + 2, '#fde047', 16, 240);
        shake(0.24, 7.6);
        break;
      case 'erratta_cone_vfx':
        effects.push({ kind: 'starburst', x: player.x + f * 74, y: baseY, r: 18, maxR: 96, color: '#fef08a', life: 0.36, maxLife: 0.36 });
        effects.push({ kind: 'ring', x: player.x + f * 70, y: baseY, r: 14, maxR: 82, color: '#f97316', life: 0.34, maxLife: 0.34 });
        effects.push({ kind: 'ring', x: player.x + f * 70, y: baseY, r: 10, maxR: 68, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x + f * 74, baseY, '#f97316', 12, 230);
        spawnBurst(player.x + f * 74, baseY, '#38bdf8', 12, 230);
        spawnBurst(player.x + f * 74, baseY, '#4ade80', 10, 220);
        spawnBurst(player.x + f * 74, baseY, '#fde047', 10, 240);
        shake(0.28, 8.2);
        break;
      case 'golden_aura':
        effects.push({ kind: 'ring', x: player.x, y: baseY + 10, r: 14, maxR: 92, color: '#facc15', life: 0.45, maxLife: 0.45 });
        spawnBurst(player.x, baseY, '#fde047', 18, 220);
        shake(0.22, 6);
        break;
    }
  }

  // ===== UNIVERSAL SINGLE-TARGET RANGED LOCK-ON & POISE CONSTANTS =====
  const POISE_EXIT_RATIO = 0.42;     // Unit exits hit-stun once regenerated Poise >= 42% of maxPoise
  const STUN_POISE_DMG_MULT = 0.45;  // Dampened Poise loss while already broken so high-Poise units escape ~1s

  function getEnemyTargets() {
    return dummies.filter(
      (d) => !d.dead && d.respawnTimer <= 0 && !(d.kind === 'boss' && d.aiState === 'phase_transition')
    );
  }

  function getHeroSideTargets() {
    const list = [];
    if (player.state !== 'ko' && !stageState.bossDefeated) list.push(player);
    for (const s of summons) {
      if (!s.dead) list.push(s);
    }
    return list;
  }

  function findLockedTarget(attacker, range, candidates) {
    if (!attacker || !range || range <= 0 || !candidates || candidates.length === 0) return null;
    const facing = attacker.facing || 1;
    let best = null;
    let bestDist = Infinity;
    for (const t of candidates) {
      if (!t || t === attacker) continue;
      if (t.dead) continue;
      if (t === player && player.state === 'ko') continue;
      const dx = t.x - attacker.x;
      if (dx * facing < -8) continue; // Must be in front of the attacker's facing direction
      const dy = (t.y - attacker.y) * 1.15;
      const dist = Math.hypot(dx, dy);
      if (dist <= range && dist < bestDist) {
        bestDist = dist;
        best = t;
      }
    }
    return best;
  }

  function getPlayerLockRange() {
    if (player.state === 'ko' || stageState.bossDefeated || cutscene.active) return 0;
    const hero = currentHero();
    if (!hero) return 0;
    if (ATTACK_STATES.has(player.state)) {
      const move = hero.moves[player.state];
      if (move?.singleTarget && move.projectile?.range) return move.projectile.range;
      return 0;
    }
    return hero.rangedLockRange || 0;
  }

  function getTargetHitPoint(t) {
    if (!t) return { x: 0, y: 0 };
    if (t === player) {
      return { x: t.x, y: t.y - (t.z || 0) - 52 };
    }
    if (t.owner === 'doggins') {
      return { x: t.x, y: t.y - 52 };
    }
    const isMech = t.kind === 'boss' && t.bossKind !== 'lazarus' && t.bossPhase === 2;
    const isLazarus = t.kind === 'boss' && t.bossKind === 'lazarus';
    const hOff = isMech ? 132 : isLazarus ? 108 : (t.hoverHeight || 0) + 56;
    return { x: t.x, y: t.y - (t.z || 0) - hOff };
  }

  function spawnHitscanFlash(sx, sy, tx, ty, color, coreColor = '#ffffff', thickness = 4, life = 0.13) {
    effects.push({
      kind: 'hitscan_flash',
      sx,
      sy,
      tx,
      ty,
      color,
      coreColor,
      thickness,
      life,
      maxLife: life,
    });
  }

  function fireProjectile(hero, move) {
    const p = move.projectile;
    const f = player.facing;

    // Universal Single-Target Ranged Hitscan (no traveling projectiles or line hitboxes!)
    if (move.singleTarget) {
      const target = findLockedTarget(player, p.range, getEnemyTargets());
      player.lockedTarget = target;
      const sx = player.x + f * 48;
      const sy = player.y - player.z - (hero.id === 'tj' ? 58 : hero.id === 'remy' ? 42 : 52);
      if (!target) {
        // No opposing target in front within range -> do not trigger lock-on or deal damage
        spawnBurst(sx, sy, p.color || hero.accent, 4, 95);
        return;
      }
      const tp = getTargetHitPoint(target);
      const dmg = Math.round(p.damage * player.cancelBonus);
      const kb = p.snare ? 35 : p.finisher ? 290 : p.heavy ? 220 : 135;
      const thk = p.kind === 'sniper_max' ? 7 : (p.kind === 'sniper_round' || p.kind === 'rifle_blast') ? 5.5 : p.kind === 'bolo_heavy' ? 5 : 3.5;
      const hitOpts = {
        color: p.color,
        snare: p.snare || 0,
        heroId: hero.id,
        heavy: !!p.heavy || p.kind === 'bolo_heavy',
        finisher: !!p.finisher,
        launchZ: p.launchZ || 0,
      };

      spawnHitscanFlash(sx, sy, tp.x, tp.y, p.color || hero.accent, '#ffffff', thk, p.heavy ? 0.16 : 0.12);
      effects.push({ kind: 'ring', x: tp.x, y: tp.y, r: 8, maxR: p.heavy ? 48 : 32, color: p.color || hero.accent, life: 0.2, maxLife: 0.2 });
      applyHitToDummy(target, dmg, kb, f, hitOpts);

      if (p.twin && !target.dead && !cutscene.active) {
        player.pendingExtraHits.push({
          delay: 0.075,
          dummy: target,
          damage: dmg,
          knockback: Math.round(kb * 0.85),
          dir: f,
          hitscan: {
            color: p.color || hero.accent,
            thickness: Math.max(3, thk - 0.5),
            heroId: hero.id,
          },
          opts: { ...hitOpts, snare: 0 },
        });
      }
      return;
    }

    // Free-aimed directional/AoE projectiles (e.g., Bodie's Gale Leaf Blast / Tempest Bramble)
    const spreads = p.twin ? [-0.08, 0.08] : [0];
    spreads.forEach((ang, idx) => {
      projectiles.push({
        kind: p.kind,
        ownerId: hero.id,
        x: player.x + f * (56 + idx * 10),
        y: player.y + ang * 26,
        z: player.z + (hero.id === 'tj' ? 58 : hero.id === 'remy' ? 38 : 52),
        vx: f * Math.cos(ang) * p.speed,
        vy: p.vy ? p.vy * 0.45 : Math.sin(ang) * p.speed * 0.28,
        vz: p.vy ? -p.vy * 0.55 : 0,
        traveled: 0,
        range: p.range,
        damage: Math.round(p.damage * player.cancelBonus),
        radius: p.radius,
        color: p.color,
        snare: p.snare || 0,
        pierce: !!p.pierce,
        heavy: !!p.heavy,
        finisher: !!p.finisher,
        launchZ: p.launchZ || 0,
        facing: f,
        hitSet: new Set(),
        spin: 0,
      });
    });
  }

  function fireBarrage(hero, move) {
    const f = player.facing;
    if (move.barrage === 'erratta_cone') {
      // Remy's Erratta Cannon: wide chaotic cone of 9 varied elemental projectiles (Fire, Ice, Lightning, Acid, Arcane)!
      const coneDefs = [
        { ang: -0.40, kind: 'elem_fire', color: '#f97316', speed: 820, damage: 17, radius: 22 },
        { ang: -0.30, kind: 'elem_ice', color: '#38bdf8', speed: 920, damage: 16, radius: 20 },
        { ang: -0.20, kind: 'elem_lightning', color: '#fde047', speed: 1040, damage: 18, radius: 20 },
        { ang: -0.10, kind: 'elem_acid', color: '#4ade80', speed: 780, damage: 17, radius: 22 },
        { ang: 0.00, kind: 'elem_fire', color: '#ef4444', speed: 880, damage: 22, radius: 26, heavy: true, launchZ: 280 },
        { ang: 0.10, kind: 'elem_arcane', color: '#c084fc', speed: 950, damage: 18, radius: 22 },
        { ang: 0.20, kind: 'elem_ice', color: '#7dd3fc', speed: 900, damage: 16, radius: 20 },
        { ang: 0.30, kind: 'elem_lightning', color: '#facc15', speed: 1020, damage: 18, radius: 20 },
        { ang: 0.40, kind: 'elem_acid', color: '#22c55e', speed: 760, damage: 17, radius: 22 },
      ];
      coneDefs.forEach((c, i) => {
        projectiles.push({
          kind: c.kind,
          ownerId: hero.id,
          x: player.x + f * (52 + (i % 3) * 10),
          y: player.y + c.ang * 32,
          z: player.z + 38 + ((i % 3) - 1) * 8,
          vx: f * Math.cos(c.ang) * c.speed,
          vy: Math.sin(c.ang) * (c.speed * 0.46),
          vz: 0,
          traveled: 0,
          range: 590,
          damage: Math.round(c.damage * player.cancelBonus),
          radius: c.radius,
          color: c.color,
          pierce: c.kind === 'elem_lightning' || c.kind === 'elem_ice',
          heavy: !!c.heavy,
          launchZ: c.launchZ || 0,
          facing: f,
          hitSet: new Set(),
          spin: i * 0.7,
        });
      });
    } else if (move.barrage === 'chrono_spears') {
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

  function spawnDogginsSquad() {
    const f = player.facing;
    audio.multiverseSummon();
    // Replace any existing Doggins squad cleanly with a fresh 8-second deployment
    summons = summons.filter((s) => s.owner !== 'doggins');
    const clampX = (x) => Math.max(75, Math.min(STAGE_WIDTH - 75, x));
    const clampY = (y) => Math.max(LANE_MIN_Y + 8, Math.min(LANE_MAX_Y - 8, y));

    const squadDefs = [
      { role: 'pirate', label: 'PIRATE', color: '#38bdf8', tint: '#22d3ee', ox: f * 66, oy: -28, cd: 0.22 },
      { role: 'flame', label: 'FLAME', color: '#f472b6', tint: '#ec4899', ox: f * 52, oy: 30, cd: 0.38 },
      { role: 'arcane', label: 'ARCANE', color: '#c084fc', tint: '#a855f7', ox: -f * 58, oy: -4, cd: 0.3 },
    ];
    for (const def of squadDefs) {
      const sx = clampX(player.x + def.ox);
      const sy = clampY(player.y + def.oy);
      summons.push({
        owner: 'doggins',
        role: def.role,
        label: def.label,
        color: def.color,
        tint: def.tint,
        x: sx,
        y: sy,
        z: 0,
        vx: 0,
        facing: f,
        hp: 24,
        maxHp: 24,
        poise: 6,
        maxPoise: 6,
        poiseRegen: 2.5,
        poiseBroken: false,
        dead: false,
        deathTimer: 0,
        diedInHitstun: false,
        hitFlash: 0,
        lockedTarget: null,
        life: 8.0,
        maxLife: 8.0,
        state: 'idle',
        stateTime: 0,
        stateDuration: 0,
        attackCd: def.cd,
        walkCycle: Math.random() * Math.PI * 2,
      });
      effects.push({ kind: 'ring', x: sx, y: sy - 54, r: 10, maxR: 54, color: def.color, life: 0.34, maxLife: 0.34 });
      spawnBurst(sx, sy - 54, def.color, 10, 160);
    }
    addFloatText(player.x, player.y - player.z - 134, 'DUPLICATES DEPLOYED! (8s)', '#38bdf8');
  }

  function damageSummon(s, amount, knockDir, heavy = false) {
    if (!s || s.dead || stageState.bossDefeated || cutscene.active) return;
    const dmg = Math.max(1, Math.round(amount));
    const wasBroken = s.poiseBroken || s.state === 'hurt';
    const poiseDmg = Math.max(1, Math.round(dmg * (heavy ? 1.3 : 1.0) * (s.poiseBroken ? STUN_POISE_DMG_MULT : 1.0)));

    s.hp = Math.max(0, s.hp - dmg);
    s.poise = Math.max(0, s.poise - poiseDmg);
    s.hitFlash = 0.16;

    spawnBurst(s.x, s.y - 52, s.color, heavy ? 12 : 7, 155);
    addFloatText(s.x, s.y - 102, `-${dmg}`, '#f472b6');

    if (s.hp <= 0) {
      s.dead = true;
      s.diedInHitstun = wasBroken || s.poise <= 0;
      s.poiseBroken = true;
      s.state = 'hurt';
      s.stateTime = 0;
      s.vx = knockDir * (heavy ? 210 : 145);
      s.deathTimer = s.diedInHitstun ? 0.38 : 0.14;
      s.lockedTarget = null;
      audio.hurt();
      addFloatText(s.x, s.y - 120, 'CLONE SHATTERED!', s.color);
      return;
    }

    if (!s.poiseBroken && s.poise > 0) {
      // Holding Poise: takes HP damage without interrupting current action or entering hurt anim
      s.vx = knockDir * 35;
      audio.hurt();
    } else {
      // Poise broken -> flinch immediately into 'hurt' animation!
      s.poiseBroken = true;
      s.state = 'hurt';
      s.stateTime = 0;
      s.stateDuration = 0.32;
      s.vx = knockDir * (heavy ? 210 : 145);
      s.lockedTarget = null;
      audio.hurt();
    }
  }

  function updateSummons(dt) {
    for (let i = summons.length - 1; i >= 0; i--) {
      const s = summons[i];
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt);

      if (s.dead) {
        s.deathTimer -= dt;
        s.stateTime += dt;
        s.x = Math.max(70, Math.min(STAGE_WIDTH - 70, s.x + (s.vx || 0) * dt));
        s.vx = (s.vx || 0) * Math.pow(0.015, dt);
        if (s.deathTimer <= 0) {
          spawnBurst(s.x, s.y - 54, s.color, 18, 195);
          effects.push({ kind: 'ring', x: s.x, y: s.y - 54, r: 8, maxR: 54, color: s.color, life: 0.3, maxLife: 0.3 });
          summons.splice(i, 1);
        }
        continue;
      }

      s.life -= dt;
      if (s.life <= 0) {
        // Shatter into dimensional crystals!
        spawnBurst(s.x, s.y - 54, s.color, 14, 175);
        effects.push({ kind: 'ring', x: s.x, y: s.y - 54, r: 8, maxR: 48, color: s.color, life: 0.28, maxLife: 0.28 });
        summons.splice(i, 1);
        continue;
      }

      // Continuous Poise regeneration even while hit or stunned!
      s.poise = Math.min(s.maxPoise, s.poise + s.poiseRegen * dt);
      if (s.poiseBroken && s.poise >= s.maxPoise * POISE_EXIT_RATIO) {
        s.poiseBroken = false;
        if (s.state === 'hurt') {
          s.state = 'idle';
          s.stateTime = 0;
        }
      }

      if (s.vx) {
        s.x = Math.max(70, Math.min(STAGE_WIDTH - 70, s.x + s.vx * dt));
        s.vx *= Math.pow(0.012, dt);
        if (Math.abs(s.vx) < 2) s.vx = 0;
      }

      if (s.attackCd > 0) s.attackCd -= dt;

      if (s.state === 'hurt' || s.poiseBroken) {
        s.state = 'hurt';
        s.stateTime += dt;
        s.lockedTarget = null;
        continue;
      }

      if (s.state === 'attack') {
        s.stateTime += dt;
        if (s.stateTime >= s.stateDuration) {
          s.state = 'idle';
          s.stateTime = 0;
        }
        continue;
      }

      // Find nearest active enemy to hunt
      const enemyCandidates = getEnemyTargets();
      let target = null;
      let bestDist = Infinity;
      for (const d of enemyCandidates) {
        const dist = Math.hypot(d.x - s.x, (d.y - s.y) * 1.35);
        if (dist < bestDist) {
          bestDist = dist;
          target = d;
        }
      }

      if (s.role === 'arcane') {
        s.lockedTarget = findLockedTarget(s, 460, enemyCandidates);
      } else {
        s.lockedTarget = null;
      }

      if (!target) {
        // Orbit lightly near player while waiting for respawn
        const homeX = player.x + (s.role === 'pirate' ? 68 : s.role === 'flame' ? -68 : 0);
        const homeY = player.y + (s.role === 'arcane' ? -36 : 18);
        const dx = homeX - s.x;
        const dy = homeY - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          s.x += (dx / dist) * 260 * dt;
          s.y += (dy / dist) * 190 * dt;
          s.facing = dx >= 0 ? 1 : -1;
          s.state = 'walk';
          s.walkCycle += dt * 12;
        } else {
          s.state = 'idle';
          s.facing = player.facing;
        }
        continue;
      }

      const side = s.role === 'flame' ? (target.x >= s.x ? 1 : -1) : (target.x >= s.x ? -1 : 1);
      const desiredRange = s.role === 'arcane' ? 215 : s.role === 'pirate' ? 84 : 62;
      const desiredX = Math.max(75, Math.min(STAGE_WIDTH - 75, target.x + side * desiredRange));
      const desiredY = Math.max(LANE_MIN_Y + 8, Math.min(LANE_MAX_Y - 8, target.y + (s.role === 'pirate' ? -8 : s.role === 'flame' ? 8 : 0)));
      const dx = desiredX - s.x;
      const dy = desiredY - s.y;
      const distToPos = Math.hypot(dx, dy);
      const inAttackRange =
        s.role === 'arcane'
          ? Math.hypot(target.x - s.x, (target.y - s.y) * 1.15) <= 460 && Math.abs(target.y - s.y) <= 64
          : Math.abs(target.x - s.x) <= desiredRange + 24 && Math.abs(target.y - s.y) <= 30;

      if (inAttackRange && s.attackCd <= 0) {
        s.facing = target.x >= s.x ? 1 : -1;
        s.state = 'attack';
        s.stateTime = 0;

        if (s.role === 'pirate') {
          s.stateDuration = 0.28;
          s.attackCd = 0.62;
          audio.attack('chrono_slash');
          effects.push({ kind: 'slash_arc', x: s.x + s.facing * 52, y: s.y - 58, facing: s.facing, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
          effects.push({ kind: 'pirate_wave', x: s.x + s.facing * 42, y: s.y - 58, facing: s.facing, len: 92, color: '#22d3ee', life: 0.22, maxLife: 0.22 });
          applyHitToDummy(target, 11, 75, s.facing, { color: '#38bdf8', fromSummon: true });
        } else if (s.role === 'flame') {
          s.stateDuration = 0.26;
          s.attackCd = 0.54;
          audio.attack('solar_punch');
          effects.push({ kind: 'flame_pillar', x: s.x + s.facing * 48, y: s.y - 56, facing: s.facing, r: 44, color: '#f472b6', life: 0.24, maxLife: 0.24 });
          applyHitToDummy(target, 10, 82, s.facing, { color: '#f472b6', fromSummon: true });
        } else {
          // Arcane Clone single-target ranged hitscan lock-on (no traveling projectile!)
          s.stateDuration = 0.3;
          s.attackCd = 0.78;
          audio.attack('arcane_beam');
          const lockT = findLockedTarget(s, 460, enemyCandidates);
          s.lockedTarget = lockT;
          const sx = s.x + s.facing * 42;
          const sy = s.y - 56;
          effects.push({ kind: 'ring', x: sx, y: sy, r: 6, maxR: 32, color: '#c084fc', life: 0.2, maxLife: 0.2 });
          if (lockT) {
            const tp = getTargetHitPoint(lockT);
            spawnHitscanFlash(sx, sy, tp.x, tp.y, '#c084fc', '#f5d0fe', 4.5, 0.13);
            applyHitToDummy(lockT, 12, 72, s.facing, { color: '#c084fc', fromSummon: true });
          }
        }
      } else if (distToPos > 14) {
        const spd = s.role === 'flame' ? 350 : s.role === 'pirate' ? 330 : 285;
        s.x = Math.max(70, Math.min(STAGE_WIDTH - 70, s.x + (dx / distToPos) * spd * dt));
        s.y = Math.max(LANE_MIN_Y + 6, Math.min(LANE_MAX_Y - 6, s.y + (dy / distToPos) * (spd * 0.75) * dt));
        if (Math.abs(dx) > 4) s.facing = dx >= 0 ? 1 : -1;
        s.state = 'walk';
        s.walkCycle += dt * 13;
      } else {
        s.facing = target.x >= s.x ? 1 : -1;
        s.state = 'idle';
      }
    }
  }

  // ===== COMBAT & HIT DETECTION =====
  function getActiveHitbox() {
    if (!ATTACK_STATES.has(player.state)) return null;
    const move = currentHero().moves[player.state];
    if (!move || move.projectileOnly) return null;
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
    if (!dummy || dummy.dead || dummy.respawnTimer > 0) return;
    if (dummy.kind === 'boss' && dummy.aiState === 'phase_transition') return;

    // Pathfinder 2e 3-Action Economy Synergy (non-blocking bonus on 3-action chains!)
    let actionMult = 1;
    if (!opts.fromSummon && !player.hasHitThisMove) {
      if (player.actionSynergyTimer > 0) {
        actionMult = 1.25;
      } else if (player.actionPips > 0) {
        player.actionPips--;
        player.actionPipTimer = 0;
        if (player.actionPips === 0) {
          player.actionSynergyTimer = 1.35;
          actionMult = 1.25;
          addFloatText(player.x, player.y - player.z - 134, '3-ACTION SYNERGY! ◆◆◆', '#e9d5ff');
        }
      }
    }

    // TJ Stratagem +50% bonus crit chance on TJ's next hit against a highlighted enemy!
    let critMult = 1;
    let isCrit = false;
    let usedStratagem = false;
    const isTjAttack = !opts.fromSummon && (opts.heroId === 'tj' || (!opts.heroId && currentHero().id === 'tj'));
    if (isTjAttack) {
      const baseCrit = 0.1;
      let critChance = baseCrit;
      if (dummy.stratagemMarked) {
        usedStratagem = true;
        dummy.stratagemMarked = false;
        dummy.stratagemTimer = 0;
        critChance += 0.5;
      }
      if (Math.random() < critChance) {
        isCrit = true;
        critMult = 1.75;
      }
    }

    const finalDmg = Math.max(1, Math.round(damage * (opts.mult || 1) * critMult * actionMult));
    const isFinisher = !!opts.finisher;
    const wasInHitstun = dummy.poiseBroken || dummy.hurtTimer > 0;
    const poiseDmg = Math.max(
      1,
      Math.round(finalDmg * (opts.heavy ? 1.3 : 1.0) * (isFinisher ? 1.35 : 1.0) * (dummy.poiseBroken ? STUN_POISE_DMG_MULT : 1.0))
    );

    let remainingDmg = finalDmg;
    let hitShield = false;
    if (dummy.shieldHp > 0) {
      hitShield = true;
      const absorbed = Math.min(dummy.shieldHp, remainingDmg);
      dummy.shieldHp -= absorbed;
      remainingDmg -= absorbed;
      spawnBurst(dummy.x, dummy.y - dummy.z - 58, '#38bdf8', 10, 170);
      if (dummy.shieldHp <= 0) {
        addFloatText(dummy.x, dummy.y - dummy.z - 108, 'SHIELD BROKEN!', '#38bdf8');
      }
    }
    if (remainingDmg > 0) {
      dummy.hp = Math.max(0, dummy.hp - remainingDmg);
    }

    // Poise reduction (continuous regen happens in update loop even while hit/stunned!)
    dummy.poise = Math.max(0, (dummy.poise ?? dummy.maxPoise ?? 45) - poiseDmg);
    const newlyBroken = !dummy.poiseBroken && dummy.poise <= 0;
    if (newlyBroken) {
      dummy.poiseBroken = true;
    }
    const isStaggered = dummy.poiseBroken;

    dummy.hitFlash = 0.16;
    dummy.wobble = dir * (isStaggered ? (opts.heavy || isCrit ? 1.0 : 0.65) : 0.22);
    player.hasHitThisMove = true;

    // Immobilize / Snare from TJ's Bolas still pins movement even if Poise holds
    if (opts.snare && opts.snare > 0) {
      dummy.snareTimer = Math.max(dummy.snareTimer || 0, opts.snare);
      dummy.vx = 0;
      audio.snare();
      effects.push({ kind: 'ring', x: dummy.x, y: dummy.y - dummy.z - 42, r: 10, maxR: 48, color: '#fbbf24', life: 0.28, maxLife: 0.28 });
      addFloatText(dummy.x, dummy.y - dummy.z - 94, 'IMMOBILIZED!', '#fbbf24');
    }

    // Only flinch / enter hurt animation / apply heavy knockback or launch if Poise is broken!
    if (isStaggered) {
      dummy.hurtTimer = Math.max(dummy.hurtTimer, 0.34);
      if (!opts.snare) {
        if (opts.pull) {
          const pullTargetX = player.x + player.facing * 175;
          dummy.vx = (pullTargetX - dummy.x) * 3.8;
        } else {
          dummy.vx = dummy.snareTimer > 0 ? dir * knockback * 0.15 : dir * knockback;
        }
      }

      if (opts.spike) {
        dummy.vz = -540;
        dummy.spiked = true;
        dummy.downTimer = 0.5;
      } else if (opts.launchZ && dummy.snareTimer <= 0 && !(dummy.kind === 'boss' && dummy.bossPhase === 2)) {
        dummy.vz = opts.launchZ;
        dummy.z = Math.max(dummy.z, 4);
        audio.launch();
        addFloatText(dummy.x, dummy.y - dummy.z - 98, 'LAUNCH!', '#38bdf8');
      } else if (opts.juggleZ && !(dummy.kind === 'boss' && dummy.bossPhase === 2)) {
        dummy.vz = Math.max(dummy.vz, opts.juggleZ);
        dummy.z = Math.max(dummy.z, 10);
      } else if (dummy.z > 6) {
        dummy.vz = Math.max(dummy.vz, 220);
      } else if ((opts.trip || opts.heavy) && !opts.snare && dummy.snareTimer <= 0 && !(dummy.kind === 'boss' && dummy.bossPhase === 2)) {
        dummy.vz = opts.trip ? 250 : 185;
        if (opts.trip) dummy.downTimer = 0.72;
      }
    } else if (opts.pull && !opts.snare) {
      const pullTargetX = player.x + player.facing * 175;
      dummy.vx = (pullTargetX - dummy.x) * 2.1;
    }

    player.combo++;
    player.comboTimer = COMBO_TIMEOUT;
    const spGain = opts.fromSummon ? 2 : 6 + Math.min(6, Math.floor(player.combo / 4));
    player.sp = Math.min(100, player.sp + spGain);

    const isSpreeFinisher = isFinisher && (opts.heroId === 'spree' || (!opts.heroId && currentHero().id === 'spree'));

    if (!opts.fromSummon) {
      hitstop = isSpreeFinisher ? 0.115 : isFinisher ? 0.085 : isCrit ? 0.068 : opts.heavy ? 0.052 : 0.028;
    }
    shake(
      isSpreeFinisher ? 0.34 : isFinisher ? 0.25 : isCrit ? 0.2 : opts.heavy ? 0.16 : opts.fromSummon ? 0.04 : 0.075,
      isSpreeFinisher ? 11.5 : isFinisher ? 8.5 : isCrit ? 7.2 : opts.heavy ? 5.5 : opts.fromSummon ? 1.6 : 2.6
    );
    if (isCrit) {
      audio.critHit();
      if (isFinisher) audio.finisherHit(isSpreeFinisher);
    } else if (isFinisher) {
      audio.finisherHit(isSpreeFinisher);
    } else {
      audio.hit(!!opts.heavy, player.combo);
    }
    popComboBadge();

    const hitY = dummy.y - dummy.z - 54;
    if (newlyBroken && dummy.hp > 0) {
      addFloatText(dummy.x, hitY - 46, 'POISE BREAK!', '#38bdf8');
      effects.push({ kind: 'ring', x: dummy.x, y: hitY, r: 10, maxR: 54, color: '#38bdf8', life: 0.26, maxLife: 0.26 });
    }
    if (isFinisher) {
      effects.push({ kind: 'ring', x: dummy.x, y: hitY, r: 12, maxR: isSpreeFinisher ? 112 : 84, color: isSpreeFinisher ? '#fde047' : (opts.color || '#fde047'), life: 0.34, maxLife: 0.34 });
      effects.push({ kind: 'starburst', x: dummy.x, y: hitY, r: 14, maxR: isSpreeFinisher ? 96 : 72, color: '#fef08a', life: 0.32, maxLife: 0.32 });
      spawnBurst(dummy.x, hitY, isSpreeFinisher ? '#fde047' : (opts.color || '#ffe18d'), isSpreeFinisher ? 26 : 18, isSpreeFinisher ? 280 : 230);
    }
    if (isCrit) {
      effects.push({ kind: 'starburst', x: dummy.x, y: hitY, r: 16, maxR: 78, color: '#fde047', life: 0.34, maxLife: 0.34 });
      spawnBurst(dummy.x, hitY, '#fde047', 18, 250);
      addFloatText(dummy.x, hitY - 34, usedStratagem ? `STRATAGEM CRIT! -${finalDmg}` : `CRIT! -${finalDmg}`, '#fde047');
    } else {
      spawnBurst(dummy.x, hitY, hitShield ? '#38bdf8' : (opts.color || '#ffe18d'), opts.heavy ? 14 : 8, opts.heavy ? 210 : 140);
      const dmgLabel = hitShield && remainingDmg === 0 ? `SHIELD -${finalDmg}` : usedStratagem ? `MARKED -${finalDmg}` : isSpreeFinisher ? `SMASH! -${finalDmg}` : opts.tag ? `${opts.tag} -${finalDmg}` : `-${finalDmg}`;
      addFloatText(dummy.x + (Math.random() - 0.5) * 18, hitY - (isFinisher ? 28 : 22), dmgLabel, hitShield && remainingDmg === 0 ? '#7dd3fc' : usedStratagem || isFinisher ? '#fde047' : opts.color && opts.tag ? opts.color : opts.heavy ? '#fde047' : '#ffffff');
    }

    if (dummy.hp <= 0) {
      dummy.diedInHitstun = wasInHitstun || isStaggered;
      dummy.downTimer = 0.9;
      dummy.snareTimer = 0;
      dummy.shieldHp = 0;
      dummy.stratagemMarked = false;
      dummy.stratagemTimer = 0;
      dummy.lockedTarget = null;
      dummy.pendingHitscan = null;
      dummy.aiState = 'idle';
      dummy.aiTimer = 0;

      if (dummy.kind === 'boss') {
        const isLazarus = dummy.bossKind === 'lazarus';
        dummy.dead = true;
        dummy.respawnTimer = 999999;
        dummy.deathFade = 1.8;
        dummy.stayVisibleAfterKo = true;
        dummy.showMechWreckage = !isLazarus;
        stageState.bossDefeated = true;
        stageState.victoryDelay = 0;
        stageState.kills++;
        bossHudEl?.classList.add('hidden');
        audio.stopMusic();
        hitstop = 0.16;
        shake(0.6, 14);
        effects.push({ kind: 'ring', x: dummy.x, y: hitY, r: 22, maxR: 270, color: '#fde047', life: 0.68, maxLife: 0.68 });
        effects.push({ kind: 'starburst', x: dummy.x, y: hitY, r: 28, maxR: 210, color: isLazarus ? '#38bdf8' : '#c084fc', life: 0.62, maxLife: 0.62 });
        spawnBurst(dummy.x, hitY, '#fde047', 38, 340);
        spawnBurst(dummy.x, hitY, isLazarus ? '#38bdf8' : '#a855f7', 30, 290);
        addFloatText(dummy.x, hitY - 96, isLazarus ? 'TIMELINE SHATTERED!' : 'TITAN MECH DESTROYED!', '#fde047');

        // Clear remaining Sanctum minions so the pass-out & cheering finale is spotless
        for (const bot of dummies) {
          if (bot !== dummy && !bot.dead) {
            bot.dead = true;
            bot.hp = 0;
            bot.deathFade = 0.6;
            bot.lockedTarget = null;
            spawnBurst(bot.x, bot.y - 44, '#38bdf8', 10, 160);
          }
        }
        startBossCutscene(dummy, 'defeat');
      } else {
        dummy.dead = true;
        dummy.respawnTimer = 999999;
        dummy.deathFade = 0.95;
        stageState.kills++;
        addFloatText(dummy.x, hitY - 46, 'KO!', '#4ade80');
        if (dummy.dropsHeal) {
          pickups.push({
            x: Math.max(90, Math.min(STAGE_WIDTH - 90, dummy.x)),
            y: Math.max(LANE_MIN_Y + 12, Math.min(LANE_MAX_Y - 12, dummy.y)),
            heal: 35,
            bobPhase: worldTime,
          });
          addFloatText(dummy.x, hitY - 22, '+HP DROP!', '#4ade80');
        }
      }
    } else {
      dummy.aggroed = true;
      player.maxCombo = Math.max(player.maxCombo, player.combo);

      // Interrupt current action ONLY on Poise Break! Holding Poise keeps attacks/windups going uninterrupted.
      if (isStaggered && (dummy.aiState === 'windup' || dummy.aiState === 'strike' || dummy.aiState === 'shield')) {
        dummy.aiState = 'stalk';
        dummy.aiTimer = 0;
        dummy.lockedTarget = null;
        dummy.pendingHitscan = null;
        dummy.attackCd = Math.max(dummy.attackCd, 0.55);
      }

      if (dummy.kind === 'boss') {
        if (!stageState.bossActivated) triggerBossIntro(dummy);
        dummy.vx *= dummy.bossPhase === 2 ? 0.25 : 0.5;
        if (opts.snare && opts.snare > 0) dummy.snareTimer = Math.min(dummy.snareTimer, 1.6);
        if (!stageState.bossEnraged && dummy.hp <= dummy.maxHp * 0.5) {
          triggerBossEnrage(dummy);
        }
      }
    }
    updateHudBars();
    updateStageHud();
  }

  function damagePlayer(amount, knockDir, heavy = false) {
    // No invulnerability frames during or after hit-stun!
    if (player.state === 'ko' || stageState.bossDefeated || cutscene.active) return;

    const dmg = Math.max(1, Math.round(amount));
    const wasInHitstun = player.state === 'hurt' || player.poiseBroken;
    const poiseDmg = Math.max(1, Math.round(dmg * (heavy ? 1.3 : 1.0) * (player.poiseBroken ? STUN_POISE_DMG_MULT : 1.0)));

    player.hp = Math.max(0, player.hp - dmg);
    player.poise = Math.max(0, player.poise - poiseDmg);
    player.hitFlash = 0.16;

    const newlyBroken = !player.poiseBroken && player.poise <= 0;
    if (newlyBroken) {
      player.poiseBroken = true;
    }

    if (player.hp <= 0) {
      clearChargeAndStack(true);
      player.lightStep = 0;
      player.heavyStep = 0;
      player.chainWindow = 0;
      player.bufferedAction = null;
      player.koKeepHurt = wasInHitstun || player.poiseBroken;
      player.state = 'ko';
      player.stateTime = 0;
      player.stateDuration = 1.4;
      player.vx = knockDir * (heavy ? 245 : 165);
      player.vy = 0;
      if (!player.koKeepHurt) player.vz = 260;
      audio.ko();
      shake(0.28, 8);
      spawnBurst(player.x, player.y - 46, '#ff5d73', 18, 185);
      addFloatText(player.x, player.y - 115, stageState.revives > 0 ? 'DOWN! REVIVING...' : 'DOWN! NO REVIVES LEFT!', '#ff5d73');
      showCallout(stageState.revives > 0 ? `${currentHero().name}: DOWN — REVIVING (${stageState.revives - 1} LEFT AFTER)` : `${currentHero().name}: DOWN — NO REVIVES LEFT!`, '#ff5d73');
    } else if (!player.poiseBroken && player.poise > 0) {
      // Holding Poise: take HP damage normally without interrupting current action or forcing hurt animation!
      audio.hurt();
      shake(heavy ? 0.11 : 0.06, heavy ? 3.8 : 2.0);
      spawnBurst(player.x, player.y - player.z - 54, '#ff5d73', heavy ? 10 : 6, 130);
      addFloatText(player.x, player.y - player.z - 112, `-${dmg}`, '#ff5d73');
    } else {
      // Poise broken -> immediately interrupt current action and enter/hold 'hurt' animation!
      clearChargeAndStack(true);
      player.lightStep = 0;
      player.heavyStep = 0;
      player.chainWindow = 0;
      player.bufferedAction = null;
      player.state = 'hurt';
      player.stateTime = 0;
      player.stateDuration = heavy ? 0.36 : 0.28;
      player.vx = knockDir * (heavy ? 225 : 145);
      player.vy = 0;
      if (heavy && newlyBroken) player.vz = 165;
      audio.hurt();
      shake(heavy ? 0.2 : 0.12, heavy ? 6.5 : 3.8);
      spawnBurst(player.x, player.y - player.z - 54, '#ff5d73', heavy ? 14 : 9, 155);
      if (newlyBroken) {
        addFloatText(player.x, player.y - player.z - 134, 'POISE BREAK!', '#38bdf8');
      }
      addFloatText(player.x, player.y - player.z - 112, `-${dmg}`, '#ff5d73');
    }
    updateHudBars();
  }

  function startBossCutscene(boss, kind = 'intro') {
    const lines =
      kind === 'phase2'
        ? CURRENT_LEVEL?.bossPhase2Cutscene
        : kind === 'defeat'
          ? CURRENT_LEVEL?.bossDefeatCutscene
          : CURRENT_LEVEL?.bossCutscene;

    if (!lines || !lines.length) {
      if (kind === 'phase2') launchPhase2MechDrop(boss);
      else if (kind === 'defeat') triggerVictorySlam();
      else {
        audio.playTrack('boss1');
        showCallout('BOSS ENCOUNTER — PRINCIPAL LYRA (PHASE 1)!', '#c084fc');
        updateStageHud();
      }
      return;
    }

    cutscene.active = true;
    cutscene.kind = kind;
    cutscene.lines = lines;
    cutscene.index = 0;
    cutscene.charIdx = 0;
    cutscene.charTimer = 0;
    cutscene.boss = boss;
    cutscene.villainLineup = [];
    cutscene.heroLineup = [];

    // Freeze all combat motion, inputs & stray projectiles cleanly
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    resetJoystick();
    clearChargeAndStack(false);
    projectiles = [];
    enemyProjectiles = [];
    sigilHazards = [];
    floatTexts = [];
    player.vx = 0;
    player.vy = 0;
    player.vz = 0;
    player.z = 0;
    player.state = 'idle';
    player.stateTime = 0;
    player.facing = 1;

    // Position the Fated Five on the left side of the Sanctum facing the boss
    const heroBaseX = BOSS_ARENA_X + 390;
    const heroBaseY = LANE_MID_Y;
    cutscene.heroLineup.push({ ref: player, tx: heroBaseX, ty: heroBaseY, isPlayer: true });
    const allyOffsets = [
      { ox: -96, oy: -76 },
      { ox: -108, oy: 76 },
      { ox: -184, oy: -44 },
      { ox: -194, oy: 48 },
    ];
    allies.forEach((a, i) => {
      const slot = allyOffsets[i % allyOffsets.length];
      a.state = 'idle';
      a.facing = 1;
      cutscene.heroLineup.push({ ref: a, tx: heroBaseX + slot.ox, ty: heroBaseY + slot.oy, isPlayer: false });
    });

    // Position boss front-center-right
    const bossX = kind === 'defeat' ? BOSS_ARENA_X + 830 : BOSS_ARENA_X + 880;
    const bossY = LANE_MID_Y;
    boss.aiState = 'idle';
    boss.vx = 0;
    boss.vz = 0;
    boss.z = 0;
    boss.hurtTimer = 0;
    boss.downTimer = 0;
    boss.snareTimer = 0;
    boss.facing = -1;
    cutscene.villainLineup.push({ ref: boss, tx: bossX, ty: bossY });

    // During intro (and phase2 if any minions remain), line up all living minions beside the boss!
    if (kind !== 'defeat') {
      const livingBots = dummies.filter((d) => !d.dead && d.kind !== 'boss');
      livingBots.sort((a, b) => b.x - a.x);
      const botSlots = [
        { ox: 108, oy: -82 },
        { ox: 118, oy: 84 },
        { ox: 204, oy: -48 },
        { ox: 214, oy: 56 },
        { ox: 292, oy: -86 },
        { ox: 300, oy: 82 },
        { ox: 372, oy: -26 },
        { ox: 376, oy: 36 },
      ];
      livingBots.forEach((bot, idx) => {
        const slot = botSlots[idx % botSlots.length];
        const rowExtra = Math.floor(idx / botSlots.length) * 48;
        bot.aiState = 'idle';
        bot.vx = 0;
        bot.vz = 0;
        bot.z = 0;
        bot.hurtTimer = 0;
        bot.downTimer = 0;
        bot.snareTimer = 0;
        bot.facing = -1;
        bot.aggroed = true;
        cutscene.villainLineup.push({
          ref: bot,
          tx: Math.min(STAGE_WIDTH - 95, bossX + slot.ox + rowExtra),
          ty: Math.max(LANE_MIN_Y + 18, Math.min(LANE_MAX_Y - 18, bossY + slot.oy)),
        });
      });
    }

    cutscene.targetCamX = Math.max(0, Math.min(STAGE_WIDTH - VIEW_W, (heroBaseX + bossX) * 0.5 - VIEW_W * 0.5));

    gameScreen.classList.add('in-cutscene');
    bossHudEl?.classList.add('hidden');
    cutsceneOverlayEl?.classList.remove('hidden');
    if (kind === 'intro' || kind === 'phase2') {
      audio.playTrack('cutscene');
    } else {
      audio.stopMusic();
    }
    showCutsceneBeat(0);
  }

  function showCutsceneBeat(idx) {
    const beat = cutscene.lines[idx];
    if (!beat) return;
    cutscene.index = idx;
    cutscene.charIdx = 0;
    cutscene.charTimer = 0;
    if (cutsceneSpeakerEl) cutsceneSpeakerEl.textContent = beat.speaker || 'PRINCIPAL LYRA';
    if (cutsceneTitleEl) cutsceneTitleEl.textContent = beat.title || 'THE NEXUS ACADEMY';
    if (cutsceneStepEl) cutsceneStepEl.textContent = `${idx + 1} / ${cutscene.lines.length}`;
    if (cutsceneTextEl) cutsceneTextEl.textContent = '';
    if (btnCutsceneNext) {
      const isLast = idx === cutscene.lines.length - 1;
      const finalLabel =
        cutscene.kind === 'phase2'
          ? 'DEPLOY MECH! &#9889;'
          : cutscene.kind === 'defeat'
            ? 'VICTORY! &#9733;'
            : 'FIGHT! &#9876;';
      btnCutsceneNext.innerHTML = isLast ? finalLabel : 'NEXT &#9654;';
    }
    if (cutscenePortraitEl) {
      const pid = beat.portrait || 'principal_lyra_p1';
      const fkey = beat.frame || 'idle_0';
      const src = manifest?.[pid]?.[fkey]?.src || manifest?.[pid]?.idle_0?.src || '';
      if (src) cutscenePortraitEl.src = src.startsWith('data:') ? src : (src.startsWith('/') ? `.${src}` : src);
    }
    if (cutscene.boss) {
      cutscene.boss.cutsceneSpriteId = beat.forceSprite || null;
      cutscene.boss.cutscenePose = beat.pose || 'idle_0';
      if (beat.shake) {
        shake(0.28, 7.5);
        effects.push({ kind: 'ring', x: cutscene.boss.x, y: cutscene.boss.y - 76, r: 16, maxR: 155, color: '#c084fc', life: 0.44, maxLife: 0.44 });
        spawnBurst(cutscene.boss.x, cutscene.boss.y - 82, '#c084fc', 16, 190);
      }
      if (beat.thud) {
        audio.passOutThud();
        shake(0.16, 4.5);
        spawnDust(cutscene.boss.x, cutscene.boss.y, 12);
      }
    }
    if (beat.cheerHeroes) {
      stageState.victoryCheer = true;
    }
  }

  function advanceBossCutscene() {
    if (!cutscene.active) return;
    const beat = cutscene.lines[cutscene.index];
    if (!beat) {
      endBossCutscene();
      return;
    }
    if (cutscene.charIdx < beat.text.length) {
      cutscene.charIdx = beat.text.length;
      if (cutsceneTextEl) cutsceneTextEl.textContent = beat.text;
      audio.select();
      return;
    }
    if (cutscene.index + 1 < cutscene.lines.length) {
      audio.select();
      showCutsceneBeat(cutscene.index + 1);
    } else {
      endBossCutscene();
    }
  }

  function triggerVictorySlam() {
    if (stageState.victorySlamShown) return;
    stageState.victorySlamShown = true;
    stageState.victoryCheer = true;
    stageState.victoryDelay = 2.4;

    if (cutscene.boss) {
      if (cutscene.boss.bossKind === 'lazarus') {
        cutscene.boss.cutsceneSpriteId = 'lazarus_boss';
        cutscene.boss.cutscenePose = 'ko';
        cutscene.boss.stayVisibleAfterKo = true;
        cutscene.boss.showMechWreckage = false;
      } else {
        // Keep Lyra passed out cold on the Sanctum floor while the Fated Five cheer!
        cutscene.boss.cutsceneSpriteId = 'principal_lyra_p1';
        cutscene.boss.cutscenePose = 'passed_out';
        cutscene.boss.stayVisibleAfterKo = true;
        cutscene.boss.showMechWreckage = true;
      }
    }

    // SLAM "VICTORY: <BOSS> DEFEATED" onto the screen with a massive BOOM!
    if (victorySlamSubEl) {
      victorySlamSubEl.textContent = CURRENT_LEVEL?.victorySlamSub || 'LYRA DEFEATED';
    }
    calloutTimer = 0;
    player.chainHistory = [];
    player.combo = 0;
    moveCallout?.classList.remove('show');
    comboChainEl?.classList.add('hidden');
    if (victorySlamEl) {
      victorySlamEl.classList.remove('hidden', 'slam-active');
      void victorySlamEl.offsetWidth;
      victorySlamEl.classList.add('slam-active');
    }
    audio.stopMusic();
    audio.victorySlam();
    shake(0.52, 15);
    setTimeout(() => {
      if (mode === 'play' && stageState.bossDefeated) audio.victoryFanfare();
    }, 480);

    // Celebratory golden & cosmic starbursts + confetti across the Sanctum!
    const midX = cameraX + VIEW_W * 0.5;
    effects.push({ kind: 'ring', x: midX, y: 240, r: 28, maxR: 340, color: '#fde047', life: 0.72, maxLife: 0.72 });
    effects.push({ kind: 'starburst', x: midX, y: 240, r: 30, maxR: 220, color: '#c084fc', life: 0.65, maxLife: 0.65 });
    for (const c of ['#fde047', '#c084fc', '#38bdf8', '#4ade80', '#ffffff']) {
      spawnBurst(player.x, player.y - 90, c, 12, 260);
      spawnBurst(midX, 220, c, 14, 320);
    }
    updateStageHud();
  }

  function endBossCutscene() {
    if (!cutscene.active) return;
    const finishedKind = cutscene.kind;
    const bossRef = cutscene.boss;
    cutscene.active = false;
    cutsceneOverlayEl?.classList.add('hidden');
    gameScreen.classList.remove('in-cutscene');

    if (finishedKind === 'phase2' && bossRef) {
      bossRef.cutscenePose = null;
      bossRef.cutsceneSpriteId = null;
      launchPhase2MechDrop(bossRef);
      return;
    }

    if (finishedKind === 'defeat') {
      triggerVictorySlam();
      return;
    }

    // Default: 'intro' -> start Boss Phase 1 combat!
    if (bossRef) {
      bossRef.cutscenePose = null;
      bossRef.cutsceneSpriteId = null;
      bossRef.attackCd = 0.85;
    }
    const isLazarus = bossRef?.bossKind === 'lazarus';
    audio.bossWarning();
    audio.playTrack(CURRENT_LEVEL?.bossTrack1 || 'boss1');
    shake(0.3, 7.5);
    if (bossRef) {
      effects.push({ kind: 'ring', x: bossRef.x, y: bossRef.y - 72, r: 16, maxR: 175, color: isLazarus ? '#f59e0b' : '#c084fc', life: 0.48, maxLife: 0.48 });
    }
    const bName = CURRENT_LEVEL?.bossNameP1 || 'PRINCIPAL LYRA';
    showCallout(`BOSS FIGHT — ${bName} (PHASE 1)!`, isLazarus ? '#f59e0b' : '#c084fc');
    updateStageHud();
  }

  function triggerBossIntro(boss) {
    if (stageState.bossActivated) return;
    stageState.bossActivated = true;
    boss.aggroed = true;

    if (boss.bossKind === 'lazarus') {
      // Lazarus summons Warped Doggins Echoes to flank him in the Sanctum of the Shattered Sun!
      const esc1 = createEnemy({ id: nextEnemyId++, label: 'GUNNER ECHO', kind: 'chrono_gunner_doggins', x: Math.min(STAGE_WIDTH - 140, boss.x + 135), y: LANE_MIN_Y + 56, hp: 90 });
      const esc2 = createEnemy({ id: nextEnemyId++, label: 'MAGE ECHO', kind: 'chrono_mage_doggins', x: Math.min(STAGE_WIDTH - 120, boss.x + 155), y: LANE_MAX_Y - 56, hp: 100 });
      esc1.aggroed = true;
      esc2.aggroed = true;
      dummies.push(esc1, esc2);
    } else {
      // Principal Lyra summons her Sanctum Faculty Guard to line up beside her!
      const esc1 = createEnemy({ id: nextEnemyId++, label: 'HALL MONITOR', kind: 'hall_monitor_drone', x: Math.min(STAGE_WIDTH - 140, boss.x + 130), y: LANE_MIN_Y + 56, hp: 80 });
      const esc2 = createEnemy({ id: nextEnemyId++, label: 'PROF. ESCORT', kind: 'automaton_professor', x: Math.min(STAGE_WIDTH - 120, boss.x + 150), y: LANE_MAX_Y - 56, hp: 90 });
      esc1.aggroed = true;
      esc2.aggroed = true;
      dummies.push(esc1, esc2);
    }

    startBossCutscene(boss, 'intro');
  }

  function launchPhase2MechDrop(boss) {
    boss.bossPhase = 2;
    boss.z = 0;
    boss.vz = 0;
    boss.vx = 0;
    boss.hurtTimer = 0;
    boss.downTimer = 0;
    boss.snareTimer = 0;
    boss.speed = boss.phase2Speed || 128;
    boss.atkRange = boss.phase2AtkRange || 186;
    boss.atkDamage = boss.phase2AtkDamage || 22;
    boss.maxPoise = boss.phase2MaxPoise || 155;
    boss.poise = boss.maxPoise;
    boss.poiseRegen = boss.phase2PoiseRegen || 68;
    boss.poiseBroken = false;
    boss.lockedTarget = null;
    boss.pendingHitscan = null;
    boss.windupDur = 0.54;
    boss.recoverDur = 0.52;

    if (boss.bossKind === 'lazarus') {
      // Stage 2 Boss Lazarus: PARADOX OVERDRIVE — summons an instant trio of Warped Doggins duplicates!
      boss.label = CURRENT_LEVEL?.bossNameP2 || 'LAZARUS · PARADOX';
      boss.aiState = 'stalk';
      boss.attackCd = 0.65;
      audio.bossWarning();
      audio.playTrack(CURRENT_LEVEL?.bossTrack2 || 'lazarus2');
      shake(0.42, 11);
      effects.push({ kind: 'ring', x: boss.x, y: boss.y - 96, r: 22, maxR: 260, color: '#38bdf8', life: 0.56, maxLife: 0.56 });
      effects.push({ kind: 'ring', x: boss.x, y: boss.y - 96, r: 14, maxR: 195, color: '#fde047', life: 0.46, maxLife: 0.46 });
      spawnBurst(boss.x, boss.y - 96, '#38bdf8', 26, 260);
      spawnBurst(boss.x, boss.y - 96, '#f59e0b', 22, 240);
      addFloatText(boss.x, boss.y - 190, 'PARADOX OVERDRIVE!', '#38bdf8');
      showCallout('PHASE 2 — LAZARUS · TIMELINE PARADOX OVERDRIVE!', '#38bdf8');

      const r1 = createEnemy({ id: nextEnemyId++, label: 'BRUTE ECHO', kind: 'chrono_brute_doggins', x: Math.max(BOSS_ARENA_X + 120, boss.x - 180), y: LANE_MID_Y, hp: 130 });
      const r2 = createEnemy({ id: nextEnemyId++, label: 'GUNNER ECHO', kind: 'chrono_gunner_doggins', x: Math.min(STAGE_WIDTH - 120, boss.x + 165), y: LANE_MIN_Y + 56, hp: 90 });
      const r3 = createEnemy({ id: nextEnemyId++, label: 'MAGE ECHO', kind: 'chrono_mage_doggins', x: Math.max(BOSS_ARENA_X + 100, player.x - 220), y: LANE_MAX_Y - 56, hp: 95 });
      for (const r of [r1, r2, r3]) {
        r.aggroed = true;
        effects.push({ kind: 'rift_portal', x: r.x, y: r.y - 52, color: '#38bdf8', life: 0.52, maxLife: 0.52 });
      }
      dummies.push(r1, r2, r3);
      pickups.push({ x: Math.max(BOSS_ARENA_X + 180, Math.min(STAGE_WIDTH - 200, (player.x + boss.x) * 0.5)), y: LANE_MID_Y, heal: 45, bobPhase: worldTime });
      updateStageHud();
      return;
    }

    boss.label = CURRENT_LEVEL?.bossNameP2 || "PRINCIPAL LYRA · TITAN MECH";
    boss.aiState = 'phase_transition';
    boss.phaseTransTimer = 1.75;
    boss.mechDropZ = 480;
    boss.windupDur = 0.56;
    boss.recoverDur = 0.54;
    audio.bossWarning();
    audio.playTrack(CURRENT_LEVEL?.bossTrack2 || 'boss2');
    shake(0.42, 11);
    effects.push({ kind: 'ring', x: boss.x, y: boss.y - 76, r: 22, maxR: 230, color: '#c084fc', life: 0.54, maxLife: 0.54 });
    spawnBurst(boss.x, boss.y - 76, '#c084fc', 28, 250);
    addFloatText(boss.x, boss.y - 170, 'FOR TOMMEN! TITAN MECH!', '#fde047');
    showCallout('PHASE 2 — NEXUS TITAN ARMOR DEPLOYED!', '#f43f5e');

    // Reinforce with a Librarian Construct + Hall Monitor Drone + Arena Med-Pack
    const r1 = createEnemy({ id: nextEnemyId++, label: 'SANCTUM LIBRARIAN', kind: 'librarian_construct', x: Math.min(STAGE_WIDTH - 120, boss.x + 175), y: LANE_MIN_Y + 62, hp: 100 });
    const r2 = createEnemy({ id: nextEnemyId++, label: 'HALL MONITOR', kind: 'hall_monitor_drone', x: Math.max(BOSS_ARENA_X + 100, player.x - 230), y: LANE_MAX_Y - 62, hp: 85 });
    r1.aggroed = true;
    r2.aggroed = true;
    dummies.push(r1, r2);
    pickups.push({ x: Math.max(BOSS_ARENA_X + 180, Math.min(STAGE_WIDTH - 200, (player.x + boss.x) * 0.5)), y: LANE_MID_Y, heal: 40, bobPhase: worldTime });
    updateStageHud();
  }

  function triggerBossEnrage(boss) {
    if (stageState.bossEnraged) return;
    stageState.bossEnraged = true;
    startBossCutscene(boss, 'phase2');
  }

  function showGameOver() {
    if (stageState.gameOver) return;
    stageState.gameOver = true;
    const elapsed = Math.max(1, Math.round(worldTime - stageState.startTime));
    const mins = Math.floor(elapsed / 60);
    const secs = String(elapsed % 60).padStart(2, '0');
    if (gameoverSubEl) gameoverSubEl.textContent = `${currentHero().name} IS DOWN — NO REVIVES LEFT`;
    if (gameoverStatsEl) {
      gameoverStatsEl.innerHTML = `
        <div class="v-stat"><strong>${stageState.kills}</strong><span>${currentLevelId === 'level2' ? "ECHOES KO'D" : "BOTS KO'D"}</span></div>
        <div class="v-stat"><strong>${player.maxCombo}</strong><span>MAX COMBO</span></div>
        <div class="v-stat"><strong>${mins}:${secs}</strong><span>SURVIVED</span></div>
      `;
    }
    gameoverOverlayEl?.classList.remove('hidden');
    updateHudBars();
  }

  function showVictoryScreen() {
    if (stageState.victoryShown) return;
    stageState.victoryShown = true;
    victorySlamEl?.classList.add('hidden');
    const elapsed = Math.max(1, Math.round(worldTime - stageState.startTime));
    const mins = Math.floor(elapsed / 60);
    const secs = String(elapsed % 60).padStart(2, '0');
    const isStage2 = currentLevelId === 'level2';
    if (victoryEyebrowEl) {
      victoryEyebrowEl.textContent = CURRENT_LEVEL?.victoryEyebrow || 'LEVEL 1 · THE NEXUS ACADEMY LIBERATED';
    }
    victorySubEl.textContent = isStage2
      ? `${currentHero().name} & THE FATED FIVE SHATTERED LAZARUS'S TIME ARMY!`
      : `${currentHero().name} & THE FATED FIVE DEFEATED PRINCIPAL LYRA!`;
    victoryStatsEl.innerHTML = `
      <div class="v-stat"><strong>${stageState.kills}</strong><span>${isStage2 ? "ECHOES KO'D" : "BOTS KO'D"}</span></div>
      <div class="v-stat"><strong>${player.maxCombo}</strong><span>MAX COMBO</span></div>
      <div class="v-stat"><strong>${mins}:${secs}</strong><span>CLEAR TIME</span></div>
    `;
    if (btnNextStage) {
      btnNextStage.classList.toggle('hidden', currentLevelId !== 'level1' || !window.FATED_LEVELS?.level2);
    }
    victoryOverlayEl?.classList.remove('hidden');
  }

  function updateStageHud() {
    const boss = dummies.find((d) => d.kind === 'boss');
    if (boss && !boss.dead && stageState.bossActivated && !cutscene.active) {
      bossHudEl?.classList.remove('hidden');
      bossHudEl?.classList.toggle('enraged', stageState.bossEnraged);
      bossPhaseEl.textContent =
        boss.bossPhase === 2
          ? (boss.bossKind === 'lazarus' ? 'PHASE 2 · PARADOX' : 'PHASE 2 · TITAN MECH')
          : 'PHASE 1';
      bossNameEl.textContent = boss.label;
      bossHpTextEl.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
      bossHpFillEl.style.width = `${Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100))}%`;
    } else {
      bossHudEl?.classList.add('hidden');
    }

    // Update Nexus Academy Zone Pill (Courtyard -> Hallway -> Sanctum)
    if (CURRENT_LEVEL && CURRENT_LEVEL.getZoneInfo && zoneCodeEl && zoneNameEl) {
      const zInfo = CURRENT_LEVEL.getZoneInfo(player.x);
      if (stageState.currentZone !== zInfo.index) {
        stageState.currentZone = zInfo.index;
        zoneCodeEl.textContent = zInfo.code;
        zoneNameEl.textContent = zInfo.name;
        if (mode === 'play' && zInfo.index > 1 && !cutscene.active) {
          showCallout(`${zInfo.code} · ${zInfo.name}`, zInfo.accent);
        }
      }
    }

    // Show arcade GO -> arrow when no living enemy is nearby on-screen and more enemies wait ahead!
    const livingAhead = dummies.some((d) => !d.dead && d.respawnTimer <= 0 && d.x > cameraX + VIEW_W - 60);
    const livingOnScreen = dummies.some((d) => !d.dead && d.respawnTimer <= 0 && d.x >= cameraX - 40 && d.x <= cameraX + VIEW_W + 20);
    if (mode === 'play' && !stageState.bossDefeated && !cutscene.active && livingAhead && !livingOnScreen) {
      goArrowEl?.classList.remove('hidden');
    } else {
      goArrowEl?.classList.add('hidden');
    }
  }

  // ===== UPDATE LOOP =====
  function update(dt) {
    if (stageState.gameOver) return;
    worldTime += dt;
    if (player.swapCooldown > 0) player.swapCooldown = Math.max(0, player.swapCooldown - dt);

    if (calloutTimer > 0) {
      calloutTimer -= dt;
      if (calloutTimer <= 0) moveCallout.classList.remove('show');
    }

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    // Frozen Boss Cutscene Mode: glide heroes & villains into lineup + typewriter monologue!
    if (cutscene.active) {
      const lerp = 1 - Math.exp(-dt * 6.5);
      cameraX += (cutscene.targetCamX - cameraX) * lerp;
      for (const h of cutscene.heroLineup) {
        h.ref.x += (h.tx - h.ref.x) * lerp;
        h.ref.y += (h.ty - h.ref.y) * lerp;
        h.ref.facing = 1;
        h.ref.state = 'idle';
      }
      for (const v of cutscene.villainLineup) {
        v.ref.x += (v.tx - v.ref.x) * lerp;
        v.ref.y += (v.ty - v.ref.y) * lerp;
        v.ref.facing = -1;
        v.ref.aiState = 'idle';
      }
      for (let i = effects.length - 1; i >= 0; i--) {
        effects[i].life -= dt;
        if (effects[i].life <= 0) effects.splice(i, 1);
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 260 * dt;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      const beat = cutscene.lines[cutscene.index];
      if (beat && cutscene.charIdx < beat.text.length) {
        cutscene.charTimer += dt * 48;
        const nextIdx = Math.min(beat.text.length, Math.floor(cutscene.charTimer));
        if (nextIdx > cutscene.charIdx) {
          if (nextIdx % 3 === 0) audio.dialogBlip(true);
          cutscene.charIdx = nextIdx;
          if (cutsceneTextEl) cutsceneTextEl.textContent = beat.text.slice(0, nextIdx);
        }
      }
      updateStageHud();
      return;
    }

    if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt);
    if (player.landSquash > 0) player.landSquash = Math.max(0, player.landSquash - dt);

    // Continuous player Poise regeneration (runs even while being hit or stunned — anti-stunlock!)
    if (player.state !== 'ko') {
      player.poise = Math.min(player.maxPoise, player.poise + player.poiseRegen * dt);
      if (player.poiseBroken && player.poise >= player.maxPoise * POISE_EXIT_RATIO) {
        player.poiseBroken = false;
        if (player.state === 'hurt') {
          player.state = 'idle';
          player.stateTime = 0;
          player.cancelBonus = 1;
        }
      }
    }

    // Universal Auto Lock-On tracking for single-target ranged heroes (Remy, TJ)
    player.lockRange = getPlayerLockRange();
    player.lockedTarget = player.lockRange > 0 ? findLockedTarget(player, player.lockRange, getEnemyTargets()) : null;

    // Pathfinder 2e 3-Action Economy Pip recharge & synergy window
    if (player.actionSynergyTimer > 0) {
      player.actionSynergyTimer = Math.max(0, player.actionSynergyTimer - dt);
      if (player.actionSynergyTimer <= 0) {
        player.actionPips = 3;
        player.actionPipTimer = 0;
      }
    } else if (player.actionPips < 3) {
      player.actionPipTimer += dt;
      if (player.actionPipTimer >= 0.68) {
        player.actionPipTimer = 0;
        player.actionPips = Math.min(3, player.actionPips + 1);
      }
    }

    if (stageState.bossDefeated && stageState.victorySlamShown && !stageState.victoryShown) {
      stageState.victoryDelay -= dt;
      if (stageState.victoryDelay <= 0) {
        showVictoryScreen();
      }
    }
    if (player.chainWindow > 0 && !ATTACK_STATES.has(player.state)) {
      player.chainWindow = Math.max(0, player.chainWindow - dt);
      if (player.chainWindow <= 0) {
        player.lightStep = 0;
        player.heavyStep = 0;
      }
    }

    // Decay Doggins stacked combo duplicates cleanly if combo finishes or drops
    if (player.stackedDupTimer > 0) {
      player.stackedDupTimer -= dt;
      if (player.stackedDupTimer <= 0 && player.stackedDups.length > 0) {
        spawnBurst(player.x - player.facing * 26, player.y - player.z - 62, '#c084fc', 12, 145);
        player.stackedDups = [];
        player.stackedFinisherDups = [];
      }
    }

    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    const hero = currentHero();
    if (player.sp < 100) player.sp = Math.min(100, player.sp + dt * 16);
    if (player.swapFlash > 0) player.swapFlash = Math.max(0, player.swapFlash - dt);

    // Fire scheduled extra multi-hit ticks (stacked duplicate finisher strikes, Hyper Beam ticks, twin hitscan shots)
    for (let i = player.pendingExtraHits.length - 1; i >= 0; i--) {
      const h = player.pendingExtraHits[i];
      h.delay -= dt;
      if (h.delay <= 0) {
        player.pendingExtraHits.splice(i, 1);
        if (h.dummy && !h.dummy.dead && h.dummy.respawnTimer <= 0) {
          if (h.hitscan) {
            const sx = player.x + player.facing * 48;
            const sy = player.y - player.z - (h.hitscan.heroId === 'tj' ? 58 : 42);
            const tp = getTargetHitPoint(h.dummy);
            spawnHitscanFlash(sx, sy, tp.x, tp.y, h.hitscan.color, '#ffffff', h.hitscan.thickness, 0.12);
          }
          applyHitToDummy(h.dummy, h.damage, h.knockback, h.dir, h.opts);
        }
      }
    }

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

    const isCharging = player.state === 'charging';
    const isSpecialCharging = player.state === 'special_charging';
    const isAttacking = ATTACK_STATES.has(player.state);
    const isLocked = isCharging || isSpecialCharging || isAttacking || player.state === 'hurt' || player.state === 'ko';

    if (isSpecialCharging) {
      const move = hero.moves.special;
      const maxCharge = move?.maxChargeTime || 1.25;
      player.stateTime += dt;
      player.chargeTime += dt;
      player.vx *= Math.pow(0.02, dt);
      player.vy *= Math.pow(0.02, dt);

      // Allow aiming left/right while charging Special!
      if (keys.ArrowLeft || keys.KeyA || (joystick.active && joystick.dx < -0.25)) player.facing = -1;
      else if (keys.ArrowRight || keys.KeyD || (joystick.active && joystick.dx > 0.25)) player.facing = 1;

      if (hero.specialKind === 'stratagem') {
        // TJ: Hold to highlight additional enemies every 0.36s!
        const desiredCount = 1 + Math.floor(player.chargeTime / 0.36);
        while (player.stratagemTargets.length < desiredCount) {
          const added = pickNextStratagemTarget();
          if (!added) break;
          const cnt = player.stratagemTargets.length;
          player.chargeTier = cnt >= 4 ? 2 : cnt >= 2 ? 1 : 0;
          showCallout(`${hero.name}: ${cnt} ${cnt === 1 ? 'ENEMY' : 'ENEMIES'} HIGHLIGHTED (+50% CRIT) — RELEASE TO LOCK!`, '#fde047');
          updateActionLabels();
        }
        // Subtle golden glint motes while TJ judges foes
        if (Math.random() < 0.28) {
          particles.push({
            x: player.x + (Math.random() - 0.5) * 44,
            y: player.y - player.z - 78 + (Math.random() - 0.5) * 34,
            vx: (Math.random() - 0.5) * 30,
            vy: -35 - Math.random() * 25,
            size: 2.8,
            color: '#fde047',
            life: 0.28,
            maxLife: 0.28,
          });
        }
        if ((!player.specialHeld && player.chargeTime >= 0.14) || player.chargeTime >= 2.4) {
          releaseStratagem();
        }
      } else if (hero.specialKind === 'drain_vines') {
        const ratio = Math.min(1, player.chargeTime / maxCharge);
        const newTier = ratio >= 0.94 ? 2 : ratio >= 0.44 ? 1 : 0;

        if (newTier > player.chargeTier) {
          player.chargeTier = newTier;
          audio.chargePulse(newTier);
          const tierColor = newTier === 2 ? '#fde047' : '#4ade80';
          effects.push({ kind: 'ring', x: player.x, y: player.y - 46, r: 74, maxR: 14, color: tierColor, life: 0.28, maxLife: 0.28 });
          spawnBurst(player.x, player.y - 54, tierColor, 14, 175);
          shake(newTier === 2 ? 0.13 : 0.06, newTier === 2 ? 3.8 : 2);
          addFloatText(player.x, player.y - player.z - 142, newTier === 2 ? 'MAX DRAIN READY!' : 'LV.2 BRAMBLE!', tierColor);
          showCallout(`${hero.name}: ${newTier === 2 ? 'MAX SIPHONING BRAMBLE READY — RELEASE TO DRAIN & HEAL!' : 'CHARGED BRAMBLE READY!'}`, tierColor);
          updateActionLabels();
        }

        // Swirling emerald leaves & golden vitality motes gathering around Bodie's wooden shield!
        if (Math.random() < (0.4 + ratio * 0.45)) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 56 + ratio * 84 + Math.random() * 24;
          particles.push({
            x: player.x + Math.cos(ang) * dist,
            y: player.y - 44 + Math.sin(ang) * dist * 0.45,
            vx: -Math.cos(ang) * (130 + ratio * 95),
            vy: -Math.sin(ang) * (60 + ratio * 45) - 20,
            size: 3 + player.chargeTier,
            color: player.chargeTier >= 2 && Math.random() < 0.35 ? '#fde047' : '#4ade80',
            life: 0.28,
            maxLife: 0.28,
          });
        }

        if ((!player.specialHeld && player.chargeTime >= 0.14) || player.chargeTime >= 2.6) {
          releaseDrainVines();
        }
      } else if (hero.specialKind === 'erratta_cannon') {
        const ratio = Math.min(1, player.chargeTime / maxCharge);
        const newTier = ratio >= 0.94 ? 2 : ratio >= 0.44 ? 1 : 0;
        const mx = player.x + player.facing * 52;
        const my = player.y - player.z - 42;

        if (newTier > player.chargeTier) {
          player.chargeTier = newTier;
          audio.chargePulse(newTier);
          const tierColor = newTier === 2 ? '#fde047' : '#fb923c';
          effects.push({ kind: 'ring', x: mx, y: my, r: 58, maxR: 10, color: tierColor, life: 0.28, maxLife: 0.28 });
          spawnBurst(mx, my, '#f97316', 8, 165);
          spawnBurst(mx, my, '#38bdf8', 8, 165);
          spawnBurst(mx, my, '#4ade80', 6, 150);
          shake(newTier === 2 ? 0.13 : 0.06, newTier === 2 ? 3.8 : 2);
          addFloatText(player.x, player.y - player.z - 122, newTier === 2 ? 'MAX CHAOS CONE!' : 'LV.2 ELEMENTAL!', tierColor);
          showCallout(`${hero.name}: ${newTier === 2 ? 'MAX ERRATTA CANNON READY — RELEASE!' : 'CHARGED ELEMENTAL CONE READY!'}`, tierColor);
          updateActionLabels();
        }

        // Chaotic multi-elemental sparks (Fire, Ice, Lightning, Acid, Arcane) spiraling into Remy's cannon barrel!
        if (Math.random() < (0.45 + ratio * 0.45)) {
          const elemColors = ['#f97316', '#38bdf8', '#fde047', '#4ade80', '#c084fc'];
          const ang = Math.random() * Math.PI * 2;
          const dist = 36 + ratio * 48 + Math.random() * 18;
          particles.push({
            x: mx + Math.cos(ang) * dist,
            y: my + Math.sin(ang) * dist * 0.72,
            vx: -Math.cos(ang) * (150 + ratio * 110),
            vy: -Math.sin(ang) * (120 + ratio * 90),
            size: 2.6 + player.chargeTier * 0.9,
            color: elemColors[Math.floor(Math.random() * elemColors.length)],
            life: 0.22,
            maxLife: 0.22,
          });
        }

        if ((!player.specialHeld && player.chargeTime >= 0.14) || player.chargeTime >= 2.6) {
          releaseErrattaCannon();
        }
      } else {
        const ratio = Math.min(1, player.chargeTime / maxCharge);
        const newTier = ratio >= 0.96 ? 2 : ratio >= 0.44 ? 1 : 0;
        const ox = player.x + player.facing * 92;
        const oy = player.y - player.z - 82;

        if (newTier > player.chargeTier) {
          player.chargeTier = newTier;
          audio.chargePulse(newTier);
          const tierColor = newTier === 2 ? '#fde047' : '#e879f9';
          effects.push({ kind: 'ring', x: ox, y: oy, r: 66, maxR: 12, color: tierColor, life: 0.28, maxLife: 0.28 });
          spawnBurst(ox, oy, tierColor, 16, 185);
          shake(newTier === 2 ? 0.14 : 0.07, newTier === 2 ? 4 : 2.2);
          addFloatText(player.x, player.y - player.z - 144, newTier === 2 ? 'MAX BLACK HOLE!' : 'LV.2 GRAVITY!', tierColor);
          showCallout(`${hero.name}: ${newTier === 2 ? 'SUPERMASSIVE BLACK HOLE READY — RELEASE!' : 'CHARGED BLACK HOLE READY!'}`, tierColor);
          updateActionLabels();
        }

        // Inward gravity motes spiraling into Spree's charging Black Hole!
        if (Math.random() < (0.45 + ratio * 0.45)) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 48 + ratio * 58 + Math.random() * 24;
          particles.push({
            x: ox + Math.cos(ang) * dist,
            y: oy + Math.sin(ang) * dist * 0.72,
            vx: -Math.cos(ang) * (165 + ratio * 120),
            vy: -Math.sin(ang) * (135 + ratio * 100),
            size: 2.8 + player.chargeTier * 1.1,
            color: player.chargeTier >= 2 && Math.random() < 0.35 ? '#fde047' : '#c084fc',
            life: 0.24,
            maxLife: 0.24,
          });
        }

        // Release Special (after minimum 0.14s windup) or max hold cap (2.8s) -> Throw the Black Hole!
        if ((!player.specialHeld && player.chargeTime >= 0.14) || player.chargeTime >= 2.8) {
          releaseChargedBlackHole();
        }
      }
    } else if (isCharging) {
      player.stateTime += dt;
      player.chargeTime += dt;
      player.vx *= Math.pow(0.02, dt);
      player.vy *= Math.pow(0.02, dt);

      // Allow aiming left/right while charging beam!
      if (keys.ArrowLeft || keys.KeyA || (joystick.active && joystick.dx < -0.25)) player.facing = -1;
      else if (keys.ArrowRight || keys.KeyD || (joystick.active && joystick.dx > 0.25)) player.facing = 1;

      const newTier = player.chargeTime >= 0.92 ? 2 : player.chargeTime >= 0.42 ? 1 : 0;
      if (newTier > player.chargeTier) {
        player.chargeTier = newTier;
        audio.chargePulse(newTier);
        const tierColor = newTier === 2 ? '#f0abfc' : '#38bdf8';
        effects.push({ kind: 'ring', x: player.x, y: player.y - 62, r: 58, maxR: 10, color: tierColor, life: 0.28, maxLife: 0.28 });
        spawnBurst(player.x, player.y - 62, tierColor, 14, 175);
        addFloatText(player.x, player.y - 126, newTier === 2 ? 'MAX HYPER READY!' : 'MEGA READY!', tierColor);
        showCallout(`${hero.name}: ${newTier === 2 ? 'MAX HYPER BEAM READY!' : 'MEGA BEAM READY!'}`, tierColor);
      }

      // Draw inward crackling energy motes while charging
      if (Math.random() < (player.chargeTier === 2 ? 0.55 : 0.3)) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 36 + Math.random() * 28;
        particles.push({
          x: player.x + Math.cos(ang) * dist,
          y: player.y - 62 + Math.sin(ang) * dist,
          vx: -Math.cos(ang) * 140,
          vy: -Math.sin(ang) * 140,
          size: 3 + player.chargeTier,
          color: player.chargeTier === 2 ? '#f0abfc' : player.chargeTier === 1 ? '#38bdf8' : '#c084fc',
          life: 0.22,
          maxLife: 0.22,
        });
      }

      // Auto-release after max hold cap (2.2s) or if key/button released
      if (!player.heavyHeld || player.chargeTime >= 2.2) {
        releaseChargedBeam();
      }
    } else if (isLocked) {
      player.stateTime += dt;
      const activeMove = isAttacking ? hero.moves[player.state] : null;
      if (activeMove && activeMove.chargeSpeed) {
        const cStart = activeMove.chargeStart ?? 0;
        const cEnd = activeMove.chargeEnd ?? activeMove.activeEnd;
        if (player.stateTime >= cStart && player.stateTime <= cEnd) {
          player.vx = player.facing * activeMove.chargeSpeed;
          player.vy *= Math.pow(0.02, dt);
          if (Math.random() < 0.7) {
            particles.push({
              x: player.x - player.facing * (28 + Math.random() * 24),
              y: player.y - player.z - 20 - Math.random() * 68,
              vx: -player.facing * (120 + Math.random() * 150),
              vy: (Math.random() - 0.5) * 48,
              size: 3.4 + Math.random() * 3.6,
              color: Math.random() < 0.45 ? '#fef08a' : '#f59e0b',
              life: 0.22 + Math.random() * 0.14,
              maxLife: 0.36,
            });
          }
          if (player.z <= 2 && Math.random() < 0.4) {
            spawnDust(player.x - player.facing * 28, player.y, 1);
          }
        } else {
          player.vx *= Math.pow(0.018, dt);
          player.vy *= Math.pow(0.02, dt);
        }
      } else if (player.state !== 'air2') {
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
        if (move.summonSquad && !player.summonFired && player.stateTime >= move.activeStart) {
          player.summonFired = true;
          spawnDogginsSquad();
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
                heroId: hero.id,
                heavy: hb.move.heavy,
                finisher: !!hb.move.finisher,
                trip: hb.move.trip,
                pull: hb.move.pull,
                launchZ: hb.move.launchZ,
                juggleZ: hb.move.juggleZ,
                spike: hb.move.spike,
                mult: player.cancelBonus,
                color: hero.accent,
              });

              // Stacked Multiverse Finisher: ALL stacked duplicates hit the final hit simultaneously!
              if (hb.move.stackedFinisher && player.stackedFinisherDups.length > 0) {
                player.stackedFinisherDups.forEach((dup, idx) => {
                  const isPirate = dup === 'pirate';
                  player.pendingExtraHits.push({
                    delay: 0.065 * (idx + 1),
                    dummy: d,
                    damage: isPirate ? 14 : 16,
                    knockback: isPirate ? 110 : 140,
                    dir,
                    opts: {
                      heavy: idx === player.stackedFinisherDups.length - 1,
                      launchZ: idx === player.stackedFinisherDups.length - 1 ? 430 : 0,
                      juggleZ: 280,
                      mult: player.cancelBonus,
                      color: isPirate ? '#38bdf8' : '#f472b6',
                      tag: isPirate ? 'PIRATE' : 'FLAME',
                    },
                  });
                });
              }

              // MAX Hyper Magic Beam multi-tick laser barrage!
              if (hb.move.multiBeamTicks && hb.move.multiBeamTicks > 1) {
                for (let tick = 1; tick < hb.move.multiBeamTicks; tick++) {
                  player.pendingExtraHits.push({
                    delay: 0.095 * tick,
                    dummy: d,
                    damage: hb.move.damage,
                    knockback: tick === hb.move.multiBeamTicks - 1 ? hb.move.knockback : 90,
                    dir,
                    opts: {
                      heavy: tick === hb.move.multiBeamTicks - 1,
                      launchZ: tick === hb.move.multiBeamTicks - 1 ? hb.move.launchZ : 0,
                      mult: player.cancelBonus,
                      color: tick === 1 ? '#38bdf8' : '#f0abfc',
                    },
                  });
                }
              }
            }
          }
        }
      }

      if (player.state === 'hurt' && player.poiseBroken) {
        // Stay in 'hurt' animation until continuous Poise regeneration reaches POISE_EXIT_RATIO!
        if (player.stateTime >= player.stateDuration) {
          player.stateTime = Math.min(player.stateTime, player.stateDuration * 0.95);
        }
      } else if (player.stateTime >= player.stateDuration) {
        if (player.state === 'ko') {
          if (stageState.revives <= 0) {
            showGameOver();
            return;
          }
          stageState.revives -= 1;
          player.hp = Math.ceil(player.maxHp * 0.5);
          player.poise = player.maxPoise;
          player.poiseBroken = false;
          player.koKeepHurt = false;
          addFloatText(player.x, player.y - 108, `REVIVED! (${stageState.revives} LEFT)`, '#4ade80');
          showCallout(`BACK UP AT HALF HP — ${stageState.revives} REVIVE${stageState.revives === 1 ? '' : 'S'} LEFT`, '#4ade80');
          updateHudBars();
        }
        if (player.state === 'light5' && player.stackedDups.length > 0) {
          // Shatter stacked duplicates into glowing crystals right after final blast!
          spawnBurst(player.x + player.facing * 24, player.y - 64, '#38bdf8', 10, 160);
          spawnBurst(player.x - player.facing * 24, player.y - 64, '#f472b6', 10, 160);
          player.stackedDups = [];
          player.stackedDupTimer = 0;
          player.stackedFinisherDups = [];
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

    // Update autonomous Multiverse Duplicates deployed by Doggins's Special!
    updateSummons(dt);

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
      if (cutscene.active) break;
      const p = projectiles[i];
      if (!p) continue;

      if (p.kind === 'black_hole') {
        p.x = Math.max(85, Math.min(STAGE_WIDTH - 85, p.x + p.vx * dt));
        p.y = Math.max(LANE_MIN_Y + 12, Math.min(LANE_MAX_Y - 12, p.y + p.vy * dt));
        // Smooth deceleration so the thrown Black Hole glides forward then hovers as a roaring vortex!
        p.vx *= Math.pow(0.22, dt);
        p.vy *= Math.pow(0.22, dt);
        p.spin += dt * (8 + p.chargeRatio * 6);
        p.life -= dt;

        // Ambient inward debris sucked into the flying/hovering singularity
        if (Math.random() < 0.65) {
          const ang = Math.random() * Math.PI * 2;
          const dist = p.radius * 1.4 + Math.random() * (p.pullRadius * 0.55);
          const sx = p.x + Math.cos(ang) * dist;
          const sy = (p.y - p.z) + Math.sin(ang) * dist * 0.65;
          particles.push({
            x: sx,
            y: sy,
            vx: ((p.x - sx) / dist) * (175 + p.chargeRatio * 125),
            vy: (((p.y - p.z) - sy) / dist) * (175 + p.chargeRatio * 125),
            size: 2.6 + p.chargeRatio * 2.2,
            color: p.chargeRatio >= 0.9 && Math.random() < 0.35 ? '#fde047' : '#c084fc',
            life: 0.25,
            maxLife: 0.25,
          });
        }

        // Continuous gravitational suction pulling enemies toward the Black Hole's core
        const pullStrength = 3.2 + p.chargeRatio * 2.8;
        for (const d of dummies) {
          if (d.respawnTimer > 0) continue;
          const dx = p.x - d.x;
          const dy = p.y - d.y;
          const dist = Math.hypot(dx, dy * 1.35);
          if (dist < p.pullRadius) {
            const factor = 1 - dist / p.pullRadius;
            d.vx += dx * pullStrength * (0.45 + factor) * dt * 2.4;
            d.y = Math.max(LANE_MIN_Y + 10, Math.min(LANE_MAX_Y - 10, d.y + dy * pullStrength * 0.65 * dt));
            if (dist < p.pullRadius * 0.6 && d.z < 48) {
              d.vz = Math.max(d.vz, 95 + p.chargeRatio * 75);
            }
          }
        }

        // Periodic multi-hit crush ticks inside the vortex
        p.tickTimer -= dt;
        if (p.tickTimer <= 0 && p.life > 0.08) {
          p.tickTimer = p.tickInterval;
          for (const d of dummies) {
            if (d.respawnTimer > 0) continue;
            const dx = p.x - d.x;
            const dy = p.y - d.y;
            if (Math.hypot(dx, dy * 1.35) < p.pullRadius * 0.72) {
              const pullDir = dx >= 0 ? 1 : -1;
              applyHitToDummy(d, p.damage, 45, pullDir, {
                color: '#c084fc',
                juggleZ: 135,
              });
            }
          }
        }

        // Final Black Hole Crush implosion & shockwave!
        if (p.life <= 0) {
          const blastY = p.y - p.z;
          for (const d of dummies) {
            if (d.respawnTimer > 0) continue;
            const dx = d.x - p.x;
            const dy = d.y - p.y;
            if (Math.hypot(dx, dy * 1.35) < p.pullRadius * 0.96) {
              const outDir = Math.abs(dx) > 6 ? (dx >= 0 ? 1 : -1) : p.facing;
              applyHitToDummy(d, p.burstDamage, 240 + p.chargeRatio * 145, outDir, {
                heavy: true,
                launchZ: p.launchZ,
                color: p.chargeRatio >= 0.95 ? '#fde047' : '#c084fc',
              });
            }
          }
          audio.blackHoleBurst(p.chargeRatio);
          shake(0.32 + p.chargeRatio * 0.22, 7.5 + p.chargeRatio * 6.5);
          effects.push({
            kind: 'blackhole',
            x: p.x,
            y: blastY,
            r: p.radius,
            maxR: 98 + p.chargeRatio * 94,
            color: '#a855f7',
            life: 0.56,
            maxLife: 0.56,
          });
          effects.push({
            kind: 'ring',
            x: p.x,
            y: blastY,
            r: p.radius * 0.6,
            maxR: p.pullRadius * 0.95,
            color: p.chargeRatio >= 0.95 ? '#fde047' : '#e879f9',
            life: 0.44,
            maxLife: 0.44,
          });
          effects.push({
            kind: 'starburst',
            x: p.x,
            y: blastY,
            r: 18,
            maxR: 88 + p.chargeRatio * 68,
            color: '#fef08a',
            life: 0.36,
            maxLife: 0.36,
          });
          spawnBurst(p.x, blastY, '#c084fc', 24 + Math.round(p.chargeRatio * 20), 260 + p.chargeRatio * 120);
          spawnBurst(p.x, blastY, '#fde047', 12 + Math.round(p.chargeRatio * 14), 210);
          projectiles.splice(i, 1);
        }
        continue;
      }

      const stepX = p.vx * dt;
      const stepY = p.vy * dt;
      p.x += stepX;
      p.y += stepY;
      if (p.vz) {
        p.z = Math.max(10, p.z + p.vz * dt);
      }
      p.traveled += Math.hypot(stepX, stepY);
      p.spin += dt * 22;

      let consumed = false;
      for (const d of dummies) {
        if (d.respawnTimer > 0 || p.hitSet.has(d.id)) continue;
        if (Math.abs(d.x - p.x) < p.radius + 26 && Math.abs(d.y - p.y) < 46) {
          p.hitSet.add(d.id);
          applyHitToDummy(d, p.damage, p.snare ? 35 : p.finisher ? 290 : p.heavy ? 220 : 145, p.facing, {
            color: p.color,
            snare: p.snare || 0,
            heroId: p.ownerId || null,
            heavy: !!p.heavy || p.kind === 'bolo_heavy',
            finisher: !!p.finisher,
            launchZ: p.launchZ || 0,
          });
          if (cutscene.active) break;
          if (p.kind.startsWith('elem_')) {
            effects.push({ kind: 'ring', x: d.x, y: d.y - d.z - 52, r: 8, maxR: 46, color: p.color, life: 0.24, maxLife: 0.24 });
            spawnBurst(d.x, d.y - d.z - 52, p.color, 9, 175);
          }
          if (!p.pierce && (p.kind === 'bullet' || p.kind === 'bolo' || p.kind.startsWith('elem_'))) {
            consumed = true;
            break;
          }
        }
      }
      if (cutscene.active) break;

      if (consumed || p.traveled >= p.range || p.x < 0 || p.x > STAGE_WIDTH) {
        projectiles.splice(i, 1);
      }
    }

    // Update enemy projectiles (Hall Monitor beams, Professor rune bolts, Librarian tome bolts, Lyra rift waves & Mech plasma!)
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = enemyProjectiles[i];
      ep.x += ep.vx * dt;
      ep.y += (ep.vy || 0) * dt;
      ep.life -= dt;
      let hit = false;
      if (player.state !== 'ko' && !stageState.bossDefeated) {
        const hitX = Math.abs(player.x - ep.x) < (ep.radius || 24);
        const hitY = Math.abs(player.y - ep.y) < 26;
        const hitZ = Math.abs((player.z + 44) - ep.z) < 42;
        if (hitX && hitY && hitZ) {
          damagePlayer(ep.damage, ep.facing, !!ep.heavy);
          spawnBurst(ep.x, ep.y - ep.z, ep.color, 10, 150);
          hit = true;
        }
      }
      if (hit || ep.life <= 0 || ep.x < 0 || ep.x > STAGE_WIDTH) {
        enemyProjectiles.splice(i, 1);
      }
    }

    // Update telegraphed Dimensional Sigil floor hazards (Principal Lyra Phase 1 — hits player & Doggins clones!)
    for (let i = sigilHazards.length - 1; i >= 0; i--) {
      const h = sigilHazards[i];
      h.timer -= dt;
      if (h.timer <= 0) {
        audio.enemyStrike(true);
        shake(0.18, 6);
        effects.push({ kind: 'ring', x: h.x, y: h.y, r: 12, maxR: h.radius * 1.15, color: '#c084fc', life: 0.36, maxLife: 0.36 });
        effects.push({ kind: 'starburst', x: h.x, y: h.y - 26, r: 14, maxR: h.radius * 0.85, color: '#fde047', life: 0.34, maxLife: 0.34 });
        spawnBurst(h.x, h.y - 24, '#a855f7', 18, 220);
        for (const t of getHeroSideTargets()) {
          if (Math.hypot(t.x - h.x, (t.y - h.y) * 1.7) <= h.radius && (t.z || 0) < 52) {
            if (t === player) damagePlayer(h.damage, t.x >= h.x ? 1 : -1, true);
            else damageSummon(t, h.damage, t.x >= h.x ? 1 : -1, true);
          }
        }
        sigilHazards.splice(i, 1);
      }
    }

    // Helper for applying enemy damage to either the player or a Doggins clone
    const applyEnemyHitToTarget = (target, amount, knockDir, heavy) => {
      if (!target) return;
      if (target === player) damagePlayer(amount, knockDir, heavy);
      else if (target.owner === 'doggins') damageSummon(target, amount, knockDir, heavy);
    };

    const getEnemyRangedRange = (d) => {
      if (d.kind === 'boss') return d.bossPhase === 2 ? 520 : 460;
      return d.isRanged ? d.atkRange : 0;
    };

    // Update Corrupted Faculty Robots & 2-Phase Principal Lyra AI!
    for (const d of dummies) {
      if (d.dead) {
        if (d.deathFade > 0) d.deathFade = Math.max(0, d.deathFade - dt);
        if (d.downTimer > 0) d.downTimer = Math.max(0, d.downTimer - dt);
        d.lockedTarget = null;
        d.pendingHitscan = null;
        d.x = Math.max(95, Math.min(STAGE_WIDTH - 95, d.x + d.vx * dt));
        d.vx *= Math.pow(0.01, dt);
        if (d.z > 0 || d.vz !== 0) {
          d.z = Math.max(0, d.z + d.vz * dt);
          d.vz -= GRAVITY * 0.85 * dt;
          if (d.z <= 0) d.vz = 0;
        }
        continue;
      }

      if (d.hitFlash > 0) d.hitFlash = Math.max(0, d.hitFlash - dt);

      // Continuous enemy Poise regeneration even while actively being hit or stunned (anti-stunlock!)
      d.poise = Math.min(d.maxPoise, (d.poise ?? d.maxPoise) + (d.poiseRegen || 20) * dt);
      if (d.poiseBroken) {
        if (d.poise >= d.maxPoise * POISE_EXIT_RATIO) {
          d.poiseBroken = false;
          d.hurtTimer = 0;
        } else {
          d.hurtTimer = Math.max(d.hurtTimer, 0.14);
        }
      } else if (d.hurtTimer > 0) {
        d.hurtTimer = Math.max(0, d.hurtTimer - dt);
      }

      if (d.downTimer > 0) d.downTimer = Math.max(0, d.downTimer - dt);
      if (d.snareTimer > 0) d.snareTimer = Math.max(0, d.snareTimer - dt);
      if (d.attackCd > 0) d.attackCd = Math.max(0, d.attackCd - dt);
      if (d.supportCd > 0) d.supportCd = Math.max(0, d.supportCd - dt);
      if (d.shieldTimer > 0) {
        d.shieldTimer -= dt;
        if (d.shieldTimer <= 0) d.shieldHp = 0;
      }
      if (d.stratagemTimer > 0) {
        d.stratagemTimer = Math.max(0, d.stratagemTimer - dt);
        if (d.stratagemTimer <= 0) d.stratagemMarked = false;
      }
      d.wobble *= Math.pow(0.015, dt);

      // Resolve scheduled 2nd hitscan pulse (e.g., Phase 2 Titan Mech Plasma Barrage)
      if (d.pendingHitscan) {
        d.pendingHitscan.delay -= dt;
        if (d.pendingHitscan.delay <= 0) {
          const ph = d.pendingHitscan;
          d.pendingHitscan = null;
          if (!d.poiseBroken && !stageState.bossDefeated && !cutscene.active) {
            const t2 = findLockedTarget(d, ph.range, getHeroSideTargets());
            if (t2) {
              const tp = getTargetHitPoint(t2);
              const sx = d.x + d.facing * 72;
              const sy = d.y - 108;
              spawnHitscanFlash(sx, sy, tp.x, tp.y, ph.color, ph.core, ph.thickness, 0.14);
              applyEnemyHitToTarget(t2, ph.damage, d.facing, ph.heavy);
            }
          }
        }
      }

      // Boss arena activation when player enters The Principal's Sanctum
      if (d.kind === 'boss' && !stageState.bossActivated && player.x >= BOSS_ARENA_X - 40) {
        triggerBossIntro(d);
      }

      // Boss Phase 2 Mech Suit Boarding Transition!
      if (d.kind === 'boss' && d.aiState === 'phase_transition') {
        const prevT = d.phaseTransTimer;
        d.phaseTransTimer -= dt;
        d.lockedTarget = null;
        if (d.phaseTransTimer > 0.72) {
          const prog = 1 - (d.phaseTransTimer - 0.72) / 1.03;
          d.mechDropZ = Math.max(0, 440 * Math.pow(1 - Math.min(1, prog * 1.15), 2));
        } else {
          d.mechDropZ = 0;
          if (prevT > 0.72) {
            // Mech Suit slams onto the Sanctum floor as Lyra drops into the cockpit!
            audio.bossWarning();
            shake(0.45, 12);
            spawnDust(d.x, d.y, 20);
            effects.push({ kind: 'ring', x: d.x, y: d.y - 12, r: 20, maxR: 230, color: '#c084fc', life: 0.55, maxLife: 0.55 });
            effects.push({ kind: 'ring', x: d.x, y: d.y - 12, r: 12, maxR: 165, color: '#fde047', life: 0.45, maxLife: 0.45 });
            spawnBurst(d.x, d.y - 80, '#c084fc', 26, 260);
            addFloatText(d.x, d.y - 210, 'MECH SUIT ENGAGED!', '#fde047');
          }
        }
        if (d.phaseTransTimer <= 0) {
          d.aiState = 'stalk';
          d.attackCd = 0.65;
        }
        continue;
      }

      const heroTargets = getHeroSideTargets();
      // Select closest living opposing target (player OR Doggins clone!)
      let aiTarget = null;
      let aiBestDist = Infinity;
      for (const t of heroTargets) {
        const dist = Math.hypot(t.x - d.x, (t.y - d.y) * 1.15);
        if (dist < aiBestDist) {
          aiBestDist = dist;
          aiTarget = t;
        }
      }

      const canAct = !d.poiseBroken && d.hurtTimer <= 0 && d.downTimer <= 0 && d.snareTimer <= 0 && d.z <= 2 && !!aiTarget && !stageState.bossDefeated;
      const distX = aiTarget ? aiTarget.x - d.x : player.x - d.x;
      const distY = aiTarget ? aiTarget.y - d.y : player.y - d.y;
      const absX = Math.abs(distX);
      const absY = Math.abs(distY);

      if (!d.aggroed && Math.abs(player.x - d.x) < (d.kind === 'boss' ? 840 : 660)) {
        d.aggroed = true;
      }

      if (canAct && d.aggroed) {
        if (d.aiState === 'shield') {
          d.lockedTarget = null;
          d.aiTimer -= dt;
          if (d.aiTimer <= 0) {
            d.aiState = 'stalk';
            d.attackCd = 0.85;
          }
        } else if (d.aiState === 'windup') {
          // Maintain live auto lock-on reticle while winding up any single-target ranged attack!
          const isRangedWindup =
            (d.kind === 'boss' && d.bossKind === 'lazarus' && d.attackPattern === 'chrono_ray') ||
            (d.kind === 'boss' && d.bossKind !== 'lazarus' && d.bossPhase === 1 && d.attackPattern === 'rift') ||
            (d.kind === 'boss' && d.bossKind !== 'lazarus' && d.bossPhase === 2 && d.attackPattern === 'plasma') ||
            (d.kind !== 'boss' && d.isRanged);
          if (isRangedWindup) {
            const rRange = d.kind === 'boss' && d.bossKind === 'lazarus' ? (d.bossPhase === 2 ? 580 : 520) : getEnemyRangedRange(d);
            d.lockedTarget = findLockedTarget(d, rRange, heroTargets);
          } else {
            d.lockedTarget = null;
          }

          d.aiTimer -= dt;
          if (d.aiTimer <= 0) {
            d.aiState = 'strike';
            d.attackHitDone = false;

            if (d.kind === 'boss' && d.bossKind === 'lazarus') {
              // Stage 2 Boss LAZARUS — Master of Time Duplicates!
              const isP2 = d.bossPhase === 2;
              if (d.attackPattern === 'summon') {
                d.aiTimer = 0.42;
                d.attackHitDone = true;
                audio.multiverseSummon();
                shake(0.24, 6.5);
                effects.push({ kind: 'ring', x: d.x, y: d.y - 118, r: 16, maxR: 155, color: '#38bdf8', life: 0.44, maxLife: 0.44 });
                effects.push({ kind: 'ring', x: d.x, y: d.y - 118, r: 10, maxR: 110, color: '#fde047', life: 0.36, maxLife: 0.36 });

                const activeMinions = dummies.filter((o) => !o.dead && o.kind !== 'boss').length;
                const spawnCount = Math.min(isP2 ? 2 : 1, Math.max(0, 3 - activeMinions));
                const echoCycle = [
                  { kind: 'chrono_brute_doggins', label: 'BRUTE ECHO', hp: 115 },
                  { kind: 'chrono_gunner_doggins', label: 'GUNNER ECHO', hp: 85 },
                  { kind: 'chrono_mage_doggins', label: 'MAGE ECHO', hp: 95 },
                ];
                for (let k = 0; k < spawnCount; k++) {
                  const pick = echoCycle[(d.attackCount + k) % echoCycle.length];
                  const sx = Math.max(BOSS_ARENA_X + 110, Math.min(STAGE_WIDTH - 110, d.x + d.facing * (125 + k * 70)));
                  const sy = Math.max(LANE_MIN_Y + 18, Math.min(LANE_MAX_Y - 18, d.y + (k === 0 ? -42 : 44)));
                  const dup = createEnemy({ id: nextEnemyId++, label: pick.label, kind: pick.kind, x: sx, y: sy, hp: pick.hp });
                  dup.aggroed = true;
                  dummies.push(dup);
                  effects.push({ kind: 'rift_portal', x: sx, y: sy - 54, color: '#38bdf8', life: 0.5, maxLife: 0.5 });
                  spawnBurst(sx, sy - 54, '#fde047', 12, 180);
                }
                addFloatText(d.x, d.y - 196, spawnCount > 0 ? 'TIME DUPLICATE SUMMONED!' : 'TEMPORAL SURGE!', '#38bdf8');
              } else if (d.attackPattern === 'sigil') {
                d.aiTimer = 0.36;
                d.attackHitDone = true;
                audio.enemyStrike(true);
                sigilHazards.push(
                  { x: aiTarget.x, y: aiTarget.y, radius: 76, timer: 0.8, maxTimer: 0.8, damage: isP2 ? 18 : 15 },
                  { x: Math.max(BOSS_ARENA_X + 100, Math.min(STAGE_WIDTH - 100, aiTarget.x + ((aiTarget.facing || 1) * 130))), y: Math.max(LANE_MIN_Y + 20, Math.min(LANE_MAX_Y - 20, aiTarget.y + 38)), radius: 70, timer: 0.94, maxTimer: 0.94, damage: isP2 ? 17 : 14 }
                );
                if (isP2) {
                  sigilHazards.push({
                    x: Math.max(BOSS_ARENA_X + 100, Math.min(STAGE_WIDTH - 100, aiTarget.x - ((aiTarget.facing || 1) * 120))),
                    y: Math.max(LANE_MIN_Y + 20, Math.min(LANE_MAX_Y - 20, aiTarget.y - 38)),
                    radius: 70,
                    timer: 1.06,
                    maxTimer: 1.06,
                    damage: 17,
                  });
                }
                effects.push({ kind: 'ring', x: d.x, y: d.y - 115, r: 12, maxR: 96, color: '#f59e0b', life: 0.34, maxLife: 0.34 });
              } else {
                // Chrono-Ray — Universal Single-Target Auto Lock-On Hitscan from Relic Staff!
                const rayRange = isP2 ? 580 : 520;
                d.aiTimer = isP2 ? 0.4 : 0.3;
                d.attackHitDone = true;
                audio.enemyStrike(true);
                shake(0.16, 4.8);
                const lockT = findLockedTarget(d, rayRange, heroTargets);
                d.lockedTarget = null;
                if (lockT) {
                  const tp = getTargetHitPoint(lockT);
                  const sx = d.x + d.facing * 68;
                  const sy = d.y - 122;
                  spawnHitscanFlash(sx, sy, tp.x, tp.y, '#38bdf8', '#fde047', isP2 ? 7 : 6, 0.16);
                  effects.push({ kind: 'ring', x: tp.x, y: tp.y, r: 10, maxR: 52, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
                  applyEnemyHitToTarget(lockT, isP2 ? 17 : 15, d.facing, true);
                  if (isP2) {
                    d.pendingHitscan = {
                      delay: 0.12,
                      range: rayRange,
                      damage: 15,
                      heavy: true,
                      color: '#38bdf8',
                      core: '#fde047',
                      thickness: 6,
                    };
                  }
                }
              }
            } else if (d.kind === 'boss' && d.bossPhase === 1) {
              // Phase 1 Principal Lyra attacks
              if (d.attackPattern === 'sigil') {
                d.aiTimer = 0.34;
                d.attackHitDone = true;
                audio.enemyStrike(true);
                sigilHazards.push(
                  { x: aiTarget.x, y: aiTarget.y, radius: 74, timer: 0.82, maxTimer: 0.82, damage: 15 },
                  { x: Math.max(BOSS_ARENA_X + 100, Math.min(STAGE_WIDTH - 100, aiTarget.x + ((aiTarget.facing || 1) * 125))), y: Math.max(LANE_MIN_Y + 20, Math.min(LANE_MAX_Y - 20, aiTarget.y + (Math.random() > 0.5 ? 36 : -36))), radius: 68, timer: 0.96, maxTimer: 0.96, damage: 14 }
                );
                effects.push({ kind: 'ring', x: d.x, y: d.y - 96, r: 10, maxR: 84, color: '#c084fc', life: 0.32, maxLife: 0.32 });
              } else {
                // Dark-Arcane Rift Slash — Universal Single-Target Ranged Lock-On Hitscan!
                d.aiTimer = 0.28;
                d.attackHitDone = true;
                d.vx = d.facing * 130;
                audio.enemyStrike(true);
                const lockT = findLockedTarget(d, 460, heroTargets);
                d.lockedTarget = null;
                if (lockT) {
                  const tp = getTargetHitPoint(lockT);
                  const sx = d.x + d.facing * 42;
                  const sy = d.y - 68;
                  spawnHitscanFlash(sx, sy, tp.x, tp.y, '#a855f7', '#fde047', 6, 0.15);
                  effects.push({ kind: 'ring', x: tp.x, y: tp.y, r: 10, maxR: 48, color: '#c084fc', life: 0.24, maxLife: 0.24 });
                  applyEnemyHitToTarget(lockT, 14, d.facing, true);
                }
              }
            } else if (d.kind === 'boss' && d.bossPhase === 2) {
              // Phase 2 Principal Lyra Mech Suit attacks!
              if (d.attackPattern === 'slam') {
                d.aiTimer = 0.34;
                audio.enemyStrike(true);
                shake(0.32, 9.5);
                effects.push({ kind: 'ring', x: d.x, y: d.y - 10, r: 26, maxR: 255, color: '#c084fc', life: 0.48, maxLife: 0.48 });
                effects.push({ kind: 'ring', x: d.x, y: d.y - 10, r: 14, maxR: 185, color: '#fde047', life: 0.38, maxLife: 0.38 });
                spawnDust(d.x, d.y, 22);
                for (const t of heroTargets) {
                  if (Math.hypot(t.x - d.x, (t.y - d.y) * 1.45) <= 235 && (t.z || 0) < 64) {
                    applyEnemyHitToTarget(t, 24, t.x >= d.x ? 1 : -1, true);
                  }
                }
                d.attackHitDone = true;
              } else if (d.attackPattern === 'plasma') {
                // Shoulder Plasma Cannon — Universal Single-Target Ranged Lock-On Hitscan (2-shot burst)!
                d.aiTimer = 0.42;
                d.attackHitDone = true;
                audio.enemyStrike(true);
                shake(0.18, 5);
                const lockT = findLockedTarget(d, 520, heroTargets);
                d.lockedTarget = null;
                if (lockT) {
                  const tp = getTargetHitPoint(lockT);
                  const sx = d.x + d.facing * 72;
                  const sy = d.y - 126;
                  spawnHitscanFlash(sx, sy, tp.x, tp.y, '#a855f7', '#fde047', 6.5, 0.15);
                  effects.push({ kind: 'ring', x: tp.x, y: tp.y, r: 10, maxR: 52, color: '#fde047', life: 0.24, maxLife: 0.24 });
                  applyEnemyHitToTarget(lockT, 16, d.facing, true);
                  d.pendingHitscan = {
                    delay: 0.11,
                    range: 520,
                    damage: 16,
                    heavy: true,
                    color: '#a855f7',
                    core: '#fde047',
                    thickness: 6,
                  };
                }
              } else if (d.attackPattern === 'charge') {
                d.aiTimer = 0.48;
                d.vx = d.facing * 590;
                audio.enemyStrike(true);
                effects.push({ kind: 'ring', x: d.x, y: d.y - 78, r: 16, maxR: 88, color: '#f97316', life: 0.3, maxLife: 0.3 });
              } else {
                d.aiTimer = 0.28;
                d.vx = d.facing * 185;
                audio.enemyStrike(true);
                effects.push({ kind: 'slash_arc', x: d.x + d.facing * 92, y: d.y - 72, facing: d.facing, color: '#c084fc', life: 0.2, maxLife: 0.2 });
              }
            } else if (d.isRanged) {
              // Ranged Enemies (Faculty Robots & Warped Doggins Gunners/Mages) — Hitscan Lock-On!
              d.aiTimer = d.strikeDur;
              d.attackHitDone = true;
              audio.enemyStrike(false);
              const lockT = findLockedTarget(d, d.atkRange, heroTargets);
              d.lockedTarget = null;
              if (lockT) {
                const tp = getTargetHitPoint(lockT);
                const sx = d.x + d.facing * 38;
                const sy = d.y - (48 + (d.hoverHeight || 0) * 0.6);
                spawnHitscanFlash(sx, sy, tp.x, tp.y, d.projColor || '#a855f7', d.projCore || '#fde047', 4.5, 0.13);
                effects.push({ kind: 'ring', x: tp.x, y: tp.y, r: 6, maxR: 34, color: d.projColor || '#a855f7', life: 0.2, maxLife: 0.2 });
                applyEnemyHitToTarget(lockT, d.atkDamage, d.facing, false);
              }
            } else {
              // Heavy Melee Bruiser (Gym Coach Mech / Chrono Brute Doggins)
              d.aiTimer = d.strikeDur;
              d.vx = d.facing * 155;
              audio.enemyStrike(true);
              effects.push({ kind: 'slash_arc', x: d.x + d.facing * (d.atkRange * 0.72), y: d.y - 62, facing: d.facing, color: '#f59e0b', life: 0.2, maxLife: 0.2 });
            }
          }
        } else if (d.aiState === 'strike') {
          d.lockedTarget = null;
          d.aiTimer -= dt;
          if (d.kind === 'boss' && d.attackPattern === 'charge') {
            d.vx = d.facing * 560;
            if (Math.random() < 0.65) spawnDust(d.x - d.facing * 32, d.y, 1);
            if (!d.attackHitDone) {
              for (const t of heroTargets) {
                if (Math.abs(t.x - d.x) < 82 && Math.abs(t.y - d.y) < 42 && (t.z || 0) < 64) {
                  d.attackHitDone = true;
                  applyEnemyHitToTarget(t, 20, d.facing, true);
                  break;
                }
              }
            }
          } else if (!d.attackHitDone) {
            const reach = d.atkRange + 18;
            for (const t of heroTargets) {
              const inFront = (t.x - d.x) * d.facing >= -16 && Math.abs(t.x - d.x) <= reach;
              if (inFront && Math.abs(t.y - d.y) <= 36 && (t.z || 0) < 52) {
                d.attackHitDone = true;
                applyEnemyHitToTarget(t, d.atkDamage, d.facing, d.kind === 'boss' || d.heavyArmor);
                break;
              }
            }
          }
          if (d.aiTimer <= 0) {
            d.aiState = 'recover';
            d.aiTimer = d.recoverDur;
            d.attackCd = d.kind === 'boss' ? (d.bossPhase === 2 ? 0.72 : 0.92) : d.isRanged ? 1.45 : 1.15;
          }
        } else if (d.aiState === 'recover') {
          d.lockedTarget = null;
          d.aiTimer -= dt;
          if (d.aiTimer <= 0) {
            d.aiState = 'stalk';
          }
        } else {
          d.lockedTarget = null;
          d.facing = distX >= 0 ? 1 : -1;

          // Support Casters (Librarian Construct & Chrono Mage Doggins) — project protective shields onto nearby allies!
          if (d.isSupport && d.supportCd <= 0 && absX < 540) {
            const allyTarget = dummies.find(
              (o) => o !== d && !o.dead && o.shieldHp <= 0 && Math.abs(o.x - d.x) < 380
            );
            if (allyTarget) {
              d.aiState = 'shield';
              d.aiTimer = 0.62;
              d.supportCd = d.shieldCd || 6.2;
              allyTarget.shieldHp = d.shieldAmount || 42;
              allyTarget.shieldMax = d.shieldAmount || 42;
              allyTarget.shieldTimer = 11;
              audio.pickupHeal();
              effects.push({ kind: 'ring', x: allyTarget.x, y: allyTarget.y - 54, r: 12, maxR: 72, color: '#38bdf8', life: 0.36, maxLife: 0.36 });
              addFloatText(d.x, d.y - 125, d.kind === 'chrono_mage_doggins' ? 'CHRONO WARD!' : 'AEGIS WARD!', '#38bdf8');
              addFloatText(allyTarget.x, allyTarget.y - 110, '+SHIELD', '#7dd3fc');
              continue;
            }
          }

          const desiredDist = d.kind === 'boss'
            ? (d.bossKind === 'lazarus' ? 245 : (d.bossPhase === 2 ? 128 : 240))
            : (d.preferredRange || d.atkRange * 0.84);
          const maxEnemyX = d.kind === 'boss' || d.x >= BOSS_ARENA_X - 40 ? STAGE_WIDTH - 95 : BOSS_ARENA_X - 90;
          const desiredX = Math.max(95, Math.min(maxEnemyX, aiTarget.x + d.flankSide * desiredDist));
          const desiredY = Math.max(LANE_MIN_Y + 8, Math.min(LANE_MAX_Y - 8, aiTarget.y + (absX < 210 ? 0 : d.laneBias)));
          const mx = desiredX - d.x;
          const my = desiredY - d.y;
          const distToSlot = Math.hypot(mx, my);

          if (d.kind === 'boss' && d.bossKind === 'lazarus' && d.attackCd <= 0 && absX <= (d.bossPhase === 2 ? 580 : 520) && absY <= 92) {
            d.attackCount++;
            d.aiState = 'windup';
            const activeMinions = dummies.filter((o) => !o.dead && o.kind !== 'boss').length;
            if (d.attackCount % 3 === 0 && activeMinions < 3) {
              d.attackPattern = 'summon';
              d.aiTimer = 0.64;
              addFloatText(d.x, d.y - 188, 'SUMMON ECHO!', '#38bdf8');
            } else if (d.attackCount % 2 === 0) {
              d.attackPattern = 'sigil';
              d.aiTimer = 0.6;
              addFloatText(d.x, d.y - 188, 'TEMPORAL RIFT!', '#f59e0b');
            } else {
              d.attackPattern = 'chrono_ray';
              d.aiTimer = 0.56;
              d.lockedTarget = findLockedTarget(d, d.bossPhase === 2 ? 580 : 520, heroTargets);
              addFloatText(d.x, d.y - 188, d.bossPhase === 2 ? 'TWIN CHRONO-RAY!' : 'CHRONO-RAY!', '#38bdf8');
            }
          } else if (d.kind === 'boss' && d.bossPhase === 1 && d.attackCd <= 0 && absX <= 460 && absY <= 86) {
            d.attackCount++;
            d.aiState = 'windup';
            if (d.attackCount % 2 === 0) {
              d.attackPattern = 'sigil';
              d.aiTimer = 0.62;
              addFloatText(d.x, d.y - 160, 'ARCANE SIGIL!', '#c084fc');
            } else {
              d.attackPattern = 'rift';
              d.aiTimer = 0.52;
              d.lockedTarget = findLockedTarget(d, 460, heroTargets);
              addFloatText(d.x, d.y - 160, 'RIFT SLASH!', '#fde047');
            }
          } else if (d.kind === 'boss' && d.bossPhase === 2 && d.attackCd <= 0 && absX <= 520 && absY <= 86) {
            d.attackCount++;
            d.aiState = 'windup';
            if (absX > 210 && d.attackCount % 3 === 1) {
              d.attackPattern = 'plasma';
              d.aiTimer = 0.64;
              d.lockedTarget = findLockedTarget(d, 520, heroTargets);
              addFloatText(d.x, d.y - 210, 'PLASMA BARRAGE!', '#c084fc');
            } else if (absX > 180 && d.attackCount % 3 === 2) {
              d.attackPattern = 'charge';
              d.aiTimer = 0.62;
              addFloatText(d.x, d.y - 210, 'MECH CHARGE!', '#fb923c');
            } else {
              d.attackPattern = 'slam';
              d.aiTimer = 0.72;
              addFloatText(d.x, d.y - 210, 'HYDRAULIC SLAM!', '#f43f5e');
            }
          } else if (d.kind !== 'boss' && d.isRanged && d.attackCd <= 0 && findLockedTarget(d, d.atkRange, heroTargets)) {
            d.attackCount++;
            d.attackPattern = 'ranged';
            d.aiState = 'windup';
            d.aiTimer = d.windupDur;
            d.lockedTarget = findLockedTarget(d, d.atkRange, heroTargets);
          } else if (d.kind !== 'boss' && !d.isRanged && absX <= d.atkRange && absY <= 28 && d.attackCd <= 0) {
            d.attackCount++;
            d.attackPattern = 'strike';
            d.aiState = 'windup';
            d.aiTimer = d.windupDur;
          } else if (distToSlot > 12) {
            d.aiState = 'stalk';
            const moveSpd = d.kind === 'boss' && d.bossPhase === 2 ? (d.phase2Speed || 132) : d.speed;
            d.x = Math.max(95, Math.min(maxEnemyX, d.x + (mx / distToSlot) * moveSpd * dt));
            d.y = Math.max(LANE_MIN_Y + 8, Math.min(LANE_MAX_Y - 8, d.y + (my / distToSlot) * (moveSpd * 0.72) * dt));
            d.walkPhase += dt * 9.5;
          } else {
            d.aiState = 'idle';
          }
        }
      } else if (d.poiseBroken || d.hurtTimer > 0 || d.downTimer > 0 || d.snareTimer > 0) {
        d.lockedTarget = null;
        if (d.aiState === 'strike' || d.aiState === 'recover' || d.aiState === 'shield' || d.aiState === 'windup') {
          d.aiState = 'stalk';
          d.aiTimer = 0;
        }
      }

      if (d.snareTimer > 0) {
        d.vx *= Math.pow(0.0004, dt);
      }
      d.x = Math.max(95, Math.min(STAGE_WIDTH - 95, d.x + d.vx * dt));
      d.vx *= Math.pow(d.z > 2 ? 0.14 : 0.008, dt);

      if (d.z > 0 || d.vz !== 0) {
        d.z += d.vz * dt;
        d.vz -= GRAVITY * (d.spiked ? 1.1 : 0.72) * dt;
        if (d.z <= 0) {
          d.z = 0;
          if (d.spiked) {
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

    // Collect +HP Med-Pack pickups dropped by defeated enemies!
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      if (Math.abs(player.x - pk.x) < 46 && Math.abs(player.y - pk.y) < 34 && player.z < 48) {
        const before = player.hp;
        player.hp = Math.min(player.maxHp, player.hp + pk.heal);
        const gained = Math.round(player.hp - before);
        audio.pickupHeal();
        effects.push({ kind: 'ring', x: pk.x, y: pk.y - 16, r: 8, maxR: 52, color: '#4ade80', life: 0.3, maxLife: 0.3 });
        spawnBurst(pk.x, pk.y - 20, '#86efac', 14, 165);
        addFloatText(player.x, player.y - player.z - 124, gained > 0 ? `+${gained} HP!` : 'FULL HP!', '#4ade80');
        pickups.splice(i, 1);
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
    updateStageHud();
  }

  // ===== RENDERING =====
  function drawStageBackground() {
    if (CURRENT_LEVEL && CURRENT_LEVEL.drawStageBackground) {
      CURRENT_LEVEL.drawStageBackground(ctx, {
        VIEW_W,
        VIEW_H,
        LANE_MIN_Y,
        LANE_MAX_Y,
        cameraX,
        worldTime,
        bossEnraged: stageState.bossEnraged,
        sprites: spriteImages,
        manifest,
      });
    }
  }

  function drawSigilHazards() {
    for (const h of sigilHazards) {
      const progress = 1 - Math.max(0, h.timer / h.maxTimer);
      const pulse = 0.6 + 0.4 * Math.sin(worldTime * 22);
      ctx.save();
      ctx.fillStyle = `rgba(168, 85, 247, ${(0.14 + 0.24 * progress).toFixed(2)})`;
      ctx.strokeStyle = progress > 0.72 ? '#fde047' : '#c084fc';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y + 2, h.radius, h.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const innerR = Math.max(6, h.radius * (1 - progress * 0.85));
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.45 + 0.5 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(h.x, h.y + 2, innerR, innerR * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function drawEnemyProjectiles() {
    for (const ep of enemyProjectiles) {
      const py = ep.y - ep.z;
      ctx.save();
      ctx.translate(ep.x, py);
      if (ep.facing < 0) ctx.scale(-1, 1);

      ctx.shadowColor = ep.color;
      ctx.shadowBlur = 12;

      if (ep.kind === 'detention_beam' || ep.kind === 'plasma_beam') {
        const len = ep.kind === 'plasma_beam' ? 54 : 34;
        const thk = ep.kind === 'plasma_beam' ? 11 : 7;
        ctx.fillStyle = ep.color;
        ctx.beginPath();
        ctx.roundRect(-len * 0.65, -thk / 2, len, thk, thk / 2);
        ctx.fill();
        ctx.fillStyle = ep.core || '#fef08a';
        ctx.beginPath();
        ctx.roundRect(-len * 0.5, -thk * 0.24, len * 0.85, thk * 0.48, thk / 4);
        ctx.fill();
      } else if (ep.kind === 'rift_wave') {
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(-8, 0, 26, -0.95, 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-5, 0, 24, -0.82, 0.82);
        ctx.stroke();
      } else {
        ctx.fillStyle = ep.color;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ep.core || '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 13.5, worldTime * 6, worldTime * 6 + Math.PI * 1.3);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPickups() {
    for (const pk of pickups) {
      const bob = Math.sin(worldTime * 5 + pk.bobPhase) * 5;
      const py = pk.y - 16 + bob;
      ctx.save();
      ctx.fillStyle = 'rgba(5, 8, 18, 0.45)';
      ctx.beginPath();
      ctx.ellipse(pk.x, pk.y + 2, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#0f291e';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(pk.x - 13, py - 13, 26, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#86efac';
      ctx.fillRect(pk.x - 2.5, py - 8, 5, 14);
      ctx.fillRect(pk.x - 7, py - 3.5, 14, 5);
      ctx.restore();
    }
  }

  function pickEnemySpriteFrame(d) {
    const isBoss = d.kind === 'boss';
    const isLazarus = isBoss && d.bossKind === 'lazarus';
    const spriteId = d.cutsceneSpriteId || (isBoss && !isLazarus && d.bossPhase === 2 ? 'principal_lyra_mech_p2' : d.spriteId);
    if (d.cutscenePose && manifest?.[spriteId]?.[d.cutscenePose]) {
      return { spriteId, frameKey: d.cutscenePose };
    }
    const seqs = manifest?.[spriteId]?._seqs || {};
    const pick = (seqKey, fallbackKey, rate = 4.2) => {
      const arr = seqs[seqKey];
      if (arr && arr.length > 0) {
        const idx = Math.floor((worldTime + d.id * 0.37) * rate) % arr.length;
        return { spriteId, frameKey: arr[idx] };
      }
      return { spriteId, frameKey: fallbackKey };
    };

    if (d.dead || d.downTimer > 0) {
      if (d.dead && d.diedInHitstun && !isBoss) {
        return pick('hurt', 'hurt', 1);
      }
      if (manifest?.[spriteId]?.ko) return { spriteId, frameKey: 'ko' };
      return pick('hurt', 'hurt', 1);
    }
    if (d.poiseBroken || d.hurtTimer > 0) {
      return pick('hurt', 'hurt', 1);
    }
    if (isBoss && !isLazarus && d.aiState === 'phase_transition') {
      return d.phaseTransTimer > 0.72
        ? { spriteId: 'principal_lyra_p1', frameKey: 'phase_leap' }
        : { spriteId: 'principal_lyra_mech_p2', frameKey: 'idle_1' };
    }
    if (d.aiState === 'shield') {
      return pick('shield', 'shield_cast', 2);
    }
    if (d.aiState === 'windup') {
      if (isLazarus) {
        return { spriteId, frameKey: 'summon_cast' };
      }
      if (isBoss && d.bossPhase === 2) {
        return d.attackPattern === 'plasma'
          ? { spriteId, frameKey: 'idle_1' }
          : { spriteId, frameKey: 'idle_0' };
      }
      return pick('attack_windup', 'idle_1', 3);
    }
    if (d.aiState === 'strike') {
      if (isLazarus) {
        return (d.attackPattern === 'summon' || d.attackPattern === 'sigil')
          ? { spriteId, frameKey: 'summon_cast' }
          : { spriteId, frameKey: 'chrono_blast' };
      }
      if (isBoss && d.bossPhase === 2) {
        if (d.attackPattern === 'plasma') return { spriteId, frameKey: 'plasma_barrage' };
        if (d.attackPattern === 'slam') return { spriteId, frameKey: 'ground_slam' };
        return pick('move', 'move_0', 8);
      }
      return pick('attack', 'idle_1', 4);
    }
    if (d.aiState === 'stalk') {
      return pick('move', 'move_0', d.kind === 'gym_coach_mech' || d.kind === 'chrono_brute_doggins' ? 5.0 : 6.2);
    }
    return pick('idle', 'idle_0', 3.0);
  }

  function drawDummy(d) {
    if (d.dead && d.deathFade <= 0 && !d.stayVisibleAfterKo) return;
    const x = d.x;
    const y = d.y;
    const z = d.z;
    const flash = d.hitFlash > 0 || d.hurtTimer > 0.12;
    const fading = (d.dead || d.respawnTimer > 0) && !d.stayVisibleAfterKo;
    const isBoss = d.kind === 'boss';
    const isLazarus = isBoss && d.bossKind === 'lazarus';
    const isMech = isBoss && !isLazarus && !d.cutsceneSpriteId && d.bossPhase === 2 && (d.aiState !== 'phase_transition' || d.phaseTransTimer <= 0.72);
    const isLazarusP2 = isLazarus && !d.dead && d.bossPhase === 2;
    const isWindup = !fading && !d.dead && d.aiState === 'windup';
    const hoverBob = !fading && !d.dead && d.hoverHeight > 0 ? d.hoverHeight + Math.sin(worldTime * 4.4 + d.id) * 5 : 0;
    const walkBob = !fading && !d.dead && d.aiState === 'stalk' && z <= 2 && d.hoverHeight === 0 ? -Math.abs(Math.sin(d.walkPhase)) * 3 : 0;

    // Render smoking destroyed Mech Suit wreckage behind Lyra after defeat!
    if (isBoss && !isLazarus && d.showMechWreckage) {
      const wreckImg = spriteImages.principal_lyra_mech_p2?.ko;
      const wreckMeta = manifest?.principal_lyra_mech_p2?.ko;
      if (wreckImg && wreckMeta) {
        const ws = d.phase2Scale || 1.52;
        const wx = x + 125;
        const wy = y - 16;
        ctx.save();
        ctx.fillStyle = 'rgba(5, 8, 18, 0.52)';
        ctx.beginPath();
        ctx.ellipse(wx, wy + 4, 96, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(Math.round(wx), Math.round(wy));
        ctx.scale(-1, 1);
        ctx.drawImage(wreckImg, -wreckMeta.anchorX * ws, -wreckMeta.h * ws, wreckMeta.w * ws, wreckMeta.h * ws);
        ctx.restore();
      }
    }

    // Boss telegraph floor danger indicators (drawn beneath!)
    if (isBoss && isWindup && d.attackPattern === 'slam') {
      const pulse = 0.65 + 0.35 * Math.sin(worldTime * 26);
      ctx.save();
      ctx.fillStyle = `rgba(244, 63, 94, ${(0.2 * pulse).toFixed(2)})`;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 235, 96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (isBoss && isWindup && d.attackPattern === 'charge') {
      const len = 440;
      const x0 = d.facing === 1 ? x : x - len;
      ctx.save();
      ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([12, 8]);
      ctx.fillRect(x0, y - 28, len, 56);
      ctx.strokeRect(x0, y - 28, len, 56);
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Glowing colored elliptical ground ring + dark shadow beneath EVERY enemy & boss
    const shScale = Math.max(0.42, 1 - z / 340);
    const rx = (isMech || isLazarusP2 ? d.phase2ShadowRx || 92 : d.shadowRx || 30) * shScale;
    const ry = (isMech || isLazarusP2 ? d.phase2ShadowRy || 24 : d.shadowRy || 9.5) * shScale;
    const ringCol = isMech || isLazarusP2 ? (d.phase2RingColor || '#f43f5e') : (d.ringColor || '#c084fc');

    ctx.save();
    if (!d.dead) {
      ctx.strokeStyle = d.shieldHp > 0 ? '#38bdf8' : ringCol;
      ctx.lineWidth = isMech || isLazarusP2 ? 3.5 : 2.1;
      ctx.globalAlpha = isWindup ? 0.95 : 0.72;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, rx + 4, ry + 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(5, 8, 18, 0.56)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lazarus Phase 2 Paradox Overdrive — glowing cyan-gold orbital rings behind his towering frame!
    if (isLazarusP2) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y - z - hoverBob - 118));
      const pulse = 0.75 + 0.25 * Math.sin(worldTime * 8);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.rotate(worldTime * 1.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, 92, 34, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-worldTime * 2.1);
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.5 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 84, 30, -0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (d.dead && !d.stayVisibleAfterKo) {
      ctx.globalAlpha = Math.max(0.22, d.deathFade / (isBoss ? 1.8 : 0.95));
    } else if (fading) {
      ctx.globalAlpha = 0.28;
    }

    // Phase 2 Transition Visual: Principal Lyra vaults upward as her HUGE Mech Suit drops into the Sanctum!
    if (isBoss && !isLazarus && d.aiState === 'phase_transition' && d.phaseTransTimer > 0.72) {
      const mechImg = spriteImages.principal_lyra_mech_p2?.idle_0;
      const mechMeta = manifest?.principal_lyra_mech_p2?.idle_0;
      if (mechImg && mechMeta) {
        const ms = d.phase2Scale || 1.52;
        const mw = mechMeta.w * ms;
        const mh = mechMeta.h * ms;
        const maxX = mechMeta.anchorX * ms;
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y - d.mechDropZ));
        ctx.scale(d.facing || -1, 1);
        ctx.drawImage(mechImg, -maxX, -mh, mw, mh);
        ctx.restore();
      }
      const leapImg = spriteImages.principal_lyra_p1?.phase_leap;
      const leapMeta = manifest?.principal_lyra_p1?.phase_leap;
      if (leapImg && leapMeta) {
        const prog = 1 - (d.phaseTransTimer - 0.72) / 1.03;
        const arcZ = Math.sin(prog * Math.PI) * 185 + prog * 75;
        const ls = d.drawScale || 1.02;
        ctx.save();
        ctx.translate(Math.round(x - (d.facing || -1) * (1 - prog) * 52), Math.round(y - arcZ));
        ctx.scale(d.facing || -1, 1);
        ctx.drawImage(leapImg, -leapMeta.anchorX * ls, -leapMeta.h * ls, leapMeta.w * ls, leapMeta.h * ls);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    const { spriteId, frameKey } = pickEnemySpriteFrame(d);
    const img = spriteImages[spriteId]?.[frameKey] || spriteImages[spriteId]?.idle_0;
    const meta = manifest?.[spriteId]?.[frameKey] || manifest?.[spriteId]?.idle_0;
    const scale = (isMech || isLazarusP2) ? (d.phase2Scale || 1.52) : (d.drawScale || 1.0);
    const drawH = meta ? meta.h * scale : (isMech ? 320 : 132);

    ctx.translate(Math.round(x), Math.round(y - z - hoverBob + walkBob));
    if (z > 6 && !d.dead) {
      ctx.rotate(d.wobble * 0.25);
    }

    const f = d.facing || -1;
    const windupGlow = isWindup && Math.floor(worldTime * 18) % 2 === 0;

    if (img && meta) {
      const dw = meta.w * scale;
      const dh = meta.h * scale;
      const ax = meta.anchorX * scale;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.scale(f, 1);
      if (flash) {
        ctx.filter = 'brightness(1.9) contrast(1.15)';
      } else if (windupGlow) {
        ctx.filter = 'brightness(1.25) saturate(1.2)';
      }
      ctx.drawImage(img, -ax, -dh, dw, dh);
      ctx.restore();
    }

    // Glowing Cyan-Gold Protective Energy Shield Dome (cast by Librarian Construct!)
    if (!fading && d.shieldHp > 0) {
      const shR = isMech ? 102 : d.kind === 'gym_coach_mech' ? 66 : 56;
      const pulse = 0.72 + 0.28 * Math.sin(worldTime * 7 + d.id);
      ctx.save();
      ctx.translate(0, -drawH * 0.48);
      const sg = ctx.createRadialGradient(0, 0, shR * 0.45, 0, 0, shR);
      sg.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
      sg.addColorStop(0.75, `rgba(56, 189, 248, ${(0.22 * pulse).toFixed(2)})`);
      sg.addColorStop(1, `rgba(224, 242, 254, ${(0.55 * pulse).toFixed(2)})`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, shR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.8 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Overhead crisp "!" attack telegraph alert!
    if (isWindup) {
      ctx.save();
      const alertY = y - z - hoverBob - drawH - 16;
      ctx.font = '900 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = windupGlow ? '#fde047' : '#f43f5e';
      ctx.strokeStyle = '#090e1c';
      ctx.lineWidth = 4;
      ctx.strokeText('!', x, alertY);
      ctx.fillText('!', x, alertY);
      ctx.restore();
    }

    if (!fading && d.snareTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 3;
      const sy = y - z - hoverBob - 36;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(x, sy + k * 14, 26, 7.5, k * 0.14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x - 24, sy + 12, 5.5, 0, Math.PI * 2);
      ctx.arc(x + 24, sy - 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const isStratPreview = player.state === 'special_charging' && currentHero().specialKind === 'stratagem' && player.stratagemTargets.includes(d.id);
    if (!fading && (d.stratagemMarked || isStratPreview)) {
      const cy = y - z - hoverBob - drawH * 0.5;
      const pulse = 1 + Math.sin(worldTime * 11) * 0.08;
      const r = 34 * pulse;
      ctx.save();
      ctx.strokeStyle = isStratPreview ? '#38bdf8' : '#fde047';
      ctx.shadowColor = isStratPreview ? '#38bdf8' : '#f59e0b';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.4;

      ctx.translate(x, cy);
      ctx.rotate(worldTime * (isStratPreview ? 4.2 : 2.1));
      for (let k = 0; k < 4; k++) {
        const a0 = k * (Math.PI / 2) + 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, r, a0, a0 + 0.9);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-r - 7, 0); ctx.lineTo(-r + 6, 0);
      ctx.moveTo(r - 6, 0); ctx.lineTo(r + 7, 0);
      ctx.moveTo(0, -r - 7); ctx.lineTo(0, -r + 6);
      ctx.moveTo(0, r - 6); ctx.lineTo(0, r + 7);
      ctx.stroke();
      ctx.restore();
    }

    if (!fading && !isBoss) {
      const barY = y - z - hoverBob - drawH - 12;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(x - 30, barY, 60, 7.2);
      const pct = Math.max(0, d.hp / d.maxHp);
      ctx.fillStyle = pct > 0.45 ? '#4ade80' : '#f87171';
      ctx.fillRect(x - 29, barY + 1, 58 * pct, 5.2);
      if (d.shieldHp > 0 && d.shieldMax > 0) {
        const sPct = Math.min(1, d.shieldHp / d.shieldMax);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x - 29, barY - 3, 58 * sPct, 3);
      }
      ctx.fillStyle = '#fde047';
      ctx.font = '900 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x, barY - (d.shieldHp > 0 ? 6 : 4));

      // Status badges above enemy (SNARED and/or +50% CRIT)
      let tagY = barY - (d.shieldHp > 0 ? 19 : 17);
      if (d.stratagemMarked || isStratPreview) {
        const txt = isStratPreview ? 'HIGHLIGHTED' : '+50% CRIT';
        ctx.save();
        ctx.font = '900 9.5px system-ui, sans-serif';
        const tw = ctx.measureText(txt).width + 10;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = isStratPreview ? '#38bdf8' : '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, tagY - 10, tw, 13, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isStratPreview ? '#7dd3fc' : '#fde047';
        ctx.fillText(txt, x, tagY);
        ctx.restore();
        tagY -= 15;
      }
      if (d.snareTimer > 0) {
        const txt = `SNARED ${d.snareTimer.toFixed(1)}s`;
        ctx.save();
        ctx.font = '900 9.5px system-ui, sans-serif';
        const tw = ctx.measureText(txt).width + 10;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, tagY - 10, tw, 13, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillText(txt, x, tagY);
        ctx.restore();
      }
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
    const hero = currentHero();
    const heroId = hero.id;
    if (stageState.victoryCheer) {
      const cheerSeq = getHeroSeq(heroId, 'cheer');
      if (cheerSeq && cheerSeq.length) {
        return cheerSeq[Math.floor(worldTime * 3.4) % cheerSeq.length];
      }
    }
    const st = player.state;
    const p = player.stateDuration > 0 ? Math.min(0.999, player.stateTime / player.stateDuration) : 0;

    if (st === 'special_charging') {
      if (hero.specialKind === 'stratagem') {
        const seq = getHeroSeq(heroId, 'strat_charge');
        const cnt = player.stratagemTargets.length;
        if (player.chargeTime < 0.16) return seq[0];
        if (player.chargeTime < 0.34) return seq[1];
        if (cnt <= 2) return seq[2];
        if (cnt === 3) return seq[3];
        return seq[4] || seq[seq.length - 1];
      }
      if (hero.specialKind === 'drain_vines') {
        const seq = getHeroSeq(heroId, 'drain_charge');
        if (player.chargeTime < 0.16) return seq[0];
        if (player.chargeTier === 0) return seq[1] || seq[0];
        if (player.chargeTier === 1) return seq[2] || seq[seq.length - 1];
        return seq[3] || seq[seq.length - 1];
      }
      if (hero.specialKind === 'erratta_cannon') {
        const customSeq = manifest?.[heroId]?._seqs?.erratta_charge;
        if (customSeq && customSeq.length >= 4) {
          if (player.chargeTime < 0.16) return customSeq[0];
          if (player.chargeTier === 0) return customSeq[1];
          if (player.chargeTier === 1) return customSeq[2];
          return customSeq[3];
        }
        return player.chargeTime < 0.16 ? 'rifle_draw' : 'sniper_max_aim';
      }
      const spSeq = getHeroSeq(heroId, 'special');
      if (spSeq.length >= 8) {
        if (player.chargeTime < 0.14) return spSeq[0];
        if (player.chargeTime < 0.30) return spSeq[1];
        if (player.chargeTier === 0) return spSeq[2];
        if (player.chargeTier === 1) return spSeq[3];
        return Math.floor(worldTime * 10) % 2 === 0 ? spSeq[4] : spSeq[5];
      }
      return spSeq[0];
    }
    if (st === 'charging') {
      const chargeSeq = getHeroSeq(heroId, 'charge');
      return chargeSeq[Math.min(chargeSeq.length - 1, player.chargeTier)];
    }
    if (st === 'hurt') return pickFrameFromSeq(getHeroSeq(heroId, 'hurt'), p);
    if (st === 'ko') {
      if (player.koKeepHurt) return pickFrameFromSeq(getHeroSeq(heroId, 'hurt'), Math.min(0.999, p * 2.0));
      return pickFrameFromSeq(getHeroSeq(heroId, 'ko'), Math.min(0.999, p * 2.2));
    }
    if (st === 'special') {
      if (hero.specialKind === 'stratagem') {
        return pickFrameFromSeq(getHeroSeq(heroId, 'strat_confirm'), p);
      }
      if (hero.specialKind === 'drain_vines') {
        return pickFrameFromSeq(getHeroSeq(heroId, 'drain_release'), p);
      }
      if (hero.specialKind === 'erratta_cannon') {
        const customSeq = manifest?.[heroId]?._seqs?.erratta_release;
        if (customSeq && customSeq.length > 0) return pickFrameFromSeq(customSeq, p);
        return pickFrameFromSeq(['rifle_blast', 'sniper_max_shot', 'sniper_max_shot', 'rifle_draw'], p);
      }
      const spSeq = getHeroSeq(heroId, 'special');
      if (hero.chargeableSpecial && spSeq.length >= 8) {
        return p < 0.55 ? spSeq[6] : spSeq[7];
      }
      return pickFrameFromSeq(spSeq, p);
    }

    // Per-move custom animation sequence (e.g., Doggins light1..light5, beam_std/med/max)
    const move = ATTACK_STATES.has(st) ? hero.moves[st] : null;
    if (move?.seq && manifest?.[heroId]?._seqs?.[move.seq]) {
      return pickFrameFromSeq(manifest[heroId]._seqs[move.seq], p);
    }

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
      const fps = seq.length >= 4 ? seq.length * 0.42 : 1.0;
      const idx = Math.floor((player.walkCycle / Math.PI) * fps) % seq.length;
      return seq[idx];
    }
    const idleSeq = getHeroSeq(heroId, 'idle');
    const idleFps = idleSeq.length >= 4 ? 3.2 : 1.45;
    return idleSeq[Math.floor(worldTime * idleFps) % idleSeq.length];
  }

  function getHoloSprite(heroId, frameKey, tintHex) {
    const cacheKey = `${heroId}:${frameKey}:${tintHex}`;
    if (holoSpriteCache[cacheKey]) return holoSpriteCache[cacheKey];
    const srcImg = spriteImages[heroId]?.[frameKey];
    if (!srcImg || !srcImg.complete || !srcImg.naturalWidth) return null;
    const off = document.createElement('canvas');
    off.width = srcImg.naturalWidth;
    off.height = srcImg.naturalHeight;
    const octx = off.getContext('2d');
    octx.drawImage(srcImg, 0, 0);
    octx.globalCompositeOperation = 'source-atop';
    octx.fillStyle = tintHex;
    octx.globalAlpha = 0.62;
    octx.fillRect(0, 0, off.width, off.height);
    octx.globalCompositeOperation = 'lighter';
    octx.globalAlpha = 0.18;
    octx.drawImage(srcImg, 0, 0);
    holoSpriteCache[cacheKey] = off;
    return off;
  }

  function drawDuplicateAccent(role, drawH, attacking) {
    // Crisp anime role visual signature on top of holographic duplicate (in local sprite coords: origin = feet, facing right)
    if (role === 'pirate') {
      // Glowing cyan futuristic Pirate tricorn hat silhouette
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.92)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      const hy = -drawH + 14;
      ctx.beginPath();
      ctx.moveTo(-22, hy + 5);
      ctx.quadraticCurveTo(-2, hy - 14, 24, hy + 4);
      ctx.lineTo(14, hy + 9);
      ctx.lineTo(-15, hy + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing energy rapier blade
      ctx.strokeStyle = '#e0f2fe';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -drawH * 0.48);
      ctx.lineTo(attacking ? 68 : 48, attacking ? -drawH * 0.56 : -drawH * 0.68);
      ctx.stroke();
      ctx.restore();
    } else if (role === 'flame') {
      // Blazing magenta psychic flame aura around fists
      ctx.save();
      const fx = attacking ? 42 : 24;
      const fy = -drawH * 0.56;
      const g = ctx.createRadialGradient(fx, fy, 3, fx, fy, attacking ? 26 : 18);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      g.addColorStop(0.45, 'rgba(244, 114, 182, 0.85)');
      g.addColorStop(1, 'rgba(217, 70, 239, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, attacking ? 26 : 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (role === 'arcane') {
      // Floating orbiting violet arcane rune halo behind shoulders
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.ellipse(0, -drawH * 0.62, 28, 10, Math.sin(worldTime * 4) * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawStackedComboDups() {
    const hero = currentHero();
    if (hero.id !== 'doggins' || player.stackedDups.length === 0) return;
    // Skip redundant hover silhouette on light5 (which already shows the full squad in special_4!)
    if (player.state === 'light5' && player.stateTime < player.stateDuration * 0.45) return;

    const baseScale = HERO_DRAW_SCALE.doggins || 0.94;
    const isFinisher = player.state === 'light5';

    player.stackedDups.forEach((dup, idx) => {
      // On light2/light3, Pirate is already drawn right inside the sprite frame; show Pirate hovering behind on light4 & idle chain grace!
      if ((player.state === 'light2' || player.state === 'light3') && dup === 'pirate') return;
      if (player.state === 'light4' && dup === 'flame') return;

      const isPirate = dup === 'pirate';
      const tint = isPirate ? '#22d3ee' : '#ec4899';
      const frameKey = isFinisher ? 'light5_0' : 'idle_0';
      const holo = getHoloSprite('doggins', frameKey, tint);
      const meta = manifest?.doggins?.[frameKey];
      if (!holo || !meta) return;

      const bob = Math.sin(worldTime * 9 + idx * 2.1) * 5;
      const ox = -player.facing * (44 + idx * 22);
      const oy = (isPirate ? -12 : 10) + bob;
      const drawW = meta.w * baseScale * 0.94;
      const drawH = meta.h * baseScale * 0.94;
      const anchorX = meta.anchorX * baseScale * 0.94;

      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.shadowColor = isPirate ? '#38bdf8' : '#f472b6';
      ctx.shadowBlur = 16;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(Math.round(player.x + ox), Math.round(player.y - player.z + oy));
      ctx.scale(player.facing, 1);
      ctx.drawImage(holo, -anchorX, -drawH, drawW, drawH);
      drawDuplicateAccent(dup, drawH, isFinisher);
      ctx.restore();
    });

    // Sleek compact stack counter pill above Doggins
    ctx.save();
    const label = `STACKED ×${player.stackedDups.length}`;
    ctx.font = '900 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width + 14;
    const lx = player.x;
    const ly = player.y - player.z - 144;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = player.stackedDups.length >= 2 ? '#f472b6' : '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(lx - tw / 2, ly - 11, tw, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, lx, ly + 1);
    ctx.restore();
  }

  function drawChargeGauge() {
    if (player.state !== 'charging' && player.state !== 'special_charging') return;
    const isSpecial = player.state === 'special_charging';
    const hero = currentHero();
    const isStratagem = isSpecial && hero.specialKind === 'stratagem';
    const isDrainVines = isSpecial && hero.specialKind === 'drain_vines';
    const isErratta = isSpecial && hero.specialKind === 'erratta_cannon';
    const maxTime = isSpecial ? (hero.moves.special?.maxChargeTime || 1.25) : 0.92;
    const pct = Math.min(1, player.chargeTime / maxTime);
    const tier = player.chargeTier;
    const barW = isSpecial ? 92 : 76;
    const barH = 8;
    const bx = player.x - barW / 2;
    const by = player.y - player.z - (hero.id === 'spree' ? 176 : hero.id === 'tj' ? 162 : hero.id === 'remy' ? 118 : 154);
    const col = isStratagem
      ? '#fde047'
      : isDrainVines
      ? (tier >= 2 ? '#fde047' : '#4ade80')
      : isErratta
      ? (tier >= 2 ? '#fde047' : tier === 1 ? '#fb923c' : '#38bdf8')
      : isSpecial
      ? (tier >= 2 ? '#fde047' : tier === 1 ? '#e879f9' : '#c084fc')
      : (tier >= 2 ? '#f0abfc' : tier === 1 ? '#38bdf8' : '#c084fc');

    ctx.save();
    if (isStratagem) {
      // Tactical golden scan lines from TJ's accusing finger to every highlighted enemy!
      const fx = player.x + player.facing * 44;
      const fy = player.y - player.z - 86;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -worldTime * 48;
      for (const id of player.stratagemTargets) {
        const d = dummies.find((item) => item.id === id && item.respawnTimer <= 0);
        if (!d) continue;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(d.x, d.y - d.z - 52);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    } else if (isDrainVines) {
      // Live expanding emerald AoE bramble drain zone on the promenade floor!
      const aoeR = 175 + pct * 155;
      const aoeD = 95 + pct * 55;
      ctx.fillStyle = tier >= 2 ? 'rgba(74, 222, 128, 0.16)' : 'rgba(34, 197, 94, 0.11)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6 + tier * 0.9;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -worldTime * 40;
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 2, aoeR, aoeD * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Highlight every enemy currently caught inside Bodie's drain zone!
      for (const d of dummies) {
        if (d.respawnTimer > 0) continue;
        if (Math.hypot((d.x - player.x) / aoeR, (d.y - player.y) / aoeD) <= 1.05) {
          ctx.strokeStyle = '#86efac';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 2, 32, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (isErratta) {
      // Expanding multi-elemental Erratta Cannon aiming cone!
      const f = player.facing;
      const ox = player.x + f * 48;
      const oy = player.y - player.z - 40;
      const coneLen = 220 + pct * 220;
      const spread = 0.28 + pct * 0.22;
      const baseAng = f === 1 ? 0 : Math.PI;
      const grad = ctx.createRadialGradient(ox, oy, 8, ox, oy, coneLen);
      grad.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
      grad.addColorStop(0.45, tier >= 2 ? 'rgba(249, 115, 22, 0.22)' : 'rgba(56, 189, 248, 0.18)');
      grad.addColorStop(1, 'rgba(74, 222, 128, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.arc(ox, oy, coneLen, baseAng - spread, baseAng + spread);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2 + tier * 0.8;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -worldTime * 54;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(baseAng - spread) * coneLen, oy + Math.sin(baseAng - spread) * coneLen * 0.56);
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(baseAng + spread) * coneLen, oy + Math.sin(baseAng + spread) * coneLen * 0.56);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (isSpecial) {
      // Swirling gravity pull ring centered on Spree's charging Black Hole!
      const ox = player.x + player.facing * 92;
      const oy = player.y - player.z - 82;
      const r = 34 + pct * 38 + Math.sin(worldTime * 22) * 4;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.52 + tier * 0.16;
      ctx.lineWidth = 2.4 + tier * 1.1;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Pulsing charge aura ring around Doggins
      const r = 34 + tier * 10 + Math.sin(worldTime * 24) * 4;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.55 + tier * 0.15;
      ctx.lineWidth = 2.5 + tier;
      ctx.beginPath();
      ctx.arc(player.x, player.y - player.z - 62, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(10, 15, 30, 0.88)';
    ctx.beginPath();
    ctx.roundRect(bx - 3, by - 3, barW + 6, barH + 6, 5);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(bx, by, barW * pct, barH, 3);
    ctx.fill();

    if (!isStratagem) {
      // Tier tick mark at Tier 2 threshold (45%)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(bx + barW * 0.45, by, 1.5, barH);
    }

    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = col;
    const label = isStratagem
      ? `STRATAGEM · ×${player.stratagemTargets.length} LOCKED`
      : isDrainVines
      ? (tier >= 2 ? 'MAX DRAIN · RELEASE!' : tier === 1 ? 'LV.2 BRAMBLE · DRAIN' : 'CHARGING DRAIN VINES')
      : isErratta
      ? (tier >= 2 ? 'MAX CHAOS · RELEASE!' : tier === 1 ? 'LV.2 CONE · BLAST!' : 'CHARGING ERRATTA')
      : isSpecial
      ? (tier >= 2 ? 'MAX · RELEASE!' : tier === 1 ? 'CHARGED · THROW' : 'CHARGING BLACK HOLE')
      : (tier >= 2 ? 'MAX HYPER!' : tier === 1 ? 'MEGA BEAM' : 'CHARGING');
    ctx.fillText(label, player.x, by - 6);
    ctx.restore();
  }

  function drawSummon(s) {
    const isHurtAnim = s.state === 'hurt' || s.diedInHitstun || s.dead;
    const seqName = isHurtAnim
      ? 'hurt'
      : s.state === 'attack'
        ? (s.role === 'arcane' ? 'beam_std' : 'light1')
        : s.state === 'walk'
          ? 'walk'
          : 'idle';
    const seq = getHeroSeq('doggins', seqName);
    let frameKey = seq[0];
    if (isHurtAnim) {
      const p = Math.min(0.999, (s.stateTime || 0) / 0.32);
      frameKey = pickFrameFromSeq(seq, p);
    } else if (s.state === 'attack') {
      const p = s.stateDuration > 0 ? Math.min(0.999, s.stateTime / s.stateDuration) : 0;
      frameKey = pickFrameFromSeq(seq, p);
    } else if (s.state === 'walk') {
      frameKey = seq[Math.floor((s.walkCycle / Math.PI) * 2.2) % seq.length];
    } else {
      frameKey = seq[Math.floor(worldTime * 1.7) % seq.length];
    }

    const holo = getHoloSprite('doggins', frameKey, s.tint);
    const meta = manifest?.doggins?.[frameKey] || manifest?.doggins?.idle_0;
    if (!holo || !meta) return;

    const baseScale = (HERO_DRAW_SCALE.doggins || 0.94) * 0.94;
    const drawW = meta.w * baseScale;
    const drawH = meta.h * baseScale;
    const anchorX = meta.anchorX * baseScale;
    const bobY = isHurtAnim ? 0 : s.state === 'walk' ? -Math.abs(Math.sin(s.walkCycle)) * 6 : Math.sin(worldTime * 7 + s.x) * 3;
    const lifePct = Math.max(0, s.life / s.maxLife);
    const fadeAlpha = s.dead
      ? Math.max(0.25, s.deathTimer / 0.38)
      : s.life < 0.7
        ? (0.45 + 0.45 * Math.abs(Math.sin(worldTime * 22)))
        : 0.86;

    // Glowing holographic duration ring beneath feet
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 18, 0.42)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 2, 28, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 2, 32, 11, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lifePct);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = fadeAlpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = s.color;
    ctx.shadowBlur = 16;
    ctx.translate(Math.round(s.x), Math.round(s.y + bobY));
    ctx.scale(s.facing, 1);
    if (s.hitFlash > 0) {
      ctx.filter = 'brightness(1.9) contrast(1.15)';
    }
    ctx.drawImage(holo, -anchorX, -drawH, drawW, drawH);
    drawDuplicateAccent(s.role, drawH, s.state === 'attack');
    ctx.restore();

    // Miniature duplicate HP bar + role badge
    if (!s.dead) {
      ctx.save();
      const barY = s.y - drawH - 9;
      ctx.fillStyle = 'rgba(11, 16, 32, 0.85)';
      ctx.fillRect(s.x - 20, barY, 40, 5);
      const hpPct = Math.max(0, (s.hp || 0) / (s.maxHp || 28));
      ctx.fillStyle = hpPct > 0.45 ? s.color : '#f43f5e';
      ctx.fillRect(s.x - 19, barY + 1, 38 * hpPct, 3);

      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const tag = `${s.label} ${s.life.toFixed(1)}s`;
      const tw = ctx.measureText(tag).width + 10;
      const ly = barY - 6;
      ctx.fillStyle = 'rgba(11, 16, 32, 0.78)';
      ctx.beginPath();
      ctx.roundRect(s.x - tw / 2, ly - 10, tw, 13, 4);
      ctx.fill();
      ctx.fillStyle = s.color;
      ctx.fillText(tag, s.x, ly);
      ctx.restore();
    }
  }

  function drawPlayer() {
    const hero = currentHero();
    const frameKey = pickSpriteFrameKey();
    const fallbackKey = getHeroSeq(hero.id, 'idle')[0];
    const img = spriteImages[hero.id]?.[frameKey] || spriteImages[hero.id]?.[fallbackKey];
    const meta = manifest?.[hero.id]?.[frameKey] || manifest?.[hero.id]?.[fallbackKey];
    if (!img || !meta) return;

    // Render any stacked combo duplicates hovering behind Doggins first
    drawStackedComboDups();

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

    let bobY = stageState.victoryCheer ? -Math.abs(Math.sin(worldTime * 5.8)) * 9 : 0;
    let scaleX = 1;
    let scaleY = 1;
    let tilt = 0;

    if (player.landSquash > 0) {
      const k = Math.sin((player.landSquash / 0.16) * Math.PI);
      scaleX = 1 + k * 0.14;
      scaleY = 1 - k * 0.12;
    } else if (player.state === 'charging' || player.state === 'special_charging') {
      const pulse = Math.sin(worldTime * (16 + player.chargeTier * 10));
      scaleX = 1 + pulse * (0.02 + player.chargeTier * 0.015);
      scaleY = 1 - pulse * (0.02 + player.chargeTier * 0.015);
    } else if (player.state === 'air2') {
      tilt = 0.28;
      scaleX = 1.06;
      scaleY = 0.94;
    } else if (player.state === 'light5' || player.state === 'heavy3') {
      const p = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      tilt = hero.id === 'doggins' ? 0 : (p > 0.18 ? -0.14 : 0.1);
      scaleX = p > 0.18 && p < 0.58 ? (hero.id === 'doggins' ? 1.05 : 1.14) : 1;
      scaleY = p > 0.18 && p < 0.58 ? 1.04 : 1;
    } else if (player.state === 'light2' || player.state === 'light4') {
      const p = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      tilt = hero.id === 'doggins' ? 0 : (p > 0.18 ? 0.08 : -0.06);
      scaleX = p > 0.18 && p < 0.5 ? 1.06 : 1;
    } else if (player.z > 2 && !ATTACK_STATES.has(player.state)) {
      scaleX = 0.96;
      scaleY = 1.05;
    } else if (player.state === 'walk') {
      const stride = Math.sin(player.walkCycle);
      bobY = -Math.abs(stride) * 2.5;
      tilt = 0;
    } else if (ATTACK_STATES.has(player.state)) {
      const p = player.stateDuration > 0 ? player.stateTime / player.stateDuration : 0;
      if (p < 0.22) {
        scaleX = 0.96;
        scaleY = 1.04;
      } else if (p < 0.55) {
        scaleX = 1.06;
        scaleY = 0.96;
      }
    }

    const baseScale = HERO_DRAW_SCALE[hero.id] || 0.95;
    const drawW = meta.w * baseScale;
    const drawH = meta.h * baseScale;
    const anchorX = meta.anchorX * baseScale;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(Math.round(x), Math.round(y - z + bobY));
    ctx.rotate(tilt * player.facing);
    ctx.scale(player.facing * scaleX, scaleY);

    if (player.swapFlash > 0 || player.state === 'special' || player.state === 'charging' || player.state === 'special_charging' || player.cancelBonus > 1) {
      ctx.shadowColor =
        player.state === 'special_charging'
          ? (player.chargeTier >= 2 ? '#fde047' : hero.specialKind === 'drain_vines' ? '#4ade80' : '#c084fc')
          : player.state === 'charging'
            ? (player.chargeTier >= 2 ? '#f0abfc' : '#38bdf8')
            : player.cancelBonus > 1.2
              ? '#f0abfc'
              : hero.accent;
      ctx.shadowBlur = player.state === 'special' || player.chargeTier >= 2 ? 24 : 16;
    }

    if (player.hitFlash > 0) {
      ctx.filter = 'brightness(1.75) saturate(1.2)';
    }

    ctx.drawImage(img, -anchorX, -drawH, drawW, drawH);
    ctx.restore();

    // Render live charge gauge if charging
    drawChargeGauge();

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
      if (p.kind === 'black_hole') {
        const lifeT = 1 - Math.max(0, p.life / p.maxLife);
        const flicker = p.life < 0.25 ? 1 + Math.sin(worldTime * 52) * 0.16 : 1;
        const r = p.radius * (0.94 + Math.sin(worldTime * 16) * 0.06) * flicker;

        // Ground shadow & pulsing gravity well ring on promenade floor
        ctx.fillStyle = 'rgba(12, 4, 28, 0.52)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 2, r * 1.45, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.chargeRatio >= 0.95 ? 'rgba(250, 204, 21, 0.48)' : 'rgba(192, 132, 252, 0.45)';
        ctx.lineWidth = 2;
        const pullWave = 1 - ((worldTime * 1.4) % 0.65);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 2, p.pullRadius * 0.65 * pullWave, p.pullRadius * 0.2 * pullWave, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Outer gravity aura
        const g = ctx.createRadialGradient(p.x, py, r * 0.25, p.x, py, r * 2.15);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.98)');
        g.addColorStop(0.36, 'rgba(46, 16, 101, 0.94)');
        g.addColorStop(0.64, p.chargeRatio >= 0.95 ? 'rgba(250, 204, 21, 0.62)' : 'rgba(168, 85, 247, 0.62)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, py, r * 2.15, 0, Math.PI * 2);
        ctx.fill();

        // Three spinning tilted accretion rings
        for (let k = 0; k < 3; k++) {
          ctx.save();
          ctx.translate(p.x, py);
          ctx.rotate(k * 0.95 + p.spin * (k % 2 === 0 ? 1 : -1.15));
          ctx.strokeStyle =
            k === 0
              ? 'rgba(243, 232, 255, 0.94)'
              : k === 2 && p.chargeRatio >= 0.9
                ? 'rgba(254, 240, 138, 0.9)'
                : 'rgba(192, 132, 252, 0.8)';
          ctx.lineWidth = k === 0 ? 3.8 : 2.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * (1.1 + k * 0.22), r * (0.38 + k * 0.1), 0, 0, Math.PI * 1.5);
          ctx.stroke();
          ctx.restore();
        }

        // Pitch-black event horizon core
        ctx.fillStyle = '#03010a';
        ctx.strokeStyle = p.life < 0.25 || p.chargeRatio >= 0.95 ? '#fde047' : '#f3e8ff';
        ctx.lineWidth = 3 + lifeT * 1.5;
        ctx.beginPath();
        ctx.arc(p.x, py, Math.max(11, r * 0.56), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'arcane_beam') {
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
      } else if (p.kind === 'bolo' || p.kind === 'bolo_heavy') {
        const isHeavy = p.kind === 'bolo_heavy';
        const span = isHeavy ? 22 : 16;
        ctx.translate(p.x, py);
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = isHeavy ? 16 : 10;
        if (isHeavy) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, span + 4, 0, Math.PI * 1.5);
          ctx.stroke();
        }
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = isHeavy ? 3.5 : 2.6;
        ctx.beginPath();
        ctx.moveTo(-span, 0);
        ctx.lineTo(span, 0);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-span, 0, isHeavy ? 7 : 5.4, 0, Math.PI * 2);
        ctx.arc(span, 0, isHeavy ? 7 : 5.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'wind_wave' || p.kind === 'tempest_bramble') {
        const isTempest = p.kind === 'tempest_bramble';
        const rad = isTempest ? 38 : 28;
        ctx.translate(p.x, py);
        ctx.scale(p.facing, 1);
        ctx.shadowColor = isTempest ? '#4ade80' : '#38bdf8';
        ctx.shadowBlur = isTempest ? 18 : 14;
        // Swirling cyan-white kineticist wind crescents
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = k === 0 ? '#e0f2fe' : '#38bdf8';
          ctx.lineWidth = isTempest ? (4.8 - k) : (3.8 - k * 0.8);
          ctx.beginPath();
          ctx.arc(-k * 9, 0, rad - k * 5, -1.15, 1.15);
          ctx.stroke();
        }
        // Spinning emerald leaves / thorny briars inside the gale!
        const leafCount = isTempest ? 6 : 4;
        for (let k = 0; k < leafCount; k++) {
          const ang = p.spin * 0.5 + (k / leafCount) * Math.PI * 2;
          const lx = Math.cos(ang) * (rad * 0.65);
          const ly = Math.sin(ang) * (rad * 0.85);
          ctx.fillStyle = k % 2 === 0 ? '#4ade80' : '#86efac';
          ctx.beginPath();
          ctx.ellipse(lx, ly, isTempest ? 7 : 5.5, 3, ang, 0, Math.PI * 2);
          ctx.fill();
        }
        if (isTempest) {
          // Coiling spiked thorny vine spirals!
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, rad * 0.88, rad * 0.44, Math.sin(p.spin * 0.35) * 0.6, 0, Math.PI * 1.65);
          ctx.stroke();
        }
      } else if (p.kind === 'rifle_blast') {
        const tail = 82;
        const g = ctx.createLinearGradient(p.x - p.facing * tail, py, p.x + p.facing * 26, py);
        g.addColorStop(0, 'rgba(249, 115, 22, 0)');
        g.addColorStop(0.55, '#fb923c');
        g.addColorStop(0.85, '#fef08a');
        g.addColorStop(1, '#ffffff');
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 16;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(p.facing === 1 ? p.x - tail : p.x - 26, py - 9, tail + 26, 18, 9);
        ctx.fill();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(p.x - p.facing * 12, py, 6, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'sniper_round' || p.kind === 'sniper_max') {
        const isMax = p.kind === 'sniper_max';
        const tail = isMax ? 220 : 150;
        const thick = isMax ? 14 : 8.5;
        const g = ctx.createLinearGradient(p.x - p.facing * tail, py, p.x + p.facing * 32, py);
        g.addColorStop(0, 'rgba(56, 189, 248, 0)');
        g.addColorStop(0.4, isMax ? '#fde047' : p.color);
        g.addColorStop(0.82, '#e0f2fe');
        g.addColorStop(1, '#ffffff');
        ctx.shadowColor = isMax ? '#fde047' : p.color;
        ctx.shadowBlur = isMax ? 22 : 14;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(p.facing === 1 ? p.x - tail : p.x - 32, py - thick / 2, tail + 32, thick, thick / 2);
        ctx.fill();
        // Supersonic white core + Mach shockwave rings!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(p.facing === 1 ? p.x - tail * 0.72 : p.x - 26, py - thick * 0.22, tail * 0.72 + 26, thick * 0.44, thick * 0.22);
        ctx.fill();
        ctx.strokeStyle = isMax ? '#fef08a' : '#bae6fd';
        ctx.lineWidth = isMax ? 3 : 2;
        for (let k = 0; k < (isMax ? 2 : 1); k++) {
          ctx.beginPath();
          ctx.ellipse(p.x - p.facing * (18 + k * 34), py, 5 + k * 2, isMax ? 22 - k * 4 : 14, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (p.kind === 'elem_fire') {
        // Blazing Erratta Cannon Fireball!
        ctx.translate(p.x, py);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 16;
        const g = ctx.createRadialGradient(4, 0, 2, -4, 0, p.radius * 0.9);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, '#fde047');
        g.addColorStop(0.7, '#f97316');
        g.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(-4, 0, p.radius * 1.15, p.radius * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'elem_ice') {
        // Razor Crystalline Erratta Frost Shard!
        ctx.translate(p.x, py);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(2, -9);
        ctx.lineTo(-18, 0);
        ctx.lineTo(2, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'elem_lightning') {
        // Crackling Zig-Zag Golden Lightning Bolt!
        ctx.translate(p.x, py);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, -3);
        ctx.lineTo(-10, 6);
        ctx.lineTo(4, -7);
        ctx.lineTo(22, 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (p.kind === 'elem_acid') {
        // Bubbling Emerald Toxic Acid Orb!
        ctx.translate(p.x, py);
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dcfce7';
        ctx.beginPath();
        ctx.arc(3, -3, 4.2, 0, Math.PI * 2);
        ctx.arc(-8, 5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'elem_arcane') {
        // Spinning Radiant Arcane Star Shard!
        ctx.translate(p.x, py);
        ctx.rotate(p.spin * 0.45);
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#f3e8ff';
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? 15 : 6;
          const a = (k / 8) * Math.PI * 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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
      } else if (ef.kind === 'magic_beam') {
        const f = ef.facing;
        const grow = Math.min(1, t * 5.2);
        const w = ef.width * grow;
        const pulse = 1 + Math.sin(worldTime * 48) * 0.12;
        const h = ef.height * (1 - t * 0.35) * pulse;
        const x0 = f === 1 ? ef.x : ef.x - w;

        // Outer neon aura
        ctx.globalAlpha = Math.min(1, alpha * 1.35);
        ctx.shadowColor = ef.color;
        ctx.shadowBlur = 18 + ef.tier * 8;
        const outerGrad = ctx.createLinearGradient(0, ef.y - h / 2, 0, ef.y + h / 2);
        outerGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
        outerGrad.addColorStop(0.25, ef.tier >= 3 ? '#d946ef' : '#a855f7');
        outerGrad.addColorStop(0.5, '#ffffff');
        outerGrad.addColorStop(0.75, ef.tier >= 3 ? '#38bdf8' : '#a855f7');
        outerGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.roundRect(x0, ef.y - h / 2, w, h, h / 2);
        ctx.fill();

        // Blazing white inner beam core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(x0, ef.y - h * 0.22, w, h * 0.44, h * 0.22);
        ctx.fill();

        // Anime shockwave muzzle ring at Doggins's hands
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 3 + ef.tier;
        ctx.beginPath();
        ctx.ellipse(ef.x + f * 10, ef.y, 10 + ef.tier * 4, h * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Crackling lightning arcs along Tier 2 & 3 beams
        if (ef.tier >= 2) {
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          const segs = 10;
          for (let s = 0; s <= segs; s++) {
            const lx = ef.x + f * ((w * s) / segs);
            const ly = ef.y + (s === 0 || s === segs ? 0 : (Math.sin(worldTime * 40 + s * 2.7) * h * 0.55));
            if (s === 0) ctx.moveTo(lx, ly);
            else ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        }
      } else if (ef.kind === 'pirate_wave') {
        const f = ef.facing;
        const travel = ef.len * t;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 6 * (1 - t * 0.5);
        ctx.beginPath();
        const cx = ef.x + f * travel;
        const start = f === 1 ? -1.05 : Math.PI - 1.05;
        ctx.arc(cx, ef.y, 34 + t * 22, start, start + 2.1);
        ctx.stroke();
      } else if (ef.kind === 'flame_pillar') {
        const r = ef.r * (0.4 + t * 0.85);
        ctx.globalAlpha = alpha;
        const g = ctx.createRadialGradient(ef.x, ef.y, r * 0.15, ef.x, ef.y, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, '#f472b6');
        g.addColorStop(0.75, '#d946ef');
        g.addColorStop(1, 'rgba(217, 70, 239, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (ef.kind === 'rift_portal') {
        const pulse = Math.sin(t * Math.PI);
        const rx = 20 * pulse;
        const ry = 54 * pulse;
        ctx.globalAlpha = Math.min(1, pulse * 1.4);
        ctx.fillStyle = 'rgba(20, 8, 42, 0.88)';
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 4;
        ctx.shadowColor = ef.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.ellipse(ef.x, ef.y, Math.max(2, rx), Math.max(6, ry), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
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
      } else if (ef.kind === 'drain_orb') {
        // Curved glowing green vitality orb flying from struck enemy into Bodie!
        const u = Math.min(1, t);
        const mx = (ef.sx + ef.tx) * 0.5;
        const my = (ef.sy + ef.ty) * 0.5 + ef.arc;
        const inv = 1 - u;
        const ox = inv * inv * ef.sx + 2 * inv * u * mx + u * u * ef.tx;
        const oy = inv * inv * ef.sy + 2 * inv * u * my + u * u * ef.ty;
        const r = 6.5 + Math.sin(u * Math.PI) * 4.5;
        ctx.globalAlpha = Math.min(1, alpha * 1.4);
        ctx.shadowColor = ef.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = ef.color;
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ox, oy, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (ef.kind === 'heal_pillar') {
        // Radiant emerald-and-gold vitality healing column around Bodie!
        const pulse = Math.sin(t * Math.PI);
        const w = ef.r * (0.75 + pulse * 0.35);
        const h = 165;
        ctx.globalAlpha = pulse * 0.62;
        const g = ctx.createLinearGradient(0, ef.y, 0, ef.y - h);
        g.addColorStop(0, 'rgba(74, 222, 128, 0.85)');
        g.addColorStop(0.55, 'rgba(134, 239, 172, 0.48)');
        g.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(ef.x - w, ef.y - h, w * 2, h);
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(ef.x, ef.y + 2, w * 1.15, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ef.kind === 'thrust') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 4.8 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y);
        ctx.lineTo(ef.x + ef.facing * ef.len, ef.y);
        ctx.stroke();
      } else if (ef.kind === 'hitscan_flash') {
        // Purely cosmetic instantaneous hitscan flash (no traveling projectile or line hitbox!)
        const w = (ef.thickness || 4) * (1 - t * 0.65);
        ctx.globalAlpha = Math.min(1, alpha * 1.15);
        ctx.shadowColor = ef.color;
        ctx.shadowBlur = 12;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = Math.max(1.5, w);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ef.sx, ef.sy);
        ctx.lineTo(ef.tx, ef.ty);
        ctx.stroke();

        ctx.strokeStyle = ef.coreColor || '#ffffff';
        ctx.lineWidth = Math.max(1, w * 0.42);
        ctx.beginPath();
        ctx.moveTo(ef.sx, ef.sy);
        ctx.lineTo(ef.tx, ef.ty);
        ctx.stroke();

        // Crisp muzzle & target impact flashes
        ctx.fillStyle = ef.coreColor || '#ffffff';
        ctx.beginPath();
        ctx.arc(ef.sx, ef.sy, Math.max(2, (w + 3) * (1 - t * 0.7)), 0, Math.PI * 2);
        ctx.arc(ef.tx, ef.ty, Math.max(3, (w + 6) * (1 - t * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawLockOnReticle(cx, cy, radius, primaryColor, accentColor, label = '') {
    const pulse = 1 + Math.sin(worldTime * 11) * 0.07;
    const r = radius * pulse;
    const b = Math.max(7, r * 0.34);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = primaryColor;
    ctx.shadowColor = primaryColor;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.4;

    // 4 crisp corner target brackets
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const [sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(sx * r, sy * (r - b));
      ctx.lineTo(sx * r, sy * r);
      ctx.lineTo(sx * (r - b), sy * r);
      ctx.stroke();
    }

    // Center diamond + crosshair pips
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.8;
    const d = Math.max(5, r * 0.24);
    ctx.beginPath();
    ctx.moveTo(0, -d);
    ctx.lineTo(d, 0);
    ctx.lineTo(0, d);
    ctx.lineTo(-d, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r - 5, 0);
    ctx.lineTo(-r + 4, 0);
    ctx.moveTo(r - 4, 0);
    ctx.lineTo(r + 5, 0);
    ctx.moveTo(0, -r - 5);
    ctx.lineTo(0, -r + 4);
    ctx.moveTo(0, r - 4);
    ctx.lineTo(0, r + 5);
    ctx.stroke();

    if (label) {
      ctx.shadowBlur = 0;
      ctx.font = '900 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width + 8;
      ctx.fillStyle = 'rgba(10, 15, 30, 0.88)';
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, r + 5, tw, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.fillText(label, 0, r + 14);
    }
    ctx.restore();
  }

  function drawLockOnReticles() {
    if (cutscene.active || stageState.bossDefeated) return;

    // 1. Player single-target ranged auto lock-on reticle (Remy, TJ)
    if (player.lockedTarget && !player.lockedTarget.dead && player.lockedTarget.respawnTimer <= 0) {
      const t = player.lockedTarget;
      const tp = getTargetHitPoint(t);
      const isMech = t.kind === 'boss' && t.bossKind !== 'lazarus' && t.bossPhase === 2;
      const isLazarus = t.kind === 'boss' && t.bossKind === 'lazarus';
      drawLockOnReticle(tp.x, tp.y, isMech ? 44 : isLazarus ? 36 : 28, '#38bdf8', '#fde047', 'LOCK');
    }

    // 2. Doggins Arcane Clone auto lock-on micro-reticle
    for (const s of summons) {
      if (!s.dead && s.role === 'arcane' && s.lockedTarget && !s.lockedTarget.dead) {
        const tp = getTargetHitPoint(s.lockedTarget);
        drawLockOnReticle(tp.x, tp.y, 18, '#c084fc', '#f5d0fe', '');
      }
    }

    // 3. Enemy ranged windup auto lock-on reticles on targeted player or Doggins clones
    const lockedHeroTargets = new Set();
    for (const d of dummies) {
      if (!d.dead && d.aiState === 'windup' && d.lockedTarget) {
        const t = d.lockedTarget;
        if (t.dead || (t === player && player.state === 'ko')) continue;
        if (lockedHeroTargets.has(t)) continue;
        lockedHeroTargets.add(t);
        const tp = getTargetHitPoint(t);
        drawLockOnReticle(tp.x, tp.y, 26, '#f43f5e', '#fde047', 'TARGETED');
      }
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
    const isCheering = !!stageState.victoryCheer;
    const seq = isCheering
      ? getHeroSeq(hero.id, 'cheer')
      : ally.state === 'walk'
        ? getHeroSeq(hero.id, 'walk')
        : getHeroSeq(hero.id, 'idle');
    const rate = isCheering
      ? 3.4
      : ally.state === 'walk'
        ? (seq.length >= 4 ? seq.length * 0.4 : 1.0)
        : (seq.length >= 4 ? 3.0 : 1.35);
    const frameIdx =
      !isCheering && ally.state === 'walk'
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
    const bobY = isCheering
      ? -Math.abs(Math.sin(worldTime * 5.8 + ally.phase)) * 9
      : ally.state === 'walk'
        ? -Math.abs(Math.sin(ally.walkCycle)) * 2.5
        : 0;

    // Glowing colored elliptical ground ring + shadow beneath every party hero
    ctx.save();
    ctx.strokeStyle = hero.accent;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(x, y + 2, hero.id === 'spree' ? 56 : hero.id === 'remy' ? 30 : 34, hero.id === 'spree' ? 15 : 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(5, 8, 18, 0.48)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, hero.id === 'spree' ? 52 : hero.id === 'remy' ? 26 : 30, hero.id === 'spree' ? 13 : 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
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

    drawSigilHazards();
    drawPickups();
    const depthProps = (CURRENT_LEVEL && CURRENT_LEVEL.getDepthProps)
      ? CURRENT_LEVEL.getDepthProps(ctx, {
          VIEW_W,
          VIEW_H,
          LANE_MIN_Y,
          LANE_MAX_Y,
          cameraX,
          worldTime,
          bossEnraged: stageState.bossEnraged,
          sprites: spriteImages,
          manifest,
        })
      : [];
    const drawables = [
      ...depthProps,
      { y: player.y, draw: drawPlayer },
      ...allies.map((a) => ({ y: a.y, draw: () => drawAlly(a) })),
      ...summons.map((s) => ({ y: s.y, draw: () => drawSummon(s) })),
      ...dummies.map((d) => ({ y: d.y, draw: () => drawDummy(d) })),
    ];
    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) {
      item.draw();
    }

    drawLockOnReticles();
    drawEffects();
    drawProjectiles();
    drawEnemyProjectiles();
    drawParticlesAndTexts();
    ctx.restore();

    const isMobileLandscape = isForcedLandscape() || (window.innerHeight <= 540 && window.innerWidth > window.innerHeight);
    const mapW = 196;
    const mapH = 8;
    const mx = VIEW_W - mapW - 16;
    const my = isMobileLandscape ? 92 : 14;
    ctx.fillStyle = 'rgba(11, 16, 32, 0.78)';
    ctx.beginPath();
    ctx.roundRect(mx - 6, my - 5, mapW + 12, mapH + 10, 5);
    ctx.fill();
    // 3 Nexus Academy Zone segments on minimap (Courtyard / Hallway / Sanctum)
    const hallX = mx + ((CURRENT_LEVEL?.zoneHallwayX || 1820) / STAGE_WIDTH) * mapW;
    const bossStartX = mx + (BOSS_ARENA_X / STAGE_WIDTH) * mapW;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
    ctx.fillRect(mx, my, hallX - mx, mapH);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.fillRect(hallX, my, bossStartX - hallX, mapH);
    ctx.fillStyle = stageState.bossEnraged ? 'rgba(244, 63, 94, 0.38)' : 'rgba(250, 204, 21, 0.28)';
    ctx.fillRect(bossStartX, my, mx + mapW - bossStartX, mapH);
    for (const d of dummies) {
      if (d.dead || d.respawnTimer > 0) continue;
      if (d.kind === 'boss') {
        ctx.fillStyle = d.bossPhase === 2 ? '#f43f5e' : '#c084fc';
        ctx.fillRect(mx + (d.x / STAGE_WIDTH) * mapW - 3.5, my - 2, 7, mapH + 4);
      } else {
        ctx.fillStyle = d.minimapColor || '#fb7185';
        ctx.fillRect(mx + (d.x / STAGE_WIDTH) * mapW - 1.8, my + 1, 3.6, mapH - 2);
      }
    }
    for (const a of allies) {
      ctx.fillStyle = HEROES[a.heroIdx].accent;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(mx + (a.x / STAGE_WIDTH) * mapW - 1.8, my + 1, 3.6, mapH - 2);
    }
    for (const s of summons) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(mx + (s.x / STAGE_WIDTH) * mapW - 2, my, 4, mapH);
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
  window.addEventListener('pointerdown', () => {
    audio.unlockMusic();
    if (mode === 'select' && !audio.currentTrack) {
      audio.playTrack('select');
    }
  });

  window.addEventListener('keydown', (e) => {
    audio.unlockMusic();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (mode === 'select') {
      if (!audio.currentTrack) audio.playTrack('select');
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

    if (cutscene.active) {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ') {
        advanceBossCutscene();
      } else if (e.code === 'Escape') {
        endBossCutscene();
      } else if (e.code === 'KeyN') {
        toggleMusic();
      } else if (e.code === 'KeyM') {
        toggleSound();
      }
      return;
    }

    keys[e.code] = true;
    if (e.repeat) return;

    if (e.code === 'Space') triggerJump();
    else if (e.code === 'KeyJ' || e.code === 'KeyZ') triggerAction('attack1');
    else if (e.code === 'KeyK' || e.code === 'KeyX') startHeavyHold();
    else if (e.code === 'KeyL' || e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') startSpecialHold();
    else if (e.code === 'KeyH' && DEBUG) triggerAction('hurt');
    else if (e.code === 'KeyO' && DEBUG) triggerAction('ko');
    else if (e.code === 'KeyP') togglePartyFollow();
    else if (e.code === 'KeyB' && DEBUG) toggleHitboxes();
    else if (e.code === 'KeyR') resetDummies();
    else if (e.code === 'KeyN') toggleMusic();
    else if (e.code === 'KeyM') toggleSound();
    else if (e.code === 'Escape') returnToRoster();
    else if (e.code >= 'Digit1' && e.code <= 'Digit5') switchHeroInGame(Number(e.code.slice(-1)) - 1);
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyK' || e.code === 'KeyX') {
      releaseHeavyHold();
    }
    if (e.code === 'KeyL' || e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (!keys.KeyL && !keys.KeyC && !keys.ShiftLeft && !keys.ShiftRight) {
        releaseSpecialHold();
      }
    }
  });

  window.addEventListener('blur', () => {
    releaseHeavyHold();
    releaseSpecialHold();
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
    startGame(player.heroIdx);
    showCallout('STAGE & ENEMIES RESET', '#57d8ff');
  }

  function toggleSound() {
    const on = audio.toggle();
    btnSound.textContent = on ? 'SFX' : 'Muted';
    btnSound.classList.toggle('active', on);
  }

  function toggleMusic() {
    const on = audio.toggleMusic();
    if (btnMusic) {
      btnMusic.textContent = on ? 'BGM' : 'BGM Off';
      btnMusic.classList.toggle('active', on);
    }
  }

  btnStart.addEventListener('click', () => startGame(selectedIdx));
  btnNextStage?.addEventListener('click', () => startGame(player.heroIdx, 'level2'));
  btnPlayAgain?.addEventListener('click', () => startGame(player.heroIdx));
  btnVictoryRoster?.addEventListener('click', returnToRoster);
  btnRetryStage?.addEventListener('click', () => startGame(player.heroIdx));
  btnGameoverRoster?.addEventListener('click', returnToRoster);
  stagePickerEl?.querySelectorAll('.stage-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.select();
      selectStage(btn.dataset.level);
    });
  });
  btnParty.addEventListener('click', togglePartyFollow);
  btnHurt.addEventListener('click', () => triggerAction('hurt'));
  btnKo.addEventListener('click', () => triggerAction('ko'));
  btnHitboxes.addEventListener('click', toggleHitboxes);
  btnResetDummies.addEventListener('click', resetDummies);
  btnMusic?.addEventListener('click', toggleMusic);
  btnSound.addEventListener('click', toggleSound);
  btnRoster.addEventListener('click', returnToRoster);

  btnCutsceneNext?.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceBossCutscene();
  });
  btnCutsceneSkip?.addEventListener('click', (e) => {
    e.stopPropagation();
    endBossCutscene();
  });
  cutsceneDialogEl?.addEventListener('click', () => {
    advanceBossCutscene();
  });

  diamondPad.querySelectorAll('.diamond-btn').forEach((btn) => {
    const act = btn.getAttribute('data-action');
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (cutscene.active) return;
      if (act === 'attack2') {
        if (btn.setPointerCapture) {
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        }
        startHeavyHold();
      } else if (act === 'special') {
        if (btn.setPointerCapture) {
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        }
        startSpecialHold();
      } else {
        triggerAction(act);
      }
    });
    if (act === 'attack2') {
      const endHeavy = (e) => {
        e.preventDefault();
        releaseHeavyHold();
      };
      btn.addEventListener('pointerup', endHeavy);
      btn.addEventListener('pointercancel', endHeavy);
    } else if (act === 'special') {
      const endSpecial = (e) => {
        e.preventDefault();
        releaseSpecialHold();
      };
      btn.addEventListener('pointerup', endSpecial);
      btn.addEventListener('pointercancel', endSpecial);
      btn.addEventListener('lostpointercapture', endSpecial);
    }
  });

  // Lightweight inspection bridge for automated combat verification (?debug only)
  if (DEBUG) window.__fatedDebug = {
    get player() { return player; },
    get dummies() { return dummies; },
    get summons() { return summons; },
    get projectiles() { return projectiles; },
    get enemyProjectiles() { return enemyProjectiles; },
    get effects() { return effects; },
    get mode() { return mode; },
    get stageState() { return stageState; },
    get currentLevelId() { return currentLevelId; },
    get cutscene() { return cutscene; },
    get HEROES() { return HEROES; },
    selectStage,
    startGame,
    switchHeroInGame,
    endBossCutscene,
    spawnDogginsSquad,
    damagePlayer,
    damageSummon,
    applyHitToDummy,
    findLockedTarget,
    triggerAction,
    startHeavyHold,
    releaseHeavyHold,
    startSpecialHold,
    releaseSpecialHold,
  };

  // Boot
  initScenery();
  selectStage('level1');
  loadAssets().then(() => {
    buildRosterUI();
    requestAnimationFrame(frame);
  });
})();
