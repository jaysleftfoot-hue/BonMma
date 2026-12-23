# BonMMA • Dom and the jumbotron

Open BonMMA-Dom.html for the playable build or ringside/board-example.html for the isolated display with sample data. The latter needs its sibling files. Select Dom “The Dinner Demolisher” on the fighter menu to preview his rig. The photo is not part of the release.

## Integrate the flat board

Use ringside/board.js and board.css with a div named videoboard before the canvas inside #stage. The board uses one SVG and no external assets. Use the same fighter order as the HUD. The columns show landed / thrown, accuracy, knockdowns, successful takedowns, submission attempts and cumulative control in seconds formatted as minutes and seconds.

```js
const display = BonBoard.mount(document.getElementById('videoboard'))
// While emitting each engine event, save a snapshot on the event's view.
view.board = BonBoard.totals(s.f)
// During playback, use that snapshot to avoid displaying later events early.
display.update({names:s.f.map(f=>f.name), values:view.board,
                round:view.round||1, live:s.round>0})
```

For other engines supply values as two objects with numeric landed, thrown, kd, td, subs and ctrl fields. The player is left by default. The compact HUD uses fightPanel(fighters,view,rounds,previousFighterValues) in ringside/hud.js. See ringside/build.py for the exact template injections. No changes to the hit calculation or parry behavior are included.

## Career handoff

DomGuest in ringside/dom.js provides a provisional power wrestler and the unlock rule. Keep Dom in the career opponent pool even when locked. Only filter the playable roster. After a completed career fight call the following with the player corner index, 0 or 1. Save the returned array through the career host's normal persistence layer.

```js
save.unlocked = DomGuest.afterFight({mode:'career',unlocked:save.unlocked,fight,playerCorner})
const selectable = DomGuest.available('career', save.unlocked)
```

The fight must have phase 'over', f[opponentCorner].id 'dom' and result.winner matching playerCorner. Draws, losses and demo matches do not unlock him. Demo availability is unconditional. Dom uses a one-word name. The game templates use the final name token via build.py. Stats and nickname are tunable in dom.js. The career campaign and persistence belong to the host.

## Rebuild

Run mkdir -p sites/bonmma/dist and python ringside/build.py at the package root. Prebaked PNGs are included. To redraw Dom, run python ringside/dom.py after the shared rig generators and before build.py. This uses the stockier body with independent face art. Run node ringside/boardtest.cjs and node ringside/hudtest.cjs to verify integration. See ringside/README.md for shared rig details.
