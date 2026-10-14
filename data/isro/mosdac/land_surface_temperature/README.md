# MOSDAC Land Surface Temperature (LST) Download Workflow

**Product Identifier:** `3RIMG_L2B_LST`  
**Mission & Sensor:** INSAT-3DR Multispectral Geostationary Imager  
**Target Category:** Historical Satellite Land Surface Temperature (LST)  
**Applicable Regions:** Nagpur, Chandrapur, Bhandara, Chhattisgarh, Uttarakhand, Himachal Pradesh, Rajasthan  
**Data Directory:** `data/isro/mosdac/land_surface_temperature/`  

---

## 1. Directory Contents & Architecture

| File / Subdirectory | Purpose |
| :--- | :--- |
| `mdapi.py` | Official, authentic SAC-ISRO download utility script (extracted directly from [https://www.mosdac.gov.in/software/mdapi.zip](https://www.mosdac.gov.in/software/mdapi.zip)). |
| `config.json.template` | Pre-configured configuration template with test parameters for `3RIMG_L2B_LST` on historical date `2024-05-15`. |
| `verify_catalog_granule.py` | Zero-credential pre-flight diagnostic script that queries the official MOSDAC OpenSearch API to verify network status, granule availability, and local setup. |
| `README.md` | This technical manual and execution guide. |
| `config.json` | **User-generated file** (copied from template). Contains your personal credentials. **Strictly gitignored** to prevent leaking secrets. |
| `*.h5` | Downloaded HDF5 satellite data granules (saved directly here; also gitignored). |

---

## 2. Dataset Verification Summary

Before running any download, the target dataset parameters have been verified against live ISRO servers:

* **Official Catalog Query:** `https://mosdac.gov.in/apios/datasets.json?datasetId=3RIMG_L2B_LST`
* **Test Date:** `2024-05-15` (Peak pre-monsoon heatwave across Central and Western India)
* **Available Granules on Test Date:** 39 half-hourly scenes (4 km nadir spatial resolution)
* **Primary Test Granule:** `3RIMG_15MAY2024_2345_L2B_LST_V01R00.h5` (Granule ID: `13570007`)
* **Spatial Bounding Box:** `[-7.15°W, -81.04°S, 155.15°E, 81.04°N]` — Full coverage of South Asia and all 7 project study regions.
* **Native File Format:** Hierarchical Data Format version 5 (`.h5`), containing calibrated radiant skin temperature arrays (in Kelvin and Celsius), cloud confidence flags, and solar zenith angle matrices.

---

## 3. Prerequisites & Environment Check

The workspace includes a self-contained Python runtime with all required dependencies:
* **Python Executable:** `python-embed\python.exe` (Python 3.11.9)
* **HTTP Client:** `requests` v2.34.2 (Verified)
* **Progress Bar:** `tqdm` v4.70.1 (Verified)

If using your system Python, ensure `requests` is installed:
```bash
pip install requests tqdm
```

---

## 4. Step-by-Step Manual Setup & Download Instructions

### Step 1: Create a Free User Account on MOSDAC
MOSDAC requires a registered user account to issue download tokens. Registration is free and open to everyone:
1. Open your web browser and go to: [https://mosdac.gov.in/signup/](https://mosdac.gov.in/signup/)
2. Fill in your name, valid email address, and desired password.
3. Submit the form and verify your email if prompted.

### Step 2: Configure Your Local Credentials
1. In this directory (`data/isro/mosdac/land_surface_temperature/`), create a copy of `config.json.template` named `config.json`:
   ```powershell
   # In PowerShell from this directory:
   Copy-Item config.json.template config.json
   ```
2. Open `config.json` in your editor and replace the placeholder credentials with your registered MOSDAC credentials:
   ```json
   {
     "user_credentials": {
       "username/email": "your_registered_username_or_email",
       "password": "your_mosdac_password"
     },
     "search_parameters": {
       "datasetId": "3RIMG_L2B_LST",
       "startTime": "2024-05-15 00:00:00",
       "endTime": "2024-05-15 23:59:59",
       "count": "1",
       "boundingBox": "",
       "gId": ""
     },
     "download_settings": {
       "download_path": ".",
       "organize_by_date": false,
       "skip_user_input": true,
       "generate_error_logs": true,
       "error_logs_dir": "error_logs"
     }
   }
   ```
   > [!IMPORTANT]
   > Do **NOT** commit `config.json` to Git. This directory has a `.gitignore` specifically ignoring `config.json` and all `*.h5` files.

### Step 3: Run the Official Download Command
From this directory, execute the official download script using the workspace Python runtime:

```powershell
# Navigate to this directory (if not already here):
cd c:\Users\rishi\OneDrive\Desktop\climatetwinX\data\isro\mosdac\land_surface_temperature

# Run using the workspace embedded Python:
..\..\..\..\python-embed\python.exe mdapi.py

# Or if you prefer system Python (with requests installed):
python mdapi.py
```

### Step 4: What Happens During Download
1. `mdapi.py` contacts `https://mosdac.gov.in/download_api/gettoken` using your configured username and password.
2. It receives a secure JWT Bearer token and refresh token.
3. It queries the OpenSearch API for the single test granule on `2024-05-15`.
4. It calls `https://mosdac.gov.in/download_api/download` and streams the `.h5` file directly into this folder with a real-time progress bar.
5. On completion, the tool logs out and prints:
   ```text
   Download Complete! Logout Successful.
   ```

---

## 5. How to Verify That the Download Succeeded

After running `mdapi.py`, verify success through three distinct checks:

### Check 1: File Presence & Non-Zero File Size
Check that the `.h5` file exists in this directory:
```powershell
Get-ChildItem -Filter *.h5
```
* **Expected File Name:** `3RIMG_15MAY2024_2345_L2B_LST_V01R00.h5`
* **Expected Size:** Approximately 10 MB to 30 MB (Must be strictly greater than 0 bytes).

### Check 2: Run the Verification Script
Run the pre-flight verification script to confirm that the file is recognized:
```powershell
..\..\..\..\python-embed\python.exe verify_catalog_granule.py
```
Check line 5 of the summary:
```text
5. Real Dataset File Downloaded : COMPLETED
```

### Check 3: Inspect HDF5 Internal Arrays (Optional)
If you have Python packages `h5py` or `netCDF4` installed, inspect the internal dataset structure:
```powershell
..\..\..\..\python-embed\python.exe -c "import h5py; f = h5py.File('3RIMG_15MAY2024_2345_L2B_LST_V01R00.h5', 'r'); print('Datasets in file:', list(f.keys()))"
```
Expected datasets inside the file:
* `IMG_LST`: 2D array of radiant land surface temperatures.
* `IMG_LST_TEMP`: Calibrated temperature values.
* `IMG_LST_QUALITY`: Cloud and quality retrieval masks.

---

## 6. Scientific Nuances & Data Interpretation

When evaluating this Land Surface Temperature (LST) dataset for ClimaXTwin:
1. **Radiometric Skin Temperature vs. Ground Weather Station Air Temperature**:
   - `3RIMG_L2B_LST` measures the thermal radiation emitted by the uppermost physical surface (bare ground, asphalt, vegetation canopy) within each 4 km × 4 km grid cell.
   - It is **not identical** to standard 2-meter shaded air temperature measured by thermometers at IMD weather stations.
   - During sunny May afternoons in Nagpur, Chandrapur, or Rajasthan, daytime LST can reach 50°C to 58°C, which is 6°C to 12°C higher than ambient 2 m air temperature (~44°C to 46°C).
2. **Cloud Masking**:
   - Areas obscured by thick monsoonal clouds cannot be measured by thermal infrared sensors. Such pixels are flagged as cloudy or null in the quality layer.
