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

  closeModal();

  showModal(
    "THE BEGINNING",
    "An Expedition Awaits",
    [
      "The world of Elarion stretches beyond the boundaries of its known maps.",
      "Seven regions remain within the recognised records. Beyond them lie five unexplained anomalies.",
      "Your expedition begins here. The first chapter of the journey has yet to be written.",
      "The main story and playable chapters will be introduced in a later game version."
    ],
    [
      {
        label: "RETURN TO MENU",
        callback: closeModal
      }
    ]
  );
}


elements.newGame?.addEventListener("click", () => {
  showModal(
    "NEW EXPEDITION",
    "Begin a New Journey?",
    [
      "A new expedition will create a fresh journey record.",
      "Your existing cartographical surveys will remain saved."
    ],
    [
      {
        label: "BEGIN EXPEDITION",
        callback: startNewExpedition
      },
      {
        label: "CANCEL",
        secondary: true,
        callback: closeModal
      }
    ]
  );
});


/* =========================================================
   9. CONTINUE EXPEDITION
========================================================= */

elements.continueGame?.addEventListener("click", () => {
  loadExpeditionSave();

  if (!expeditionSave) {
    showModal(
      "EXPEDITION RECORDS",
      "No Expedition Found",
      [
        "There is no saved expedition to continue.",
        "Begin a new expedition to create your first journey record."
      ]
    );

    return;
  }

  showModal(
    "EXPEDITION RECORDS",
    "Your Journey Awaits",
    [
      "An expedition record has been found.",
      "Current recorded location: " + expeditionSave.currentLocation + ".",
      "Your expedition record is saved in this browser."
    ],
    [
      {
        label: "RETURN TO MENU",
        callback: closeModal
      }
    ]
  );
});


/* =========================================================
   10. ARCHIVE
========================================================= */

elements.journalButton?.addEventListener("click", () => {
  loadAtlasMapSave();

  const surveyed = atlasMapSave.surveyedRegions.length;

  showModal(
    "THE ARCHIVES",
    "Records of Elarion",
    [
      "THE KNOWN WORLD",
      "Seven recognised regions are recorded in the Cartographical Society's archives.",
      "REGIONAL SURVEYS",
      surveyed + " of 7 regions have been surveyed in your current map records.",
      "UNIDENTIFIED TERRITORIES",
      "Five unexplained cartographical anomalies remain unconfirmed.",
      "The Archive will expand as new journal, discovery and story systems are introduced."
    ]
  );
});


/* =========================================================
   11. SETTINGS
========================================================= */

function applySettings() {
  document.body.classList.toggle(
    "reduced-motion",
    atlasSettings.reducedMotion
  );
}


function openSettings() {
  const content = document.createElement("div");

  const description = makeParagraph(
    "Reduced motion disables decorative movement and transitions."
  );

  const label = document.createElement("label");
  label.className = "settings-option";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = atlasSettings.reducedMotion;

  const labelText = document.createElement("span");
  labelText.textContent = "REDUCED MOTION";

  checkbox.addEventListener("change", () => {
    atlasSettings.reducedMotion = checkbox.checked;

    applySettings();
    saveSettings();
  });

  label.append(checkbox, labelText);
  content.append(description, label);

  showModal(
    "PREFERENCES",
    "Settings",
    content,
    [
      {
        label: "CLOSE",
        callback: closeModal
      }
    ]
  );
}


elements.settingsButton?.addEventListener("click", openSettings);


/* =========================================================
   12. CREDITS
========================================================= */

elements.creditsButton?.addEventListener("click", () => {
  showModal(
    "THE CARTOGRAPHICAL SOCIETY",
    "ATLAS: THE LOST CONTINENTS",
    [
      "A fantasy exploration RPG set in Elarion.",
      "Created as an independent HTML, CSS and JavaScript project.",
      "Version 0.1 — The Expedition Menu.",
      "Version 0.2 — The World Map.",
      "The journey is only beginning."
    ]
  );
});


/* =========================================================
   13. MAP WELCOME PANEL
========================================================= */

function showMapWelcome() {
  if (!elements.mapDetails) return;

  elements.mapDetails.replaceChildren();

  const symbol = document.createElement("div");
  symbol.className = "empty-map-symbol";
  symbol.textContent = "✧";

  const heading = document.createElement("h2");
  heading.textContent = "THE KNOWN WORLD";

  const first = makeParagraph(
    "Seven recognised regions are recorded in the archives of Elarion.",
    "panel-description"
  );

  const second = makeParagraph(
    "Select a region on the map to examine its geographical records.",
    "panel-description"
  );

  elements.mapDetails.append(
    symbol,
    heading,
    first,
    second
  );

  document.querySelectorAll(".map-region").forEach(region => {
    region.classList.remove("selected");
  });
}


/* =========================================================
   14. REGION SELECTION
========================================================= */

