# ClimaXTwin Machine Learning Subsystem

The ML layer handles microclimate forecasting and anomaly detection.

## Directory Structure
- `data/`: Sample, raw, and processed climate time-series datasets.
- `notebooks/`: Jupyter exploratory data analysis notebooks.
- `preprocessing/`: Clean data scripts and feature engineering pipelines.
- `models/`: Serialized model artifacts (`.joblib` placeholders).
- `training/`: Training scripts for anomaly detection (Isolation Forest) and predictive regressors.
- `inference/`: Prediction wrapper functions for FastAPI backend.
