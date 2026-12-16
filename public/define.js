// Definitions from the free online dictionary at dictionaryapi.dev, shown in a tooltip.
// Include with <script src="../../define.js"></script>, then call
//   defineOnHover(element, "word or phrase")
// to show that word's definition when the pointer or keyboard focus rests on the element for
// a second (SHOW_DELAY), or right away when it's tapped.
// defineOnHover(element, text, { mask: "SECRET" }) blanks out SECRET wherever it appears in the
// definition (for games where that word is the hidden answer).
(() => {
  const API = "https://api.dictionaryapi.dev/api/v2/entries/en/";
  const SHOW_DELAY = 1000;   // ms to rest on a word before its definition appears
  const cache = new Map();   // word -> Promise of {word, phonetic, pos, def} or null (not in the dictionary)
  let tip = null, tipFor = null, hideTimer, showTimer;

  function lookUp(text) {
    const key = text.trim().toLowerCase();
    if (!cache.has(key)) {
      cache.set(key, fetch(API + encodeURIComponent(key)).then(async r => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error(r.status + " " + r.statusText);
        const entry = (await r.json())[0];
        const meaning = entry?.meanings?.[0];
        const def = meaning?.definitions?.[0]?.definition;
        if (!def) return null;
        return {
          word: entry.word,
          phonetic: entry.phonetic || entry.phonetics?.find(p => p.text)?.text || "",
          pos: meaning.partOfSpeech || "",
          def,
        };
      }).catch(e => { cache.delete(key); throw e; }));   // try again next time
    }
    return cache.get(key);
  }

  function setUp() {
    const style = document.createElement("style");
    style.textContent = `
      .def { cursor: help; text-decoration: underline dotted #2b8be0 2px; text-underline-offset: 5px; }
      .def:focus-visible { outline: 3px solid #2b8be0; outline-offset: 2px; }
      #dict-tooltip {
        position: absolute; z-index: 20; max-width: 300px; padding: .75rem 1rem; border-radius: 10px;
        background: #12324a; color: #fff; box-shadow: 0 6px 20px rgba(0,0,0,.25);
        font: 400 1.05rem/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: normal; text-transform: none;
      }
      #dict-tooltip .tt-word { font-weight: 700; font-size: 1.15rem; margin-right: .5rem; }
      #dict-tooltip .tt-phonetic { color: #b9d4ec; font-size: .95rem; }
      #dict-tooltip .tt-pos { font-style: italic; color: #9fd0ff; font-size: .95rem; margin: .15rem 0 .25rem; }
      #dict-tooltip p { margin: 0; }`;
    document.head.append(style);
    tip = document.createElement("div");
    tip.id = "dict-tooltip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    document.body.append(tip);
    tip.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    tip.addEventListener("mouseleave", hideTip);
    document.addEventListener("click", e => { if (!tip.contains(e.target)) hideTip(true); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") hideTip(true); });
  }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; }

  function place(target) {
    const r = target.getBoundingClientRect();
    tip.style.top = (r.bottom + scrollY + 8) + "px";
    tip.style.left = Math.max(12, Math.min(r.left + scrollX, scrollX + document.documentElement.clientWidth - tip.offsetWidth - 12)) + "px";
  }

  function showSoon(target, text, mask) {
    clearTimeout(showTimer);
    showTimer = setTimeout(() => showTip(target, text, mask), SHOW_DELAY);
  }

  async function showTip(target, text, mask) {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    tipFor = target;
    tip.replaceChildren(el("span", "", "Looking up…"));
    tip.hidden = false;
    place(target);
    let info, failed = false;
    try { info = await lookUp(text); } catch { failed = true; }
    if (tipFor !== target) return;   // the pointer has moved on to another word
    if (failed) tip.replaceChildren(el("span", "", "Couldn’t reach the online dictionary. Try again later."));
    else if (!info) tip.replaceChildren(el("span", "", `No definition found for "${text.toLowerCase()}".`));
    else {
      const head = el("div", "", "");
      head.append(el("span", "tt-word", info.word), el("span", "tt-phonetic", info.phonetic));
      tip.replaceChildren(head);
      if (info.pos) tip.append(el("div", "tt-pos", info.pos));
      let def = info.def;
      if (mask) def = def.replace(new RegExp(mask.replace(/[^A-Za-z]/g, ""), "gi"), m => "_".repeat(m.length));
      tip.append(el("p", "", def));
    }
    place(target);
  }

  function hideTip(now) {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    if (!tip) return;
    const hide = () => { tip.hidden = true; tipFor = null; };
    if (now === true) hide(); else hideTimer = setTimeout(hide, 150);
  }

  /** Make an element show the definition of `text` on hover, keyboard focus or tap. */
  window.defineOnHover = (target, text, { mask } = {}) => {
    if (!tip) setUp();
    target.classList.add("def");
    target.tabIndex = 0;
    target.addEventListener("mousedown", e => e.preventDefault());   // keep the cursor in the guess box
    target.addEventListener("mouseenter", () => showSoon(target, text, mask));
    target.addEventListener("focus", () => showSoon(target, text, mask));
    target.addEventListener("click", e => { e.stopPropagation(); showTip(target, text, mask); });
    target.addEventListener("mouseleave", hideTip);
    target.addEventListener("blur", hideTip);
  };
  /** Hide the tooltip right away (e.g. when a new round starts). */
  window.hideDefinition = () => hideTip(true);
})();
