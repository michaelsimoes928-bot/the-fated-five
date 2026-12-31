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
        subtitle: 'ASTEROID QUARRY SURFACE',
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

  // ===== DESERT ASTEROID SKY, DUNES & FLOATING ROCKS =====
  function drawDesertAsteroidSky(ctx, W, skyH, cameraX, worldTime, sunScreenX, sunScreenY, sunR, bossEnraged) {
    const sky = ctx.createLinearGradient(0, 0, 0, skyH);
    sky.addColorStop(0, '#090712');
    sky.addColorStop(0.48, bossEnraged ? '#241122' : '#1c1224');
    sky.addColorStop(0.82, bossEnraged ? '#4a1d1f' : '#4a251c');
    sky.addColorStop(1, bossEnraged ? '#78321e' : '#7c3f24');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, skyH);

    // Warm desert-nebula horizon haze
    const haze = ctx.createRadialGradient(sunScreenX, sunScreenY + 24, 18, sunScreenX, sunScreenY + 18, 340);
    haze.addColorStop(0, bossEnraged ? 'rgba(56, 189, 248, 0.28)' : 'rgba(245, 158, 11, 0.28)');
    haze.addColorStop(0.5, 'rgba(180, 83, 9, 0.14)');
    haze.addColorStop(1, 'rgba(15, 10, 20, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, W, skyH);

    // Crisp stars in upper cosmic void
    for (const s of stars) {
      const sx = ((s.x - cameraX * 0.08) % W + W) % W;
      const alpha = 0.35 + 0.55 * Math.sin(worldTime * 2.0 + s.phase);
      ctx.globalAlpha = Math.max(0.12, alpha);
      ctx.fillStyle = s.tint;
      ctx.fillRect(Math.floor(sx), s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    // Giant cracked desert ringed planet / shattered moon in the sky
    ctx.save();
    // Back dust ring
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.36)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(sunScreenX, sunScreenY + 3, sunR * 1.85, sunR * 0.34, -0.18, Math.PI, Math.PI * 2);
    ctx.stroke();

    const pg = ctx.createRadialGradient(sunScreenX - sunR * 0.32, sunScreenY - sunR * 0.28, sunR * 0.15, sunScreenX, sunScreenY, sunR);
    pg.addColorStop(0, '#fed7aa');
    pg.addColorStop(0.42, '#c2612c');
    pg.addColorStop(0.82, '#6b271a');
    pg.addColorStop(1, '#261014');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(sunScreenX, sunScreenY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Asteroid craters & glowing temporal fracture line across the desert moon
    ctx.fillStyle = 'rgba(38, 16, 20, 0.35)';
    ctx.beginPath();
    ctx.arc(sunScreenX - sunR * 0.28, sunScreenY + sunR * 0.12, sunR * 0.2, 0, Math.PI * 2);
    ctx.arc(sunScreenX + sunR * 0.26, sunScreenY - sunR * 0.22, sunR * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = bossEnraged ? '#38bdf8' : '#67e8f9';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.72 + 0.25 * Math.sin(worldTime * 4);
    ctx.beginPath();
    ctx.moveTo(sunScreenX - sunR * 0.65, sunScreenY + sunR * 0.22);
    ctx.lineTo(sunScreenX - sunR * 0.12, sunScreenY - sunR * 0.04);
    ctx.lineTo(sunScreenX + sunR * 0.18, sunScreenY + sunR * 0.14);
    ctx.lineTo(sunScreenX + sunR * 0.68, sunScreenY - sunR * 0.24);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Front dust ring
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.56)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(sunScreenX, sunScreenY + 3, sunR * 1.85, sunR * 0.34, -0.18, 0, Math.PI);
    ctx.stroke();
    ctx.restore();

    // Floating fractured sandstone asteroid chunks in low-G sky
    for (const r of floatingRocks) {
      const rx = ((r.x - cameraX * 0.22) % (W + 240) + (W + 240)) % (W + 240) - 120;
      const ry = r.y + Math.sin(worldTime * 1.3 + r.phase) * 5.5;
      ctx.save();
      ctx.fillStyle = '#4b2a22';
      ctx.strokeStyle = '#9a5432';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rx - r.rx, ry);
      ctx.lineTo(rx - r.rx * 0.5, ry - r.ry);
      ctx.lineTo(rx + r.rx * 0.6, ry - r.ry * 0.75);
      ctx.lineTo(rx + r.rx, ry + r.ry * 0.2);
      ctx.lineTo(rx + r.rx * 0.3, ry + r.ry);
      ctx.lineTo(rx - r.rx * 0.65, ry + r.ry * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (r.hasCrystal) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(rx - 2, ry - r.ry + 2);
        ctx.lineTo(rx + 2, ry - r.ry - 9);
        ctx.lineTo(rx + 6, ry - r.ry + 3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Sweeping distant red-sand desert dunes & stepped mesas + mining silhouettes
    ctx.save();
    ctx.fillStyle = '#2d1717';
    ctx.beginPath();
    ctx.moveTo(0, skyH);
    for (let sx = 0; sx <= W + 80; sx += 80) {
      const wx = sx + cameraX * 0.16;
      const duneH = 54 + Math.sin(wx * 0.0042) * 24 + Math.cos(wx * 0.0095) * 12;
      ctx.lineTo(sx, skyH - duneH);
    }
    ctx.lineTo(W, skyH);
    ctx.closePath();
    ctx.fill();

    // Mid-distance jagged sandstone canyon mesas & distant temple pyramids
    ctx.fillStyle = '#47231b';
    for (let i = 0; i < 12; i++) {
      const mx = ((i * 220 - cameraX * 0.28) % (W + 320) + (W + 320)) % (W + 320) - 160;
      const mw = 92 + (i % 3) * 34;
      const mh = 56 + (i % 4) * 20;
      if (i % 3 === 0) {
        // Stepped desert temple ziggurat silhouette
        ctx.fillRect(mx, skyH - mh * 0.45, mw, mh * 0.45);
        ctx.fillRect(mx + 14, skyH - mh * 0.78, mw - 28, mh * 0.35);
        ctx.fillRect(mx + 28, skyH - mh, mw - 56, mh * 0.26);
        // Glowing cyan-gold altar slit
        ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.fillRect(mx + mw * 0.5 - 3, skyH - mh + 4, 6, 12);
        ctx.fillStyle = '#47231b';
      } else {
        // Flat-top desert mesa with mining derrick crane
        ctx.beginPath();
        ctx.moveTo(mx, skyH);
        ctx.lineTo(mx + 16, skyH - mh);
        ctx.lineTo(mx + mw - 18, skyH - mh);
        ctx.lineTo(mx + mw, skyH);
        ctx.closePath();
        ctx.fill();
        if (i % 2 === 1) {
          ctx.strokeStyle = '#7c4128';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.5, skyH - mh);
          ctx.lineTo(mx + mw * 0.5, skyH - mh - 36);
          ctx.lineTo(mx + mw * 0.5 + 34, skyH - mh - 26);
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.fillRect(mx + mw * 0.5 + 31, skyH - mh - 26, 4, 4);
          ctx.fillStyle = '#47231b';
        }
      }
    }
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
    // Low weathered sandstone & rusted-bronze quarry parapet wall (lets pixel-art obelisks, drills, and rifts stand out crisply!)
    const wallTop = LANE_MIN_Y - 88;
    const wg = ctx.createLinearGradient(0, wallTop, 0, LANE_MIN_Y);
    wg.addColorStop(0, '#6a3824');
    wg.addColorStop(0.45, '#46251c');
    wg.addColorStop(1, '#261517');
    ctx.fillStyle = wg;
    ctx.fillRect(0, wallTop, ZONE_CATACOMBS_X, LANE_MIN_Y - wallTop);

    // Carved sandstone ashlar block masonry lines on parapet
    ctx.strokeStyle = 'rgba(20, 10, 12, 0.42)';
    ctx.lineWidth = 1.5;
    for (let by = wallTop + 22; by < LANE_MIN_Y - 10; by += 22) {
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.lineTo(ZONE_CATACOMBS_X, by);
      ctx.stroke();
    }
    for (let bx = 0; bx < ZONE_CATACOMBS_X; bx += 64) {
      ctx.beginPath();
      ctx.moveTo(bx, wallTop);
      ctx.lineTo(bx, wallTop + 22);
      ctx.moveTo(bx + 32, wallTop + 22);
      ctx.lineTo(bx + 32, wallTop + 44);
      ctx.moveTo(bx, wallTop + 44);
      ctx.lineTo(bx, LANE_MIN_Y - 8);
      ctx.stroke();
    }

    // Top sandstone bevel cap + subtle bronze energy strip
    ctx.fillStyle = '#b46c3c';
    ctx.fillRect(0, wallTop, ZONE_CATACOMBS_X, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, wallTop + 7, ZONE_CATACOMBS_X, 2);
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

    // Low symmetrical desert-temple colonnade parapet framing the open starry sky & pixel-art props
    ctx.fillStyle = '#2d1818';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y - 62, STAGE_WIDTH - BOSS_ARENA_X, 62);
    ctx.fillStyle = bossEnraged ? '#38bdf8' : '#f59e0b';
    ctx.fillRect(BOSS_ARENA_X, LANE_MIN_Y - 64, STAGE_WIDTH - BOSS_ARENA_X, 4);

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