function selectAtlasRegion(regionId, shouldSave = true) {
  const region = atlasRegions[regionId];

  if (!region || !elements.mapDetails) return;

  atlasMapSave.selectedRegion = regionId;

  if (shouldSave) {
    saveAtlasMap();
  }

  document.querySelectorAll(".map-region").forEach(element => {
    element.classList.toggle(
      "selected",
      element.dataset.region === regionId
    );
  });

  const surveyed =
    atlasMapSave.surveyedRegions.includes(regionId);

  elements.mapDetails.replaceChildren();

  const kicker = document.createElement("span");
  kicker.className = "map-detail-kicker";
  kicker.textContent = "REGION " + region.symbol;

  const symbol = document.createElement("div");
  symbol.className = "region-symbol";
  symbol.textContent = region.symbol;

  const heading = document.createElement("h2");
  heading.textContent = region.name;

  const type = document.createElement("p");
  type.className = "region-type";
  type.textContent = region.title.toUpperCase();

  const description = makeParagraph(
    region.description,
    "panel-description"
  );

  const divider = document.createElement("div");
  divider.className = "map-detail-divider";

  const geography = document.createElement("div");
  geography.className = "region-record";

  const geographyLabel = document.createElement("span");
  geographyLabel.textContent = "GEOGRAPHY";

  const geographyText = document.createElement("p");
  geographyText.textContent = region.geography;

  geography.append(geographyLabel, geographyText);

  const record = document.createElement("div");
  record.className = "region-record";

  const recordLabel = document.createElement("span");
  recordLabel.textContent = "ARCHIVE RECORD";

  const recordText = document.createElement("p");
  recordText.textContent = region.record;

  record.append(recordLabel, recordText);

  const status = document.createElement("div");
  status.className = "region-survey-status";
  status.textContent = surveyed
    ? "✓ REGION SURVEYED"
    : "UNSURVEYED REGION";

  const surveyButton = document.createElement("button");
  surveyButton.type = "button";
  surveyButton.className = "survey-button";
  surveyButton.id = "surveyRegionButton";
  surveyButton.disabled = surveyed;

  surveyButton.textContent = surveyed
    ? "SURVEY COMPLETE"
    : "SURVEY REGION";

  surveyButton.addEventListener("click", () => {
    surveyAtlasRegion(regionId);
  });

  const exploreButton = document.createElement("button");
  exploreButton.type = "button";
  exploreButton.className = "survey-button exploration-entry-button";
  exploreButton.textContent = "ENTER THE REGION";
  exploreButton.addEventListener("click", () => openExploration(regionId));

  elements.mapDetails.append(
    kicker,
    symbol,
    heading,
    type,
    description,
    divider,
    geography,
    record,
    status,
    surveyButton,
    exploreButton
  );
}


/* =========================================================
   15. REGION SURVEY SYSTEM
========================================================= */

function updateMapProgress() {
  if (!elements.mapProgress) return;

  const count = atlasMapSave.surveyedRegions.length;
  elements.mapProgress.textContent = count + "/7";
}


function surveyAtlasRegion(regionId) {
  if (!atlasRegions[regionId]) return;

  if (!atlasMapSave.surveyedRegions.includes(regionId)) {
    atlasMapSave.surveyedRegions.push(regionId);
  }

  atlasMapSave.selectedRegion = regionId;

  const saved = saveAtlasMap();

  updateMapProgress();
  selectAtlasRegion(regionId, false);

  if (!saved) {
    showModal(
      "ARCHIVE WARNING",
      "Survey not saved",
      "The region has been surveyed in this session, but your browser could not save the record. Check your browser storage settings."
    );
    return;
  }

  showModal(
    "CARTOGRAPHICAL RECORD UPDATED",
    "Survey Complete",
    [
      atlasRegions[regionId].name + " has been added to your surveyed regions.",
      "Your cartographical progress has been saved.",
      atlasMapSave.surveyedRegions.length + " of 7 recognised regions surveyed."
    ],
    [
      {
        label: "CONTINUE EXPLORING",
        callback: closeModal
      }
    ]
  );
}


/* =========================================================
   16. LOST CONTINENT ANOMALIES
========================================================= */

function inspectAnomaly(anomalyElement) {
  if (!anomalyElement) return;

  const rawIndex = anomalyElement.dataset.lost;
  const index = Number(rawIndex);

  const message =
    Number.isInteger(index) &&
    index >= 0 &&
    index < anomalyMessages.length
      ? anomalyMessages[index]
      : "The archive contains no reliable information about this location.";

  showModal(
    "UNIDENTIFIED CARTOGRAPHICAL ANOMALY",
    "Uncharted Territory",
    [
      message,
      "The location remains unclassified.",
      "Further investigation is required before its identity can be established."
    ]
  );
}


