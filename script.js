"use strict";
const view = document.querySelector(".viewport");
const world = document.querySelector(".world");
const lock = document.querySelector(".lock");
const envelope = document.querySelector(".envelope");
const dialog = document.querySelector("dialog");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const message = document.querySelector("#message");
const dedication = message.textContent;
function createSurprise() {
  const bouquet = document.querySelector(".bouquet");
  const colors = [["#ffc7d9","#ce577c"],["#ffd7b5","#dc8f88"],["#e3c3ea","#a677b2"]];

  for (let n = 0; n < 21; n++) {
    const stem = document.createElement("span");
    stem.className = "stem";
    const radius = Math.sqrt(n / 20);
    stem.style.setProperty("--start", (0.62 + (n % 7) * 0.095) + "s");
    stem.style.setProperty("--angle", n * 137.5 + "deg");
    stem.style.setProperty("--tilt", radius * 30 + "deg");
    stem.style.setProperty("--height", (123 - radius * 18 + 5 * Math.sin(n * 2)) + "px");
    const [rim, color] = colors[n % colors.length];
    stem.style.setProperty("--rim", rim);
    stem.style.setProperty("--color", color);
    const bud = document.createElement("span");
    bud.className = "bud";
    for (let side = 0; side < 6; side++) {
      const petal = document.createElement("i");
      petal.style.setProperty("--petal", side * 60 + "deg");
      bud.appendChild(petal);
    }
    stem.appendChild(bud);
    bouquet.appendChild(stem);
  }
  const fountain = document.querySelector(".heart-fountain");
  for (let n = 0; n < 18; n++) {
    const heart = document.createElement("i");
    const angle = n * Math.PI * 2 / 18;
    const spread = 58 + (n % 4) * 15;
    heart.textContent = "♥";
    heart.style.setProperty("--x", Math.cos(angle) * spread + "px");
    heart.style.setProperty("--z", Math.sin(angle) * spread + "px");
    heart.style.setProperty("--rise", -(120 + (n % 5) * 17) + "px");
    heart.style.setProperty("--size", (12 + n % 4 * 3) + "px");
    heart.style.setProperty("--start", (1.15 + n * .18) + "s");
    fountain.appendChild(heart);
  }
}

const dust = document.querySelector(".dust");
for (let n = 0; n < 72; n++) {
  const speck = document.createElement("i");
  const kind = n < 12 ? "petal" : n < 20 ? "heart" : n < 32 ? "bokeh" : "glint";
  speck.className = kind;
  if (kind === "heart") speck.textContent = "♥";
  const duration = (kind === "glint" ? 24 : 13) + Math.random() * 12;
  speck.style.setProperty("--x", Math.random() * 100 + "%");
  speck.style.setProperty("--y", Math.random() * 100 + "%");
  speck.style.setProperty("--size", (kind === "glint" ? 1 + Math.random() * 2 : 5 + Math.random() * 10) + "px");
  speck.style.setProperty("--duration", duration + "s");
  speck.style.setProperty("--delay", -Math.random() * duration + "s");
  speck.style.setProperty("--drift", (Math.random() - .5) * 110 + "px");
  dust.appendChild(speck);
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
let yaw, pitch, zoom;
let cameraFrame = null;
function renderCamera() {
  pitch = clamp(pitch, -70, -3);
  zoom = clamp(zoom, .65, 1.8);
  if (cameraFrame !== null) return;
  cameraFrame = requestAnimationFrame(() => {
    world.style.transform = `scale(${zoom}) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
    cameraFrame = null;
  });
}
function resetCamera() {
  yaw = -24;
  pitch = -16;
  zoom = 1;
  renderCamera();
}
resetCamera();
view.addEventListener("wheel", event => {
  event.preventDefault();
  zoom *= Math.exp(-clamp(event.deltaY, -150, 150) * .002);
  renderCamera();
}, { passive: false });
view.addEventListener("keydown", event => {
  switch (event.key) {
    case "ArrowLeft": yaw -= 8; break;
    case "ArrowRight": yaw += 8; break;
    case "ArrowUp": pitch -= 5; break;
    case "ArrowDown": pitch += 5; break;
    case "+": case "=": zoom *= 1.1; break;
    case "-": zoom /= 1.1; break;
    case "Home": resetCamera(); break;
    default: return;
  }
  event.preventDefault();
  renderCamera();
});

const pointers = new Map();
let dragged = false;
function fingerDistance() {
  const [a,b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
view.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  if (!pointers.size) dragged = false;
  const x = event.clientX, y = event.clientY;
  pointers.set(event.pointerId, { x, y, startX:x, startY:y });
  event.target.setPointerCapture(event.pointerId);
  if (pointers.size > 1) dragged = true;
});
view.addEventListener("pointermove", event => {
  const point = pointers.get(event.pointerId);
  if (!point) return;
  const previous = pointers.size === 2 ? fingerDistance() : 0;
  const dx = event.clientX - point.x, dy = event.clientY - point.y;
  point.x = event.clientX;
  point.y = event.clientY;
  if (previous > 0) zoom *= fingerDistance() / previous;
  if (pointers.size === 1) {
    if (Math.hypot(point.x - point.startX, point.y - point.startY) > 4) dragged = true;
    if (dragged) { yaw += dx * .45; pitch -= dy * .28; }
  }
  renderCamera();
});
for (const name of ["pointerup","pointercancel","lostpointercapture"]) {
  view.addEventListener(name, event => pointers.delete(event.pointerId));
}
view.addEventListener("click", event => {
  if (dragged && event.detail) { event.preventDefault(); event.stopPropagation(); }
}, true);

let state = "closed";
let writer;
function interact() {
  if (state === "opening") return;
  if (state === "closed") {
    state = "opening";
    createSurprise();
    // Establish the closed bud styles before starting their growth transitions.
    void world.offsetWidth;
    world.classList.add("open");
    lock.hidden = true;
    setTimeout(() => {
      state = "open";
      envelope.hidden = false;
    }, reduced.matches ? 0 : 3250);
    return;
  }
  if (dialog.open) return;
  dialog.showModal();
  if (reduced.matches) return;
  let end = 0;
  message.setAttribute("aria-label", dedication);
  message.textContent = "";
  writer = setInterval(() => {
    end += 2;
    message.textContent = dedication.slice(0, end);
    if (end >= dedication.length) clearInterval(writer);
  }, 22);
}
dialog.addEventListener("close", () => {
  clearInterval(writer);
  message.textContent = dedication;
});
world.addEventListener("click", event => {
  if (event.target.closest(".lock, .envelope") ||
      (state === "closed" && event.target.closest(".wall, .hinge"))) interact();
});
