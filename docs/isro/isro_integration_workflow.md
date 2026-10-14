# ClimaXTwin — Automated ISRO Historical Climate & Earth Observation Integration

This document specifies the technical architecture, data flow, verified satellite missions, official API specifications, data catalogue, ingestion workflow, and scientific nuances for integrating official ISRO Earth Observation (EO) repositories into the **ClimaXTwin** platform.

---

## 1. Executive Summary & Architecture

The integration bridges 4 primary official ISRO data dissemination centres to supply continuous historical observations, extreme weather telemetry, vegetation dynamics, and flood inundation data across 7 vulnerable Indian study regions:

```
+---------------------------------------------------------------------------------------------------+
|                                    OFFICIAL ISRO REPOSITORIES                                     |
+--------------------+---------------------+------------------------+-------------------------------+
|   MOSDAC (SAC)     |   BHOONIDHI (NRSC)  |      VEDAS (SAC)       |         BHUVAN (NRSC)         |
| • INSAT-3DR/3D/3DS | • Resourcesat-2A    | • AWiFS 15-day NDVI    | • EOS-04 / RISAT SAR Floods   |
| • Hydro-Estimator  | • AWiFS / LISS-III  | • SWDI Drought Deficit | • Multi-Year Flood Frequency  |
| • Land Surface Temp| • STAC Search API   | • Krishi-DSS Drought   | • NHP SFEWS River Basin Model |
| • OpenSearch API   | • /data & /download | • OGC WMS/WCS Services | • OGC WMS 1.1.1 & NDEM Atlas  |
+---------+----------+----------+----------+------------+-----------+---------------+---------------+
          |                     |                       |                           |
          +---------------------+-----------+-----------+---------------------------+
                                            |
                                            v
              +-------------------------------------------------------------+
              |           ClimaXTwin ISRO Ingestion Engine                  |
              | • Public OpenSearch Metadata Harvester                      |
              | • Deduplication & Rate Limiter (Exponential Backoff)        |
              | • Quality Flagging (Satellite vs Ground-station Distinction)|
              | • File Storage Registry (storage/isro/ for HDF5/NetCDF/PDF) |
              +-----------------------------+-------------------------------+
                                            |
                                            v
              +-------------------------------------------------------------+
              |           PostgreSQL Database (Supabase / SQLite)           |
              | • isro_dataset_catalogue   (19 verified official products)  |
              | • isro_observations        (Time series for 7 target regions|
              | • isro_disaster_events     (Verified historical disasters)  |
              | • isro_storage_files       (Checksums & filesystem pointers)|
              +-----------------------------+-------------------------------+
                                            |
                                            v
              +-------------------------------------------------------------+
              |             Frontend Dashboard & Research UI                |
              | • /isro: Full Data Catalogue, Filters & Disaster Tracking   |
              | • /climate: Satellite Telemetry Charting & Provenance Badges|
              | • Research Summary PDF Generator (ReportLab Compiler)       |
              +-------------------------------------------------------------+
```

---

## 2. Official ISRO Portals & API Specifications

