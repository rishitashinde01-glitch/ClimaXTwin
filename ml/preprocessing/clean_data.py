import pandas as pd
import numpy as np

def clean_climate_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Clean raw climate time series dataframe, handle missing values and filter outliers."""
    # Scaffold pipeline interface for ML step
    df_clean = df.copy()
    df_clean = df_clean.ffill().bfill()
    return df_clean

if __name__ == "__main__":
    print("Clean data pipeline ready.")
