import pandas as pd
from statsmodels.tsa.stattools import adfuller


def preprocess_pharma_data(input_path: str, output_path: str) -> pd.DataFrame:
    df = pd.read_csv(input_path)
    if "datum" not in df.columns:
        raise ValueError("datum column missing")
    df["datum"] = pd.to_datetime(df["datum"])
    df = df.set_index("datum")
    non_drug_columns = {"datum", "Year", "Month", "Hour", "Weekday Name"}
    value_columns = [col for col in df.columns if col not in non_drug_columns]
    long_df = df.reset_index().melt(
        id_vars=["datum"], value_vars=value_columns, var_name="drug_name", value_name="quantity_sold"
    )
    long_df = long_df.set_index("datum")
    long_df = (
        long_df.groupby("drug_name")
        .resample("D")
        .sum(numeric_only=True)
        .reset_index()
    )
    long_df = long_df.dropna()
    long_df = long_df[long_df["quantity_sold"] >= 0]
    stationary = True
    adf_result = adfuller(long_df["quantity_sold"])
    if adf_result[1] > 0.05:
        stationary = False
    if not stationary:
        long_df["quantity_sold"] = long_df["quantity_sold"].diff()
        long_df = long_df.dropna()
    long_df.to_csv(output_path, index=False)
    return long_df
