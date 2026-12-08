# CINDERFALL — The Ember Table

A 2D top-down volcanic forge pinball game for the make.fun bounty
`best-pinball-game-20261208-1600` ("Make the best pinball game").

## The table

CINDERFALL is a forge-volcano table: light the volcano, feed the eruption,
chase the JACKPOT on the volcano ramp. Three EMBER VENT pop bumpers, two
named ramps (VOLCANO pays the 250,000 JACKPOT, LAVA-FLOW builds the
multiplier), a C-I-N-D-E-R drop-target bank, top rollover lanes, slingshots,
outlanes, a plunger skill shot, ball save, nudge/tilt, six named FORGE
missions, and ERUPTION multiball via three locks. Three balls per game,
bonus countdown, high-score table.

## Controls

- **Z / ←** left flipper, **/ / →** right flipper (mouse: click either half)
- **Space** hold to charge the plunger, release to launch (skill-shot band pays 25,000)
- **N** nudge (watch the tilt meter), **M** mute

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots are staged deterministically (`?shot=cover|aim|proof|eruption`)
from one consistent save state: 128,400 → 308,000 → 512,000 → 812,900.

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
    bumpers.js     EMBER VENT pop bumpers, flash, scoring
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