function initialiseMapMarkers() {
  document.querySelectorAll(".map-region").forEach(regionElement => {
    const regionId = regionElement.dataset.region;

    if (!atlasRegions[regionId]) return;

    regionElement.addEventListener("click", () => {
      selectAtlasRegion(regionId);
    });

    regionElement.addEventListener("keydown", event => {
      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        selectAtlasRegion(regionId);
      }
    });
  });

  document.querySelectorAll(".lost-anomaly").forEach(anomalyElement => {
    anomalyElement.addEventListener("click", () => {
      inspectAnomaly(anomalyElement);
    });

    anomalyElement.addEventListener("keydown", event => {
      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        inspectAnomaly(anomalyElement);
      }
    });
  });
}


/* =========================================================
   17. MAP ZOOM AND PAN
========================================================= */

let mapScale = 1;
let mapOffsetX = 0;
let mapOffsetY = 0;

let mapPointerActive = false;
let mapPointerStartX = 0;
let mapPointerStartY = 0;
let mapStartOffsetX = 0;
let mapStartOffsetY = 0;
let mapHasMoved = false;


function applyMapTransform() {
  if (!elements.mapWorld) return;

  elements.mapWorld.style.transform =
    "translate(" +
    mapOffsetX +
    "px, " +
    mapOffsetY +
    "px) scale(" +
    mapScale +
    ")";
}
function resetMapView() {
  mapScale = 1;
  mapOffsetX = 0;
  mapOffsetY = 0;

  applyMapTransform();
}


function changeMapZoom(amount) {
  const nextScale = Math.min(
    2.5,
    Math.max(1, mapScale + amount)
  );

  if (nextScale === mapScale) return;

  mapScale = nextScale;
  applyMapTransform();
}


elements.zoomIn?.addEventListener("click", () => {
  changeMapZoom(0.2);
});


elements.zoomOut?.addEventListener("click", () => {
  changeMapZoom(-0.2);
});


elements.zoomReset?.addEventListener("click", resetMapView);


function finishMapPointer() {
  if (!mapPointerActive) return;

  mapPointerActive = false;

  elements.mapViewport?.classList.remove("dragging");

  if (elements.mapViewport) {
    try {
      if (elements.mapViewport.hasPointerCapture) {
        elements.mapViewport.releasePointerCapture(
          activeMapPointerId
        );
      }
    } catch (error) {
      // Pointer capture may already have been released.
    }
  }
}


let activeMapPointerId = null;


elements.mapViewport?.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse" && event.button !== 0) {
    return;
  }

  if (mapScale <= 1) return;

  mapPointerActive = true;
  mapHasMoved = false;

  activeMapPointerId = event.pointerId;

  mapPointerStartX = event.clientX;
  mapPointerStartY = event.clientY;

  mapStartOffsetX = mapOffsetX;
  mapStartOffsetY = mapOffsetY;

  elements.mapViewport.classList.add("dragging");

  try {
    elements.mapViewport.setPointerCapture(event.pointerId);
  } catch (error) {
    // The map can still work without pointer capture.
  }
});


elements.mapViewport?.addEventListener("pointermove", event => {
  if (!mapPointerActive) return;

  if (event.pointerId !== activeMapPointerId) return;

  const differenceX = event.clientX - mapPointerStartX;
  const differenceY = event.clientY - mapPointerStartY;

  if (
    Math.abs(differenceX) > 3 ||
    Math.abs(differenceY) > 3
  ) {
    mapHasMoved = true;
  }

  mapOffsetX = mapStartOffsetX + differenceX;
  mapOffsetY = mapStartOffsetY + differenceY;

  applyMapTransform();
});


elements.mapViewport?.addEventListener("pointerup", finishMapPointer);

elements.mapViewport?.addEventListener(
  "pointercancel",
  finishMapPointer
);

elements.mapViewport?.addEventListener(
  "lostpointercapture",
  () => {
    mapPointerActive = false;

    elements.mapViewport?.classList.remove("dragging");
  }
);


/* =========================================================
   18. MAP INTERACTION PROTECTION
========================================================= */

elements.mapViewport?.addEventListener("click", event => {
  if (!mapHasMoved) return;

  event.stopPropagation();
  mapHasMoved = false;
}, true);


/* =========================================================
   19. STARFIELD
========================================================= */