### A. MOSDAC (Space Applications Centre - SAC, Ahmedabad)
- **Portal**: [https://www.mosdac.gov.in/](https://www.mosdac.gov.in/)
- **Catalogue Browser**: [https://mosdac.gov.in/catalog-app/satellite.php](https://mosdac.gov.in/catalog-app/satellite.php)
- **Official OpenSearch API (Public Discovery)**:
  - Dataset Granule Search: `GET https://mosdac.gov.in/apios/datasets.json`
  - Collections Inventory: `GET https://mosdac.gov.in/apios/collections.json`
  - *Parameters*: `datasetId`, `startTime` (YYYY-MM-DD), `endTime`, `boundingBox` (`west,south,east,north`), `count`, `startIndex`.
  - *Access*: **Zero authentication or credentials required** for catalog queries, bounding-box filtering, and metadata discovery.
- **Data Download API (`mdapi.py`)**:
  - Token Auth Endpoint: `POST https://mosdac.gov.in/download_api/gettoken`
  - Download Endpoint: `POST https://mosdac.gov.in/download_api/download`
  - *Authentication*: Free self-registered username and password in `config.json` (`user_credentials.username`, `user_credentials.password`).

### B. BHOONIDHI (National Remote Sensing Centre - NRSC, Hyderabad)
- **Portal**: [https://bhoonidhi.nrsc.gov.in/bhoonidhi/home.html](https://bhoonidhi.nrsc.gov.in/bhoonidhi/home.html)
- **API Documentation**: [https://bhoonidhi.nrsc.gov.in/bhoonidhi-api/](https://bhoonidhi.nrsc.gov.in/bhoonidhi-api/)
- **API Architecture**: Spatio-Temporal Asset Catalog (STAC) compliant machine-to-machine interface.
  - Auth: `POST /auth/token`
  - Search: `POST /data` (JSON bounding box polygon, datetime, collections)
  - Download: `GET /download`
- *Access Requirements*: Free registration on the Bhoonidhi web portal. Programmatic automated STAC downloads require authorization from NRSC support (`bhoonidhi@nrsc.gov.in`). If credentials are absent, ClimaXTwin marks the source as `AWAITING_CREDENTIALS_AND_APPROVAL` without halting other ingestion workflows.

### C. VEDAS (Space Applications Centre - SAC, Ahmedabad)
- **Portal**: [https://vedas.sac.gov.in/en/](https://vedas.sac.gov.in/en/)
- **Capabilities**: Visualisation of Earth observation Data and Archival System; Krishi-DSS agricultural drought monitoring; OGC Web Map Service (WMS).
- *Endpoints*: `https://vedas.sac.gov.in/vedas-wms/service` (WMS 1.1.1 / 1.3.0).
- *Products*: 15-day maximum value composite NDVI, Soil Water Deficit Index (SWDI), Vegetation Condition Index (VCI), Desertification and Land Degradation Atlas of India.

### D. Bhuvan (National Remote Sensing Centre - NRSC, Hyderabad)
- **Portal**: [https://bhuvan.nrsc.gov.in/](https://bhuvan.nrsc.gov.in/)
- **Disaster Services Portal**: [https://bhuvan.nrsc.gov.in/disaster/disaster.php](https://bhuvan.nrsc.gov.in/disaster/disaster.php)
- **OGC Services**: `https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms`
- *Products*: National Database for Emergency Management (NDEM) satellite radar (SAR) flood inundation extents, multi-year annual flood frequency layers (1998–present), National Hydrology Project (NHP) Spatial Flood Early Warning System (SFEWS) hydrodynamic river basin models.

---

## 3. Verified Dataset Catalogue (19 Products across 7 Climate Categories)

| Category | Dataset ID | Official Title | Source | Mission & Sensor | Temporal Res. | Spatial Res. | Format | Access Policy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Temperature** | `3RIMG_L2B_LST` | INSAT-3DR Imager L2B Land Surface Temp | MOSDAC | INSAT-3DR Imager | 30 min | 4 km | HDF5 (.h5) | Open Public Catalog (Free Account for Bulk DL) |
| **Temperature** | `3DIMG_L2B_LST` | INSAT-3D Imager L2B Land Surface Temp | MOSDAC | INSAT-3D Imager | 30 min | 4 km | HDF5 (.h5) | Open Public Catalog (2014-2024 Archive) |
| **Temperature** | `3RIMG_L2B_OLR` | INSAT-3DR Outgoing Longwave Radiation | MOSDAC | INSAT-3DR Imager | 30 min | 8 km | HDF5 (.h5) | Open Public Catalog |
| **Precipitation** | `3RIMG_L2B_HEM` | INSAT-3DR Hydro-Estimator Rain Rate | MOSDAC | INSAT-3DR Imager TIR1 | 30 min | 4 km | HDF5 (.h5) | Open Public Catalog (172k+ granules) |
| **Precipitation** | `3DIMG_L2B_HEM` | INSAT-3D Hydro-Estimator Rain Rate | MOSDAC | INSAT-3D Imager | 30 min | 4 km | HDF5 (.h5) | Open Public Catalog (158k+ granules) |
| **Precipitation** | `3RIMG_L3B_HEM_DLY` | INSAT-3DR Level-3B Daily Aggregated Rain | MOSDAC | INSAT-3DR Imager | Daily | 4 km grid | HDF5 (.h5) | Open Public Catalog |
| **Precipitation** | `3SIMG_L2B_HEM` | INSAT-3DS Imager Level-2B Rain Rate | MOSDAC | INSAT-3DS Imager | 30 min | 4 km | HDF5 (.h5) | Open Public Catalog (Operational 2024+) |
| **Cyclone** | `MOSDAC_TC_BULLETINS` | Tropical Cyclone Bulletins & Dvorak Tracks| MOSDAC | INSAT-3D/3DR + SCAT | 3-hourly (Events) | Point track | JSON/PDF | Open Public Access |
| **Cyclone** | `SCAT_L2B_WIND` | SCATSAT-1 / Oceansat-3 Ocean Surface Winds | MOSDAC | Ku-band Scatterometer | Daily passes | 25 km grid | NetCDF/H5 | Open Public Catalog |
| **Flood** | `BHUVAN_FLOD_NDEM` | Bhuvan Disaster Services: Flood Inundation | Bhuvan | EOS-04 SAR, Sentinel-1 | Event-based | 10m - 30m | OGC WMS/PDF| Open Disaster Support Programme |
| **Flood** | `BHUVAN_HIST_ANN_FLOOD`| Multi-Year Annual Inundation Layers | Bhuvan | Multi-Mission Archive | Annual | 30m - 56m | OGC WMS/JSON| Open Thematic Geo-Service |
| **Vegetation** | `VEDAS_NDVI_15D` | 15-Day Maximum Value Composite NDVI | VEDAS | Resourcesat-2A AWiFS | Fortnightly | 56m / 10m | GeoTIFF/WMS | Open OGC Map Service |
| **Vegetation** | `BHUVAN_LULC_50K` | Land Use / Land Cover 1:50,000 Scale | Bhuvan | Resourcesat LISS-III | 5-Year survey | 23.5 m | OGC WMS | Open Geo-Service |
| **Vegetation** | `BHOONIDHI_AWIFS_L3` | Resourcesat-2A AWiFS Surface Reflectance | BHOONIDHI | Resourcesat-2A AWiFS | 5-Day cycle | 56 m | GeoTIFF/ZIP | Awaiting NRSC Approval |
| **Soil Moisture** | `VEDAS_SWDI_DROUGHT` | Soil Water Deficit Index (SWDI Drought) | VEDAS | SCATSAT / SMAP / AWiFS | Weekly | 5 km grid | GeoTIFF/WMS | Open Public Krishi-DSS |
| **Soil Moisture** | `MOSDAC_SM_SCATSAT` | SCATSAT-1 Surface Soil Moisture | MOSDAC | Ku-band Scatterometer | 1-2 days | 25 km grid | NetCDF (.nc)| Open Public Catalog |
| **Soil Moisture** | `VEDAS_DESERT_ATLAS` | Desertification & Land Degradation Atlas | VEDAS | Multi-temporal Optical | 5-Year epoch | 1:500k scale | PDF / WMS | Open Public Scientific Atlas |
| **Hydrology Risk** | `BHUVAN_NHP_SFEWS` | SFEWS Hydrodynamic Basin Inundation Models| Bhuvan | Cartosat DEM + Gauging | Monsoon 72h lead | 1D/2D grid | WMS / Vector| Open National Hydrology Project |
| **Hydrology Risk** | `CARTODEM_HYDRO_30M` | CartoDEM 30m Hydrological Elevation Model| Bhuvan | Cartosat-1 Stereo Optical| Static baseline | 30 m grid | GeoTIFF | Open Download (Free Registration) |

---

## 4. Target Study Regions Specification

| Region | State | Centroid (Lat, Lon) | Bounding Box [W, S, E, N] | Major River Basins | Primary Vulnerabilities |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Nagpur** | Maharashtra | `21.1458, 79.0882` | `[78.50, 20.60, 79.60, 21.75]` | Wainganga, Kanhan River | Extreme summer heatwaves (>45°C), agricultural drought |
| **Chandrapur**| Maharashtra | `19.9615, 79.2961` | `[78.70, 19.45, 80.00, 20.80]` | Wardha, Erai, Wainganga | Severe heat stress, monsoon riverine flooding, thermal basin |
| **Bhandara** | Maharashtra | `21.1714, 79.6548` | `[79.40, 20.65, 80.15, 21.65]` | Wainganga ("District of Lakes") | High flood inundation, dam release backwater surges |
| **Chhattisgarh**| Chhattisgarh | `21.2787, 81.8661` | `[80.20, 17.75, 84.40, 24.10]` | Mahanadi, Shivnath, Indravati | Monsoonal river overflows, soil water deficits in plains |
| **Uttarakhand** | Uttarakhand | `30.0668, 79.0193` | `[77.55, 28.70, 81.05, 31.45]` | Upper Ganga, Bhagirathi, Alaknanda| Cloudburst flash floods, glacial outburst debris flows (GLOF) |
| **Himachal Pr.**| Himachal Pradesh| `31.1048, 77.1734` | `[75.55, 30.35, 79.05, 33.25]` | Beas, Sutlej, Ravi, Chenab | Catastrophic river channel floods, debris landslides |
| **Rajasthan** | Rajasthan | `27.0238, 74.2179` | `[69.50, 23.05, 78.30, 30.20]` | Luni, Chambal, Banas | Severe aridity, pre-monsoon heatwaves (>48°C), desertification |

---

## 5. Verified Historical Extreme Weather & Disaster Records

1. **Cyclone Biparjoy (June 2023)**:
   - *Affected Study Region*: Rajasthan.
   - *Missions*: INSAT-3DR TIR1, SCATSAT-1, Oceansat-3.
   - *Observations*: Post-landfall remnant depression tracked into south-west Rajasthan, dumping >300 mm rainfall in 24 hours (Mount Abu: 380 mm) and causing sudden flash flooding in desert channels.
2. **Cyclone Tauktae (May 2021)**:
   - *Affected Study Regions*: Rajasthan, Nagpur (Maharashtra).
   - *Missions*: INSAT-3D, INSAT-3DR Rapid-Scan.
   - *Observations*: Northward tracking severe cyclonic storm with inland rain bands triggering unseasonal temperature drops and wind damage.
3. **2023 Himachal Pradesh Beas River Catastrophic Floods (July 2023)**:
   - *Affected Study Region*: Himachal Pradesh.
   - *Missions*: EOS-04 (RISAT-1A SAR), Sentinel-1 SAR, INSAT-3DR HEM.
   - *Observations*: Extreme monsoon surge (>400 mm in 48 hours) caused record discharge rates along the Beas, Mandi, and Kullu river corridors.
4. **2021 Uttarakhand Chamoli Glacial Outburst & Flash Flood (Feb 2021)**:
   - *Affected Study Region*: Uttarakhand.
   - *Missions*: Cartosat-3 (0.28m resolution), Resourcesat-2A LISS-IV, CartoDEM.
   - *Observations*: 27 million m³ rock-ice detachment from Ronti peak into Rishiganga valley.
5. **2020 Bhandara & Chandrapur Wainganga River Major Inundation (Aug–Sep 2020)**:
   - *Affected Study Regions*: Bhandara, Chandrapur, Nagpur (Maharashtra).
   - *Missions*: RISAT-1 SAR, Sentinel-1A SAR, INSAT-3DR HEM.
   - *Observations*: Massive upstream dam discharges caused Wainganga to exceed danger mark by 2.5 m, submerging over 200 villages and 1,280 km² of farmland.
6. **2022 Chhattisgarh Mahanadi & Shivnath Basin Flooding (Aug 2022)**:
   - *Affected Study Region*: Chhattisgarh.
   - *Missions*: EOS-04 SAR, Resourcesat-2A AWiFS.
   - *Observations*: Consecutive Bay of Bengal depressions flooded 890 km² in middle Mahanadi catchment.

---

## 6. Critical Scientific Limitations & Nuances

When evaluating and presenting satellite Earth observation datasets, the following distinctions are enforced:
1. **Satellite Radiometric LST vs. Thermometer Air Temperature**:
   - INSAT-3D/3DR Land Surface Temperature represents radiant skin temperature of soil, vegetation, or urban surfaces within a 4 km × 4 km footprint. It is typically higher than shaded 2-meter air temperature during sunny daytime and lower during clear night skies.
2. **Quantitative Precipitation Estimation (HEM)**:
   - Geostationary infrared rain rates correlate cloud-top temperature with rainfall intensity. They accurately resolve convective thunderstorm towers, but can underestimate warm shallow orographic rain over Himalayan windward slopes.
3. **Vegetation Indices (NDVI)**:
   - NDVI indicates chlorophyll absorption and canopy density. A high value confirms vegetative vigor, but **never identifies specific crop cultivars** (e.g., cotton vs. soybean) without ground crop cutting survey calibration.
4. **Observed SAR Flood Inundation vs. Hydrodynamic Simulation**:
   - Inundation layers on Bhuvan NDEM represent **empirical radar reflections** (water appears dark due to specular reflection). In contrast, SFEWS river models represent **mathematical hydraulic forecast simulations**. Missing radar passes are never assumed to indicate zero water.

---

## 7. Verification & Testing Workflow

### A. Testing Backend Endpoints
From your terminal, verify the live REST endpoints:
```powershell
# 1. Inspect catalogue of verified products
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/isro/catalogue" -Method Get

# 2. Query observations for Nagpur, Maharashtra
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/isro/observations?region_name=Nagpur&limit=10" -Method Get

# 3. Retrieve historical disaster records
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/isro/disasters" -Method Get

# 4. Check portal connectivity status
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/isro/status" -Method Get

# 5. Compile ClimaXTwin research summary PDF
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/isro/reports/generate" -Method Post
```

### B. Testing in the Frontend Web App
1. Open [http://localhost:5173/isro](http://localhost:5173/isro) in your browser.
2. Filter datasets by climate category, satellite mission, region, and portal.
3. Click **"Inspect Metadata →"** on any card to examine full licensing, spatial resolution, and official source links.
4. Switch to the **"Disaster & Cyclone Records"** tab to inspect cyclone tracks and flood inundation events with satellite provenance.
5. Click **"Generate Research PDF"** to compile and download an official summary report citing all underlying ISRO sources.
6. Navigate to [http://localhost:5173/climate](http://localhost:5173/climate) to compare NASA POWER telemetry directly against **ISRO Satellite Earth Observations** across the 7 Indian study regions.
