# Sound credits

| File | Source | License |
| --- | --- | --- |
| `fireworks.mp3` | "Fireworks, Close, A (H1).wav" by InspectorJ (www.jshaw.co.uk), https://freesound.org/s/410347/ | CC BY 4.0 (credit required, shown in the app's ☰ menu) |
| `match-pick.mp3`, `match-scrape.mp3`, `match-flare.mp3`, `match-loop.mp3`, `paper-catch.mp3`, `fire-loop.mp3`, `pen-write.mp3` | Copied from Burn Notes (`/burn-notes/assets/sfx/`); `match-loop.mp3` is the first 12 s of Burn Notes' `match-loop.wav` | Freesound CC0, as recorded in Burn Notes |

`fireworks.mp3` must be downloaded by hand from Freesound (sign-in required). Without it the app synthesizes
the fireworks sound at the same burst times and the credit line in the menu switches to "synthesized".

Burst timing: the app decodes `fireworks.mp3`, finds the onsets (20 ms RMS envelope, a jump of more than 2.2×
over the previous 60 ms and above 25 % of the loudest frame, at least 250 ms apart) and launches each rocket
so it explodes on an onset. Playback starts 9.6 s into the recording so the first big burst comes right after
the lantern lifts off and the finale lands while the lantern is far away.
