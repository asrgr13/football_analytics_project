# Premier League 2026/27 Dashboard

A learning project to develop my skills in vibe coding and building systems. I wrote the requirements and design notes, set up the tools and tested the builds; AI helped write the code.

> Personal, unofficial project. Not affiliated with or endorsed by the Premier League or any club.

## Features

- **League table** with European and relegation zones
- **Club summary**: win rate, star ratings, formation, lineup on a pitch, last 5 games, goal trend, top scorers and assisters, best player and squad depth
- **Results** by gameweek
- **Squads** with availability, age and season stats
- **Player radar**: percentile comparison within each position
- Dark and light mode

## Architecture

```mermaid
flowchart LR
    A[Fantasy Premier League API] --> B[Apps Script<br>fpl_ingest.gs]
    B --> C[(BigQuery<br>raw tables)]
    C --> D[SQL views]
    D --> E[Apps Script<br>dashboard.gs]
    C --> E
    S[Google Sheets<br>manual notes] --> E
    E --> F[Web app<br>HTML + Chart.js]
```

## Files

| File | Purpose |
|---|---|
| `fpl_ingest.gs` | Loads API data into BigQuery (full refresh) |
| `pl_views.sql` | Views for results, league table, squads and radar percentiles |
| `dashboard.gs` | Web app backend: queries and caching |
| `Index.html` | Web app front end |
| `player_notes.csv` | Optional detailed positions (manual estimates) |

## Setup

1. Create a Google Cloud project and a BigQuery dataset named `pl`.
2. Create a Google Sheet and open **Extensions → Apps Script**.
3. Add `fpl_ingest.gs`, `dashboard.gs` and an HTML file named `Index`.
4. Set `PROJECT_ID` in `fpl_ingest.gs`.
5. Add the **BigQuery API** under **Services**.
6. Run `refreshAll`.
7. Run `pl_views.sql` in the BigQuery console.
8. Deploy as a **Web app** (execute as yourself, access limited to yourself).

Optional: add a daily time-driven trigger for `refreshAll`.

## Manual overrides

| Sheet tab | Columns |
|---|---|
| `player_notes` | `player`, `team`, `positions`, `playstyle` |
| `club_notes` | `team`, `formation` (plain text), `playstyle` |

Import `player_notes.csv` as the `player_notes` tab, or run `setupPlayerNotes` to create a blank one.

## How the numbers work

- **Radar percentiles** compare players in the same position, using per-90 metrics and a 450-minute minimum.
- **Star ratings** rank each club against the others: attack (goals, xG), midfield (creativity, tackles, recoveries) and defence (goals conceded, xG against).
- **Lineup** shows the available players with the most starts.
- **Best player** is the squad member with the most Fantasy Premier League points.

## Limitations

- The FPL API is unofficial and can change without notice.
- It has no detailed positions, formations, passing or dribbling data.
- The league table ignores points deductions and may lag until matches are marked finished.
- BigQuery sandbox tables and views expire after 60 days.
- Badges, photos and the logo are loaded from external sites and belong to their owners.
