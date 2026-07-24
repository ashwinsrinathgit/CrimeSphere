# CrimeSphere AI — Karnataka Public Crime Dataset

A privacy-safe, relational, ML-ready demo crime dataset for **Karnataka,
India**, built for the **CrimeSphere AI** project (Datathon hackathon
submission). Covers 2020 – July 2026, all 31 Karnataka districts.

## Purpose

This dataset exists to power crime-mapping, hotspot-detection, forecasting,
fraud/link-analysis, and dashboard prototypes for CrimeSphere AI **without**
using any real victim, suspect, or officer personal data. It combines a
small, real official reference layer (districts, census figures, legal
codes, one 2022 state-level statistic) with a large volume of clearly
labeled synthetic operational records that follow the shape of the real
world but are not drawn from any actual case file.

**Read `LICENSE_AND_SOURCES.md` first** — it explains exactly what is real
and what is synthetic, row by row.

## Folder structure

```
crimesphere-dataset/
├── README.md                        (this file)
├── DATA_DICTIONARY.md               column-by-column reference
├── LICENSE_AND_SOURCES.md           full provenance & licensing
├── MANIFEST.json                    machine-readable file/record inventory
├── validation_report.txt            automated QA output
├── districts.csv                    31 districts — REAL (Census 2011)
├── police_stations.csv              218 stations — synthetic
├── crime_categories.csv             40 categories — real taxonomy
├── legal_sections.csv               49 sections — real statute references
├── firs.csv                         1,400 FIRs — synthetic
├── incidents.csv                    2,615 incidents — synthetic
├── investigations.csv               650 investigations — synthetic
├── evidence_metadata.csv            1,066 evidence records — synthetic
├── arrests_and_outcomes.csv         523 arrest/outcome records — synthetic
├── crime_hotspots.csv               560 hotspot cells — synthetic
├── vehicles.csv                     560 vehicle-crime records — synthetic
├── financial_fraud.csv              560 fraud records — synthetic
├── cybercrime.csv                   560 cybercrime records — synthetic (calibrated to real 2022 state total)
├── offender_aggregates.csv          560 demographic aggregates — synthetic
├── victim_aggregates.csv            560 demographic aggregates — synthetic
├── network_relationships.csv        1,150 graph edges — synthetic (pseudonymous)
├── forecasting_history.csv          7,347 monthly time-series rows — synthetic
├── weather_history.csv              1,054 climate records — synthetic (zone-based estimate)
├── population_statistics.csv        31 rows — REAL (Census 2011) + estimated urban %
├── road_network_summary.csv         31 rows — synthetic estimate
├── festival_calendar.csv            14 rows — real calendar facts + assumption-based impact note
├── district_boundaries.geojson      31 features — illustrative bounding boxes
├── police_station_boundaries.geojson 218 features — illustrative bounding boxes
└── sources/
    └── source_urls.csv              machine-readable source register
```

## Dataset overview

- **Geography:** all 31 official Karnataka districts (Census/GoK revenue
  division structure).
- **Time period:** 2020-01-01 through 2026-07-24.
- **Relational integrity:** every foreign key (district → station → FIR →
  incident/investigation → evidence/arrest) validates — see
  `validation_report.txt`.
- **IDs:** all record IDs are either random UUID-derived SHA-256 hashes
  (`FIR-...`, `INC-...`, etc.) or simple sequential codes for reference
  tables (`DIST-BAG`, `PS-BAG-01`, `CAT001`) — none are derived from or
  reversible to any real person, plate number, or document number.

## Synthetic data policy

Every row carries `synthetic_demo_data` (`True`/`False`). Where a value was
estimated rather than officially published, the row also carries
`assumption_based = True`, an `assumption_reason` string, and a `confidence`
rating (`Low`/`Medium`/`High`). See `LICENSE_AND_SOURCES.md` for the full
source register and `MISSING DATA POLICY` methodology.

**Overall composition: 165 rows (0.8%) are official/derived reference data;
19,414 rows (99.2%) are synthetic/assumption-based operational data.** This
dataset should be treated as a **realistic schema + volume demo corpus**,
not as a claim of actual Karnataka crime statistics below the state/2022
aggregate level.

## Privacy design

No names, phone numbers, emails, Aadhaar/PAN/DL/passport numbers, bank
accounts, UPI IDs, vehicle registration numbers, exact addresses, face
images, CCTV, call recordings, IMEI, IP/MAC addresses, or biometric data
appear anywhere in this dataset, by construction. Individuals in
`network_relationships.csv` are represented only as random SHA-256
pseudonyms with no correspondence to real people. All coordinates are
rounded to ≈1 km and randomly distributed within district extents — they do
not represent actual crime-scene locations.

## Usage

- Load any `.csv` with pandas: `pd.read_csv("firs.csv")`.
- Join via the documented foreign keys in `DATA_DICTIONARY.md`.
- `district_boundaries.geojson` / `police_station_boundaries.geojson` can be
  loaded directly into Leaflet/Mapbox/geopandas for prototyping — but treat
  the polygons as illustrative only (see file-level `note` property).
- Suitable for: crime analytics dashboards, hotspot-detection demos,
  time-series forecasting prototypes, fraud/link-analysis (GNN) demos, and
  educational presentations — **not** for any operational policing decision
  or as a factual claim about real crime patterns.

## Limitations

1. Below the state/2022-aggregate level, this is a **synthetic demo
   dataset**, not real crime data — do not present it as authoritative.
2. GIS boundaries are illustrative bounding boxes, not surveyed geometry.
3. Weather data is climate-zone estimation, not measured station data.
4. Category/demographic distributions are rough, generically-informed
   estimates and should not be used to draw conclusions about real offender
   or victim demographics in Karnataka.
5. `police_stations.csv` station count/names are estimated from population
   ratios, not the actual KSP station directory.

## Future expansion (see also MANIFEST.json → suggestions)

Replacing synthetic layers with real official data as it becomes
accessible (official NCRB district-wise CSV exports, KSP open datasets,
eCourts case-status bulk data, IMD station archives, Bhuvan boundary
shapefiles) is the natural next step — the schema is designed so each table
can be swapped in independently without breaking foreign keys.
