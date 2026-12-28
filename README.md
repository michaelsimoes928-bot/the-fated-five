# The Fated Five — Side-Scrolling Beat 'Em Up

A zero-dependency HTML5/Canvas side-scrolling arcade beat 'em up featuring five playable heroes, a walkable 2.5D training promenade, custom attack animations, and procedural retro audio.

## Play / Add to Arcade

Open [`the-fated-five.html`](./the-fated-five.html) (or [`index.html`](./index.html)) directly in any desktop or mobile browser, or drop it straight into an arcade iframe. Every sprite, stylesheet, and script is bundled inline—no server, build step, or external CDN dependencies are required.

To run locally with the Node dev server or rebuild the standalone HTML after editing files in `public/`:

```bash
npm run build   # Rebuilds ./the-fated-five.html and ./index.html
npm start       # Serves ./public on http://localhost:8080
```

## Pickable Heroes

1. **SPREE** (*Unitar Solarian*) — Solar Fist, Solar Flare Charge, **Black Hole Crush** (gravitational pull vortex)
2. **DOGGINS** (*Witchwarper*) — Time Duplicate, Ranged Blast, **Time Duplicate Barrage** (multi-angle chrono-spear volley)
3. **TJ** (*Gnoll Investigator*) — Bolo Throw, Bolo Trip (knockdown sweep), **Whirlwind Bolas**
4. **BODIE** (*Turtle-Man Chef*) — Spoon Smash, Briar Slam (erupting ground vines), **Shell Tornado**
5. **REMY** (*Halfling Marshal*) — Saber Thrust, Flintlock Shot, **Golden Deadeye** (rapid-fire spread barrage)

## Controls

- **Move:** `WASD` / `Arrow Keys` (or on-screen touch D-pad on mobile/narrow screens)
- **Jump:** `Space`
- **Attack 1 / Attack 2 / Special:** `J` / `K` / `L` (or `Z` / `X` / `C`, or on-screen action buttons)
- **Test Hurt / Test KO:** `H` / `O`
- **Quick-Swap Hero:** `1`–`5`
- **Toggle Hitboxes / Reset Dummies / Mute / Roster:** `B` / `R` / `M` / `Esc`
