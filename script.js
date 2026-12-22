"use strict";

/* =========================================================
   ATLAS: THE LOST CONTINENTS
   VERSION 0.1 + VERSION 0.2
   Main application script
========================================================= */


/* =========================================================
   1. DATA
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


/*
  The identities of the five lost continents remain hidden.
  The player only sees unidentified anomalies at this stage.
*/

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
   2. STORAGE
========================================================= */

const MAP_SAVE_KEY = "atlas_world_map_v1";
const EXPEDITION_SAVE_KEY = "atlas_expedition_v1";
const SETTINGS_SAVE_KEY = "atlas_settings_v1";

let atlasMapSave = {
  surveyedRegions: [],
  selectedRegion: null
};

let expeditionSave = null;

let atlasSettings = {
  reducedMotion: false
};


function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.warn("ATLAS: Browser storage is unavailable.", error);
    return null;
  }
}


function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn("ATLAS: Could not save data.", error);
    return false;
  }
}


function loadAtlasMapSave() {
  const raw = readStorage(MAP_SAVE_KEY);

  if (!raw) {
    atlasMapSave = {
      surveyedRegions: [],
      selectedRegion: null
    };
    return;
  }

  try {
    const parsed = JSON.parse(raw);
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
    console.warn("ATLAS: Invalid map save data.", error);

    atlasMapSave = {
      surveyedRegions: [],
      selectedRegion: null
    };
  }
}


function saveAtlasMap() {
  return writeStorage(
    MAP_SAVE_KEY,
    JSON.stringify(atlasMapSave)
  );
}


function loadExpeditionSave() {
  const raw = readStorage(EXPEDITION_SAVE_KEY);

  if (!raw) {
    expeditionSave = null;
    return;
  }

  try {
    const parsed = JSON.parse(raw);

    if (
      parsed &&
      typeof parsed === "object" &&
      typeof parsed.createdAt === "string"
    ) {
      expeditionSave = parsed;
    } else {
      expeditionSave = null;
    }

  } catch (error) {
    console.warn("ATLAS: Expedition save could not be loaded.", error);
    expeditionSave = null;
  }
}


function saveExpedition() {
  if (!expeditionSave) return false;

  return writeStorage(
    EXPEDITION_SAVE_KEY,
    JSON.stringify(expeditionSave)
  );
}


function loadSettings() {
  const raw = readStorage(SETTINGS_SAVE_KEY);

  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);

    atlasSettings.reducedMotion =
      Boolean(parsed.reducedMotion);

  } catch (error) {
    console.warn("ATLAS: Settings could not be loaded.", error);
  }
}


function saveSettings() {
  writeStorage(
    SETTINGS_SAVE_KEY,
    JSON.stringify(atlasSettings)
  );
}


/* =========================================================
   3. DOM REFERENCES
========================================================= */

const elements = {
  loader: document.getElementById("loader"),

  landing: document.getElementById("landing"),
  mapScreen: document.getElementById("mapScreen"),

  homeBrand: document.getElementById("homeBrand"),

  newGame: document.getElementById("newGame"),
  continueGame: document.getElementById("continueGame"),
  mapButton: document.getElementById("mapButton"),
  journalButton: document.getElementById("journalButton"),
  settingsButton: document.getElementById("settingsButton"),
  creditsButton: document.getElementById("creditsButton"),

  mapBack: document.getElementById("mapBack"),
  mapProgress: document.getElementById("mapProgress"),
  mapDetails: document.getElementById("mapDetails"),

  mapViewport: document.getElementById("mapViewport"),
  worldMap: document.getElementById("worldMap"),
  mapWorld: document.getElementById("mapWorld"),

  zoomIn: document.getElementById("zoomIn"),
  zoomOut: document.getElementById("zoomOut"),
  zoomReset: document.getElementById("zoomReset"),

  modalBackdrop: document.getElementById("modalBackdrop"),
  modalClose: document.getElementById("modalClose"),
  modalEyebrow: document.getElementById("modalEyebrow"),
  modalTitle: document.getElementById("modalTitle"),
  modalContent: document.getElementById("modalContent"),
  modalActions: document.getElementById("modalActions"),

  starfield: document.getElementById("starfield")
};


