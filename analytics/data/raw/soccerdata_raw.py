######################################################################################################
###-------------------------------- soccerdata PACKAGE           ----------------------------------###
###-------------------------------- Extracting Player Statistics ----------------------------------###

# Packages used:
#   - soccerdata

import soccerdata as sd
import pandas as pd
from datetime import datetime


# Input for function: League name, season {year}

def player_season_stats_data_understat(league_name, season):
    """
    Fetch league player season statistics from soccerdata:Understat.
    """
    # fbref = sd.FBref(leagues = [league_name], seasons = [f"{season}/{season + 1}"])
    # player_season_stats = fbref.read_player_season_stats(stat_type = "standard")

    understat = sd.Understat(leagues=league_name, seasons=f"{season}/{season + 1}")
    player_season_stats = understat.read_player_season_stats()
    
    player_season_stats = player_season_stats.reset_index()
    return player_season_stats


def league_name_data_understat(season):
    """
    Fetch league name data from soccerdata:Understat.
    """
    understat = sd.Understat(seasons=f"{season}/{season + 1}")
    league_name = understat.read_leagues().reset_index().sort_values(by='league_id', ascending=True)
    
    return league_name

def player_season_stats_data_FBref(league_name, season):
    """
    Fetch league squad data from soccerdata:FBRef.
    """
    fbref = sd.FBref(leagues=league_name, seasons=f"{season}")
    squad_stats = fbref.read_player_season_stats(stat_type="standard")

    return squad_stats

def team_season_stats_data_FBref(league_name, season, type):
    """
    Fetch league team data from soccerdata:FBRef.
    """
    fbref = sd.FBref(leagues=league_name, seasons=f"{season}")
    team_stats = fbref.read_player_season_stats(stat_type=f"{type}")

    return team_stats