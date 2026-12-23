# Features used for clustering

`data/features_scaled.csv`: `id` + 14 features, 21,362 rows, same order as `clean.csv`.

| # | Feature | Group | Transform |
|---|---|---|---|
| 1 | `price` | price | log1p, StandardScaler |
| 2 | `sqft_living` | size | log1p, StandardScaler |
| 3 | `sqft_lot` | size | log1p, StandardScaler |
| 4 | `bedrooms` | size | StandardScaler |
| 5 | `bathrooms` | size | StandardScaler |
| 6 | `lat` | location | StandardScaler |
| 7 | `long` | location | StandardScaler |
| 8 | `grade` | amenities | StandardScaler |
| 9 | `condition` | amenities | StandardScaler |
| 10 | `view` | amenities | StandardScaler |
| 11 | `house_age` | amenities | sale year - `yr_built` (min 0), StandardScaler |
| 12 | `waterfront` | amenities | kept 0/1 |
| 13 | `has_basement` | amenities | `sqft_basement > 0`, kept 0/1 |
| 14 | `was_renovated` | amenities | `yr_renovated > 0`, kept 0/1 |

These are scaled. For real numbers, join on `id` with `data/clean.csv`.
