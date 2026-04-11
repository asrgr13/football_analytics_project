# Mini Project: Football Scouting Analytics

## Introduction

This project is a machine learning modeling that provides football player scouting analysis including individual player statistical analysis followed by assessments of player archetype.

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

ML Project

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
