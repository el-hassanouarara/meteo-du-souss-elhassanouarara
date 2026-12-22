"use strict";

// Coordonnées des villes proposées dans la région Souss-Massa.
const VILLES = {
  Belfaa: { latitude: 30.05, longitude: -9.55 },
  Agadir: { latitude: 30.4278, longitude: -9.5981 },
  Tiznit: { latitude: 29.6974, longitude: -9.7316 },
  Taroudant: { latitude: 30.4703, longitude: -8.8769 }
};

const API_BASE = "https://api.open-meteo.com/v1/forecast";
const GEO_BASE = "https://geocoding-api.open-meteo.com/v1/search";

const elements = {
  buttons: document.querySelectorAll(".city-button"),
  status: document.getElementById("statusMessage"),
  content: document.getElementById("weatherContent"),
  currentCity: document.getElementById("currentCity"),
  currentDate: document.getElementById("currentDate"),
  currentIcon: document.getElementById("currentIcon"),
  currentTemp: document.getElementById("currentTemp"),
  currentDescription: document.getElementById("currentDescription"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  feelsLike: document.getElementById("feelsLike"),
  coordinates: document.getElementById("coordinates"),
  forecast: document.getElementById("forecastGrid"),
  locationName: document.getElementById("locationName"),
  favoriteButton: document.getElementById("favoriteButton"),
  favoritesList: document.getElementById("favoritesList"),
  searchForm: document.getElementById("searchForm"),
  citySearch: document.getElementById("citySearch"),
  searchHint: document.getElementById("searchHint"),
  todayLabel: document.getElementById("todayLabel"),
  currentCard: document.getElementById("currentCard")
};

let villeActuelle = "Belfaa";
let favoris = JSON.parse(localStorage.getItem("meteoSoussFavoris") || "[]");

// Traduction des codes météo WMO fournis par Open-Meteo.
function obtenirEtatMeteo(code) {
  if (code === 0) return { description: "Ciel dégagé", icon: "☀️", theme: "sunny" };
  if (code === 1) return { description: "Peu nuageux", icon: "🌤️", theme: "sunny" };
  if (code === 2) return { description: "Partiellement nuageux", icon: "⛅", theme: "cloudy" };
  if (code === 3) return { description: "Couvert", icon: "☁️", theme: "cloudy" };
  if (code === 45 || code === 48) return { description: "Brouillard", icon: "🌫️", theme: "cloudy" };
  if (code >= 51 && code <= 57) return { description: "Bruine", icon: "🌦️", theme: "rainy" };
  if (code >= 61 && code <= 67) return { description: "Pluie", icon: "🌧️", theme: "rainy" };
  if (code >= 71 && code <= 77) return { description: "Neige", icon: "❄️", theme: "cold" };
  if (code >= 80 && code <= 82) return { description: "Averses", icon: "🌦️", theme: "rainy" };
  if (code >= 95 && code <= 99) return { description: "Orage", icon: "⛈️", theme: "stormy" };
  return { description: "Conditions variables", icon: "🌡️", theme: "cloudy" };
}

// Affiche un état visible pendant la requête ou en cas de problème.
function afficherEtat(type, message) {
  elements.status.hidden = false;
  elements.content.hidden = true;
  elements.status.className = `status-message ${type}`;
  elements.status.replaceChildren();

  if (type === "loading") {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    elements.status.append(spinner);
  } else {
    const icon = document.createElement("strong");
    icon.textContent = "⚠";
    elements.status.append(icon);
  }

  const texte = document.createElement("span");
  texte.textContent = message;
  elements.status.append(texte);
}

// Récupère les données météo avec fetch et async/await.
async function chargerMeteo(nomVille, coordonnees) {
  afficherEtat("loading", `Chargement de la météo pour ${nomVille}…`);

  const params = new URLSearchParams({
    latitude: coordonnees.latitude,
    longitude: coordonnees.longitude,
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "5",
    timezone: "auto"
  });

  try {
    const reponse = await fetch(`${API_BASE}?${params.toString()}`);
    if (!reponse.ok) throw new Error("Le service météo ne répond pas correctement.");

    const donnees = await reponse.json();
    console.log("Données météo reçues :", donnees); // Voir les noms exacts des propriétés dans la console.

    if (!donnees.current || !donnees.daily) {
      throw new Error("Les données météo reçues sont incomplètes.");
    }

    villeActuelle = nomVille;
    afficherMeteo(donnees, nomVille, coordonnees);
    localStorage.setItem("meteoSoussDerniereVille", nomVille);
    localStorage.setItem("meteoSoussDernieresCoordonnees", JSON.stringify(coordonnees));
    elements.searchHint.textContent = `Météo chargée pour ${nomVille}.`;
  } catch (erreur) {
    console.error("Erreur météo :", erreur);
    afficherEtat("error", `Impossible de charger la météo. Vérifiez votre connexion puis réessayez. (${erreur.message})`);
  }
}

// Crée une carte de prévision pour une journée.
function creerCarte(date, code, temperatureMax, temperatureMin, index) {
  const etat = obtenirEtatMeteo(code);
  const carte = document.createElement("article");
  carte.className = "forecast-card";

  const jour = document.createElement("div");
  jour.className = "forecast-day";
  jour.textContent = index === 0 ? "AUJOURD’HUI" : new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(new Date(`${date}T12:00:00`)).toUpperCase();

  const icone = document.createElement("div");
  icone.className = "forecast-icon";
  icone.textContent = etat.icon;
  icone.setAttribute("aria-label", etat.description);

  const description = document.createElement("div");
  description.className = "forecast-desc";
  description.textContent = etat.description;

  const temperatures = document.createElement("div");
  temperatures.className = "forecast-temps";

  const maximum = document.createElement("span");
  maximum.textContent = `${Math.round(temperatureMax)}°`;

  const minimum = document.createElement("span");
  minimum.className = "min";
  minimum.textContent = `${Math.round(temperatureMin)}°`;

  temperatures.append(maximum, minimum);
  carte.append(jour, icone, description, temperatures);
  return carte;
}

// Met à jour l'interface avec les propriétés précises du JSON Open-Meteo.
function afficherMeteo(donnees, nomVille, coordonnees) {
  const actuel = donnees.current;
  const etatActuel = obtenirEtatMeteo(actuel.weather_code);

  elements.status.hidden = true;
  elements.content.hidden = false;
  elements.currentCity.textContent = nomVille;
  elements.currentDate.textContent = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long", day: "numeric", month: "long"
  }).format(new Date());

  elements.currentIcon.textContent = etatActuel.icon;
  elements.currentDescription.textContent = etatActuel.description;
  elements.currentTemp.textContent = Math.round(actuel.temperature_2m);
  elements.humidity.textContent = `${actuel.relative_humidity_2m} %`;
  elements.wind.textContent = `${Math.round(actuel.wind_speed_10m)} km/h`;
  elements.feelsLike.textContent = `${Math.round(actuel.temperature_2m)} °C`;
  elements.coordinates.textContent = `${coordonnees.latitude.toFixed(2)}, ${coordonnees.longitude.toFixed(2)}`;
  elements.locationName.textContent = `${nomVille}, Maroc`;

  // Changement subtil de l'ambiance selon le code météo.
  elements.currentCard.dataset.weather = etatActuel.theme;

  elements.forecast.replaceChildren();
  donnees.daily.time.forEach((date, index) => {
    const carte = creerCarte(
      date,
      donnees.daily.weather_code[index],
      donnees.daily.temperature_2m_max[index],
      donnees.daily.temperature_2m_min[index],
      index
    );
    elements.forecast.append(carte);
  });

  elements.buttons.forEach(button => {
    button.classList.toggle("active", button.dataset.city.toLowerCase() === nomVille.toLowerCase());
  });
  mettreAJourFavoris();
  elements.favoriteButton.classList.toggle("is-favorite", favoris.includes(nomVille));
  elements.favoriteButton.textContent = favoris.includes(nomVille) ? "★" : "☆";
  elements.favoriteButton.setAttribute("aria-label", favoris.includes(nomVille) ? "Retirer des favoris" : "Ajouter aux favoris");
}

