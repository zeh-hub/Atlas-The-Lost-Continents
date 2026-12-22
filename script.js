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
    surveyButton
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

  const rawIndex = anomalyElement.dataset.anomaly;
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
   21. APPLICATION INITIALISATION
========================================================= */

function initialiseAtlas() {
  loadAtlasMapSave();
  loadExpeditionSave();
  loadSettings();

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