function initialiseStarfield() {
  const canvas = elements.starfield;

  if (!canvas || typeof canvas.getContext !== "function") {
    return;
  }

  const context = canvas.getContext("2d");

  if (!context) return;

  let stars = [];
  let animationFrame = null;

  function createStars() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const amount = Math.min(
      150,
      Math.max(45, Math.floor((width * height) / 8500))
    );

    stars = [];

    for (let i = 0; i < amount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.2 + 0.25,
        opacity: Math.random() * 0.55 + 0.15,
        speed: Math.random() * 0.006 + 0.002,
        phase: Math.random() * Math.PI * 2
      });
    }
  }


  function resizeCanvas() {
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = Math.floor(
      window.innerWidth * pixelRatio
    );

    canvas.height = Math.floor(
      window.innerHeight * pixelRatio
    );

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    context.setTransform(
      pixelRatio,
      0,
      0,
      pixelRatio,
      0,
      0
    );

    createStars();
    drawStars();
  }


  function drawStars() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    context.clearRect(0, 0, width, height);

    const now = Date.now() * 0.001;

    stars.forEach(star => {
      const twinkle =
        0.65 +
        Math.sin(now * star.speed * 1000 + star.phase) * 0.35;

      context.beginPath();

      context.arc(
        star.x,
        star.y,
        star.radius,
        0,
        Math.PI * 2
      );

      context.fillStyle =
        "rgba(210, 216, 230, " +
        Math.max(0.05, star.opacity * twinkle) +
        ")";

      context.fill();
    });
  }


  function animateStars() {
    if (atlasSettings.reducedMotion) {
      drawStars();
      animationFrame = null;
      return;
    }

    drawStars();

    animationFrame = window.requestAnimationFrame(
      animateStars
    );
  }


  function startStarfield() {
    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    if (atlasSettings.reducedMotion) {
      drawStars();
      return;
    }

    animationFrame = window.requestAnimationFrame(
      animateStars
    );
  }


  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  startStarfield();

  window.addEventListener("atlas-motion-change", startStarfield);
}


/* =========================================================
   20. SETTINGS APPLICATION
========================================================= */

const originalApplySettings = applySettings;

applySettings = function () {
  originalApplySettings();

  window.dispatchEvent(
    new Event("atlas-motion-change")
  );
};



/* =========================================================
   20. VERSION 0.3 — THE ART OF EXPLORATION
   All exploration data is stored separately from V0.1/V0.2.
========================================================= */

const EXPLORATION_SAVE_KEY = "atlas_exploration_v1";

const explorationSiteTypes = {
  forest: {
    name: "THE WILDERNESS",
    subtitle: "A living landscape",
    description: "Follow the quiet traces through an unfamiliar stretch of wilderness.",
    symbol: "♧",
    atmosphere: "forest"
  },
  ruins: {
    name: "THE FORGOTTEN RUINS",
    subtitle: "A place out of time",
    description: "Examine the surviving structures and the marks left by an older age.",
    symbol: "⌂",
    atmosphere: "ruins"
  },
  settlement: {
    name: "THE OLD SETTLEMENT",
    subtitle: "Echoes of ordinary lives",
    description: "Search the abandoned buildings for records, tools and signs of its former inhabitants.",
    symbol: "⌖",
    atmosphere: "settlement"
  },
  cave: {
    name: "THE HOLLOW",
    subtitle: "Beneath the surface",
    description: "Explore a sheltered cavern where the stone holds unusual markings.",
    symbol: "◈",
    atmosphere: "cave"
  }
};

const explorationClues = {
  forest: [
    ["Unusual Bark", "A pale mark crosses the bark in a deliberate pattern. It does not appear to be natural.", "FIELD NOTE · BOTANICAL MARK"],
    ["Stone Cairn", "Several stones have been arranged with care. The smallest one bears a faint symbol.", "FIELD NOTE · STONE MARKER"],
    ["Quiet Pool", "The water is unusually still. Beneath the surface, a line of old lettering catches the light.", "FIELD NOTE · WATERLINE INSCRIPTION"]
  ],
  ruins: [
    ["Broken Pillar", "A repeated emblem is carved into the surviving edge of the pillar.", "FIELD NOTE · ARCHITECTURAL MARK"],
    ["Fallen Tablet", "The tablet is incomplete, but its remaining lines form a recognisable sequence.", "FIELD NOTE · FRAGMENT"],
    ["Sealed Plinth", "A shallow recess suggests that an object once rested here.", "FIELD NOTE · EMPTY RECESS"]
  ],
  settlement: [
    ["Abandoned Desk", "A folded note has been left beneath a layer of dust. Its final sentence is missing.", "FIELD NOTE · PERSONAL RECORD"],
    ["Old Noticeboard", "The faded notices reveal a route once used by the settlement.", "FIELD NOTE · LOCAL ROUTE"],
    ["Workshop Shelf", "A small mechanism has been carefully dismantled and stored here.", "FIELD NOTE · MECHANICAL PARTS"]
  ],
  cave: [
    ["Crystal Vein", "The mineral layers form a repeating pattern along the cavern wall.", "FIELD NOTE · MINERAL PATTERN"],
    ["Echoing Chamber", "A faint draft moves through a narrow opening behind the stone.", "FIELD NOTE · AIR CURRENT"],
    ["Carved Wall", "Three symbols have been cut into the rock, each at a different height.", "FIELD NOTE · CAVERN INSCRIPTION"]
  ]
};

