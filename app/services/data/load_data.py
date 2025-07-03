import pandas as pd
from pysoccer import Soccer
import os

def fetch_match_data(league, season):
    """Fetch and overwrite match data from pysoccer API"""
    api = Soccer()
    matches = api.get_matches(league=league, season=season)
    df = pd.DataFrame(matches)
    

    raw_dir = "../../data/raw"
    os.makedirs(raw_dir, exist_ok=True)  #ensure directory exists

    file_path = f"{raw_dir}{league}_{season}_matches.csv"

    # Create dataset (or overwrite if previous dataset exist)
    df.to_csv(file_path, index=False, mode="w")

    print(f"Raw data saved to: {file_path}")
    return file_path
