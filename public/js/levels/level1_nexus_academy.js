// ===== LEVEL 1: THE NEXUS ACADEMY (MODULAR STAGE DEFINITION) =====
// Structured cleanly under window.FATED_LEVELS so future levels (Level 2+)
// can drop into public/js/levels/ with their own zones, props, waves, and boss scripts.
(function () {
  window.FATED_LEVELS = window.FATED_LEVELS || {};

  const STAGE_WIDTH = 5200;
  const ZONE_HALLWAY_X = 1820;
  const BOSS_ARENA_X = 3840;

  // Deterministic scenery data for Level 1
  const stars = [];
  for (let i = 0; i < 120; i++) {
    stars.push({
      x: (i * 199 + 37) % 1600,
      y: (i * 61 + 14) % 172,
      size: i % 4 === 0 ? 2 : 1,
      phase: i * 0.65,
      tint: i % 5 === 0 ? '#fde68a' : i % 3 === 0 ? '#c4b5fd' : '#dbeafe',
    });
  }

  const floatingTowers = [];
  {
    let tx = 40;
    let idx = 0;
    while (tx < 2600) {
      const w = 52 + ((idx * 31) % 58);
      const h = 76 + ((idx * 47) % 92);
      const floatY = 12 + ((idx * 23) % 34);
      floatingTowers.push({
        x: tx,
        w,
        h,
        floatY,
        phase: idx * 0.9,
        spire: idx % 2 === 0,
        ringed: idx % 3 === 0,
      });
      tx += w + 48 + ((idx * 19) % 44);
      idx++;
    }
  }

  // ===== ENEMY & BOSS ARCHETYPES FOR LEVEL 1 =====
  const ENEMY_ARCHETYPES = {
    hall_monitor_drone: {
      spriteId: 'hall_monitor_drone',
      role: 'Minion · Security Bot',
      drawScale: 0.92,
      hoverHeight: 22,
      ringColor: '#f43f5e',
      shadowRx: 28,
      shadowRy: 9,
      hp: 95,
      maxPoise: 16,
      poiseRegen: 7,
      speed: 148,
      atkRange: 270,
      preferredRange: 210,
      atkDamage: 9,
      windupDur: 0.48,
      strikeDur: 0.24,
      recoverDur: 0.62,
      isRanged: true,
      projColor: '#fb7185',
      projCore: '#fef08a',
      projSpeed: 410,
      projKind: 'detention_beam',
      minimapColor: '#fb7185',
    },
    automaton_professor: {
      spriteId: 'automaton_professor',
      role: 'Ranged · Arcane Caster',
      drawScale: 0.96,
      hoverHeight: 0,
      ringColor: '#a855f7',
      shadowRx: 30,
      shadowRy: 9.5,
      hp: 105,
      maxPoise: 48,
      poiseRegen: 22,
      speed: 118,
      atkRange: 340,
      preferredRange: 265,
      atkDamage: 11,
      windupDur: 0.56,
      strikeDur: 0.26,
      recoverDur: 0.72,
      isRanged: true,
      projColor: '#a855f7',
      projCore: '#fde047',
      projSpeed: 375,
      projKind: 'rune_bolt',
      minimapColor: '#c084fc',
    },
    gym_coach_mech: {
      spriteId: 'gym_coach_mech',
      role: 'Bruiser · Heavy Hitter',
      drawScale: 1.04,
      hoverHeight: 0,
      ringColor: '#f59e0b',
      shadowRx: 40,
      shadowRy: 12,
      hp: 185,
      maxPoise: 110,
      poiseRegen: 50,
      speed: 108,
      atkRange: 98,
      preferredRange: 80,
      atkDamage: 15,
      windupDur: 0.58,
      strikeDur: 0.24,
      recoverDur: 0.74,
      isRanged: false,
      heavyArmor: true,
      minimapColor: '#f59e0b',
    },
    librarian_construct: {
      spriteId: 'librarian_construct',
      role: 'Support · Shield Weaver',
      drawScale: 0.94,
      hoverHeight: 14,
      ringColor: '#38bdf8',
      shadowRx: 32,
      shadowRy: 10,
      hp: 115,
      maxPoise: 54,
      poiseRegen: 25,
      speed: 122,
      atkRange: 310,
      preferredRange: 250,
      atkDamage: 9,
      windupDur: 0.52,
      strikeDur: 0.26,
      recoverDur: 0.75,
      isRanged: true,
      isSupport: true,
      shieldAmount: 42,
      shieldCd: 6.2,
      projColor: '#c084fc',
      projCore: '#38bdf8',
      projSpeed: 360,
      projKind: 'tome_bolt',
      minimapColor: '#38bdf8',
    },
    boss: {
      spriteId: 'principal_lyra_p1',
      phase2SpriteId: 'principal_lyra_mech_p2',
      role: 'Level 1 Boss',
      drawScale: 1.02,
      phase2Scale: 1.52,
      hoverHeight: 0,
      ringColor: '#c084fc',
      phase2RingColor: '#f43f5e',
      shadowRx: 36,
      shadowRy: 11,
      phase2ShadowRx: 92,
      phase2ShadowRy: 24,
      hp: 860,
      maxPoise: 78,
      poiseRegen: 34,
      phase2MaxPoise: 155,
      phase2PoiseRegen: 68,
      speed: 144,
      phase2Speed: 128,
      atkRange: 132,
      phase2AtkRange: 186,
      atkDamage: 14,
      phase2AtkDamage: 22,
      windupDur: 0.52,
      strikeDur: 0.24,
      recoverDur: 0.58,
      minimapColor: '#c084fc',
    },
  };

  // ===== LEVEL 1 WAVE ROSTER (3 ZONES + 2-PHASE BOSS) =====
  const ENEMY_SPAWNS = [
    // Zone 1 — Academy Courtyard / Promenade
    { id: 1, label: 'HALL MONITOR 01', kind: 'hall_monitor_drone', x: 680, y: 424, hp: 90 },
    { id: 2, label: 'HALL MONITOR 02', kind: 'hall_monitor_drone', x: 940, y: 374, hp: 95 },
    { id: 3, label: 'PROF. AUTOMATON', kind: 'automaton_professor', x: 1190, y: 458, hp: 105 },
    { id: 4, label: 'COACH MECH 01', kind: 'gym_coach_mech', x: 1460, y: 416, hp: 175, dropsHeal: true },
    { id: 5, label: 'HALL MONITOR 03', kind: 'hall_monitor_drone', x: 1640, y: 366, hp: 95 },

    // Zone 2 — Main Hallway & Classroom Wing
    { id: 6, label: 'LIBRARIAN 01', kind: 'librarian_construct', x: 2140, y: 382, hp: 115 },
    { id: 7, label: 'HALL MONITOR 04', kind: 'hall_monitor_drone', x: 2290, y: 462, hp: 95 },
    { id: 8, label: 'PROF. NEXUS', kind: 'automaton_professor', x: 2560, y: 410, hp: 110, dropsHeal: true },
    { id: 9, label: 'COACH MECH 02', kind: 'gym_coach_mech', x: 2920, y: 446, hp: 190 },
    { id: 10, label: 'LIBRARIAN 02', kind: 'librarian_construct', x: 3180, y: 374, hp: 120, dropsHeal: true },
    { id: 11, label: 'PROF. VEX', kind: 'automaton_professor', x: 3420, y: 466, hp: 115 },
    { id: 12, label: 'COACH MECH 03', kind: 'gym_coach_mech', x: 3610, y: 412, hp: 195, dropsHeal: true },

    // Zone 3 — The Principal's Sanctum (Boss Arena: Principal Lyra -> Mech Suit)
    { id: 99, label: 'PRINCIPAL LYRA', kind: 'boss', x: 4680, y: 426, hp: 860 },
  ];

  // ===== MODULAR ZONE HELPERS =====
  function getZoneInfo(x) {
    if (x < ZONE_HALLWAY_X) {
      return {
        index: 1,
        code: 'ZONE 01',
        name: 'ACADEMY COURTYARD',
        subtitle: 'NEXUS PROMENADE',
        accent: '#c084fc',
      };
    }
    if (x < BOSS_ARENA_X) {
      return {
        index: 2,
        code: 'ZONE 02',
        name: 'HALLWAY & CLASSROOMS',
        subtitle: 'ACADEMIC WING',
        accent: '#38bdf8',
      };
    }
    return {
      index: 3,
      code: 'ZONE 03',
      name: "THE PRINCIPAL'S SANCTUM",
      subtitle: 'BOSS ARENA',
      accent: '#facc15',
    };
  }

  // ===== PROPS & ZONE RENDERING =====
  function drawCosmicSky(ctx, W, skyH, cameraX, worldTime, planetScreenX, planetScreenY, planetR) {
    const sky = ctx.createLinearGradient(0, 0, 0, skyH);
    sky.addColorStop(0, '#070a18');
    sky.addColorStop(0.5, '#131838');
    sky.addColorStop(1, '#231e4d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, skyH);

    // Subtle cosmic violet nebula wash
    const neb = ctx.createRadialGradient(planetScreenX - 60, planetScreenY + 25, 24, planetScreenX - 30, planetScreenY + 20, 320);
    neb.addColorStop(0, 'rgba(139, 92, 246, 0.24)');
    neb.addColorStop(0.55, 'rgba(79, 70, 229, 0.11)');
    neb.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, W, skyH);

    // Crisp twinkling stars
    for (const s of stars) {
      const sx = ((s.x - cameraX * 0.1) % W + W) % W;
      const alpha = 0.4 + 0.52 * Math.sin(worldTime * 2.1 + s.phase);
      ctx.globalAlpha = Math.max(0.15, alpha);
      ctx.fillStyle = s.tint;
      ctx.fillRect(Math.floor(sx), s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    // Ringed purple planet
    ctx.save();
    // Back ring half
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(planetScreenX, planetScreenY + 2, planetR * 1.78, planetR * 0.34, -0.2, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Planet body
    const pGrad = ctx.createRadialGradient(
      planetScreenX - planetR * 0.32,
      planetScreenY - planetR * 0.28,
      planetR * 0.18,
      planetScreenX,
      planetScreenY,
      planetR * 1.05
    );
    pGrad.addColorStop(0, '#c4b5fd');
    pGrad.addColorStop(0.52, '#6d28d9');
    pGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(planetScreenX, planetScreenY, planetR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle atmospheric rim
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Front ring half
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(planetScreenX, planetScreenY + 2, planetR * 1.78, planetR * 0.34, -0.2, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawFloatingCampusTowers(ctx, W, cameraX, worldTime) {
    ctx.save();
    for (const t of floatingTowers) {
      const sx = t.x - cameraX * 0.28;
      if (sx + t.w < -60 || sx > W + 60) continue;
      const bob = Math.sin(worldTime * 1.15 + t.phase) * 3.5;
      const baseY = 232 - t.floatY + bob;
      const topY = baseY - t.h;

      // Floating anti-grav crystal underbelly
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(sx + 6, baseY);
      ctx.lineTo(sx + t.w - 6, baseY);
      ctx.lineTo(sx + t.w * 0.5, baseY + 24);
      ctx.closePath();
      ctx.fill();

      // Violet anti-grav crystal glow
      ctx.fillStyle = 'rgba(168, 85, 247, 0.45)';
      ctx.beginPath();
      ctx.ellipse(sx + t.w * 0.5, baseY + 18, t.w * 0.28, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main floating academy tower silhouette
      ctx.fillStyle = '#141b36';
      ctx.fillRect(sx, topY, t.w, t.h);
      ctx.fillStyle = '#2d2a5c';
      ctx.fillRect(sx, topY, t.w, 3);

      // Gothic-cosmic spire
      if (t.spire) {
        ctx.fillStyle = '#1d2448';
        ctx.beginPath();
        ctx.moveTo(sx + t.w * 0.24, topY);
        ctx.lineTo(sx + t.w * 0.5, topY - 30);
        ctx.lineTo(sx + t.w * 0.76, topY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(sx + t.w * 0.5 - 2, topY - 34, 4, 4);
      }

      // Warm glowing amber campus windows
      ctx.fillStyle = 'rgba(251, 191, 36, 0.44)';
      for (let wy = topY + 10; wy < baseY - 12; wy += 14) {
        for (let wx = sx + 8; wx < sx + t.w - 10; wx += 13) {
          ctx.fillRect(wx, wy, 5, 7);
        }
      }
    }
    ctx.restore();
  }

  function drawPortalArch(ctx, x, wallTop, laneMinY, worldTime) {
    const w = 108;
    const h = 114;
    const topY = laneMinY - h - 8;
    const cx = x + w * 0.5;
    const cy = topY + h * 0.54;

    ctx.save();
    // Shimmering dimensional portal vortex inside the arch
    const pulse = 0.78 + 0.22 * Math.sin(worldTime * 3.4 + x * 0.01);
    const pGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48);
    pGrad.addColorStop(0, `rgba(224, 242, 254, ${(0.85 * pulse).toFixed(2)})`);
    pGrad.addColorStop(0.42, `rgba(168, 85, 247, ${(0.72 * pulse).toFixed(2)})`);
    pGrad.addColorStop(0.82, 'rgba(67, 56, 202, 0.45)');
    pGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 38, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swirling inner rune ring
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 33, 0, worldTime * 1.4, worldTime * 1.4 + Math.PI * 1.8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ornate stone-and-gold portal arch frame
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, topY + 46, 42, Math.PI, 0);
    ctx.lineTo(cx + 42, laneMinY - 8);
    ctx.moveTo(cx - 42, topY + 46);
    ctx.lineTo(cx - 42, laneMinY - 8);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, topY + 46, 42, Math.PI, 0);
    ctx.stroke();

    // Keystone gem
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.moveTo(cx, topY - 4);
    ctx.lineTo(cx + 8, topY + 6);
    ctx.lineTo(cx, topY + 15);
    ctx.lineTo(cx - 8, topY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHoloBanner(ctx, x, y, title, sub, worldTime) {
    ctx.save();
    const flicker = 0.88 + 0.12 * Math.sin(worldTime * 4.2 + x * 0.02);
    // Pole bracket
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 2, y - 8, 92, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 4, y - 9, 6, 7);
    ctx.fillRect(x + 86, y - 9, 6, 7);

    // Holographic pennant body
    const bGrad = ctx.createLinearGradient(x, y, x, y + 66);
    bGrad.addColorStop(0, `rgba(91, 33, 182, ${(0.82 * flicker).toFixed(2)})`);
    bGrad.addColorStop(1, `rgba(30, 27, 75, ${(0.68 * flicker).toFixed(2)})`);
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 3);
    ctx.lineTo(x + 84, y - 3);
    ctx.lineTo(x + 84, y + 52);
    ctx.lineTo(x + 44, y + 68);
    ctx.lineTo(x + 4, y + 52);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Gold Nexus Academy star crest
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', x + 44, y + 18);
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(title, x + 44, y + 34);
    ctx.font = 'bold 7.5px system-ui, sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(sub, x + 44, y + 46);
    ctx.restore();
  }

  function drawLockerBank(ctx, x, laneMinY, worldTime) {
    ctx.save();
    const topY = laneMinY - 118;
    const bankW = 148;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, topY, bankW, 110);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, topY, bankW, 110);

    // 4 dimensional lockers with glowing lock seals
    for (let i = 0; i < 4; i++) {
      const lx = x + 6 + i * 35;
      ctx.fillStyle = '#27364f';
      ctx.fillRect(lx, topY + 6, 30, 98);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(lx, topY + 6, 30, 98);
      // Louver vents
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lx + 5, topY + 14, 20, 3);
      ctx.fillRect(lx + 5, topY + 20, 20, 3);
      // Glowing dimensional security seal
      const pulse = 0.55 + 0.45 * Math.sin(worldTime * 3 + i * 1.4 + x * 0.01);
      ctx.fillStyle = i === 2 ? `rgba(250, 204, 21, ${pulse.toFixed(2)})` : `rgba(168, 85, 247, ${pulse.toFixed(2)})`;
      ctx.fillRect(lx + 21, topY + 50, 5, 12);
    }
    ctx.restore();
  }

  function drawArcaneChalkboard(ctx, x, laneMinY, worldTime) {
    ctx.save();
    const topY = laneMinY - 134;
    const w = 184;
    const h = 88;
    // Gold/bronze academy frame
    ctx.fillStyle = '#111827';
    ctx.fillRect(x, topY, w, h);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, topY, w, h);
    ctx.fillStyle = '#0b1325';
    ctx.fillRect(x + 4, topY + 4, w - 8, h - 8);

    // Glowing arcane equations & PF2e sigil diagram
    const glow = 0.72 + 0.28 * Math.sin(worldTime * 2.5 + x * 0.01);
    ctx.strokeStyle = `rgba(56, 189, 248, ${glow.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x + 44, topY + 44, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 44, topY + 22);
    ctx.lineTo(x + 63, topY + 56);
    ctx.lineTo(x + 25, topY + 56);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = `rgba(125, 211, 252, ${glow.toFixed(2)})`;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ΔΨ = 3◆ NEXUS', x + 78, topY + 28);
    ctx.fillStyle = `rgba(253, 224, 71, ${(glow * 0.9).toFixed(2)})`;
    ctx.fillText('Σ RIFT → 2.5D', x + 78, topY + 46);
    ctx.fillStyle = `rgba(192, 132, 252, ${glow.toFixed(2)})`;
    ctx.fillText('ARCANE DC 24', x + 78, topY + 64);
    ctx.restore();
  }

  function drawHoloTarget(ctx, x, laneMinY, worldTime) {
    ctx.save();
    const bob = Math.sin(worldTime * 3.1 + x * 0.02) * 7;
    const cy = laneMinY - 74 + bob;
    // Emitter pad on wall
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 14, laneMinY - 14, 28, 8);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.moveTo(x - 10, laneMinY - 14);
    ctx.lineTo(x - 24, cy + 20);
    ctx.lineTo(x + 24, cy + 20);
    ctx.lineTo(x + 10, laneMinY - 14);
    ctx.closePath();
    ctx.fill();

    // Floating holographic bullseye
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, cy, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.beginPath();
    ctx.arc(x, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(x, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStageBackground(ctx, params) {
    const { VIEW_W: W, VIEW_H: H, LANE_MIN_Y, LANE_MAX_Y, cameraX, worldTime, bossEnraged } = params;

    // 1. Background sky (visible in Zone 1 Courtyard and through Zone 3's giant Sanctum Cosmic Window)
    const planetX = 810 - cameraX * 0.11;
    drawCosmicSky(ctx, W, LANE_MIN_Y, cameraX, worldTime, planetX, 86, 40);

    // Floating Campus Towers visible in Zone 1 Courtyard
    if (cameraX < ZONE_HALLWAY_X + 240) {
      drawFloatingCampusTowers(ctx, W, cameraX, worldTime);
    }

    ctx.save();
    ctx.translate(-cameraX, 0);

    // =========================================================
    // ZONE 1: ACADEMY COURTYARD / PROMENADE (x: 0 .. 1820)
    // =========================================================
    if (cameraX < ZONE_HALLWAY_X + 120) {
      const z1End = ZONE_HALLWAY_X;
      // Low stone-and-steel courtyard wall
      const wGrad = ctx.createLinearGradient(0, 222, 0, LANE_MIN_Y);
      wGrad.addColorStop(0, '#222b4d');
      wGrad.addColorStop(1, '#141a33');
      ctx.fillStyle = wGrad;
      ctx.fillRect(0, 224, z1End, LANE_MIN_Y - 224);

      // Glowing cyan-violet rail rim
      ctx.fillStyle = '#384b7a';
      ctx.fillRect(0, 218, z1End, 7);
      ctx.fillStyle = '#8b5cf6';
      ctx.fillRect(0, 225, z1End, 2.5);

      // Pillars, glowing yellow orb streetlamps, portal arches & holo banners
      for (let sx = 120; sx < z1End - 80; sx += 340) {
        // Stone-steel column
        ctx.fillStyle = '#283359';
        ctx.fillRect(sx - 18, 212, 36, LANE_MIN_Y - 212);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(sx - 18, 212, 36, 3);

        // Glowing yellow orb streetlamp
        ctx.fillStyle = '#475a8a';
        ctx.fillRect(sx - 3.5, 152, 7, 62);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(sx, 148, 8.5, 0, Math.PI * 2);
        ctx.fill();
        const lg = ctx.createRadialGradient(sx, 148, 3, sx, 148, 82);
        lg.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
        lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(sx, 148, 82, 0, Math.PI * 2);
        ctx.fill();

        // Holographic academy banner
        drawHoloBanner(ctx, sx + 40, 232, 'NEXUS', 'ACADEMY', worldTime);
      }

      // Shimmering Interdimensional Portal Arches in Courtyard
      drawPortalArch(ctx, 560, 220, LANE_MIN_Y, worldTime);
      drawPortalArch(ctx, 1240, 220, LANE_MIN_Y, worldTime);

      // Grand Academy Wing Entrance Archway at x = ZONE_HALLWAY_X
      ctx.fillStyle = '#1b2240';
      ctx.fillRect(z1End - 44, 0, 88, LANE_MIN_Y);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(z1End - 38, 32, 76, LANE_MIN_Y - 32);
      ctx.fillStyle = '#0e1428';
      ctx.fillRect(z1End - 94, 156, 188, 38);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.strokeRect(z1End - 94, 156, 188, 38);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ACADEMIC WING', z1End, 173);
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.fillText('HALLWAY & CLASSROOMS', z1End, 187);
    }

    // =========================================================
    // ZONE 2: MAIN HALLWAY & CLASSROOM WING (x: 1820 .. 3840)
    // =========================================================
    if (cameraX + W > ZONE_HALLWAY_X - 40 && cameraX < BOSS_ARENA_X + 80) {
      const z2Start = ZONE_HALLWAY_X;
      const z2W = BOSS_ARENA_X - z2Start;

      // Sleek metallic-and-stone interior academy wall (full height!)
      const hallGrad = ctx.createLinearGradient(0, 0, 0, LANE_MIN_Y);
      hallGrad.addColorStop(0, '#0c1124');
      hallGrad.addColorStop(0.28, '#17213e');
      hallGrad.addColorStop(1, '#131b33');
      ctx.fillStyle = hallGrad;
      ctx.fillRect(z2Start, 0, z2W, LANE_MIN_Y);

      // Ceiling beam + glowing cyan/violet recessed hallway light strips
      ctx.fillStyle = '#0a0f20';
      ctx.fillRect(z2Start, 0, z2W, 56);
      ctx.fillStyle = '#334155';
      ctx.fillRect(z2Start, 54, z2W, 6);
      for (let lx = z2Start + 100; lx < BOSS_ARENA_X - 100; lx += 280) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(lx, 58, 120, 4);
        const cone = ctx.createLinearGradient(0, 62, 0, 220);
        cone.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
        cone.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx, 62);
        ctx.lineTo(lx + 120, 62);
        ctx.lineTo(lx + 158, 220);
        ctx.lineTo(lx - 38, 220);
        ctx.closePath();
        ctx.fill();
      }

      // Repeating architectural ribs + dimensional lockers + arcane chalkboards + holo-targets
      for (let rx = z2Start + 40; rx < BOSS_ARENA_X - 60; rx += 480) {
        // Metallic-stone structural rib
        ctx.fillStyle = '#243252';
        ctx.fillRect(rx, 58, 26, LANE_MIN_Y - 58);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.fillRect(rx + 11, 64, 4, LANE_MIN_Y - 70);

        // Dimensional Locker Bank
        if (rx + 190 < BOSS_ARENA_X - 80) {
          drawLockerBank(ctx, rx + 42, LANE_MIN_Y, worldTime);
        }
        // Arcane Glowing Chalkboard
        if (rx + 390 < BOSS_ARENA_X - 80) {
          drawArcaneChalkboard(ctx, rx + 214, LANE_MIN_Y, worldTime);
        }
        // Floating Training Holo-Target
        if (rx + 450 < BOSS_ARENA_X - 70) {
          drawHoloTarget(ctx, rx + 434, LANE_MIN_Y, worldTime);
        }
      }

      // Upper hallway zone signage
      for (let sx = z2Start + 280; sx < BOSS_ARENA_X - 240; sx += 640) {
        ctx.fillStyle = '#0b1224';
        ctx.fillRect(sx - 108, 86, 216, 36);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(sx - 108, 86, 216, 36);
        ctx.fillStyle = '#fde047';
        ctx.font = '900 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('NEXUS HALLWAY · CLASSROOM WING', sx, 102);
        ctx.fillStyle = '#7dd3fc';
        ctx.font = 'bold 8.5px system-ui, sans-serif';
        ctx.fillText('FACULTY AUTOMATONS ON PATROL', sx, 115);
      }

      // Sanctum Threshold Gate at BOSS_ARENA_X
      ctx.fillStyle = '#23163b';
      ctx.fillRect(BOSS_ARENA_X - 38, 0, 76, LANE_MIN_Y);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(BOSS_ARENA_X - 32, 24, 64, LANE_MIN_Y - 24);
      ctx.fillStyle = '#190d2d';
      ctx.fillRect(BOSS_ARENA_X - 102, 132, 204, 42);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.strokeRect(BOSS_ARENA_X - 102, 132, 204, 42);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("THE PRINCIPAL'S SANCTUM", BOSS_ARENA_X, 150);
      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.fillText('WARNING · BOSS ARENA AHEAD', BOSS_ARENA_X, 165);
    }

    // =========================================================
    // ZONE 3: THE PRINCIPAL'S SANCTUM — BOSS ARENA (x: 3840 .. 5200)
    // =========================================================
    if (cameraX + W > BOSS_ARENA_X - 60) {
      const z3Start = BOSS_ARENA_X;
      const z3W = STAGE_WIDTH - z3Start;
      const arenaMid = z3Start + z3W * 0.5;

      // Dark majestic Sanctum wall surrounding a GIANT symmetrical cosmic window
      ctx.fillStyle = '#141129';
      ctx.fillRect(z3Start, 0, z3W, LANE_MIN_Y);

      // Giant Panoramic Cosmic Nebula Window (centered in Sanctum)
      const winX = arenaMid - 390;
      const winW = 780;
      const winY = 26;
      const winH = LANE_MIN_Y - 62;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, [48, 48, 6, 6]);
      ctx.clip();

      // Deep cosmic nebula vista inside window
      const nebGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
      nebGrad.addColorStop(0, '#07061a');
      nebGrad.addColorStop(0.45, bossEnraged ? '#3b0d2e' : '#261452');
      nebGrad.addColorStop(1, bossEnraged ? '#1f0b21' : '#13163b');
      ctx.fillStyle = nebGrad;
      ctx.fillRect(winX, winY, winW, winH);

      // Swirling nebula ribbons
      const sw1 = ctx.createRadialGradient(arenaMid - 120, winY + 115, 20, arenaMid - 100, winY + 115, 260);
      sw1.addColorStop(0, bossEnraged ? 'rgba(244, 63, 94, 0.42)' : 'rgba(168, 85, 247, 0.42)');
      sw1.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sw1;
      ctx.fillRect(winX, winY, winW, winH);

      const sw2 = ctx.createRadialGradient(arenaMid + 170, winY + 85, 16, arenaMid + 170, winY + 85, 210);
      sw2.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      sw2.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sw2;
      ctx.fillRect(winX, winY, winW, winH);

      // Stars inside Sanctum window
      for (let i = 0; i < 65; i++) {
        const sx = winX + ((i * 137 + 29) % winW);
        const sy = winY + ((i * 53 + 17) % (winH - 20));
        const a = 0.45 + 0.5 * Math.sin(worldTime * 2.5 + i);
        ctx.fillStyle = `rgba(241, 245, 249, ${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.5, i % 3 === 0 ? 2 : 1.5);
      }

      // Grand ringed planet visible right behind Principal Lyra's command desk
      const pX = arenaMid;
      const pY = winY + 102;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(pX, pY + 2, 108, 20, -0.14, Math.PI, Math.PI * 2);
      ctx.stroke();

      const pg = ctx.createRadialGradient(pX - 18, pY - 16, 10, pX, pY, 58);
      pg.addColorStop(0, '#ddd6fe');
      pg.addColorStop(0.55, bossEnraged ? '#be123c' : '#7c3aed');
      pg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pX, pY, 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(pX, pY + 2, 108, 20, -0.14, 0, Math.PI);
      ctx.stroke();

      // Gothic window mullions
      ctx.strokeStyle = 'rgba(30, 27, 75, 0.72)';
      ctx.lineWidth = 6;
      for (const mx of [winX + 195, winX + 390, winX + 585]) {
        ctx.beginPath();
        ctx.moveTo(mx, winY);
        ctx.lineTo(mx, winY + winH);
        ctx.stroke();
      }
      ctx.restore();

      // Ornate gold window frame
      ctx.strokeStyle = bossEnraged ? '#f43f5e' : '#eab308';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, [48, 48, 6, 6]);
      ctx.stroke();

      // Symmetrical Sanctuary Pillars & Banners
      for (const px of [z3Start + 120, arenaMid - 420, arenaMid + 420, STAGE_WIDTH - 120]) {
        ctx.fillStyle = '#241b42';
        ctx.fillRect(px - 22, 0, 44, LANE_MIN_Y);
        ctx.fillStyle = bossEnraged ? '#f43f5e' : '#facc15';
        ctx.fillRect(px - 22, 0, 4, LANE_MIN_Y);
        ctx.fillRect(px + 18, 0, 4, LANE_MIN_Y);
      }
      drawHoloBanner(ctx, z3Start + 158, 178, 'LYRA', 'SANCTUM', worldTime);
      drawHoloBanner(ctx, STAGE_WIDTH - 246, 178, 'LYRA', 'SANCTUM', worldTime);

      // Raised Principal's Command Desk (centered below the cosmic window!)
      const deskW = 240;
      const deskX = arenaMid - deskW * 0.5;
      const deskY = LANE_MIN_Y - 76;
      // Dais steps
      ctx.fillStyle = '#251e42';
      ctx.fillRect(deskX - 38, LANE_MIN_Y - 26, deskW + 76, 26);
      ctx.fillStyle = '#33285c';
      ctx.fillRect(deskX - 22, LANE_MIN_Y - 38, deskW + 44, 14);
      // Desk body
      ctx.fillStyle = '#1a1433';
      ctx.fillRect(deskX, deskY, deskW, 44);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(deskX, deskY, deskW, 44);
      // Floating purple-gold holo monitors over desk
      ctx.fillStyle = bossEnraged ? 'rgba(244, 63, 94, 0.35)' : 'rgba(168, 85, 247, 0.34)';
      ctx.fillRect(arenaMid - 74, deskY - 26, 56, 22);
      ctx.fillRect(arenaMid + 18, deskY - 26, 56, 22);
      ctx.strokeStyle = bossEnraged ? '#fb7185' : '#c084fc';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(arenaMid - 74, deskY - 26, 56, 22);
      ctx.strokeRect(arenaMid + 18, deskY - 26, 56, 22);
      // Central Nexus Academy crest on desk front
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★  NEXUS COMMAND  ★', arenaMid, deskY + 27);
    }

    // =========================================================
    // CONTINUOUS 2.5D DARK SLATE-BLUE TACTICAL GRID FLOOR
    // =========================================================
    // Curb trim along top of playable promenade lane
    ctx.fillStyle = '#334268';
    ctx.fillRect(0, LANE_MIN_Y - 10, STAGE_WIDTH, 11);
    for (let cx = 20; cx < STAGE_WIDTH; cx += 88) {
      ctx.fillStyle =
        cx >= BOSS_ARENA_X ? (bossEnraged ? '#f43f5e' : '#c084fc') :
        cx >= ZONE_HALLWAY_X ? '#38bdf8' :
        '#facc15';
      ctx.fillRect(cx, LANE_MIN_Y - 7, 42, 3.5);
    }

    // Dark slate-blue tiled floor gradient
    const floorGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, H);
    floorGrad.addColorStop(0, '#222e4a');
    floorGrad.addColorStop(0.55, '#19233a');
    floorGrad.addColorStop(1, '#111829');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, H - LANE_MIN_Y);

    // Subtle zone floor tints
    ctx.fillStyle = 'rgba(56, 189, 248, 0.045)';
    ctx.fillRect(ZONE_HALLWAY_X, LANE_MIN_Y, BOSS_ARENA_X - ZONE_HALLWAY_X, H - LANE_MIN_Y);
    ctx.fillStyle = bossEnraged ? 'rgba(244, 63, 94, 0.09)' : 'rgba(139, 92, 246, 0.08)';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y, STAGE_WIDTH - BOSS_ARENA_X, H - LANE_MIN_Y);

    // Subtle Pathfinder-style 2.5D tactical tile grid lines
    ctx.strokeStyle = 'rgba(125, 168, 232, 0.13)';
    ctx.lineWidth = 1.4;
    for (let ly = LANE_MIN_Y + 38; ly < H; ly += 40) {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(STAGE_WIDTH, ly);
      ctx.stroke();
    }
    for (let gx = 0; gx <= STAGE_WIDTH; gx += 108) {
      ctx.beginPath();
      ctx.moveTo(gx, LANE_MIN_Y);
      ctx.lineTo(gx - 38, H);
      ctx.stroke();
    }

    // Glowing gold/purple lane center dashes
    for (let dx = 40; dx < STAGE_WIDTH; dx += 108) {
      ctx.fillStyle =
        dx >= BOSS_ARENA_X ? (bossEnraged ? 'rgba(244, 63, 94, 0.28)' : 'rgba(192, 132, 252, 0.26)') :
        dx >= ZONE_HALLWAY_X ? 'rgba(56, 189, 248, 0.20)' :
        'rgba(250, 204, 21, 0.22)';
      ctx.fillRect(dx, 424, 52, 3.5);
    }

    // Reinforced Sanctum central Nexus Academy floor emblem (Zone 3)
    if (cameraX + W > BOSS_ARENA_X) {
      const arenaMid = BOSS_ARENA_X + (STAGE_WIDTH - BOSS_ARENA_X) * 0.5;
      ctx.save();
      ctx.strokeStyle = bossEnraged ? 'rgba(244, 63, 94, 0.34)' : 'rgba(192, 132, 252, 0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(arenaMid, 428, 175, 58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(arenaMid, 428, 132, 42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Zone boundary floor stripes
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.fillRect(ZONE_HALLWAY_X, LANE_MIN_Y, 4, LANE_MAX_Y - LANE_MIN_Y + 22);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y, 4.5, LANE_MAX_Y - LANE_MIN_Y + 22);

    ctx.restore();
  }

  const BOSS_CUTSCENE = [
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'NEXUS ACADEMY · SANCTUM',
      portrait: 'principal_lyra_p1',
      frame: 'idle_0',
      pose: 'idle_0',
      text: "Hold it right there, 'Fated Five.' Welcome to MY Nexus Academy. Did you really think you could smash through my faculty and waltz into my Sanctum?",
    },
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'VENGEANCE FOR TOMMEN',
      portrait: 'principal_lyra_p1',
      frame: 'sigil_windup',
      pose: 'sigil_windup',
      shake: true,
      text: "You don't even remember, do you? A long time ago, you stepped on my beloved TOMMEN with a giant suit of mech armor—crushed him beneath your steel boots like he was nothing!",
    },
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'EVIL BODY-SWAPPED PRINCIPAL',
      portrait: 'principal_lyra_p1',
      frame: 'idle_1',
      pose: 'idle_1',
      text: "I stole this body, replaced every last teacher with obedient machines, and turned this entire academy into a trap for ONE purpose: revenge for my beloved Tommen!",
    },
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'FINAL EXPULSION',
      portrait: 'principal_lyra_p1',
      frame: 'rift_slash',
      pose: 'rift_slash',
      shake: true,
      text: "My Corrupted Faculty will tear you apart—and when you push me far enough, I'll step on YOU in a giant mech suit of my own. Faculty—EXPEL THEM PERMANENTLY!",
    },
  ];

  const BOSS_PHASE2_CUTSCENE = [
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'PHASE 2 · LOSING HER COOL',
      portrait: 'principal_lyra_p1',
      frame: 'frustrated',
      pose: 'frustrated',
      shake: true,
      text: "Grrr... ENOUGH!! How DARE you push me this far?! First you crush my beloved Tommen—and now you think you can humiliate me TWICE?!",
    },
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'NEXUS TITAN ARMOR · SUMMON',
      portrait: 'principal_lyra_p1',
      frame: 'sigil_windup',
      pose: 'sigil_windup',
      shake: true,
      text: "Fine! You want a real fight? NEXUS TITAN ARMOR—DEPLOY!! Let's see how YOU like being stepped on by a giant mech—FOR TOMMEN!!",
    },
  ];

  const BOSS_DEFEAT_CUTSCENE = [
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'MECH ARMOR DESTROYED',
      portrait: 'principal_lyra_p1',
      frame: 'dizzy',
      pose: 'dizzy',
      forceSprite: 'principal_lyra_p1',
      text: "Ugggh... my giant mech... the cockpit... everything's spinning...",
    },
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'OVERLOADED',
      portrait: 'principal_lyra_p1',
      frame: 'collapse',
      pose: 'collapse',
      forceSprite: 'principal_lyra_p1',
      text: "T-Tommen... I tried... why are there... five of them...?",
    },
    {
      speaker: 'PRINCIPAL LYRA',
      title: 'KNOCKED OUT COLD',
      portrait: 'principal_lyra_p1',
      frame: 'passed_out',
      pose: 'passed_out',
      forceSprite: 'principal_lyra_p1',
      thud: true,
      cheerHeroes: true,
      text: "*THUD!* ...zzz... (Principal Lyra passes out cold!)",
    },
  ];

  window.FATED_LEVELS.level1 = {
    id: 'level1',
    code: 'LEVEL 1',
    name: 'THE NEXUS ACADEMY',
    subtitle: 'Interdimensional School for Heroes',
    stageWidth: STAGE_WIDTH,
    zoneHallwayX: ZONE_HALLWAY_X,
    bossArenaX: BOSS_ARENA_X,
    bossNameP1: 'PRINCIPAL LYRA',
    bossNameP2: "PRINCIPAL LYRA · TITAN MECH",
    bossCutscene: BOSS_CUTSCENE,
    bossPhase2Cutscene: BOSS_PHASE2_CUTSCENE,
    bossDefeatCutscene: BOSS_DEFEAT_CUTSCENE,
    enemyArchetypes: ENEMY_ARCHETYPES,
    enemySpawns: ENEMY_SPAWNS,
    getZoneInfo,
    drawStageBackground,
  };
})();
