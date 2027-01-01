// Uses PROJECT_ID from fpl_ingest.gs
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Premier League 2026/27')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Runs a query and caches the rows for 30 minutes.
function query_(sql, params) {
  params = params || {};
  const key = Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.MD5, sql + JSON.stringify(params)));
  const cache = CacheService.getScriptCache();
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);

  const request = {
    query: sql,
    useLegacySql: false,
    parameterMode: 'NAMED',
    queryParameters: Object.keys(params).map(name => ({
      name: name,
      parameterType: { type: typeof params[name] === 'number' ? 'INT64' : 'STRING' },
      parameterValue: { value: String(params[name]) }
    }))
  };
  let res = BigQuery.Jobs.query(request, PROJECT_ID);
  const ref = res.jobReference;
  while (!res.jobComplete) {
    Utilities.sleep(500);
    res = BigQuery.Jobs.getQueryResults(PROJECT_ID, ref.jobId, { location: ref.location });
  }
  const names = res.schema.fields.map(f => f.name);
  const rows = (res.rows || []).map(r =>
    Object.fromEntries(r.f.map((cell, i) => [names[i], cell.v])));

  const json = JSON.stringify(rows);
  if (json.length < 90000) cache.put(key, json, 1800); // cache limit is 100 KB
  return rows;
}

function getLeague() {
  return query_('SELECT * FROM pl.v_league_table ORDER BY CAST(position AS INT64), team');
}

function getResults() {
  return query_("SELECT gameweek, FORMAT_TIMESTAMP('%d %b %H:%M', kickoff_time, 'Asia/Jakarta') AS kickoff, " +
    'home_team, home_score, away_score, away_team, finished FROM pl.v_match_results ' +
    'WHERE gameweek IS NOT NULL ORDER BY gameweek, kickoff_time');
}

function getTeams() {
  return query_('SELECT name, code FROM pl.raw_teams');
}

function getSquad(team) {
  return query_('SELECT s.*, p.code FROM pl.v_squad_list s JOIN pl.raw_players p ON p.id = s.player_id ' +
    'WHERE s.team = @team ORDER BY SAFE_CAST(s.squad_number AS INT64) NULLS LAST, s.player', { team: team });
}

function getPlayers() {
  return query_('SELECT DISTINCT r.player_id, r.player, r.team, r.element_type FROM pl.v_player_radar r ' +
    'JOIN pl.v_squad_list s ON s.player_id = r.player_id ORDER BY r.player');
}

// Optional Sheet tab "player_notes": player | team | positions | playstyle
function getProfile(playerId) {
  const p = getProfileRow_(Number(playerId));
  const book = SpreadsheetApp.getActive();
  const sheet = book && book.getSheetByName('player_notes');
  const note = sheet && sheet.getDataRange().getValues().find(r => r[0] === p.player && r[1] === p.team);
  if (note) { p.positions = note[2]; p.playstyle = note[3]; }
  return p;
}

function getProfileRow_(id) {
  return query_('SELECT s.*, p.code FROM pl.v_squad_list s JOIN pl.raw_players p ON p.id = s.player_id ' +
    'WHERE s.player_id = @id', { id: id })[0];
}

function getRadar(playerId) {
  return query_('SELECT metric, per90_value, percentile FROM pl.v_player_radar ' +
    'WHERE player_id = @id ORDER BY axis_order', { id: Number(playerId) });
}

// Optional Sheet tabs: club_notes (team | formation | playstyle), player_notes
function notes_(tab) {
  const book = SpreadsheetApp.getActive();
  const sheet = book && book.getSheetByName(tab);
  return sheet ? sheet.getDataRange().getDisplayValues() : [];
}

function getClub(team) {
  // Stars rank each club against the other 19, per match.
  const sql = `
    WITH m AS (
      SELECT IF(x.was_home, f.team_h, f.team_a) AS team_id, x.fixture,
        SUM(x.expected_goals) AS xg,
        SUM(IF(p.element_type = 3, x.creativity, 0)) AS creativity,
        SUM(IF(p.element_type = 3, x.tackles + x.recoveries, 0)) AS ball_wins
      FROM pl.raw_player_matches x
      JOIN pl.raw_fixtures f ON f.id = x.fixture
      JOIN pl.raw_players p ON p.id = x.element
      WHERE x.minutes > 0
      GROUP BY team_id, x.fixture
    ),
    s AS (
      SELECT a.team_id, AVG(a.xg) AS xg, AVG(b.xg) AS xga,
        AVG(a.creativity) AS creativity, AVG(a.ball_wins) AS ball_wins
      FROM m a JOIN m b ON a.fixture = b.fixture AND a.team_id != b.team_id
      GROUP BY a.team_id
    ),
    r AS (
      SELECT l.team, l.played, l.won, l.drawn, l.lost,
        PERCENT_RANK() OVER (ORDER BY l.goals_for / l.played) AS gf,
        PERCENT_RANK() OVER (ORDER BY s.xg) AS xg,
        PERCENT_RANK() OVER (ORDER BY l.goals_against / l.played DESC) AS ga,
        PERCENT_RANK() OVER (ORDER BY s.xga DESC) AS xga,
        PERCENT_RANK() OVER (ORDER BY s.creativity) AS cre,
        PERCENT_RANK() OVER (ORDER BY s.ball_wins) AS win
      FROM pl.v_league_table l
      JOIN pl.raw_teams t ON t.name = l.team
      JOIN s ON s.team_id = t.id
    )
    SELECT team, played, won, drawn, lost,
      CAST(1 + ROUND(2 * (gf + xg)) AS INT64) AS attack,
      CAST(1 + ROUND(2 * (cre + win)) AS INT64) AS midfield,
      CAST(1 + ROUND(2 * (ga + xga)) AS INT64) AS defence
    FROM r WHERE team = @team`;
  const note = notes_('club_notes').find(r => r[0] === team) || [];
  const positions = {};
  notes_('player_notes').filter(r => r[1] === team && r[2])
    .forEach(r => positions[r[0]] = r[2].split(',')[0].trim());
  return {
    stats: query_(sql, { team: team })[0],
    squad: getSquad(team),
    // Best player = most Fantasy Premier League points this season.
    best: query_('SELECT s.player_id, SUM(m.total_points) AS points FROM pl.v_squad_list s ' +
      'JOIN pl.raw_player_matches m ON m.element = s.player_id WHERE s.team = @team ' +
      'GROUP BY s.player_id ORDER BY points DESC LIMIT 1', { team: team })[0],
    formation: note[1] || '',
    playstyle: note[2] || '',
    positions: positions
  };
}

// Run once: creates the player_notes tab with every current player listed.
function setupPlayerNotes() {
  const book = SpreadsheetApp.getActive();
  if (book.getSheetByName('player_notes')) return; // never overwrite your entries
  const rows = query_('SELECT player, team FROM pl.v_squad_list ORDER BY team, player')
    .map(p => [p.player, p.team, '', '']);
  rows.unshift(['player', 'team', 'positions', 'playstyle']);
  book.insertSheet('player_notes').getRange(1, 1, rows.length, 4).setValues(rows);
}
