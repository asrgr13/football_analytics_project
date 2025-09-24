import soccerdata as sd

def fetch_team_season_stats(league_name, season):
    """
    Fetch league table from fbref.
    """
    fbref = sd.FBref(leagues = [league_name], seasons = [f"{season}/{season + 1}"])
    season_stat = fbref.read_team_season_stats(stat_type = "standard").reset_index()
    return season_stat

def fetch_player_season_stats(league_name, season):
    """
    Fetch league player season statistics from fbref.
    """
    fbref = sd.FBref(leagues = [league_name], seasons = [f"{season}/{season + 1}"])
    player_season_stats = fbref.read_player_season_stats(stat_type = "standard")
    player_season_stats = player_season_stats.reset_index()
    return player_season_stats