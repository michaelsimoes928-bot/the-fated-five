// ===== LEVEL 1: THE NEXUS ACADEMY (MODULAR STAGE DEFINITION) =====
// Structured cleanly under window.FATED_LEVELS so future levels (Level 2+)
// can drop into public/js/levels/ with their own zones, props, waves, and boss scripts.
(function () {
  window.FATED_LEVELS = window.FATED_LEVELS || {};

  const STAGE_WIDTH = 5400;
  const ZONE_HALLWAY_X = 1860;
  const BOSS_ARENA_X = 3920;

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
    { id: 1, label: 'HALL MONITOR 01', kind: 'hall_monitor_drone', x: 700, y: 496, hp: 90 },
    { id: 2, label: 'HALL MONITOR 02', kind: 'hall_monitor_drone', x: 960, y: 404, hp: 95 },
    { id: 3, label: 'PROF. AUTOMATON', kind: 'automaton_professor', x: 1210, y: 584, hp: 105 },
    { id: 4, label: 'COACH MECH 01', kind: 'gym_coach_mech', x: 1480, y: 486, hp: 175, dropsHeal: true },
    { id: 5, label: 'HALL MONITOR 03', kind: 'hall_monitor_drone', x: 1680, y: 402, hp: 95 },

    // Zone 2 — Main Hallway & Classroom Wing
    { id: 6, label: 'LIBRARIAN 01', kind: 'librarian_construct', x: 2180, y: 416, hp: 115 },
    { id: 7, label: 'HALL MONITOR 04', kind: 'hall_monitor_drone', x: 2340, y: 590, hp: 95 },
    { id: 8, label: 'PROF. NEXUS', kind: 'automaton_professor', x: 2620, y: 492, hp: 110, dropsHeal: true },
    { id: 9, label: 'COACH MECH 02', kind: 'gym_coach_mech', x: 2980, y: 562, hp: 190 },
    { id: 10, label: 'LIBRARIAN 02', kind: 'librarian_construct', x: 3240, y: 408, hp: 120, dropsHeal: true },
    { id: 11, label: 'PROF. VEX', kind: 'automaton_professor', x: 3490, y: 604, hp: 115 },
    { id: 12, label: 'COACH MECH 03', kind: 'gym_coach_mech', x: 3690, y: 488, hp: 195, dropsHeal: true },

    // Zone 3 — The Principal's Sanctum (Boss Arena: Principal Lyra -> Mech Suit)
    { id: 99, label: 'PRINCIPAL LYRA', kind: 'boss', x: 4780, y: 500, hp: 860 },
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

  function drawTiledImage(ctx, img, xStart, xEnd, y, h, tileW, mirrorOdd) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const firstIdx = Math.floor(xStart / tileW);
    const lastIdx = Math.ceil(xEnd / tileW);
    for (let i = firstIdx; i <= lastIdx; i++) {
      const dx = i * tileW;
      if (mirrorOdd && (Math.abs(i) % 2 === 1)) {
        ctx.save();
        ctx.translate(dx + tileW, y);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, tileW + 1, h);
        ctx.restore();
      } else {
        ctx.drawImage(img, dx, y, tileW + 1, h);
      }
    }
    return true;
  }

  function drawStageBackground(ctx, params) {
    const { VIEW_W: W, VIEW_H: H, LANE_MIN_Y, LANE_MAX_Y, cameraX, worldTime, bossEnraged, sprites } = params;
    const env = sprites?.env_level1 || {};
    const laneMidY = Math.round((LANE_MIN_Y + LANE_MAX_Y) * 0.5);
    const arenaMid = BOSS_ARENA_X + (STAGE_WIDTH - BOSS_ARENA_X) * 0.5;

    // 1. Base fallback cosmic sky
    const planetX = 880 - cameraX * 0.1;
    drawCosmicSky(ctx, W, LANE_MIN_Y + 6, cameraX, worldTime, planetX, 92, 42);

    // =========================================================
    // ZONE 1: ACADEMY COURTYARD / PROMENADE (Pixel-Art Panorama)
    // =========================================================
    if (cameraX < ZONE_HALLWAY_X + 120) {
      const z1ScreenEnd = Math.min(W, ZONE_HALLWAY_X - cameraX);
      if (z1ScreenEnd > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, z1ScreenEnd, LANE_MIN_Y + 4);
        ctx.clip();
        if (env.courtyard_bg && env.courtyard_bg.complete && env.courtyard_bg.naturalWidth) {
          const tileW = 1260;
          const parallaxX = cameraX * 0.26;
          const firstIdx = Math.floor(parallaxX / tileW) - 1;
          const lastIdx = Math.ceil((parallaxX + z1ScreenEnd) / tileW) + 1;
          for (let i = firstIdx; i <= lastIdx; i++) {
            const dx = Math.round(i * tileW - parallaxX);
            if (Math.abs(i) % 2 === 1) {
              ctx.save();
              ctx.translate(dx + tileW, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(env.courtyard_bg, 0, 0, tileW + 2, LANE_MIN_Y + 4);
              ctx.restore();
            } else {
              ctx.drawImage(env.courtyard_bg, dx, 0, tileW + 2, LANE_MIN_Y + 4);
            }
          }
          // Subtle atmospheric depth veil so character silhouettes pop crisply
          const veil = ctx.createLinearGradient(0, 0, 0, LANE_MIN_Y);
          veil.addColorStop(0, 'rgba(8, 11, 26, 0.16)');
          veil.addColorStop(0.75, 'rgba(12, 16, 36, 0.08)');
          veil.addColorStop(1, 'rgba(10, 14, 30, 0.34)');
          ctx.fillStyle = veil;
          ctx.fillRect(0, 0, z1ScreenEnd, LANE_MIN_Y + 4);
        } else {
          drawFloatingCampusTowers(ctx, W, cameraX, worldTime);
        }
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(-cameraX, 0);

    // =========================================================
    // ZONE 2: MAIN HALLWAY & CLASSROOM WING (Pixel-Art Interior)
    // =========================================================
    if (cameraX + W > ZONE_HALLWAY_X - 40 && cameraX < BOSS_ARENA_X + 80) {
      const z2Start = ZONE_HALLWAY_X;
      const z2W = BOSS_ARENA_X - z2Start;
      ctx.save();
      ctx.beginPath();
      ctx.rect(z2Start, 0, z2W, LANE_MIN_Y + 4);
      ctx.clip();

      if (env.hallway_bg && env.hallway_bg.complete && env.hallway_bg.naturalWidth) {
        const tileW = 780;
        const startX = Math.max(z2Start - tileW, Math.floor(cameraX / tileW) * tileW);
        const endX = Math.min(BOSS_ARENA_X + tileW, cameraX + W + tileW);
        drawTiledImage(ctx, env.hallway_bg, startX, endX, 0, LANE_MIN_Y + 4, tileW, false);
        // Subtle blue-violet hallway depth wash
        ctx.fillStyle = 'rgba(10, 15, 34, 0.18)';
        ctx.fillRect(z2Start, 0, z2W, LANE_MIN_Y + 4);
      } else {
        const hallGrad = ctx.createLinearGradient(0, 0, 0, LANE_MIN_Y);
        hallGrad.addColorStop(0, '#0c1124');
        hallGrad.addColorStop(1, '#131b33');
        ctx.fillStyle = hallGrad;
        ctx.fillRect(z2Start, 0, z2W, LANE_MIN_Y);
      }
      ctx.restore();

      // Grand Wing Entrance Archway at ZONE_HALLWAY_X
      ctx.fillStyle = '#18203c';
      ctx.fillRect(z2Start - 36, 0, 72, LANE_MIN_Y + 2);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(z2Start - 30, 18, 60, LANE_MIN_Y - 18);
      ctx.fillStyle = '#0e1428';
      ctx.fillRect(z2Start - 92, 118, 184, 38);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.strokeRect(z2Start - 92, 118, 184, 38);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ACADEMIC WING', z2Start, 135);
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.fillText('HALLWAY & CLASSROOMS', z2Start, 149);

      // Sanctum Threshold Gate at BOSS_ARENA_X
      ctx.fillStyle = '#23163b';
      ctx.fillRect(BOSS_ARENA_X - 38, 0, 76, LANE_MIN_Y + 2);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(BOSS_ARENA_X - 32, 18, 64, LANE_MIN_Y - 18);
      ctx.fillStyle = '#190d2d';
      ctx.fillRect(BOSS_ARENA_X - 102, 116, 204, 42);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.strokeRect(BOSS_ARENA_X - 102, 116, 204, 42);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("THE PRINCIPAL'S SANCTUM", BOSS_ARENA_X, 134);
      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.fillText('WARNING · BOSS ARENA AHEAD', BOSS_ARENA_X, 149);
    }

    // =========================================================
    // ZONE 3: THE PRINCIPAL'S SANCTUM — BOSS ARENA
    // =========================================================
    if (cameraX + W > BOSS_ARENA_X - 60) {
      const z3Start = BOSS_ARENA_X;
      const z3W = STAGE_WIDTH - z3Start;
      ctx.save();
      ctx.beginPath();
      ctx.rect(z3Start, 0, z3W, LANE_MIN_Y + 4);
      ctx.clip();

      // Sanctum pixel-art architectural wing walls
      if (env.hallway_bg && env.hallway_bg.complete && env.hallway_bg.naturalWidth) {
        drawTiledImage(ctx, env.hallway_bg, z3Start - 60, STAGE_WIDTH + 60, 0, LANE_MIN_Y + 4, 780, false);
        ctx.fillStyle = bossEnraged ? 'rgba(65, 12, 36, 0.52)' : 'rgba(22, 14, 48, 0.48)';
        ctx.fillRect(z3Start, 0, z3W, LANE_MIN_Y + 4);
      } else {
        ctx.fillStyle = '#141129';
        ctx.fillRect(z3Start, 0, z3W, LANE_MIN_Y + 4);
      }

      // Giant Symmetrical Panoramic Cosmic Observatory Window showcasing the ringed planet & floating spires!
      const winW = 860;
      const winH = LANE_MIN_Y - 44;
      const winX = arenaMid - winW * 0.5;
      const winY = 20;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, [64, 64, 8, 8]);
      ctx.clip();

      if (env.courtyard_bg && env.courtyard_bg.complete && env.courtyard_bg.naturalWidth) {
        // Center the ringed planet right in the observatory window!
        ctx.drawImage(env.courtyard_bg, winX - 70, winY - 12, winW + 140, winH + 74);
        if (bossEnraged) {
          ctx.fillStyle = 'rgba(225, 29, 72, 0.28)';
          ctx.fillRect(winX, winY, winW, winH);
        }
      } else {
        ctx.fillStyle = bossEnraged ? '#3b0d2e' : '#261452';
        ctx.fillRect(winX, winY, winW, winH);
      }

      // Gothic steel-gold window mullions
      ctx.strokeStyle = 'rgba(18, 20, 46, 0.85)';
      ctx.lineWidth = 8;
      for (const mx of [winX + 215, winX + 430, winX + 645]) {
        ctx.beginPath();
        ctx.moveTo(mx, winY);
        ctx.lineTo(mx, winY + winH);
        ctx.stroke();
      }
      ctx.strokeStyle = bossEnraged ? 'rgba(244, 63, 94, 0.45)' : 'rgba(250, 204, 21, 0.35)';
      ctx.lineWidth = 2;
      for (const mx of [winX + 215, winX + 430, winX + 645]) {
        ctx.beginPath();
        ctx.moveTo(mx, winY);
        ctx.lineTo(mx, winY + winH);
        ctx.stroke();
      }
      ctx.restore();

      // Ornate gold/crimson observatory frame
      ctx.strokeStyle = bossEnraged ? '#f43f5e' : '#eab308';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, [64, 64, 8, 8]);
      ctx.stroke();

      // Symmetrical Sanctum columns framing the window
      for (const px of [z3Start + 120, arenaMid - 462, arenaMid + 462, STAGE_WIDTH - 120]) {
        ctx.fillStyle = '#1e1938';
        ctx.fillRect(px - 22, 0, 44, LANE_MIN_Y + 2);
        ctx.fillStyle = bossEnraged ? '#f43f5e' : '#eab308';
        ctx.fillRect(px - 22, 0, 4, LANE_MIN_Y + 2);
        ctx.fillRect(px + 18, 0, 4, LANE_MIN_Y + 2);
      }
      ctx.restore();
    }

    // =========================================================
    // PIXEL-ART 2.5D DEEP TACTICAL FLOOR (y: LANE_MIN_Y .. VIEW_H)
    // =========================================================
    const floorH = H - LANE_MIN_Y;
    if (env.floor_tile && env.floor_tile.complete && env.floor_tile.naturalWidth) {
      const tileW = 680;
      const startX = Math.max(0, Math.floor(cameraX / tileW) * tileW - tileW);
      const endX = Math.min(STAGE_WIDTH, cameraX + W + tileW);
      drawTiledImage(ctx, env.floor_tile, startX, endX, LANE_MIN_Y, floorH, tileW, false);

      // Subtle atmospheric zone floor tints so each zone feels distinct while keeping crisp stone texture
      ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
      ctx.fillRect(ZONE_HALLWAY_X, LANE_MIN_Y, BOSS_ARENA_X - ZONE_HALLWAY_X, floorH);
      ctx.fillStyle = bossEnraged ? 'rgba(244, 63, 94, 0.14)' : 'rgba(139, 92, 246, 0.10)';
      ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y, STAGE_WIDTH - BOSS_ARENA_X, floorH);
    } else {
      const floorGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, H);
      floorGrad.addColorStop(0, '#222e4a');
      floorGrad.addColorStop(1, '#111829');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, floorH);
    }

    // Subtle ground contact shadow strip right along the top wall/floor seam
    const seamGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, LANE_MIN_Y + 26);
    seamGrad.addColorStop(0, 'rgba(6, 9, 20, 0.65)');
    seamGrad.addColorStop(1, 'rgba(6, 9, 20, 0)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, 26);

    // Reinforced Sanctum central Nexus Academy glowing floor emblem (Zone 3)
    if (cameraX + W > BOSS_ARENA_X) {
      ctx.save();
      const pulse = 0.72 + 0.28 * Math.sin(worldTime * 3.2);
      ctx.strokeStyle = bossEnraged
        ? `rgba(244, 63, 94, ${(0.45 * pulse).toFixed(2)})`
        : `rgba(192, 132, 252, ${(0.42 * pulse).toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(arenaMid, laneMidY, 220, 78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.36 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(arenaMid, laneMidY, 162, 56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp Zone threshold lines on the floor
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.fillRect(ZONE_HALLWAY_X, LANE_MIN_Y, 4, floorH);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y, 4.5, floorH);

    ctx.restore();
  }

  // ===== 2.5D Y-DEPTH-SORTED PIXEL-ART LEVEL OBJECTS =====
  function buildPropPlacements(LANE_MIN_Y, LANE_MAX_Y) {
    const arenaMid = BOSS_ARENA_X + (STAGE_WIDTH - BOSS_ARENA_X) * 0.5;
    const backY = LANE_MIN_Y + 8;
    const fgY = LANE_MAX_Y - 14;
    return [
      // Zone 1 — Academy Courtyard / Promenade
      { key: 'prop_streetlamp', x: 190, y: backY, scale: 1.05, glow: '#fde047', glowOffY: -165 },
      { key: 'prop_holo_banner', x: 380, y: backY + 2, scale: 1.0, glow: '#c084fc', glowOffY: -105 },
      { key: 'prop_portal_arch', x: 600, y: backY, scale: 1.06, glow: '#a855f7', glowOffY: -98 },
      { key: 'prop_crate_barricade', x: 820, y: LANE_MIN_Y + 86, scale: 0.94 },
      { key: 'prop_streetlamp', x: 930, y: backY, scale: 1.05, glow: '#fde047', glowOffY: -165 },
      { key: 'prop_holo_target', x: 1120, y: fgY - 20, scale: 0.96, bob: true, glow: '#38bdf8', glowOffY: -68 },
      { key: 'prop_portal_arch', x: 1340, y: backY, scale: 1.06, glow: '#a855f7', glowOffY: -98 },
      { key: 'prop_crate_barricade', x: 1560, y: fgY - 16, scale: 0.98 },
      { key: 'prop_streetlamp', x: 1690, y: backY, scale: 1.05, glow: '#fde047', glowOffY: -165 },

      // Zone 2 — Main Hallway & Classroom Wing
      { key: 'prop_holo_banner', x: 2040, y: backY + 2, scale: 1.0, glow: '#38bdf8', glowOffY: -105 },
      { key: 'prop_holo_target', x: 2240, y: LANE_MIN_Y + 76, scale: 0.94, bob: true, glow: '#38bdf8', glowOffY: -68 },
      { key: 'prop_crate_barricade', x: 2560, y: fgY - 18, scale: 0.98 },
      { key: 'prop_streetlamp', x: 2740, y: backY, scale: 1.02, glow: '#fde047', glowOffY: -160 },
      { key: 'prop_holo_banner', x: 2980, y: backY + 2, scale: 1.0, glow: '#c084fc', glowOffY: -105 },
      { key: 'prop_holo_target', x: 3180, y: fgY - 22, scale: 0.96, bob: true, glow: '#38bdf8', glowOffY: -68 },
      { key: 'prop_crate_barricade', x: 3520, y: LANE_MIN_Y + 84, scale: 0.94 },
      { key: 'prop_holo_banner', x: 3740, y: backY + 2, scale: 1.0, glow: '#facc15', glowOffY: -105 },

      // Zone 3 — The Principal's Sanctum (Boss Arena)
      { key: 'prop_streetlamp', x: arenaMid - 560, y: backY + 4, scale: 1.08, glow: '#fde047', glowOffY: -170 },
      { key: 'prop_holo_banner', x: arenaMid - 420, y: backY + 4, scale: 1.04, glow: '#c084fc', glowOffY: -108 },
      { key: 'prop_command_desk', x: arenaMid, y: LANE_MIN_Y + 34, scale: 1.24, glow: '#a855f7', glowOffY: -96 },
      { key: 'prop_holo_banner', x: arenaMid + 420, y: backY + 4, scale: 1.04, glow: '#c084fc', glowOffY: -108 },
      { key: 'prop_streetlamp', x: arenaMid + 560, y: backY + 4, scale: 1.08, glow: '#fde047', glowOffY: -170 },
      { key: 'prop_crate_barricade', x: arenaMid - 520, y: fgY - 8, scale: 0.96 },
      { key: 'prop_crate_barricade', x: arenaMid + 520, y: fgY - 8, scale: 0.96 },
    ];
  }

  function getDepthProps(ctx, params) {
    const { VIEW_W: W, LANE_MIN_Y, LANE_MAX_Y, cameraX, worldTime, sprites } = params;
    const env = sprites?.env_level1;
    if (!env) return [];
    const list = buildPropPlacements(LANE_MIN_Y, LANE_MAX_Y);
    const out = [];
    for (const p of list) {
      if (p.x < cameraX - 240 || p.x > cameraX + W + 240) continue;
      const img = env[p.key];
      if (!img || !img.complete || !img.naturalWidth) continue;
      out.push({
        y: p.y,
        draw: () => {
          const s = p.scale || 1;
          const dw = img.naturalWidth * s;
          const dh = img.naturalHeight * s;
          const bobY = p.bob ? Math.sin(worldTime * 3.2 + p.x * 0.02) * 4 : 0;

          ctx.save();
          // Grounded 2.5D elliptical contact shadow
          ctx.fillStyle = 'rgba(4, 7, 18, 0.48)';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 2, dw * 0.42, Math.max(8, dh * 0.09), 0, 0, Math.PI * 2);
          ctx.fill();

          // Optional soft ambient energy halo behind luminous props
          if (p.glow) {
            const pulse = 0.24 + 0.12 * Math.sin(worldTime * 3.6 + p.x * 0.015);
            const gx = p.x;
            const gy = p.y + (p.glowOffY || -dh * 0.5) + bobY;
            const gr = Math.max(46, dw * 0.58);
            const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
            grad.addColorStop(0, p.glow);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalAlpha = pulse;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(gx, gy, gr, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }

          ctx.drawImage(img, Math.round(p.x - dw * 0.5), Math.round(p.y - dh + bobY), Math.round(dw), Math.round(dh));
          ctx.restore();
        },
      });
    }
    return out;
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
    getDepthProps,
  };
})();
