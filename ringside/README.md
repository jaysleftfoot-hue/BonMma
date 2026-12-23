# BonMMA shared fighter rig v1

Open BonMMA-Dom.html in a browser for the standalone demo. The preview starts with the guard elbow interruption. Use the selector to isolate any exchange, or play submissions, grabs and standing strikes. For iPhone use the hosted build.

## Add a fighter

All game animations resolve through MMA.rigs. A new fighter with no profile inherits the standard appearance and every base track. A roster record can include rig: {skin:'brusk'} for the heavy build. Any of the seven keys in skins.json works. Four existing appearances use recolored standard art. Use register after loading the game to bind career visuals separately from saved fight state.

```js
async function equipJab(id){
  const body = await Promise.all([0,1].map(async corner=>{
    const im = new Image()
    im.src = './ringside/career-jab-'+corner+'.png'
    await im.decode()
    return im
  }))
  MMA.rigs.register(id, {skin:'vance',moves:{
    'exchange/jab':{lead:{body}}
  }})
}
```

The example uses a lower lead hand in the windup. Run python ringside/custom.py to redraw it. Both corner strips face right. Each contains one row of transparent 72 × 64 cells in order. The renderer handles mirroring. Supply an optional overlay alongside body for a foreground limb. The role is lead or partner, resolved separately for each fighter. Ground lead means starting top even on a reversal. A bottom triangle signature uses sub/triangle and partner. Missing strips and frames inherit the base. MMA.rigs.remove(id) clears the profile. Reapply equipped artwork when loading a save. The sample is optional and unequipped in the public demo. This hook changes visuals only. For a new synchronized finish with new contact points author both poses in the paired source and rebuild.

## Transfer to another renderer

BonRig.json contains 75 named tracks and deduplicated joint poses. Copy it with rig-core.js and skins.json. Node example from this directory follows.

```js
const create = require('./rig-core.js')
const rig = create(require('./skins.json'),'vance')
const bank = require('./BonRig.json')
const layers = rig.sample(bank,'exchange/jamguard',0.4,{id:'rookie'},{id:'brusk'})
```

Sample with progress 0 through 1. Draw in returned order. Each layer has role, horizontal offset, and pose [joints, facingMode, foregroundPart]. Treat poses as immutable. Units are pixels from the root at (36,58), with negative Y above the floor. h, n, p are head, neck and pelvis. a/b hold near/far elbow and fist pairs. c/d hold near/far knee and ankle pairs. For a red lead add offset to center X and mirror the partner. For a blue lead subtract offset and mirror the lead. Foreground parts draw only the specified limbs. Camera, impact effects and X-ray cutaways live in the JS renderer.

Paired rows contain lead pose, lead offset, partner pose, partner offset, overlay pose (-1 if absent), and whether the lead draws first. The overlay belongs to the actor drawn first. Standalone strike rows contain attack and reaction pose IDs for standard and heavy builds. The sampler uses neutral strike spacing. Apply the game's dodge offsets separately. Exchange tracks have 41 samples, grabs and submissions 25. Strike tracks have 49, idle 48. Live pacing uses live.js, more.js and submissions.js. The engine supplies the original position and top index for successful transitions.

## Build and test from package root

The local/game directory is a template. Run these commands to regenerate the playable output with the prebuilt sheets.

```sh
mkdir -p sites/bonmma/dist
python ringside/build.py
python ringside/contact_test.py
node ringside/rigtest.cjs
node ringside/extratest.cjs
node ringside/subtest.cjs
```

The output is sites/bonmma/dist/index.html. The tests simulate canvas draws and engine events in Node. With Python 3 and Pillow, run python ringside/export.py to rebuild the portable bank. Edit the source generators for persistent changes. To redraw all sprite sheets use rig.py, grabs.py, skin.py, subs.py, subskin.py, scan.py, exchanges.py and extrapal.py in that order before dom.py, export.py, custom.py and build.py. For new permanent appearances add the skin key to skins.json and supply the corresponding base, -grab, -strike, -sub, -x0 and -x1 sheets using the existing standard palette scripts as templates. A unique silhouette needs its own art. motionvideo.py uses ffmpeg and DejaVu Sans Bold for a separate slow-motion proof.

## Contact and timing update

The 46 exchange tracks use 41 samples over their original duration. The renderer also accepts existing 21-cell exchange strips and maps them onto the new timing. New career strips should use 41 cells. Regenerate them from the current bank to inherit corrected paths. Art overrides that change a limb or weapon silhouette require a visual review of their own.

constraints.py enforces projected head separation, hand routes, reach and selected planted feet at bake time. contact_test.py checks the shared bank for head centers closer than 9 pixels, glove centers closer than 4 pixels to an opponent's head, sudden joint travel, overextended segments, and foot movement on the jab, cross and hook. It checks contact distances for 11 targeted strikes. These are 2D art checks. Scoring, damage, hit probability and the engine's decisions are unchanged. Intentional overlap remains in clinches, chokes, guard and foreground layers.

After changing any pose generator, regenerate the sheets before running export.py. It also writes the frame indices used by the runtime. Run custom.py again after the export. To compare a previous bank, pass its file path to contact_test.py.
