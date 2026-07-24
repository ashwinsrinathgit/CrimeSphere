# Data Dictionary — CrimeSphere AI Karnataka Public Crime Dataset

Common columns on almost every table (not repeated per-table below unless
noteworthy):

| Column | Type | Description |
|---|---|---|
| `synthetic_demo_data` | bool | `True` = generated demo record; `False` = official/derived reference fact |
| `assumption_based` | bool | `True` = value was estimated rather than directly sourced |
| `assumption_reason` | string | Free-text explanation of the estimation method (empty when not assumption-based) |
| `confidence` | enum | `Low` / `Medium` / `High` — confidence in the value's realism/accuracy |
| `source` | string | Present on reference tables only; names the originating source |

---

## districts.csv (31 rows, REAL)
| Column | Type | Notes |
|---|---|---|
| district_id | PK, string | `DIST-<code>` |
| district_code | string | 3-letter code |
| district_name | string | Official district name |
| division | enum | Belagavi / Bengaluru / Kalaburagi / Mysuru revenue division |
| headquarters | string | District HQ town |
| population_2011_census | int | Census 2011 total population |
| area_sq_km | float | District area, km² |
| population_density_per_sqkm_2011 | float | Derived: population/area |
| latitude_approx, longitude_approx | float | HQ town centroid, rounded to 2 decimals (~1 km) |
| established_date | date (ISO) | Date district was constituted in its current form |

## police_stations.csv (218 rows, synthetic)
| Column | Notes |
|---|---|
| station_id | PK, `PS-<district_code>-<seq>` |
| district_id | FK → districts.district_id |
| station_name | Synthetic generic name (not an actual KSP station name) |
| station_type | Urban PS / Rural PS / Traffic PS / Women PS / Cyber Crime PS / Railway PS |
| latitude_approx, longitude_approx | Randomly jittered around district centroid, ~1 km rounding |
| jurisdiction_population_est | Estimated population served |

## crime_categories.csv (40 rows, real taxonomy)
| Column | Notes |
|---|---|
| category_id | PK, `CAT0nn` |
| category_name | e.g. "Theft", "Cyber Fraud - Financial" |
| category_group | Higher-level grouping (Violent Crime, Property Crime, Cyber Crime, Economic Offence, Crime Against Women, etc.) |
| typical_legal_reference | Indicative IPC/BNS/special-act section(s) |

## legal_sections.csv (49 rows, real statute references)
| Column | Notes |
|---|---|
| section_id | PK, `SEC-<act>-<section>` |
| act | IPC / BNS / ITACT / NDPS / POCSO / MVACT / POC |
| section_number | Statute section number |
| title | Short offence title (not full statutory text) |
| effective_from, effective_to | Date range the section applies (IPC retired 2024-06-30, BNS from 2024-07-01) |

## firs.csv (1,400 rows, synthetic)
| Column | Notes |
|---|---|
| fir_id | PK, `FIR-<hash>` |
| district_id | FK → districts |
| police_station_id | FK → police_stations |
| category_id | FK → crime_categories |
| date_filed | ISO date, 2020-01-01 to 2026-07-24 |
| year, month | Derived from date_filed |
| primary_section_id | FK → legal_sections (IPC used pre-2024-07-01, BNS after) |
| fir_status | Under Investigation / Chargesheeted / Closed - Untraced / Final Report Filed / Convicted / Acquitted |

## incidents.csv (2,615 rows, synthetic)
| Column | Notes |
|---|---|
| incident_id | PK |
| fir_id | FK → firs (1 FIR can have 1-3 incidents) |
| district_id | FK → districts |
| incident_date | ISO date |
| time_bucket | 4-hour window, e.g. `08:00-12:00` |
| location_type | Residential / Commercial / Public Road / Public Transport / Online-Digital / Educational Institution / Other |
| category_id | FK → crime_categories |
| latitude_approx, longitude_approx | ~1 km rounded, randomly placed within district |
| victim_count | Integer, 1-4 |
| weapon_used | bool |
| modus_operandi_code | e.g. `MO-OPPORTUNISTIC`, `MO-ORGANIZED-GROUP` |

