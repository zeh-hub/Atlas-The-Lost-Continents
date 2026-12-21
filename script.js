
/* =========================================================
   ATLAS: THE LOST CONTINENTS
   VERSION 0.2 — THE WORLD MAP
   Complete, cleaned script.js
   ========================================================= */

"use strict";


/* =========================================================
   1. REGION DATA
   ========================================================= */

const atlasRegions = {
  velmora: {
    name: "Velmora",
    title: "The Crownlands",
    symbol: "I",
    description: "The Crownlands. A recognised region of Elarion.",
    geography: "Recorded geographical identity: Crownlands.",
    record: "Its cartographical records form part of the known world."
  },

  thalvere: {
    name: "Thalvere",
    title: "The Verdant Reach",
    symbol: "II",
    description: "A region known in the archives as the Verdant Reach.",
    geography: "Recorded geographical identity: Verdant Reach.",
    record: "Its geographical records await further examination."
  },

  skeldr: {
    name: "Skeldr",
    title: "The Northern Expanse",
    symbol: "III",
    description: "The Northern Expanse. One of the seven recognised regions.",
    geography: "Recorded geographical identity: Northern Expanse.",
    record: "Its cartographical records form part of the known world."
  },

  qadara: {
    name: "Qadara",
    title: "The Sunken Sands",
    symbol: "IV",
    description: "The Sunken Sands. A recognised geographical region of Elarion.",
    geography: "Recorded geographical identity: Sunken Sands.",
    record: "Its geographical records await further examination."
  },

  iskara: {
    name: "Iskara",
    title: "The Shattered Isles",
    symbol: "V",
    description: "The Shattered Isles. A region of the known world.",
    geography: "Recorded geographical identity: Shattered Isles.",
    record: "Its island geography warrants further exploration."
  },

  nocthara: {
    name: "Nocthara",
    title: "The Gloaming Province",
    symbol: "VI",
    description: "The Gloaming Province. One of Elarion's seven known regions.",
    geography: "Recorded geographical identity: Gloaming Province.",
    record: "Its cartographical records remain incomplete."
  },

  astraven: {
    name: "Astraven",
    title: "The Open Reach",
    symbol: "VII",
    description: "The Open Reach. A recognised region within the known world.",
    geography: "Recorded geographical identity: Open Reach.",
    record: "Further geographical surveys are pending."
  }
};


/* =========================================================
   2. HIDDEN ANOMALIES
   ========================================================= */

// These are the five lost continents.
// Their identities are deliberately NOT shown on the map.

const lostContinents = [
  "Aurelia",
  "Vespera",
  "Eidolon",
  "Myrthal",
  "Orthea"
];

const anomalyMessages = [
  "The cartographer's instruments detect an irregularity here.",
  "This region contains an unexplained cartographical distortion.",
  "The surrounding waters do not correspond with recorded maps.",
  "An unidentified geographical anomaly has been recorded.",
  "The archive contains no reliable information about this location."
];


/* =========================================================
   3. SAVE SYSTEM
   ========================================================= */

const ATLAS_MAP_SAVE_KEY = "atlas_world_map_v1";

let atlasMapSave = {
  surveyedRegions: [],
  selectedRegion: null
};

function loadAtlasMapSave() {
  try {
    const savedData = localStorage.getItem(ATLAS_MAP_SAVE_KEY);

    if (!savedData) {
      atlasMapSave = {
        surveyedRegions: [],
        selectedRegion: null
      };
      return;
    }

    const parsed = JSON.parse(savedData);

    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid map save data.");
    }

    const validRegions = Object.keys(atlasRegions);

    atlasMapSave = {
      surveyedRegions: Array.isArray(parsed.surveyedRegions)
        ? [...new Set(parsed.surveyedRegions)].filter(
            id => validRegions.includes(id)
          )
        : [],

      selectedRegion:
        typeof parsed.selectedRegion === "string" &&
        validRegions.includes(parsed.selectedRegion)
          ? parsed.selectedRegion
          : null
    };

  } catch (error) {
    console.warn("ATLAS: Map save could not be loaded.", error);

    atlasMapSave = {
      surveyedRegions: [],
      selectedRegion: null
    };
  }
}

function saveAtlasMap() {
  try {
    localStorage.setItem(
      ATLAS_MAP_SAVE_KEY,
      JSON.stringify(atlasMapSave)
    );

    return true;

  } catch (error) {
    console.warn("ATLAS: Map progress could not be saved.", error);
    return false;
  }
}


/* =========================================================
   4. ELEMENT REFERENCES
   ========================================================= */

const mapButton = document.getElementById("mapButton");
const mapBack = document.getElementById("mapBack");

const mapScreen = document.getElementById("mapScreen");
const mapProgress = document.getElementById("mapProgress");
const mapDetails = document.getElementById("mapDetails");

const mapViewport = document.getElementById("mapViewport");
const mapWorld = document.getElementById("mapWorld");

