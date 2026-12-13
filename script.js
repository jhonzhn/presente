"use strict";
const music = document.querySelector("#music");
const musicGestures = new AbortController();

function startMusic() {
  music.play().catch(() => {
    // The next user gesture can unlock playback when autoplay is restricted.
  });
}
for (const gesture of ["pointerup", "click", "keydown"]) {
  document.addEventListener(gesture, startMusic, { capture: true, signal: musicGestures.signal });
}
music.addEventListener("playing", () => musicGestures.abort(), { once: true });
startMusic();

const view = document.querySelector(".viewport");
const world = document.querySelector(".world");
const cameraPoses = document.querySelectorAll(".camera-pose");
const lock = document.querySelector(".lock");
const envelope = document.querySelector(".envelope");
const dialog = document.querySelector("dialog");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const message = document.querySelector("#message");
const dedication = message.textContent;
function prepareSurprise() {
  const bouquet = document.createDocumentFragment();
  const colors = [["#f5a7bd","#972e55"],["#ffd2db","#d45c82"],["#f5b6cc","#bc476d"],["#fff1cc","#d8b583"]];

  for (let n = 0; n < 21; n++) {
    const stem = document.createElement("span");
    stem.className = "stem";
    const radius = Math.sqrt(n / 20);
    stem.style.setProperty("--start", (0.62 + (n % 7) * 0.095) + "s");
    stem.style.setProperty("--angle", n * 137.5 + "deg");
    stem.style.setProperty("--tilt", radius * 35 + "deg");
    stem.style.setProperty("--height", (165 - radius * 22 + 5 * Math.sin(n * 2)) + "px");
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
  const fountain = document.createDocumentFragment();
  for (let n = 0; n < 18; n++) {
    const heart = document.createElement("i");
    const angle = n * Math.PI * 2 / 18;
    const spread = 58 + (n % 4) * 15;
    const foreground = n === 2 || n === 8 || n === 14;
    heart.classList.toggle("near-heart", foreground);
    heart.textContent = "♥";
    heart.style.setProperty("--x", (foreground ? (n === 8 ? -106 : 108) : Math.cos(angle) * spread) + "px");
    heart.style.setProperty("--z", (foreground ? 98 : -48 - Math.abs(Math.sin(angle)) * 60) + "px");
    heart.style.setProperty("--rise", -(120 + (n % 5) * 17) + "px");
    heart.style.setProperty("--size", (foreground ? 28 : 9 + n % 4 * 2) + "px");
    heart.style.setProperty("--start", (1.15 + n * .18) + "s");
    fountain.appendChild(heart);
  }
  return { bouquet, fountain };
}

let preparedSurprise;
let idleTask;
if ("requestIdleCallback" in window) {
  idleTask = window.requestIdleCallback(() => {
    preparedSurprise = prepareSurprise();
    idleTask = undefined;
  });
}

const dust = document.querySelector(".dust");
const ambience = document.querySelector(".ambience");
const dustCount = matchMedia("(pointer: coarse)").matches ? 24 : 38;
for (let n = 0; n < dustCount; n++) {
  const speck = document.createElement("i");
  const kind = ["petal", "heart", "bokeh", "glint", "glint", "glint"][n % 6];
  speck.className = kind;
  if (kind === "heart") speck.textContent = "♥";
  const duration = (kind === "glint" ? 24 : 13) + Math.random() * 12;
  speck.style.setProperty("--x", Math.random() * 100 + "%");
  speck.style.setProperty("--y", Math.random() * 100 + "%");
  speck.style.setProperty("--size", (kind === "glint" ? 1 + Math.random() * 2 : 5 + Math.random() * 10) + "px");
  speck.style.setProperty("--duration", duration + "s");
  speck.style.setProperty("--delay", -Math.random() * duration + "s");
  speck.style.setProperty("--drift", (Math.random() - .5) * 110 + "px");
  if (kind === "heart" || kind === "glint") {
    // Distribute each kind independently so both surround the box on every side.
    const angle = n * 2.39996;
    const radius = (kind === "heart" ? 148 : 178) + Math.random() * 85;
    speck.style.setProperty("--px", Math.cos(angle) * radius + "px");
    speck.style.setProperty("--pz", Math.sin(angle) * radius + "px");
    speck.style.setProperty("--py", (-170 + Math.random() * 254) + "px");
    speck.style.setProperty("--turn", Math.round(angle * 180 / Math.PI) + "deg");
    ambience.appendChild(speck);
  } else {
    dust.appendChild(speck);
  }
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
let yaw, pitch, zoom;
let intro;
let pedestalIntro;
let cameraFrame = null;
function stopIntro() {
  if (!intro) return;
  // Sample the same easing as the compositor to take over at the visible angle.
  const progress = clamp((intro.currentTime ?? 0) / 1500, 0, 1);
  const eased = 1 - (1 - progress) ** 3;
  yaw = -24 * eased;
  pitch = -10 - 6 * eased;
  intro.cancel();
  pedestalIntro.cancel();
  intro = null;
  renderCamera();
}
// Project the square opening onto the parallel tissue plane. Only this
// rectangle is visible over the rim, regardless of CSS face sorting.
const tissue = document.querySelector(".tissue");
let viewportHeight = view.clientHeight;
function clipTissue() {
  const tilt = pitch * Math.PI / 180;
  const turn = yaw * Math.PI / 180;
  // Inverse of the .world transform, with the eye at .camera's perspective origin.
  const screenY = (-viewportHeight * .05 - 32) / zoom;
  const eyeY = 54 + screenY * Math.cos(tilt) + 840 * Math.sin(tilt);
  if (eyeY >= 0) {
    tissue.style.clipPath = "inset(50%)";
    return;
  }
  const depth = 840 * Math.cos(tilt) - screenY * Math.sin(tilt);
  const eyeX = -depth * Math.sin(turn);
  const eyeZ = depth * Math.cos(turn);
  const slope = (108 * .38) / -eyeY;
  // Half-width of the opening is 61px. Local tissue Y points toward +Z.
  const edge = distance => clamp((distance - 61) * slope, 0, 122);
  tissue.style.clipPath = 'inset(' + [edge(-eyeZ), edge(eyeX), edge(eyeZ), edge(-eyeX)]
    .map(value => value.toFixed(2) + 'px').join(' ') + ')';
}
new ResizeObserver(([entry]) => {
  viewportHeight = entry.contentRect.height;
  if (!lock.hidden) return;
  renderCamera();
}).observe(view);
function renderCamera() {
  pitch = clamp(pitch, -70, -3);
  zoom = clamp(zoom, .65, 1.8);
  if (cameraFrame !== null) return;
  cameraFrame = requestAnimationFrame(() => {
    const transform = `scale(${zoom}) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
    for (const pose of cameraPoses) pose.style.transform = transform;
    if (lock.hidden) clipTissue();
    cameraFrame = null;
  });
}
function resetCamera() {
  yaw = -24;
  pitch = -16;
  zoom = 1.18;
  renderCamera();
}
resetCamera();
if (!reduced.matches && world.animate) {
  const keyframes = [
    { transform: "scale(1.18) rotateX(-10deg) rotateY(0deg)" },
    { transform: "scale(1.18) rotateX(-16deg) rotateY(-24deg)" }
  ];
  const timing = { duration: 1500, easing: "cubic-bezier(.333333,1,.666667,1)" };
  intro = world.animate(keyframes, timing);
  pedestalIntro = document.querySelector(".pedestal-layer .camera-pose").animate(keyframes, timing);
  intro.onfinish = () => { intro = null; };
}
view.addEventListener("wheel", event => {
  stopIntro();
  event.preventDefault();
  zoom *= Math.exp(-clamp(event.deltaY, -150, 150) * .002);
  renderCamera();
}, { passive: false });
view.addEventListener("keydown", event => {
  stopIntro();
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
  stopIntro();
  if (!pointers.size) {
    dragged = false;
    view.classList.add("handling");
  }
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
  view.addEventListener(name, event => {
    pointers.delete(event.pointerId);
    if (!pointers.size) view.classList.remove("handling");
  });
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
    if (idleTask !== undefined) window.cancelIdleCallback(idleTask);
    const { bouquet, fountain } = preparedSurprise ?? prepareSurprise();
    document.querySelector(".bouquet").appendChild(bouquet);
    document.querySelector(".heart-fountain").appendChild(fountain);
    preparedSurprise = undefined;
    // Establish the closed bud styles before starting their growth transitions.
    void world.offsetWidth;
    world.classList.add("open");
    lock.hidden = true;
    clipTissue();
    setTimeout(() => {
      state = "open";
      envelope.hidden = false;
      if (document.activeElement === document.body) envelope.focus({preventScroll:true});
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