## investigations.csv (650 rows, synthetic)
| Column | Notes |
|---|---|
| investigation_id | PK |
| fir_id | FK → firs |
| investigating_station_id | FK → police_stations |
| start_date | ISO date |
| status | Ongoing / Chargesheet Filed / Closed - Untraced / Final Report - Mistake of Fact |
| days_to_chargesheet_est | Integer days (populated only when status = Chargesheet Filed) |
| officers_assigned_est | Integer, 1-4 |

## evidence_metadata.csv (1,066 rows, synthetic)
| Column | Notes |
|---|---|
| evidence_id | PK |
| investigation_id | FK → investigations |
| evidence_type | Forensic - Biological / Ballistics / Digital Forensics; Documentary; Physical - Recovered Property; Testimonial; CCTV Log Reference; Financial Transaction Record |
| chain_of_custody_hash | SHA-256 hex digest (64 chars), synthetic |
| storage_status | In Malkhana / Sent to FSL / Returned / Disposed per Court Order |

## arrests_and_outcomes.csv (523 rows, synthetic)
| Column | Notes |
|---|---|
| arrest_id | PK |
| investigation_id | FK → investigations |
| persons_arrested_count | Integer, 1-5 |
| accused_age_bracket_agg | Aggregate bucket only, e.g. `18-30` — no individual ages |
| accused_gender_bucket_agg | Male / Female / Mixed Group — aggregate only |
| court_outcome | Pending Trial / Convicted / Acquitted / Discharged / Compounded |
| sentence_bucket | Range bucket, e.g. `1-3 Years` |

## crime_hotspots.csv (560 rows, synthetic)
| Column | Notes |
|---|---|
| hotspot_id | PK |
| district_id | FK → districts |
| latitude_approx, longitude_approx | Grid-cell centroid, ~1 km rounding |
| dominant_category_group | Most common category_group at this cell |
| incident_density_score_0_100 | Float, relative density score |
| time_of_day_pattern | Dominant time bucket |
| trend_direction | Increasing / Stable / Decreasing |

## vehicles.csv (560 rows, synthetic)
| Column | Notes |
|---|---|
| vehicle_record_id | PK |
| district_id | FK → districts |
| record_type | Reported Stolen / Recovered - Stolen / Involved in Accident / Involved in Hit & Run |
| vehicle_type | Two-Wheeler / Car-SUV / Auto-Rickshaw / Truck-Goods Carrier / Bus / Tractor / Bicycle |
| year_of_record | 2020-2026 |
| color_bucket | Generic color category |
| recovery_status | Recovered / Not Recovered / N-A |
| linked_fir_id | FK → firs |
| **Excluded by design:** | No registration numbers, VINs, engine numbers, or owner details |

## financial_fraud.csv (560 rows, synthetic)
| Column | Notes |
|---|---|
| fraud_id | PK |
| district_id | FK → districts |
| year | 2020-2026 |
| fraud_type | Banking / Investment-Ponzi / Insurance / Loan App / Chit Fund / Card / Cheque |
| amount_involved_bucket_inr | Range bucket (never exact ₹ figure) |
| victim_count_est | Integer |
| channel | Online / Offline / Mixed |
| recovery_status | No Recovery / Partial Recovery / Full Recovery / Pending |
| linked_fir_id | FK → firs |

## cybercrime.csv (560 rows, synthetic, calibrated to real 2022 KA total)
| Column | Notes |
|---|---|
| cyber_id | PK |
| district_id | FK → districts |
| year, month | 2020-2026 |
| category_id | FK → crime_categories (cyber-only subset: CAT024-CAT029) |
| amount_involved_bucket_inr | Range bucket |
| reporting_channel | National Cyber Crime Helpline (1930) / cybercrime.gov.in Portal / Walk-in Police Station Complaint |
| resolution_status | Under Investigation / Amount Frozen-Recovered (Partial) / Chargesheeted / Closed - Unresolved |

