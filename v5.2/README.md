# WRENCHWORLD — v5.2

"Front desk radio" update, built on v5.1.

## Play the history

- v1: https://radayee.github.io/wrenchworld/
- v2: https://radayee.github.io/wrenchworld-v2/
- v3: https://radayee.github.io/wrenchworld/v3/
- v4: https://radayee.github.io/wrenchworld/v4/
- v4.5m: https://radayee.github.io/wrenchworld/v4.5m/
- v5.0: https://radayee.github.io/wrenchworld/v5.0/
- v5.1: https://radayee.github.io/wrenchworld/v5.1/
- v5.2: https://radayee.github.io/wrenchworld/v5.2/

## What's new

- A radio on the front desk. Click it on the map (it's drawn on the desk, and musical notes float above it while it plays) or click "📻 Radio" at the right end of the news strip. The small window has power, volume, the six stations and what's on air right now. It plays in the background while you work and goes quiet while you're sitting in a car.
- The broadcast is live. Each station runs on a schedule tied to the real clock, in hour-long blocks that come out the same every time, so it keeps going even while the radio is off. Switch on and you land in the middle of a song; if you tune in mid-sentence on a talk show, you hear the rest of that sentence. The front desk and the car radio play the same broadcast. Every hour on WRNC and 95.5 starts with the news, songs are never cut off at the top of the hour, and the end of each hour is filled with ads, the DJ or a station ID.
- European interior: the center panel with the radio and climate controls sits straight, and its knobs turn both with a circular drag and with a drag up or to the right.
- Pops' School covers everything new: getting into a car, the glovebox, the ignition key, the car radio, getting out, clicking objects on the map, the front desk radio, drained fluids in old bottles, private sellers on the city map and the money breakdown. Inside the car Pops highlights the part to touch and asks you to get back in if you leave early.
- "What's new" lists every update of version 5: v5.2, v5.1 and v5.0.

Everything from v5.1 is still here: radio stations by genre, the talk station, cars that don't run won't start in the interior, and everything from v5.0.

## Radio code

The broadcast code lives in one file shared by the car interior and the game (`radio_core.js` in the interior's source). `js/radio.js` is generated from it plus the front desk radio, so both radios always play the same schedule.

## Saves

Saves live under `ww_release_v52_`. On first launch v5.2 copies your v5.1 saves into its own slots, or your v5.0 saves if you never ran v5.1. The originals stay where they were, so older versions can still load them. The radio's power, station and volume are remembered separately and shared by every save. Earlier published snapshots remain unchanged.

## Validation and limits

Node tests passed: headless 20-day run, features, first-launch (including save carry-over from v5.1 and v5.0), tutorial input, mobile input, roads, race and clients. The broadcast schedule was checked for 48 hours on every station: each hour is continuous, starts with the news where it should, and comes out the same every time it's generated. Browser checks in headless Chrome covered the front desk radio on the map (tooltip, click, stations, volume, power, quiet while in a car, Esc), recordings of the front desk radio and the car radio, all six interiors in every condition, interior close-ups, the tutorial's interior and radio steps in Russian and English, the English scan of the game and the interior, engine starts for running and non-running cars, the new game screen and sandbox, map clicks and the launch warning.

The radio was checked with recordings, spectrograms and pitch tracking of the talk station, not by ear. Browsers may slow background timers in hidden tabs; the front desk radio schedules about a second ahead to ride that out. The game is designed for desktop; phones and tablets work but are not the intended experience.

Development notes from the original snapshot are in SOURCE_README.md.