const explorationState = {
  regionId: null,
  siteType: "forest",
  save: {
    sites: {},
    journal: [],
    discoveries: [],
    inventory: []
  }
};

function loadExplorationSave() {
  const raw = readStorage(EXPLORATION_SAVE_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;

    explorationState.save = {
      sites: parsed.sites && typeof parsed.sites === "object" ? parsed.sites : {},
      journal: Array.isArray(parsed.journal) ? parsed.journal.filter(item => typeof item === "string") : [],
      discoveries: Array.isArray(parsed.discoveries) ? parsed.discoveries.filter(item => typeof item === "string") : [],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory.filter(item => typeof item === "string") : []
    };
  } catch (error) {
    console.warn("ATLAS: Exploration records could not be loaded.", error);
  }
}

function saveExploration() {
  return writeStorage(EXPLORATION_SAVE_KEY, JSON.stringify(explorationState.save));
}

function getSiteKey(regionId, siteType) {
  return regionId + ":" + siteType;
}

function getSiteProgress(regionId, siteType) {
  const key = getSiteKey(regionId, siteType);
  if (!explorationState.save.sites[key]) {
    explorationState.save.sites[key] = {
      clues: [],
      puzzleSolved: false,
      encounterResolved: false,
      secretFound: false,
      completed: false
    };
  }

  const progress = explorationState.save.sites[key];
  if (!Array.isArray(progress.clues)) progress.clues = [];
  progress.puzzleSolved = Boolean(progress.puzzleSolved);
  progress.encounterResolved = Boolean(progress.encounterResolved);
  progress.secretFound = Boolean(progress.secretFound);
  progress.completed = Boolean(progress.completed);
  return progress;
}

function addJournalEntry(entry) {
  if (!explorationState.save.journal.includes(entry)) {
    explorationState.save.journal.unshift(entry);
  }
}

function showExplorationToast(message) {
  const toast = document.getElementById("explorationToast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showExplorationToast.timer);
  showExplorationToast.timer = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, atlasSettings.reducedMotion ? 1200 : 2400);
}

function createExplorationScreen() {
  if (document.getElementById("explorationScreen")) return;

  const screen = document.createElement("main");
  screen.id = "explorationScreen";
  screen.className = "exploration-screen";
  screen.hidden = true;
  screen.setAttribute("aria-label", "Exploration");

  screen.innerHTML = `
    <div class="exploration-heading">
      <button class="back-button" id="explorationBack" type="button">← WORLD MAP</button>
      <div class="exploration-heading-title">
        <p>FIELD JOURNAL · ELARION</p>
        <h1 id="explorationRegionTitle">REGIONAL EXPEDITION</h1>
        <span>OBSERVE · INVESTIGATE · DISCOVER</span>
      </div>
      <div class="exploration-record"><span id="explorationCount">0</span><small>DISCOVERIES</small></div>
    </div>

    <section class="exploration-intro">
      <span class="exploration-intro-mark">✧</span>
      <div>
              <p class="exploration-kicker">THE ART OF EXPLORATION</p>
        <h2>Beyond the Map</h2>
        <p>Choose a field site. Examine its surroundings, collect clues and uncover what the records have missed.</p>
      </div>
    </section>

    <div class="site-grid" id="siteGrid"></div>

    <section class="field-site-panel" id="fieldSitePanel" hidden>
      <div class="field-site-top">
        <button class="site-back-button" id="siteBack" type="button">← ALL FIELD SITES</button>
        <span id="siteStatus">UNSURVEYED</span>
      </div>
      <div class="field-scene" id="fieldScene">
        <div class="scene-orbit"></div>
        <div class="scene-symbol" id="sceneSymbol">♧</div>
        <div class="scene-caption" id="sceneCaption">FIELD SITE</div>
      </div>
      <div class="field-site-copy">
        <p class="exploration-kicker" id="siteSubtitle">FIELD NOTES</p>
        <h2 id="siteTitle">The Wilderness</h2>
        <p id="siteDescription"></p>
      </div>
      <div class="field-progress-wrap">
        <div class="field-progress-label"><span>INVESTIGATION</span><strong id="fieldProgressText">0 / 5</strong></div>
        <div class="field-progress-track"><span id="fieldProgressBar"></span></div>
      </div>
      <div class="investigation-grid" id="investigationGrid"></div>
      <div class="field-actions" id="fieldActions"></div>
      <div class="field-completion" id="fieldCompletion" hidden>
        <span>✧</span><strong>FIELD SITE DOCUMENTED</strong>
        <p>Its findings have been added to your expedition records.</p>
      </div>
    </section>

    <section class="journal-strip">
      <div><p class="exploration-kicker">YOUR RECORDS</p><h2>Field Journal</h2></div>
      <div class="journal-count" id="journalCount">0 ENTRIES</div>
      <div class="journal-preview" id="journalPreview">Your discoveries will appear here.</div>
      <button class="journal-open-button" id="openFieldJournal" type="button">OPEN JOURNAL ↗</button>
    </section>
    <div class="exploration-toast" id="explorationToast" role="status" aria-live="polite"></div>
    <footer class="exploration-footer"><span>THE WORLD IS LARGER THAN ITS RECORDS.</span><span>ATLAS · VERSION 0.3</span></footer>
  `;

  elements.mapScreen.insertAdjacentElement("afterend", screen);
  document.getElementById("explorationBack").addEventListener("click", returnToWorldMap);
  document.getElementById("siteBack").addEventListener("click", showSiteGrid);
  document.getElementById("openFieldJournal").addEventListener("click", openFieldJournal);
}

