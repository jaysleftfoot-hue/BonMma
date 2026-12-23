# BonMMA roster art

Build with `python3 verify.py` and copy `sites/bonmma/dist/index.html` to `BonMMA.html`. The comparison against BonMMA-Dom.html is historical. Use the bundled build for the complete visuals.

The same 15 IDs still own the ratings, tendencies, records and unlock rules. Display names changed for four slots.

| ID | Fighter | Home |
| --- | --- | --- |
| p-hale | Murad Gasanov | Khasavyurt, Dagestan |
| p-kove | Isa Radzhabov | Makhachkala, Dagestan |
| p-ferr | Lucas Ferraz | Manaus, Brazil |
| p-aldo | Davi Moura | Recife, Brazil |

Keep original IDs through rendering. In ringside/looks.js each add call defines home, bio, five skin tones, two hair tones, three shorts colours, haircut, beard and accessory. The haircut selects a head stamp and a build entry with shoulder adjustment and shorts emblem. Red and blue gloves and belts follow the corner. Dom retains his guest sheets and portrait.

The browser renders cached 72 by 64 tiles from BonRig.json and the static pose table. Preserve rig.skin for motion weight and fallback art. If you edit animation tracks, regenerate BonRig.json with ringside/export.py alongside the sheets. Explicit registered rig overrides and signature strips take priority. To reuse a roster look on a new career ID, give it its own cast entry and matching rig weight. The demo leaves career progression untouched.

Roster.png shows all 15 looks. ringside/looktest.cjs checks distinct base tiles, clip coverage and both corners. Recheck the picker and tape at phone width after editing names or tags.
