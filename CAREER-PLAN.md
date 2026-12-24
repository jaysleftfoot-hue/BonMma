# Career mode

Playable now. Rules are in `local/game/career.js`, screens in `local/game/career-ui.js`, and tests in `ringside/careertest.cjs`. `features.career` in `data.js` turns it off.

## How it works

- **Create:** roll a random fighter (face, name, nickname, style), or wear a roster fighter you have unlocked. Any style with any look.
- **Opponents:** `local/game/maker.js` builds a full fighter from a seed: look, hometown, bio, ratings, habits, moves, signature. Every career gets a new 18-man division: Dom, eight more roster fighters as bosses, and made fighters around them who retire and get replaced.
- **Fight Now unlocks:** Soto, Mannix, Radzhabov, Yorke, Moura and Strand are open. Beat the other nine in career, in any fight, to open them for good. A boss you climbed past stays on offer.
- **One hour:** a career is 26 fights. Two fights make a year. Speed, chin and cardio start to go after fight 19. At 26 he retires, or earlier by choice after 8.
- **New Game Plus:** opens for the save once Dom is beaten for the belt. Set `PLUS_CHAMP` in `career.js` to the new champion's roster id when he exists. Until then Dom keeps the belt.
- **Coach mode (New Game Plus only):** a retired fighter coaches the next one. His record sets his level, 1 to 5. He gives a better start, better drills in his specialty, one-session lessons in moves he knew, some savings, and advice before rounds and at decisions. Each generation the division gets a little harder, up to 5 overall.
- **Gyms:** 10 gyms in four levels (free, local, pro, elite). Each has its own drills, specialties, techniques and a limit on how good it can make you. Join fees are $900, $6,000 and $25,000, plus dues every camp.
- **Techniques:** 23 to learn, two camp sessions each. Submissions also need enough jiu-jitsu.
- **Loadout:** two slots for learned punches, two for learned kicks, plus one signature that opens at 2 wins. It can be built on a punch, kick, takedown or submission, and the player names it.
- **Sponsors:** the five cage banners, two slots, three-fight deals. They pay per fight plus a bonus goal, and grow with hype. Your sponsors take over the banner in your fights.
- **Purses:** rise with rank, from $220 to $26,000 for a title shot. Champions sign their own contracts: guaranteed money or a pay-per-view cut.
- **Fight IQ and stamina** are trainable, and show in career only.

## Simulated first careers

With good decisions the belt comes around fight 16, with 4 or 5 fighters unlocked by fight 20. On autopilot about two in three careers win the belt.

## Decided by Alex, not built yet

- **The New Game Plus champion.** Alex is making him. Needs a name, style, overall, look and bio.
