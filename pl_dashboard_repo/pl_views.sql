-- 1. Match results and upcoming fixtures
CREATE OR REPLACE VIEW pl.v_match_results AS
SELECT f.event AS gameweek, f.kickoff_time, h.name AS home_team, f.team_h_score AS home_score,
       f.team_a_score AS away_score, a.name AS away_team, f.finished
FROM pl.raw_fixtures f
JOIN pl.raw_teams h ON h.id = f.team_h
JOIN pl.raw_teams a ON a.id = f.team_a;

-- 2. League table (no points deductions applied)
CREATE OR REPLACE VIEW pl.v_league_table AS
WITH results AS (
  SELECT team_h AS team_id, team_h_score AS gf, team_a_score AS ga, kickoff_time
  FROM pl.raw_fixtures WHERE finished
  UNION ALL
  SELECT team_a, team_a_score, team_h_score, kickoff_time
  FROM pl.raw_fixtures WHERE finished
),
totals AS (
  SELECT team_id,
    COUNT(*) AS played,
    COUNTIF(gf > ga) AS won,
    COUNTIF(gf = ga) AS drawn,
    COUNTIF(gf < ga) AS lost,
    SUM(gf) AS goals_for,
    SUM(ga) AS goals_against,
    SUM(gf - ga) AS goal_difference,
    SUM(CASE WHEN gf > ga THEN 3 WHEN gf = ga THEN 1 ELSE 0 END) AS points,
    -- most recent match first
    STRING_AGG(CASE WHEN gf > ga THEN 'W' WHEN gf = ga THEN 'D' ELSE 'L' END, ''
               ORDER BY kickoff_time DESC LIMIT 5) AS form
  FROM results
  GROUP BY team_id
)
SELECT
  RANK() OVER (ORDER BY points DESC, goal_difference DESC, goals_for DESC) AS position,
  t.name AS team, totals.* EXCEPT (team_id)
FROM totals
JOIN pl.raw_teams t ON t.id = totals.team_id;

-- 3. Squad list with season stats
CREATE OR REPLACE VIEW pl.v_squad_list AS
WITH stats AS (
  SELECT element,
    COUNTIF(minutes > 0) AS games_played,
    SUM(starts) AS starts,
    SUM(minutes) AS minutes,
    SUM(goals_scored) AS goals,
    SUM(assists) AS assists,
    SUM(clean_sheets) AS clean_sheets
  FROM pl.raw_player_matches
  GROUP BY element
)
SELECT
  p.id AS player_id, t.name AS team, p.squad_number, p.web_name AS player,
  CASE p.element_type WHEN 1 THEN 'Goalkeeper' WHEN 2 THEN 'Defender'
                      WHEN 3 THEN 'Midfielder' WHEN 4 THEN 'Attacker' END AS position,
  DATE_DIFF(CURRENT_DATE('Asia/Jakarta'), p.birth_date, YEAR)
    - IF(FORMAT_DATE('%m%d', CURRENT_DATE('Asia/Jakarta'))
         < FORMAT_DATE('%m%d', p.birth_date), 1, 0) AS age,
  CASE p.status WHEN 'a' THEN 'Available' WHEN 'd' THEN 'Doubtful' WHEN 'i' THEN 'Injured'
                WHEN 's' THEN 'Suspended' ELSE 'Unavailable' END AS availability,
  p.news,
  s.games_played, s.starts, s.minutes, s.goals, s.assists, s.clean_sheets
FROM pl.raw_players p
JOIN pl.raw_teams t ON t.id = p.team
LEFT JOIN stats s ON s.element = p.id
WHERE p.status != 'u'            -- hides players who have left
  AND p.element_type BETWEEN 1 AND 4;

-- 4. Radar chart data: one row per player per axis (minimum 450 minutes)
CREATE OR REPLACE VIEW pl.v_player_radar AS
WITH per90 AS (
  SELECT element,
    SUM(goals_scored) * 90 / SUM(minutes) AS goals,
    SUM(expected_goals) * 90 / SUM(minutes) AS xg,
    (SUM(goals_scored) - SUM(expected_goals)) * 90 / SUM(minutes) AS goals_minus_xg,
    SUM(expected_assists) * 90 / SUM(minutes) AS xa,
    SUM(creativity) * 90 / SUM(minutes) AS creativity,
    SUM(threat) * 90 / SUM(minutes) AS threat,
    SUM(saves) * 90 / SUM(minutes) AS saves,
    SUM(clean_sheets) * 90 / SUM(minutes) AS clean_sheets,
    SUM(goals_conceded) * 90 / SUM(minutes) AS goals_conceded,
    SUM(expected_goals_conceded) * 90 / SUM(minutes) AS xgc,
    (SUM(expected_goals_conceded) - SUM(goals_conceded)) * 90 / SUM(minutes) AS goals_prevented,
    SUM(tackles) * 90 / SUM(minutes) AS tackles,
    SUM(recoveries) * 90 / SUM(minutes) AS recoveries,
    SUM(clearances_blocks_interceptions) * 90 / SUM(minutes) AS cbi
  FROM pl.raw_player_matches
  GROUP BY element
  HAVING SUM(minutes) >= 450
),
long AS (
  SELECT * FROM per90
  UNPIVOT (value FOR metric IN (goals, xg, goals_minus_xg, xa, creativity, threat, saves,
    clean_sheets, goals_conceded, xgc, goals_prevented, tackles, recoveries, cbi))
),
axes AS (
  SELECT element_type, metric, axis_order
  FROM UNNEST([
    STRUCT(1 AS element_type, ['saves','clean_sheets','goals_conceded','xgc','goals_prevented','recoveries'] AS metrics),
    STRUCT(2, ['cbi','tackles','recoveries','xgc','xg','xa']),
    STRUCT(3, ['xg','xa','creativity','threat','tackles','recoveries']),
    STRUCT(4, ['goals','xg','goals_minus_xg','xa','threat','creativity'])
  ]), UNNEST(metrics) AS metric WITH OFFSET AS axis_order
)
SELECT
  p.id AS player_id, p.web_name AS player, t.name AS team, p.element_type,
  a.axis_order, l.metric, ROUND(l.value, 2) AS per90_value,
  ROUND(100 * PERCENT_RANK() OVER (
    PARTITION BY p.element_type, l.metric
    -- for conceded metrics, lower is better
    ORDER BY IF(l.metric IN ('goals_conceded', 'xgc'), -l.value, l.value))) AS percentile
FROM long l
JOIN pl.raw_players p ON p.id = l.element
JOIN axes a ON a.element_type = p.element_type AND a.metric = l.metric
JOIN pl.raw_teams t ON t.id = p.team;
