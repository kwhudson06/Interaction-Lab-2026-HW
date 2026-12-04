// Sound effects for the page (bottle, gum and headphones hover, spotlight, Fuel bottle sequence),
// made with the Web Audio API,
// so no audio files are needed.
//
// To use your own recordings instead, put them in assets/audio/ and list them
// in SOUND_FILES, e.g.  smash: "assets/audio/smash.mp3"
// Any sound listed there plays the file instead of the generated version.

const SOUND_FILES = {
  // roachTalk: "assets/audio/help-me.mp3",
  // squish: "assets/audio/squish.mp3",
  // roachSqueal: "assets/audio/squeal.mp3",
  // rattle: "assets/audio/rattle.mp3",
  // woosh: "assets/audio/paper-woosh.mp3",
  // cardboard: "assets/audio/cardboard.mp3",
  // spotOn: "assets/audio/spotlight-on.mp3",
  // spotOff: "assets/audio/spotlight-off.mp3",
  // clink: "assets/audio/clink.mp3",
  // spill: "assets/audio/spill.mp3",
  // thud: "assets/audio/thud.mp3",
  // pour: "assets/audio/pour.mp3",
  // sizzle: "assets/audio/sizzle.mp3",
  // hiss: "assets/audio/hiss.mp3",
  // smash: "assets/audio/smash.mp3",
};

