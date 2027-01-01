const PROJECT_ID = 'your-gcp-project-id';
const DATASET_ID = 'pl';                  // create this dataset in BigQuery first
const API = 'https://fantasy.premierleague.com/api/';

// Only the columns listed here are loaded; other API fields are ignored.
const SCHEMAS = {
  raw_teams: 'id:INTEGER,code:INTEGER,name:STRING,short_name:STRING',
  raw_players: 'id:INTEGER,code:INTEGER,first_name:STRING,second_name:STRING,web_name:STRING,team:INTEGER,' +
    'element_type:INTEGER,squad_number:STRING,birth_date:DATE,status:STRING,' +
    'chance_of_playing_next_round:INTEGER,news:STRING',
  raw_fixtures: 'id:INTEGER,event:INTEGER,kickoff_time:TIMESTAMP,team_h:INTEGER,team_a:INTEGER,' +
    'team_h_score:INTEGER,team_a_score:INTEGER,finished:BOOLEAN',
  raw_player_matches: 'element:INTEGER,fixture:INTEGER,round:INTEGER,opponent_team:INTEGER,' +
    'was_home:BOOLEAN,kickoff_time:TIMESTAMP,minutes:INTEGER,starts:INTEGER,goals_scored:INTEGER,' +
    'assists:INTEGER,clean_sheets:INTEGER,goals_conceded:INTEGER,saves:INTEGER,' +
    'penalties_saved:INTEGER,expected_goals:FLOAT,expected_assists:FLOAT,' +
    'expected_goals_conceded:FLOAT,creativity:FLOAT,threat:FLOAT,influence:FLOAT,tackles:INTEGER,' +
    'recoveries:INTEGER,clearances_blocks_interceptions:INTEGER,total_points:INTEGER'
};

// Run this function, then add a daily time-driven trigger for it.
function refreshAll() {
  const boot = fetchJson_('bootstrap-static/');
  const fixtures = fetchJson_('fixtures/');
  const history = fetchHistories_(boot.elements.map(p => p.id));

  load_('raw_teams', boot.teams);
  load_('raw_players', boot.elements);
  load_('raw_fixtures', fixtures);
  load_('raw_player_matches', history);
}

function fetchJson_(path) {
  return JSON.parse(UrlFetchApp.fetch(API + path).getContentText());
}

// One request per player, sent in small batches to avoid hammering the API.
function fetchHistories_(ids) {
  const rows = [];
  for (let i = 0; i < ids.length; i += 40) {
    const requests = ids.slice(i, i + 40).map(id => ({ url: API + 'element-summary/' + id + '/' }));
    UrlFetchApp.fetchAll(requests).forEach(res => {
      JSON.parse(res.getContentText()).history.forEach(row => rows.push(row));
    });
    Utilities.sleep(1000);
  }
  return rows;
}

// Full refresh: replaces the table with a batch load job.
function load_(table, rows) {
  const fields = SCHEMAS[table].split(',').map(f => {
    const [name, type] = f.split(':');
    return { name: name, type: type };
  });
  const ndjson = rows.map(r => JSON.stringify(r)).join('\n');
  const blob = Utilities.newBlob(ndjson, 'application/octet-stream');
  const job = {
    configuration: {
      load: {
        destinationTable: { projectId: PROJECT_ID, datasetId: DATASET_ID, tableId: table },
        schema: { fields: fields },
        sourceFormat: 'NEWLINE_DELIMITED_JSON',
        writeDisposition: 'WRITE_TRUNCATE',
        ignoreUnknownValues: true
      }
    }
  };

  const ref = BigQuery.Jobs.insert(job, PROJECT_ID, blob).jobReference;
  let status;
  do {
    Utilities.sleep(2000);
    status = BigQuery.Jobs.get(PROJECT_ID, ref.jobId, { location: ref.location }).status;
  } while (status.state !== 'DONE');

  if (status.errorResult) throw new Error(table + ': ' + status.errorResult.message);
  console.log(table + ': ' + rows.length + ' rows loaded');
}
