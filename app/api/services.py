"""
services.py
     - soccerdata packages to call datasets required for functionality
     - Date: 2024-12-27 {Latest Update}
     - v0: Understat package, FBref package
     - Functionality:
       -- Top scorers of Football league in a season
       -- Top assist provider of Football league in a season
       -- Fetch the biggest win/defeat of a club in a season
       -- Show the League Table of a season
    
"""
import pandas as pd
from app.data.footballdata import understat_data
from app.data.footballdata import fbref_data

def fetch_top_scorers(league_name, season):
    """
    Fetch top scoring players for a league and season.
    """
    player_season_stats = understat_data.fetch_player_season_stats(league_name, season)
    topscorers = player_season_stats[player_season_stats['goals'] > 0][
        ['player', 'team', 'matches', 'goals']
        ].sort_values(by='goals', ascending=False).reset_index().drop(columns='index')
    topscorers['Goals per Game'] = round(topscorers['goals'] / topscorers['matches'], 2)
    return topscorers

def fetch_top_assist_providers(league_name, season):
    """
    Fetch the top assist providers for a league and season.
    """
    player_season_stats = understat_data.fetch_player_season_stats(league_name, season)
    topast = player_season_stats[player_season_stats['assists'] > 0][
        ['player', 'team', 'matches', 'assists']
    ].sort_values(by='assists', ascending=False).reset_index().drop(columns='index')
    topast['Assists per Game'] = round(topast['assists'] / topast['matches'], 2)
    return topast

def get_biggest_win_defeat(league_name, season, club_name, home_or_away):
    """
    Get the biggest win or defeat for a club (home or away).
    """
    player_match_stats = understat_data.fetch_player_match_stats(league_name, season)

    if home_or_away.lower() == "home":
        matches = player_match_stats[player_match_stats["h_team"] == club_name]
        matches["goal_diff"] = matches["h_goals"] - matches["a_goals"]
    else:
        matches = player_match_stats[player_match_stats["a_team"] == club_name]
        matches["goal_diff"] = matches["a_goals"] - matches["h_goals"]

    largest_win = matches[matches["goal_diff"] > 0].sort_values(by="goal_diff", ascending=False).head(1)
    largest_loss = matches[matches["goal_diff"] < 0].sort_values(by="goal_diff", ascending=False).head(1)

    win_result = None
    loss_result = None

    if not largest_win.empty:
        win = largest_win.iloc[0]
        win_result = (
            f"{club_name}'s biggest {home_or_away.lower()} win was a {win["goal_diff"]}-goal victory against "
            f"{win["a_team"] if home_or_away.lower() == "home" else win["h_team"]} "
            f"{win["h_goals"]} - {win["a_goals"]} on {win["date"]}"
        )

    if not largest_loss.empty:
        loss = largest_loss.iloc[0]
        loss_result = (
            f"{club_name}'s biggest {home_or_away.lower()} defeat was a {abs(win["goal_diff"])}-goal loss to "
            f"{loss["a_team"] if home_or_away.lower() == "home" else loss["h_team"]} "
            f"{loss["h_goals"]} - {loss["a_goals"]} on {loss["date"]}"
        )

    return win_result, loss_result

def fetch_league_table(league_name, season):
    league_table = fbref_data.fetch_team_season_stats(league_name, season)
    league_table = league_table[['team','matches','wins','draws','losses','goals_for','goals_against','points']]
    league_table = league_table.sort_values(by="points",ascending = False).reset_index(drop=True)

    return league_table