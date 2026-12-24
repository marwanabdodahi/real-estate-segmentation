// features, mean, std, comparison, models and houses come from data.js
// every house is a list of the 14 features in the order of notebook 03

// the colors of the 6 segments, the last one is for the noise of DBSCAN and HDBSCAN
const colors = ["#0a6ebd", "#7a46a8", "#2f8052", "#966600", "#c24a33", "#c2407f", "#4d6570"];

// the K-Means++ segments
const descriptions = [
  "Houses with a view, and almost all the waterfront homes. The highest prices.",
  "Big, new, high quality houses, mostly in the east.",
  "A good size for the lowest price per sqft, in the south.",
  "The newest houses, on very small pieces of land.",
  "Old houses in the best condition, mostly in the north-west.",
  "Small, old houses with one bathroom. A cheap way into the city.",
];

const modelNotes = {
  "K-Means++": "Our final model. Your house goes to the nearest of the 6 centers.",
  "K-Means (random init)": "Like K-Means++, but it starts from random centers. Your house goes to the nearest center.",
  "Hierarchical (Ward)": "Joins the closest groups step by step. It can't predict a new house, " +
    "so your house gets the group of the most similar house.",
  "DBSCAN": "Finds crowded areas and calls the rest noise. It can't predict a new house, " +
    "so your house gets the group of the most similar house.",
  "Bisecting K-Means": "Splits the houses in two, again and again, until there are 6 groups. Your house follows the splits.",
  "MiniBatch K-Means (bonus)": "K-Means trained on small batches of houses. Your house goes to the nearest center.",
  "HDBSCAN (bonus)": "A newer DBSCAN that leaves fewer houses as noise. It can't predict a new house, " +
    "so your house gets the group of the most similar house.",
};

const cities = {
  "Seattle": [47.671, -122.3419],
  "Bellevue": [47.61, -122.17],
  "Redmond": [47.68, -122.12],
  "Kent": [47.38, -122.2],
  "Federal Way": [47.31, -122.34],
  "North Bend": [47.49, -121.78],
};

const form = document.getElementById("form");
const city = document.getElementById("city");
const picker = document.getElementById("picker");
const map = document.getElementById("map");
const pen = map.getContext("2d");
let place = cities["Seattle"];   // [lat, long] of the user's house
let model = models[0];           // the model the user picked

// ---------- the models ----------

// same steps as notebook 03: log the first 3 features, scale the first 11, keep the yes/no ones
function prepare(house) {
  const result = [];
  for (let i = 0; i < features.length; i++) {
    let value = house[i];
    if (i < 3) value = Math.log(value + 1);
    if (i < 11) value = (value - mean[i]) / std[i];
    result.push(value);
  }
  return result;
}

