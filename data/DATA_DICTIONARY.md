# Data dictionary: kc_house_data.csv

21,613 house sales in King County, WA (Seattle area), May 2014 to May 2015. One row = one sale.

| Column | Meaning | Values |
|---|---|---|
| `id` | house id, repeats if sold twice | number |
| `date` | sale date | text like `20141013T000000` |
| `price` | sale price | USD |
| `bedrooms` | bedrooms | count |
| `bathrooms` | bathrooms, 0.5 = toilet and sink, 0.75 = with shower | count |
| `sqft_living` | living space | sqft |
| `sqft_lot` | land | sqft |
| `floors` | floors | 1, 1.5, 2 ... |
| `waterfront` | faces the water | 0/1 |
| `view` | view quality | 0 to 4 |
| `condition` | overall condition | 1 (poor) to 5 (very good) |
| `grade` | build quality from the county | 1 to 13, 7 = average |
| `sqft_above` | living space above ground | sqft, = `sqft_living - sqft_basement` |
| `sqft_basement` | basement space | sqft, 0 = none |
| `yr_built` | year built | year |
| `yr_renovated` | last renovation | year, 0 = never |
| `zipcode` | postal code | 70 codes, a category |
| `lat`, `long` | location | degrees |
| `sqft_living15`, `sqft_lot15` | average of the 15 nearest houses | sqft |

1 sqft is about 0.093 m2, so 2,000 sqft is about 186 m2.
