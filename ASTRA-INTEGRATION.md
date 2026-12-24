# Pixel Fight Night integration

Base: Claude's `fff0650` source. This branch keeps the seeded win engine, individual punch variants, generated fighters, career progression and coaching. It ports the hosted presentation and gameplay changes into modular source rather than replacing Claude's implementation.

- Fight pace: shorter in-game exchange times, less damage per strike, less takedown spam, real independent ground-punch follow-ups. Each landed strike is counted once and assigned to range/clinch/ground. The live and automatic paths still share the seeded core.
- Agency: aggression is selected before each round, area switches remain tactical suggestions, and ground prompts offer position-appropriate actions and stamina/repetition tradeoffs. Skip uses instinct from the same engine.
- Presentation: restored pixel-art title screen, offline bitmap-style typography, bevelled controls, broadcast fight statistics, round tabs and official scorecards; preserves the win-engine explanation.
- Animation: generated defensive poses, punch-version art fallback, KO impact and fall beats, submission X-rays, no scaled-up ground bodies, original Dom sheets with a native-size face on generated poses, Cody's uniformed winner ceremony, Ty Ty's pre-bell round card.
- Save compatibility: the fight-state version is bumped to avoid partially populated round counters in an in-progress bout. Career and roster progression remain intact, but an interrupted old fight may reset.

Verification: `node ringside/pace-regression.cjs`, `node ringside/flowtest.cjs`, `node ringside/makertest.cjs`, `node ringside/wintest.cjs`. `python ringside/build.py` and `node ringside/check.cjs` validate the standalone bundle and mocked rig/round flow. A local integration build used the hosted v25 art snapshot because the full Git checkout was not available in this environment; use the repository's own art files for a release build. Full browser and iPhone visual QA still needed.
