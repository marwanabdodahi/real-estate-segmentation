# writes data.js: the houses, the 7 models and their scores, so the website can use them
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import BisectingKMeans, KMeans, MiniBatchKMeans

# ---------- the houses ----------
houses = pd.read_csv("../data/clean.csv").merge(pd.read_csv("../data/segments.csv"), on="id")
segment_names = houses.drop_duplicates("cluster").set_index("cluster")["segment"].sort_index().tolist()

# the same new columns as notebook 03
houses["house_age"] = (houses["sale_year"] - houses["yr_built"]).clip(lower=0)
houses["has_basement"] = (houses["sqft_basement"] > 0).astype(int)
houses["was_renovated"] = (houses["yr_renovated"] > 0).astype(int)

X = pd.read_csv("../data/features_scaled.csv").drop(columns="id")
sample = X.sample(5000, random_state=42)

# ---------- the models, same settings as the notebooks ----------
settings = {"n_clusters": 6, "n_init": 10, "random_state": 42}
final = joblib.load("../models/kmeans.pkl")                                                # notebook 04
random_start = KMeans(init="random", **settings).fit(sample)                               # notebook 05d
bisecting = BisectingKMeans(init="random", bisecting_strategy="biggest_inertia", **settings).fit(sample)
minibatch = MiniBatchKMeans(batch_size=1024, **settings).fit(X)                            # notebook 07


# Ward, DBSCAN and HDBSCAN only have groups for the 5,000 houses of the sample
def read_labels(file):
    labels = pd.read_csv(file)
    return pd.Series(labels["cluster"].values, index=labels["row"]).reindex(X.index)


ward_groups = read_labels("../data/agg_labels.csv")                                        # notebook 05b
dbscan_groups = read_labels("../data/dbscan_labels.csv").replace(-1, 4)                    # notebook 05c, 4 = noise
hdbscan_groups = read_labels("../data/hdbscan_labels.csv").replace(-1, 4)                  # notebook 07, 4 = noise


# the splits of Bisecting K-Means: every node has a center and two smaller nodes
def get_splits(node):
    center = (node.center + bisecting._X_mean).tolist()
    if node.left is None:
        return {"center": center, "group": int(node.label)}
    return {"center": center, "left": get_splits(node.left), "right": get_splits(node.right)}


# facts about every group of a model
def describe(groups):
    result = []
    for number in range(int(groups.max()) + 1):
        members = houses[groups == number]
        main = int(members["cluster"].mode()[0])        # the K-Means++ segment most of its houses are in
        share = (members["cluster"] == main).mean()

        points = X[groups == number]                    # the most typical house is the nearest one to the middle
        typical_house = ((points - points.mean()) ** 2).sum(axis=1).idxmin()
        result.append({
            "name": f"Group {number + 1}",
            "like": f"mostly {segment_names[main]}" if share > 0.6 else "a mix of segments",
            "color": main if share > 0.6 else None, "houses": len(members), "price": members["price"].median(),
            "size": members["sqft_living"].median(), "age": members["house_age"].median(),
            "example": int(typical_house),
        })

    # a group like a segment has the segment's color, the mixed groups take the colors that are left
    free_colors = [c for c in range(6) if c not in [group["color"] for group in result]]
    for group in result:
        if group["color"] is None:
            group["color"] = free_colors.pop(0)
    return result


def make_model(name, groups, centers=None, splits=None):
    groups = pd.Series(groups, index=X.index)
    return {"name": name, "info": describe(groups), "centers": centers, "splits": splits,
            "groups": [None if np.isnan(g) else int(g) for g in groups]}


models = [
    make_model("K-Means++", final.predict(X), final.cluster_centers_.tolist()),
    make_model("K-Means (random init)", random_start.predict(X), random_start.cluster_centers_.tolist()),
    make_model("Hierarchical (Ward)", ward_groups),
    make_model("DBSCAN", dbscan_groups),
    make_model("Bisecting K-Means", bisecting.predict(X), splits=get_splits(bisecting._bisecting_tree)),
    make_model("MiniBatch K-Means (bonus)", minibatch.predict(X), minibatch.cluster_centers_.tolist()),
    make_model("HDBSCAN (bonus)", hdbscan_groups),
]

# only the final model has real names, and the last group of DBSCAN and HDBSCAN is the noise
for group, name in zip(models[0]["info"], segment_names):
    group["name"], group["like"] = name, ""
for model in [models[3], models[6]]:
    model["info"][4].update({"name": "Noise", "like": "not in any group", "color": 6})

# ---------- the scores ----------
comparison = pd.read_csv("../reports/comparison.csv").to_dict("records")                   # notebook 05d
minibatch_scores = pd.read_csv("../reports/newer_models.csv", index_col=0).loc["MiniBatch K-Means"]   # notebook 07
hdbscan_scores = pd.read_csv("../reports/newer_dbscan.csv", index_col=0).loc["HDBSCAN"]               # notebook 07
for name, coverage, scores in [
    ("MiniBatch K-Means (bonus)", 100, minibatch_scores),
    ("HDBSCAN (bonus)", hdbscan_scores["coverage % (higher better)"], hdbscan_scores),
]:
    comparison.append({
        "Method": name,
        "Coverage (%)": coverage,
        "Silhouette": scores["silhouette (higher better)"],
        "Davies-Bouldin": scores["Davies-Bouldin (lower better)"],
        "Calinski-Harabasz": scores["Calinski-Harabasz (higher better)"],
    })

# ---------- save ----------
scaler = joblib.load("../models/scaler.pkl")
data = {
    "features": list(X.columns),
    "mean": scaler.mean_.tolist(),
    "std": scaler.scale_.tolist(),
    "comparison": comparison,
    "models": models,
    "houses": houses[X.columns].astype(object).values.tolist(),
}
with open("data.js", "w") as file:
    for name, value in data.items():
        file.write(f"const {name} = " + json.dumps(value, separators=(",", ":")) + ";\n")
print("Saved data.js with", len(houses), "houses and", len(models), "models")
