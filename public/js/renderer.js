// Crisp HiDPI cel-shaded articulated character renderer for The Fated Five
// Multi-phase animations: idle, walk/run, jump (rise/apex/fall/land), attack1, attack2, special, hurt, ko.
// Doggins renders strictly SOLO on idle/walk/jump/hurt/ko; temporal duplicates appear ONLY when attacking.
(function () {
  const INK = '#121626';

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function attackCurve(p) {
    if (p < 0.22) {
      return -Math.sin((p / 0.22) * Math.PI * 0.5) * 0.45;
    }
    if (p < 0.52) {
      const k = (p - 0.22) / 0.3;
      return -0.45 + easeOutBack(k) * 1.45;
    }
    const r = (p - 0.52) / 0.48;
    return 1 - r * r;
  }

  function capsule(ctx, x1, y1, x2, y2, w, fill, stroke = INK, lw = 2.4) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w + lw * 2;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.restore();
  }

  function oval(ctx, x, y, rx, ry, fill, stroke = INK, lw = 2.4, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.restore();
  }

  function roundBox(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2.4) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.restore();
  }

  function poly(ctx, pts, fill, stroke = INK, lw = 2.4) {
    ctx.save();
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDizzyStars(ctx, cx, cy, t) {
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + (i * Math.PI * 2) / 3;
      const sx = cx + Math.cos(a) * 18;
      const sy = cy + Math.sin(a) * 6;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 6 + i);
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#e0f2fe';
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const ra = (k * Math.PI) / 2;
        ctx.lineTo(Math.cos(ra) * 5.5, Math.sin(ra) * 5.5);
        ctx.lineTo(Math.cos(ra + Math.PI / 4) * 2, Math.sin(ra + Math.PI / 4) * 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSlashSmear(ctx, x, y, r, startA, endA, color, alpha = 0.85, width = 10) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, y, r, startA, endA);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, width * 0.35);
    ctx.beginPath();
    ctx.arc(x, y, r, startA + (endA - startA) * 0.15, endA);
    ctx.stroke();
    ctx.restore();
  }

  // Computes jump kinematics helper: rising (+1 -> 0) vs falling (0 -> -1)
  function jumpPhase(pose) {
    if (!pose.air) return { rising: 0, falling: 0, airAmount: 0 };
    const normVz = Math.max(-1, Math.min(1, (pose.vz || 0) / 520));
    return {
      rising: Math.max(0, normVz),
      falling: Math.max(0, -normVz),
      airAmount: 1,
    };
  }

  // =========================================================================
  // 1. SPREE — Unitar Solarian (Centaur in purple/gold armor + unicorn horn)
  // =========================================================================
  function drawSpree(ctx, pose) {
    const { state, p, walk, t, air } = pose;
    const jp = jumpPhase(pose);
    const atk = state === 'attack1' || state === 'attack2' || state === 'special' ? attackCurve(p) : 0;

    if (state === 'ko') {
      const fall = Math.min(1, p * 3.5);
      ctx.save();
      ctx.translate(0, -14 * (1 - fall));
      ctx.rotate(fall * 0.12);
      oval(ctx, -12, -16, 34, 14, '#7c4a32');
      roundBox(ctx, -32, -26, 36, 14, 6, '#7c53a8');
      capsule(ctx, -34, -8, -44, -4, 7, '#633925');
      capsule(ctx, -18, -6, -8, -3, 7, '#7c4a32');
      capsule(ctx, 10, -8, 22, -3, 7, '#7c4a32');
      roundBox(ctx, 12, -26, 20, 18, 6, '#7c53a8');
      oval(ctx, 36, -14, 11, 10, '#f3c19d');
      oval(ctx, 31, -20, 9, 6, '#5c341d');
      poly(ctx, [[44, -18], [60, -14], [44, -11]], '#fef08a', '#d97706', 1.8);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(37, -15); ctx.lineTo(41, -11);
      ctx.moveTo(41, -15); ctx.lineTo(37, -11);
      ctx.stroke();
      drawDizzyStars(ctx, 38, -34, t);
      ctx.restore();
      return;
    }

    const breathe = Math.sin(t * 4.5);
    let bodyY = -44;
    let bodyTilt = 0;
    let rearAngle = 0;
    let fl = 0, fr = 0, bl = 0, br = 0;

    if (state === 'attack1') {
      bodyY = -44 - Math.max(0, atk) * 3;
      bodyTilt = atk * 0.09;
      fr = -atk * 0.45;
      fl = atk * 0.25;
      br = atk * 0.25;
    } else if (state === 'attack2') {
      const gallop = p * Math.PI * 5;
      bodyY = -47 - Math.abs(Math.sin(gallop)) * 7;
      bodyTilt = 0.16 * clamp01(atk + 0.3);
      fl = -0.65 * clamp01(atk + 0.3);
      fr = -0.4 * clamp01(atk + 0.3);
      bl = 0.7 * clamp01(atk + 0.3);
      br = 0.5 * clamp01(atk + 0.3);
    } else if (state === 'special') {
      const rear = Math.sin(clamp01(p) * Math.PI);
      rearAngle = -0.34 * rear;
      bodyY = -48 - rear * 12;
      fl = -0.95 * rear;
      fr = -0.75 * rear;
      bl = 0.25 * rear;
      br = 0.1 * rear;
    } else if (state === 'hurt') {
      rearAngle = -0.22;
      bodyY = -46;
      fl = -0.5; fr = -0.35;
    } else if (air) {
      // Dynamic soaring centaur leap: front hooves tucked on rise, reaching forward on descent!
      bodyY = -47;
      bodyTilt = -0.22 * jp.rising + 0.18 * jp.falling;
      fl = -0.85 * jp.rising - 0.35 * jp.falling;
      fr = -0.65 * jp.rising - 0.15 * jp.falling;
      bl = 0.75 * jp.rising + 0.45 * jp.falling;
      br = 0.55 * jp.rising + 0.25 * jp.falling;
    } else if (state === 'walk') {
      bodyY = -45 - Math.abs(Math.sin(walk)) * 6;
      bodyTilt = Math.sin(walk) * 0.06;
      fl = Math.sin(walk) * 0.55;
      br = Math.sin(walk) * 0.5;
      fr = Math.sin(walk + Math.PI) * 0.55;
      bl = Math.sin(walk + Math.PI) * 0.5;
    } else {
      bodyY = -44 + breathe * 1.3;
    }

    const drawHorseLeg = (hx, hy, ang, col, hoofCol = '#2a1b18') => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      const tuck = air ? 0.85 : 1;
      const kneeX = Math.sin(ang * 0.7) * 5 + (air ? 5 * jp.rising : 0);
      const kneeY = 19 * tuck;
      const footX = kneeX - Math.abs(ang) * 4 - (air ? 7 * jp.rising : 0);
      const footY = 39 * tuck;
      capsule(ctx, 0, 0, kneeX, kneeY, 9.5, col);
      capsule(ctx, kneeX, kneeY, footX, footY - 4, 7.5, col);
      capsule(ctx, kneeX, kneeY + 2, footX, footY - 9, 8.2, '#7c53a8', INK, 1.8);
      roundBox(ctx, footX - 5.5, footY - 6, 11.5, 7, 2.5, hoofCol);
      ctx.restore();
    };

    ctx.save();
    ctx.translate(0, bodyY);
    ctx.rotate(bodyTilt + rearAngle);

    // Flowing tail (streams down on jump rise, lifts on fall)
    const tailWag = Math.sin(t * 7 + walk) * 7 + (air ? (jp.rising * 14 - jp.falling * 14) : 0);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-34, -4);
    ctx.quadraticCurveTo(-54, 4 + tailWag * 0.5, -52, 22 + tailWag);
    ctx.quadraticCurveTo(-40, 18, -32, 4);
    ctx.closePath();
    ctx.fillStyle = '#5a2d1b';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    drawHorseLeg(-22, 6, bl, '#5e3522');
    drawHorseLeg(16, 6, fl, '#5e3522');

    oval(ctx, -4, 0, 32, 16, '#8c5338');
    oval(ctx, -4, 7, 26, 7, '#6e3f28', INK, 0);
    roundBox(ctx, -26, -15, 42, 20, 8, '#7c53a8');
    ctx.strokeStyle = '#f6c656';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-23, -12, 36, 14, 6);
    ctx.stroke();

    drawHorseLeg(-17, 7, br, '#8c5338');
    drawHorseLeg(21, 7, fr, '#8c5338');

    ctx.save();
    ctx.translate(16, -12);
    const torsoLean = state === 'attack2' ? 0.24 : state === 'attack1' ? atk * 0.2 : state === 'hurt' ? -0.25 : air ? -0.1 * jp.rising + 0.1 * jp.falling : 0.04;
    ctx.rotate(torsoLean);

    const backArmAng = state === 'attack1' ? -0.9 + atk * 0.5
      : state === 'attack2' ? -0.8
      : state === 'special' ? -1.45
      : state === 'hurt' ? -1.1
      : air ? -1.15 * jp.rising - 0.55 * jp.falling
      : -0.2 + Math.sin(walk) * 0.35;
    ctx.save();
    ctx.translate(2, -26);
    ctx.rotate(backArmAng);
    capsule(ctx, 0, 0, 16, 10, 7.5, '#6b4696');
    oval(ctx, 20, 12, 6, 5.5, '#f3c19d');
    ctx.restore();

    poly(ctx, [[-12, -32], [12, -32], [9, 2], [-10, 2]], '#7c53a8');
    oval(ctx, 2, -20, 5.5, 5.5, '#f6c656', '#92400e', 1.5);
    roundBox(ctx, -11, -3, 21, 6, 2, '#f6c656');

    ctx.save();
    ctx.translate(2, -44);
    oval(ctx, -5, -2, 10, 10, '#5a321c');
    oval(ctx, 2, 0, 10.5, 11.5, '#f5c6a5');
    poly(ctx, [[-10, -5], [-4, -14], [8, -13], [11, -6], [2, -8]], '#6e3d22');
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 10;
    poly(ctx, [[5, -10], [22, -27], [11, -5]], '#fef08a', '#b45309', 1.8);
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.fillRect(4, -3, 3, 3.5);
    ctx.fillRect(10, -3, 2.5, 3.5);
    ctx.strokeStyle = '#5a321c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -5.5); ctx.lineTo(8, -4.5);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(-3, -27);
    let fistX = 14, fistY = 14;
    if (state === 'attack1') {
      fistX = 8 + atk * 36;
      fistY = 10 - atk * 12;
    } else if (state === 'attack2') {
      fistX = 14 + clamp01(atk + 0.3) * 34;
      fistY = 2;
    } else if (state === 'special') {
      fistX = 24;
      fistY = -8;
    } else if (state === 'hurt') {
      fistX = -6;
      fistY = -6;
    } else if (air) {
      fistX = 16;
      fistY = -12 * jp.rising - 2 * jp.falling;
    } else if (state === 'walk') {
      fistX = 12 - Math.sin(walk) * 9;
      fistY = 12 + Math.cos(walk) * 4;
    }
    capsule(ctx, 0, 0, fistX * 0.55, fistY * 0.55 + 4, 8.5, '#8b5fbf');
    capsule(ctx, fistX * 0.55, fistY * 0.55 + 4, fistX, fistY, 8, '#f6c656');
    oval(ctx, -1, -2, 10, 7.5, '#9d72d1', INK, 2.2);
    oval(ctx, -1, -2, 5, 3.5, '#f6c656', INK, 0);

    if (state === 'attack1' && p > 0.16 && p < 0.78) {
      ctx.save();
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 18;
      oval(ctx, fistX + 6, fistY, 13, 13, 'rgba(254, 240, 138, 0.92)', '#f59e0b', 2);
      oval(ctx, fistX + 6, fistY, 6, 6, '#ffffff', INK, 0);
      ctx.restore();
    } else if (state === 'attack2' && p > 0.12 && p < 0.85) {
      ctx.save();
      ctx.translate(fistX + 10, fistY);
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + t * 12;
        const r = i % 2 === 0 ? 28 : 10;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      oval(ctx, 0, 0, 9, 9, '#ffffff', INK, 0);
      ctx.restore();
    } else if (state === 'special' && p > 0.1 && p < 0.9) {
      const bhR = 14 + Math.sin(p * Math.PI) * 18;
      ctx.save();
      ctx.translate(fistX + 24, fistY - 4);
      const g = ctx.createRadialGradient(0, 0, bhR * 0.3, 0, 0, bhR * 1.7);
      g.addColorStop(0, '#05020b');
      g.addColorStop(0.5, '#9333ea');
      g.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, bhR * 1.7, 0, Math.PI * 2);
      ctx.fill();
      oval(ctx, 0, 0, bhR * 0.45, bhR * 0.45, '#000000', '#e9d5ff', 2);
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 2. DOGGINS — Witchwarper (STRICTLY SOLO unless attacking!)
  // =========================================================================
  function drawDogginsBody(ctx, pose, ghostStyle = null) {
    const { state, p, walk, t, air } = pose;
    const jp = jumpPhase(pose);
    const atk = state === 'attack1' || state === 'attack2' || state === 'special' ? attackCurve(p) : 0;

    ctx.save();
    if (ghostStyle) {
      ctx.globalAlpha = ghostStyle.alpha;
    }

    const palette = ghostStyle
      ? {
          coat: ghostStyle.fill,
          coatDark: ghostStyle.dark,
          skin: ghostStyle.hi,
          hair: ghostStyle.dark,
          blade: '#ffffff',
          ink: ghostStyle.stroke,
          trim: ghostStyle.hi,
        }
      : {
          coat: '#3d3345',
          coatDark: '#261f2e',
          skin: '#f2c2a2',
          hair: '#2b1e1b',
          blade: '#c7f0ff',
          ink: INK,
          trim: '#9d72d1',
        };

    if (state === 'ko' && !ghostStyle) {
      ctx.save();
      ctx.translate(0, -10);
      oval(ctx, 0, 2, 42, 10, 'rgba(139, 92, 246, 0.28)', INK, 0);
      capsule(ctx, -34, -2, -10, -4, 9, palette.coatDark);
      roundBox(ctx, -14, -13, 30, 14, 5, palette.coat);
      oval(ctx, 26, -8, 11, 10, palette.skin);
      poly(ctx, [[16, -15], [26, -20], [36, -14], [34, -6], [24, -11]], palette.hair);
      drawDizzyStars(ctx, 26, -26, t);
      ctx.restore();
      ctx.restore();
      return;
    }

    const breathe = Math.sin(t * 5);
    let hipY = -42;
    let lean = 0.06;
    let lLeg = -0.16, rLeg = 0.18;

    if (state === 'attack1') {
      hipY = -41;
      lean = 0.12 + atk * 0.25;
      lLeg = -0.35 - atk * 0.2;
      rLeg = 0.42 + atk * 0.25;
    } else if (state === 'attack2') {
      hipY = -40;
      lean = -0.05 + clamp01(p * 3) * 0.12;
      lLeg = -0.38;
      rLeg = 0.42;
    } else if (state === 'special') {
      hipY = -44 - Math.sin(clamp01(p) * Math.PI) * 8;
      lean = 0.06;
      lLeg = -0.35;
      rLeg = 0.35;
    } else if (state === 'hurt') {
      hipY = -42;
      lean = -0.3;
      lLeg = 0.3;
      rLeg = -0.25;
    } else if (air) {
      // Agile acrobatic rogue jump: knee tucked high on rise, landing brace on fall!
      hipY = -46;
      lean = 0.24 * jp.rising + 0.08 * jp.falling;
      lLeg = -0.82 * jp.rising - 0.3 * jp.falling;
      rLeg = 0.65 * jp.rising + 0.35 * jp.falling;
    } else if (state === 'walk') {
      hipY = -43 - Math.abs(Math.sin(walk)) * 7;
      lean = 0.28;
      lLeg = Math.sin(walk) * 0.72;
      rLeg = Math.sin(walk + Math.PI) * 0.72;
    } else {
      hipY = -42 + breathe * 1.4;
    }

    const drawLeg = (lx, ang, col, kneeBend = 0) => {
      ctx.save();
      ctx.translate(lx, hipY + 4);
      ctx.rotate(ang);
      const kneeX = Math.sin(ang) * 4 + 3 + kneeBend * 8;
      const kneeY = 18 - kneeBend * 5;
      const footX = kneeX - 2 - kneeBend * 10;
      const footY = 38 - kneeBend * 11;
      capsule(ctx, 0, 0, kneeX, kneeY, 9, col, palette.ink, 2.2);
      capsule(ctx, kneeX, kneeY, footX, footY - 4, 8, palette.coatDark, palette.ink, 2.2);
      roundBox(ctx, footX - 5, footY - 7, 15, 8, 3, '#1e1b29', palette.ink, 2);
      ctx.restore();
    };

    const drawDagger = (dx, dy, ang, glowColor) => {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(ang);
      if (glowColor) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 10;
      }
      poly(ctx, [[0, -3], [22, 0], [0, 3.5]], palette.blade, palette.ink, 1.8);
      roundBox(ctx, -6, -2.5, 7, 5, 1.5, '#b45309', palette.ink, 1.5);
      ctx.restore();
    };

    drawLeg(-5, lLeg, palette.coatDark, air ? jp.rising * 0.9 : 0);

    // Fluttering coattails (billow up on fall, trail down on rise)
    const coatSway = air ? -16 - jp.falling * 10 : state === 'walk' ? -18 + Math.sin(walk * 2) * 4 : Math.sin(t * 4) * 3;
    const coatLift = air ? (jp.rising * 10 - jp.falling * 14) : 0;
    poly(
      ctx,
      [[-10, hipY - 4], [8, hipY - 4], [4 + coatSway * 0.4, hipY + 22 + coatLift], [-18 + coatSway, hipY + 20 + coatLift]],
      palette.coatDark,
      palette.ink,
      2.2
    );

    drawLeg(5, rLeg, palette.coat, air ? jp.rising * 0.45 : 0);

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);

    // Back arm + dagger
    ctx.save();
    ctx.translate(4, -26);
    let bArmX = 16, bArmY = 12, bDagA = 0.25;
    if (state === 'attack1') {
      bArmX = 10 + atk * 26;
      bArmY = 4 - atk * 18;
      bDagA = -0.3 + atk * 0.6;
    } else if (state === 'attack2') {
      bArmX = 24; bArmY = -4;
    } else if (state === 'special') {
      bArmX = 24; bArmY = -12; bDagA = -0.4;
    } else if (air) {
      bArmX = -16;
      bArmY = -6 * jp.rising - 10 * jp.falling;
      bDagA = 2.6;
    } else if (state === 'walk') {
      bArmX = -14 + Math.sin(walk) * 14;
      bArmY = 10;
      bDagA = 2.4;
    }
    capsule(ctx, 0, 0, bArmX, bArmY, 7.5, palette.coatDark, palette.ink, 2);
    if (state !== 'attack2') {
      drawDagger(bArmX + 2, bArmY, bDagA, ghostStyle ? ghostStyle.stroke : '#38bdf8');
    }
    ctx.restore();

    poly(ctx, [[-12, -32], [12, -32], [10, 4], [-10, 4]], palette.coat, palette.ink, 2.3);
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, -30); ctx.lineTo(8, 1);
    ctx.stroke();
    roundBox(ctx, -11, -2, 22, 6, 2, '#5c4338', palette.ink, 1.8);

    ctx.save();
    ctx.translate(2, -45);
    oval(ctx, 0, 0, 11.5, 12, palette.skin, palette.ink, 2.3);
    poly(
      ctx,
      [[-13, -2], [-12, -13], [-2, -17], [11, -14], [14, -5], [8, -8], [2, -6], [-5, -9], [-10, -2]],
      palette.hair,
      palette.ink,
      2.2
    );
    ctx.fillStyle = ghostStyle ? '#ffffff' : INK;
    ctx.fillRect(3, -3, 3, 4);
    ctx.fillRect(9, -3, 2.8, 4);
    ctx.restore();

    ctx.save();
    ctx.translate(-5, -26);
    let fArmX = 14, fArmY = 14, fDagA = 0.55;
    if (state === 'attack1') {
      fArmX = 12 + atk * 32;
      fArmY = 10 - atk * 14;
      fDagA = -0.15 + atk * 0.9;
    } else if (state === 'attack2') {
      fArmX = 28; fArmY = -2;
    } else if (state === 'special') {
      fArmX = -14; fArmY = -12; fDagA = -2.4;
    } else if (state === 'hurt') {
      fArmX = -8; fArmY = -4;
    } else if (air) {
      fArmX = 18;
      fArmY = -10 * jp.rising - 4 * jp.falling;
      fDagA = -0.45;
    } else if (state === 'walk') {
      fArmX = 16 - Math.sin(walk) * 14;
      fArmY = 8;
      fDagA = 0.4;
    }
    capsule(ctx, 0, 0, fArmX, fArmY, 8, palette.coat, palette.ink, 2.2);
    oval(ctx, fArmX, fArmY, 4.5, 4.5, palette.skin, palette.ink, 1.8);

    if (state !== 'attack2') {
      drawDagger(fArmX + 2, fArmY, fDagA, ghostStyle ? ghostStyle.stroke : '#a855f7');
    } else if (!ghostStyle && p > 0.1 && p < 0.85) {
      ctx.save();
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 18;
      oval(ctx, fArmX + 10, fArmY, 11, 11, '#ffffff', '#c084fc', 3);
      ctx.fillStyle = 'rgba(196, 181, 253, 0.85)';
      ctx.fillRect(fArmX + 12, fArmY - 6, 48 * Math.sin(p * Math.PI), 12);
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  function drawDoggins(ctx, pose) {
    const { state, p } = pose;

    // Doggins duplicates appear STRICTLY when attacking!
    if (state === 'attack1') {
      const vis = Math.sin(clamp01(p) * Math.PI);
      if (vis > 0.05) {
        ctx.save();
        ctx.translate(-34 * vis, -2);
        drawDogginsBody(ctx, { ...pose, p: clamp01(p - 0.08) }, {
          alpha: 0.62 * vis,
          fill: '#38bdf8',
          dark: '#0284c7',
          hi: '#e0f2fe',
          stroke: '#0ea5e9',
        });
        ctx.restore();

        ctx.save();
        ctx.translate(34 * vis, 2);
        drawDogginsBody(ctx, { ...pose, p: clamp01(p + 0.06) }, {
          alpha: 0.68 * vis,
          fill: '#a855f7',
          dark: '#6b21a8',
          hi: '#f3e8ff',
          stroke: '#c084fc',
        });
        ctx.restore();
      }
      drawDogginsBody(ctx, pose, null);
      if (p > 0.16 && p < 0.72) {
        drawSlashSmear(ctx, 26, -54, 42, -1.1, 0.9, '#38bdf8', 0.85, 8);
        drawSlashSmear(ctx, 44, -50, 38, -0.9, 1.0, '#c084fc', 0.75, 7);
      }
      return;
    }

    if (state === 'special') {
      const fan = Math.sin(clamp01(p) * Math.PI);
      const offsets = [
        { dx: -52, dy: -8, fill: '#38bdf8', dark: '#0369a1', hi: '#e0f2fe', stroke: '#38bdf8' },
        { dx: -24, dy: -18, fill: '#a855f7', dark: '#6b21a8', hi: '#f3e8ff', stroke: '#c084fc' },
        { dx: 26, dy: -16, fill: '#38bdf8', dark: '#0369a1', hi: '#e0f2fe', stroke: '#38bdf8' },
        { dx: 52, dy: -4, fill: '#a855f7', dark: '#6b21a8', hi: '#f3e8ff', stroke: '#c084fc' },
      ];
      offsets.forEach((o) => {
        ctx.save();
        ctx.translate(o.dx * fan, o.dy * fan);
        drawDogginsBody(ctx, pose, { ...o, alpha: 0.58 * fan });
        ctx.restore();
      });
      drawDogginsBody(ctx, pose, null);
      return;
    }

    // Idle, Walk/Run, Jump, Attack2, Hurt, KO -> SOLO DOGGINS ONLY!
    drawDogginsBody(ctx, pose, null);
  }

  // =========================================================================
  // 3. TJ — Gnoll Investigator (Trench coat, deerstalker hat, weighted bolas)
  // =========================================================================
  function drawTJ(ctx, pose) {
    const { state, p, walk, t, air } = pose;
    const jp = jumpPhase(pose);
    const atk = state === 'attack1' || state === 'attack2' || state === 'special' ? attackCurve(p) : 0;

    if (state === 'ko') {
      ctx.save();
      ctx.translate(0, -10);
      oval(ctx, -40, -6, 12, 6, '#9c734b');
      oval(ctx, -40, -9, 8, 5, '#b88b5a');
      roundBox(ctx, -26, -15, 44, 15, 6, '#b58d60');
      oval(ctx, 26, -10, 12, 10, '#c29867');
      oval(ctx, 35, -7, 7, 5, '#594230');
      drawDizzyStars(ctx, 26, -28, t);
      ctx.restore();
      return;
    }

    const breathe = Math.sin(t * 4.2);
    let hipY = -43;
    let lean = 0.08;
    let lLeg = -0.15, rLeg = 0.18;

    if (state === 'attack1') {
      lean = 0.1 + atk * 0.22;
      lLeg = -0.35; rLeg = 0.45;
    } else if (state === 'attack2') {
      const low = Math.sin(clamp01(p) * Math.PI);
      hipY = -43 + low * 16;
      lean = 0.48 * low;
      lLeg = -0.7 * low;
      rLeg = 0.65 * low;
    } else if (state === 'special') {
      hipY = -45 - Math.sin(p * Math.PI) * 6;
      const spinScale = Math.cos(t * 26) >= 0 ? 1 : -1;
      ctx.scale(spinScale, 1);
      lLeg = -0.3; rLeg = 0.3;
    } else if (state === 'hurt') {
      lean = -0.28;
      lLeg = 0.25; rLeg = -0.3;
    } else if (air) {
      hipY = -47;
      lean = 0.15 * jp.rising - 0.08 * jp.falling;
      lLeg = -0.7 * jp.rising - 0.25 * jp.falling;
      rLeg = 0.55 * jp.rising + 0.35 * jp.falling;
    } else if (state === 'walk') {
      hipY = -44 - Math.abs(Math.sin(walk)) * 6;
      lean = 0.14;
      lLeg = Math.sin(walk) * 0.62;
      rLeg = Math.sin(walk + Math.PI) * 0.62;
    } else {
      hipY = -43 + breathe * 1.4;
    }

    const drawLeg = (lx, ang, col) => {
      ctx.save();
      ctx.translate(lx, hipY + 4);
      ctx.rotate(ang);
      const tuck = air ? 1 - jp.rising * 0.2 : 1;
      capsule(ctx, 0, 0, 2, 18 * tuck, 9.5, col);
      capsule(ctx, 2, 18 * tuck, 0, 35 * tuck, 8.5, '#5e432c');
      roundBox(ctx, -6, 32 * tuck, 15, 8, 3, '#3b281a');
      ctx.restore();
    };

    const tailWag = Math.sin(t * 6 + walk) * 5 + (air ? jp.rising * 10 - jp.falling * 12 : 0);
    capsule(ctx, -10, hipY + 2, -28, hipY + 12 + tailWag, 7, '#a87d4f');

    drawLeg(-5, lLeg, '#543c29');
    drawLeg(6, rLeg, '#6e4e35');

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);

    // Coat flare billows out dramatically when falling from a jump!
    const coatFlare = air ? 6 + jp.falling * 8 : 0;
    poly(ctx, [[-14, -4], [14, -4], [18 + coatFlare, 22 - jp.falling * 6], [-18 - coatFlare, 22 - jp.falling * 6]], '#b58d60');
    poly(ctx, [[-13, -34], [13, -34], [14, 2], [-14, 2]], '#c79f70');
    poly(ctx, [[-3, -34], [7, -34], [3, -15]], '#f8fafc', INK, 1.6);
    poly(ctx, [[1, -32], [4, -32], [5, -17], [2, -14], [0, -17]], '#7f1d1d', INK, 1.4);
    poly(ctx, [[-8, -34], [-2, -34], [-4, -18], [-10, -24]], '#a37b4f', INK, 1.8);
    roundBox(ctx, -14, -4, 28, 6, 2, '#6e4b2b');
    roundBox(ctx, 1, -5, 6, 8, 1.5, '#f6c656', INK, 1.4);

    ctx.save();
    ctx.translate(2, -46);
    oval(ctx, -10, -11, 5.5, 7, '#a87d4f', INK, 2.2, -0.35);
    oval(ctx, 6, -12, 5.5, 7, '#c29867', INK, 2.2, 0.2);
    oval(ctx, 0, 0, 12, 11.5, '#c29867');
    oval(ctx, -5, 2, 2.2, 2, '#6e4b2b', INK, 0);
    oval(ctx, -8, -2, 1.8, 1.8, '#6e4b2b', INK, 0);
    oval(ctx, 11, 2, 8.5, 6, '#a87d4f');
    oval(ctx, 17.5, -0.5, 3.2, 2.6, '#271a14', INK, 0);
    ctx.fillStyle = INK;
    ctx.fillRect(5, -4.5, 3.2, 3.5);
    // Deerstalker hat lifts slightly on fall and pops up on hurt!
    const hatLift = state === 'hurt' ? -14 * Math.sin(p * Math.PI) : air ? -jp.falling * 5 : 0;
    ctx.save();
    ctx.translate(-1, -10 + hatLift);
    ctx.rotate(state === 'hurt' ? -0.35 : air ? -jp.falling * 0.12 : 0);
    oval(ctx, 0, 2, 16, 4.5, '#7c5838');
    ctx.beginPath();
    ctx.arc(0, 2, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#9c734b';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    roundBox(ctx, -3, -6, 6, 4, 1.5, '#5e4028', INK, 1.4);
    ctx.restore();
    ctx.restore();

    ctx.save();
    ctx.translate(-3, -27);
    let handX = 16, handY = 14;
    if (state === 'attack1') {
      handX = 10 + atk * 30;
      handY = 4 - atk * 18;
    } else if (state === 'attack2') {
      handX = 18 + atk * 26;
      handY = 22;
    } else if (state === 'special') {
      handX = 24;
      handY = 2;
    } else if (state === 'hurt') {
      handX = -6; handY = -10;
    } else if (air) {
      handX = 16;
      handY = -10 * jp.rising - 6 * jp.falling;
    } else if (state === 'walk') {
      handX = 14 - Math.sin(walk) * 11;
      handY = 12;
    }
    capsule(ctx, 0, 0, handX, handY, 8.5, '#c79f70');
    oval(ctx, handX, handY, 5, 4.5, '#a87d4f');

    if (state === 'idle' || state === 'walk') {
      const sway = Math.sin(t * 5) * 6;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.lineTo(handX + 8 + sway, handY + 18);
      ctx.moveTo(handX, handY);
      ctx.lineTo(handX - 4 - sway * 0.6, handY + 16);
      ctx.stroke();
      oval(ctx, handX + 8 + sway, handY + 19, 4.5, 4.5, '#64748b');
      oval(ctx, handX - 4 - sway * 0.6, handY + 17, 4.5, 4.5, '#64748b');
    } else if (state === 'attack2') {
      drawSlashSmear(ctx, handX + 16, handY + 4, 34, -0.4, 1.3, '#fbbf24', 0.9, 6);
      oval(ctx, handX + 44, handY + 12, 5, 5, '#94a3b8');
    } else if (state === 'special') {
      drawSlashSmear(ctx, 2, 8, 56, 0, Math.PI * 1.6, '#fde047', 0.9, 6);
      oval(ctx, 56, 6, 5.5, 5.5, '#cbd5e1');
      oval(ctx, -52, 10, 5.5, 5.5, '#cbd5e1');
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 4. BODIE — Turtle-Man Chef (Green turtle, shell, tall chef hat, wooden spoon)
  // =========================================================================
  function drawBodie(ctx, pose) {
    const { state, p, walk, t, air } = pose;
    const jp = jumpPhase(pose);
    const atk = state === 'attack1' || state === 'attack2' || state === 'special' ? attackCurve(p) : 0;

    if (state === 'hurt') {
      const bounce = Math.sin(p * Math.PI) * 6;
      ctx.save();
      ctx.translate(0, -24 - bounce);
      oval(ctx, 0, 0, 26, 20, '#855834');
      oval(ctx, 0, 12, 23, 8, '#e8d48b');
      ctx.strokeStyle = '#5c3a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -12); ctx.lineTo(14, -12);
      ctx.moveTo(-18, 0); ctx.lineTo(18, 0);
      ctx.moveTo(0, -18); ctx.lineTo(0, 8);
      ctx.stroke();
      oval(ctx, 13, 6, 7, 5, '#4ead48', INK, 1.8);
      ctx.fillStyle = INK;
      ctx.fillRect(14, 4, 2.5, 2.5);
      ctx.restore();
      return;
    }

    if (state === 'ko') {
      const kick = Math.sin(t * 14) * 4;
      ctx.save();
      ctx.translate(0, -14);
      oval(ctx, -4, 2, 26, 14, '#855834');
      oval(ctx, -4, -6, 22, 10, '#e8d48b');
      capsule(ctx, -20, -10, -28, -22 + kick, 7, '#4ead48');
      capsule(ctx, -8, -12, -12, -24 - kick, 7, '#4ead48');
      oval(ctx, 20, -6, 10, 9, '#4ead48');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(21, -8); ctx.lineTo(25, -4);
      ctx.moveTo(25, -8); ctx.lineTo(21, -4);
      ctx.stroke();
      oval(ctx, 40, 2, 10, 8, '#f8fafc');
      roundBox(ctx, 29, -4, 8, 12, 3, '#e2e8f0');
      drawDizzyStars(ctx, 18, -26, t);
      ctx.restore();
      return;
    }

    if (state === 'special') {
      const hover = 12 + Math.sin(t * 24) * 5;
      ctx.save();
      ctx.translate(0, -34 - hover);
      ctx.rotate(Math.sin(t * 32) * 0.18);
      oval(ctx, 0, 0, 28, 22, '#855834');
      oval(ctx, 0, 8, 26, 9, '#e8d48b');
      const bandX = Math.sin(t * 36) * 14;
      ctx.strokeStyle = '#5c3a1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bandX, -20); ctx.lineTo(bandX * 0.6, 12);
      ctx.moveTo(-bandX, -18); ctx.lineTo(-bandX * 0.6, 12);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = t * 18 + i * 2.1;
        ctx.strokeStyle = i % 2 === 0 ? '#4ade80' : '#bbf7d0';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(0, (i - 1) * 14, 42 + i * 6, 11, 0, a, a + 3.4);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const breathe = Math.sin(t * 4.2);
    let hipY = -36;
    let lean = 0.04;
    let lLeg = -0.1, rLeg = 0.14;

    if (state === 'attack1') {
      lean = -0.12 + atk * 0.28;
      hipY = -36 - Math.max(0, -atk) * 8;
    } else if (state === 'attack2') {
      const slam = Math.sin(clamp01(p) * Math.PI);
      hipY = -36 + slam * 10;
      lean = 0.22 * slam;
    } else if (air) {
      // Joyful turtle hop! Tucked kicking legs & floating chef hat!
      hipY = -41;
      lean = -0.1 * jp.rising + 0.14 * jp.falling;
      lLeg = -0.55 * jp.rising - 0.2 * jp.falling;
      rLeg = 0.55 * jp.rising + 0.25 * jp.falling;
    } else if (state === 'walk') {
      hipY = -37 - Math.abs(Math.sin(walk)) * 6;
      lean = Math.sin(walk) * 0.08;
      lLeg = Math.sin(walk) * 0.55;
      rLeg = Math.sin(walk + Math.PI) * 0.55;
    } else {
      hipY = -36 + breathe * 1.4;
    }

    const drawLeg = (lx, ang, col) => {
      ctx.save();
      ctx.translate(lx, hipY + 8);
      ctx.rotate(ang);
      const tuck = air ? 1 - jp.rising * 0.22 : 1;
      capsule(ctx, 0, 0, 1, 22 * tuck, 11, col);
      oval(ctx, 4, 24 * tuck, 9.5, 5.5, col);
      ctx.restore();
    };

    const drawSpoon = (sx, sy, ang) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      capsule(ctx, 0, 0, 0, -34, 5.5, '#9a5b2c');
      oval(ctx, 0, -40, 9.5, 12, '#b86f38');
      oval(ctx, -2, -41, 4, 6, '#d48d52', INK, 0);
      ctx.restore();
    };

    drawLeg(-7, lLeg, '#3b8c37');
    drawLeg(9, rLeg, '#4ead48');

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);

    oval(ctx, -10, -12, 22, 26, '#855834', INK, 2.5, -0.1);
    ctx.strokeStyle = '#5c3a1e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-26, -18); ctx.lineTo(-4, -18);
    ctx.moveTo(-28, -4); ctx.lineTo(-4, -4);
    ctx.stroke();

    oval(ctx, 5, -10, 16, 22, '#e8d48b');
    ctx.strokeStyle = '#b59d4f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -16); ctx.lineTo(17, -16);
    ctx.moveTo(-6, -6); ctx.lineTo(17, -6);
    ctx.moveTo(5, -26); ctx.lineTo(5, 8);
    ctx.stroke();

    ctx.save();
    ctx.translate(8, -40);
    oval(ctx, 0, 0, 13.5, 12.5, '#54bd4d');
    ctx.fillStyle = INK;
    oval(ctx, 4, -3, 2.2, 3, INK, INK, 0);
    oval(ctx, 10, -3, 2.2, 3, INK, INK, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4.5, -4.5, 1.3, 1.3);
    ctx.fillRect(10.5, -4.5, 1.3, 1.3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, 2, 5.5, 0.15, Math.PI * 0.72);
    ctx.stroke();

    // Tall Chef Hat floats up slightly while falling!
    const hatBob = Math.sin(walk * 2 + t * 4) * 1.5 - (air ? jp.falling * 6 : 0);
    ctx.save();
    ctx.translate(-1, -12 + hatBob);
    roundBox(ctx, -10, -6, 20, 9, 2.5, '#e2e8f0');
    oval(ctx, -7, -11, 8, 7.5, '#ffffff');
    oval(ctx, 7, -11, 8, 7.5, '#ffffff');
    oval(ctx, 0, -14, 10, 8.5, '#ffffff');
    ctx.restore();
    ctx.restore();

    ctx.save();
    ctx.translate(0, -22);
    let hx = 18, hy = 8, spAng = 0.15;
    if (state === 'attack1') {
      hx = 12 + atk * 18;
      hy = -14 + atk * 26;
      spAng = -0.85 + atk * 2.55;
    } else if (state === 'attack2') {
      hx = 20; hy = 18; spAng = 1.6;
    } else if (air) {
      hx = 16;
      hy = -8 * jp.rising - 2 * jp.falling;
      spAng = -0.5 * jp.rising + 0.35 * jp.falling;
    } else if (state === 'walk') {
      hx = 16 - Math.sin(walk) * 9;
      spAng = 0.15 - Math.sin(walk) * 0.35;
    }
    capsule(ctx, 0, 0, hx, hy, 9.5, '#54bd4d');
    oval(ctx, hx, hy, 5.5, 5, '#4ead48');
    drawSpoon(hx + 2, hy, spAng);

    if (state === 'attack1' && p > 0.22 && p < 0.7) {
      drawSlashSmear(ctx, 20, 4, 48, -1.4, 0.7, '#fef08a', 0.9, 10);
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 5. REMY — Halfling Marshal (Blue & gold coat, saber & flintlock pistol)
  // =========================================================================
  function drawRemy(ctx, pose) {
    const { state, p, walk, t, air } = pose;
    const jp = jumpPhase(pose);
    const atk = state === 'attack1' || state === 'attack2' || state === 'special' ? attackCurve(p) : 0;

    if (state === 'ko') {
      ctx.save();
      ctx.translate(0, -9);
      capsule(ctx, -28, -2, -8, -4, 7.5, '#2b3d63');
      roundBox(ctx, -10, -12, 24, 12, 4, '#243a66');
      oval(ctx, 22, -7, 10.5, 9.5, '#f6c9a8');
      poly(ctx, [[12, -13], [22, -18], [32, -13], [30, -5], [20, -10]], '#63371e');
      drawDizzyStars(ctx, 22, -24, t);
      ctx.restore();
      return;
    }

    const breathe = Math.sin(t * 4.8);
    let hipY = -34;
    let lean = 0.05;
    let lLeg = -0.14, rLeg = 0.16;

    if (state === 'attack1') {
      lean = 0.08 + atk * 0.26;
      lLeg = -0.4; rLeg = 0.45;
    } else if (state === 'attack2') {
      const recoil = p > 0.16 && p < 0.48 ? Math.sin(((p - 0.16) / 0.32) * Math.PI) : 0;
      lean = -0.18 * recoil;
      lLeg = -0.25; rLeg = 0.3;
    } else if (state === 'special') {
      lean = -0.04;
      lLeg = -0.32; rLeg = 0.32;
    } else if (state === 'hurt') {
      lean = -0.32;
      lLeg = 0.25; rLeg = -0.3;
    } else if (air) {
      // Heroic gunslinger leap!
      hipY = -39;
      lean = 0.2 * jp.rising - 0.1 * jp.falling;
      lLeg = -0.8 * jp.rising - 0.25 * jp.falling;
      rLeg = 0.65 * jp.rising + 0.35 * jp.falling;
    } else if (state === 'walk') {
      hipY = -35 - Math.abs(Math.sin(walk)) * 6.5;
      lean = 0.22;
      lLeg = Math.sin(walk) * 0.75;
      rLeg = Math.sin(walk + Math.PI) * 0.75;
    } else {
      hipY = -34 + breathe * 1.3;
    }

    if (state === 'special') {
      ctx.save();
      const pulse = 1 + Math.sin(t * 28) * 0.08;
      const g = ctx.createRadialGradient(0, -45, 8, 0, -45, 58 * pulse);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      g.addColorStop(0.55, 'rgba(245, 158, 11, 0.42)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -44, 48 * pulse, 54 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const drawLeg = (lx, ang, col) => {
      ctx.save();
      ctx.translate(lx, hipY + 3);
      ctx.rotate(ang);
      const tuck = air ? 1 - jp.rising * 0.22 : 1;
      capsule(ctx, 0, 0, 1, 14 * tuck, 7.5, col);
      capsule(ctx, 1, 14 * tuck, 0, 29 * tuck, 7.2, '#4a2e1d');
      roundBox(ctx, -5, 25 * tuck, 13, 7, 2.5, '#3b2214');
      ctx.restore();
    };

    const drawPistol = (px, py, ang, flash = false) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      roundBox(ctx, -3, -2, 6, 9, 2, '#784421', INK, 1.6);
      roundBox(ctx, -1, -5, 18, 5, 1.5, '#94a3b8', INK, 1.6);
      if (flash) {
        ctx.save();
        ctx.translate(20, -2.5);
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 16;
        poly(ctx, [[0, -2], [18, -8], [11, -1], [24, 0], [11, 2], [18, 8], [0, 2]], '#fef08a', '#f59e0b', 1.4);
        ctx.restore();
      }
      ctx.restore();
    };

    const drawSaber = (sx, sy, ang) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      oval(ctx, 2, 0, 4, 7, '#f6c656', INK, 1.6);
      poly(ctx, [[4, -2.4], [38, -0.5], [4, 2.4]], '#f1f5f9', INK, 1.7);
      ctx.restore();
    };

    drawLeg(-4, lLeg, '#3b322c');
    drawLeg(5, rLeg, '#4f4239');

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);

    const sway = air ? -14 - jp.falling * 8 : state === 'walk' ? -15 : Math.sin(t * 4.5) * 3;
    const coatLift = air ? (jp.rising * 8 - jp.falling * 12) : 0;
    poly(ctx, [[-10, -2], [8, -2], [6, 16 + coatLift], [-15 + sway, 15 + coatLift]], '#1d325c');

    ctx.save();
    ctx.translate(4, -22);
    if (state === 'attack1') {
      const ext = 10 + atk * 26;
      capsule(ctx, 0, 0, ext, 2, 6.5, '#253f73');
      drawSaber(ext + 2, 2, 0);
      if (p > 0.18 && p < 0.65) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = '#93c5fd';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ext + 8, 2);
        ctx.lineTo(ext + 62, 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (state === 'special') {
      capsule(ctx, 0, 0, -16, -6, 6.5, '#253f73');
      oval(ctx, -17, -6, 4, 4, '#f6c9a8');
    } else if (air) {
      capsule(ctx, 0, 0, -10, -8 * jp.rising, 6.5, '#1d325c');
      drawSaber(-11, -8 * jp.rising, -0.5);
    } else {
      const sw = state === 'walk' ? Math.sin(walk) * 10 : 0;
      capsule(ctx, 0, 0, -8 + sw, 10, 6.5, '#1d325c');
      drawSaber(-9 + sw, 10, 0.7);
    }
    ctx.restore();

    poly(ctx, [[-11, -28], [11, -28], [9, 3], [-9, 3]], '#253f73');
    poly(ctx, [[-2, -28], [5, -28], [4, 2], [-1, 2]], '#f8fafc', INK, 1.4);
    ctx.fillStyle = '#f6c656';
    ctx.fillRect(-5, -22, 3, 3);
    ctx.fillRect(-5, -14, 3, 3);
    oval(ctx, -10, -27, 5, 3.5, '#f6c656', INK, 1.5);
    oval(ctx, 10, -27, 5, 3.5, '#f6c656', INK, 1.5);
    roundBox(ctx, -10, -2, 20, 5, 2, '#5c3820');
    roundBox(ctx, 0, -3, 5, 7, 1, '#f6c656', INK, 1.2);

    ctx.save();
    ctx.translate(1, -40);
    oval(ctx, 0, 0, 11.5, 11.5, '#f6c9a8');
    poly(
      ctx,
      [[-13, -1], [-12, -13], [-1, -17], [10, -14], [12, -6], [6, -9], [-1, -7], [-8, -9], [-9, 1]],
      '#63371e'
    );
    ctx.fillStyle = INK;
    oval(ctx, 3.5, -2, 2.2, 2.8, INK, INK, 0);
    oval(ctx, 9, -2, 2.2, 2.8, INK, INK, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -3.5, 1.2, 1.2);
    ctx.fillRect(9.5, -3.5, 1.2, 1.2);
    ctx.restore();

    ctx.save();
    ctx.translate(-4, -22);
    let fx = 14, fy = 11, pAng = 0.45, flash = false;
    if (state === 'attack1') {
      fx = -8; fy = 10; pAng = 2.4;
    } else if (state === 'attack2') {
      const kick = p > 0.16 && p < 0.44 ? Math.sin(((p - 0.16) / 0.28) * Math.PI) : 0;
      fx = 22 - kick * 4;
      fy = -3 - kick * 4;
      pAng = -0.25 * kick;
      flash = p > 0.12 && p < 0.38;
    } else if (state === 'special') {
      fx = 23;
      fy = -2 + Math.sin(t * 36) * 3;
      pAng = Math.sin(t * 36) * 0.18;
      flash = Math.sin(t * 42) > 0;
    } else if (state === 'hurt') {
      fx = -8; fy = -4; pAng = -1.2;
    } else if (air) {
      fx = 16;
      fy = -8 * jp.rising - 2 * jp.falling;
      pAng = -0.25;
    } else if (state === 'walk') {
      fx = 12 - Math.sin(walk) * 10;
      fy = 8;
      pAng = 0.3;
    }
    capsule(ctx, 0, 0, fx, fy, 7, '#253f73');
    oval(ctx, fx, fy, 4, 4, '#f6c9a8');
    drawPistol(fx + 2, fy, pAng, flash);
    ctx.restore();

    ctx.restore();
  }

  function drawHero(ctx, heroId, pose) {
    switch (heroId) {
      case 'spree':
        drawSpree(ctx, pose);
        break;
      case 'doggins':
        drawDoggins(ctx, pose);
        break;
      case 'tj':
        drawTJ(ctx, pose);
        break;
      case 'bodie':
        drawBodie(ctx, pose);
        break;
      case 'remy':
        drawRemy(ctx, pose);
        break;
    }
  }

  window.FatedRenderer = { drawHero };
})();
