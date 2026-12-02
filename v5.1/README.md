# WRENCHWORLD — v5.1

"Radio and honest starts" update, built on v5.0.

## Play the history

- v1: https://radayee.github.io/wrenchworld/
- v2: https://radayee.github.io/wrenchworld-v2/
- v3: https://radayee.github.io/wrenchworld/v3/
- v4: https://radayee.github.io/wrenchworld/v4/
- v4.5m: https://radayee.github.io/wrenchworld/v4.5m/
- v5.0: https://radayee.github.io/wrenchworld/v5.0/
- v5.1: https://radayee.github.io/wrenchworld/v5.1/

## What's new

- Radio by genre: every station plays its own music. Country with plucked guitars, pedal steel and bluegrass banjo; rock with distorted guitars and solos; soul and disco with four-on-the-floor drums, octave bass and strings; synth-pop with drum machines, gated snares and arpeggios; ballads and easy listening on WRNC 98.7.
- Songs on the same station differ too: waltz, punk, boogie, funk, soul ballad, dark and bright synth. Each song has its own tempo, key and singer.
- 95.5 is talk only: news, a morning show, call-ins, interviews, sports and weather. Men's voices are low, women's are high, and callers sound like they're on the phone.
- Station IDs match each station's genre, and turning the tuning knob shows the station name again.
- A car that doesn't run won't start in the interior either. The interior gets the exact reason from the game: only the relay clicks, the engine is seized, or the starter spins without catching. If the gearbox or wheels are removed, the engine starts, but the inspection notes that the car can't drive.
- The inspection notes have a new Engine row with how the car behaved when you tried to start it.
- A car that runs no longer shows up stripped, with the battery removed, in the interior.

Everything from v5.0 is still here: car interiors you can get into, the sandbox, your own shop name, the city with bridges, private listings and seller calls, and the money breakdown.

## Saves

Saves live under `ww_release_v51_`. On first launch v5.1 copies your v5.0 saves into its own slots, and the v5.0 saves stay where they were, so v5.0 can still load them. Earlier published snapshots remain unchanged.

## Validation and limits

Node tests passed: headless 20-day run, features, first-launch (including the v5.0 save carry-over), tutorial input, mobile input, roads, race and clients. Browser checks in headless Chrome covered all six interiors in every condition, interior close-ups, the English scan of the game and the interior, engine starts for running and non-running cars in Russian and English, the new game screen and sandbox, map clicks and the launch warning.

The radio was checked with recordings, spectrograms and pitch tracking of the talk station, not by ear. The game is designed for desktop; phones and tablets work but are not the intended experience.

Development notes from the original snapshot are in SOURCE_README.md.
