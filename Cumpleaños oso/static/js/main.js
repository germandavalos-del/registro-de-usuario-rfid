const body = document.body;
const intro = document.getElementById("intro");
const openCardBtn = document.getElementById("openCard");
const celebrateBtn = document.getElementById("celebrate");
const toggleBtn = document.getElementById("toggleMessage");
const message = document.getElementById("message");
const music = document.getElementById("bgMusic");
const stormCanvas = document.getElementById("stormCanvas");
const colors = ["#d3162b", "#ff3c4f", "#ff9aa5", "#ffffff", "#0b0b0b"];
let lightningTimer = null;
let stormCtx = null;

function initStormCanvas() {
  if (!stormCanvas) return;
  stormCtx = stormCanvas.getContext("2d");
  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    stormCanvas.width = Math.floor(window.innerWidth * ratio);
    stormCanvas.height = Math.floor(window.innerHeight * ratio);
    stormCanvas.style.width = `${window.innerWidth}px`;
    stormCanvas.style.height = `${window.innerHeight}px`;
    if (stormCtx) stormCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);
}

function drawLightningBranch(x, y, angle, length, depth) {
  if (!stormCtx || depth <= 0) return;
  const segments = 6 + Math.floor(Math.random() * 4);
  let cx = x;
  let cy = y;
  let a = angle;

  for (let i = 0; i < segments; i += 1) {
    const step = length / segments;
    a += (Math.random() - 0.5) * 0.55;
    const nx = cx + Math.cos(a) * step;
    const ny = cy + Math.sin(a) * step;
    stormCtx.lineTo(nx, ny);
    cx = nx;
    cy = ny;

    if (Math.random() < 0.2 && depth > 1) {
      stormCtx.moveTo(cx, cy);
      drawLightningBranch(cx, cy, a + (Math.random() > 0.5 ? 0.7 : -0.7), step * 2.4, depth - 1);
      stormCtx.moveTo(cx, cy);
    }
  }
}

function drawLightningStrike() {
  if (!stormCtx || !stormCanvas) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  stormCtx.clearRect(0, 0, w, h);
  const startX = Math.random() * w;

  stormCtx.beginPath();
  stormCtx.moveTo(startX, -10);
  drawLightningBranch(startX, -10, Math.PI / 2, h * 0.95, 3);

  stormCtx.strokeStyle = "rgba(220, 242, 255, 0.95)";
  stormCtx.lineWidth = 2.6;
  stormCtx.shadowBlur = 16;
  stormCtx.shadowColor = "rgba(180, 230, 255, 0.95)";
  stormCtx.stroke();

  stormCtx.strokeStyle = "rgba(255, 255, 255, 0.98)";
  stormCtx.lineWidth = 1.2;
  stormCtx.shadowBlur = 24;
  stormCtx.stroke();

  setTimeout(() => {
    if (stormCtx) stormCtx.clearRect(0, 0, w, h);
  }, 120);
}

function loadPhotoSlots() {
  const slots = document.querySelectorAll(".photo-slot[data-photo]");
  slots.forEach((slot) => {
    const filename = slot.getAttribute("data-photo");
    if (!filename) return;

    const img = new Image();
    img.onload = () => {
      slot.style.backgroundImage = `url("${filename}")`;
      slot.classList.add("has-photo");
    };
    img.onerror = () => {
      slot.classList.remove("has-photo");
    };
    img.src = filename;
  });
}

function ensureDmcLayers() {
  if (!document.querySelector(".blood-vignette")) {
    const vignette = document.createElement("div");
    vignette.className = "blood-vignette";
    document.body.appendChild(vignette);
  }

  if (!document.querySelector(".dmc-flash")) {
    const flash = document.createElement("div");
    flash.className = "dmc-flash";
    document.body.appendChild(flash);
  }

  if (!document.querySelector(".dmc-slash")) {
    const slash = document.createElement("div");
    slash.className = "dmc-slash";
    document.body.appendChild(slash);
  }
}

function playDmcImpact() {
  body.classList.remove("dmc-impact");
  void body.offsetWidth;
  body.classList.add("dmc-impact");
  setTimeout(() => body.classList.remove("dmc-impact"), 420);
}

async function playMusicFromOpenButton() {
  if (!music) return false;
  music.muted = false;
  music.volume = 0.9;

  try {
    await music.play();
    return true;
  } catch (error) {
    console.log("No se pudo reproducir música automáticamente:", error);
    return false;
  }
}

function triggerLightningNow() {
  if (!intro || body.classList.contains("show-card")) return;
  drawLightningStrike();
  intro.classList.remove("trigger-lightning");
  void intro.offsetWidth;
  intro.classList.add("trigger-lightning");
  setTimeout(() => intro.classList.remove("trigger-lightning"), 360);
}

function scheduleIntroLightning() {
  if (!intro || body.classList.contains("show-card")) return;
  const nextDelay = 900 + Math.random() * 2100;
  lightningTimer = setTimeout(() => {
    triggerLightningNow();
    scheduleIntroLightning();
  }, nextDelay);
}

function throwConfetti(total = 100) {
  for (let i = 0; i < total; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${2.6 + Math.random() * 1.8}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    piece.style.borderRadius = Math.random() > 0.5 ? "2px" : "50%";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 5000);
  }
}

async function openCardExperience() {
  if (lightningTimer) {
    clearTimeout(lightningTimer);
    lightningTimer = null;
  }

  if (intro) {
    intro.classList.remove("trigger-lightning");
  }

  playDmcImpact();
  body.classList.add("show-card");
  throwConfetti(120);
  await playMusicFromOpenButton();
}

ensureDmcLayers();
initStormCanvas();
loadPhotoSlots();
scheduleIntroLightning();
openCardBtn.addEventListener("click", openCardExperience);
celebrateBtn.addEventListener("click", () => throwConfetti(120));

toggleBtn.addEventListener("click", () => {
  message.classList.toggle("show");
  toggleBtn.textContent = message.classList.contains("show")
    ? "Ocultar dedicatoria"
    : "Mostrar dedicatoria";
});
