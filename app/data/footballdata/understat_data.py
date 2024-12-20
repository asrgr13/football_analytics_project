import soccerdata as sd

def fetch_player_match_stats(league_name, season):
    """
    Fetch player match statistics for a specific league and season.
    """
    understat = sd.Understat(leagues=[league_name], seasons=[f"{season}/{season + 1}"])
    return understat.read_player_match_stats().reset_index()

def fetch_player_season_stats(league_name, season):
    """
    Fetch player season statistics for a specific league and season.
    """
    understat = sd.Understat(leagues=[league_name], seasons=[f"{season}/{season + 1}"])
    return understat.read_player_season_stats().reset_index()