// Shared slide show controls: Previous/Next buttons, arrow keys, swipe,
// full screen, and #N links to a specific slide.
const show = document.querySelector(".slideshow");
const slides = [...show.querySelectorAll(".slide")];
const counter = show.querySelector(".counter");
const prev = show.querySelector(".prev"), next = show.querySelector(".next");
let current = 0;

function go(n) {
  current = Math.max(0, Math.min(slides.length - 1, n));
  slides.forEach((s, i) => { s.hidden = i !== current; s.classList.toggle("active", i === current); });
  counter.textContent = `Slide ${current + 1} of ${slides.length}`;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  const ahead = slides[current + 1]?.querySelector("img");   // preload the next slide
  if (ahead) ahead.loading = "eager";
  history.replaceState(null, "", `#${current + 1}`);
}

prev.addEventListener("click", () => go(current - 1));
next.addEventListener("click", () => go(current + 1));
document.addEventListener("keydown", e => {
  if (e.target.closest("summary, input, textarea")) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(current + 1); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(current - 1); }
  else if (e.key === "Home") go(0);
  else if (e.key === "End") go(slides.length - 1);
});

let startX = null;
show.querySelector(".slides").addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
show.querySelector(".slides").addEventListener("touchend", e => {
  if (startX === null) return;
  const dx = e.changedTouches[0].clientX - startX;
  startX = null;
  if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
});

const fsBtn = show.querySelector(".fullscreen");
if (!show.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : show.requestFullscreen());
document.addEventListener("fullscreenchange", () => {
  fsBtn.textContent = document.fullscreenElement ? "✕ Exit full screen" : "⛶ Full screen";
});

const fromHash = () => go((parseInt(location.hash.slice(1), 10) || 1) - 1);
window.addEventListener("hashchange", fromHash);
fromHash();
