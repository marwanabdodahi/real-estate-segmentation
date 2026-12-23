# EDA notes

ملك تامر عبدالراؤوف - 931240368

From `notebooks/01_eda.ipynb`. Charts in `reports/figures/01_*.png`.

- 21,613 rows, 21 columns, sales from May 2014 to May 2015.
- No missing values and no full duplicate rows.

## For cleaning (02)
- 177 rows repeat an `id` (176 houses sold more than once). Keep one row per house.
- 33 bedrooms in 1,620 sqft (id 2402100895). Typo.
- 11 bedrooms in 3,000 sqft (id 1773100755). Odd but possible.
- 13 houses with 0 bedrooms and 10 with 0 bathrooms. Suspicious.
- Price goes from $75k to $7.7M (median $450k). Expensive houses are real, not errors.
- `sqft_lot` goes up to 1.65M sqft (median about 7,600).
- `yr_renovated = 0` means never renovated, not a year.

## For features (03)
- Skew: `sqft_lot` 13.1, `price` 4.0, `sqft_living` 1.5. After log1p: 0.96, 0.43, -0.03.
- `sqft_above + sqft_basement = sqft_living` in every row, so `sqft_above` is a copy.
- `sqft_living15` describes the neighbors (r = 0.76 with `sqft_living`).
- `zipcode` has 70 values. It's a category stored as a number.
- Median price north of lat 47.5 is about $540k, south about $300k. Location matters.
- Only 163 waterfront houses and about 90% have `view = 0`.
- `grade` and `sqft_living` are at 0.76 but mean different things (quality vs size). Keep both.

Correlation with price: `sqft_living` 0.70, `grade` 0.67, `bathrooms` 0.53, `view` 0.40, `lat` 0.31, `bedrooms` 0.31, `waterfront` 0.27.
