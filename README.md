# The Fated Five — Side-Scrolling Beat 'Em Up

A zero-dependency HTML5/Canvas side-scrolling arcade beat 'em up featuring five playable pixel-art heroes with 12 animation frames each, a 2.5D training promenade, floating click/touch-anywhere joystick, on-screen diamond controls, and procedural retro audio.

## Play / Add to Arcade

Open [`the-fated-five.html`](./the-fated-five.html) (or [`index.html`](./index.html)) directly in any desktop or mobile browser, or drop it straight into an arcade iframe. Every sprite (all 60 frames), stylesheet, and script is bundled inline—no server, build step, or external CDN dependencies are required.

To run locally with the Node dev server or rebuild the standalone HTML after editing files in `public/`:

```bash
npm run build   # Rebuilds ./the-fated-five.html and ./index.html
npm start       # Serves ./public (and /the-fated-five.html) on http://localhost:8080
```

## Pickable Heroes

1. **SPREE** (*Unitar Solarian*) — Solar Fist, Solar Flare Charge, **Black Hole Crush** (gravitational pull vortex)
2. **DOGGINS** (*Witchwarper*) — Time Duplicate (cyan/violet duplicates appear strictly when attacking), Ranged Blast, **Time Duplicate Barrage** (multi-angle chrono-spear volley)
3. **TJ** (*Gnoll Investigator*) — Bolo Throw, Bolo Trip (knockdown sweep), **Whirlwind Bolas**
4. **BODIE** (*Turtle-Man Chef*) — Spoon Smash, Briar Slam (erupting ground vines), **Shell Tornado**
5. **REMY** (*Halfling Marshal*) — Saber Thrust, Flintlock Shot, **Golden Deadeye** (rapid-fire spread barrage)

## Controls & Combos

- **Move:** Click/touch & drag anywhere on the stage for the **floating virtual joystick**, or use `WASD` / `Arrow Keys`
- **On-Screen Diamond Pad (bottom-right):**
  - **Top (`L`):** Special Attack (`SP`) — **Super Cancel** out of any attack (`+25%` damage)
  - **Left (`J`):** Light Attack (`A1`) — tap **`J × 5`** for each hero's **5-hit Light chain + Launcher**
  - **Right (`K`):** Heavy Attack (`A2`) — tap **`K × 3`** for each hero's **3-hit Heavy chain** (or **Link Cancel** out of any light hit into `K × 3` for `+15%` damage; mid-air triggers **Meteor Dive** Ground Bounce)
  - **Bottom (`Space`):** Jump (`JUMP`) — **Jump Cancel** after Hit 5 or Heavy 3 Launchers into **`Jump → J → K`** air juggles!
- **Quick-Swap Hero:** `1`–`5` · **Test Hurt / KO:** `H` / `O` · **Hitboxes / Reset Dummies / Mute / Roster:** `B` / `R` / `M` / `Esc`
