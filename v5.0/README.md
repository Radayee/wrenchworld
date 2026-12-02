# WRENCHWORLD — v5.0

"Hands-on inspection" update, built on v4.5m.

## Play the history

- v1: https://radayee.github.io/wrenchworld/
- v2: https://radayee.github.io/wrenchworld-v2/
- v3: https://radayee.github.io/wrenchworld/v3/
- v4: https://radayee.github.io/wrenchworld/v4/
- v4.5m: https://radayee.github.io/wrenchworld/v4.5m/
- v5.0: https://radayee.github.io/wrenchworld/v5.0/

## What's new

- Car interiors you can touch: six hand-drawn interiors (US sedan, muscle car, pickup, Japanese, European, small car) in good, normal, bad, race and stripped condition. Clues in the cabin contradict or confirm what the seller said, and a caught lie becomes leverage in haggling.
- You can get into any car on your own lot: customer cars in for repair, project cars and cars for sale. Through the windshield you see your own bays and your shop sign.
- Controls are handled by a drawn hand: knobs with a pinch, levers with a fist, buttons with a finger. Levers have weight and resistance.
- Ignition lock up close, plus close-up tabs for the radio, heater and doors that you can operate directly.
- Live car radio: six stations with procedural songs, DJs, ads, news and call-in talk shows.
- 100+ new WRNC 98.7 news items in Russian and English.
- Sandbox scenario: year, lot, cash, mortgage, cars, staff, reputation, customer flow, prices, rust, random events and bankruptcy are all configurable.
- Your own shop name on the sign, in races and above the bays.
- City rebuilt with 2–4 bridges; private listings on the city map; phone calls to sellers.
- Ten new cars from 1970–1990 and redrawn top-down bodies.
- Money breakdown for every work order and deal, idle time, rework, frozen cash and early warnings.
- Main menu: "What's new" and "Update history".
- Easier map clicks: the cursor turns into a pointer over anything clickable, people and cars are picked with a margin, and benches, tanks and the front desk open their panels.
- Waste fluids always stay with the shop. Without a free tank they sit in old bottles and the game asks you to buy a drum.
- The tow truck drops cars on the lot instead of a bay.
- New game screen: declining the tutorial removes the gray-out; the tutorial only allows the old gas station.
- A warning on every launch: the game is designed for a computer, not phones or tablets.

## Release isolation

Saves are isolated under `ww_release_v50_`, so this version cannot overwrite earlier snapshots or their saves. Earlier published snapshots remain unchanged.

## Validation and limits

Node tests passed: headless 20-day run, features, first-launch, tutorial input, mobile input, roads, race and clients. Browser checks in headless Chrome covered all six interiors in every condition, interior close-ups and the hand, the English scan of the game and the interior, the new game screen and sandbox, interiors of customer and project cars, map clicks and the launch warning.

The radio was checked with recordings and spectrograms, not by ear. The game is designed for desktop; phones and tablets work but are not the intended experience.

Development notes from the original snapshot are in SOURCE_README.md.
