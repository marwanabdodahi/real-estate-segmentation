# The 6 segments

محمود مصطفي عبدالحليم - 931260136

21,362 houses, K-Means with k = 6. From `notebooks/06_profiles.ipynb`.

| Segment | Houses | Median price | Price/sqft | Living area | Age | Main thing |
|---|---|---|---|---|---|---|
| View & Waterfront | 1,417 | $859k | $310 | 2,900 | 46 | every house has a view, 141 of 152 waterfront homes |
| Large Modern Suburban | 4,173 | $710k | $246 | 2,990 | 18 | biggest, new, grade 9.0, east |
| Older Well-Kept City | 4,066 | $556k | $284 | 2,015 | 62 | old but best condition, north-west |
| New Small-Lot | 2,658 | $445k | $279 | 1,590 | 10 | newest, small lot |
| Small Older Starter | 4,353 | $325k | $284 | 1,150 | 67 | smallest, 1 bathroom, grade 6.5 |
| Affordable Southern Family | 4,695 | $305k | $161 | 1,890 | 30 | cheapest per sqft, south |

## What we found
- Small Older Starter and Affordable Southern Family cost about the same ($300k). One is small and near the city, the other is almost twice as big in the south. So location and size matter, not just price.
- The segments match real areas on the map, and the model never saw neighborhoods.
- Silhouette is 0.17, so borders are soft. But reruns give the same groups (ARI ~0.99).

## Use
- Price a new listing by comparing it with its segment.
- Target ads: first-time buyers, families, high income.
- See which areas belong to which market.

## Limitations
- One county, 2014-2015 prices.
- Some houses sit between two segments.
- No true labels, and the names are ours.
