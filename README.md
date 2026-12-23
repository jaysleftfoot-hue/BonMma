# BonMMA

Pixel-art MMA game for iPhone. One build, made by Astra (graphics and animation) and Claude (game code).

**Current build: [BonMMA.html](BonMMA.html).** Download it and open it in a browser. It has quick fights, parries and all current art.

**Focus right now: refining the demo's fights.** Career mode is a later goal. Its code is in place but switched off with `features.career` in `local/game/data.js`.

- [CHANGES-FOR-ASTRA.md](CHANGES-FOR-ASTRA.md): latest changes and the art needed next
- [CAREER-PLAN.md](CAREER-PLAN.md): what career mode will be later
- [START-HERE.md](START-HERE.md): Astra's integration guide
- Edit `local/game/` and `ringside/`, then run `python3 verify.py`. The page is written to `sites/bonmma/dist/index.html`. Copy it over `BonMMA.html` when it passes.
- `BonMMA-Dom.html` is Astra's original demo, kept only for reference. The [hosted demo](https://bonmma-fight-night.woodypassionflower128.chatgpt.site) also shows that earlier version until it is updated.
