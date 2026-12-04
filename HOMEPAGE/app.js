const shelf = document.querySelector("#shelfContent");
const focus = document.querySelector("#bottleFocus");
const frame = document.querySelector("#focusedFrame");
const image = document.querySelector("#focusedImage");
const tab = document.querySelector("#focusProjectTab");
const spotlight = document.querySelector("#spotlight");

function closeFocus() {
  focus.hidden = true;
  shelf.classList.remove("is-blurred");
  tab.hidden = true;
  tab.replaceChildren();
  focus.className = "bottle-focus";
  document.activeElement?.blur();
}

function openFocus(button) {
  spotlightOff();
  const alt = button.dataset.alt;
  const project = button.dataset.project;
  const isGum = button.classList.contains("gum-interaction");

  // For the gum, zoom in on the single pack; otherwise use the bottle image.
  const source = isGum ? button.querySelector(".gum-pack") : button.querySelector("img");

  image.src = source.getAttribute("src");
  image.alt = alt;
  // Keep the same crop and proportions the item has on the shelf.
  image.className = source.classList.contains("cropped-image") ? "cropped-image" : "fitted-image";
  image.style.cssText = source.style.cssText;
  const ratio = source.offsetWidth / source.offsetHeight;
  frame.style.aspectRatio = String(ratio);
  frame.style.setProperty("--frame-ratio", String(ratio));
  shelf.classList.add("is-blurred");
  focus.hidden = false;
  focus.setAttribute("aria-label", alt);

  tab.hidden = true;
  tab.replaceChildren();
  focus.className = ratio > 0.8 ? "bottle-focus is-wide-focus" : "bottle-focus";

  const link = project && document.querySelector(`aside.sidebar .${project}-link`);
  if (link) {
    showTab(link);
    focus.classList.add("is-tab-focus");
  }
}

// Copy the sidebar tab into the pop-up so it looks exactly the same,
// then the CSS scales it up.
function showTab(link) {
  const sidebar = link.closest(".sidebar");

  // A stand-in sidebar the same size as the real one, so the copy's
  // sizes and inherited fonts come out identical.
  const stage = document.createElement("div");
  stage.className = "sidebar tab-stage";
  stage.style.width = `${sidebar.offsetWidth}px`;
  stage.style.height = `${sidebar.offsetHeight}px`;
  stage.style.left = `${-link.offsetLeft}px`;
  stage.style.top = `${-link.offsetTop}px`;

  // The copy keeps the link, so the pop-up tab is the one you can click.
  const copy = link.cloneNode(true);
  copy.removeAttribute("tabindex");
  copy.removeAttribute("aria-disabled");
  stage.append(copy);

  tab.style.width = `${link.offsetWidth}px`;
  tab.style.height = `${link.offsetHeight}px`;
  tab.append(stage);
  tab.hidden = false;
}

// Sidebar tabs are labels only: they can't be clicked or tabbed to.
// Their links open from the pop-up tab after you click a bottle.
document.querySelectorAll("aside.sidebar .project-link").forEach((link) => {
  link.setAttribute("tabindex", "-1");
  link.setAttribute("aria-disabled", "true");
  link.addEventListener("click", (event) => event.preventDefault());
});

// ---------- Spotlight ----------
// Hovering a sidebar tab darkens the case and puts a light on the
// item(s) on the shelf that open that project.

function spotlightOn(project) {
  if (!focus.hidden) return; // not while a bottle is blown up
  if (shelf.classList.contains("is-roach-zoom")) return; // or while zoomed in on the roach
  const items = [...document.querySelectorAll(`#shelfContent [data-project="${project}"]`)];
  if (!items.length) return;

  const holes = [];
  const pieces = [];

  items.forEach((item) => {
    const box = item.getBoundingClientRect();
    const stage = spotlight.getBoundingClientRect();
    const x = box.left - stage.left;
    const y = box.top - stage.top;
    // Many images have empty space around the object; light only the object.
    const scale = parseFloat(item.dataset.spotScale) || 1;
    const fullW = box.width;
    const w = fullW * scale;
    const h = box.height;
    const cx = x + fullW / 2;
    const bottom = y + h;

    // Soft-edged hole in the darkness around the item.
    holes.push(
      `radial-gradient(${w * 0.85}px ${h * 0.6}px at ${cx}px ${y + h * 0.5}px, transparent 0%, rgb(0 0 0 / 8%) 50%, rgb(0 0 0 / 55%) 72%, #000 92%)`
    );

    // Beam: narrow where it comes in at the top, as wide as the item at the shelf.
    const beam = document.createElement("div");
    beam.className = "spot-beam";
    const shape = document.createElement("div");
    shape.className = "spot-beam-shape";
    shape.style.clipPath = `polygon(${cx - w * 0.12}px 0, ${cx + w * 0.12}px 0, ${cx + w * 0.62}px ${bottom}px, ${cx - w * 0.62}px ${bottom}px)`;
    beam.append(shape);

    const hot = document.createElement("div");
    hot.className = "spot-hot";
    Object.assign(hot.style, { left: `${cx - w * 0.65}px`, top: `${y - h * 0.1}px`, width: `${w * 1.3}px`, height: `${h * 1.2}px` });

    const pool = document.createElement("div");
    pool.className = "spot-pool";
    Object.assign(pool.style, { left: `${cx - w * 0.75}px`, top: `${bottom - h * 0.09}px`, width: `${w * 1.5}px`, height: `${h * 0.18}px` });

    pieces.push(beam, pool, hot);
    item.classList.add("is-spotlit");
  });

  const dark = document.createElement("div");
  dark.className = "spot-dark";
  dark.style.setProperty("--holes", holes.join(", "));

  spotlight.replaceChildren(dark, ...pieces);
  spotlight.classList.add("is-on");
  sfx("spotOn");
}

function spotlightOff() {
  if (spotlight.classList.contains("is-on")) sfx("spotOff");
  spotlight.classList.remove("is-on");
  document.querySelectorAll(".is-spotlit").forEach((item) => item.classList.remove("is-spotlit"));
}

document.querySelectorAll("aside.sidebar .project-link").forEach((link) => {
  const project = [...link.classList].find((c) => c.endsWith("-link") && c !== "project-link").replace("-link", "");
  link.addEventListener("mouseenter", () => spotlightOn(project));
  link.addEventListener("mouseleave", spotlightOff);
});

// Hover sounds: bottles rattle like glass; an item can name a different
// sound with data-sound (the headphones box uses "cardboard").
document.querySelectorAll(".bottle-layer").forEach((item) => {
  item.addEventListener("mouseenter", () => sfx(item.dataset.sound || "rattle"));
});

// The cockroach squeaks "help me" (its speech bubble is pure CSS, on hover).
document.querySelector(".cockroach").addEventListener("mouseenter", () => sfx("roachTalk"));

// The gum pack slides out of the box on hover, and back in when you leave.
const gum = document.querySelector(".gum-interaction");
gum.addEventListener("mouseenter", () => sfx("woosh"));
gum.addEventListener("mouseleave", () => sfx("woosh", 0.5, true));

document.querySelectorAll(".bottle-layer, .gum-interaction").forEach((button) => {
  // The Fuel bottle has its own click behavior (see fuel.js).
  if (button.hasAttribute("data-fuel")) return;
  button.addEventListener("click", () => openFocus(button));
});

document.querySelector(".focus-backdrop").addEventListener("click", closeFocus);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !focus.hidden) closeFocus();
});
