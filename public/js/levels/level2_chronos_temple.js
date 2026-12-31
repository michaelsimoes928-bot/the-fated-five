// ===== LEVEL 2: THE CHRONOS QUARRY TEMPLE (DESERT ASTEROID MINING TEMPLE) =====
// Modular stage registered under window.FATED_LEVELS.level2 with 3 bizarre desert-asteroid
// temple-mine zones, time-warped evil Doggins duplicates (Melee, Ranged, Magic),
// and towering elder Time-Wizard Boss LAZARUS (Master of Time Duplicates).
(function () {
  window.FATED_LEVELS = window.FATED_LEVELS || {};

  const STAGE_WIDTH = 5400;
  const ZONE_CATACOMBS_X = 1860;
  const BOSS_ARENA_X = 3920;

  // Deterministic cosmic starfield & drifting desert-asteroid boulders
  const stars = [];
  for (let i = 0; i < 125; i++) {
    stars.push({
      x: (i * 211 + 43) % 1600,
      y: (i * 59 + 11) % 168,
      size: i % 5 === 0 ? 2 : 1,
      phase: i * 0.72,
      tint: i % 4 === 0 ? '#fde68a' : i % 3 === 0 ? '#67e8f9' : '#fed7aa',
    });
  }

  const floatingRocks = [];
  for (let i = 0; i < 18; i++) {
    floatingRocks.push({
      x: i * 165 + ((i * 47) % 85),
      y: 28 + ((i * 37) % 94),
      rx: 14 + ((i * 19) % 24),
      ry: 8 + ((i * 13) % 14),
      phase: i * 1.15,
      hasCrystal: i % 3 === 0,
    });
  }

  const dustMotes = [];
  for (let i = 0; i < 55; i++) {
    dustMotes.push({
      x: (i * 193) % 1400,
      y: 230 + ((i * 67) % 295),
      speed: 24 + (i % 5) * 11,
      size: i % 3 === 0 ? 2.6 : 1.6,
      alpha: 0.25 + (i % 4) * 0.12,
    });
  }

  // ===== STAGE 2 ENEMY & BOSS ARCHETYPES (WARPED DOGGINS DUPLICATES + LAZARUS) =====
  const ENEMY_ARCHETYPES = {
    chrono_brute_doggins: {
      spriteId: 'chrono_brute_doggins',
      role: 'Melee · Warped Duplicate',
      drawScale: 1.0,
      hoverHeight: 0,
      ringColor: '#f97316',
      shadowRx: 38,
      shadowRy: 11.5,
      hp: 175,
      maxPoise: 96,
      poiseRegen: 42,
      speed: 122,
      atkRange: 102,
      preferredRange: 80,
      atkDamage: 16,
      windupDur: 0.54,
      strikeDur: 0.24,
      recoverDur: 0.68,
      isRanged: false,
      heavyArmor: true,
      minimapColor: '#f97316',
    },
    chrono_gunner_doggins: {
      spriteId: 'chrono_gunner_doggins',
      role: 'Ranged · Warped Duplicate',
      drawScale: 0.96,
      hoverHeight: 0,
      ringColor: '#38bdf8',
      shadowRx: 30,
      shadowRy: 9.5,
      hp: 105,
      maxPoise: 24,
      poiseRegen: 10,
      speed: 142,
      atkRange: 330,
      preferredRange: 255,
      atkDamage: 11,
      windupDur: 0.48,
      strikeDur: 0.24,
      recoverDur: 0.64,
      isRanged: true,
      projColor: '#38bdf8',
      projCore: '#fde047',
      projKind: 'chrono_shot',
      minimapColor: '#38bdf8',
    },
    chrono_mage_doggins: {
      spriteId: 'chrono_mage_doggins',
      role: 'Magic · Warped Duplicate',
      drawScale: 0.98,
      hoverHeight: 16,
      ringColor: '#facc15',
      shadowRx: 32,
      shadowRy: 10,
      hp: 120,
      maxPoise: 50,
      poiseRegen: 22,
      speed: 124,
      atkRange: 350,
      preferredRange: 270,
      atkDamage: 12,
      windupDur: 0.54,
      strikeDur: 0.26,
      recoverDur: 0.72,
      isRanged: true,
      isSupport: true,
      shieldAmount: 44,
      shieldCd: 6.0,
      projColor: '#f59e0b',
      projCore: '#67e8f9',
      projKind: 'chrono_hex',
      minimapColor: '#facc15',
    },
    boss: {
      spriteId: 'lazarus_boss',
      bossKind: 'lazarus',
      role: 'Stage 2 Boss · Time Wizard',
      drawScale: 1.08,
      phase2Scale: 1.15,
      hoverHeight: 6,
      ringColor: '#f59e0b',
      phase2RingColor: '#38bdf8',
      shadowRx: 52,
      shadowRy: 15,
      phase2ShadowRx: 60,
      phase2ShadowRy: 17,
      hp: 960,
      maxPoise: 90,
      poiseRegen: 38,
      phase2MaxPoise: 140,
      phase2PoiseRegen: 58,
      speed: 136,
      phase2Speed: 150,
      atkRange: 145,
      phase2AtkRange: 165,
      atkDamage: 16,
      phase2AtkDamage: 20,
      windupDur: 0.54,
      strikeDur: 0.28,
      recoverDur: 0.56,
      minimapColor: '#f59e0b',
    },
  };

  // ===== STAGE 2 WAVE ROSTER (3 ZONES FULL OF WARPED DOGGINS DUPLICATES + LAZARUS) =====
  const ENEMY_SPAWNS = [
    // Zone 1 — Red-Dust Excavation Dune
    { id: 201, label: 'GUNNER ECHO 01', kind: 'chrono_gunner_doggins', x: 700, y: 500, hp: 100 },
    { id: 202, label: 'BRUTE ECHO 01', kind: 'chrono_brute_doggins', x: 980, y: 406, hp: 165 },
    { id: 203, label: 'MAGE ECHO 01', kind: 'chrono_mage_doggins', x: 1260, y: 590, hp: 115 },
    { id: 204, label: 'GUNNER ECHO 02', kind: 'chrono_gunner_doggins', x: 1500, y: 410, hp: 105, dropsHeal: true },
    { id: 205, label: 'BRUTE ECHO 02', kind: 'chrono_brute_doggins', x: 1690, y: 544, hp: 175 },

    // Zone 2 — Sunken Quarry Catacombs
    { id: 206, label: 'MAGE ECHO 02', kind: 'chrono_mage_doggins', x: 2160, y: 412, hp: 120 },
    { id: 207, label: 'GUNNER ECHO 03', kind: 'chrono_gunner_doggins', x: 2350, y: 596, hp: 110 },
    { id: 208, label: 'BRUTE ECHO 03', kind: 'chrono_brute_doggins', x: 2630, y: 494, hp: 185, dropsHeal: true },
    { id: 209, label: 'MAGE ECHO 03', kind: 'chrono_mage_doggins', x: 2970, y: 568, hp: 125 },
    { id: 210, label: 'GUNNER ECHO 04', kind: 'chrono_gunner_doggins', x: 3240, y: 408, hp: 110, dropsHeal: true },
    { id: 211, label: 'BRUTE ECHO 04', kind: 'chrono_brute_doggins', x: 3510, y: 590, hp: 190 },
    { id: 212, label: 'MAGE ECHO 04', kind: 'chrono_mage_doggins', x: 3710, y: 468, hp: 125, dropsHeal: true },

    // Zone 3 — Sanctum of the Shattered Sun (Boss Arena: LAZARUS)
    { id: 299, label: 'LAZARUS', kind: 'boss', x: 4780, y: 500, hp: 960 },
  ];

  function getZoneInfo(x) {
    if (x < ZONE_CATACOMBS_X) {
      return {
        index: 1,
        code: 'ZONE 01',
        name: 'RED-DUST EXCAVATION DUNE',
        subtitle: 'HOLLOW METEOR · INNER DESERT',
        accent: '#f59e0b',
      };
    }
    if (x < BOSS_ARENA_X) {
      return {
        index: 2,
        code: 'ZONE 02',
        name: 'SUNKEN QUARRY CATACOMBS',
        subtitle: 'TEMPLE EXCAVATION WING',
        accent: '#38bdf8',
      };
    }
    return {
      index: 3,
      code: 'ZONE 03',
      name: 'SANCTUM OF THE SHATTERED SUN',
      subtitle: 'LAZARUS · BOSS ARENA',
      accent: '#fde047',
    };
  }

  // ===== HOLLOW-METEOR INNER-EARTH DESERT SPHERE (NO SPACE!) =====
  // Huge desert floor curving upward like the inside of a giant ball/meteor,
  // with an inverted ceiling of sand dunes, craggy rocks, stepped pyramids, obelisks,
  // mining rigs, glowing chrono-ore veins, and a radiant Inner Core Sun in the dusty sky.
  function drawInvertedPyramid(ctx, cx, baseY, w, h, rot, fill, hiFill, outline, hasCrystal) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.rotate(rot);
    // Pointing DOWNWARD from the curved ceiling (+Y is downward into the hollow sky)
    ctx.fillStyle = fill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit side facet
    ctx.fillStyle = hiFill;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Subtle stepped sandstone tiers
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.28)';
    ctx.lineWidth = 1;
    for (let t = 0.28; t < 0.85; t += 0.24) {
      const tw = w * 0.5 * (1 - t);
      ctx.beginPath();
      ctx.moveTo(-tw, h * t);
      ctx.lineTo(tw, h * t);
      ctx.stroke();
    }

    if (hasCrystal) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-3.5, h * 0.72);
      ctx.lineTo(3.5, h * 0.72);
      ctx.lineTo(0, h + 7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawUprightPyramid(ctx, cx, baseY, w, h, rot, fill, hiFill, outline, stepped, hasGlow) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.rotate(rot);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    if (stepped) {
      const tiers = [
        { y: -h * 0.36, w: w, h: h * 0.38 },
        { y: -h * 0.68, w: w * 0.72, h: h * 0.34 },
        { y: -h, w: w * 0.44, h: h * 0.34 },
      ];
      for (const tr of tiers) {
        ctx.fillStyle = fill;
        ctx.fillRect(-tr.w * 0.5, tr.y, tr.w, tr.h);
        ctx.fillStyle = hiFill;
        ctx.fillRect(0, tr.y, tr.w * 0.5, tr.h);
        ctx.strokeRect(-tr.w * 0.5, tr.y, tr.w, tr.h);
      }
      if (hasGlow) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-3, -h + 4, 6, 11);
      }
    } else {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.lineTo(0, -h);
      ctx.lineTo(w * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hiFill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -h);
      ctx.lineTo(w * 0.5, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDesertAsteroidSky(ctx, W, skyH, cameraX, worldTime, sunScreenX, sunScreenY, sunR, bossEnraged) {
    const cx = W * 0.5;
    const coreX = cx + Math.sin(cameraX * 0.0005) * 42;
    const coreY = skyH * 0.44;

    // 1. Warm Dusty Inner-Earth Atmospheric Dome (NO outer-space black sky!)
    const dome = ctx.createRadialGradient(coreX, coreY, 22, coreX, coreY, W * 0.72);
    if (bossEnraged) {
      dome.addColorStop(0, '#fff7d6');
      dome.addColorStop(0.14, '#7dd3fc');
      dome.addColorStop(0.32, '#c26d3a');
      dome.addColorStop(0.62, '#7c3624');
      dome.addColorStop(1, '#3b1a18');
    } else {
      dome.addColorStop(0, '#fff8dc');
      dome.addColorStop(0.16, '#fcd37a');
      dome.addColorStop(0.38, '#d98445');
      dome.addColorStop(0.7, '#994728');
      dome.addColorStop(1, '#4c2118');
    }
    ctx.fillStyle = dome;
    ctx.fillRect(0, 0, W, skyH);

    // 2. Concave Spherical Inner-Earth Perspective Bands (curves UP like the inside of a giant sandy ball!)
    ctx.save();
    // Distant golden-haze curved desert bowl lines arching upward on left & right into the ceiling
    for (let ring = 0; ring < 5; ring++) {
      const rx = W * (0.34 + ring * 0.14);
      const ry = skyH * (0.32 + ring * 0.16);
      ctx.strokeStyle = ring % 2 === 0
        ? 'rgba(255, 224, 160, 0.16)'
        : 'rgba(120, 48, 22, 0.20)';
      ctx.lineWidth = ring === 4 ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(coreX, coreY + 12, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Far concave curving desert walls rising on the left & right flanks toward the ceiling!
    const wallShift = (cameraX * 0.08) % 240;
    const farBowl = ctx.createLinearGradient(0, 0, 0, skyH);
    farBowl.addColorStop(0, '#6a311e');
    farBowl.addColorStop(0.32, '#b05a30');
    farBowl.addColorStop(0.52, '#d68145');
    farBowl.addColorStop(0.74, '#a64d29');
    farBowl.addColorStop(1, '#632c1b');

    // Left upward-curving inner-sphere desert rim
    ctx.fillStyle = farBowl;
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.34, 0);
    ctx.bezierCurveTo(W * 0.14, skyH * 0.24, W * 0.12, skyH * 0.68, W * 0.36, skyH);
    ctx.lineTo(0, skyH);
    ctx.closePath();
    ctx.fill();

    // Right upward-curving inner-sphere desert rim
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W * 0.66, 0);
    ctx.bezierCurveTo(W * 0.86, skyH * 0.24, W * 0.88, skyH * 0.68, W * 0.64, skyH);
    ctx.lineTo(W, skyH);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // 3. Soft Volumetric Desert Sunbeams radiating from the Hollow Core Sun
    ctx.save();
    ctx.translate(coreX, coreY);
    for (let r = 0; r < 10; r++) {
      const ang = (r / 10) * Math.PI * 2 + worldTime * 0.04;
      ctx.save();
      ctx.rotate(ang);
      const rayGrad = ctx.createLinearGradient(0, 0, W * 0.55, 0);
      rayGrad.addColorStop(0, bossEnraged ? 'rgba(125, 211, 252, 0.20)' : 'rgba(255, 241, 184, 0.22)');
      rayGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.06)');
      rayGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(W * 0.55, -42);
      ctx.lineTo(W * 0.55, 42);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 4. Radiant Hollow-Meteor Inner Core Sun suspended in the center of the dusty sky
    ctx.save();
    const coreR = sunR * 0.86;
    const pulse = 1 + 0.04 * Math.sin(worldTime * 3.1);
    const halo = ctx.createRadialGradient(coreX, coreY, coreR * 0.2, coreX, coreY, coreR * 2.9 * pulse);
    halo.addColorStop(0, '#fffbeb');
    halo.addColorStop(0.28, bossEnraged ? 'rgba(56, 189, 248, 0.72)' : 'rgba(253, 224, 71, 0.72)');
    halo.addColorStop(0.62, 'rgba(234, 138, 56, 0.26)');
    halo.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(coreX, coreY, coreR * 2.9 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright core orb + subtle fractured chrono-shell rings
    const orb = ctx.createRadialGradient(coreX - 6, coreY - 6, 4, coreX, coreY, coreR);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.55, bossEnraged ? '#bae6fd' : '#fef08a');
    orb.addColorStop(1, bossEnraged ? '#38bdf8' : '#f59e0b');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(coreX, coreY, coreR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = bossEnraged ? 'rgba(56, 189, 248, 0.55)' : 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(coreX, coreY, coreR * 1.65, coreR * 0.42, -0.22 + Math.sin(worldTime * 0.4) * 0.04, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(coreX, coreY, coreR * 1.38, coreR * 0.34, 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 5. INVERTED HOLLOW-METEOR CEILING (Sand dunes, craggy meteor rocks, upside-down pyramids & mining cranes!)
    // Curves downward on the left and right so the desert wraps overhead like the inside of a giant ball!
    const ceilCurveY = (sx) => {
      const u = (sx - cx) / (W * 0.5); // -1 .. +1
      return 42 + u * u * 62;
    };

    // Foreground rocky meteor-crust & sandy ceiling overhang (drawn behind inverted temples so pyramids root solidly into the sand!)
    const crustGrad = ctx.createLinearGradient(0, 0, 0, 128);
    crustGrad.addColorStop(0, '#3a1a15');
    crustGrad.addColorStop(0.5, '#6e321e');
    crustGrad.addColorStop(0.85, '#9d4c29');
    crustGrad.addColorStop(1, '#c46b38');
    ctx.fillStyle = crustGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let sx = 0; sx <= W + 24; sx += 24) {
      const wx = sx + cameraX * 0.22;
      const dune = Math.sin(wx * 0.008) * 12 + Math.cos(wx * 0.021) * 5;
      ctx.lineTo(sx, Math.max(20, ceilCurveY(sx) + dune));
    }
    ctx.lineTo(W, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d98448';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Upside-down sandstone pyramids, stepped ziggurats, craggy rock spires & mining cranes rooted solidly into the curved desert ceiling!
    const ceilSpan = W + 360;
    for (let i = 0; i < 11; i++) {
      const sx = ((i * 158 - cameraX * 0.22) % ceilSpan + ceilSpan) % ceilSpan - 180;
      const wx = sx + cameraX * 0.22;
      const dune = Math.sin(wx * 0.008) * 12 + Math.cos(wx * 0.021) * 5;
      const baseY = Math.max(16, ceilCurveY(sx) + dune - 8); // embedded 8px INTO ceiling sand so nothing floats!
      const u = (sx - cx) / (W * 0.5);
      const tilt = -u * 0.24;
      if (i % 3 === 0) {
        drawInvertedPyramid(ctx, sx, baseY, 84 + (i % 2) * 28, 52 + (i % 3) * 12, tilt, '#7a3720', '#bd6132', '#3a1814', i % 2 === 0);
      } else if (i % 3 === 1) {
        // Hanging inverted sandstone temple spire + cyan chrono-ore crystal seam
        ctx.save();
        ctx.translate(sx, baseY);
        ctx.rotate(tilt);
        ctx.fillStyle = '#6c311e';
        ctx.strokeStyle = '#381713';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(26, 0);
        ctx.lineTo(14, 34);
        ctx.lineTo(0, 54);
        ctx.lineTo(-16, 32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(-4.5, 22);
        ctx.lineTo(4.5, 22);
        ctx.lineTo(0, 44);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // Inverted terraced mesa + dangling bronze mining crane
        ctx.save();
        ctx.translate(sx, baseY);
        ctx.rotate(tilt);
        ctx.fillStyle = '#75341f';
        ctx.strokeStyle = '#381713';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-48, 0);
        ctx.lineTo(48, 0);
        ctx.lineTo(30, 30);
        ctx.lineTo(-30, 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#b46936';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(0, 54);
        ctx.lineTo(26, 45);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(23, 43, 4, 4);
        ctx.restore();
      }
    }

    // Slow-motion streams of golden desert sand cascading down from the upside-down ceiling dunes!
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const sx = ((i * 255 + 90 - cameraX * 0.24) % (W + 180) + (W + 180)) % (W + 180) - 90;
      const topY = ceilCurveY(sx) + 8;
      const botY = skyH - 42;
      const sandOff = (worldTime * 32 + i * 19) % 26;
      const sg = ctx.createLinearGradient(0, topY, 0, botY);
      sg.addColorStop(0, 'rgba(253, 211, 122, 0.36)');
      sg.addColorStop(0.55, 'rgba(245, 158, 11, 0.14)');
      sg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([14, 12]);
      ctx.lineDashOffset = -sandOff;
      ctx.beginPath();
      ctx.moveTo(sx, topY);
      ctx.quadraticCurveTo(sx + Math.sin(worldTime + i) * 10, (topY + botY) * 0.5, sx + 14, botY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 6. LOWER CONCAVE RISING DESERT HORIZON (Sweeping upward at left & right like the bottom of a giant ball!)
    const floorCurveY = (sx) => {
      const u = (sx - cx) / (W * 0.5);
      return skyH - 36 - u * u * 78;
    };

    // Far sunlit golden-terracotta rising desert sea
    const farDuneGrad = ctx.createLinearGradient(0, skyH - 165, 0, skyH);
    farDuneGrad.addColorStop(0, '#ce7138');
    farDuneGrad.addColorStop(0.55, '#9d4926');
    farDuneGrad.addColorStop(1, '#612919');
    ctx.fillStyle = farDuneGrad;
    ctx.beginPath();
    ctx.moveTo(0, skyH);
    for (let sx = 0; sx <= W + 32; sx += 32) {
      const wx = sx + cameraX * 0.16;
      const wave = Math.sin(wx * 0.0052) * 16 + Math.cos(wx * 0.011) * 8;
      ctx.lineTo(sx, floorCurveY(sx) - 34 - wave);
    }
    ctx.lineTo(W, skyH);
    ctx.closePath();
    ctx.fill();

    // Rising concave horizon pyramids, stepped ziggurats, rocky mesas & mining cranes tilting up the bowl!
    const midSpan = W + 340;
    for (let i = 0; i < 12; i++) {
      const mx = ((i * 150 - cameraX * 0.28) % midSpan + midSpan) % midSpan - 170;
      const baseY = floorCurveY(mx) + 4;
      const u = (mx - cx) / (W * 0.5);
      const tilt = u * 0.24; // tilts inward along the concave inner-earth sphere!
      const mw = 90 + (i % 3) * 30;
      const mh = 66 + (i % 4) * 18;

      if (i % 3 === 0) {
        drawUprightPyramid(ctx, mx, baseY + 14, mw, mh, tilt, '#72321e', '#b95b30', '#2e1312', true, true);
      } else if (i % 3 === 1) {
        drawUprightPyramid(ctx, mx, baseY + 12, mw * 1.08, mh * 1.12, tilt, '#6a2e1c', '#ad532b', '#2e1312', false, false);
      } else {
        ctx.save();
        ctx.translate(mx, baseY + 14);
        ctx.rotate(tilt);
        ctx.fillStyle = '#5e291a';
        ctx.strokeStyle = '#2d1211';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-mw * 0.5, 0);
        ctx.lineTo(-mw * 0.34, -mh * 0.85);
        ctx.lineTo(mw * 0.34, -mh * 0.85);
        ctx.lineTo(mw * 0.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#c9743c';
        ctx.fillRect(-mw * 0.34, -mh * 0.85, mw * 0.68, 4);

        ctx.strokeStyle = '#9a5430';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -mh * 0.85);
        ctx.lineTo(0, -mh * 0.85 - 32);
        ctx.lineTo(28, -mh * 0.85 - 22);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(25, -mh * 0.85 - 24, 4, 4);
        ctx.restore();
      }
    }

    // Closest foreground-horizon rolling red-ochre desert dunes
    const nearDuneGrad = ctx.createLinearGradient(0, skyH - 96, 0, skyH);
    nearDuneGrad.addColorStop(0, '#8c3f23');
    nearDuneGrad.addColorStop(1, '#441e16');
    ctx.fillStyle = nearDuneGrad;
    ctx.beginPath();
    ctx.moveTo(0, skyH);
    for (let sx = 0; sx <= W + 32; sx += 32) {
      const wx = sx + cameraX * 0.36;
      const wave = Math.sin(wx * 0.0075 + 1.2) * 14 + Math.cos(wx * 0.016) * 6;
      ctx.lineTo(sx, floorCurveY(sx) + 12 - wave);
    }
    ctx.lineTo(W, skyH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d17c42';
    ctx.lineWidth = 1.6;
    ctx.stroke();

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

  function drawZone1QuarryDune(ctx, LANE_MIN_Y) {
    // Low weathered sandstone quarry parapet curb (38px tall so the sweeping Inner-Earth desert & pyramids are wide open!)
    const wallTop = LANE_MIN_Y - 38;
    const wg = ctx.createLinearGradient(0, wallTop, 0, LANE_MIN_Y);
    wg.addColorStop(0, '#784028');
    wg.addColorStop(0.55, '#4b271d');
    wg.addColorStop(1, '#291617');
    ctx.fillStyle = wg;
    ctx.fillRect(0, wallTop, ZONE_CATACOMBS_X, LANE_MIN_Y - wallTop);

    ctx.strokeStyle = 'rgba(20, 10, 12, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, wallTop + 19);
    ctx.lineTo(ZONE_CATACOMBS_X, wallTop + 19);
    for (let bx = 0; bx < ZONE_CATACOMBS_X; bx += 64) {
      ctx.moveTo(bx, wallTop);
      ctx.lineTo(bx, wallTop + 19);
      ctx.moveTo(bx + 32, wallTop + 19);
      ctx.lineTo(bx + 32, LANE_MIN_Y);
    }
    ctx.stroke();

    ctx.fillStyle = '#c4743e';
    ctx.fillRect(0, wallTop, ZONE_CATACOMBS_X, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.38;
    ctx.fillRect(0, wallTop + 6, ZONE_CATACOMBS_X, 2);
    ctx.globalAlpha = 1;
  }

  function drawZone2Catacombs(ctx, LANE_MIN_Y, worldTime) {
    // Subterranean Desert-Temple Mine Catacombs backdrop wall
    const wallTop = 34;
    const w = BOSS_ARENA_X - ZONE_CATACOMBS_X;
    const bg = ctx.createLinearGradient(0, wallTop, 0, LANE_MIN_Y);
    bg.addColorStop(0, '#1e1214');
    bg.addColorStop(0.55, '#3b211a');
    bg.addColorStop(1, '#261616');
    ctx.fillStyle = bg;
    ctx.fillRect(ZONE_CATACOMBS_X, wallTop, w, LANE_MIN_Y - wallTop);

    // Heavy riveted mining ceiling girder
    ctx.fillStyle = '#3d2822';
    ctx.fillRect(ZONE_CATACOMBS_X, wallTop, w, 24);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(ZONE_CATACOMBS_X, wallTop + 22, w, 4);

    // Repeated Cyclopean Sandstone Temple Pillars + Glowing Chrono-Ore Crystal Veins + Sand Waterfalls
    for (let x = ZONE_CATACOMBS_X + 70; x < BOSS_ARENA_X - 60; x += 280) {
      // Recessed temple-mine arch alcove
      ctx.fillStyle = '#190f12';
      ctx.strokeStyle = '#854d27';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x + 28, wallTop + 42, 168, LANE_MIN_Y - wallTop - 54, [38, 38, 0, 0]);
      ctx.fill();
      ctx.stroke();

      // Glowing turquoise & amber Chrono-Ore crystals jutting inside the mined alcove
      const glow = 0.72 + 0.28 * Math.sin(worldTime * 3.6 + x * 0.02);
      ctx.save();
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.85 * glow).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(x + 68, LANE_MIN_Y - 14);
      ctx.lineTo(x + 58, LANE_MIN_Y - 72);
      ctx.lineTo(x + 78, LANE_MIN_Y - 58);
      ctx.lineTo(x + 86, LANE_MIN_Y - 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `rgba(250, 204, 21, ${(0.85 * glow).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(x + 124, LANE_MIN_Y - 14);
      ctx.lineTo(x + 136, LANE_MIN_Y - 80);
      ctx.lineTo(x + 150, LANE_MIN_Y - 50);
      ctx.lineTo(x + 144, LANE_MIN_Y - 14);
      ctx.closePath();
      ctx.fill();

      // Slow-motion pouring golden desert sand stream inside alcove
      const sandShift = (worldTime * 38) % 24;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.34)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 12]);
      ctx.lineDashOffset = -sandShift;
      ctx.beginPath();
      ctx.moveTo(x + 110, wallTop + 48);
      ctx.lineTo(x + 110, LANE_MIN_Y - 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Massive Stepped Sandstone & Iron Support Pillar
      ctx.fillStyle = '#5c3120';
      ctx.strokeStyle = '#a16236';
      ctx.lineWidth = 2;
      ctx.fillRect(x - 24, wallTop + 20, 48, LANE_MIN_Y - wallTop - 20);
      ctx.strokeRect(x - 24, wallTop + 20, 48, LANE_MIN_Y - wallTop - 20);
      ctx.fillStyle = '#3b2e2e';
      ctx.fillRect(x - 28, wallTop + 76, 56, 14);
      ctx.fillRect(x - 28, LANE_MIN_Y - 46, 56, 14);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 9, wallTop + 118, 18, 46);
    }

    // Catacomb Entry & Sanctum Threshold Stone Arches
    for (const gx of [ZONE_CATACOMBS_X, BOSS_ARENA_X]) {
      ctx.fillStyle = '#3b2119';
      ctx.fillRect(gx - 30, 0, 60, LANE_MIN_Y + 2);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx - 24, 16, 48, LANE_MIN_Y - 16);
    }
  }

  function drawZone3Sanctum(ctx, LANE_MIN_Y, worldTime, bossEnraged) {
    const arenaMid = BOSS_ARENA_X + (STAGE_WIDTH - BOSS_ARENA_X) * 0.5;

    // Low symmetrical desert-temple colonnade curb framing the open Inner-Earth sphere & pixel-art props
    ctx.fillStyle = '#2d1818';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y - 34, STAGE_WIDTH - BOSS_ARENA_X, 34);
    ctx.fillStyle = bossEnraged ? '#38bdf8' : '#f59e0b';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y - 36, STAGE_WIDTH - BOSS_ARENA_X, 3.5);

    // Colossal Rotating Golden-Cyan Temporal Astrolabe Halo soaring high above Lazarus's Obsidian-Diamond Altar!
    ctx.save();
    ctx.translate(arenaMid, 154);
    const auraR = bossEnraged ? 142 : 118;
    const ag = ctx.createRadialGradient(0, 0, 14, 0, 0, auraR * 1.45);
    ag.addColorStop(0, bossEnraged ? 'rgba(56, 189, 248, 0.34)' : 'rgba(250, 204, 21, 0.28)');
    ag.addColorStop(0.55, 'rgba(180, 83, 9, 0.14)');
    ag.addColorStop(1, 'rgba(15, 10, 20, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, 0, auraR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Outer & inner intersecting orbital temple rings (NO hourglass!)
    ctx.rotate(worldTime * (bossEnraged ? 0.55 : 0.22));
    ctx.strokeStyle = bossEnraged ? '#38bdf8' : '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-worldTime * (bossEnraged ? 0.9 : 0.38));
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, auraR * 0.84, auraR * 0.42, 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, auraR * 0.84, auraR * 0.42, -0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawStageBackground(ctx, params) {
    const { VIEW_W, VIEW_H, LANE_MIN_Y, LANE_MAX_Y, cameraX, worldTime, bossEnraged, sprites } = params;
    const env = sprites?.env_level2 || {};
    const skyH = LANE_MIN_Y + 6;
    const laneMidY = Math.round((LANE_MIN_Y + LANE_MAX_Y) * 0.5);
    const arenaMid = BOSS_ARENA_X + (STAGE_WIDTH - BOSS_ARENA_X) * 0.5;

    // 1. Desert Asteroid Void Sky + Ringed Terracotta Moon + Floating Sandstone Rocks + Dunes
    // (Automatically upgrades to env.dune_bg if present in manifest)
    if (env.dune_bg && env.dune_bg.complete && env.dune_bg.naturalWidth) {
      const tileW = 860;
      const parallaxX = cameraX * 0.42;
      const firstIdx = Math.floor(parallaxX / tileW) - 1;
      const lastIdx = Math.ceil((parallaxX + VIEW_W) / tileW) + 1;
      for (let i = firstIdx; i <= lastIdx; i++) {
        const dx = Math.round(i * tileW - parallaxX);
        if (Math.abs(i) % 2 === 1) {
          ctx.save();
          ctx.translate(dx + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(env.dune_bg, 0, 0, tileW + 2, skyH);
          ctx.restore();
        } else {
          ctx.drawImage(env.dune_bg, dx, 0, tileW + 2, skyH);
        }
      }
      if (bossEnraged && cameraX + VIEW_W > BOSS_ARENA_X) {
        ctx.fillStyle = 'rgba(14, 116, 144, 0.16)';
        ctx.fillRect(0, 0, VIEW_W, skyH);
      }
    } else {
      const sunX = VIEW_W * 0.72 - cameraX * 0.045;
      drawDesertAsteroidSky(ctx, VIEW_W, skyH, cameraX, worldTime, sunX, 94, 52, bossEnraged);
    }

    // 2. World-Space Modular Desert-Temple Architecture (Zones 1, 2, 3)
    ctx.save();
    ctx.translate(-cameraX, 0);

    if (cameraX < ZONE_CATACOMBS_X + 120) {
      drawZone1QuarryDune(ctx, LANE_MIN_Y);
    }
    if (cameraX + VIEW_W > ZONE_CATACOMBS_X - 80 && cameraX < BOSS_ARENA_X + 120) {
      if (env.catacombs_bg && env.catacombs_bg.complete && env.catacombs_bg.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(ZONE_CATACOMBS_X, 0, BOSS_ARENA_X - ZONE_CATACOMBS_X, LANE_MIN_Y + 4);
        ctx.clip();
        drawTiledImage(ctx, env.catacombs_bg, ZONE_CATACOMBS_X - 60, BOSS_ARENA_X + 60, 0, LANE_MIN_Y + 4, 780, false);
        ctx.restore();
      } else {
        drawZone2Catacombs(ctx, LANE_MIN_Y, worldTime);
      }
    }
    if (cameraX + VIEW_W > BOSS_ARENA_X - 120) {
      drawZone3Sanctum(ctx, LANE_MIN_Y, worldTime, bossEnraged);
    }

    // 3. PIXEL-ART 2.5D DESERT-SANDSTONE & BRONZE-RAIL QUARRY FLOOR
    const floorH = VIEW_H - LANE_MIN_Y;
    if (env.floor_tile && env.floor_tile.complete && env.floor_tile.naturalWidth) {
      const tileW = 680;
      const startX = Math.max(0, Math.floor(cameraX / tileW) * tileW - tileW);
      const endX = Math.min(STAGE_WIDTH, cameraX + VIEW_W + tileW);
      drawTiledImage(ctx, env.floor_tile, startX, endX, LANE_MIN_Y, floorH, tileW, false);

      // Subtle atmospheric zone tints
      ctx.fillStyle = 'rgba(20, 14, 24, 0.14)';
      ctx.fillRect(ZONE_CATACOMBS_X, LANE_MIN_Y, BOSS_ARENA_X - ZONE_CATACOMBS_X, floorH);
      ctx.fillStyle = bossEnraged ? 'rgba(56, 189, 248, 0.10)' : 'rgba(245, 158, 11, 0.06)';
      ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y, STAGE_WIDTH - BOSS_ARENA_X, floorH);
    } else {
      const floorGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, VIEW_H);
      floorGrad.addColorStop(0, '#5a3222');
      floorGrad.addColorStop(0.45, '#43251d');
      floorGrad.addColorStop(1, '#261414');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, floorH);
    }

    // Subtle ground contact shadow strip right along the top wall/floor seam
    const seamGrad = ctx.createLinearGradient(0, LANE_MIN_Y, 0, LANE_MIN_Y + 26);
    seamGrad.addColorStop(0, 'rgba(14, 7, 8, 0.62)');
    seamGrad.addColorStop(1, 'rgba(14, 7, 8, 0)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, LANE_MIN_Y, STAGE_WIDTH, 26);

    // Boss Arena etched temporal rune ellipse on the desert sanctum floor
    if (cameraX + VIEW_W > BOSS_ARENA_X - 80) {
      ctx.save();
      const pulse = 0.72 + 0.28 * Math.sin(worldTime * 3.0);
      ctx.strokeStyle = bossEnraged
        ? `rgba(56, 189, 248, ${(0.52 * pulse).toFixed(2)})`
        : `rgba(245, 158, 11, ${(0.45 * pulse).toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(arenaMid, laneMidY, 225, 78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(103, 232, 249, ${(0.38 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(arenaMid, laneMidY, 166, 56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Zone boundary floor stripes
    ctx.fillStyle = 'rgba(56, 189, 248, 0.52)';
    ctx.fillRect(ZONE_CATACOMBS_X, LANE_MIN_Y, 4, floorH);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.62)';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y, 4.5, floorH);

    ctx.restore();

    // 4. Drifting golden-ochre desert asteroid dust motes across the viewport
    ctx.save();
    for (const dm of dustMotes) {
      const dx = ((dm.x - worldTime * dm.speed - cameraX * 0.55) % VIEW_W + VIEW_W) % VIEW_W;
      const dy = dm.y + 40 + Math.sin(worldTime * 2.2 + dm.x) * 5;
      ctx.globalAlpha = dm.alpha;
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(dx, dy, dm.size, dm.size);
    }
    ctx.restore();
  }

  // ===== 2.5D Y-DEPTH-SORTED PIXEL-ART DESERT TEMPLE & MINING OBJECTS =====
  function buildPropPlacements(LANE_MIN_Y, LANE_MAX_Y) {
    const arenaMid = BOSS_ARENA_X + (STAGE_WIDTH - BOSS_ARENA_X) * 0.5;
    const backY = LANE_MIN_Y + 8;
    const fgY = LANE_MAX_Y - 14;
    return [
      // Zone 1 — Red-Dust Excavation Dune
      { key: 'prop_obelisk', x: 210, y: backY + 2, scale: 1.02, glow: '#38bdf8', glowOffY: -135 },
      { key: 'prop_ore_crates', x: 460, y: fgY - 16, scale: 0.96, glow: '#38bdf8', glowOffY: -48 },
      { key: 'prop_drill_rig', x: 600, y: backY + 4, scale: 1.04, glow: '#facc15', glowOffY: -195 },
      { key: 'prop_rift_arch', x: 860, y: backY + 2, scale: 1.04, glow: '#38bdf8', glowOffY: -96 },
      { key: 'prop_brazier_pillar', x: 1090, y: fgY - 14, scale: 0.96, glow: '#fb923c', glowOffY: -128 },
      { key: 'prop_obelisk', x: 1220, y: backY + 2, scale: 1.02, glow: '#38bdf8', glowOffY: -135 },
      { key: 'prop_ore_crates', x: 1410, y: LANE_MIN_Y + 82, scale: 0.92, glow: '#38bdf8', glowOffY: -48 },
      { key: 'prop_drill_rig', x: 1620, y: backY + 4, scale: 1.04, glow: '#facc15', glowOffY: -195 },

      // Zone 2 — Sunken Quarry Catacombs
      { key: 'prop_brazier_pillar', x: 2040, y: backY + 8, scale: 1.0, glow: '#fb923c', glowOffY: -132 },
      { key: 'prop_ore_crates', x: 2260, y: fgY - 16, scale: 0.98, glow: '#38bdf8', glowOffY: -48 },
      { key: 'prop_obelisk', x: 2440, y: backY + 2, scale: 1.0, glow: '#38bdf8', glowOffY: -132 },
      { key: 'prop_rift_arch', x: 2740, y: backY + 2, scale: 1.02, glow: '#38bdf8', glowOffY: -94 },
      { key: 'prop_ore_crates', x: 2980, y: LANE_MIN_Y + 84, scale: 0.92, glow: '#38bdf8', glowOffY: -48 },
      { key: 'prop_brazier_pillar', x: 3220, y: fgY - 18, scale: 0.96, glow: '#fb923c', glowOffY: -128 },
      { key: 'prop_obelisk', x: 3440, y: backY + 2, scale: 1.0, glow: '#38bdf8', glowOffY: -132 },
      { key: 'prop_brazier_pillar', x: 3740, y: backY + 8, scale: 1.0, glow: '#fb923c', glowOffY: -132 },

      // Zone 3 — Sanctum of the Shattered Sun (Boss Arena)
      { key: 'prop_drill_rig', x: arenaMid - 590, y: backY + 4, scale: 1.04, glow: '#facc15', glowOffY: -195 },
      { key: 'prop_obelisk', x: arenaMid - 430, y: backY + 4, scale: 1.04, glow: '#38bdf8', glowOffY: -138 },
      { key: 'prop_brazier_pillar', x: arenaMid - 250, y: backY + 12, scale: 1.0, glow: '#fb923c', glowOffY: -132 },
      { key: 'prop_chrono_altar', x: arenaMid, y: LANE_MIN_Y + 38, scale: 1.22, glow: '#38bdf8', glowOffY: -118 },
      { key: 'prop_brazier_pillar', x: arenaMid + 250, y: backY + 12, scale: 1.0, glow: '#fb923c', glowOffY: -132 },
      { key: 'prop_obelisk', x: arenaMid + 430, y: backY + 4, scale: 1.04, glow: '#38bdf8', glowOffY: -138 },
      { key: 'prop_drill_rig', x: arenaMid + 590, y: backY + 4, scale: 1.04, glow: '#facc15', glowOffY: -195 },
      { key: 'prop_ore_crates', x: arenaMid - 510, y: fgY - 8, scale: 0.96, glow: '#38bdf8', glowOffY: -48 },
      { key: 'prop_ore_crates', x: arenaMid + 510, y: fgY - 8, scale: 0.96, glow: '#38bdf8', glowOffY: -48 },
    ];
  }

  function getDepthProps(ctx, params) {
    const { VIEW_W: W, LANE_MIN_Y, LANE_MAX_Y, cameraX, worldTime, sprites } = params;
    const env = sprites?.env_level2;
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

          ctx.save();
          // Grounded 2.5D elliptical desert shadow
          ctx.fillStyle = 'rgba(18, 8, 8, 0.48)';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 2, dw * 0.43, Math.max(8, dh * 0.09), 0, 0, Math.PI * 2);
          ctx.fill();

          // Optional soft ambient energy/flame halo behind luminous props
          if (p.glow) {
            const pulse = 0.24 + 0.14 * Math.sin(worldTime * 4.2 + p.x * 0.015);
            const gx = p.x;
            const gy = p.y + (p.glowOffY || -dh * 0.5);
            const gr = Math.max(48, dw * 0.6);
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

          ctx.drawImage(img, Math.round(p.x - dw * 0.5), Math.round(p.y - dh), Math.round(dw), Math.round(dh));
          ctx.restore();
        },
      });
    }
    return out;
  }

  // ===== STAGE 2 CUTSCENES (LAZARUS — MASTER OF TIME DUPLICATES) =====
  const BOSS_CUTSCENE = [
    {
      speaker: 'LAZARUS',
      title: 'MASTER OF TIME DUPLICATES',
      portrait: 'lazarus_boss',
      frame: 'idle_0',
      pose: 'idle_0',
      text: "So... the little 'Fated Five' finally dragged yourselves across the red dust of my Chronos Quarry. And look—you even brought the original Doggins right to my altar.",
    },
    {
      speaker: 'LAZARUS',
      title: 'ELDER TIMELINE COPY OF DOGGINS',
      portrait: 'lazarus_boss',
      frame: 'idle_1',
      pose: 'idle_1',
      text: "Surprised by the beard, boy? I am what happens when a Witchwarper stops playing hero, claims a desert asteroid rich in temporal ore, and bends EVERY fractured timeline to his will!",
    },
    {
      speaker: 'LAZARUS',
      title: 'ARMY OF WARPED ECHOES',
      portrait: 'lazarus_boss',
      frame: 'summon_cast',
      pose: 'summon_cast',
      shake: true,
      text: "Every Brute, Gunner, and Sorcerer you fought in these dunes was a broken echo of YOU—warped by my relic staff into something far stronger, hungrier, and obedient!",
    },
    {
      speaker: 'LAZARUS',
      title: 'SANCTUM OF THE SHATTERED SUN',
      portrait: 'lazarus_boss',
      frame: 'chrono_blast',
      pose: 'chrono_blast',
      shake: true,
      text: "Your timeline ends in this quarry! Echoes of Doggins—ERASE THE ORIGINAL AND HIS LITTLE FRIENDS!!",
    },
  ];

  const BOSS_PHASE2_CUTSCENE = [
    {
      speaker: 'LAZARUS',
      title: 'PHASE 2 · PARADOX OVERDRIVE',
      portrait: 'lazarus_boss',
      frame: 'hurt',
      pose: 'hurt',
      shake: true,
      text: "Impossible!! A young, half-trained version of me pushing back my temporal dominion?!",
    },
    {
      speaker: 'LAZARUS',
      title: 'MASTER OF TIME DUPLICATES',
      portrait: 'lazarus_boss',
      frame: 'summon_cast',
      pose: 'summon_cast',
      shake: true,
      text: "Enough games! I'll crack this entire desert moon wide open—TIMELINE PARADOX OVERDRIVE!! ARISE, MY ECHOES!!",
    },
  ];

  const BOSS_DEFEAT_CUTSCENE = [
    {
      speaker: 'LAZARUS',
      title: 'RELIC STAFF SHATTERED',
      portrait: 'lazarus_boss',
      frame: 'hurt',
      pose: 'hurt',
      text: "No... my temporal ore... my fractured echoes... they're all collapsing back into desert dust...",
    },
    {
      speaker: 'LAZARUS',
      title: 'TIMELINE COLLAPSE',
      portrait: 'lazarus_boss',
      frame: 'ko',
      pose: 'ko',
      thud: true,
      cheerHeroes: true,
      text: "Hmph... maybe the younger copy had a trick left after all... (Lazarus drops to his knees, defeated!)",
    },
  ];

  window.FATED_LEVELS.level2 = {
    id: 'level2',
    code: 'STAGE 2',
    name: 'THE CHRONOS QUARRY TEMPLE',
    subtitle: 'Desert Asteroid Mining Temple · Lazarus, Master of Time Duplicates',
    stageWidth: STAGE_WIDTH,
    zoneHallwayX: ZONE_CATACOMBS_X,
    bossArenaX: BOSS_ARENA_X,
    bossKind: 'lazarus',
    bossNameP1: 'LAZARUS',
    bossNameP2: 'LAZARUS · PARADOX',
    victorySlamSub: 'LAZARUS DEFEATED',
    victoryEyebrow: 'STAGE 2 · THE CHRONOS QUARRY TEMPLE LIBERATED',
    victorySubtitle: 'LAZARUS & HIS WARPED TIME DUPLICATES DEFEATED!',
    stageTrack: 'stage2',
    bossTrack1: 'lazarus1',
    bossTrack2: 'lazarus2',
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
