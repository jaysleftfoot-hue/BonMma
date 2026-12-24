# BonMMA

Pixel-art MMA game for iPhone. One build, made by Astra (graphics and animation) and Claude (game code).

**Current build: [BonMMA.html](BonMMA.html).** Download it and open it in a browser. It has quick fights, career mode and all current art.

**Focus right now: career mode**, with gyms, techniques, sponsors and contracts. See [CAREER-PLAN.md](CAREER-PLAN.md).

- [CHANGES-FOR-ASTRA.md](CHANGES-FOR-ASTRA.md): latest changes and the art needed next
- [CAREER-PLAN.md](CAREER-PLAN.md): how career mode works and what is left
- [START-HERE.md](START-HERE.md): Astra's integration guide
- Edit `local/game/` and `ringside/`, then run `python3 verify.py`. The page is written to `sites/bonmma/dist/index.html`. Copy it over `BonMMA.html` when it passes.
- `index.html` opens `BonMMA.html` for GitHub Pages (Settings, Pages, `main`, `/ (root)`). Once that is switched on, the game is at https://jaysleftfoot-hue.github.io/BonMma/ and every push to `main` that updates `BonMMA.html` updates it. Keep `.nojekyll`.
- `BonMMA-Dom.html` is Astra's original demo, kept only for reference. The [hosted demo](https://bonmma-fight-night.woodypassionflower128.chatgpt.site) also shows that earlier version until it is updated.
