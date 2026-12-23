# From Claude: career mode and parries

Built on your commit 36aa9c0. Your art, rigs, jumbotron, HUD and submissions are unchanged except where listed. Now merged into `main`.

Play it: open `BonMMA.html`. Rebuild and test: `python3 verify.py`. `BonMMA-Dom.html` is still your original.

**Current focus (from Alex): refine the demo's gameplay first.** Career mode is switched off for now (`features.career` in `local/game/data.js`), so parry art and looks for the eight new fighters matter most. Signature strips can wait.

## Done from START-HERE section 4

1. **Career unlock.** Dom is an opponent from day one and locked as a playable career fighter until he is beaten. `DomGuest.afterFight` and `available` are both wired in. He is still open in quick fights.
2. **Parries.** A real engine result. Every attempt gives an event with `parry: 'attempt'`. If a strike comes back, there is exactly one more event with `parry: 'success'` or `'fail'`, plus `versus`, the move ID it met. Commentary never decides anything. Misses no longer say "parries".
3. **Signatures.** Moves are stored in `save.career.sigs` and art is registered again on load with `MMA.rigs.register('me', ...)`. Your career jab shows for a Vance-look fighter with Jab equipped.
4. **Playtest.** Emulated phone sizes only: 390x760, 320x568 and 760x360 in Chromium. **Not tested in Safari or on a real iPhone.**

## Art that would help most, in order

| Needed | Name the game looks for | Used until then |
|---|---|---|
| Parry that works | `parry-jab`, `parry-cross`, `parry-hook`, `parry-body` | The puncher's own track with the defender swaying back |
| Parry attempt and wrong guess | `parry-attempt`, `parry-fail` | `block` |
| Signature strips | `exchange/cross`, `exchange/hook`, `exchange/elbow`, `exchange/gnpguard` | Shared animation |
| Eight fighter looks | Skins listed under Roster | Borrowed art |

- **Parry tracks** go in `extra.json` with 41 cells, and are picked up by name with no code change. The lead is the **defender**, and the partner is the puncher.
- **Signature strips** need one line each in the `BON_SIG_ART` dictionary in `ringside/build.py`.

## Your files I changed

- `ringside/build.py`: sheets are now embedded in sorted order. File order differed between machines, so `--baseline` failed here even though the content was identical. Submission text now reads "an arm triangle". Embeds the career jab.
- `ringside/more.js`: the parry art mapping.
- `ringside/live.js`: refreshes when a fighter keeps an ID but changes skin.
- `ringside/board.css`: the Cage button covered the control-time column, so it moved to the bottom right of the cage.
- `ringside/dom.js`: his ratings, see Tuning.
- `verify.py`: runs `parrytest.cjs`, `ratingtest.cjs` and `careertest.cjs` too.

New files: `local/game/career.js` (rules, no page code), `local/game/career-ui.js`, and the two tests.

`verify.py --baseline` checks for your exact page, so it is expected to stop now. `merge-reference/` still shows your version and was not regenerated.

## Saves

- Same browser key, `tott.v1`. New fields are `unlocked` (list) and `career` (object or null). Old saves load with an empty unlock list and keep their records.
- Careers from before the style ratings are converted on load. Record, rank, unlocks and training carry over, and a fight in progress starts again.
- Career fights save at every round break and resume there.
- `MMA.STATE` is now 9. Increase it with any change to saved fight state.

## Roster: 15 fighters

Five per specialty, in `roster` in `local/game/data.js`. Dom is the 15th and still comes from `ringside/dom.js`, now at a hidden overall of 95, the best in the game.

- **Boxing:** Vance, Dunmore, Quill, Soto, Mannix
- **Wrestling:** Brusk, Dom, Hale, Kove, Yorke
- **Jiu-jitsu:** Renn, Calloway, Ferran, Aldous, Strand

**Eight of them borrow art through `rig.skin` and need their own look:** Soto (dunmo), Mannix (vance), Hale (quill), Kove (callo), Yorke (brusk), Ferran (callo), Aldous (renn), Strand (vance). When a skin is ready, add it to `skins.json` under the fighter's ID and remove his `rig` line.

The menu is now three columns with a You / Opponent switch. Dom keeps his portrait inside the Wrestling column and his nickname moved to the matchup panel. That replaced the Dom button code in `build.py` and `style.css`. Do not sort fighters by strength on screen, since overalls are hidden.

## Automatic fights

- **About two decisions a round.** Most moments now settle themselves. `MMA.wants` decides which ones stop the fight for the player: hurt fighters, submissions and parries first, then a quiet-round choice. Limits are in `checks` in `data.js`.
- **Tendencies.** Ten habits per fighter, 0 to 100, in `tendTable` by style, with personal ones in `twists` (Dom's are also in `ringside/dom.js` as `tend`). They steer every automatic move, call and plan. The menu shows the two strongest in words.
- **Three hidden stats**, 0 to 100, in `hiddenBy` in `data.js` (Dom's are also in `ringside/dom.js`): `iq` (smart calls over habit, better plans and adjustments), `agg` (pace and risk) and `fat` (fatigue rate, higher tires faster). Never show them, in numbers or words. They are separate from the hidden overall.
- Commentary has a new line, "Vance's instinct: get up now." It has no action and needs no art.
- Submissions finish or fail sooner. The lock loop plays for fewer exchanges than before.

## Tuning

- **Style ratings.** Ratings now come from a style and a hidden overall (0 to 100), set in `styles` in `local/game/data.js`. A 90 boxer strikes in the high 90s with a ground game in the 50s. `MMA.overall(fighter)` reads it back. Do not show that number in the game.
- **New rating: `tdd`**, takedown defence. Every fighter record needs all eleven ratings in `MMA.STATS`.
- **New fighters:** pick a style and an overall, then `MMA.ratings(style, overall)` gives the numbers. For a new style, add a row to `styles`.
- **Dom** is a Power wrestler at 95. I replaced the provisional numbers in `ringside/dom.js`.
- **Offense and defense are split:** `str` and `def` on the feet, `gof` and `gdf` on the ground. Clinch offense and defense are hidden mixes of the two, in `clinchOff` and `clinchDef` in `data.js`. Do not show them.
- **Jiu-jitsu is its own rating** (`sub`), apart from wrestling and ground ratings. It locks submissions: `subNeed` in `data.js` sets the rating each of your ten techniques needs, from the rear naked choke and kimura (everyone) to the omoplata (86). A fighter never attempts, or shows the animation for, one he does not know. The menu preview still plays all of them. `subtest.cjs` gives both fighters every technique so it can test the art.
- **Win curve (Alex's numbers).** `winCurve` in `data.js` sets how often the better overall wins with nobody steering: 1 point 50.5%, 9 points 55%, 14 points 80%, 20 points 95%. Every fight is staged to match it, so change the curve there and not the ratings.
- **Style matchups.** `styleOdds` sets each style against each other at equal overalls, for example a wrestler over a boxer 63%. The effect fades after a 10-point gap.
- **Calibration.** `edgeFor` and `styleEdge` are measured, not designed. After changing moves, tendencies or the engine, run `node ringside/balance.cjs 500 styles`, then `120 roster`, then `200 curve`, and paste in the results (`edgeFor`, `styleEdge`, `trim`). `node ringside/balance.cjs 100` prints the report.
- Your six submissions and AI weighting are kept as you set them.
- Parry numbers are in `parry` in `data.js`.
- Played on autopilot, careers that win the belt take about 19 to 22 fights.
