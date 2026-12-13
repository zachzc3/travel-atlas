# Travel Atlas

Everywhere I've been since 2017, as an interactive atlas: <https://zachzc3.github.io/travel-atlas/>

- **World map** with countries and US states shaded by how deep the visit went (lived, stayed, visited, passed through), city dots and trip routes.
- **Press play** to replay every trip day by day: a dot flies from trip to trip, places light up as they're reached, and the camera follows. Scrub the timeline or replay a single trip.
- **Calendar** of every day since 2017, colored by trip. Click a day to jump the map there.
- **Regions**: the 4,596 states, provinces and prefectures worldwide, with district drill-downs for 14 countries, loaded from [Alt History Atlas](https://zachzc3.github.io/alt-history-atlas/).
- **US counties**, county-collector style: counties come from stops automatically, and Edit mode lets you log drive-throughs by hand.
- **Trips**, **Places**, a **Bucket list** (national parks, stadiums, capitols, UNESCO, Michelin, top 101 food) and **Ideas** (road trips and trips that never happened).

## Editing

Everything lives in `js/data.js`: trips, stops, dates and the bases trips start from. Each trip or stop has a `status`:
`visited` (confirmed), `likely` (from planning notes, not confirmed) or `planned` (didn't go).

Counties and regions you log on the site are saved in your browser. Use **Copy for data.js** on the Counties tab to make them permanent.

`data/bucket.json` is built from the Google My Maps exports by `scripts/build_bucket.py`.

No build step: open it with any static server, e.g. `python -m http.server`.

## Data

Natural Earth and US Census boundaries via world-atlas and us-atlas; regions and districts from Alt History Atlas (Natural Earth and geoBoundaries, CC BY 4.0).
