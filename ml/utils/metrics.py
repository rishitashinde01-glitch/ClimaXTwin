import numpy as np

def calculate_rmse(y_true, y_pred) -> float:
    """Calculate Root Mean Squared Error."""
    return float(np.sqrt(np.mean((np.array(y_true) - np.array(y_pred)) ** 2)))

def calculate_mae(y_true, y_pred) -> float:
    """Calculate Mean Absolute Error."""
    return float(np.mean(np.abs(np.array(y_true) - np.array(y_pred))))
