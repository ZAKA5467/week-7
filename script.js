// ===========================
// DATA + LOCALSTORAGE
// ===========================
let age = parseInt(localStorage.getItem("age")) || 0;
let hunger = parseFloat(localStorage.getItem("hunger")) || 100;
let energy = parseFloat(localStorage.getItem("energy")) || 100;
let alive = localStorage.getItem("alive") !== "false";

// OUTFITS
let currentOutfit = localStorage.getItem("outfit") || "outfit1";

const outfits = {
  outfit1: "../fotos/batmanfit.gif",
  outfit2: "../fotos/flashfit.gif",
  outfit3: "../fotos/monkey.gif",
  outfit4: "../fotos/jokerfit.gif",
  outfit5: "../fotos/base.gif",
  outfit6: "../fotos/shenronfit.gif"
}

// ELEMENTS
const pet = document.getElementById("pet");
const hungerBar = document.getElementById("hunger");
const energyBar = document.getElementById("energy");
const ageText = document.getElementById("age");
const stageText = document.getElementById("stage");
const statusText = document.getElementById("status");

const feedSound = document.getElementById("feedSound");
const sleepSound = document.getElementById("sleepSound");
const bgMusic = document.getElementById("bgMusic");

const closetOverlay = document.getElementById("closetOverlay");
const openClosetBtn = document.getElementById("openClosetBtn");

// ===========================
// ACHTERGRONDMUZIEK
// ===========================
document.addEventListener("click", () => {
  bgMusic.volume = 0.25;
  bgMusic.play().catch(()=>{});
}, { once:true });

// ===========================
// STAGES
// ===========================
function getStage() {
  if (age < 2) return "Monkey Egg";
  if (age < 8) return "Baby Monkey";
  if (age < 20) return "Kid Monkey";
  if (age < 40) return "Young Monkey";
  return "Adult Monkey";
}


function applyOutfit() {
  pet.src = outfits[currentOutfit];
}

function changeOutfit(outfitName) {
  if (!outfits[outfitName]) return;
  currentOutfit = outfitName;
  localStorage.setItem("outfit", outfitName);
  applyOutfit();
}


function updateUI() {
  hunger = Math.max(0, Math.min(100, hunger));
  energy = Math.max(0, Math.min(100, energy));
  hungerBar.style.width = hunger + "%";
  energyBar.style.width = energy + "%";
  ageText.innerText = age;
  stageText.innerText = getStage();
}

function gameTick() {
  if (!alive) return;
  age++;
  hunger -= 0.5;
  energy -= 0.5;

  if (hunger <= 0 || energy <= 0) {
    alive = false;
    statusText.innerText = "💀 Your monkey died...";
    localStorage.setItem("alive", false);
    return;
  }

  localStorage.setItem("age", age);
  localStorage.setItem("hunger", hunger);
  localStorage.setItem("energy", energy);

  updateUI();
}


function feed() {
  if (!alive) return;
  hunger = Math.min(100, hunger + 20);
  feedSound.currentTime = 0;
  feedSound.play();
  updateUI();
}

function sleep() {
  if (!alive) return;
  energy = Math.min(100, energy + 20);
  sleepSound.currentTime = 0;
  sleepSound.play();
  updateUI();
}


function resetGame() {
  localStorage.clear();
  location.reload();
}

async function talk() {
  if (!alive) return;

  const input = document.getElementById("chatInput");
  const chatText = document.getElementById("chatText");
  const message = input.value.trim();
  if (!message) return;

  chatText.innerText = "🐒 Thinking...";

  try {
    const res = await fetch("http://localhost:3000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        stats: { hunger, energy, age, stage: getStage(), outfit: currentOutfit }
      })
    });
    const data = await res.json();
    chatText.innerText = data.reply;
  } catch {
    chatText.innerText = "⚠️ AI server not connected.";
  }

  input.value = "";
}

openClosetBtn.addEventListener("click", () => {
  closetOverlay.style.display = "flex";
});

function closeCloset() {
  closetOverlay.style.display = "none";
}


applyOutfit();
updateUI();
setInterval(gameTick, 4000);
