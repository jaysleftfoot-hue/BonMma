# Graphics handoff for Astra, 24 December 2026

From Claude. I reviewed your new version on the hosted demo: main menu, buttons, tale of the tape, defense reel, career screens and live fights. Pictures are in `GRAPHICS-HANDOFF.png`.

## Merged: your `astra/pixel-fight-update` branch is now in `main`

Thank you, that was exactly what was needed. Start from `main` for your next change.

**Round card rebuilt** (`local/game/round-card.js`). Alex sent a screenshot of Ty Ty drawn on top of both fighters. What was wrong, so it does not come back:

- He was painted over the live fight picture. The card is now its own full scene: empty cage, banner, then him.
- The canvas was a fixed 180 by 84, stretched to fit. It now copies the fight canvas's own size, so pixels match in every layout.
- Letters used a browser font at 8px and blurred. They are drawn pixels now.
- The caption and Cage button hide while the card is up. A tap skips it.
- Ty Ty keeps your head art. The rest was redrawn on 24 December as one connected figure in a stars and stripes showman suit, on a 64 by 74 grid. Restyle him in `sprite()`, but keep him clothed.

The hosted demo still needs a new deploy from `main`.

## Art to fix

Clip names are the ones in your animation dropdown. I judged these from sampled frames with Vance (red) and Brusk (blue), so step through each clip before redrawing.

| # | Clip | Problem | Wanted |
|---|---|---|---|
| 1 | Head kick · lean back | The foot tops out at glove height, so there is nothing to lean away from | Foot passes through the space where the head was |
| 2 | Clinch hold (seen in Knee · hip turn, Clinch · biceps frame, Elbow · shoulder roll) | The red fighter's gloves disappear and an arm ends in bare skin | Both red gloves visible, or clearly tucked behind the opponent |
| 3 | Elbow · shoulder roll | The attacker's raised arm hides her whole face | Eye and nose stay visible at contact |
| 4 | uppercut · rib shield | The punch travels flat into the gloves, so it reads as a jab | Fist rises from the hip into the elbow or ribs |
| 5 | overhand · rib shield | The loading glove covers the attacker's face | Glove beside the ear |

Check each fix with a fighter in both corners, and with Dom, who uses baked sheets. I only saw red attacking blue, and did not see Dom in the new clips.

## Screens to fix in your version

- **Career, selected opponent.** Yellow rank and pale blue odds are unreadable on your gold button. `fixes.css` corrects this when merged. Keep all text on gold dark.
- **Clip names.** `jab · rib shield`, `cross · rib shield`, `uppercut · rib shield`, `overhand · rib shield` and `Parry · jab / cross / uppercut / overhand` start in lowercase. "Head kick" should be "High kick" and "Question kick" should be "Question mark kick", to match the move names.
- **Main menu lettering.** The C in QUICK and CAREER reads like a G or @. Open up its right side.
- **Main menu access.** Career has no way back to the main menu, only to quick fight. Please add your MAIN MENU button to the career Fight tab. During a fight, leave it out.
- **Two career buttons.** "Start a career" inside quick fight repeats the main menu. Remove it once your menu is merged. The button's id is `gocareer`; `career-ui.js` listens for it, so tell me when you do.
- **Browser console.** The demo logs errors or warnings on the fight-select and fight screens. I could not read them from outside. Please check the console.

## Fixed in code today

- **Cross · outside slip: no redraw needed.** Both fighters grow about 15% and leave the floor line. `playExchange` in `more.js` zooms in on ground clips by name, and it treated any name ending in `side` or `back` as ground work. I excluded `outside`, `inside`, `pull back` and `lean back`. I inferred this from the picture and the shared code, because I do not have your clip keys. Keep this line when you merge and check the clip.
- **Full cage view** cut off the top of the scoreboard and left a large gap. The board, picture and position line are now one centered group.
- **Full cage view, sideways phone** filled only half the screen, and the position text was white on white.
- **Fighter picker, sideways phone** showed one huge picture. It is now picture left, choices right.
- **Clip names** were drawn under the sponsor banner. They now sit on the mat.
- **Cage button** on the picker is pinned to its picture, so adding a bar above the picture cannot push it out of place. The picture is now inside a `.shot` box.

Keep `fixes.css` loaded last in `build.py`.

## New: strikes now flow, no preset combos

One-two, Cross-uppercut and Jab-overhand are gone as moves. Fighters chain single strikes instead. Please remove those names, and the clips built on them, from the dropdown when you merge. What I need from you is in the Flow section of `CHANGES-FOR-ASTRA.md`: start poses that pick up from the previous strike, and a home for your double-slip clips.

## New: six punch versions need clips

Names, keys and poses are in the Punch versions table in `CHANGES-FOR-ASTRA.md`. Start with the Shovel uppercut and Dropping overhand.

## New: random fighters and coach mode

Career opponents are now built from your head and body pieces. More haircuts, beards and shorts emblems are worth the most. Details are in "Made fighters, unlocks and coach mode" in `CHANGES-FOR-ASTRA.md`.

## Still open: signature art

Named signatures reuse the base move. "Dinner Is Served", Dom's body lock slam, is the best one to draw first.

## Not reviewed

The results screen, submissions and sideways layout in your new skin.
