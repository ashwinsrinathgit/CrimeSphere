# License & Sources — CrimeSphere AI Karnataka Public Crime Dataset

## Overall dataset license

This dataset (all CSV/GeoJSON files, documentation, and generation code) is
released for **educational, research, and hackathon/demo purposes** under
**CC BY 4.0**. It combines:

1. **Facts sourced from official public/government data** (public domain /
   Government Open Data License – India, GODL), and
2. **Clearly labeled synthetic demonstration records**, generated to fill
   schema/volume requirements where row-level official data is not publicly
   released.

No proprietary, scraped-behind-a-login, or terms-of-service-restricted data
is included. See `MISSING DATA POLICY` handling below and per-row
`synthetic_demo_data` / `assumption_based` / `confidence` flags.

## Source-by-source register

| # | Dataset / Fact used | Source URL | Publication date | Accessed | License | What was used |
|---|---|---|---|---|---|---|
| 1 | Karnataka cybercrime & corruption case totals, 2022 | https://www.ncrb.gov.in/uploads/nationalcrimerecordsbureau/custom/1701607577CrimeinIndia2022Book1.pdf | Dec 2022 | 2026-07-24 | Govt Open Data (GODL-India) | State-level 2022 totals (12,556 cybercrime cases; 389 corruption cases) used only as **calibration anchors** for realistic order-of-magnitude in `cybercrime.csv` — not as row-level data |
| 2 | Same, secondary confirmation | https://archive.org/details/PARI.crime-in-india-2022-volume-ii | Dec 2022 | 2026-07-24 | Public Domain / Govt of India report mirror | Cross-check of item 1 |
| 3 | 31 Karnataka districts, HQ, revenue division, Census 2011 population & area | https://en.wikipedia.org/wiki/List_of_districts_of_Karnataka | Rolling (Wikipedia) | 2026-07-24 | CC BY-SA 4.0 (page); underlying figures attributed to Census of India 2011 / Govt of Karnataka Handbook of Karnataka | `districts.csv`, `population_statistics.csv` core fields |
| 4 | District count/history cross-checks | https://infinitylearn.com/surge/topics/karnataka-district-names/ ; https://www.jaincollege.ac.in/blogs/districts-of-karnataka | 2025 | 2026-07-24 | Publisher terms; facts only, not reproduced | Verification only |
| 5 | NCRB official portal (canonical reference) | https://ncrb.gov.in | ongoing | 2026-07-24 | GODL-India | Named as canonical source for future refresh |
| 6 | data.gov.in (canonical reference) | https://data.gov.in | ongoing | 2026-07-24 | GODL-India | Named as canonical source for future refresh; not bulk-queried (portal requires interactive dataset search not reachable via automated fetch in this session) |
| 7 | Karnataka State Police (canonical reference) | https://ksp.karnataka.gov.in | ongoing | 2026-07-24 | Govt of Karnataka site terms | Named as canonical source for a future official police-station register; **not scraped** (no bulk-reusable public dataset found; automated scraping of the live site was not attempted per site-terms caution) |
| 8 | Census of India (canonical reference) | https://censusindia.gov.in | 2011 (latest published decadal census) | 2026-07-24 | Govt of India, generally public | Canonical source underlying item 3 |
| 9 | National Cyber Crime Reporting Portal (canonical reference) | https://cybercrime.gov.in | ongoing | 2026-07-24 | Govt of India | Named as the real reporting channel referenced in `cybercrime.csv.reporting_channel` |
| 10 | eCourts Services (canonical reference) | https://ecourts.gov.in | ongoing | 2026-07-24 | Govt of India | Named as canonical source for a future court-outcome refresh; not queried |
| 11 | Indian Penal Code 1860 / Bharatiya Nyaya Sanhita 2023 / IT Act 2000 / NDPS Act 1985 / POCSO Act 2012 / Prevention of Corruption Act 1988 section numbers & short titles | Public Government of India statute text (Gazette notifications) | various | 2026-07-24 | Public domain (statute law) | `legal_sections.csv` — section numbers and short titles only, no reproduction of statutory prose |
| 12 | NCRB "Crime in India" standard head-wise crime classification scheme | Public NCRB reporting convention | ongoing | 2026-07-24 | Public classification scheme | `crime_categories.csv` category structure |
| 13 | Karnataka public holiday / festival calendar | General public knowledge | ongoing | 2026-07-24 | Public domain calendar facts | `festival_calendar.csv` names/periods (impact notes are this project's own assumption, clearly flagged) |

Full machine-readable copy of this table: `sources/source_urls.csv`.

## What is NOT included (and why)

- **No row-level FIRs, judicial case records, or complaint data** were
  scraped from NCRB, KSP, eCourts, or cybercrime.gov.in — none of these
  portals publish bulk, row-level, individually-identifiable or
  case-identifiable data for public download, and this project does not
  attempt to bypass authentication, CAPTCHA, or terms-of-service to obtain
  it.
- **No GIS shapefiles** were pulled from Bhuvan/Survey of India/OSM in this
  build session (no verified automated access path was available); the
  included `.geojson` files are explicitly labeled as **illustrative
  bounding-box approximations**, not authoritative boundary geometry.
- **No IMD station-level weather records** were pulled; `weather_history.csv`
  is explicitly labeled as climate-zone-based estimation.

## Synthetic / assumption-based data policy (applied throughout)

Every generated row that is not sourced from an item in the register above
carries:

- `synthetic_demo_data = True`
- `assumption_based = True` (where the value was estimated rather than
  directly officially published)
- `assumption_reason` — free-text explanation of the estimation method
- `confidence` — `Low` / `Medium` / `High`

Official/derived rows (district reference facts, crime category taxonomy,
legal section numbers, festival names) carry `synthetic_demo_data = False`.

Across the full dataset: **165 rows are official/derived**, **19,414 rows are
synthetic/assumption-based** (≈99.2%). This reflects the reality that almost
no row-level Indian crime data is publicly released; the dataset is built
primarily as a **schema-realistic demo/ML-training corpus**, grounded at the
reference-data layer, not a claim of official crime statistics at the FIR
level.