## offender_aggregates.csv / victim_aggregates.csv (560 rows each, synthetic)
| Column | Notes |
|---|---|
| aggregate_id | PK |
| district_id | FK → districts |
| year | 2020-2026 |
| category_id | FK → crime_categories |
| offender/victim_age_bracket | Below 18 / 18-30 / 30-45 / 45-60 / Above 60 |
| offender/victim_gender_bucket | Male / Female / Other-Unspecified |
| offender/victim_count | Integer count for that bucket-combination |
| **Note:** | Aggregate/statistical rows only — never individual-level records |

## network_relationships.csv (1,150 rows, synthetic, pseudonymous)
| Column | Notes |
|---|---|
| link_id | PK |
| node_a_hash, node_b_hash | Random SHA-256-derived pseudonyms — **no correspondence to real people** |
| relationship_type | Co-Accused-Same-FIR / Suspected-Associate / Recovered-Vehicle-Link / Financial-Transaction-Link / Prior-Case-Repeat-Pattern / Digital-Device-Link |
| related_fir_id | FK → firs |
| confidence_score_0_1 | Float 0.3-0.95, illustrative link-confidence for graph/GNN demos |

## forecasting_history.csv (7,347 rows, synthetic)
| Column | Notes |
|---|---|
| record_id | PK |
| district_id | FK → districts |
| category_group | High-level crime category group |
| year, month | 2020-01 to 2026-07 |
| reported_case_count_est | Integer, population-proportional estimate — for forecasting-model demos |

## weather_history.csv (1,054 rows, synthetic, climatology-based)
| Column | Notes |
|---|---|
| record_id | PK |
| district_id | FK → districts |
| climate_zone_bucket | Coastal / Malnad-Hills / North Interior Plains / South Interior Plains |
| date_est | ISO date |
| temp_max_c_est, temp_min_c_est | °C, zone/season-based estimate |
| rainfall_mm_est | mm, zone/season-based estimate (monsoon months elevated) |
| humidity_pct_est | % |

## population_statistics.csv (31 rows, REAL core figures)
| Column | Notes |
|---|---|
| district_id | FK → districts |
| population_2011_census, area_sq_km, density_per_sqkm_2011 | Same Census 2011 figures as districts.csv |
| urban_population_pct_est | Estimate only (Census 2021/2027 not yet published) |

## road_network_summary.csv (31 rows, synthetic estimate)
| Column | Notes |
|---|---|
| district_id | FK → districts |
| national_highway_km_est, state_highway_km_est | km, estimated proportional to district area |
| road_density_km_per_100sqkm_est | Derived |

## festival_calendar.csv (14 rows, real calendar + assumption-based note)
| Column | Notes |
|---|---|
| festival_name | Real Karnataka festival/holiday name |
| typical_period | Month or lunar-calendar window |
| regional_note | Where in Karnataka it's most significant |
| typical_crime_impact_note_est | Generic policing assumption (crowd/traffic/theft-of-opportunity), not measured |

## district_boundaries.geojson / police_station_boundaries.geojson
GeoJSON `FeatureCollection`. Each feature's `properties` includes the linked
ID, name, and an explicit `note` marking the polygon as an **illustrative
bounding-box approximation**, not authoritative boundary geometry. Geometry
type: `Polygon` (5-point closed ring), coordinates rounded to 2 decimals.

## Relationship diagram (textual)

```
districts ──< police_stations ──< firs ──< incidents
                                    │  \
                                    │   >─ investigations ──< evidence_metadata
                                    │                     └─< arrests_and_outcomes
                                    ├─< vehicles (linked_fir_id)
                                    ├─< financial_fraud (linked_fir_id)
                                    └─< network_relationships (related_fir_id)

districts ──< crime_hotspots
districts ──< cybercrime
districts ──< offender_aggregates / victim_aggregates
districts ──< forecasting_history
districts ──< weather_history
districts ──1:1── population_statistics
districts ──1:1── road_network_summary
```