/* =========================================================
   4. GENERAL HELPERS
========================================================= */

function setVisible(element, visible) {
  if (!element) return;

  element.hidden = !visible;
}


function makeParagraph(text, className = "") {
  const paragraph = document.createElement("p");

  paragraph.textContent = text;

  if (className) {
    paragraph.className = className;
  }

  return paragraph;
}


function makeActionButton(label, callback, secondary = false) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = secondary
    ? "modal-action secondary"
    : "modal-action";

  button.textContent = label;

  button.addEventListener("click", callback);

  return button;
}


/* =========================================================
   5. MODAL SYSTEM
========================================================= */

let previousModalFocus = null;


function showModal(eyebrow, title, content, actions = []) {
  const backdrop = elements.modalBackdrop;

  if (!backdrop) return;

  previousModalFocus = document.activeElement;

  elements.modalEyebrow.textContent = eyebrow;
  elements.modalTitle.textContent = title;

  elements.modalContent.replaceChildren();
  elements.modalActions.replaceChildren();

  if (Array.isArray(content)) {
    content.forEach(item => {
      elements.modalContent.appendChild(
        makeParagraph(item)
      );
    });
  } else if (content instanceof Node) {
    elements.modalContent.appendChild(content);
  } else {
    elements.modalContent.appendChild(
      makeParagraph(String(content))
    );
  }

  actions.forEach(action => {
    elements.modalActions.appendChild(
      makeActionButton(
        action.label,
        action.callback,
        action.secondary
      )
    );
  });

  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");

  elements.modalClose.focus();
}


function closeModal() {
  const backdrop = elements.modalBackdrop;

  if (!backdrop) return;

  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");

  if (
    previousModalFocus &&
    typeof previousModalFocus.focus === "function"
  ) {
    previousModalFocus.focus();
  }
}


elements.modalClose?.addEventListener("click", closeModal);


elements.modalBackdrop?.addEventListener("click", event => {
  if (event.target === elements.modalBackdrop) {
    closeModal();
  }
});


document.addEventListener("keydown", event => {
  if (
    event.key === "Escape" &&
    elements.modalBackdrop?.classList.contains("open")
  ) {
    closeModal();
  }
});


/* =========================================================
   6. LOADING SCREEN
========================================================= */

function finishLoading() {
  if (!elements.loader) return;

  elements.loader.classList.add("hidden");

  window.setTimeout(() => {
    elements.loader.hidden = true;
  }, 750);
}


/* =========================================================
   7. MAIN NAVIGATION
========================================================= */

function openMainMenu() {
  setVisible(elements.mapScreen, false);
  setVisible(elements.landing, true);

  resetMapView();

  window.scrollTo({
    top: 0,
    behavior: atlasSettings.reducedMotion ? "instant" : "smooth"
  });
}


function openWorldMap() {
  setVisible(elements.landing, false);
  setVisible(elements.mapScreen, true);

  loadAtlasMapSave();
  updateMapProgress();

  if (atlasMapSave.selectedRegion) {
    selectAtlasRegion(atlasMapSave.selectedRegion, false);
  } else {
    showMapWelcome();
  }

  resetMapView();

  window.scrollTo({
    top: 0,
    behavior: atlasSettings.reducedMotion ? "instant" : "smooth"
  });
}


elements.mapButton?.addEventListener("click", openWorldMap);

elements.mapBack?.addEventListener("click", openMainMenu);

elements.homeBrand?.addEventListener("click", event => {
  event.preventDefault();
  openMainMenu();
});


/* =========================================================
   8. NEW EXPEDITION
========================================================= */

function startNewExpedition() {
  expeditionSave = {
    createdAt: new Date().toISOString(),
    currentChapter: 0,
    currentLocation: "Velmora",
    playerName: null
  };

  const saved = saveExpedition();

  if (!saved) {
    showModal(
      "EXPEDITION ERROR",
      "The archives could not be updated",
      "Your browser did not allow the expedition data to be saved. Check your browser storage settings and try again."
    );
    return;
  }
