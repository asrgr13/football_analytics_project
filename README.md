# Mini Project: Football Analytics Chatbot

## Introduction

Concept of chatbot that provides football analysis including player analysis, matches statistics, information of football leagues

## 𝗘𝘅𝗽𝗹𝗮𝗻𝗮𝘁𝗶𝗼𝗻 𝗼𝗳 𝗞𝗲𝘆 𝗗𝗶𝗿𝗲𝗰𝘁𝗼𝗿𝗶𝗲𝘀:

1️⃣ data/: Stores datasets at different stages (raw, processed, external).

2️⃣ notebooks/: Jupyter notebooks for step-by-step experimentation (e.g., data exploration, feature engineering).

3️⃣ src/: Python scripts for modular operations:
    • data/: Data loading, cleaning, and splitting.
    • features/: Feature engineering and selection.
    • models/: Model training, prediction, and evaluation.
    • visualizations/: Generate charts and visual insights.

4️⃣ tests/: Unit tests to ensure scripts and pipelines are functioning correctly.

5️⃣ reports/: Final reports, figures, and visualizations.

## Structure

Below is the repository structure for this project:

1. App Project

```
📁 data-science-project/
│
├── 📁 data/
│   ├── 📁 raw/              # Unprocessed datasets
│   ├── 📁 processed/        # Cleaned datasets
│   ├── 📁 external/         # Third-party datasets
│
├── 📁 notebooks/
│   ├── 📄 01-data-exploration.ipynb
│   ├── 📄 02-feature-engineering.ipynb
│   ├── 📄 03-model-training.ipynb
│   ├── 📄 04-evaluation.ipynb
│
├── 📁 services/
│   ├── 📁 data/
│   │   ├── 📄 load_data.py
│   │   ├── 📄 process_data.py
│   │   └── 📄 split_data.py
│   │
│   ├── 📁 features/
│   │   └── 📄 feature_selection.py
│   │
│   ├── 📁 models/
│   │   ├── 📄 train_model.py
│   │   ├── 📄 predict_model.py
│   │   └── 📄 evaluate_model.py
│   │
│   ├── 📁 visualizations/
│   │   └── 📄 plot_results.py
│   │
│   ├── 📁 app/                 # 📌 Streamlit UI Code
│   │   ├── 📄 streamlit_app.py
│   │   ├── 📄 sidebar.py
│   │   ├── 📄 pages/            # Multipage support
│   │   │   ├── 📄 home.py
│   │   │   ├── 📄 player_stats.py
│   │   │   ├── 📄 team_analysis.py
│   │   │   ├── 📄 match_predictions.py
│   │   │   ├── 📄 league_insights.py
│   │   │   ├── 📄 visualizations.py
│   │   │   ├── 📄 about.py
│   │   │   ├── 📄 settings.py
│
├── 📁 tests/
│   ├── 📄 test_data_processing.py
│   ├── 📄 test_models.py
│   ├── 📄 test_visualizations.py
│
├── 📁 reports/
│   ├── 📁 figures/          # Plots and charts
│   └── 📄 report.md
│
├── 📁 docs/
│   └── 📄 README.md
│
├── 📄 requirements.txt      # Python dependencies
├── 📄 .gitignore
├── 📄 LICENSE
└── 📄 run_app.py            # Entry point to run Streamlit
```

2. Machine Learning Project

```
football_scouting_project/
├── 📁 data/
│   ├── 📁 raw/               # Raw exports from FBref or other sources
│   └── 📁 processed/         # Cleaned & merged datasets
├── 📁 notebooks/
│   ├── 📄 01-data-collection.ipynb
│   ├── 📄 02-feature-engineering.ipynb
│   ├── 📄 03-modeling-similarity.ipynb
│   └── 📄 04-visualization.ipynb
├── 📁 src/
│   ├── 📄 data_utils.py      # Scripts for loading & preprocessing
│   └── 📄 modeling.py        # Similarity, clustering, or ML logic
├── 📄 requirements.txt
└── 📄 README.md

```