const zoomIn = document.getElementById("zoomIn");
const zoomOut = document.getElementById("zoomOut");
const zoomReset = document.getElementById("zoomReset");

const homeBrand = document.getElementById("homeBrand");


/* =========================================================
   5. GENERAL HELPERS
   ========================================================= */

function setElementVisibility(element, visible) {
  if (!element) return;

  element.hidden = !visible;
}

function setElementText(element, value) {
  if (!element) return;

  element.textContent = value;
}


/* =========================================================
   6. NAVIGATION
   ========================================================= */

function openWorldMap() {
  if (!mapScreen) {
    console.error("ATLAS: Map screen not found.");
    return;
  }

  // Hide the existing landing/menu screen.
  const landingScreen = document.getElementById("landingScreen");
  const mainMenu = document.getElementById("mainMenu");

  setElementVisibility(landingScreen, false);
  setElementVisibility(mainMenu, false);

  // Display the map.
  setElementVisibility(mapScreen, true);

  loadAtlasMapSave();
  updateMapProgress();

  if (atlasMapSave.selectedRegion) {
    selectAtlasRegion(atlasMapSave.selectedRegion);
  } else {
    showMapWelcome();
  }

  resetMapView();
}

function returnToMenu() {
  setElementVisibility(mapScreen, false);

  const landingScreen = document.getElementById("landingScreen");
  const mainMenu = document.getElementById("mainMenu");

  // Restore whichever menu elements exist.
  setElementVisibility(landingScreen, true);
  setElementVisibility(mainMenu, true);
}


/* =========================================================
   7. MAP WELCOME PANEL
   ========================================================= */

function showMapWelcome() {
  if (!mapDetails) return;

  mapDetails.innerHTML = `
    <div class="map-detail-content">

      <span class="map-detail-kicker">
        CARTOGRAPHER'S ARCHIVE
      </span>

      <h2>Elarion</h2>

      <p>
        Seven recognised regions. Five unexplained anomalies.
        An entire world waiting to be understood.
      </p>

      <p class="map-detail-hint">
        Select a region on the map to examine its records.
      </p>

    </div>
  `;
}


/* =========================================================
   8. REGION SELECTION
   ========================================================= */

function selectAtlasRegion(regionId) {
  const region = atlasRegions[regionId];

  if (!region || !mapDetails) return;

  atlasMapSave.selectedRegion = regionId;
  saveAtlasMap();

  // Remove previous selection.
  document.querySelectorAll(".map-region").forEach(element => {
    element.classList.remove("selected");
  });

  // Highlight selected region.
  const selectedElement = document.getElementById(
    "region-" + regionId
  );

  if (selectedElement) {
    selectedElement.classList.add("selected");
  }

  const hasSurveyed =
    atlasMapSave.surveyedRegions.includes(regionId);

  // Display region information.
  mapDetails.innerHTML = `
    <div class="map-detail-content">

      <span class="map-detail-kicker">
        REGION ${region.symbol}
      </span>

      <h2>${region.name}</h2>

      <h3>${region.title}</h3>

      <p>${region.description}</p>

      <div class="map-detail-divider"></div>

      <p><strong>GEOGRAPHY</strong></p>
      <p>${region.geography}</p>

      <p><strong>ARCHIVE RECORD</strong></p>
      <p>${region.record}</p>

      <div class="map-survey-status">
        ${hasSurveyed ? "REGION SURVEYED" : "UNSURVEYED REGION"}
      </div>

      <button
        class="map-survey-button"
        id="surveyRegionButton"
        type="button"
        ${hasSurveyed ? "disabled" : ""}
      >
        ${hasSurveyed ? "SURVEY COMPLETE" : "SURVEY REGION"}
      </button>

    </div>
  `;

  const surveyButton = document.getElementById(
    "surveyRegionButton"
  );

  if (surveyButton) {
    surveyButton.addEventListener("click", () => {
      surveyAtlasRegion(regionId);
    });
  }
}


/* =========================================================
   9. REGION SURVEY
   ========================================================= */

function surveyAtlasRegion(regionId) {
  const region = atlasRegions[regionId];

  if (!region) return;

  if (atlasMapSave.surveyedRegions.includes(regionId)) {
    return;
  }

  atlasMapSave.surveyedRegions.push(regionId);

  saveAtlasMap();
  updateMapProgress();
  selectAtlasRegion(regionId);

  if (typeof showModal === "function") {
    showModal(
      "REGION SURVEYED",
      `${region.name} has been added to your expedition records.`
    );
  }
}

function updateMapProgress() {
  const surveyedCount = atlasMapSave.surveyedRegions.length;

  setElementText(
    mapProgress,
    `${surveyedCount} / 7 REGIONS SURVEYED`
  );
}


/* =========================================================
   10. ANOMALY INSPECTION
   ========================================================= */

function inspectAnomaly(index) {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= anomalyMessages.length
  ) {
    return;
  }

  const message = anomalyMessages[index];

  if (typeof showModal === "function") {
    showModal("UNIDENTIFIED ANOMALY", message);
  } else {
    alert(message);
  }
}


