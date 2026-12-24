# Fire Origin

[Explore the illustrated house](https://coolcode.ca/fireorigin/) · [Check BC’s 2021 reports](https://coolcode.ca/fireorigin/#place=6&year=2021&type=2&source=7&act=1)

<!-- coolcode:guide -->
Pick the stove in British Columbia in 2021. Cooking equipment accounted for 656 of 2,817 reported residential fires. Select the candle to find 661 reports in the broader smoking materials and open flames group. Select Lightning to see what the source table calls “No igniting object”. Choose an act or omission to follow that combination over time.
<!-- /coolcode:guide -->

The illustration is a selector. The room and object stand for an equipment group. A kettle or barbecue can be in the stove group. The selected source count is divided by all reported fires in the selected geography, year and type, including unknown sources. The circumstance panel uses the selected source as its denominator. The history share uses all sources and circumstances. The Canada row includes only participating jurisdictions. Residential is a subset of structural. Counts cannot establish household risk.

## Reproduce a result

Adapted from [Statistics Canada table 35-10-0193-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3510019301), June 8, 2023 edition. See metadata notes 2, 4–22, especially note 14 on lightning. Under the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/reference/licence). By Jeffrey Dyer.

In 35100193.csv count the header as record 1. For 2021 find coordinates 6.2.2.1 and 6.2.1.1 at records 30,161 and 30,152. The first count divided by the second gives 23.3%. The other 661 reports are record 30,206. A double dot marks unavailable data. The compact JSON uses one-based dimension codes in published order and stores each year’s count and CSV record number in coordinate order alongside the shared vector list. Unavailable records use null. The download includes every source and act plus marginal totals for one place and type across all years.

## Review and publish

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