// Euclidean distance, start = 1 skips the price
function distance(a, b, start) {
  let sum = 0;
  for (let i = start; i < features.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

const preparedHouses = houses.map(prepare);

// the group number of a house in the picked model
function findGroup(house) {
  const point = prepare(house);

  // K-Means, K-Means++ and MiniBatch: the nearest center
  if (model.centers) {
    const distances = model.centers.map(center => distance(point, center, 0));
    return distances.indexOf(Math.min(...distances));
  }

  // Bisecting K-Means: at every split go to the nearer side
  if (model.splits) {
    let node = model.splits;
    while (node.left) {
      const goLeft = distance(point, node.left.center, 0) < distance(point, node.right.center, 0);
      node = goLeft ? node.left : node.right;
    }
    return node.group;
  }

  // Ward, DBSCAN and HDBSCAN: the group of the most similar house (null = the model didn't see this house)
  let best = Infinity, group = 0;
  preparedHouses.forEach((other, i) => {
    if (model.groups[i] === null) return;
    const d = distance(point, other, 0);
    if (d < best) { best = d; group = model.groups[i]; }
  });
  return group;
}

// the 10 most similar houses, without looking at the price
function findSimilar(house) {
  const point = prepare(house);
  const list = houses.map((row, i) => ({ row: row, distance: distance(point, preparedHouses[i], 1) }));
  list.sort((a, b) => a.distance - b.distance);
  return list.slice(0, 10).map(item => item.row);
}

// ---------- the form ----------

function readForm() {
  return features.map(name => {
    if (name === "lat") return place[0];
    if (name === "long") return place[1];
    const input = document.getElementById(name);
    return input.type === "checkbox" ? Number(input.checked) : Number(input.value);
  });
}

function fillForm(house) {
  features.forEach((name, i) => {
    if (name === "lat" || name === "long") return;
    const input = document.getElementById(name);
    if (input.type === "checkbox") input.checked = house[i] === 1;
    else input.value = house[i];
  });
  setPlace(house[5], house[6]);
}

// a place that is not one of the cities
function setPlace(lat, long) {
  place = [lat, long];
  city.value = "Picked on the map";
}

function money(value) { return "$" + Math.round(value).toLocaleString("en-US"); }
function sqft(value) { return Math.round(value).toLocaleString("en-US") + " sqft"; }

// the value next to every slider
function showValues(house) {
  const [price, living, lot, bedrooms, bathrooms, lat, long, grade, condition, view, age] = house;
  const texts = {
    price: money(price), sqft_living: sqft(living), sqft_lot: sqft(lot), bedrooms: bedrooms, bathrooms: bathrooms,
    grade: grade + " of 13", condition: condition + " of 5", view: view + " of 4", house_age: age + " years",
  };
  for (const name in texts) document.getElementById(name + "Text").textContent = texts[name];
}

// ---------- the map ----------

const west = -122.54, east = -121.6, south = 47.15, north = 47.79;

function toX(long) { return (long - west) / (east - west) * map.width; }
function toY(lat) { return (north - lat) / (north - south) * map.height; }

function drawDots(list, color) {
  pen.fillStyle = color;
  for (const house of list) pen.fillRect(toX(house[6]) - 2, toY(house[5]) - 2, 4, 4);
}

function drawMap(group) {
  pen.clearRect(0, 0, map.width, map.height);
  drawDots(houses.filter((house, i) => model.groups[i] !== null && model.groups[i] !== group), "#c3d1d6");
  drawDots(houses.filter((house, i) => model.groups[i] === group), colors[model.info[group].color]);

  pen.font = "600 28px Bahnschrift, 'Segoe UI', sans-serif";
  pen.textAlign = "center";
  pen.lineWidth = 7;
  pen.strokeStyle = "white";
  pen.fillStyle = "#17303b";
  for (const name in cities) {
    const [lat, long] = cities[name];
    pen.strokeText(name, toX(long), toY(lat) + 50);
    pen.fillText(name, toX(long), toY(lat) + 50);
  }

  // the user's house
  pen.beginPath();
  pen.arc(toX(place[1]), toY(place[0]), 17, 0, 2 * Math.PI);
  pen.stroke();
  pen.fill();
}

// ---------- the page ----------

function showSimilar(list) {
  const rows = list.map(house => `<tr><td>${money(house[0])}</td><td>${sqft(house[1])}</td>
                                  <td>${house[3]}</td><td>${house[10]}</td></tr>`);
  document.getElementById("similar").innerHTML =
    "<tr><th>Price</th><th>Size</th><th>Bedrooms</th><th>Age</th></tr>" + rows.join("");
}

function update() {
  const house = readForm();
  const group = findGroup(house);
  const info = model.info[group];

  document.documentElement.style.setProperty("--segment", colors[info.color]);
  document.querySelectorAll("#segments button").forEach((button, i) => {
    button.className = i === group ? "active" : "";
    button.setAttribute("aria-pressed", i === group);
  });
  const about = model === models[0] ? descriptions[group] : `${info.houses.toLocaleString("en-US")} houses, ${info.like}.`;
  document.getElementById("description").textContent =
    `${about} A typical one is ${money(info.price)}, ${sqft(info.size)} and ${info.age} years old.`;

  showValues(house);
  drawMap(group);
  showSimilar(findSimilar(house));
}

// one button for each group of the picked model, a click loads its most typical house
function showGroups() {
  document.getElementById("modelNote").textContent = modelNotes[model.name];
  document.getElementById("segments").innerHTML = "";
  model.info.forEach(info => {
    const button = document.createElement("button");
    button.innerHTML = `${info.name}<small>${info.like}</small>`;
    button.style.setProperty("--color", colors[info.color]);
    button.onclick = () => { fillForm(houses[info.example]); update(); };
    document.getElementById("segments").append(button);
  });
}

// the scores of the 5 models and the 2 bonus ones
function showScores() {
  const rows = comparison.map(row => {
    const chosen = row["Method"] === "K-Means++";
    return `<tr class="${chosen ? "chosen" : ""}"><td>${row["Method"]}${chosen ? " (our final model)" : ""}</td>
            <td>${Math.round(row["Coverage (%)"])}%</td><td>${row["Silhouette"].toFixed(3)}</td>
            <td>${row["Davies-Bouldin"].toFixed(3)}</td><td>${row["Calinski-Harabasz"].toFixed(1)}</td></tr>`;
  });
  document.getElementById("scores").innerHTML =
    `<tr><th>Model</th><th>Houses in a group</th><th>Silhouette (higher is better)</th>
     <th>Davies-Bouldin (lower is better)</th><th>Calinski-Harabasz (higher is better)</th></tr>` + rows.join("");
}

for (const item of models) picker.add(new Option(item.name));
picker.onchange = () => {
  model = models[picker.selectedIndex];
  showGroups();
  update();
};

for (const name of [...Object.keys(cities), "Picked on the map"]) city.add(new Option(name));
city.onchange = () => { place = cities[city.value] || place; };

map.onclick = event => {
  const box = map.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  setPlace(north - y * (north - south), west + x * (east - west));
  update();
};

form.onsubmit = event => event.preventDefault();
form.addEventListener("input", update);
form.addEventListener("change", update);
showScores();
showGroups();
update();
