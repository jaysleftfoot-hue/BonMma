# From Claude: career mode and parries

**Latest graphics to-do list: `GRAPHICS-HANDOFF.md` (24 December).**

Built on your commit 36aa9c0. Your art, rigs, jumbotron, HUD and submissions are unchanged except where listed. Now merged into `main`.

Play it: open `BonMMA.html`. Rebuild and test: `python3 verify.py`. `BonMMA-Dom.html` is still your original.

**Current focus (from Alex): career mode.** It is on and playable. See `CAREER-PLAN.md`.

## New: career mode extras (from Alex, 25 December)

All use existing art. Rules are under `CAREER EXTRAS` in `local/game/career.js`, tests in `ringside/featurestest.cjs`. Old saves load, and a career is still 26 fights.

- Legacy card at the end of a career (grade, feats, copy to send friends).
- Call your shot before boss, title and rival fights. Boss rematches and trilogy deciders have new lines and bigger purses.
- Dilemmas from Crab, Christian, Dom and Josh. Short-notice fights. Guest training partners (beaten bosses).
- Study the tape, cutman between rounds, and two mild injuries (cut, bad hand).
- New CSS hooks: `.legacy`, `.dilemma`, `.short`, `.injury`, `.arc`, `.shots`, `.cut`.

**Art wishes** (nothing is blocked on these):

