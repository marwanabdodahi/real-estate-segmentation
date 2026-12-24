# Five-method clustering comparison

Notebook 05d_compare.ipynb fits or uses models fitted on the same 5,000 scaled houses (seed 42). For K-Means, K-Means++ and Bisecting K-Means the comparison fixes k at six and uses ten starts. Ward also uses six clusters. DBSCAN uses eps = 1.5 and min_samples = 14 and finds four assigned clusters.

| Method | Silhouette ↑ | Davies–Bouldin ↓ | Calinski–Harabasz ↑ | Coverage |
|---|---:|---:|---:|---:|
| K-Means (random init) | 0.171 | 1.555 | 864.212 | 100.00% |
| Hierarchical (Ward) | 0.112 | 1.966 | 669.130 | 100.00% |
| DBSCAN | 0.035 | 2.363 | 206.810 | 74.54% |
| Bisecting K-Means | 0.127 | 1.918 | 737.560 | 100.00% |
| K-Means++ | 0.171 | 1.555 | 864.207 | 100.00% |

## Model selection

Random-start and K-Means++ are effectively tied. K-Means++ remains the delivered model. Notebook 04 fits it on all 21,362 cleaned houses, where six groups offer useful detail and average seed agreement is about 0.996 ARI. The app can assign a new input with the saved scaler and model. The full-data model's silhouette measured on the sample is 0.169. The table above gives the separate sample-fit experiment.

K-Means++ initializes the same K-Means algorithm with spread-out centers. Ward joins groups bottom-up, and Bisecting K-Means recursively splits groups top-down. DBSCAN leaves 25.46% of the sample as noise, so its primary scores use only assigned points. The notebook additionally scores every method on the same 3,727 DBSCAN-assigned rows.

## Tuning and bonus

Notebook 05a runs 3-fold GridSearchCV for K-Means using a validation-fold silhouette scorer. It tests initialization, number of starts and algorithm. Ward and DBSCAN use manual grids because these estimators lack out-of-sample predict. Notebook 07 independently evaluates **MiniBatch K-Means**, the newer-method bonus, using GridSearchCV for batch size. The full-data benchmark reports silhouette 0.152 and seed ARI 0.487 for MiniBatch versus 0.169 and 0.996 for K-Means++. Timing varies with the hardware: on our 16-core laptop MiniBatch is slower (0.336 s versus 0.133 s), on one core it is faster (0.032 s versus 0.214 s). See newer_models.csv for the benchmark.

Notebook 07 also tests **HDBSCAN**, a newer version of DBSCAN that needs no eps, on the same 5,000 houses. With min_cluster_size = 25 and min_samples = 1 it finds four groups and covers 83.30% of the houses versus 74.54% for DBSCAN. Silhouette is 0.070 versus 0.035, Calinski–Harabasz 239.873 versus 206.810, and Davies–Bouldin 2.499 versus 2.363 (slightly worse). On the 3,727 houses both methods keep, the groups are almost the same (ARI 0.999). K-Means++ stays the final model. See newer_dbscan.csv.