/* =========================================================
   11. MAP ZOOM
   ========================================================= */

let mapScale = 1;

const MIN_MAP_SCALE = 0.75;
const MAX_MAP_SCALE = 2.2;
const MAP_ZOOM_STEP = 0.15;

let mapTranslateX = 0;
let mapTranslateY = 0;

function applyMapTransform() {
  if (!mapWorld) return;

  mapWorld.style.transform =
    `translate(${mapTranslateX}px, ${mapTranslateY}px) scale(${mapScale})`;
}

function zoomMap(amount) {
  mapScale = Math.min(
    MAX_MAP_SCALE,
    Math.max(MIN_MAP_SCALE, mapScale + amount)
  );

  applyMapTransform();
}

function resetMapView() {
  mapScale = 1;
  mapTranslateX = 0;
  mapTranslateY = 0;

  applyMapTransform();
}


/* =========================================================
   12. MAP DRAGGING
   ========================================================= */

let isDraggingMap = false;

let dragStartX = 0;
let dragStartY = 0;

let initialTranslateX = 0;
let initialTranslateY = 0;

function stopMapDragging() {
  isDraggingMap = false;

  if (mapViewport) {
    mapViewport.classList.remove("dragging");
  }
}

if (mapViewport) {

  mapViewport.addEventListener("pointerdown", event => {

    const clickedInteractiveElement = event.target.closest(
      ".map-region, .lost-anomaly, button"
    );

    if (clickedInteractiveElement) return;

    isDraggingMap = true;

    dragStartX = event.clientX;
    dragStartY = event.clientY;

    initialTranslateX = mapTranslateX;
    initialTranslateY = mapTranslateY;

    mapViewport.classList.add("dragging");

    if (mapViewport.setPointerCapture) {
      mapViewport.setPointerCapture(event.pointerId);
    }

  });

  mapViewport.addEventListener("pointermove", event => {

    if (!isDraggingMap) return;

    mapTranslateX =
      initialTranslateX + (event.clientX - dragStartX);

    mapTranslateY =
      initialTranslateY + (event.clientY - dragStartY);

    applyMapTransform();

  });

  mapViewport.addEventListener("pointerup", stopMapDragging);

  mapViewport.addEventListener("pointercancel", stopMapDragging);

  mapViewport.addEventListener(
    "lostpointercapture",
    stopMapDragging
  );
}


/* =========================================================
   13. NAVIGATION BUTTON EVENTS
   ========================================================= */

if (mapButton) {
  mapButton.addEventListener("click", openWorldMap);
}

if (mapBack) {
  mapBack.addEventListener("click", returnToMenu);
}

if (homeBrand) {
  homeBrand.addEventListener("click", returnToMenu);
}


/* =========================================================
   14. ZOOM BUTTON EVENTS
   ========================================================= */

if (zoomIn) {
  zoomIn.addEventListener("click", () => {
    zoomMap(MAP_ZOOM_STEP);
  });
}

if (zoomOut) {
  zoomOut.addEventListener("click", () => {
    zoomMap(-MAP_ZOOM_STEP);
  });
}

if (zoomReset) {
  zoomReset.addEventListener("click", resetMapView);
}


/* =========================================================
   15. REGION CLICK EVENTS
   ========================================================= */

Object.keys(atlasRegions).forEach(regionId => {

  const regionElement = document.getElementById(
    "region-" + regionId
  );

  if (!regionElement) {
    console.warn(
      `ATLAS: Missing map region element: region-${regionId}`
    );
    return;
  }

  regionElement.addEventListener("click", event => {
    event.stopPropagation();
    selectAtlasRegion(regionId);
  });

  regionElement.addEventListener("keydown", event => {

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectAtlasRegion(regionId);
    }

  });

});


/* =========================================================
   16. ANOMALY CLICK EVENTS
   ========================================================= */

document.querySelectorAll(".lost-anomaly").forEach(element => {

  const anomalyIndex = Number(element.dataset.lost);

  if (
    !Number.isInteger(anomalyIndex) ||
    anomalyIndex < 0 ||
    anomalyIndex >= anomalyMessages.length
  ) {
    return;
  }

  element.addEventListener("click", event => {
    event.stopPropagation();
    inspectAnomaly(anomalyIndex);
  });

  element.addEventListener("keydown", event => {

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inspectAnomaly(anomalyIndex);
    }

  });

});


/* =========================================================
   17. INITIALISE
   ========================================================= */

loadAtlasMapSave();

updateMapProgress();

console.log("--------------------------------");
console.log("ATLAS: THE LOST CONTINENTS");
console.log("Version 0.2 — The World Map");
console.log("--------------------------------");
console.log("Known regions:", Object.keys(atlasRegions).length);
console.log("Hidden anomalies:", lostContinents.length);
console.log("Map system initialised.");
