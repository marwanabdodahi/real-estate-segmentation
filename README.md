# Real Estate Segmentation

Machine Learning project, Helwan National University, Fall 2026/27.

We group 21,362 house sales from King County, WA (2014-2015) into 6 segments by price, size, location and amenities. Final model: K-Means, k = 6.

## Team


| # | Name | ID | Part |
|---|---|---|---|
| 1 | Marwan Abdo Dahi Abdelghany (Team Leader) | 931250674 | Missing values, duplicates, outliers and HDBSCAN (bonus) |
| 2 | Malak Tamer Abdelraouf Abdullah | 931240368 | Dataset, EDA and DBSCAN |
| 3 | Mostafa Mahmoud Mohamed Mohamed | 931560115 | Agglomerative (Ward) and GridSearchCV |
| 4 | Mahmoud Mohamed Saeed Mohamed | 931260137 | Encoding, scaling, K-Means++ (final model) and choosing k |
| 5 | Abdullah Mohamed Abdelrazek Hamed | 931260135 | Bisecting K-Means, metrics and best model choice |
| 6 | Mahmoud Mostafa Abdel Halim Mohamed | 931260136 | K-Means (random start), imbalance and MiniBatch K-Means (bonus) |

The cover sheet tasks, files and slides of each student are in `TEAM_DISTRIBUTION.md`.

## Data

[House Sales in King County, USA](https://www.kaggle.com/datasets/harlfoxem/housesalesprediction) (Kaggle), in `data/raw/`. Columns explained in `data/DATA_DICTIONARY.md`.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Notebooks

Run them in order, each one uses what the one before saved.

| Notebook | What it does |
|---|---|
| `01_eda` | explore the data |
| `02_cleaning` | duplicates, typos, outliers |
| `03_features` | features, encoding, log, scaling |
| `04_kmeans` | choose k, train K-Means (k-means++ start) |
| `05a_kmeans_tuning` | tune K-Means with GridSearchCV |
| `05b_agglomerative` | main model 2: Agglomerative clustering |
| `05c_dbscan` | main model 3: DBSCAN |
| `05d_compare` | compare all five course runs on the same 5,000 houses, keep K-Means++ for the website |
| `06_profiles` | describe and name the segments |
| `07_newer_models` | bonus: MiniBatch K-Means and HDBSCAN (newer versions of K-Means and DBSCAN) |

## Website (GUI)

Double-click `website/index.html`. It opens in the browser, nothing to install.

Pick a model (K-Means++ is our final one), then move the sliders or click the map, and the group of the house lights up. Click a group to load a typical house from it. Ward, DBSCAN and HDBSCAN can't predict a new house, so the page uses the group of the most similar house. The page also shows where the segment is and the 10 most similar houses that sold (similar in everything except the price). At the bottom there is a table with the scores of the 5 models and the 2 bonus models. It predicts the segment, not the price.

| File in `website/` | What it does |
|---|---|
| `index.html` | the page |
| `style.css` | colors and layout |
| `script.js` | prepares the house like notebook 03, then finds its group with the picked model |
| `data.js` | the 7 models, their scores and the houses |
| `make_data.py` | writes `data.js` from `models/`, `data/` and `reports/` (run it inside `website/`) |

The website gives the same segment as notebook 04 for all 21,362 houses.

## Submission and verification

Open the course grading sheet, the presentation and the comparison report from this folder. The website works before any notebook is executed. Run the notebooks from the notebooks directory for a full reproduction. Use Python 3.12 for the verified Windows setup.
