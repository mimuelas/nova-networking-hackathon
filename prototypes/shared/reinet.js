// ReiNet prototypes: shared runtime (screen router, haptics, click sound, points, toast, dial).
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- Sound + haptics ----------
  let audio = null;
  let soundOn = localStorage.getItem("reinet.sound") !== "off";
  function click(freq = 1800, dur = 0.018, gain = 0.06) {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + dur + 0.01);
    } catch (_) { /* audio not available */ }
  }
  function haptic(ms = 8) { if (navigator.vibrate) navigator.vibrate(ms); }
  function tick() { click(); haptic(6); }
  function thunk() { click(420, 0.05, 0.08); haptic(14); }

  // ---------- Points (shared across variants) ----------
  const POINTS_KEY = "reinet.points";
  function points() { return parseInt(localStorage.getItem(POINTS_KEY) || "120", 10); }
  function addPoints(n, why) {
    const v = points() + n;
    localStorage.setItem(POINTS_KEY, String(v));
    renderPoints();
    toast(`<b>+${n}</b> pts · ${why}`);
    return v;
  }
  function renderPoints() { $$("[data-points]").forEach((el) => (el.textContent = points())); }

  // ---------- Toast ----------
  let toastEl, toastTimer;
  function toast(html) {
    toastEl = toastEl || Object.assign(document.body.appendChild(document.createElement("div")), { className: "toast" });
    toastEl.innerHTML = html;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // ---------- Router ----------
  function show(id) {
    const target = document.getElementById(id);
    if (!target || !target.classList.contains("screen")) return;
    $$(".screen.on").forEach((s) => s.classList.remove("on"));
    target.classList.add("on");
    // the browser also jumps to the #anchor; undo it after that jump
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
    document.dispatchEvent(new CustomEvent("screen", { detail: id }));
  }
  function go(id) {
    if (location.hash.slice(1) === id) show(id);
    else location.hash = id;
  }
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));

  // Any element with data-go="screenId" navigates; data-key adds the key click.
  document.addEventListener("click", (e) => {
    const k = e.target.closest(".key, .chip, [data-go]");
    if (k && !k.disabled) tick();
    const g = e.target.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.dataset.go); }
  });

  // ---------- Sound toggle ----------
  function initSoundToggle() {
    $$("[data-sound]").forEach((b) => {
      b.setAttribute("aria-pressed", String(soundOn));
      b.textContent = soundOn ? "SND on" : "SND off";
      b.addEventListener("click", () => {
        soundOn = !soundOn;
        localStorage.setItem("reinet.sound", soundOn ? "on" : "off");
        b.setAttribute("aria-pressed", String(soundOn));
        b.textContent = soundOn ? "SND on" : "SND off";
      });
    });
  }

  // ---------- Dial (rotary encoder with detents) ----------
  // el: container; count: positions; onChange(i)
  function dial(el, count, onChange, start = 0) {
    const step = 270 / Math.max(count - 1, 1); // sweep of 270 degrees
    const startAngle = -135;
    let index = start;
    let dragging = false;
    let lastAngle = 0;
    let acc = 0;
    const cap = el.querySelector(".dial-cap");

    // ticks + labels
    const ring = el.querySelector(".dial-ring");
    for (let i = 0; i < count; i++) {
      const a = startAngle + i * step;
      const t = document.createElement("span");
      t.className = "dial-tick";
      t.style.transform = `rotate(${a}deg) translateY(calc(var(--dial) / -2 - 14px))`;
      t.dataset.i = i;
      const n = document.createElement("span");
      n.className = "dial-num";
      n.textContent = String(i + 1).padStart(2, "0");
      const rad = ((a - 90) * Math.PI) / 180;
      n.style.left = `calc(50% + ${Math.cos(rad)} * (var(--dial) / 2 + 32px))`;
      n.style.top = `calc(50% + ${Math.sin(rad)} * (var(--dial) / 2 + 32px))`;
      n.dataset.i = i;
      ring.append(t, n);
      n.addEventListener("click", () => set(i));
    }

    function render() {
      cap.style.transform = `rotate(${startAngle + index * step}deg)`;
      $$(".dial-tick, .dial-num", el).forEach((x) => x.classList.toggle("on", +x.dataset.i === index));
      el.setAttribute("aria-valuenow", String(index + 1));
    }
    function set(i, silent) {
      const n = Math.max(0, Math.min(count - 1, i));
      if (n !== index) { index = n; tick(); if (!silent) onChange(index); }
      render();
    }
    function angleOf(e) {
      const r = cap.getBoundingClientRect();
      return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    }
    cap.addEventListener("pointerdown", (e) => {
      dragging = true; acc = 0; lastAngle = angleOf(e);
      cap.setPointerCapture(e.pointerId);
    });
    cap.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const a = angleOf(e);
      let d = a - lastAngle;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      lastAngle = a;
      acc += d;
      if (Math.abs(acc) >= step * 0.55) { set(index + Math.sign(acc)); acc = 0; }
    });
    const end = () => { dragging = false; };
    cap.addEventListener("pointerup", end);
    cap.addEventListener("pointercancel", end);
    el.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set(index + 1); }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set(index - 1); }
    });
    el.addEventListener("wheel", (e) => { e.preventDefault(); set(index + (e.deltaY > 0 ? 1 : -1)); }, { passive: false });
    el.setAttribute("role", "slider");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-valuemin", "1");
    el.setAttribute("aria-valuemax", String(count));
    render();
    return { set, get: () => index };
  }

  // ---------- Typed log lines ----------
  function typeLines(el, lines, { delay = 520, done } = {}) {
    el.innerHTML = "";
    let i = 0;
    const next = () => {
      if (i >= lines.length) { if (done) done(); return; }
      const div = document.createElement("div");
      div.innerHTML = lines[i++];
      el.appendChild(div);
      click(2400, 0.008, 0.03);
      setTimeout(next, delay);
    };
    next();
  }

  function boot(first) {
    initSoundToggle();
    renderPoints();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    show(location.hash.slice(1) || first);
    window.addEventListener("load", () => setTimeout(() => window.scrollTo(0, 0), 0));
  }

  window.RN = { $, $$, go, show, tick, thunk, haptic, toast, addPoints, points, renderPoints, dial, typeLines, boot };
})();
