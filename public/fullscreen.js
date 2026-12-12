// Adds a "Full screen" button to the right end of the navbar on game pages.
// Include with <script src="../../fullscreen.js" defer></script>.
(() => {
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const current = () => document.fullscreenElement || document.webkitFullscreenElement;
  const list = document.querySelector(".navbar ol");
  if (!request || !list) return;   // e.g. iPhone Safari can't make a page full screen

  const style = document.createElement("style");
  style.textContent = `
    .navbar li.fs-item { margin-left: auto; }
    .navbar li + li.fs-item::before { content: none; }
    .fs-btn { font: inherit; font-size: 1rem; color: #fff; background: rgba(255,255,255,.12);
      border: 2px solid rgba(255,255,255,.7); border-radius: 10px; padding: .3rem .8rem; cursor: pointer; white-space: nowrap; }
    .fs-btn:hover { background: rgba(255,255,255,.25); }
    .fs-btn:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
    @media (max-width: 480px) { .fs-btn { font-size: .9rem; padding: .25rem .6rem; } }`;
  document.head.append(style);

  const li = document.createElement("li");
  li.className = "fs-item";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "fs-btn";
  li.append(btn);
  list.append(li);

  const update = () => { btn.textContent = current() ? "✕ Exit full screen" : "⛶ Full screen"; };
  // Keep the keyboard focus (e.g. in a guess box) where it was when clicking with the mouse.
  btn.addEventListener("mousedown", e => e.preventDefault());
  btn.addEventListener("click", () => current() ? exit.call(document) : request.call(root));
  document.addEventListener("fullscreenchange", update);
  document.addEventListener("webkitfullscreenchange", update);
  update();
})();
