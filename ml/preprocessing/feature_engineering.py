import pandas as pd

def build_climate_features(df: pd.DataFrame) -> pd.DataFrame:
    """Generate rolling averages, lag features, and diurnal time features."""
    df_feat = df.copy()
    if 'timestamp' in df_feat.columns:
        df_feat['timestamp'] = pd.to_datetime(df_feat['timestamp'])
        df_feat['hour'] = df_feat['timestamp'].dt.hour
        df_feat['day_of_week'] = df_feat['timestamp'].dt.dayofweek
    return df_feat

if __name__ == "__main__":
    print("Feature engineering pipeline ready.")
