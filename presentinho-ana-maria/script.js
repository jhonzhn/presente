// Personalize esta data com o dia em que vocês se conheceram (AAAA-MM-DD).
// Exemplo: const conhecemosEm = "2026-10-20";
const conhecemosEm = ""; // deixe vazio até definir a data

const openLetter = document.getElementById("openLetter");
const letterCard = document.getElementById("letterCard");
openLetter.addEventListener("click", () => {
  letterCard.scrollIntoView({ behavior: "smooth", block: "center" });
  letterCard.animate(
    [{ transform: "translateY(8px)", boxShadow: "0 0 0 rgba(181,91,133,0)" },
     { transform: "translateY(0)", boxShadow: "0 18px 55px rgba(181,91,133,.16)" }],
    { duration: 700, easing: "ease-out" }
  );
});

const music = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");
musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicToggle.textContent = "♫ pausar musiquinha";
      musicToggle.setAttribute("aria-pressed", "true");
    } catch {
      musicToggle.textContent = "adicione music.mp3 primeiro ♡";
    }
  } else {
    music.pause();
    musicToggle.textContent = "♫ tocar musiquinha";
    musicToggle.setAttribute("aria-pressed", "false");
  }
});

const daysCount = document.getElementById("daysCount");
const counterLabel = document.getElementById("counterLabel");
if (conhecemosEm && /^\d{4}-\d{2}-\d{2}$/.test(conhecemosEm)) {
  const start = new Date(`${conhecemosEm}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!Number.isNaN(start.getTime()) && start <= today) {
    const days = Math.floor((today - start) / 86400000);
    daysCount.textContent = days;
    counterLabel.textContent = days === 1 ? "dia desde que nos conhecemos" : "dias desde que nos conhecemos";
  } else {
    daysCount.textContent = "♡";
    counterLabel.textContent = "coloque a data em que vocês se conheceram";
  }
} else {
  daysCount.textContent = "♡";
  counterLabel.textContent = "coloque a data em que vocês se conheceram";
}

const gameBoard = document.getElementById("gameBoard");
const gameStatus = document.getElementById("gameStatus");
const resetGame = document.getElementById("resetGame");
let foundFlowers = new Set();
let flowerLocations = [];
const tiles = ["🌷", "🌸", "🌼", "♡", "✿", "♡", "🌷", "❀", "♡"];

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
function setupGame() {
  foundFlowers = new Set();
  flowerLocations = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3);
  gameBoard.innerHTML = "";
  tiles.forEach((_, index) => {
    const button = document.createElement("button");
    button.className = "flower-tile";
    button.type = "button";
    button.textContent = "？";
    button.setAttribute("aria-label", `Flor escondida ${index + 1}`);
    button.addEventListener("click", () => {
      if (button.disabled) return;
      if (flowerLocations.includes(index)) {
        button.textContent = "🌸";
        button.classList.add("found");
        button.disabled = true;
        foundFlowers.add(index);
        gameStatus.textContent = foundFlowers.size === 3
          ? "Você encontrou todas! Você desbloqueou um sorriso? 💗"
          : `Boa! Você encontrou ${foundFlowers.size} de 3 florzinhas 🌷`;
        if (foundFlowers.size === 3) showerPetals(18);
      } else {
        button.textContent = "♡";
        button.disabled = true;
        gameStatus.textContent = `Quase! Você encontrou ${foundFlowers.size} de 3 florzinhas 🌷`;
      }
    });
    gameBoard.appendChild(button);
  });
  gameStatus.textContent = "Você encontrou 0 de 3 florzinhas 🌷";
}
resetGame.addEventListener("click", setupGame);
setupGame();

const surpriseBtn = document.getElementById("surpriseBtn");
const secretMessage = document.getElementById("secretMessage");
surpriseBtn.addEventListener("click", () => {
  secretMessage.hidden = false;
  surpriseBtn.textContent = "surpresa desbloqueada ♡";
  surpriseBtn.disabled = true;
  showerPetals(24);
});

function showerPetals(amount = 12) {
  const symbols = ["♡", "✿", "❀", "♥"];
  for (let i = 0; i < amount; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.animationDuration = `${3 + Math.random() * 3}s`;
    petal.style.fontSize = `${12 + Math.random() * 18}px`;
    document.body.appendChild(petal);
    setTimeout(() => petal.remove(), 6500);
  }
}
// Uma chuva discreta de corações ao entrar, sem atrapalhar a leitura.
setTimeout(() => showerPetals(8), 900);