function openExploration(regionId) {
  if (!atlasRegions[regionId]) return;
  explorationState.regionId = regionId;
  setVisible(elements.landing, false);
  setVisible(elements.mapScreen, false);
  setVisible(document.getElementById("explorationScreen"), true);
  renderExploration();
  window.scrollTo({ top: 0, behavior: atlasSettings.reducedMotion ? "instant" : "smooth" });
}

function returnToWorldMap() {
  setVisible(document.getElementById("explorationScreen"), false);
  setVisible(elements.landing, false);
  setVisible(elements.mapScreen, true);
  loadAtlasMapSave();
  updateMapProgress();
  if (atlasMapSave.selectedRegion) selectAtlasRegion(atlasMapSave.selectedRegion, false);
  window.scrollTo({ top: 0, behavior: atlasSettings.reducedMotion ? "instant" : "smooth" });
}

function renderExploration() {
  const region = atlasRegions[explorationState.regionId];
  if (!region) return;

  document.getElementById("explorationRegionTitle").textContent = region.name.toUpperCase() + " · " + region.title.toUpperCase();
  renderSiteGrid();
  renderJournalSummary();
}

function renderSiteGrid() {
  const grid = document.getElementById("siteGrid");
  const panel = document.getElementById("fieldSitePanel");
  if (!grid || !panel) return;
  panel.hidden = true;
  grid.hidden = false;
  grid.replaceChildren();

  Object.entries(explorationSiteTypes).forEach(([type, site]) => {
    const progress = getSiteProgress(explorationState.regionId, type);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "site-card scene-" + type + (progress.completed ? " site-complete" : "");
    card.innerHTML = `
      <span class="site-card-symbol">${site.symbol}</span>
      <span class="site-card-copy"><strong>${site.name}</strong><small>${site.subtitle}</small></span>
      <span class="site-card-status">${progress.completed ? "✓ DOCUMENTED" : "ENTER SITE ↗"}</span>
    `;
    card.addEventListener("click", () => openFieldSite(type));
    grid.appendChild(card);
  });
}

function showSiteGrid() {
  renderSiteGrid();
}

function openFieldSite(type) {
  if (!explorationSiteTypes[type]) return;
  explorationState.siteType = type;
  const site = explorationSiteTypes[type];
  const region = atlasRegions[explorationState.regionId];
  const progress = getSiteProgress(explorationState.regionId, type);

  document.getElementById("siteGrid").hidden = true;
  document.getElementById("fieldSitePanel").hidden = false;
  document.getElementById("siteTitle").textContent = site.name;
  document.getElementById("siteSubtitle").textContent = region.name.toUpperCase() + " · " + site.subtitle.toUpperCase();
  document.getElementById("siteDescription").textContent = site.description;
  document.getElementById("sceneSymbol").textContent = site.symbol;
  document.getElementById("sceneCaption").textContent = site.name;
  document.getElementById("fieldScene").className = "field-scene scene-" + type;
  document.getElementById("siteStatus").textContent = progress.completed ? "DOCUMENTED" : "FIELDWORK IN PROGRESS";

  renderInvestigation();
}

