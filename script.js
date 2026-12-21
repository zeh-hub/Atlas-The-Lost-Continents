
// ======================================
// ATLAS: THE LOST CONTINENTS
// VERSION 0.1 — FOUNDATION
// ======================================


// 1. LOADING SCREEN

const loader = document.getElementById("loader");

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hidden");
  }, 1200);
});


// 2. STARFIELD BACKGROUND

const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");

let stars = [];
let animationFrame;
let motionEnabled = true;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;

  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createStars();
}

function createStars() {
  const count = Math.min(
    100,
    Math.floor(window.innerWidth * window.innerHeight / 6500)
  );

  stars = [];

  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.3 + 0.2,
      alpha: Math.random() * 0.65 + 0.15,
      speed: Math.random() * 0.003 + 0.001,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawStars(time = 0) {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  stars.forEach(star => {
    const twinkle = motionEnabled
      ? Math.sin(time * star.speed + star.phase) * 0.2
      : 0;

    const opacity = Math.max(
      0.08,
      Math.min(1, star.alpha + twinkle)
    );

    ctx.beginPath();
    ctx.arc(
      star.x,
      star.y,
      star.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = `rgba(211, 211, 221, ${opacity})`;
    ctx.fill();
  });

  if (motionEnabled) {
    animationFrame = requestAnimationFrame(drawStars);
  }
}

function startStarfield() {
  cancelAnimationFrame(animationFrame);
  drawStars();
}

resizeCanvas();
startStarfield();

window.addEventListener("resize", resizeCanvas);


// 3. MODAL SYSTEM

const backdrop = document.getElementById("modalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalContent = document.getElementById("modalContent");
const modalActions = document.getElementById("modalActions");

function showModal(eyebrow, title, content, actions = []) {

  modalEyebrow.textContent = eyebrow;
  modalTitle.textContent = title;
  modalContent.innerHTML = content;

  modalActions.innerHTML = "";

  actions.forEach(action => {

    const button = document.createElement("button");

    button.className = "modal-action " +
      (action.secondary ? "secondary" : "");

    button.textContent = action.label;

    button.addEventListener("click", action.callback);

    modalActions.appendChild(button);
  });

  backdrop.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  backdrop.classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("modalClose")
  .addEventListener("click", closeModal);

backdrop.addEventListener("click", event => {
  if (event.target === backdrop) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
  }
});


// 4. EXPEDITION DATA

const saveKey = "atlas_expedition_v1";

function getExpedition() {
  try {
    return JSON.parse(localStorage.getItem(saveKey)) || null;
  } catch {
    return null;
  }
}

function saveExpedition(data) {
  localStorage.setItem(saveKey, JSON.stringify(data));
}

function updateContinueButton() {
  const button = document.getElementById("continueGame");
  const save = getExpedition();

  button.style.opacity = save ? "1" : ".45";
  button.style.cursor = save ? "pointer" : "not-allowed";
}

updateContinueButton();


// 5. NEW EXPEDITION

function openIntroduction() {

  showModal(
    "THE ROYAL CARTOGRAPHICAL SOCIETY",
    "An Unwritten History",

    `<p>
      Every map tells a story.
      Every coastline preserves a memory.
      Every recorded civilization leaves something behind.
    </p>

    <p>
      For centuries, the known world has consisted of
      seven recognized regions.
    </p>

    <p>
      Yet beneath the archives of Velmora, a forbidden
      document has revealed something impossible.
    </p>

    <p>
      <strong>Five entire continents have been erased
      from history.</strong>
    </p>

    <p>
      Your name is Lyra Voss. Apprentice cartographer.
      And the latest person to discover a map that
      should not exist.
    </p>

    <p>
      Your expedition begins here.
    </p>`,

    [
      {
        label: "BEGIN PROLOGUE",
        callback: beginPrologue
      },
      {
        label: "RETURN",
        secondary: true,
        callback: closeModal
      }
    ]
  );
}

function beginPrologue() {

  const expedition = {
    player: "Lyra Voss",
    chapter: "Prologue",
    location: "Velmora",
    started: true,
    discoveries: [],
    achievements: [],
    journal: [],
    lastUpdated: new Date().toISOString()
  };

  saveExpedition(expedition);
  updateContinueButton();

  showModal(
    "EXPEDITION INITIALISED",
    "The Missing Expedition",

    `<p>
      The Royal Cartographical Society has received
      a sealed package from an expedition that vanished
      several months ago.
    </p>

    <p>
      Inside is a fragment of an unfamiliar map.
      Five coastlines. Five unfamiliar names.
      And a symbol engraved in the corner.
    </p>

    <p>
      <strong>The Meridian.</strong>
    </p>

    <p>
      Your assignment is simple:
      investigate the map, identify its origin,
      and report your findings to Magister Edric Vale.
    </p>

    <p>
      <em>End of Version 0.1 — your expedition
      has been recorded.</em>
    </p>`,

    [
      {
        label: "RETURN TO MAIN MENU",
        callback: closeModal
      }
    ]
  );
}

document.getElementById("newGame")
  .addEventListener("click", openIntroduction);


// 6. CONTINUE EXPEDITION

document.getElementById("continueGame")
  .addEventListener("click", () => {

    const save = getExpedition();

    if (!save) {
      showModal(
        "EXPEDITION RECORD",
        "No Records Found",
        "<p>No expedition has been recorded yet.</p>",
        [
          {
            label: "UNDERSTOOD",
            callback: closeModal
          }
        ]
      );
      return;
    }

    showModal(
      "YOUR EXPEDITION",
      "Welcome Back, Lyra",

      `<p>
        <strong>Current chapter:</strong> ${save.chapter}
      </p>

      <p>
        <strong>Current location:</strong> ${save.location}
      </p>

      <p>
        <strong>Expedition status:</strong> Active
      </p>

      <p>
        Your latest expedition record has been recovered.
        New adventures will become available as
        development progresses.
      </p>`,

      [
        {
          label: "RETURN",
          callback: closeModal
        }
      ]
    );
  });


// 7. THE ARCHIVE

document.getElementById("journalButton")
  .addEventListener("click", () => {

    const save = getExpedition();

    showModal(
      "THE ROYAL ARCHIVES",
      "The Atlas Journal",

      `<p>
        <strong>GEOGRAPHY</strong><br>
        Seven known regions. Five unconfirmed continents.
      </p>

      <p>
        <strong>CIVILIZATIONS</strong><br>
        Records of the Aurelian Concord remain incomplete.
      </p>

      <p>
        <strong>THE MERIDIAN</strong><br>
        An unexplained phenomenon connecting
        the geography of Elarion.
      </p>

      <p>
        <strong>EXPEDITION RECORD</strong><br>
        ${save ? "Prologue recorded." : "No expedition recorded."}
      </p>

      <p>
        Further journal entries will unlock
        through exploration.
      </p>`,

      [
        {
          label: "CLOSE ARCHIVE",
          callback: closeModal
        }
      ]
    );
  });


// 8. SETTINGS

document.getElementById("settingsButton")
  .addEventListener("click", () => {

    showModal(
      "CONFIGURATION",
      "Expedition Settings",

      `<p>
        Adjust the visual experience of your expedition.
      </p>

      <p>
        <strong>Ambient animations:</strong>
        <span id="motionStatus">
          ${motionEnabled ? "Enabled" : "Disabled"}
        </span>
      </p>

      <p>
        <strong>Display:</strong> Responsive
      </p>

      <p>
        <strong>Graphics:</strong> Browser-rendered
      </p>`,

      [
        {
          label: motionEnabled
            ? "REDUCE MOTION"
            : "ENABLE MOTION",

          callback: toggleMotion
        },
        {
          label: "CLOSE",
          secondary: true,
          callback: closeModal
        }
      ]
    );
  });

function toggleMotion() {

  motionEnabled = !motionEnabled;

  document.body.classList.toggle(
    "reduced-motion",
    !motionEnabled
  );

  if (motionEnabled) {
    startStarfield();
  } else {
    cancelAnimationFrame(animationFrame);
    drawStars();
  }

  document.getElementById("settingsButton").click();
}


// 9. CREDITS

document.getElementById("creditsButton")
  .addEventListener("click", () => {

    showModal(
      "THE MAKING OF ATLAS",
      "A World Unwritten",

      `<p>
        <strong>ATLAS: THE LOST CONTINENTS</strong>
      </p>

      <p>
        An original interactive fantasy adventure
        created with HTML, CSS and JavaScript.
      </p>

      <p>
        Built around exploration, geographical
        discovery, forgotten civilizations and
        the mysteries of the Meridian.
      </p>

      <p>
        <em>Version 0.1 — The Foundation.</em>
      </p>`,

      [
        {
          label: "RETURN",
          callback: closeModal
        }
      ]
    );
  });


// 10. INITIALISE

document.body.classList.toggle(
  "reduced-motion",
  !motionEnabled
);

console.log("ATLAS: THE LOST CONTINENTS");
console.log("Version 0.1 — Foundation loaded.");
console.log("The expedition awaits.");