const sfx = (() => {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let hum = null; // the spotlight's running hum, while it's on

  // Browsers block sound until the visitor clicks or presses a key on the page.
  // Until then, stay silent (otherwise hover sounds would queue up and all play at once).
  let unlocked = false;
  const unlock = () => {
    unlocked = true;
    audio();
  };
  ["pointerdown", "keydown", "touchstart"].forEach((type) =>
    window.addEventListener(type, unlock, { capture: true, once: true })
  );

  // Browsers only allow audio after a click, so the audio engine starts on first use
  // (the first use is always a click on the Fuel bottle).
  function audio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.8;
      master.connect(ctx.destination);

      // Two seconds of white noise, reused by hisses, sizzles and smashes.
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  const rand = (a, b) => a + Math.random() * (b - a);

  function playFile(name, volume) {
    const sound = new Audio(SOUND_FILES[name]);
    sound.volume = Math.min(1, volume);
    sound.play().catch(() => {});
  }

  // A volume envelope: quick attack, then decay.
  function envelope(at, peak, attack, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    return g;
  }

  function noise(at, duration, filterType, freq, q, gainNode) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    src.connect(filter).connect(gainNode).connect(master);
    src.start(at, rand(0, 1.5));
    src.stop(at + duration);
    return { src, filter };
  }

  function tone(at, freq, type, gainNode, duration, endFreq) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, at + duration);
    osc.connect(gainNode).connect(master);
    osc.start(at);
    osc.stop(at + duration);
  }

  // A small glass "tink": two bright, quickly fading pings.
  function ping(at, freq, volume, decay = 0.25) {
    tone(at, freq, "sine", envelope(at, volume, 0.002, decay), decay + 0.05);
    tone(at, freq * 2.76, "sine", envelope(at, volume * 0.35, 0.002, decay * 0.6), decay + 0.05);
  }

  const sounds = {
    // A bug's panicked squeal: a thin, warbling scream that climbs in pitch.
    // It stops dead after `duration` (cut off by the stomp). `dying` is the weak,
    // falling squeak afterwards.
    roachSqueal(volume = 1, duration = 0.3, dying = false) {
      const t = audio().currentTime;
      const [f0, f1] = dying ? [2300, 1100] : [2400, 3800];
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + duration);

      // Frantic insect warble.
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = dying ? 24 : 46;
      depth.gain.value = dying ? 120 : 260;
      lfo.connect(depth).connect(osc.frequency);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(f0 * 1.5, t);
      filter.frequency.exponentialRampToValueAtTime(f1 * 1.5, t + duration);
      filter.Q.value = 2.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2 * volume, t + 0.02);
      if (dying) {
        g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      } else {
        // Gets louder as the shoe comes down, then cut off.
        g.gain.exponentialRampToValueAtTime(0.32 * volume, t + duration - 0.01);
        g.gain.linearRampToValueAtTime(0, t + duration);
      }

      osc.connect(filter).connect(g).connect(master);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + duration + 0.02);
      lfo.stop(t + duration + 0.02);
    },

    // Stomping a bug: a heavy shoe thump, a dry crunch, then a wet squelch.
    squish(volume = 1) {
      const t = audio().currentTime;
      tone(t, 120, "sine", envelope(t, 0.8 * volume, 0.003, 0.2), 0.28, 40);
      noise(t, 0.15, "lowpass", 700, 0.7, envelope(t, 0.5 * volume, 0.002, 0.1));
      // Crunch: a fast run of tiny cracks.
      for (let i = 0; i < 12; i++) {
        const at = t + 0.005 + i * rand(0.006, 0.014);
        noise(at, 0.02, "bandpass", rand(1500, 4500), 2, envelope(at, rand(0.12, 0.3) * volume, 0.001, 0.012));
      }
      // Squelch: a wet sound falling in pitch.
      const g = envelope(t + 0.06, 0.3 * volume, 0.01, 0.28);
      const { filter } = noise(t + 0.06, 0.35, "bandpass", 1600, 3, g);
      filter.frequency.setValueAtTime(1600, t + 0.06);
      filter.frequency.exponentialRampToValueAtTime(250, t + 0.38);
    },

    // A tiny, squeaky bug voice saying "help me": two buzzy, chirping syllables,
    // the second rising like a plea.
    // line "thanks": a sad, falling "...thanks".
    roachTalk(volume = 1, line = "help") {
      const t = audio().currentTime;
      const syllables =
        line === "thanks"
          ? [
              { at: 0.06, dur: 0.14, pitch: [2500, 2400, 2200], pop: false },
              { at: 0.3, dur: 0.3, pitch: [2200, 2000, 1600], pop: false },
            ]
          : [
              // "help": quick, up then down, ending on a little "p" pop.
              { at: 0.06, dur: 0.13, pitch: [2300, 2700, 2100], pop: true },
              // "me?": longer and rising.
              { at: 0.3, dur: 0.26, pitch: [2000, 2300, 3000], pop: false },
            ];
      syllables.forEach(({ at, dur, pitch, pop }) => {
        const s0 = t + at;
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(pitch[0], s0);
        osc.frequency.linearRampToValueAtTime(pitch[1], s0 + dur * 0.4);
        osc.frequency.linearRampToValueAtTime(pitch[2], s0 + dur);

        // Insect flutter: fast wobble in pitch.
        const lfo = ctx.createOscillator();
        const depth = ctx.createGain();
        lfo.frequency.value = 38;
        depth.gain.value = 140;
        lfo.connect(depth).connect(osc.frequency);

        // Thin, nasal tone.
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = pitch[1] * 1.6;
        filter.Q.value = 2.5;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, s0);
        g.gain.exponentialRampToValueAtTime(0.16 * volume, s0 + 0.015);
        g.gain.setValueAtTime(0.16 * volume, s0 + dur * 0.75);
        g.gain.exponentialRampToValueAtTime(0.0001, s0 + dur);

        osc.connect(filter).connect(g).connect(master);
        osc.start(s0);
        lfo.start(s0);
        osc.stop(s0 + dur + 0.02);
        lfo.stop(s0 + dur + 0.02);

        // A breathy "h" before "help", and a tiny "p" pop after it.
        if (pop) {
          noise(s0 - 0.03, 0.04, "highpass", 5000, 0.7, envelope(s0 - 0.03, 0.03 * volume, 0.005, 0.03));
          noise(s0 + dur + 0.01, 0.02, "bandpass", 3500, 2, envelope(s0 + dur + 0.01, 0.06 * volume, 0.001, 0.012));
        }
      });
    },

    // Liquid spilling out of a knocked-over bottle: a splash, a gush of water
    // full of bubbles, then a thinning trickle.
    spill(volume = 1) {
      const t = audio().currentTime;
      const d = 1.8;

      // Splash as it hits.
      noise(t, 0.35, "bandpass", 1400, 0.7, envelope(t, 0.45 * volume, 0.004, 0.25));
      noise(t, 0.3, "lowpass", 500, 0.7, envelope(t, 0.3 * volume, 0.004, 0.2));

      // The gush: rushing water that fades out.
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2 * volume, t + 0.1);
      g.gain.setValueAtTime(0.2 * volume, t + 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const { filter } = noise(t, d, "lowpass", 1800, 0.6, g);
      filter.frequency.setValueAtTime(1800, t);
      filter.frequency.exponentialRampToValueAtTime(700, t + d);
      noise(t, d * 0.6, "highpass", 3000, 0.5, envelope(t, 0.05 * volume, 0.02, d * 0.5));

      // Bubbles: short rising chirps, thick at first, thinning to a trickle.
      for (let at = t + 0.02; at < t + d; ) {
        const progress = (at - t) / d;
        const f = rand(450, 1400);
        const len = rand(0.03, 0.08);
        const peak = rand(0.03, 0.09) * volume * (1 - progress * 0.8);
        tone(at, f, "sine", envelope(at, peak, 0.003, len), len + 0.02, f * rand(1.5, 2.4));
        at += rand(0.012, 0.03) + progress * rand(0.03, 0.09);
      }
    },

    // Paper pack sliding out of the gum box: a swept, papery whoosh with a little crinkle.
    // `back` is the quieter, falling version for when it slides back in.
    woosh(volume = 1, back = false) {
      const t = audio().currentTime;
      const d = back ? 0.28 : 0.38;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22 * volume, t + d * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const { filter } = noise(t, d, "bandpass", back ? 2600 : 700, 1.2, g);
      filter.frequency.setValueAtTime(back ? 2600 : 700, t);
      filter.frequency.exponentialRampToValueAtTime(back ? 700 : 3200, t + d);
      // Paper crinkles.
      for (let i = 0; i < (back ? 3 : 6); i++) {
        const at = t + rand(0.02, d * 0.8);
        noise(at, 0.02, "bandpass", rand(4000, 8000), 4, envelope(at, rand(0.03, 0.08) * volume, 0.001, 0.012));
      }
    },

    // Cardboard box being knocked: a dull, hollow thump and a scuff of card.
    cardboard(volume = 1) {
      const t = audio().currentTime;
      tone(t, rand(170, 210), "sine", envelope(t, 0.3 * volume, 0.003, 0.09), 0.13, 110);
      noise(t, 0.12, "bandpass", rand(700, 1000), 1.1, envelope(t, 0.28 * volume, 0.002, 0.07));
      // A second, softer bump as it settles.
      const t2 = t + rand(0.09, 0.13);
      tone(t2, rand(150, 180), "sine", envelope(t2, 0.14 * volume, 0.003, 0.07), 0.1, 100);
      noise(t2, 0.15, "bandpass", rand(1500, 2200), 0.9, envelope(t2, 0.08 * volume, 0.01, 0.1));
    },

    // A bottle rocking on the shelf: a couple of light glass taps and a faint slosh.
    rattle(volume = 1) {
      const t = audio().currentTime;
      const base = rand(1800, 3200);
      ping(t, base, 0.06 * volume, 0.09);
      ping(t + rand(0.05, 0.08), base * rand(0.85, 0.95), 0.045 * volume, 0.08);
      if (Math.random() < 0.6) ping(t + rand(0.12, 0.17), base * rand(1.02, 1.1), 0.03 * volume, 0.07);
      noise(t, 0.2, "bandpass", rand(500, 800), 2.5, envelope(t, 0.035 * volume, 0.03, 0.15));
    },

    // A theatre spotlight switching on: a heavy switch clunk, the lamp crackling
    // as it stutters on (timed to the flicker), then a low electrical hum while lit.
    spotOn(volume = 1) {
      const t = audio().currentTime;
      sounds.spotOff(0, true); // cut any hum still fading from the last one

      // Switch: a low knock and a metallic click.
      tone(t, 95, "sine", envelope(t, 0.45 * volume, 0.003, 0.12), 0.18, 55);
      noise(t, 0.05, "bandpass", 2200, 2, envelope(t, 0.3 * volume, 0.001, 0.035));
      ping(t + 0.004, 1450, 0.05 * volume, 0.06);

      // Crackles at the moments the light stutters (see the spotlight-on animation).
      [0.05, 0.083, 0.146, 0.187].forEach((d) => {
        noise(t + d, 0.04, "bandpass", rand(3000, 6000), 1.5, envelope(t + d, rand(0.08, 0.16) * volume, 0.001, 0.03));
      });

      // Hum: mains buzz with a little rasp, rising as the lamp warms up.
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.06 * volume, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.022 * volume, t + 0.6);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 520;
      filter.connect(g).connect(master);
      const oscs = [
        [100, "sawtooth"],
        [50, "sine"],
        [150, "triangle"],
      ].map(([f, type]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f;
        o.connect(filter);
        o.start(t);
        return o;
      });
      hum = { g, oscs };
    },

    // Switching off: a lighter click, and the hum dies away.
    spotOff(volume = 1, silent = false) {
      if (!ctx) return;
      const t = ctx.currentTime;
      if (hum) {
        const { g, oscs } = hum;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (silent ? 0.03 : 0.3));
        oscs.forEach((o) => o.stop(t + 0.35));
        hum = null;
      }
      if (!silent) {
        noise(t, 0.04, "bandpass", 2600, 2, envelope(t, 0.18 * volume, 0.001, 0.03));
        tone(t, 140, "sine", envelope(t, 0.18 * volume, 0.002, 0.07), 0.1, 80);
      }
    },

    // Bottle rocking against the glass shelf.
    clink(volume = 1) {
      const t = audio().currentTime;
      ping(t, rand(2300, 2700), 0.22 * volume, 0.18);
      ping(t + rand(0.08, 0.14), rand(2000, 2400), 0.12 * volume, 0.14);
    },

    // Bottle hitting the shelf: a low knock plus a glassy ring.
    thud(volume = 1) {
      const t = audio().currentTime;
      tone(t, 140, "sine", envelope(t, 0.7 * volume, 0.004, 0.22), 0.3, 50);
      noise(t, 0.12, "lowpass", 900, 0.7, envelope(t, 0.35 * volume, 0.002, 0.08));
      ping(t + 0.01, 1900, 0.12 * volume, 0.35);
    },

    // Liquid glugging out of the bottle.
    pour(volume = 1) {
      const t = audio().currentTime;
      const duration = 1.3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35 * volume, t + 0.08);
      g.gain.setValueAtTime(0.35 * volume, t + duration - 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      const { filter } = noise(t, duration, "bandpass", 600, 4, g);
      // Wobble the filter to make it gurgle.
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 9;
      depth.gain.value = 350;
      lfo.connect(depth).connect(filter.frequency);
      lfo.start(t);
      lfo.stop(t + duration);
    },

    // Acid eating the glass: a long hiss with crackles and popping bubbles.
    sizzle(duration = 6, volume = 1) {
      const t = audio().currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22 * volume, t + 0.6);
      g.gain.setValueAtTime(0.22 * volume, t + duration * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      noise(t, duration, "highpass", 3500, 0.5, g);

      // Crackles and bubble pops scattered through it.
      for (let at = t + 0.2; at < t + duration * 0.85; at += rand(0.03, 0.12)) {
        const fade = 1 - (at - t) / duration;
        if (Math.random() < 0.7) {
          noise(at, 0.03, "bandpass", rand(2500, 7000), 3, envelope(at, rand(0.05, 0.18) * volume * fade, 0.001, 0.02));
        } else {
          tone(at, rand(300, 700), "sine", envelope(at, 0.06 * volume * fade, 0.002, 0.05), 0.07, rand(800, 1400));
        }
      }
    },

    // A drop of acid landing: a short hiss.
    hiss(volume = 1) {
      const t = audio().currentTime;
      noise(t, 0.45, "highpass", 4000, 0.6, envelope(t, 0.12 * volume, 0.01, 0.35));
    },

    // A bottle shattering: impact, a burst of breaking glass, then tinkling shards.
    smash(volume = 1) {
      const t = audio().currentTime;
      tone(t, 110, "sine", envelope(t, 0.6 * volume, 0.003, 0.18), 0.25, 45);
      noise(t, 0.5, "bandpass", 3800, 0.8, envelope(t, 0.7 * volume, 0.002, 0.35));
      noise(t, 0.25, "highpass", 6000, 0.5, envelope(t, 0.4 * volume, 0.001, 0.15));
      for (let i = 0; i < 14; i++) {
        const at = t + 0.02 + Math.pow(Math.random(), 1.6) * 0.9;
        ping(at, rand(2800, 8000), rand(0.04, 0.14) * volume * (1 - (at - t) / 1.2), rand(0.08, 0.3));
      }
    },
  };

  return (name, ...args) => {
    if (!unlocked) return;
    try {
      if (SOUND_FILES[name]) {
        const volume = name === "sizzle" ? args[1] ?? 1 : args[0] ?? 1;
        playFile(name, volume);
      } else {
        sounds[name](...args);
      }
    } catch {
      // Sound is a nice-to-have; never let it break the animation.
    }
  };
})();
