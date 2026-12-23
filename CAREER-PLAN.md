# Career mode plan

A later goal. The demo's gameplay comes first. The working code is parked behind `features.career` in `local/game/data.js`.

## Decided by Alex

- **Dom is the champion** of the division, and the final fight of the climb.
- **A secret champion** is unlocked after Dom is beaten.
- **Fight IQ and stamina** become part of career. They already work in fights as the hidden stats `iq` and `fat` (fatigue rate).

## To change when career mode comes back

- Dom is already first in the ladder, which now sorts the whole roster by overall.
- Beating Dom already unlocks him as a playable career fighter. With Dom as champion, that happens when the player wins the belt.
- Add fight IQ and stamina to the career fighter: starting values, training and the save. Stamina improves by lowering `fat`. Today a career fighter copies both from the fighter he is based on.
- Retune the climb for the new win curve. Gaps under 10 points are now close fights and gaps over 14 are very hard, so the time to the belt will have changed.
- Tell the player when jiu-jitsu training unlocks a new submission, and only offer known ones as signatures.
- Add the secret champion as a hidden fighter. Keep the name, art and ranking out of every screen until Dom is beaten.

## Still open

- Whether career shows fight IQ and stamina to the player or keeps them hidden.
- Who the secret champion is: name, style and look.
- Whether the secret champion becomes playable after losing.
- Who holds the belt when the player's own career fighter is Dom.
