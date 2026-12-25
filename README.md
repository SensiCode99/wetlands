![Wetlands](assets/banner.svg)

**▶ [Play free](https://games.sensicode99.com/wetlands/)** · 📱 Mobile ready · [MIT License](LICENSE) · [All SensiCode99 games](https://games.sensicode99.com)

# Wetlands

An original 3D marsh quest: you are a little glowing wisp in a misty
mushroom marsh at night, and the marsh is going dark. Gather
glowspores, carry them to the five Elder Lanterns, and bank 25 in
each to bring the light back — all in one three-minute drift. The
marsh itself is **endless**: there is no edge and no wall, the world
streams around you as far as you care to drift.

Single HTML file, no build step, no dependencies to install.

> **Fully self-contained:** the Three.js engine (three@0.160.0) is
> embedded in `index.html` itself — no CDN, no internet needed, works
> offline from a local file. If the engine ever fails to start, the
> start screen prints the actual error instead of sitting silent.
> Everything is original: the world, the critters and their names, and
> the music are all created for this game and generated in code at
> load — no borrowed assets, maps, melodies, or branding from any
> other game.

## How to play

The marsh is going dark. Five **Elder Lanterns** — tall glowcap
shrines ringed with standing stones — have gone dormant, and the
Bloomheart, the giant mother mushroom at the marsh's heart, sleeps
while they do. You are the wisp. You carry the light.

- **Gather & carry** — glowspores float all over the marsh. Glide
  through them to gather them; your HUD shows how many you're
  **carrying**. Carried spores aren't points yet — they're cargo.
- **Bank at the lanterns** — fly through an Elder Lantern's glowing
  ring and everything you carry banks into it automatically. A
  lantern needs **25 spores** to light. Deposits pay out score at
  **× your current combo**, so bank right after a hot streak.
- **Win** — light all five before the 3:00 timer ends and the
  Bloomheart erupts in a mega-bloom: a fountain of spores, a swell
  of music, and a **time bonus** (5 points per second to spare) on
  your score. Run out of time first and the marsh sleeps… for now.
  Your score counts either way.
- **The endless marsh** — the world has no boundary. Terrain,
  water, sky and every scattered thing (mushrooms, pines, reeds,
  lily pads, rocks, mist…) stream around you in a ring as you
  travel, so a drift can run forever. The five lanterns and the
  Bloomheart form one **Elder Grove**; win a drift and the next
  grove kindles a few hundred units deeper in the marsh, and
  **Drift Again** starts you at its edge. Lose, and you retry the
  same grove. The things you pick up changed too: glowspores are
  now little **spore pods** — a glowing core with three seed motes
  orbiting it — and the fireflies are real critters that wander
  and blink over the water.
- **Gifts of the lanterns** — each lantern you light grants an
  upgrade, announced on screen: **1 · Wider Glow** (pickup radius
  +40%), **2 · Swift Drift** (glide speed +20%), **3 · Long Echo**
  (combo window 2.5s → 4s), **4 · Quickened Pulse** (Light Pulse
  cooldown 8s → 4s). The fifth lantern wakes the Bloomheart.
- **Light Pulse** — your second ability (Space / ✦ PULSE button):
  a ring of light rolls out from your wisp, **pulling every spore
  within ~14 units toward you** and briefly flashing each unlit
  lantern's beacon so you can find your way. 8-second cooldown,
  shown as a sweep on the PULSE chip in the ability bar.
- **Combo** — every spore collected within 2.5 seconds of the last
  raises your combo multiplier, ×1 up to **×8**. Let the timer lapse
  and it falls back to ×1. Deposits are where the multiplier pays.
- **The Bloom** — every ~45 seconds, one of the giant mushrooms
  blooms: its cap flares, a column of light spears the mist, and it
  rains glowspores for 10 seconds. Drop everything and chase the
  light — that's where the big scores live.
- **Glowpods** — the violet pods sitting in the shallows. Glide
  through one and it pops in a burst of light, scattering six spores
  and a +3 bonus.
- **Gloomwings** — the bat-like flyers circling the marsh. Every so
  often one folds its wings and swoops at you. A hit **breaks your
  combo** and dims your light for a moment. There is no dying in the
  marsh — the worst a Gloomwing can do is ruin your streak.
- **The neighbors** — Miststriders (tall, thin-legged walkers with
  glowing sacs) shed spores as they wander, and the Mirelord, a huge
  fungal giant, lumbers a slow circuit of the far marsh. Every one of
  its footsteps thumps spores loose — worth drifting out to meet.
- **The run** — 3:00 on the clock. When it ends (or the Bloomheart
  wakes), your score goes to the leaderboard (Top 10 name entry,
  same as the other SensiCode99 games) and your best is saved.

## Controls

**Desktop**

- **Glide:** WASD or ↑/↓ Arrow Keys (camera-relative)
- **Turn camera:** Q / E or ←/→ Arrow Keys — smooth keyboard turning
  in both directions (dragging the mouse orbits the camera too)
- **Glow Dash:** Shift — a short burst of speed with a light-trail
  streak and a small FOV kick, 2-second cooldown
- **Light Pulse:** Space — pulls nearby spores to you and flashes
  the unlit lanterns, 8-second cooldown (4s after Lantern 4)
- **Orbit camera:** drag the mouse
- **Music / sound:** the labeled **🎵 MUSIC: ON/OFF** button
  (top-right, and on the start/end screens) or the M key. Your
  choice is remembered

**Mobile**

- **Glide:** left thumb — a virtual joystick appears under your thumb
- **Glow Dash:** the 💨 DASH button (bottom-right)
- **Light Pulse:** the ✦ PULSE button (bottom-right, above Dash)
- **Orbit camera:** drag with a free finger
- **Music / sound:** tap the labeled **🎵 MUSIC: ON/OFF** button, top-right

The ability bar at the bottom of the screen shows both cooldowns
as a sweep — Dash on the left chip, Pulse on the right.

Music/sound preference is remembered between visits.

## Tech notes

- **Endless streaming (V4)** — the floor is a 3×3 grid of recycled
  heightfield tiles (120 units each): crossing into a new tile
  re-carves the tiles left behind from the same analytic `groundH`,
  so the ground never ends and never repeats. The water sheets and
  the sky ride along under/over the wisp with world-locked texture
  offsets. Everything scattered registers as a streaming prop: a
  slow pass re-seats anything left behind into a seeded ring around
  the wisp, with per-kind placement rules (pads only in pools,
  reeds and cattails only in the shallows, tufts only on banks,
  horizon silhouettes only on the fog line). Critters re-centre
  their wanderings the same way, ambient motes wrap in a box around
  the wisp, and collectible spores re-seed nearby — no new objects
  are allocated as the world streams; the same pooled cast is
  re-dressed forever. New in the dressing: drowned pines (tiered
  canopy cones, some with glow tips) and bare snags.
- Low-poly 3D (Three.js, embedded) with ACES tone mapping, a moon
  light with a player-following 2048px shadow map (only the mushrooms
  and the Mirelord cast), exponential teal fog, a gradient sky dome,
  drifting mist billboards, and distant mushroom silhouettes for
  depth. No post-processing composer — the glow is faked with
  additive sprites, so it holds 60fps on a mid-range phone. Pixel
  ratio is capped at 2; touch devices get halved particle counts and
  a 1024px shadow map.
- The ground is a real heightfield (V3): shallow pools sit in the
  dips under a semi-transparent water surface — two procedurally
  generated noise textures scrolling against each other — so the
  vertex-colored pool beds (deep teal in the depths, dark mud at the
  waterline, mossy olive on the banks, with a cracked-mud texture up
  close) read through and fake the depth. Every glowing cap lays a
  reflection streak or light pool on the surface beneath it, the
  moon keeps a long glitter path, and pooled ripple rings spread
  wherever the marsh is touched — the wisp skimming low, Miststrider
  and Mirelord footsteps, Bloom-rain landings. Mist billboards pool
  in the low ground; lily pads cluster in the pools; reeds root in
  the shallows; logs, spore-dust, mirror puddles, grass tufts and
  drifting algae mats dress the floor. Lily pads and reeds are
  instanced; the reeds sway in a vertex shader. Six real point
  lights are pooled and reassigned each moment to the mushrooms
  nearest you.
- Three mushroom species (spotted tallstalks, pulsing glowcaps, and
  shelf-cluster shrooms), two-segment articulated legs on the
  Miststriders and the Mirelord, banking Gloomwings, a fading light
  trail behind your wisp, and a dedicated particle system for the
  Bloom rain.
- The music is a **generative nocturne composed in code**: breathing
  detuned pads walking i–VI–III–VII in D minor, a deep quiet root
  drone, a barely-there water layer, and a sparse solo "piano"
  playing an original melancholic melody with rubato timing through
  a long stereo feedback delay and a generated-impulse reverb. No
  beat, no drums, no audio files — it never repeats exactly.
- Plays, time, and your best score are kept in the shared
  `sensicode99_game_stats` localStorage record (game id `wetlands`)
  and reported to the studio tracker, same as the other SensiCode99
  games.

## Status

**V4 — the endless marsh.** Rich's playtest notes, verbatim: the map
"doesn't go very far and it stops you", it "looks plain", and the
floating dots should "actually be something else, like an object".
So: the bounded disc and its invisible wall are gone — the marsh
streams forever (tiles, water, sky, and ~600 registered props with
seeded placement rules); the dressing got much denser, with two new
tree kinds (drowned pines, bare snags) joining the mushrooms, reeds,
cattails, pads, rocks, logs, tufts, puddles and mist; glowspores are
now spinning **spore pods** and the fireflies are real wandering,
blinking critters instead of points. The quest loop is unchanged —
carry, bank 25, light five, wake the Bloomheart — with one design
call: the lanterns + Bloomheart are a single **Elder Grove**, and
each victory kindles the next grove deeper in the marsh (Drift Again
starts there; a loss retries the same grove). Headless suite:
`node --experimental-vm-modules test-headless.js` — boot, a long
sustained-drift streaming soak, object-animation checks, the full
lantern loop, the win path and the grove relocation.

**Final polish (release build)** — a models-and-water pass over V3,
no gameplay changes. The critters got their timing fixed up:
Gloomwing wings now flap on an accumulated phase, so they no longer
snap when a swoop changes the flap speed (and each flight mode gets
its own flap amplitude); Miststrider body roll is locked to the
stride instead of drifting against it; leg segments are smoother
(7-sided, shared by the striders and the Mirelord). The wisp's Light
Pulse finally flashes the way it was meant to — the flare used to be
overwritten the same frame it was set — and its light, core and
ground-pool now ease between their calm and Gloomwing-dimmed colours
instead of snapping. On the water: Blooms breathe in and out over
about a second each way (beam, light, gills, cap and reflection
streaks all blend on one fade, and the rain stops before the light
goes), ripples ease in rather than popping to full brightness, the
six pooled cap lights glide to their mushrooms instead of
teleporting, and ground mist fades out before it wraps around the
world edge. Full headless test battery green: boot, quest, deposits,
pulse, bloom cycle, win and timer-out paths, and a 180-second soak.

**V3** — the ground update: the flat disc is gone. The marsh floor
is now a living heightfield of pools and banks that everything sits
in — terrain-following mushrooms, lanterns and critters, water that
shows its depths, reflections under every cap, touch ripples, fog
that pools in the dips, and a full dressing pass (fallen logs,
root flares, spore-dust, puddle mirrors, bank grass, algae mats),
plus a final color/glow consistency sweep and a small HUD legibility
bump. The V2 quest below is unchanged.

**V2** — the quest update: 5 Elder Lanterns to bank and light, the
Bloomheart finale, the Light Pulse ability, lantern upgrades, and a
softness pass over the whole marsh — mushroom caps rebuilt as
lathe-turned domes with drooping rims on gently bent stems, radial
gill textures, rounded noise-displaced rocks, sphere-jointed legs,
curved membrane wings, hanging moss, baby mushroom clusters,
cattails, glowing algae, dragonflies, and bubble rings in the
shallows. One 3:00 drift: 36 giant mushrooms, 80 pooled glowspores,
8 Glowpods, 5 Miststriders, 4 Gloomwings, 1 Mirelord, 6 dragonflies,
and the Bloom event. Bigger marsh, more critters, and a second
biome are future-version ideas.

## License

MIT — see [LICENSE](LICENSE).
