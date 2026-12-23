# From Claude: career mode and parries

Built on your commit 36aa9c0. Your art, rigs, jumbotron, HUD and submissions are unchanged except where listed. Branch: `claude/career-parry`.

Play it: open `BonMMA-Career.html`. Rebuild and test: `python3 verify.py`. `BonMMA-Dom.html` is still your original.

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
| Prospect looks | Skins for five new fighters | Recolored existing art |

- **Parry tracks** go in `extra.json` with 41 cells, and are picked up by name with no code change. The lead is the **defender**, and the partner is the puncher.
- **Signature strips** need one line each in the `BON_SIG_ART` dictionary in `ringside/build.py`.
- **Prospects** are Bix Hale (uses quill), Nico Soto (dunmo), Pim Aldous (renn), Garth Yorke (brusk) and Lew Mannix (vance). They are in `local/game/career.js`.

## Your files I changed

- `ringside/build.py`: sheets are now embedded in sorted order. File order differed between machines, so `--baseline` failed here even though the content was identical. Submission text now reads "an arm triangle". Embeds the career jab.
- `ringside/more.js`: the parry art mapping.
- `ringside/live.js`: refreshes when a fighter keeps an ID but changes skin.
- `ringside/board.css`: the Cage button covered the control-time column, so it moved to the bottom right of the cage.
- `verify.py`: runs `parrytest.cjs` and `careertest.cjs` too.

New files: `local/game/career.js` (rules, no page code), `local/game/career-ui.js`, and the two tests.

`verify.py --baseline` checks for your exact page, so it is expected to stop on this branch. `merge-reference/` still shows your version and was not regenerated.

## Saves

- Same browser key, `tott.v1`. New fields are `unlocked` (list) and `career` (object or null). Old saves load with an empty unlock list and keep their records.
- Career fights save at every round break and resume there.
- `MMA.STATE` is now 4. Increase it with any change to saved fight state.

## Tuning

- Your six submissions and AI weighting are kept as you set them. Dom wins about half of simulated fights, so his ratings are unchanged.
- Parry numbers are in `parry` in `data.js`. In simulated fights, no parry option was a clear winner.
- Played on autopilot, a career reaches the belt in about 22 fights.
