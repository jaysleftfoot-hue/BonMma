# Bon's voice

Bon is Alex. These scripts made `../voice.json` on 25 December 2026. They expect his recordings and the models in `/tmp/bon`, which are not in the repo.

1. `real.py` cuts his real takes: the calls and `w:Full Name|Nickname` for the roster.
2. `say.py`, `lab.py`, `batch.py` teach ZipVoice (sherpa-onnx) from his takes and voice the names of made-up opponents. Each name gets a few tries. The clearest one is kept.
3. `join.py` writes `voice.json`. A real take always wins over a made one.

If a take was recorded in a different voice (higher or brighter), run it through `match.py` first, or the 8-bit effect hardly shows. `josh.py` is an example.

New roster fighter: ask Alex to record the full name once and add its times to `NAMES` in `real.py`.