// Géocodage bonus : transforme un nom de ville en coordonnées.
async function rechercherVille(nom) {
  const params = new URLSearchParams({ name: nom, count: "1", language: "fr", format: "json" });
  const reponse = await fetch(`${GEO_BASE}?${params.toString()}`);
  if (!reponse.ok) throw new Error("Le service de recherche est indisponible.");
  const donnees = await reponse.json();
  console.log("Résultat géocodage :", donnees);

  if (!donnees.results || donnees.results.length === 0) {
    throw new Error("Ville introuvable. Essayez un autre nom.");
  }

  const ville = donnees.results[0];
  return {
    nom: ville.name,
    coordonnees: { latitude: ville.latitude, longitude: ville.longitude }
  };
}

function mettreAJourFavoris() {
  elements.favoritesList.replaceChildren();
  if (favoris.length === 0) {
    elements.favoritesList.textContent = "Aucune ville favorite pour le moment.";
    return;
  }

  favoris.forEach(nom => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "favorite-chip";
    bouton.textContent = `★ ${nom}`;
    bouton.addEventListener("click", () => {
      const coordonnees = VILLES[nom] || JSON.parse(localStorage.getItem(`meteoSoussCoord_${nom}`) || "null");
      if (coordonnees) chargerMeteo(nom, coordonnees);
    });
    elements.favoritesList.append(bouton);
  });
}