function renderInvestigation() {
  const type = explorationState.siteType;
  const progress = getSiteProgress(explorationState.regionId, type);
  const clues = explorationClues[type];
  const grid = document.getElementById("investigationGrid");
  const actions = document.getElementById("fieldActions");
  grid.replaceChildren();
  actions.replaceChildren();

  clues.forEach(([name, description, journalTitle], index) => {
    const found = progress.clues.includes(index);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "investigation-card" + (found ? " investigated" : "");
    button.disabled = found;
    button.innerHTML = `
      <span class="investigation-index">0${index + 1}</span>
      <strong>${found ? "✓ " + name : name}</strong>
      <small>${found ? "RECORDED IN JOURNAL" : "INVESTIGATE ↗"}</small>
    `;
    button.addEventListener("click", () => investigateClue(index));
    grid.appendChild(button);
  });

  const puzzleButton = document.createElement("button");
  puzzleButton.type = "button";
  puzzleButton.className = "field-action-button";
  puzzleButton.textContent = progress.puzzleSolved ? "✓ SYMBOL PUZZLE SOLVED" : "✧ EXAMINE THE SYMBOLS";
  puzzleButton.disabled = progress.puzzleSolved;
  puzzleButton.addEventListener("click", openFieldPuzzle);
  actions.appendChild(puzzleButton);

  const encounterButton = document.createElement("button");
  encounterButton.type = "button";
  encounterButton.className = "field-action-button secondary";
  encounterButton.textContent = progress.encounterResolved ? "✓ ENVIRONMENT OBSERVED" : "◌ OBSERVE THE SURROUNDINGS";
  encounterButton.disabled = progress.encounterResolved;
  encounterButton.addEventListener("click", resolveFieldEncounter);
  actions.appendChild(encounterButton);

  const secretButton = document.createElement("button");
  secretButton.type = "button";
  secretButton.className = "field-action-button secondary";
  secretButton.textContent = progress.secretFound ? "✓ HIDDEN PLACE DISCOVERED" : "⌕ SEARCH FOR A HIDDEN PLACE";
  secretButton.disabled = progress.secretFound || !progress.puzzleSolved;
  secretButton.addEventListener("click", discoverSecret);
  actions.appendChild(secretButton);

  const completedCount = progress.clues.length + Number(progress.puzzleSolved) + Number(progress.encounterResolved);
  document.getElementById("fieldProgressText").textContent = completedCount + " / 5";
  document.getElementById("fieldProgressBar").style.width = (completedCount / 5 * 100) + "%";
  document.getElementById("fieldCompletion").hidden = !progress.completed;
}

function investigateClue(index) {
  const type = explorationState.siteType;
  const clue = explorationClues[type][index];
  if (!clue) return;
  const progress = getSiteProgress(explorationState.regionId, type);
  if (progress.clues.includes(index)) return;

  progress.clues.push(index);
  const entry = clue[2] + " — " + clue[1];
  addJournalEntry(entry);
  saveExploration();
  renderInvestigation();
  renderJournalSummary();
  showExplorationToast("JOURNAL UPDATED · " + clue[0].toUpperCase());

  showModal("FIELD JOURNAL UPDATED", clue[0], [
    clue[1],
    "This observation has been recorded in your field journal."
  ], [{ label: "CONTINUE EXPLORING", callback: closeModal }]);
  checkSiteCompletion();
}

function openFieldPuzzle() {
  const type = explorationState.siteType;
  const progress = getSiteProgress(explorationState.regionId, type);
  if (progress.puzzleSolved) return;

  const content = document.createElement("div");
  content.className = "symbol-puzzle";
  content.appendChild(makeParagraph("A sequence has been etched into the surface. Choose the symbol that should follow the pattern."));
  const sequence = document.createElement("div");
  sequence.className = "puzzle-sequence";
  ["☾", "❧", "✧", "?"].forEach(symbol => {
    const span = document.createElement("span");
    span.textContent = symbol;
    sequence.appendChild(span);
  });
  content.appendChild(sequence);
  content.appendChild(makeParagraph("The archive's recurring sequence is moon, leaf, star. Which symbol completes it?"));

  const choices = document.createElement("div");
  choices.className = "puzzle-choices";
  [["☾", "moon"], ["❧", "leaf"], ["✧", "star"]].forEach(([symbol, answer]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "puzzle-choice";
    button.textContent = symbol;
    button.setAttribute("aria-label", answer);
    button.addEventListener("click", () => {
      if (answer !== "star") {
        showExplorationToast("THE MECHANISM DOES NOT RESPOND. TRY AGAIN.");
        return;
      }
      progress.puzzleSolved = true;
      addJournalEntry("MECHANISM SOLVED — A repeating sequence of moon, leaf and star.");
      saveExploration();
      closeModal();
      renderInvestigation();
      renderJournalSummary();
      showExplorationToast("PUZZLE SOLVED · A PASSAGE HAS SHIFTED");
      checkSiteCompletion();
    });
    choices.appendChild(button);
  });
  content.appendChild(choices);

  showModal("ENVIRONMENTAL PUZZLE", "The Threefold Sequence", content, [
    { label: "LEAVE PUZZLE", secondary: true, callback: closeModal }
  ]);
}

