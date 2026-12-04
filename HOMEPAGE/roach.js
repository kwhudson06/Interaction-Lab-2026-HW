// The cockroach: click him to zoom into the corner of the case and decide
// whether to put him out of his misery or leave him alone.

(() => {
  const shelf = document.querySelector("#shelfContent");
  const roach = document.querySelector(".cockroach");
  const choice = document.querySelector("#roachChoice");
  if (!shelf || !roach || !choice) return;

  const bubble = roach.querySelector(".roach-bubble");
  const killBtn = choice.querySelector(".roach-kill");
  const spareBtn = choice.querySelector(".roach-spare");
  const backdrop = choice.querySelector(".roach-choice-backdrop");
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const SVG_NS = "http://www.w3.org/2000/svg";
  const rand = (a, b) => a + Math.random() * (b - a);

  let busy = false;

  function say(words) {
    bubble.innerHTML = words.map((w) => `<span>${w}</span>`).join(" ");
  }

  roach.addEventListener("click", async () => {
    if (busy) return;
    busy = true;

    // Zoom into the bottom-right corner (set the corner as the zoom point first).
    shelf.classList.add("roach-origin");
    void shelf.offsetWidth;
    shelf.classList.add("is-roach-zoom");
    sfx("woosh", 0.7);

    // He keeps pleading while you decide.
    say(["help", "me"]);
    roach.classList.add("is-talking");
    sfx("roachTalk");

    choice.hidden = false;
    await wait(320);
    spareBtn.focus({ preventScroll: true });
  });

  function closeChoice() {
    choice.hidden = true;
    document.activeElement?.blur();
  }

  async function zoomOut() {
    shelf.classList.remove("is-roach-zoom");
    await wait(450);
    shelf.classList.remove("roach-origin");
    busy = false;
  }

  // ---------- Leave him alone ----------

  async function spare() {
    if (choice.hidden) return;
    closeChoice();
    roach.classList.remove("is-talking");
    void roach.offsetWidth; // restart the word-by-word reveal
    say(["...", "thanks"]);
    roach.classList.add("is-talking");
    sfx("roachTalk", 1, "thanks");
    await wait(900);
    zoomOut();
    await wait(800);
    roach.classList.remove("is-talking");
    say(["help", "me"]);
  }

  // ---------- Put him out of his misery ----------

  async function kill() {
    if (choice.hidden) return;
    closeChoice();
    roach.classList.remove("is-talking");

    // A shoe's shadow comes down over him, and he squeals...
    sfx("roachSqueal", 1, 0.3);
    const shadow = document.createElement("div");
    shadow.className = "roach-shadow";
    roach.append(shadow);
    await shadow.animate(
      [
        { opacity: 0, transform: "scale(1.8)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 300, easing: "cubic-bezier(.6,0,1,.6)", fill: "forwards" }
    ).finished;

    // ...stomp (cutting the squeal off), then one last weak squeak.
    sfx("squish");
    setTimeout(() => sfx("roachSqueal", 0.35, 0.22, true), 380);
    flash();
    shelf.animate(
      [
        { translate: "0 0" },
        { translate: "-6px 5px" },
        { translate: "5px -3px" },
        { translate: "-3px 2px" },
        { translate: "0 0" },
      ],
      { duration: 300 }
    );
    shadow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).finished.then(() => shadow.remove());

    squash();
    bubble.remove();
    roach.classList.add("is-dead");
    roach.setAttribute("aria-label", "Squashed cockroach");
    roach.tabIndex = -1;

    await wait(1100);
    zoomOut();
  }

  function flash() {
    const f = document.createElement("div");
    f.className = "roach-flash";
    shelf.parentElement.append(f);
    f.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 220, easing: "ease-out" }).finished.then(() => f.remove());
  }

  // Freeze the GIF on its current frame, flatten it, and splat bug guts around it.
  function squash() {
    const img = roach.querySelector("img");
    const still = document.createElement("canvas");
    still.width = img.naturalWidth;
    still.height = img.naturalHeight;
    still.getContext("2d").drawImage(img, 0, 0);
    still.className = img.className;
    img.replaceWith(still);

    still.animate(
      [
        { transform: "scale(1, 1)", filter: "none" },
        { transform: "scale(1.14, 0.42)", filter: "brightness(0.7) saturate(0.8)" },
      ],
      { duration: 90, easing: "ease-out", fill: "forwards" }
    );
    still.style.transformOrigin = "55% 68%";

    // Guts: an uneven blob with a lighter middle and a few flung droplets.
    const w = roach.offsetWidth;
    const h = roach.offsetHeight;
    const cx = w * 0.55;
    const cy = h * 0.66;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "roach-splat");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.innerHTML = `
      <path d="${blob(cx, cy, w * 0.3, h * 0.17, 0.35)}" fill="rgb(98 74 28 / 85%)"/>
      <path d="${blob(cx + w * 0.02, cy - h * 0.01, w * 0.16, h * 0.08, 0.3)}" fill="rgb(196 178 92 / 85%)"/>
      ${Array.from({ length: 9 }, () => {
        const a = rand(0, Math.PI * 2);
        const d = rand(0.32, 0.5);
        return `<ellipse cx="${cx + Math.cos(a) * w * d}" cy="${cy + Math.sin(a) * h * d * 0.45}" rx="${rand(1, 2.6)}" ry="${rand(0.6, 1.6)}" fill="rgb(110 84 30 / 85%)"/>`;
      }).join("")}`;
    roach.prepend(svg);
    svg.style.transformOrigin = `${cx}px ${cy}px`;
    svg.animate([{ transform: "scale(0.2)" }, { transform: "scale(1)" }], { duration: 160, easing: "ease-out" });
  }

  function blob(cx, cy, rx, ry, rough) {
    const p = [rand(0, 6.3), rand(0, 6.3)];
    let d = "";
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const k = 1 + rough * (0.6 * Math.sin(5 * a + p[0]) + 0.4 * Math.sin(9 * a + p[1])) + rand(-0.08, 0.08);
      d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
    }
    return `${d}Z`;
  }

  killBtn.addEventListener("click", kill);
  spareBtn.addEventListener("click", spare);
  backdrop.addEventListener("click", spare);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !choice.hidden) spare();
  });
})();
