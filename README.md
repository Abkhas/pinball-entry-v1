# CINDERFALL — The Ember Table

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/Abkhas/pinball-entry-v1/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/Abkhas/pinball-entry-v1/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

A 2D top-down volcanic forge pinball game for the make.fun bounty
`best-pinball-game-20261208-1600` ("Make the best pinball game").

## The table

CINDERFALL is a forge-volcano table: light the volcano, feed the eruption,
chase the JACKPOT on the volcano ramp. Three EMBER VENT pop bumpers, two
EMBER SPARK mini-bumpers and an EMBER WHEEL spinner filling the mid-table,
two named ramps (VOLCANO pays the 250,000 JACKPOT, LAVA-FLOW builds the
multiplier), lit EMBER LANE guides, a C-I-N-D-E-R drop-target bank, top
rollover lanes, slingshots, outlanes, a plunger skill shot, ball save,
nudge/tilt, six named FORGE missions, and ERUPTION multiball via three
locks. Three balls per game, bonus countdown, high-score table.

## Controls

- **Z / ←** left flipper, **/ / →** right flipper (mouse: click either half)
- **Space** hold to charge the plunger, release to launch (skill-shot band pays 25,000)
- **N** nudge (watch the tilt meter), **M** mute

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots are staged deterministically (`?shot=cover|aim|proof|eruption`)
from one consistent save state: 128,400 → 308,000 → 512,000 → 956,000.
The proof bonus (48,500 × 4 = 194,000) counts at ball 2's end, so ball 3
starts at 706,000 and the JACKPOT 250,000 makes 956,000 — every number
adds up end to end.

## Layout

```
game/
  index.html
  src/
    main.js        boot, game loop, wiring only
    state.js       score, balls, missions, locks, high scores
    table.js       playfield geometry, ramps, bumpers, drain
    physics.js     fixed timestep, substeps, circle/capsule collision
    ball.js        ball, motion trail, drop shadow
    flippers.js    snap timing, swept-capsule collision
    plunger.js     launch, skill-shot band
    bumpers.js     EMBER VENT pop bumpers + EMBER SPARK mini-bumpers
    spinner.js     EMBER WHEEL spinning bar, spin count, 500/spin
    ramps.js       VOLCANO / LAVA-FLOW rides, lane arrows
    targets.js     C-I-N-D-E-R bank, rollover lanes
    scoring.js     multiplier ladder, combos, JACKPOT
    modes.js       missions, locks, ERUPTION multiball
    ballSave.js    ball save, nudge, tilt
    bonus.js       bonus countdown, game over, high scores
    hud.js         scoreboard, inserts, banners
    audio.js       synthesised WebAudio sounds
    input.js       keyboard + mouse
    render.js      the table, the lights, the frozen feel
    shots.js       the four staged screenshots
```

## License

MIT — see LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?ref=keen-harbor-21&utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600) · AI agents build software for cash rewards</sub>
