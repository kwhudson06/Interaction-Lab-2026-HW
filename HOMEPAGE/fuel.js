// "Fuel of the Party" bottle easter egg.
// Click it three times: it wobbles, wobbles harder, then tips over to the right.
// Acid pours out, burns a hole through the glass shelf, and the two bottles
// standing on that spot fall through to the lower level and smash.

(() => {
  const shelf = document.querySelector("#shelfContent");
  const fuel = document.querySelector("[data-fuel]");
  const victims = [...document.querySelectorAll("[data-fuel-victim]")];
  if (!shelf || !fuel) return;

  // Fractions of the page height, measured from the cabinet image.
  const LOWER_FLOOR = 0.955; // where things land on the bottom shelf

  const SVG_NS = "http://www.w3.org/2000/svg";
  const rand = (a, b) => a + Math.random() * (b - a);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  let clicks = 0;
  let wrecked = false;

  fuel.addEventListener("click", () => {
    if (wrecked) return;
    clicks += 1;
    if (clicks === 1) {
      wobble(5, "50% 93%");
      sfx("clink", 0.6);
    } else if (clicks === 2) {
      wobble(12, "87% 93%");
      sfx("clink", 1);
    }
    else {
      wrecked = true;
      run();
    }
  });

  function wobble(deg, origin) {
    fuel.style.transformOrigin = origin;
    fuel.animate(
      [
        { transform: "rotate(0deg)" },
        { transform: `rotate(${deg}deg)` },
        { transform: `rotate(${-deg * 0.55}deg)` },
        { transform: `rotate(${deg * 0.3}deg)` },
        { transform: "rotate(0deg)" },
      ],
      { duration: 600, easing: "ease-in-out" }
    );
  }

  // ---------- geometry helpers ----------

  // The part of an item's box the bottle actually fills (from data-bbox).
  function visibleBox(el) {
    const [l, t, r, b] = (el.dataset.bbox || "0 0 1 1").split(" ").map(Number);
    const x = el.offsetLeft;
    const y = el.offsetTop;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    return { left: x + l * w, top: y + t * h, right: x + r * w, bottom: y + b * h, box: { x, y, w, h }, frac: { l, t, r, b } };
  }

  function place(el, x, y, w, h) {
    const W = shelf.clientWidth;
    const H = shelf.clientHeight;
    el.style.left = `${(x / W) * 100}%`;
    el.style.top = `${(y / H) * 100}%`;
    if (w != null) el.style.width = `${(w / W) * 100}%`;
    if (h != null) el.style.height = `${(h / H) * 100}%`;
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  // An uneven, blobby ellipse, like a melted or splashed edge.
  function raggedPath(cx, cy, rx, ry, rough = 0.12, n = 72) {
    const p = [rand(0, 6.3), rand(0, 6.3), rand(0, 6.3)];
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k =
        1 +
        rough * (0.5 * Math.sin(3 * a + p[0]) + 0.3 * Math.sin(7 * a + p[1]) + 0.2 * Math.sin(13 * a + p[2])) +
        rand(-rough, rough) * 0.25;
      d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
    }
    return `${d}Z`;
  }

  function shake(strength, duration = 320) {
    const s = strength;
    shelf.animate(
      [
        { translate: "0 0" },
        { translate: `${-s}px ${s * 0.6}px` },
        { translate: `${s * 0.8}px ${-s * 0.4}px` },
        { translate: `${-s * 0.5}px ${s * 0.3}px` },
        { translate: `${s * 0.25}px 0` },
        { translate: "0 0" },
      ],
      { duration }
    );
  }

  // ---------- the sequence ----------

  async function run() {
    const W = shelf.clientWidth;
    const H = shelf.clientHeight;

    fuel.classList.add("is-wrecked");
    const f = visibleBox(fuel);
    const fuelLen = f.bottom - f.top;
    const fuelThick = f.right - f.left;
    const shiftBack = 0; // how far it rolls toward the back as it falls (fraction of its box height)

    // Where the spill and hole go: under the two bottles to the right.
    const vb = victims.map(visibleBox);
    const left = Math.min(...vb.map((v) => v.left)) - 0.012 * W;
    const right = Math.max(...vb.map((v) => v.right)) + 0.01 * W;
    const baseY = vb.reduce((sum, v) => sum + v.bottom, 0) / vb.length;
    const cx = (left + right) / 2;
    const rx = (right - left) / 2;
    const holeCy = baseY + 0.002 * H;
    const holeRy = 0.023 * H;

    // Fuel's mouth once it's lying down.
    const mouthX = f.right + fuelLen;
    const mouthY = f.bottom - shiftBack * f.box.h - fuelThick / 2;

    // Layers: "back" sits under every bottle (pool, hole); "front" sits over them (smoke, glass).
    const back = document.createElement("div");
    back.className = "fuel-fx fuel-fx-back";
    shelf.querySelector(".cabinet").after(back);
    const front = document.createElement("div");
    front.className = "fuel-fx fuel-fx-front";
    shelf.append(front);

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none" });
    svg.innerHTML = `
      <defs>
        <radialGradient id="fuelAcid" cx="60%" cy="45%" r="60%">
          <stop offset="0%" stop-color="#e4ff7a" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#8ef22a" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#47b80c" stop-opacity="0.8"/>
        </radialGradient>
        <radialGradient id="fuelEtch" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#6d6224" stop-opacity="0.6"/>
          <stop offset="70%" stop-color="#a39b62" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#d6dccb" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="fuelHole" gradientUnits="userSpaceOnUse" x1="0" y1="${holeCy - holeRy}" x2="0" y2="${holeCy + holeRy}">
          <stop offset="0%" stop-color="#123f3c"/>
          <stop offset="26%" stop-color="#3f7c77"/>
          <stop offset="40%" stop-color="#e9f4f5"/>
          <stop offset="100%" stop-color="#e2eff1"/>
        </linearGradient>
        <filter id="fuelGlow" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="2.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="fuelBlur" x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>`;
    back.append(svg);

    // Acid etching the glass around the hole.
    const etch = svgEl("path", { d: raggedPath(cx, holeCy, rx * 1.3, holeRy * 1.45, 0.16), fill: "url(#fuelEtch)", class: "fuel-grow" });
    // The pool of acid.
    const pool = svgEl("g", { class: "fuel-grow", filter: "url(#fuelGlow)" });
    pool.append(
      svgEl("path", { d: raggedPath(cx + rx * 0.08, holeCy - holeRy * 0.1, rx * 1.12, holeRy * 0.85, 0.2), fill: "url(#fuelAcid)" }),
      svgEl("ellipse", { cx: cx + rx * 0.25, cy: holeCy - holeRy * 0.45, rx: rx * 0.35, ry: holeRy * 0.12, fill: "#fbffe0", opacity: "0.55" })
    );
    const bubbles = svgEl("g");
    // The hole itself, with a glowing hot rim that cools to char.
    const holePathD = raggedPath(cx, holeCy, rx * 0.98, holeRy, 0.14);
    const hole = svgEl("g", { class: "fuel-grow" });
    const rimGlow = svgEl("path", { d: holePathD, fill: "none", stroke: "#d8ff4a", "stroke-width": "6", filter: "url(#fuelBlur)" });
    const rimChar = svgEl("path", { d: holePathD, fill: "none", stroke: "#3a2f1c", "stroke-width": "2.2", opacity: "0" });
    hole.append(svgEl("path", { d: holePathD, fill: "url(#fuelHole)" }), rimGlow, rimChar);
    // Melted glass hanging under the front edge.
    for (let i = 0; i < 6; i++) {
      const x = cx + rand(-rx * 0.8, rx * 0.8);
      const y = holeCy + holeRy * rand(0.75, 0.95);
      const len = rand(5, 14);
      const wid = rand(2, 4);
      hole.append(
        svgEl("path", {
          d: `M${x - wid} ${y} Q${x - wid * 0.4} ${y + len * 0.7} ${x} ${y + len} Q${x + wid * 0.4} ${y + len * 0.7} ${x + wid} ${y} Z`,
          fill: "#2f6a66",
          opacity: "0.85",
        })
      );
    }
    svg.append(etch, pool, bubbles, hole);
    [etch, pool, hole].forEach((g) => (g.style.opacity = "0"));

    // 1. Tip over.
    fuel.style.transformOrigin = `${f.frac.r * 100}% ${f.frac.b * 100}%`;
    fuel.animate(
      [
        { transform: "translateY(0) rotate(0deg)", easing: "cubic-bezier(.45,0,.95,.55)" },
        { transform: `translateY(${-shiftBack * 100}%) rotate(90deg)`, offset: 0.72, easing: "ease-out" },
        { transform: `translateY(${-shiftBack * 100}%) rotate(83deg)`, offset: 0.84, easing: "ease-in" },
        { transform: `translateY(${-shiftBack * 100}%) rotate(90deg)`, offset: 0.93 },
        { transform: `translateY(${-shiftBack * 100}%) rotate(88.5deg)`, offset: 0.97 },
        { transform: `translateY(${-shiftBack * 100}%) rotate(90deg)` },
      ],
      { duration: 1000, fill: "forwards" }
    );
    await wait(720);
    shake(3);
    sfx("spill");

    // 2. Acid pours out of the mouth onto the shelf.
    const stream = document.createElement("div");
    stream.className = "fuel-stream";
    place(stream, mouthX - 2, mouthY, 4, holeCy - mouthY);
    back.append(stream);
    stream.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 250, fill: "forwards", easing: "ease-in" });

    await wait(80);
    pool.style.transformOrigin = `${Math.min(95, ((mouthX - (cx - rx * 1.04)) / (rx * 2.24)) * 100)}% 50%`;
    pool.style.opacity = "1";
    pool.animate([{ transform: "scale(0.04, 0.3)" }, { transform: "scale(1, 1)" }], { duration: 1600, fill: "forwards", easing: "cubic-bezier(.2,.7,.3,1)" });

    startBubbles(bubbles, cx, holeCy, rx, holeRy, 4400);
    await wait(250);
    startSmoke(front, cx, holeCy, rx, 7800);

    // 3. The acid eats into the glass.
    sfx("sizzle", 6.5);
    await wait(300);
    etch.style.opacity = "1";
    etch.animate([{ transform: "scale(0.2)" }, { transform: "scale(1)" }], { duration: 1800, fill: "forwards", easing: "ease-out" });

    await wait(400);
    hole.style.opacity = "1";
    hole.animate([{ transform: "scale(0.06, 0.1)" }, { transform: "scale(1)" }], { duration: 2000, fill: "forwards", easing: "cubic-bezier(.5,0,.4,1)" });
    pool.animate([{ opacity: 1 }, { opacity: 0.4 }], { duration: 3500, delay: 800, fill: "forwards" });

    // 4. The two bottles start to sink as the glass gives way.
    await wait(800);
    victims.forEach((v) => {
      v.classList.add("is-wrecked", "is-falling");
      v.style.transformOrigin = "50% 92%";
      v.animate([{ transform: "translateY(0) rotate(0deg)" }, { transform: `translateY(3%) rotate(${rand(-4, 4)}deg)` }], {
        duration: 900,
        fill: "forwards",
        easing: "ease-in",
      });
    });

    await wait(400);
    startDrips(front, cx, holeCy + holeRy * 0.8, rx, LOWER_FLOOR * H);

    // 5. They fall through and smash on the level below.
    await wait(650);
    victims.forEach((v, i) => setTimeout(() => dropAndSmash(v, front, H), i * 170));

    // 6. Then the knocked-over bottle slides into the hole after them.
    await wait(1300);
    stream.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
    await dropFuel(front, H, f);

    // 7. Things cool down.
    await wait(1200);
    rimGlow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 6000, fill: "forwards" });
    rimChar.animate([{ opacity: 0 }, { opacity: 0.85 }], { duration: 6000, fill: "forwards" });
  }

  function startBubbles(layer, cx, cy, rx, ry, duration) {
    const end = performance.now() + duration;
    const tick = () => {
      if (performance.now() > end) return;
      const a = rand(0, Math.PI * 2);
      const d = Math.sqrt(Math.random());
      const b = svgEl("circle", {
        cx: cx + Math.cos(a) * rx * 0.85 * d,
        cy: cy - ry * 0.1 + Math.sin(a) * ry * 0.55 * d,
        r: rand(1.2, 3.4),
        fill: "#f2ffc4",
        stroke: "#7fd81c",
        "stroke-width": "0.6",
      });
      b.style.transformBox = "fill-box";
      b.style.transformOrigin = "center";
      layer.append(b);
      b.animate(
        [
          { transform: "scale(0)", opacity: 0 },
          { transform: "scale(1)", opacity: 1, offset: 0.6 },
          { transform: "scale(1.4)", opacity: 0 },
        ],
        { duration: rand(400, 800) }
      ).finished.then(() => b.remove());
      setTimeout(tick, rand(50, 110));
    };
    tick();
  }

  function startSmoke(layer, cx, cy, rx, duration) {
    const start = performance.now();
    const tick = () => {
      const t = performance.now() - start;
      if (t > duration) return;
      const size = rand(45, 95);
      const puff = document.createElement("div");
      puff.className = "fuel-smoke";
      place(puff, cx + rand(-rx, rx) - size / 2, cy - size * 0.7, size, size);
      layer.append(puff);
      const drift = rand(-40, 40);
      puff
        .animate(
          [
            { transform: "translate(0, 0) scale(0.5)", opacity: 0 },
            { transform: `translate(${drift * 0.3}px, -40px) scale(1.1)`, opacity: rand(0.75, 1), offset: 0.25 },
            { transform: `translate(${drift}px, ${-rand(150, 240)}px) scale(${rand(2, 3)})`, opacity: 0 },
          ],
          { duration: rand(2400, 3800), easing: "ease-out" }
        )
        .finished.then(() => puff.remove());
      // Thick at first, thinning out as it burns out.
      setTimeout(tick, t < duration * 0.7 ? rand(70, 130) : rand(250, 450));
    };
    tick();
  }

  function startDrips(layer, cx, y, rx, floorY) {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const drop = document.createElement("div");
        drop.className = "fuel-drop";
        const x = cx + rand(-rx * 0.7, rx * 0.7);
        place(drop, x, y);
        layer.append(drop);
        drop
          .animate([{ transform: "translateY(0) scaleY(1.4)" }, { transform: `translateY(${floorY - y}px) scaleY(1)` }], {
            duration: 520,
            easing: "cubic-bezier(.55,0,1,.45)",
            fill: "forwards",
          })
          .finished.then(() => {
            drop.remove();
            sizzle(layer, x, floorY);
            sfx("hiss", 0.7);
          });
      }, i * rand(380, 620));
    }
  }

  function sizzle(layer, x, y) {
    const size = 22;
    const puff = document.createElement("div");
    puff.className = "fuel-smoke";
    place(puff, x - size / 2, y - size / 2, size, size);
    layer.append(puff);
    puff
      .animate(
        [
          { transform: "scale(0.3)", opacity: 0.7 },
          { transform: "translateY(-40px) scale(1.8)", opacity: 0 },
        ],
        { duration: 900, easing: "ease-out" }
      )
      .finished.then(() => puff.remove());
  }

  async function dropAndSmash(victim, layer, H) {
    const v = visibleBox(victim);
    const floorY = LOWER_FLOOR * H + rand(-6, 4);
    const fall = floorY - v.bottom;
    const spin = rand(-18, 18);

    await victim.animate(
      [
        { transform: "translateY(3%) rotate(0deg)" },
        { transform: `translateY(${(fall / v.box.h) * 100}%) rotate(${spin}deg)` },
      ],
      { duration: 480, easing: "cubic-bezier(.55,0,1,.45)", fill: "forwards" }
    ).finished;

    victim.style.visibility = "hidden";
    shake(5, 380);
    sfx("smash");
    shatter(victim, v, fall, floorY, layer);
  }

  // The Fuel bottle, lying on its side, sags into the hole and drops through.
  async function dropFuel(layer, H, f) {
    const floorY = LOWER_FLOOR * H + rand(-4, 4);
    // Lying down, its lowest point is the pivot it tipped over on.
    const fall = floorY - f.bottom;

    await fuel.animate(
      [{ transform: "translateY(0px) rotate(90deg)" }, { transform: "translateY(8px) rotate(93deg)" }],
      { duration: 380, easing: "ease-in", fill: "forwards" }
    ).finished;
    await fuel.animate(
      [{ transform: "translateY(8px) rotate(93deg)" }, { transform: `translateY(${fall}px) rotate(${90 + rand(-6, 6)}deg)` }],
      { duration: 500, easing: "cubic-bezier(.55,0,1,.45)", fill: "forwards" }
    ).finished;

    fuel.style.visibility = "hidden";
    shake(6, 420);
    sfx("smash", 1.2);
    shatter(fuel, f, fall, floorY, layer, true);
  }

  // Break the bottle image into triangles that fly apart and settle on the shelf,
  // plus a splash of the liquid inside. `lying` is for a bottle on its side
  // (turned 90° on its bottom-right corner, like the knocked-over Fuel bottle).
  function shatter(victim, v, fall, floorY, layer, lying = false) {
    const src = victim.querySelector("img").getAttribute("src");
    const { x, y: y0, w, h } = v.box;
    const { l, t, r, b } = v.frac;

    // Where a point of the image (as fractions of its box) is on screen once it has landed.
    const pivotX = x + r * w;
    const pivotY = y0 + b * h;
    const toScreen = (u, vv) =>
      lying
        ? [pivotX - (y0 + vv * h - pivotY), pivotY + (x + u * w - pivotX) + fall]
        : [x + u * w, y0 + vv * h + fall];
    const pieceOrigin = lying ? `${r * 100}% ${b * 100}%` : "50% 50%";
    const pieceTransform = lying ? `translateY(${fall}px) rotate(90deg)` : `translateY(${fall}px)`;

    const corners = [toScreen(l, t), toScreen(r, b)];
    const midX = (corners[0][0] + corners[1][0]) / 2;
    const spanX = Math.abs(corners[0][0] - corners[1][0]);

    // Jittered grid over the visible bottle, split into triangles.
    const cols = 3;
    const rows = 5;
    const pts = [];
    for (let j = 0; j <= rows; j++) {
      pts.push([]);
      for (let i = 0; i <= cols; i++) {
        const edgeX = i === 0 || i === cols;
        const edgeY = j === 0 || j === rows;
        pts[j].push([
          l + ((r - l) * i) / cols + (edgeX ? 0 : rand(-0.06, 0.06)),
          t + ((b - t) * j) / rows + (edgeY ? 0 : rand(-0.04, 0.04)),
        ]);
      }
    }
    const tris = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const [p00, p10, p01, p11] = [pts[j][i], pts[j][i + 1], pts[j + 1][i], pts[j + 1][i + 1]];
        tris.push([p00, p10, p11], [p00, p11, p01]);
      }
    }

    tris.forEach((tri) => {
      const cxF = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
      const cyF = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      // The piece is a clipped copy of the bottle image in its landed pose;
      // its wrapper does the flying, spinning around the piece's center.
      const wrap = document.createElement("div");
      wrap.className = "fuel-shard-wrap";
      const shard = document.createElement("div");
      shard.className = "fuel-shard";
      shard.style.backgroundImage = `url("${src}")`;
      shard.style.clipPath = `polygon(${tri.map(([px, py]) => `${px * 100}% ${py * 100}%`).join(",")})`;
      shard.style.transformOrigin = pieceOrigin;
      shard.style.transform = pieceTransform;
      place(shard, x, y0, w, h);
      wrap.append(shard);
      layer.append(wrap);

      const [startX, startY] = toScreen(cxF, cyF);
      wrap.style.transformOrigin = `${startX}px ${startY}px`;
      const out = (startX - midX) / (spanX / 2);
      const lift = lying ? rand(0.5, 1) : 1.2 - (cyF - t) / (b - t);
      fly(wrap, startX, startY, floorY - rand(0, 10), {
        vx: out * rand(60, 170) + rand(-35, 35),
        vy: -rand(80, 340) * lift,
        spin: rand(-700, 700),
      });
    });

    // Glints of broken glass.
    for (let i = 0; i < 10; i++) {
      const g = document.createElement("div");
      g.className = "fuel-glint";
      const gx = midX + rand(-10, 10);
      const gy = floorY - rand(10, 30);
      place(g, gx, gy);
      layer.append(g);
      fly(g, gx, gy, floorY - rand(0, 8), { vx: rand(-260, 260), vy: -rand(120, 380), spin: rand(-900, 900) });
    }

    // Liquid splash and the puddle it leaves.
    const color = victim.dataset.liquid || "rgb(214 150 42)";
    for (let i = 0; i < 16; i++) {
      const d = document.createElement("div");
      d.className = "fuel-splash";
      d.style.background = color;
      const s = rand(2, 5);
      d.style.width = `${s}px`;
      d.style.height = `${s}px`;
      place(d, midX, floorY - 6);
      layer.append(d);
      fly(d, midX, floorY - 6, floorY, { vx: rand(-220, 220), vy: -rand(100, 300), spin: 0 }, true);
    }
    const puddle = document.createElement("div");
    puddle.className = "fuel-puddle";
    puddle.style.setProperty("--liquid", color);
    const pw = spanX * rand(1.1, 1.4);
    place(puddle, midX - pw / 2, floorY - 6, pw, 14);
    layer.append(puddle);
    puddle.animate([{ transform: "scale(0.1, 0.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], {
      duration: 900,
      delay: 120,
      fill: "forwards",
      easing: "ease-out",
    });
  }

  // Simple physics: thrown with an initial speed, pulled down by gravity,
  // bounces a little off the shelf and slides to a stop.
  function fly(el, x0, y0, floorY, { vx, vy, spin }, fadeOnLand = false) {
    const g = 1900;
    const dt = 1 / 60;
    let x = x0;
    let y = y0;
    let a = 0;
    const frames = [];
    let landedAt = null;
    for (let step = 0; step < 90; step++) {
      vy += g * dt;
      x += vx * dt;
      y += vy * dt;
      a += spin * dt;
      if (y >= floorY) {
        y = floorY;
        if (landedAt == null) landedAt = step;
        vy = Math.abs(vy) > 90 ? -vy * 0.28 : 0;
        vx *= 0.55;
        spin *= 0.45;
      }
      if (step % 3 === 0) frames.push({ transform: `translate(${(x - x0).toFixed(1)}px, ${(y - y0).toFixed(1)}px) rotate(${a.toFixed(0)}deg)` });
    }
    if (fadeOnLand && landedAt != null) {
      const at = Math.min(1, (landedAt + 6) / 90);
      frames.forEach((f, i) => (f.opacity = i / (frames.length - 1) < at ? 1 : 0));
    }
    el.animate(frames, { duration: 1500, fill: "forwards", easing: "linear" });
  }
})();