function resolveFieldEncounter() {
  const progress = getSiteProgress(explorationState.regionId, explorationState.siteType);
  if (progress.encounterResolved) return;

  const type = explorationState.siteType;
  const encounters = {
    forest: ["A small animal watches from the undergrowth.", "You remain still and observe. After a moment, it disappears between the trees."],
    ruins: ["A sudden gust moves through the broken structure.", "You wait for the dust to settle and notice a narrow route behind the fallen stone."],
    settlement: ["A loose shutter moves in the wind.", "You secure the shutter and discover a weathered mark beneath it."],
    cave: ["A low rumble travels through the cavern.", "You pause in a sheltered recess until the vibrations pass."]
  };
  const encounter = encounters[type];
  progress.encounterResolved = true;
  addJournalEntry("ENVIRONMENTAL OBSERVATION — " + encounter[1]);
  saveExploration();
  renderInvestigation();
  renderJournalSummary();
     showModal("FIELD OBSERVATION", "An Unexpected Encounter", [encounter[0], encounter[1], "The observation has been added to your journal."], [
    { label: "CONTINUE", callback: closeModal }
  ]);
  checkSiteCompletion();
}

function discoverSecret() {
  const progress = getSiteProgress(explorationState.regionId, explorationState.siteType);
  if (!progress.puzzleSolved || progress.secretFound) return;

  progress.secretFound = true;
  const region = atlasRegions[explorationState.regionId];
  const site = explorationSiteTypes[explorationState.siteType];
  const discovery = region.name + " · " + site.name + " · Hidden Chamber";
  if (!explorationState.save.discoveries.includes(discovery)) {
    explorationState.save.discoveries.push(discovery);
  }
  if (!explorationState.save.inventory.includes("Uncatalogued Relic")) {
    explorationState.save.inventory.push("Uncatalogued Relic");
  }
  addJournalEntry("HIDDEN DISCOVERY — A concealed chamber was found in " + site.name.toLowerCase() + " of " + region.name + ". An uncatalogued relic has been recorded.");
  saveExploration();
  renderInvestigation();
  renderJournalSummary();
  showExplorationToast("HIDDEN DISCOVERY · RELIC RECORDED");
  showModal("HIDDEN DISCOVERY", "A Forgotten Chamber", [
    "A concealed space opens beyond the mechanism.",
    "Inside rests an uncatalogued relic. Its origin remains uncertain.",
    "The discovery has been added to your expedition inventory and journal."
  ], [{ label: "RECORD DISCOVERY", callback: closeModal }]);
  checkSiteCompletion();
}

function checkSiteCompletion() {
  const progress = getSiteProgress(explorationState.regionId, explorationState.siteType);
  if (progress.clues.length === 3 && progress.puzzleSolved && progress.encounterResolved) {
    if (!progress.completed) {
      progress.completed = true;
      addJournalEntry("FIELD SITE COMPLETE — " + explorationSiteTypes[explorationState.siteType].name + " in " + atlasRegions[explorationState.regionId].name + " has been documented.");
      saveExploration();
      renderInvestigation();
      renderJournalSummary();
      showExplorationToast("FIELD SITE DOCUMENTED");
    }
  }
}

function renderJournalSummary() {
  const count = explorationState.save.journal.length;
  const countElement = document.getElementById("journalCount");
  const preview = document.getElementById("journalPreview");
  const discoveries = document.getElementById("explorationCount");
  if (countElement) countElement.textContent = count + (count === 1 ? " ENTRY" : " ENTRIES");
  if (preview) preview.textContent = count ? explorationState.save.journal[0] : "Your discoveries will appear here.";
  if (discoveries) discoveries.textContent = explorationState.save.discoveries.length;
}

function openFieldJournal() {
  const content = document.createElement("div");
  content.className = "field-journal-list";

  if (!explorationState.save.journal.length) {
    content.appendChild(makeParagraph("No field notes have been recorded yet. Enter a field site and investigate its surroundings."));
  } else {
    explorationState.save.journal.forEach((entry, index) => {
      const item = document.createElement("article");
      item.className = "journal-entry";
      const number = document.createElement("span");
      number.textContent = "ENTRY " + String(index + 1).padStart(3, "0");
      const paragraph = makeParagraph(entry);
      item.append(number, paragraph);
      content.appendChild(item);
    });
  }

  if (explorationState.save.inventory.length) {
    const inventoryTitle = makeParagraph("EXPEDITION INVENTORY", "journal-section-title");
    content.appendChild(inventoryTitle);
    explorationState.save.inventory.forEach(item => {
      content.appendChild(makeParagraph("✧ " + item));
    });
  }

  showModal("THE FIELD JOURNAL", "Expedition Records", content, [
    { label: "CLOSE JOURNAL", callback: closeModal }
  ]);
}

/* =========================================================
   21. APPLICATION INITIALISATION
========================================================= */


function initialiseAtlas() {
  loadAtlasMapSave();
  loadExpeditionSave();
  loadSettings();
  loadExplorationSave();
  createExplorationScreen();

  applySettings();

  updateMapProgress();

  initialiseMapMarkers();
  initialiseStarfield();

  resetMapView();

  finishLoading();
}


if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initialiseAtlas,
    { once: true }
  );
} else {
  initialiseAtlas();
}


/* =========================================================
   END OF ATLAS VERSION 0.2
========================================================= */





