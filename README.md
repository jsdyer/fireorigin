# Fire Origin

[Compare two sources](https://coolcode.ca/fireorigin/) · [Explore the illustrated house](https://coolcode.ca/fireorigin/#place=2&year=2021&type=2&source=1&act=1) · [Check BC’s 2021 reports](https://coolcode.ca/fireorigin/#place=6&year=2021&type=2&source=7&act=1)

<!-- coolcode:guide -->
Which appeared more often in Ontario’s 2021 residential fire reports, cooking equipment or smoking materials and open flames? Pick a picture or a tie. Count the three dots that separate the groups, switch to full bars and try 2019. Select a picture again to explore its entire category in the house, then pick a circumstance and follow it over time. In British Columbia in 2021 the stove opens 656 reports and the candle opens 661.
<!-- /coolcode:guide -->

The illustration is a selector. The room and object stand for an equipment group. A kettle or barbecue can be in the stove group. The selected source count is divided by all reported fires in the selected geography, year and type, including unknown sources. The circumstance panel uses the selected source as its denominator. The history share uses all sources and circumstances. The Canada row includes only participating jurisdictions. Residential is a subset of structural. Counts cannot establish household risk.

## Compare two ignition sources

[Play the opening question](https://coolcode.ca/fireorigin/#compare=play&place=2&year=2021&type=2) or [check the answer](https://coolcode.ca/fireorigin/#compare=answer&place=2&year=2021&type=2). The two groups are cooking equipment and the published category “Smoker's material and open flame”. The latter includes cigarettes, candles, matches and welding equipment. Nothing here isolates cigarettes or candles. The larger group is determined by the number of reports in that area, year and incident type across all circumstances. Raw counts do not measure personal risk, establish blame or adjust for population.

For Ontario residential fires in 2021, records 29,441 and 29,486 give 1,067 and 1,070 reports respectively. Record 29,513 gives 1,876 unknown sources out of 5,686 total in record 29,432. That works out to 33.0%. The two illustrated groups make up only part of the total. The dot view omits the first 1,050 reports from **both** rows so the last 17 and 20 fit side by side. Each filled dot represents one report. Switch back to zero-based bars or compare [2019](https://coolcode.ca/fireorigin/#compare=answer&place=2&year=2019&type=2) when cooking led by 115. Open **Check the counts** for the exact vectors, coordinates and rows.

There are 262 reported combinations in this edition. Another area holds the year and type fixed. The earlier-year button looks for the most recent earlier comparison with a different outcome, falling back to the previous reported year. An area change falls back to the latest reported year if the selected one is missing. A shared comparison never silently substitutes a different answer when data are missing. Share links include the selected filters and whether to show the answer. Your guess stays in the browser and disappears on reload. Opening a picture after the reveal takes that group to the house. The explorer has a separate link with its filters. Its earlier links still open directly.

## Reproduce a result

Adapted from [Statistics Canada table 35-10-0193-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3510019301), June 8, 2023 edition. See metadata notes 2, 4–22, especially note 14 on lightning. Under the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/reference/licence). By Jeffrey Dyer.

In 35100193.csv count the header as record 1. For 2021 find coordinates 6.2.2.1 and 6.2.1.1 at records 30,161 and 30,152. The first count divided by the second gives 23.3%. The other 661 reports are record 30,206. A double dot marks unavailable data. The compact JSON uses one-based dimension codes in published order and stores each year’s count and CSV record number in coordinate order alongside the shared vector list. Unavailable records use null. The download includes every source and act plus marginal totals for one place and type across all years.

## Expand or customize

Set the opening geography, incident type and year in `web/compare-model.mjs` using `opening`. The dimension codes start at 1 and follow the order in `web/fires.json`. Use an available combination. The selectors derive their coverage from the source. Missing counts remain separate from reported zeros. Full bars start at zero and end at the larger count. When both rows have reports among the last 20 positions, `lens` subtracts the same non-negative baseline from each. The original room illustrations are in `web/stove.svg` and `web/candle.svg`. Review any changes to category definitions, artwork, accessibility labels, published examples and CSV evidence together.

### Refresh and publish

The checked snapshot is committed. No credentials, schedules or runtime data calls are needed. The only shared script is CoolCode’s aggregate counter. Filters stay in the URL fragment. An editor can download the [ZIP](https://www150.statcan.gc.ca/n1/tbl/csv/35100193-eng.zip) and run the commands below from the repository root. Use the real check date. Compare the digest in web/fires.json and revise coverage, labels, dates, source notes and tests if the publisher changes this edition.

```sh
python3 scripts/import_fire.py 35100193-eng.zip --checked 2026-12-23
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Review the diff and push the checked sources to main. GitHub Pages uses the checked-in Actions workflow and publishes dist only after tests pass. Recheck live links, CSV and mobile controls and synchronize the hub guide and catalogue.
