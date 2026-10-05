# ClimaXTwin - Machine Learning Pipeline Architecture

## Machine Learning Overview

The ML directory (`ml/`) houses preprocessing pipelines, model architectures, training routines, and inference wrappers.

### Components

1. **Preprocessing (`ml/preprocessing/`)**
   - `clean_data.py`: Handles missing value imputation, outlier detection filtering, and time-series resampling.
   - `feature_engineering.py`: Computes rolling metrics (24h mean, std), lag features, diurnal patterns, and index calculations (Heat Index, AQI risk score).

2. **Model Categories (`ml/models/`)**
   - `anomaly_detection/`: Isolation Forest & One-Class SVM models for telemetry anomaly detection.
   - `temperature_prediction/`: Random Forest / XGBoost regressors predicting microclimate temperature trends.
   - `rainfall_prediction/`: Classification & regression models estimating precipitation probability.
   - `air_quality_prediction/`: Forecasting PM2.5/PM10 concentration changes.

3. **Training & Inference (`ml/training/` & `ml/inference/`)**
   - Model artifact serialization via `joblib`.
   - Inference execution wrapper called by FastAPI backend (`prediction_service.py`).
