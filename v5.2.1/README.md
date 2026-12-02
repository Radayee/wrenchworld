# WRENCHWORLD — v5.2.1

"An unhurried tutorial": tutorial fixes on top of v5.2.

## Play the history

- v1: https://radayee.github.io/wrenchworld/
- v2: https://radayee.github.io/wrenchworld-v2/
- v3: https://radayee.github.io/wrenchworld/v3/
- v4: https://radayee.github.io/wrenchworld/v4/
- v4.5m: https://radayee.github.io/wrenchworld/v4.5m/
- v5.0: https://radayee.github.io/wrenchworld/v5.0/
- v5.1: https://radayee.github.io/wrenchworld/v5.1/
- v5.2: https://radayee.github.io/wrenchworld/v5.2/
- v5.2.1: https://radayee.github.io/wrenchworld/v5.2.1/

## What's new

### v5.2.1

- The tutorial doesn't rush you: the clock starts at normal speed, and Pops asks you to speed up (×8, ×16) only on the steps where there's real waiting. Steps that finish on their own stay on screen until there's been time to read them; before, the first customer reached the desk at ×8 in under two seconds and step 3 flashed by.
- Pops is your grandpa: he's the one handing you the gas station and his old cars. The tutorial, Pops' quest about the cars, the Act I ending and the Firebolt's note now tell it that way.
- In the tutorial you work on a sports car, Grandpa's Firebolt, instead of the Bug. Opening a different car doesn't move the step on.
- Inside the car, Pops points out the close-up zones below it and says he finds them easier. He highlights the part in the car and in its zone (the glovebox in the Right side zone, the big ignition key, the radio buttons), opens the zone and scrolls you to it. His tip sits next to the zone instead of covering it.
- Pops scrolls a long panel to the button he highlighted, explains the setting for customers' old parts on the waste screen, and calls the interior log by its real name.

### v5.2

- A radio on the front desk. Click it on the map (it's drawn on the desk, and musical notes float above it while it plays) or click "📻 Radio" at the right end of the news strip. The small window has power, volume and the six stations. It plays in the background while you work and goes quiet while you're sitting in a car.
- The broadcast is live. Each station runs on a schedule tied to the real clock, in hour-long blocks that come out the same every time, so it keeps going even while the radio is off. Switch on and you land in the middle of a song. The front desk and the car radio play the same broadcast. Every hour on WRNC and 95.5 starts with the news, songs are never cut off at the top of the hour, and the end of each hour is filled with ads, the DJ or a station ID.
- European interior: the center panel with the radio and climate controls sits straight, and its knobs turn both with a circular drag and with a drag up or to the right.
- Pops' School covers everything new: getting into a car, the glovebox, the ignition key, the car radio, getting out, clicking objects on the map, the front desk radio, drained fluids in old bottles, private sellers on the city map and the money breakdown. Inside the car Pops highlights the part to touch and asks you to get back in if you leave early.
- "What's new" lists every update of version 5: v5.2, v5.1 and v5.0.

Everything from v5.1 is still here: the six-station radio, cars that don't run won't start in the interior, and everything from v5.0.

## Radio code

The broadcast code lives in one file shared by the car interior and the game (`radio_core.js` in the interior's source). `js/radio.js` is generated from it plus the front desk radio, so both radios always play the same schedule.

## Saves

Saves live under `ww_release_v521_`. On first launch v5.2.1 copies your v5.2 saves into its own slots, or the newest older ones (v5.1, then v5.0) if you never ran v5.2. The originals stay where they were, so older versions can still load them. The radio's power, station and volume are remembered separately and shared by every save. Earlier published snapshots remain unchanged.

## Validation and limits

Node tests passed: headless 20-day run, features, first-launch (including save carry-over from older versions), tutorial input, mobile input, roads, race and clients. The broadcast schedule was checked for 48 hours on every station: each hour is continuous, starts with the news where it should, and comes out the same every time it's generated. A scripted player went through all 45 tutorial steps in Russian and English, pressing only what Pops highlights. Browser checks in headless Chrome also covered the tutorial's pace at the start, the Firebolt and the interior zones, the front desk radio on the map (tooltip, click, stations, volume, power, quiet while in a car, Esc), recordings of the front desk radio and the car radio, all six interiors in every condition, interior close-ups, the tutorial's interior and radio steps in Russian and English, the English scan of the game and the interior, engine starts for running and non-running cars, the new game screen and sandbox, map clicks and the launch warning.

The radio was checked with recordings and spectrograms, not by ear. Browsers may slow background timers in hidden tabs; the front desk radio schedules about a second ahead to ride that out. The game is designed for desktop; phones and tablets work but are not the intended experience.

Development notes from the original snapshot are in SOURCE_README.md.
