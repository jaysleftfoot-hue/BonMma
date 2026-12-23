# BonMMA | Handoff for Claude

**Goal** — Integrate the latest BonMMA visuals into the current game, keep the existing fight logic and saves working, then implement the remaining career and defense features. Compare against the supplied demo before changing code. Preserve any newer work in the host project.

## 1. Establish the reference

- Open **BonMMA-Dom.html** for the self-contained demo. **BonMMA-Dom.png** is a sample layout with illustrative numbers. The public demo is at https://bonmma-fight-night.woodypassionflower128.chatgpt.site.
- From the extracted folder run `python3 verify.py --baseline` with Node.js on PATH. Tested with Python 3.12 and Node 24 on Linux. The command rebuilds the page, compares it byte for byte with the bundled game, and runs the automated tests. No server, package install, or publishing credentials are needed for the baseline.
- For a visual reference, select Dom and use the preview menu to play individual moves, slow down or pause. Start a fight to see the live jumbotron. Open `ringside/board-example.html` for a separate interactive sample with simulated values.

## 2. Choose the correct integration path

**If the current project already has a newer engine**, review `merge-reference/changes.diff` first. It shows the source-level differences between the included template and four game modules extracted from the working build. Merge the relevant changes selectively. The reference files omit the injected board, HUD and animation preambles. They depend on those components and cannot run alone. Avoid overwriting newer balance, career or save code. Check for existing IDs before adding roster entries or moves.

**If continuing this exact demo**, edit `local/game/` and `ringside/` and run `python3 verify.py`. The generated page is `sites/bonmma/dist/index.html`. Keep BonMMA-Dom.html as the original baseline. The builder uses exact string replacements, so changes to the template can break injection. Check the output after every merge. Editing generated HTML or merge-reference files will not change future builds.

## 3. Preserve these implemented features

| Component | Integration points and checks |
| --- | --- |
| Arena | Keep the five rotating sponsor backgrounds in local/game/art/cage*.png and the full-width ribbon. Retain the clean pillars, compact cage and focus mode. |
| Shared rigs | Use ringside/BonRig.json, rig-core.js and skins.json. The bank holds 75 tracks, including 46 exchange clips. Keep the same fighter ID and corner through all layers. The host can register one custom move and inherit the rest. See ringside/README.md for the custom jab example. |
| Event playback | Keep event.action, who, kind, pose, origin and view. Capture origin before the move changes position. Use the original top fighter for sweeps, reversals and escapes. Render the event snapshot as it plays. Pass a new action array per event. Wire pause and speed to MMA.stop and MMA.quick. |
| Submissions | Preserve ten techniques and eleven position variants in sub.json. Kimura uses kimuraB when the attacker is underneath. Check legal positions against the host. Only confirmed submission finishes trigger the live X-ray. Respect reduced motion and the X-ray toggle. The demo adds six moves and adjusts AI weighting. Review those tuning choices before merging into a rebalanced engine. |
| Jumbotron and health | See INTEGRATION.md for wiring. Capture cumulative totals when emitting each event. Keep bonus statistics out of damage calculations. Track head, body, legs, stamina, stun, timer and round separately. Load board.js before the engine uses BonBoard. Load hud.js before the UI uses fightPanel. Keep board.css and style.css. |
| Dom | Keep ID dom and display name Dom. Nickname is **The Dinner Demolisher**. Use the final name token so single-word names work. His power-wrestler ratings are provisional. Keep his selection portrait and all six sheets. The Dinner Service sponsor stays unchanged. |

## 4. Remaining work for Claude

1. **Career unlock.** Keep Dom available immediately in the demo. In career, leave him in the opponent pool while locked. Call DomGuest.afterFight after a completed career fight, persist the returned IDs in the player's save, and gate selection with DomGuest.available. See INTEGRATION.md for the call signature. Default old saves to an empty unlock list. Verify wins in either corner, draws, defeats, repeated wins and reloads. The helper is included. The career loop and permanent save integration are still needed.
2. **Parry system.** Check the host for newer work first. This demo has guard, movement, defensive modifiers and a ground arm jam. A jab miss can print “parries” without an actual parry outcome. Implement a distinct engine result for attempted, successful and failed parries. Decide eligibility and timing, charge stamina, apply the appropriate consequence once, and consume or expire the counter opportunity. Keep ordinary misses and blocks distinct. Emit a stable event for each outcome so the art can follow the simulation. Until bespoke art is supplied, use an explicitly mapped fallback. Do not trigger parries from commentary text. Treat kick checks and catches as separate mechanics if required.
3. **Career signatures.** Store equipped move IDs per fighter. Restore the chosen art after loading the save through MMA.rigs.register. The existing custom jab is an example. Keep the shared fallback for missing frames. Request paired art when new moves change both fighters' contact points.
4. **Playtest.** Test portrait and landscape Safari on an actual iPhone. Check the longest name, Dom’s glasses, scoreboard, sponsor ribbon, expanded cage, low stamina, submission prompt, tap-out, pause, fast playback and rematch. Verify accuracy with zero strikes thrown. Check the score display after a round change and after a fresh fight. The automated suite uses simulated canvas calls and cannot establish device layout or frame rate.

## 5. Return to the owner

Provide a playable build and the updated editable source. Report changed files, any save migration, what was tested on-device, and any missing animation IDs or tuning decisions. Keep the original package intact as a reference.

For art regeneration only, install Pillow (tested with 13.0.0). Follow ringside/README.md. Standard builds use the supplied PNGs. Run the generators only in a working copy because they overwrite the sprite sheets and frame tables.
