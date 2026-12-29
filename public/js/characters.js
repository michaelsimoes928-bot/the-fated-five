// Character definitions for The Fated Five — 5-hit Light Chains (light1..light5),
// 3-hit Heavy Chains (heavy1..heavy3), Air Combos (air1/air2), and Specials!
window.FATED_HEROES = [
  {
    id: 'spree',
    name: 'SPREE',
    role: 'Unitar Solarian',
    tagline: 'Radiant powerhouse chaining 5-hit solar flurries & 3-hit flare charges.',
    bio: 'An armored Unitar Solarian who chains 5-hit Solar Fist flurries into 3-hit Solar Flare charges, sky-high launchers, and a massive Black Hole Crush.',
    accent: '#c084fc',
    accentGlow: 'rgba(192, 132, 252, 0.45)',
    scale: 2.95,
    speedX: 295,
    speedY: 185,
    jumpPower: 535,
    maxHp: 130,
    moveLabel: 'WALK',
    stats: { power: 95, speed: 72, reach: 78, special: 96 },
    moves: {
      // 5-Hit Light Chain (J x 5)
      light1: { name: 'Solar Jab', sfx: 'solar_punch', duration: 0.25, activeStart: 0.05, activeEnd: 0.16, cancelStart: 0.09, damage: 10, reachX: 98, offsetX: 28, depthZ: 48, knockback: 65, lunge: 115, vfx: 'solar_orb' },
      light2: { name: 'Solar Cross', sfx: 'solar_punch', duration: 0.26, activeStart: 0.05, activeEnd: 0.17, cancelStart: 0.1, damage: 12, reachX: 106, offsetX: 28, depthZ: 48, knockback: 70, lunge: 135, vfx: 'solar_orb' },
      light3: { name: 'Hoof Kick', sfx: 'solar_punch', duration: 0.28, activeStart: 0.06, activeEnd: 0.18, cancelStart: 0.11, damage: 14, reachX: 112, offsetX: 30, depthZ: 50, knockback: 80, lunge: 150, vfx: 'solar_orb' },
      light4: { name: 'Radiant Palm', sfx: 'solar_dash', duration: 0.3, activeStart: 0.06, activeEnd: 0.2, cancelStart: 0.12, damage: 17, reachX: 118, offsetX: 30, depthZ: 52, knockback: 90, lunge: 165, vfx: 'solar_flare' },
      light5: { name: 'Solar Uppercut', sfx: 'solar_dash', duration: 0.4, activeStart: 0.08, activeEnd: 0.25, cancelStart: 0.15, damage: 24, reachX: 124, offsetX: 32, depthZ: 56, knockback: 125, launchZ: 440, lunge: 185, heavy: true, jumpCancelable: true, vfx: 'solar_flare' },
      // 3-Hit Heavy Chain (K x 3)
      heavy1: { name: 'Solar Flare Charge', sfx: 'solar_dash', duration: 0.38, activeStart: 0.07, activeEnd: 0.26, cancelStart: 0.15, damage: 22, reachX: 138, offsetX: 34, depthZ: 54, knockback: 115, lunge: 310, heavy: true, vfx: 'solar_flare' },
      heavy2: { name: 'Blazing Horn Gore', sfx: 'solar_dash', duration: 0.4, activeStart: 0.08, activeEnd: 0.28, cancelStart: 0.16, damage: 26, reachX: 146, offsetX: 36, depthZ: 58, knockback: 130, launchZ: 240, lunge: 340, heavy: true, vfx: 'solar_flare' },
      heavy3: { name: 'Supernova Impact', sfx: 'black_hole', duration: 0.48, activeStart: 0.09, activeEnd: 0.34, cancelStart: 0.2, damage: 34, reachX: 164, offsetX: 40, depthZ: 68, knockback: 310, launchZ: 390, lunge: 260, heavy: true, jumpCancelable: true, vfx: 'solar_flare' },
      // Air Moves
      air1: { name: 'Air Solar Knee', sfx: 'solar_punch', duration: 0.25, activeStart: 0.05, activeEnd: 0.17, cancelStart: 0.1, damage: 14, reachX: 104, offsetX: 24, depthZ: 52, knockback: 80, juggleZ: 290, lunge: 95, vfx: 'solar_orb' },
      air2: { name: 'Meteor Hoof Dive', sfx: 'solar_dash', duration: 0.36, activeStart: 0.06, activeEnd: 0.28, damage: 26, reachX: 122, offsetX: 26, depthZ: 58, knockback: 240, spike: true, heavy: true, diveVx: 290, diveVz: -520, vfx: 'solar_flare' },
      // Special
      special: { name: 'Black Hole Crush', sfx: 'black_hole', duration: 0.84, activeStart: 0.14, activeEnd: 0.72, damage: 48, reachX: 290, offsetX: 155, depthZ: 135, knockback: 280, launchZ: 260, lunge: 45, heavy: true, pull: true, vfx: 'black_hole' },
    },
  },
  {
    id: 'doggins',
    name: 'DOGGINS',
    role: 'Witchwarper',
    tagline: 'Temporal skirmisher chaining 5-hit echo slashes & 3-hit rift blasts.',
    bio: 'A nimble Witchwarper who chains 5-hit twin-dagger time echoes into 3-hit arcane rift volleys and overwhelms lanes with Time Duplicate Barrage.',
    accent: '#60a5fa',
    accentGlow: 'rgba(96, 165, 250, 0.45)',
    scale: 2.85,
    speedX: 350,
    speedY: 220,
    jumpPower: 575,
    maxHp: 100,
    moveLabel: 'RUN',
    stats: { power: 78, speed: 94, reach: 90, special: 94 },
    moves: {
      // 5-Hit Light Chain (J x 5)
      light1: { name: 'Twin Fang', sfx: 'chrono_slash', duration: 0.24, activeStart: 0.04, activeEnd: 0.15, cancelStart: 0.09, damage: 9, reachX: 108, offsetX: 14, depthZ: 48, knockback: 60, lunge: 110, vfx: 'time_duplicate' },
      light2: { name: 'Echo Cross', sfx: 'chrono_slash', duration: 0.25, activeStart: 0.05, activeEnd: 0.16, cancelStart: 0.09, damage: 11, reachX: 114, offsetX: 16, depthZ: 50, knockback: 65, lunge: 130, vfx: 'time_duplicate' },
      light3: { name: 'Blink Slash', sfx: 'chrono_slash', duration: 0.27, activeStart: 0.05, activeEnd: 0.18, cancelStart: 0.1, damage: 13, reachX: 120, offsetX: 18, depthZ: 52, knockback: 75, lunge: 155, vfx: 'time_duplicate' },
      light4: { name: 'Phase Flurry', sfx: 'chrono_barrage', duration: 0.29, activeStart: 0.06, activeEnd: 0.19, cancelStart: 0.11, damage: 16, reachX: 126, offsetX: 18, depthZ: 54, knockback: 85, lunge: 165, vfx: 'time_duplicate' },
      light5: { name: 'Chrono Rift Rend', sfx: 'chrono_barrage', duration: 0.38, activeStart: 0.07, activeEnd: 0.24, cancelStart: 0.15, damage: 22, reachX: 136, offsetX: 20, depthZ: 58, knockback: 130, launchZ: 430, lunge: 185, heavy: true, jumpCancelable: true, vfx: 'time_duplicate' },
      // 3-Hit Heavy Chain (K x 3)
      heavy1: { name: 'Ranged Blast', sfx: 'arcane_beam', duration: 0.34, activeStart: 0.07, activeEnd: 0.24, cancelStart: 0.14, damage: 20, reachX: 130, offsetX: 38, depthZ: 48, knockback: 110, lunge: -15, projectile: { kind: 'arcane_beam', speed: 800, range: 540, damage: 20, radius: 26, color: '#a78bfa' }, vfx: 'arcane_muzzle' },
      heavy2: { name: 'Warp Rift Bolt', sfx: 'arcane_beam', duration: 0.36, activeStart: 0.07, activeEnd: 0.25, cancelStart: 0.15, damage: 24, reachX: 140, offsetX: 40, depthZ: 52, knockback: 135, lunge: -20, heavy: true, projectile: { kind: 'arcane_beam', speed: 880, range: 580, damage: 24, radius: 30, color: '#38bdf8' }, vfx: 'arcane_muzzle' },
      heavy3: { name: 'Chrono Beam Finisher', sfx: 'chrono_barrage', duration: 0.44, activeStart: 0.08, activeEnd: 0.3, cancelStart: 0.18, damage: 32, reachX: 158, offsetX: 44, depthZ: 60, knockback: 290, launchZ: 340, lunge: -35, heavy: true, jumpCancelable: true, projectile: { kind: 'arcane_beam', speed: 960, range: 640, damage: 32, radius: 34, color: '#e879f9' }, vfx: 'time_barrage' },
      // Air Moves
      air1: { name: 'Air Chrono Slash', sfx: 'chrono_slash', duration: 0.24, activeStart: 0.04, activeEnd: 0.16, cancelStart: 0.1, damage: 12, reachX: 110, offsetX: 18, depthZ: 52, knockback: 75, juggleZ: 305, lunge: 110, vfx: 'time_duplicate' },
      air2: { name: 'Rift Spike Blast', sfx: 'arcane_beam', duration: 0.34, activeStart: 0.06, activeEnd: 0.24, damage: 22, reachX: 126, offsetX: 26, depthZ: 56, knockback: 220, spike: true, heavy: true, diveVx: 240, diveVz: -460, vfx: 'arcane_muzzle' },
      // Special
      special: { name: 'Time Duplicate Barrage', sfx: 'chrono_barrage', duration: 0.68, activeStart: 0.1, activeEnd: 0.54, damage: 36, reachX: 175, offsetX: 0, depthZ: 88, knockback: 280, launchZ: 240, lunge: 0, heavy: true, barrage: 'chrono_spears', vfx: 'time_barrage' },
    },
  },
  {
    id: 'tj',
    name: 'TJ',
    role: 'Gnoll Investigator',
    tagline: 'Tactical sleuth chaining 5-hit bola whips & 3-hit heavy sweeps.',
    bio: 'A trench-coated Gnoll Investigator who whips foes through 5-hit bola flurries, 3-hit heavy trips & slams, and clears crowds in a golden whirlwind.',
    accent: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.45)',
    scale: 2.9,
    speedX: 315,
    speedY: 205,
    jumpPower: 545,
    maxHp: 115,
    moveLabel: 'WALK',
    stats: { power: 82, speed: 82, reach: 92, special: 88 },
    moves: {
      // 5-Hit Light Chain (J x 5)
      light1: { name: 'Bolo Snap', sfx: 'bolo_throw', duration: 0.25, activeStart: 0.05, activeEnd: 0.16, cancelStart: 0.09, damage: 10, reachX: 112, offsetX: 25, depthZ: 46, knockback: 65, lunge: 95, vfx: 'bolo_arc' },
      light2: { name: 'Backhand Lash', sfx: 'bolo_throw', duration: 0.26, activeStart: 0.05, activeEnd: 0.17, cancelStart: 0.1, damage: 12, reachX: 118, offsetX: 26, depthZ: 48, knockback: 70, lunge: 115, vfx: 'bolo_arc' },
      light3: { name: 'Bolo Throw', sfx: 'bolo_throw', duration: 0.29, activeStart: 0.06, activeEnd: 0.19, cancelStart: 0.11, damage: 14, reachX: 122, offsetX: 26, depthZ: 50, knockback: 80, lunge: 125, projectile: { kind: 'bolo', speed: 640, range: 390, damage: 14, radius: 22, color: '#fbbf24' }, vfx: 'bolo_arc' },
      light4: { name: 'Snare Whip', sfx: 'bolo_spin', duration: 0.3, activeStart: 0.06, activeEnd: 0.2, cancelStart: 0.12, damage: 16, reachX: 130, offsetX: 28, depthZ: 54, knockback: 90, lunge: 145, vfx: 'bolo_sweep' },
      light5: { name: 'Case Closed Uppercut', sfx: 'bolo_spin', duration: 0.4, activeStart: 0.08, activeEnd: 0.26, cancelStart: 0.15, damage: 23, reachX: 138, offsetX: 28, depthZ: 56, knockback: 130, launchZ: 430, lunge: 165, heavy: true, jumpCancelable: true, vfx: 'bolo_sweep' },
      // 3-Hit Heavy Chain (K x 3)
      heavy1: { name: 'Bolo Trip', sfx: 'bolo_trip', duration: 0.36, activeStart: 0.07, activeEnd: 0.25, cancelStart: 0.15, damage: 20, reachX: 132, offsetX: 26, depthZ: 54, knockback: 110, lunge: 230, trip: true, heavy: true, vfx: 'bolo_sweep' },
      heavy2: { name: 'Weighted Bola Smash', sfx: 'bolo_spin', duration: 0.38, activeStart: 0.08, activeEnd: 0.27, cancelStart: 0.16, damage: 25, reachX: 142, offsetX: 28, depthZ: 58, knockback: 135, launchZ: 240, lunge: 240, heavy: true, vfx: 'bolo_sweep' },
      heavy3: { name: "Detective's Verdict", sfx: 'bolo_spin', duration: 0.46, activeStart: 0.09, activeEnd: 0.32, cancelStart: 0.2, damage: 32, reachX: 158, offsetX: 30, depthZ: 66, knockback: 295, launchZ: 380, lunge: 210, heavy: true, jumpCancelable: true, vfx: 'bolo_whirlwind' },
      // Air Moves
      air1: { name: 'Air Bolo Lash', sfx: 'bolo_throw', duration: 0.25, activeStart: 0.05, activeEnd: 0.18, cancelStart: 0.1, damage: 13, reachX: 114, offsetX: 22, depthZ: 52, knockback: 80, juggleZ: 295, lunge: 90, vfx: 'bolo_arc' },
      air2: { name: 'Gavel Drop', sfx: 'bolo_trip', duration: 0.35, activeStart: 0.06, activeEnd: 0.26, damage: 24, reachX: 120, offsetX: 24, depthZ: 56, knockback: 230, spike: true, heavy: true, diveVx: 260, diveVz: -500, vfx: 'bolo_sweep' },
      // Special
      special: { name: 'Whirlwind Bolas', sfx: 'bolo_spin', duration: 0.66, activeStart: 0.08, activeEnd: 0.56, damage: 36, reachX: 180, offsetX: 0, depthZ: 94, knockback: 310, launchZ: 250, lunge: 75, radial: true, heavy: true, vfx: 'bolo_whirlwind' },
    },
  },
  {
    id: 'bodie',
    name: 'BODIE',
    role: 'Turtle-Man Chef',
    tagline: 'Culinary brawler chaining 5-hit spoon smashes & 3-hit vine slams.',
    bio: 'A cheerful Turtle-Man Chef with iron-shell toughness—serving 5-hit spoon flurries, 3-hit Briar Vine slams, and spinning through waves in a Shell Tornado.',
    accent: '#4ade80',
    accentGlow: 'rgba(74, 222, 128, 0.45)',
    scale: 2.95,
    speedX: 270,
    speedY: 180,
    jumpPower: 515,
    maxHp: 145,
    moveLabel: 'WALK',
    stats: { power: 92, speed: 66, reach: 80, special: 90 },
    moves: {
      // 5-Hit Light Chain (J x 5)
      light1: { name: 'Ladle Smack', sfx: 'spoon_smash', duration: 0.27, activeStart: 0.06, activeEnd: 0.17, cancelStart: 0.1, damage: 12, reachX: 102, offsetX: 24, depthZ: 48, knockback: 65, lunge: 95, vfx: 'spoon_impact' },
      light2: { name: 'Spoon Chop', sfx: 'spoon_smash', duration: 0.28, activeStart: 0.06, activeEnd: 0.18, cancelStart: 0.11, damage: 14, reachX: 108, offsetX: 25, depthZ: 50, knockback: 70, lunge: 115, vfx: 'spoon_impact' },
      light3: { name: 'Wok Toss', sfx: 'spoon_smash', duration: 0.29, activeStart: 0.06, activeEnd: 0.19, cancelStart: 0.11, damage: 16, reachX: 114, offsetX: 26, depthZ: 52, knockback: 80, lunge: 130, vfx: 'spoon_impact' },
      light4: { name: 'Searing Backhand', sfx: 'vine_slam', duration: 0.31, activeStart: 0.07, activeEnd: 0.21, cancelStart: 0.13, damage: 19, reachX: 120, offsetX: 28, depthZ: 54, knockback: 95, lunge: 145, vfx: 'spoon_impact' },
      light5: { name: "Chef's Grand Slam", sfx: 'vine_slam', duration: 0.42, activeStart: 0.08, activeEnd: 0.27, cancelStart: 0.16, damage: 26, reachX: 128, offsetX: 30, depthZ: 58, knockback: 135, launchZ: 450, lunge: 165, heavy: true, jumpCancelable: true, vfx: 'spoon_impact' },
      // 3-Hit Heavy Chain (K x 3)
      heavy1: { name: 'Briar Slam', sfx: 'vine_slam', duration: 0.4, activeStart: 0.09, activeEnd: 0.28, cancelStart: 0.17, damage: 23, reachX: 170, offsetX: 42, depthZ: 64, knockback: 115, lunge: 60, trip: true, heavy: true, vfx: 'vine_eruption' },
      heavy2: { name: 'Thorn Surge', sfx: 'vine_slam', duration: 0.42, activeStart: 0.09, activeEnd: 0.3, cancelStart: 0.18, damage: 27, reachX: 184, offsetX: 46, depthZ: 70, knockback: 135, launchZ: 270, lunge: 95, heavy: true, vfx: 'vine_eruption' },
      heavy3: { name: 'Iron Shell Crash', sfx: 'shell_tornado', duration: 0.48, activeStart: 0.1, activeEnd: 0.34, cancelStart: 0.2, damage: 35, reachX: 192, offsetX: 44, depthZ: 74, knockback: 315, launchZ: 400, lunge: 210, heavy: true, jumpCancelable: true, vfx: 'shell_cyclone' },
      // Air Moves
      air1: { name: 'Air Spoon Bonk', sfx: 'spoon_smash', duration: 0.26, activeStart: 0.05, activeEnd: 0.18, cancelStart: 0.11, damage: 15, reachX: 106, offsetX: 22, depthZ: 52, knockback: 85, juggleZ: 285, lunge: 80, vfx: 'spoon_impact' },
      air2: { name: 'Shell Press Drop', sfx: 'vine_slam', duration: 0.38, activeStart: 0.06, activeEnd: 0.28, damage: 28, reachX: 126, offsetX: 22, depthZ: 64, knockback: 260, spike: true, heavy: true, diveVx: 220, diveVz: -540, vfx: 'spoon_impact' },
      // Special
      special: { name: 'Shell Tornado', sfx: 'shell_tornado', duration: 0.72, activeStart: 0.08, activeEnd: 0.62, damage: 40, reachX: 162, offsetX: 10, depthZ: 84, knockback: 320, launchZ: 240, lunge: 390, radial: true, heavy: true, vfx: 'shell_cyclone' },
    },
  },
  {
    id: 'remy',
    name: 'REMY',
    role: 'Halfling Marshal',
    tagline: 'Quick-draw marshal chaining 5-hit saber flurries & 3-hit gunplay.',
    bio: 'A fearless Halfling Marshal swift on his feet—chaining 5-hit rapier flurries into 3-hit flintlock volleys and lighting up the street with Golden Deadeye.',
    accent: '#fbbf24',
    accentGlow: 'rgba(251, 191, 36, 0.48)',
    scale: 2.75,
    speedX: 360,
    speedY: 225,
    jumpPower: 590,
    maxHp: 95,
    moveLabel: 'RUN',
    stats: { power: 80, speed: 96, reach: 95, special: 92 },
    moves: {
      // 5-Hit Light Chain (J x 5)
      light1: { name: 'Quick Thrust', sfx: 'saber', duration: 0.22, activeStart: 0.04, activeEnd: 0.14, cancelStart: 0.08, damage: 9, reachX: 108, offsetX: 32, depthZ: 44, knockback: 55, lunge: 135, vfx: 'saber_flash' },
      light2: { name: 'Cross Cut', sfx: 'saber', duration: 0.23, activeStart: 0.04, activeEnd: 0.15, cancelStart: 0.08, damage: 11, reachX: 114, offsetX: 32, depthZ: 46, knockback: 60, lunge: 150, vfx: 'saber_flash' },
      light3: { name: 'Pommel Bash', sfx: 'saber', duration: 0.25, activeStart: 0.05, activeEnd: 0.16, cancelStart: 0.09, damage: 13, reachX: 118, offsetX: 34, depthZ: 48, knockback: 70, lunge: 165, vfx: 'saber_flash' },
      light4: { name: 'Flurry Feint', sfx: 'saber', duration: 0.26, activeStart: 0.05, activeEnd: 0.17, cancelStart: 0.1, damage: 15, reachX: 124, offsetX: 34, depthZ: 50, knockback: 85, lunge: 185, vfx: 'saber_flash' },
      light5: { name: "Marshal's Flourish", sfx: 'pistol', duration: 0.36, activeStart: 0.07, activeEnd: 0.23, cancelStart: 0.14, damage: 22, reachX: 132, offsetX: 34, depthZ: 54, knockback: 125, launchZ: 440, lunge: 205, heavy: true, jumpCancelable: true, vfx: 'saber_flash' },
      // 3-Hit Heavy Chain (K x 3)
      heavy1: { name: 'Flintlock Shot', sfx: 'pistol', duration: 0.3, activeStart: 0.05, activeEnd: 0.19, cancelStart: 0.13, damage: 19, reachX: 95, offsetX: 32, depthZ: 44, knockback: 105, lunge: -25, projectile: { kind: 'bullet', speed: 960, range: 620, damage: 19, radius: 16, color: '#fde047' }, vfx: 'muzzle_smoke' },
      heavy2: { name: 'Double-Tap Shot', sfx: 'pistol', duration: 0.32, activeStart: 0.06, activeEnd: 0.21, cancelStart: 0.14, damage: 23, reachX: 105, offsetX: 34, depthZ: 48, knockback: 130, lunge: -30, heavy: true, projectile: { kind: 'bullet', speed: 1020, range: 640, damage: 23, radius: 19, color: '#fbbf24' }, vfx: 'muzzle_smoke' },
      heavy3: { name: 'High Noon Blast', sfx: 'deadeye', duration: 0.4, activeStart: 0.07, activeEnd: 0.27, cancelStart: 0.17, damage: 30, reachX: 124, offsetX: 36, depthZ: 56, knockback: 290, launchZ: 340, lunge: -50, heavy: true, jumpCancelable: true, projectile: { kind: 'bullet', speed: 1080, range: 680, damage: 30, radius: 24, color: '#fde047' }, vfx: 'golden_aura' },
      // Air Moves
      air1: { name: 'Air Saber Flick', sfx: 'saber', duration: 0.22, activeStart: 0.04, activeEnd: 0.15, cancelStart: 0.09, damage: 12, reachX: 110, offsetX: 28, depthZ: 48, knockback: 75, juggleZ: 310, lunge: 115, vfx: 'saber_flash' },
      air2: { name: 'Skyline Shot', sfx: 'pistol', duration: 0.32, activeStart: 0.05, activeEnd: 0.22, damage: 22, reachX: 118, offsetX: 28, depthZ: 54, knockback: 230, spike: true, heavy: true, diveVx: 240, diveVz: -470, vfx: 'muzzle_smoke' },
      // Special
      special: { name: 'Golden Deadeye', sfx: 'deadeye', duration: 0.64, activeStart: 0.08, activeEnd: 0.52, damage: 38, reachX: 138, offsetX: 40, depthZ: 70, knockback: 290, launchZ: 240, lunge: -25, heavy: true, barrage: 'golden_bullets', vfx: 'golden_aura' },
    },
  },
];