- A cut over the eye and a taped hand on the player's fighter while injured.
- A cutman with an ice pack for the round break.
- A small picture for each dilemma (today it is the friend's portrait): kitchen apron shift, Dom's dinner, Crab's quiz, Josh's card table, karaoke.
- A short-notice phone call card and a frame for the legacy card with a grade stamp.
- Newspaper and belt scenes are in now (see the end of this file).

## New: Josh "Short King" King, bookie first, fighter later (from Alex, 25 December, 02:17)

- **Normal careers:** he is not a fighter. He calls now and then and pays the player to lose (`BETS` in `career.js`). Each bet taken fills one of five bars at the commission. Five bars: contract revoked, the career is over and starts from nothing. Going down in round one counts twice. Winning anyway makes him angry.
- During a fixed fight there is a **Take the dive** button.
- **New Game Plus:** he is a boss on the ladder instead, and nobody calls. Beating him unlocks him in Fight Now. Wrestler, Texas, id `king`, signature **Double or Nothing** (a blast double with twice the slam, and it costs him when it is stopped).
- **His look** (`looks.js`): Dom-style face, camo cap with a small gold crown, navy pinstripe shorts, drawn shorter than everybody else (`tall`). Based on a photo that is not in the repo. Please do not put a real team logo on the cap. A phone or napkin picture for the call card (`.bet` in `eightbit.css`) would be great.

## Bon has his real voice (from Alex, 25 December, 01:20)

- **Bon is Alex, in his own voice.** All 21 calls and the 17 roster names are his real recordings. The made-up career opponents use a voice model taught from his takes. The old computer voice is gone.
- `voice.json` has new keys: `w:Full Name|Nickname` is one whole take of a roster name, with the times where the nickname and last name start. `intro.js` uses it when it exists.
- The scripts are in `ringside/voice/bon/`. His raw recordings are not in the repo.

## New fighter: Christian "The Manager" Morrissey (from Alex, 25 December, 00:50)

- **Jiu-jitsu, 90+ in Quick Fight, from Marshfield, Massachusetts.** Id `manager`. He runs a restaurant.
- **Second to last boss.** He always holds #1. He shows up once you are ranked #3 or better, and Dom's title fight stays closed until he is beaten.
- **Signature: Good Boys Resolution** (`goodboys`). It only opens when the other man's **body health is under 25%**, and then it always finishes. His punches from the top and every hold he takes also wear down the body (`closing` in `data.js`).
- **Sponsor: The Manager's Special** (hype 26, middle of a career). It ends when you beat him. New banner `local/game/art/cage5.png`.
- **His look** is in `looks.js`: Dom-style face (`face`), short dark hair, blue eyes, bare chest, white waist apron with a gold fork (`apron`), green shorts. It is based on a photo that is not in the repo. **Please polish him, keep the apron,** and draw a special animation for his finisher. Today it borrows the arm triangle.

**HOUSE STYLE from Alex, for every new fighter from now on: closer to Dom than to Crab.** A 16-pixel head in three-quarter view with both eyes, brows, nose and mouth. Bare chest, broad shoulders, warm skin shading. One thing nobody else wears (Dom has the headset, Christian the apron). Set `face` on his cast entry in `looks.js`.

- `ringside/finishertest.cjs` checks the rules. His name is recorded for the announcer.

## Ground physics with real choices (from Alex, 25 December, 00:15)

**The ground works on weight now, and the player still decides every exchange.** No ratings changed.

- `ground` in `local/game/data.js` is the model. `s.g.hold` is how settled the top man is (0 to 100). `s.g.lean` is where his weight is (-1 back, 1 forward). Both carry over from one exchange to the next. Every move shifts them, and a near miss still gains something.
- Weight forward can be swept or rolled. Weight back can be stood up on. Whatever the bottom man tries opens something for the top man (`gives`).
- Holds are a tug of war. Squeeze beats peeling, a burst beats a squeeze, adjusting stops a burst. The 45% coin flip is gone.
- The panel shows control, weight and the player's real chance on every button. A fighter with high fight IQ sometimes gives nothing away.
- Events carry `view.g` (`hold`, `lean`). The top man's body already shifts with his weight and scrambles shove both bodies. **Useful for art:** poses for heavy control and for sitting back would fit well here, and an icon for the weight arrow.
- New CSS class `.mat-state` in `eightbit.css`. Please restyle it if you like. `ringside/groundtest.cjs` checks the rules.

## Shot speed and Shot power (from Alex, 24 December, 23:15)

**Two new ratings replace Takedowns: Shot speed and Shot power** (`tsp tpw` instead of `wre`). Takedown def. stays. A fighter has 13 ratings now. Old career saves convert themselves.

- `drive` in `local/game/data.js` is the model. First a race to the hips, Shot speed against reaction. How early he arrives is how deep he is. Then a shove, Shot power against the hips. Tired men and kicked legs hold less.
- One result decides the finish, the slam damage, the reversal and the counter knee.
- Events: `deep` (0 to 1) on `stage:'in'`, `force` (about 1) on `stage:'finish'`. The body physics lands harder with more force. **Useful for art:** a bigger mat shake above 1.2.
- New drill **Sled drives** (Shot power) at the two wrestling gyms and the elite gym. Takedowns is now called Shot entries. `M.mix(f,'wre')` still gives one rough number.

## Punch and kick ratings, physics decides strikes (from Alex, 24 December, 22:05)

**New ratings: Punch speed, Punch power, Kick speed, Kick power.** They replace Feet offense, Power and Speed (`psp ppw ksp kpw` instead of `str pow spd`). A fighter has 12 ratings now. **Please use these if you add a fighter or a stat screen.** Old career saves convert themselves.

- `strike` in `local/game/data.js` is the model. A strike has a reach in metres and a speed in metres a second. The other man has a reaction time from Feet defense. Whoever wins that race decides if it lands. Being tired slows both.
- One timing error per strike (about 26 thousandths of a second) is the only chance left. It decides if it lands, how clean it is, the damage and the knockout. Knockdowns only come from clean shots. The "good night" luck roll is gone.
- Being hit first spoils what you were throwing. Walking into a punch hurts more.
- `M.mix(f,'str'|'pow'|'spd')` still gives a rough single number for plans, the clinch and slams.
- Strike events carry `clean`, 0 to 1. The body physics uses it, so a flush shot moves the man more. **You can use it for art too**, for example a bigger impact spark above .85.
- Takedowns, submissions and the ground keep their own rules, apart from Punch power counting on the ground.
- After changing ratings or moves run `ringside/balance.cjs` in this order: styles, match, curve, roster. `ringside/striketest.cjs` checks the rules.

## Body physics (from Alex, 24 December, 21:45)

**Fighters are active ragdolls now.** Your clips are still the source of every move. They tell the muscles where to go, and physics decides what happens to the body.

- `ringside/physics.js` is the simulation: 11 weighted joints, bones, gravity, footwork, the fence and the mat. No game rules. `ringside/stage.js` joins it to your clips and draws the result.
- **Results still come from the ratings.** The engine decides who lands, how hard and who wins. Physics only decides how the bodies react.
- A strike that lands homes in on where the target is. The hit uses the limb's real direction, the move's damage and the fighter's Power. The man who is hit no longer plays an authored reaction. Knockouts and knockdowns are ragdolls, so no two are the same.
- **What this means for art:** lead (attacker) clips matter most. Partner reactions are used for misses, blocks, clinch and ground. The contact frame is found automatically: the furthest reach of the striking limb.
- **Dom's sheets are still used** whenever physics has not moved him. While he is being hit he is drawn from the skeleton, with shorts in his corner's color. Career art registered with `rigs.register` also keeps its frames.
- `M.physics = false` turns it off (there is a switch in the dev menu). Reduced motion uses the old drawing.
- `ringside/physicstest.cjs` checks stability, force, falls and recovery.

## Takedowns you can fight (from Alex, 24 December, 20:40)

**Nobody goes straight to the mat from a shot any more.** A takedown that gets in stops at the hips. Then both fighters answer, and Takedowns against Takedown defense decides it. The numbers are in `shots` in `data.js`, the rules in `contest()` in `engine.js`.

- Defender: sprawl, whizzer, knee, grab the neck, roll. Shooter: drive, turn the corner, lift. The player is asked from both sides, up to four times a round.
- **Your clips are reused:** `takedown`, `stuffed`, `trip` and `balance`, held at frame 12. Events carry `stage`: `in`, `finish` or `stop`. The view carries `shot`, the corner holding on.
- **Art that would help most:** a stuffed shot ending in a back take, a knee meeting a shot, a guillotine catch, and a roll that ends on top.
- Takedowns are their own group on the stats screens. The roster has more spread in both ratings, and everyone was rebalanced.
- **Dom's full name is Dom Marioni.** The scoreboard and HUD now say MARIONI.

## Jacob “Crab” Crabtree, first boss, dev menu (from Alex, 24 December, 20:15)

- **New fighter `crab`:** Kentucky boxer, 93 overall. Heavy hands, strong defense on the feet and the ground, poor ground offense. He is Alex's friend. **Alex's rule: friends are 90 or better in Quick Fight.** Use `career:` in `data.js` to tone them down in career only.
- **His look** is in `looks.js`: black cap with a little crab (`cap`), navy long sleeves (`rash`). Please polish it, and keep the top on. A gym logo and a crab for the cage would be great.
- **Crabs MMA Tutoring** is a career gym. Its sponsor banner stays as it is.
- **First boss moment:** Crab calls you out after two career fights. No other boss appears before you have met him (`FIRST` in `career.js`). Boss and title fights in career now get the Bon and Cheese intro.
- **Secret dev menu** (`local/game/dev.js`): Defense Reel, tap Pause six times quickly. Please keep the `freeze` button's id.
- The roster is 16 now, so the Quick Fight grid has a fourth row.

## Winner cutscene (from Alex, 24 December, 19:50)

**Bon announces the result, then Cody raises the winner's hand on the last name.** It plays in every mode after the Official result button.

- The script is `verdict()` in `intro.js`, started by `M.outro`. Title fights get "and new" or "and still".
- It uses your `ceremony()` drawing as it is. `codyScene` covers the banner until the arm goes up. The results screen then opens with the hand already raised (`M.handRaised`), so it does not play twice.
- The setting is shared with the intro: Rules tab, Bon and Cheese.

## Full play-by-play is back (from Alex, 24 December, 18:45)

**Please keep every line of commentary in the fight log.** The filter that hid strikes, defenses and takedowns is gone, and Alex wants it to stay that way. The log also stays visible, a few lines tall, while a decision is open.

## Announcer intro and billed names (from Alex, 24 December, 18:10)

**Nicknames now sit inside the name:** Nico “Half Step” Soto. Use `M.billed(fighter)` anywhere a full name appears. Last names alone stay as they are on the scoreboard and HUD.

**A ring announcer introduces both corners in Quick Fight.** This is a test, so career does not have it yet. It is `local/game/intro.js`, called after `begin()`.

- **The announcers are Bon and Cheese** (from Alex). Bon has short dark hair, a full beard, freckles, and a purple show jacket over a black V-neck. Cheese is a fluffy cream cat who rides on his shoulder and meows. Please polish them in `BON`, `CHEESE` and `announcer(pose, open, cat)`. They are drawn from a photo of a real person and his cat, so keep it friendly. The photo is not in the repo.
- **Bon's voice is recorded:** six lines and every first name, nickname and last name, in `ringside/voice/voice.json` (Kokoro, Apache 2.0). `intro.js` turns the clips 8-bit as they play. **If you add or rename a fighter, run `ringside/voice/make_voice.py`.** Pronunciations are in `SAY` in that file. `introtest.cjs` fails if a name is missing. Music, crowd, bell and meow are still made in code.
- **Setting:** Rules tab, Fight intro: sound, silent or off (`save.intro`).
- `M.introFighter` in `more.js` draws one fighter alone. `ringside/introtest.cjs` checks the script and every name.

## Round clock (from Alex, 24 December, 17:30)

**A round is one real minute of action, with the clock ticking from 5:00 to 0:00.** Decisions and pauses freeze it. `M.ROUND_REAL` in `ui.js` sets the length.

- `M.pace` shares each exchange's time between its clips, using the waits in your `motionTiming`. You can still tune those freely: the round stays a minute. Clips play at 0.72 to 1.3 times your timing.
- Leftover time on the feet shows your `circle` track. Knockout timing is unchanged.
- `hud.js` draws the digits in `fightClock`, inside `#hudclock`, so they tick without redrawing the panel. Please keep that id.
- `ringside/clocktest.cjs` checks it.

## Your v28 is merged (24 December, 17:30)

Everything in PR #2 is in `main` apart from one item: tabbed Quick Fight, compact fight controls, strike blending, `motionTiming`, shorter submission banner.

- **Ty Ty's bikini is not included.** He is based on a real person, so he stays clothed. Your random pick between two outfits is kept: `freedom` (stars and stripes) and `gala` (blue sequins, gold boots), through the `outfit` argument in `round-card.js`. Please leave the bikini out of future branches.
- **Fixed on top:** the chosen corner keeps its red or blue so the rating is readable, Fight is pinned to the bottom of the screen, the cage is shorter in landscape, the submission banner uses the 8-bit font, and the roster says how to unlock fighters. `boardtest.cjs` matches the new roster.
- **Please start your next branch from `main`**, and build with `python3 ringside/build.py`.
- **GitHub Pages now hosts the game** from `BonMMA.html` on `main`: https://jaysleftfoot-hue.github.io/BonMma/

## 8-bit skin and Ty Ty (24 December, evening)

**From Alex: every menu and button is 8-bit, and the ground game stays its own thing, as you built it.**

- **`ringside/eightbit.css` is new and loads last.** It decides fonts, buttons, panels, meters, stats and scorecards. Rules: two fonts, flat colors, 3px hard edges, stepped corners. No gradients, glows, blurs, rounded corners, tilts or italics. Please add new screens in that style. Button colors still come from your `--mid`, `--rim` and `--low` in `broadcast.css`.
- **Fonts:** `Bon Block` (Press Start 2P) for buttons and titles, `Bon Text` (VT323) for reading. Files and open licenses are in `ringside/fonts/`. They replace the embedded `Bon Pixel`.
- **Your files I changed:** `hud.js` and `board.js` use the new fonts and flat fills. `submissions.js`, `more.js` and `looks.js` have new canvas fonts. `lobby.js` has a clearer C and no shine lines. `pixel-ui.css` lost its font lines.
- **Ty Ty** is redrawn in `round-card.js` as one connected figure with your face for him. He wears a stars and stripes showman suit (our own design, no real logos). He is based on a real person, so please keep him clothed.
- **Please redeploy the hosted demo from `main`.** I cannot update it.

## New in this update

**The striking set is now (from Alex):** jab, cross, uppercut, overhand, low kick, high kick and special kicks. All are joint tracks on your rig, in `ringside/newmoves.py`, run by `exchanges.py`, so every look and Dom's guest sheets have them. I rebuilt `extra.json`, `BonRig.json` and the `-x0`, `-x1` sheets with your scripts.

- **Redrawn:** `jab` and `cross` now replace your originals in the bank, with a bigger wind-up, full extension and a knockback. `legkick` and `headkick` are new paired tracks that replace the old strike-sheet versions in fights.
- **Head or body:** the engine picks the target of every punch thrown at range. The event carries `target: 'head'` or `'body'`. Every punch and combo has a second track for the body, named `jab-body`, `cross-body` and so on.
- **Punches to learn:** `uppercut`, `overhand`
- **No preset combinations any more** (`onetwo`, `crossupper`, `jabover` are gone). See Flow below.
- **Special kicks:** `teep`, `spinkick`, `wheelkick`, `questionkick`, `flyknee`
- **Takedowns:** `single`, `blast`, `anklepick`, `suplex`, `slam`, `hiptoss`
- **Switched off, not deleted:** hook, body shot, body kick, liver shot, spinning backfist, superman punch, calf kick. See `retired` in `data.js`. No art is needed for these.

Please polish any that look stiff. Contact points are in `HITS` in `constraints.py`, and `contact_test.py` allows faster limbs on these.

**Seven new submissions borrow existing holds and X-rays** through `art` in `data.js`. They need their own, in this order: heel hook (ankle), D'arce (armtriangle), armbar from guard (triangle), north-south choke (armtriangle), twister (rnc), toe hold (kneebar), gogoplata (omoplata). Add each to `sub.json`, then delete its `art` value.

**Would be great to have:** a small logo or interior for each of the 10 gyms, and sponsor patches for the shorts. The game does not have slots for these yet, so tell me the sizes you want.

**Your files I changed:** `looks.js` has `wear(id, look)`, so the career fighter can use any look. `live.js` reads `MMA.adPool` to choose banners. `submissions.js` takes an optional title and position. `build.py` no longer embeds the sample career jab, because it showed the old Vance. The files are still there and `rigtest.cjs` still covers them.

## Done from START-HERE section 4

1. **Career unlock.** Dom is an opponent from day one and locked as a playable career fighter until he is beaten. `DomGuest.afterFight` and `available` are both wired in. He is still open in quick fights.
2. **Parries.** A real engine result. Every attempt gives an event with `parry: 'attempt'`. If a strike comes back, there is exactly one more event with `parry: 'success'` or `'fail'`, plus `versus`, the move ID it met. Commentary never decides anything. Misses no longer say "parries".
3. **Signatures.** Moves are stored in `save.career.sigs` and art is registered again on load with `MMA.rigs.register('me', ...)`. Your career jab shows for a Vance-look fighter with Jab equipped.
4. **Playtest.** Emulated phone sizes only: 390x760, 320x568 and 760x360 in Chromium. **Not tested in Safari or on a real iPhone.**

## Art that would help most, in order

| Needed | Name the game looks for | Used until then |
|---|---|---|
| Parry that works | `parry-jab`, `parry-cross`, `parry-uppercut`, `parry-overhand` | The puncher's own track with the defender swaying back |
| Parry attempt and wrong guess | `parry-attempt`, `parry-fail` | `block` |
| Signature strips | `exchange/cross`, `exchange/uppercut`, `exchange/overhand`, `exchange/gnpguard` | Shared animation |

- **Parry tracks** go in `extra.json` with 41 cells, and are picked up by name with no code change. The lead is the **defender**, and the partner is the puncher.
- **Signature strips** need one line each in the `BON_SIG_ART` dictionary in `ringside/build.py`.

## Slots and signatures

- Everyone has the basics: jab, cross, low kick, high kick. On top, a fighter carries up to two learned punches and two learned kicks. See `types` and `kits` in `data.js`.
- Everyone also has one named signature, in `signatures`. They reuse the base move's animation for now. **Signature art is the most fun thing left to draw:** Dom's is "Dinner Is Served", a body lock slam. Career players name their own, so those stay on the shared art.

## Flow (24 December)

Alex wants no preset combos. After every strike on the feet the engine decides whether to throw another, and which one. Fight IQ matters most: a smart fighter follows with what the last strike set up, goes where the guard is open, and stops when the chance is gone. Settings are in `flow` in `data.js`, the decision is `MMA.follow` in `engine.js`.

- Each strike in a run is its own event with its own `action` and `target`. Linked ones also carry `flow` (1 for the second strike, up to 4) and `link` (how well it was set up).
- Linked strikes play in about 0.7 seconds instead of 1.05. `more.js` speeds the clip up when `event.flow` is set.
- The three combo tracks and their body versions stay in the art files but nothing plays them, and I took them out of the dropdown.
- **Wanted art:** every clip starts and ends in the idle stance, so a run snaps back to guard between punches. Most useful would be start poses that pick up from the previous strike, first for jab into cross, cross into uppercut, cross into low kick and uppercut into cross.
- Your double-slip and combo-parry clips no longer have a move to belong to. The double slip would fit two misses in a row. Tell me the clip key and I will connect it.

## Punch versions (24 December)

The uppercut and overhand now have three specialist versions each, in `versions` in `data.js`. They play the plain uppercut and overhand clips today, through `base` and the `art` line in `more.js`. A new track with the same key takes over by itself (and `<key>-body` for the body version).

| Key | Name | What it does | What the art should show |
|---|---|---|---|
| `upquick` | Lead uppercut | Fast, cheap, links combos | Front hand, tiny dip, short path |
| `uppower` | Power uppercut | Most knockouts, hard to land | Deep knee bend, back hand from the hip, big follow-through |
| `upshovel` | Shovel uppercut | Goes to the body, drains gas | Elbow tucked, 45-degree angle into the ribs |
| `overloop` | Looping overhand | Goes around a guard | Wide arc, glove lands behind the ear |
| `overcounter` | Counter overhand | Punishes a miss or parry | Head slips outside first, then over the top |
| `overdrop` | Dropping overhand | Sets up the takedown | Level drop like a shot, glove comes over |

Draw `upshovel` and `overdrop` first. They look the least like the clips they borrow.

## Made fighters, unlocks and coach mode (24 December)

- **`local/game/maker.js`** builds random fighters from your pieces in `looks.js`: 11 skin ramps, 18 hair colors, 20 shorts, 14 cuts, 8 beards, 3 accessories. **Anything you add to `cuts` or `jaw` in `looks.js` can go straight into the mix:** tell me the key, or add it to `cuts` or `beards` at the top of `maker.js`.
- A made fighter carries `look` on his record. `MMA.looks.meet(f)` registers it. His frame (shoulders and shorts emblem) is rolled apart from his hair through `look.frame`.
- **Most wanted art:** more haircuts, beards and shorts emblems, since each one multiplies the variety. Then a coach portrait (older face, towel or cap over the same head), a retirement scene, and an "unlocked" card for a beaten boss.
- Locked fighters in Fight Now show your portrait as a silhouette (`.shut` at the end of `style.css`).
- When you merge your main menu, keep both routes: Fight Now only offers open fighters.

## Your files I changed

- `ringside/build.py` and `more.js`: the page no longer packs the recolored sheets for renn, dunmo, callo and quill, because `looks.js` draws them live. The files stay in the repo. This took the page from 16 MB to under 9 MB.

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
- `MMA.STATE` is now 15. Increase it with any change to saved fight state.

## Roster: 15 fighters

Five per specialty, in `roster` in `local/game/data.js`. Dom is the 15th and still comes from `ringside/dom.js`, now at an overall of 95, the best in the game.

- **Boxing:** Vance, Dunmore, Quill, Soto, Mannix
- **Wrestling:** Brusk, Dom, Gasanov, Radzhabov, Yorke
- **Jiu-jitsu:** Renn, Calloway, Ferraz, Moura, Strand

**Every fighter now has his own look** from your `ringside/looks.js`. `rig.skin` stays in place for motion weight and as a fallback. See `ROSTER-FOR-CLAUDE.md`.

The menu is now three columns with a You / Opponent switch. Dom keeps his portrait inside the Wrestling column and his nickname moved to the matchup panel. That replaced the Dom button code in `build.py` and `style.css`.

## Automatic fights

- **About two decisions a round.** Most moments now settle themselves. `MMA.wants` decides which ones stop the fight for the player: hurt fighters, submissions and parries first, then a quiet-round choice. Limits are in `checks` in `data.js`.
- **Tendencies.** Ten habits per fighter, 0 to 100, in `tendTable` by style, with personal ones in `twists` (Dom's are also in `ringside/dom.js` as `tend`). They steer every automatic move, call and plan. The menu shows the two strongest in words.
- **Three hidden stats**, 0 to 100, in `hiddenBy` in `data.js` (Dom's are also in `ringside/dom.js`): `iq` (smart calls over habit, better plans and adjustments), `agg` (pace and risk) and `fat` (fatigue rate, higher tires faster). Never show them, in numbers or words. They are separate from the overall.
- Commentary has a new line, "Vance's instinct: get up now." It has no action and needs no art.
- Submissions finish or fail sooner. The lock loop plays for fewer exchanges than before.

## Tuning

- **Style ratings.** Ratings now come from a style and an overall (0 to 100), set in `styles` in `local/game/data.js`. A 90 boxer strikes in the high 90s with a ground game in the 50s. `MMA.overall(fighter)` reads it back. It now shows as a number on the matchup panel, with every rating as a number in place of bars.
- **New rating: `tdd`**, takedown defence. Every fighter record needs all eleven ratings in `MMA.STATS`.
- **New fighters:** pick a style and an overall, then `MMA.ratings(style, overall)` gives the numbers. For a new style, add a row to `styles`.
- **Dom** is a Power wrestler at 95. I replaced the provisional numbers in `ringside/dom.js`.
- **Offense and defense are split:** `str` and `def` on the feet, `gof` and `gdf` on the ground. Clinch offense and defense are hidden mixes of the two, in `clinchOff` and `clinchDef` in `data.js`. Do not show them.
- **Jiu-jitsu is its own rating** (`sub`), apart from wrestling and ground ratings. It locks submissions: `subNeed` in `data.js` sets the rating each of your ten techniques needs, from the rear naked choke and kimura (everyone) to the omoplata (86). A fighter never attempts, or shows the animation for, one he does not know. The menu preview still plays all of them. `subtest.cjs` gives both fighters every technique so it can test the art.
- **Win engine (24 December).** The old win curve is gone. Four things decide a fight, each set in win-chance points in `weights` in `data.js`: overall 20 (a 10-point gap makes it 70%), style 13 (the most one-sided matchup), player 10 (great decisions all fight, Alex's number) and luck 10 (a good night, about one fight in six). Dice in the exchanges come on top.
- **Decision quality.** Every plan and call is graded from -1 to 1 on what the fighter could see, never on the outcome: `MMA.grade` and `MMA.planGrade`. It builds a running score that helps him land and makes him harder to hit. The log now says "Great read", "Solid" or "Risky one", and the results screen has a "What decided it" table from `MMA.breakdown`. **Would be great to have:** a small badge for each of the three grades, and a proper four-bar version of that table.
- **Calibration.** `edgeFor` and `styleEdge` are measured, not designed. After changing moves, tendencies or the engine, run `node ringside/balance.cjs 500 styles`, then `120 roster`, then `200 curve`, and paste in the results (`edgeFor`, `styleEdge`, `trim`). `node ringside/balance.cjs 100` prints the report.
- Your six submissions and AI weighting are kept as you set them.
- Parry numbers are in `parry` in `data.js`.
- Played on autopilot, careers that win the belt take about 36 fights, and about 28 with good decisions.

## Josh and Christian faces (25 Dec)
They shared one base face. Each now has his own `face` rows in ringside/looks.js, drawn from Alex's pictures (pictures not in the repo).

## Front page and belt scenes (25 Dec)
Alex asked Claude to draw these. `looks.paper` and `looks.belt` in ringside/looks.js, 160x100: front page on the first Crab win and on the legacy card, belt on a new title. Replace them if you like; your other art is untouched.

## Play a friend, online (from Alex, 25 December)

- New main menu button, **PLAY A FRIEND**. One phone makes a room and sends a six-letter code or a link. Both pick a fighter they have unlocked, both press Ready, and they fight each other. Both corners choose at the same moment.
- Files: `net.js` (the encrypted line between the phones, over a free public relay), `online.js` (the room screens), the "AGAINST A FRIEND" part of `ui.js`, and `matDuel` in `engine.js`. The red phone runs the fight and the blue phone plays back what it is sent.
- Bump `M.NET` in `net.js` when a change means an old page could not follow the fight. A change to saved fight state still bumps `M.STATE`.
- `onlinetest.cjs` tests it, with a pretend relay that loses and repeats messages.
- **Art wishes:** the menu icon (two small people) and the room screen use plain shapes. A locker room or face-off picture for the room would be great.
