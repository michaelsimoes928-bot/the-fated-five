# The Fated Five — Side-Scrolling Beat 'Em Up

A zero-dependency HTML5/Canvas side-scrolling arcade beat 'em up featuring five playable heroes with crisp HiDPI cel-shaded articulated animations, a zoomed-in 2.5D training promenade, floating click/touch-anywhere joystick, on-screen diamond controls, and procedural retro audio.

## Play / Add to Arcade

Open [`the-fated-five.html`](./the-fated-five.html) (or [`index.html`](./index.html)) directly in any desktop or mobile browser, or drop it straight into an arcade iframe. Every script, stylesheet, and character renderer is bundled inline—no server, build step, or external CDN dependencies are required.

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

## Controls

- **Move:** Click/touch & drag anywhere on the stage for the **floating virtual joystick**, or use `WASD` / `Arrow Keys`
- **On-Screen Diamond Pad (bottom-right):**
  - **Top (`L`):** Special Attack (`SP`)
  - **Left (`J`):** Attack 1 (`A1`)
  - **Right (`K`):** Attack 2 (`A2`)
  - **Bottom (`Space`):** Jump (`JUMP`)
- **Quick-Swap Hero:** `1`–`5` · **Test Hurt / KO:** `H` / `O` · **Hitboxes / Reset Dummies / Mute / Roster:** `B` / `R` / `M` / `Esc`
