# Travel Atlas

Everywhere I've been since 2002, as an interactive atlas: <https://zachzc3.github.io/travel-atlas/>

- **World map** with countries and US states shaded by how deep the visit went (lived, stayed, visited, passed through), city dots and trip routes.
- **Press play** to replay every trip day by day: a little plane flies each flight, places light up as they're reached, and the camera zooms in and follows (moving the map lets go; the **Follow** box turns it off). A leg counts as a flight when it's logged as one, or when it's over 275 miles with nothing logged. Scrub the timeline or replay a single trip.
- **Calendar** of every day since 2002, colored by trip. Click a day to jump the map there.
- **Regions**: the 4,596 states, provinces and prefectures worldwide, with district drill-downs for 14 countries, loaded from [Alt History Atlas](https://zachzc3.github.io/alt-history-atlas/).
- **US counties**, county-collector style: counties come from stops automatically, and Edit mode lets you log drive-throughs by hand.
- **One zoomable world map**: countries at first; the **States / Counties** switch picks how the US is drawn at any zoom. Zoom in for provinces worldwide (alt-history-atlas) and, for the 14 countries alt-history-atlas has them for, districts (loaded automatically for the country you're zoomed into). Jump buttons for World, USA, Europe and Asia.
- **🌐 Globe**: a shaded 3D globe with flights arcing above it. Drag or flick to spin, scroll or pinch to zoom; the jump buttons spin to each region. It draws lighter borders while moving and sharpens when it stops.
- **Highlights** tab: records (farthest, longest, most miles, most returned to) and a recap of each year with its own replay. Links like `#highlights/2024` open a year. Everything is worked out from the dated trips in `js/data.js`.
- **Passport** tab: flags of every country (by continent) and US state I've been to, with how many people live in them.
- **Start fresh** (Trips tab): hides the built-in trips and logs so trips can be entered from scratch; the same button brings them back. Trips take a category (Family, Sports, Education, Work… or a new one).
- **By continent** (Coverage tab): countries visited, share of each continent's people living in them, and cities over 300k I've been near.
- **Layers**: Highways (US Interstates, US highways and major highways worldwide) and Population (US county population shading with my counties outlined, plus world cities over 300k sized by population). Stats include the share of Americans who live in a county I've been to.
- **Metro areas**: all 387 US metros by 2024 population, been vs. missing (any county counts), with the share of each metro's people reached, plus the total population of every county I've been to.
- **Overlays**: Major metros (US) and Cities (world 300k+, US 100k+), sized by population and labeled as you zoom; orange where I've been.
- **✎ Edit** (top right of the map): paint counties, or states and provinces on the Regions map, as Lived / Stayed / Visited / Passed, or Erase. Click or drag to paint, Shift-drag to pan, Ctrl+Z to undo. Changes save in the browser; "Save to site…" copies the log to paste into `js/data.js`.
- **Drives** (inside ✎ Edit): type where you started and ended (and an optional stop); the route follows Interstates, US and state highways (`data/roadnet.json`, built by `scripts/build_roadnet.py`) and every county on the way counts as passed through, with the ends as visited. Saved with the county log as `DRIVE_LOG`.
- **＋ Add trip** (on the map and the Trips tab): list the places in the order you went, with dates, how long you stayed and how you got to each (car/bus, train, plane, boat). Driven legs follow the highways and count every county on the way. Saved trips show on the map, calendar, playback and Trips tab. Every trip card, built-in ones included, has ✎ Edit: an edited built-in trip is kept as my own version in its place (Restore original undoes it), and deleting one hides it; "Save to site…" exports them as `MY_TRIPS`.
- **Trips**, **Places**, a **Bucket list** (national parks, stadiums, capitols, UNESCO, Michelin, top 101 food) and **Ideas** (road trips and trips that never happened).

## Who went

The **Whose travels** switch (or `?who=mom`) shows the map, calendar, replay and totals for one person. Each trip lists its travelers in `who`; a trip without one is just me. People and labels are in `PEOPLE` in `js/data.js`. The county log, drives and bucket-list checks are mine only, so other people's counties come just from trip stops.

## Editing

The editing tools (Add trip, Edit, Start fresh, bucket-list checks) are hidden from visitors. Open the site once with `?edit` to show them in that browser, `?view` to hide them again. This only hides the buttons: edits are always local to the browser they're made in.

Everything lives in `js/data.js`: trips, stops, dates and the bases trips start from. Each trip or stop has a `status`:
`visited` (confirmed), `likely` (from planning notes, not confirmed) or `planned` (didn't go).

Counties and regions you log on the site are saved in your browser. Use **Copy for data.js** on the Counties tab to make them permanent.

`data/bucket.json` is built from the Google My Maps exports by `scripts/build_bucket.py`; `data/highways.json`, `data/population.json` and `data/cities.json` by `scripts/build_overlays.py`; `data/metros.json` by `scripts/build_metros.py`; `data/countries.json` (population and continent) by `scripts/build_countries.py`; `data/lakes.json` (large lakes, drawn as water over every fill) by `scripts/build_lakes.py`; `data/towns.json` (US places with 1,000+ people, Census gazetteer + 2024 estimates) by `scripts/build_towns.py` (which also writes `data/worldtowns.json` from Natural Earth places).

The county log in `js/data.js` was seeded from my mob-rule county map image (Visited, Slept At, Lived At), read automatically, so a few small counties may be off.

No build step: open it with any static server, e.g. `python -m http.server`.

## Data

Natural Earth and US Census boundaries via world-atlas and us-atlas; Natural Earth roads and populated places; US Census Bureau Vintage 2024 county population estimates; regions and districts from Alt History Atlas (Natural Earth and geoBoundaries, CC BY 4.0).