elements.buttons.forEach(button => {
  button.addEventListener("click", () => {
    const nom = button.dataset.city;
    chargerMeteo(nom, VILLES[nom]);
  });
});

elements.searchForm.addEventListener("submit", async event => {
  event.preventDefault();
  const recherche = elements.citySearch.value.trim();
  if (!recherche) {
    elements.searchHint.textContent = "Saisissez le nom d’une ville pour lancer la recherche.";
    return;
  }

  afficherEtat("loading", `Recherche de ${recherche}…`);
  try {
    const resultat = await rechercherVille(recherche);
    localStorage.setItem(`meteoSoussCoord_${resultat.nom}`, JSON.stringify(resultat.coordonnees));
    await chargerMeteo(resultat.nom, resultat.coordonnees);
    elements.citySearch.value = "";
  } catch (erreur) {
    afficherEtat("error", erreur.message);
  }
});

elements.favoriteButton.addEventListener("click", () => {
  if (favoris.includes(villeActuelle)) {
    favoris = favoris.filter(nom => nom !== villeActuelle);
  } else {
    favoris.push(villeActuelle);
  }
  localStorage.setItem("meteoSoussFavoris", JSON.stringify(favoris));
  mettreAJourFavoris();
  elements.favoriteButton.classList.toggle("is-favorite", favoris.includes(villeActuelle));
  elements.favoriteButton.textContent = favoris.includes(villeActuelle) ? "★" : "☆";
});

elements.todayLabel.textContent = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long", day: "numeric", month: "long"
}).format(new Date());

// Au démarrage, restaurer la dernière ville consultée.
const derniereVille = localStorage.getItem("meteoSoussDerniereVille") || "Belfaa";
const coordonneesSauvegardees = localStorage.getItem("meteoSoussDernieresCoordonnees");
const coordonneesInitiales = VILLES[derniereVille] ||
  (coordonneesSauvegardees ? JSON.parse(coordonneesSauvegardees) : VILLES.Belfaa);

chargerMeteo(derniereVille, coordonneesInitiales);
mettreAJourFavoris();
