(() => {
  const canvas = document.getElementById("pad");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const blackBtn = document.getElementById("blackBtn");
  const blueBtn = document.getElementById("blueBtn");
  const nibBtns = document.querySelectorAll(".nib-btn");
  const undoBtn = document.getElementById("undoBtn");
  const clearBtn = document.getElementById("clearBtn");
  const copyBtn = document.getElementById("copyBtn");
  const saveBtn = document.getElementById("saveBtn");
  const trimCheck = document.getElementById("trimCheck");
  const assistRange = document.getElementById("assistRange");
  const assistBadge = document.getElementById("assistBadge");
  const statusToast = document.getElementById("statusToast");

  const NIBS = {
    fine: { min: 0.75, max: 2.35, angle: -0.68 },
    medium: { min: 1.05, max: 3.65, angle: -0.68 },
    broad: { min: 1.45, max: 5.10, angle: -0.68 }
  };

  let ink = "#141619";
  let nib = "medium";
  let assist = 0.60;
  let dpr = Math.max(window.devicePixelRatio || 1, 2);
  let drawing = false;
  let history = [];
  let rawLast = null, smoothPt = null, prevPt = null, midPt = null;
  let vel = 0, width = 2.4, distAcc = 0, seed = 0;
  let toastTimer = null;

  function notify(msg) {
    statusToast.textContent = msg;
    statusToast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => statusToast.classList.remove("visible"), 2000);
  }

  function syncButtons() {
    undoBtn.disabled = history.length === 0;
    clearBtn.disabled = history.length === 0;
  }

  function initCanvas() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(Math.round(r.width), 320);
    const h = Math.max(Math.round(r.height), 180);
    dpr = Math.max(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function recolorSurface(targetCanvas, targetCtx, hex) {
    targetCtx.save();
    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.globalCompositeOperation = "source-in";
    targetCtx.fillStyle = hex;
    targetCtx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
    targetCtx.restore();
  }

  function setInkColor(hex) {
    ink = hex;
    blackBtn.classList.toggle("active", hex === "#141619");
    blueBtn.classList.toggle("active", hex === "#0d3b8c");
    recolorSurface(canvas, ctx, hex);
    if (history.length) {
      const tmp = document.createElement("canvas");
      tmp.width = canvas.width; tmp.height = canvas.height;
      const tctx = tmp.getContext("2d");
      history = history.map((snap) => {
        tctx.putImageData(snap, 0, 0);
        recolorSurface(tmp, tctx, hex);
        return tctx.getImageData(0, 0, tmp.width, tmp.height);
      });
    }
  }

  function noise(d, s) {
    return Math.sin(d * 0.19 + s) * 0.45 + Math.sin(d * 0.53 + s * 1.7) * 0.35 + Math.cos(d * 1.31 + s * 0.6) * 0.20;
  }

  function stamp(x, y, radius, v, d, dry) {
    const p = NIBS[nib];
    const n = noise(d, seed);
    const jr = Math.max(0.28, radius * (1 + n * 0.13));
    const rx = jr * 1.28;
    const ry = Math.max(0.32, jr * 0.50 * (1 + n * 0.08));
    let alpha = (0.29 - Math.min(1, v / 2.6) * 0.12 + n * 0.055) * (dry || 1);
    alpha = Math.max(0.04, Math.min(0.42, alpha));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(d * 0.9 + seed) * 0.15, y + Math.cos(d * 0.85 + seed) * 0.15, rx, ry, p.angle, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  }

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 20) history.shift();
    const pt = getPt(e);
    const p = NIBS[nib];
    drawing = true;
    rawLast = pt; smoothPt = { ...pt }; prevPt = { ...pt }; midPt = { x: pt.x, y: pt.y };
    vel = 0; width = (p.min + p.max) * 0.48; distAcc = 0; seed = Math.random() * 100;
    stamp(pt.x, pt.y, width * 0.52, 0.1, 0, 1.15);
    syncButtons();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const raw = getPt(e);
    rawLast = raw;
    const follow = 1 - assist * 0.82;
    const fx = smoothPt.x + (raw.x - smoothPt.x) * follow;
    const fy = smoothPt.y + (raw.y - smoothPt.y) * follow;
    const dt = Math.max(1, raw.t - smoothPt.t);
    const d = Math.hypot(fx - smoothPt.x, fy - smoothPt.y);
    if (d < 0.35) return;
    vel += ((d / dt) - vel) * (0.28 - assist * 0.14);
    const p = NIBS[nib];
    const ratio = 1 - Math.pow(Math.min(vel, 3) / 3, 0.72);
    const targetW = p.min + (p.max - p.min) * ratio;
    const nextW = width + (targetW - width) * (0.30 - assist * 0.14);
    const nextPt = { x: fx, y: fy, t: raw.t };
    const nextMid = { x: (prevPt.x + fx) * 0.5, y: (prevPt.y + fy) * 0.5 };
    const steps = Math.max(6, Math.ceil((Math.hypot(nextMid.x - midPt.x, nextMid.y - midPt.y) + d) * 2.4));
    let px = midPt.x, py = midPt.y;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps, iu = 1 - u;
      const x = iu * iu * midPt.x + 2 * iu * u * prevPt.x + u * u * nextMid.x;
      const y = iu * iu * midPt.y + 2 * iu * u * prevPt.y + u * u * nextMid.y;
      distAcc += Math.hypot(x - px, y - py); px = x; py = y;
      const skip = vel > 2.3 && noise(distAcc * 1.4, seed) < -0.72 ? 0.32 : 1;
      stamp(x, y, (width + (nextW - width) * u) * 0.5, vel, distAcc, skip);
    }
    smoothPt = nextPt; prevPt = nextPt; midPt = nextMid; width = nextW;
  });

  function finishStroke() {
    if (!drawing) return;
    drawing = false;
    if (rawLast && prevPt) {
      const rem = Math.hypot(rawLast.x - prevPt.x, rawLast.y - prevPt.y);
      if (rem > 0.8) {
        const steps = Math.min(16, Math.max(5, Math.ceil(rem * 1.6)));
        for (let i = 1; i <= steps; i++) {
          const u = i / steps;
          const x = midPt.x + (rawLast.x - midPt.x) * u;
          const y = midPt.y + (rawLast.y - midPt.y) * u;
          distAcc += rem / steps;
          stamp(x, y, Math.max(0.3, width * (1 - u * 0.82)) * 0.5, vel + 0.8, distAcc, Math.max(0.18, 1 - u * 0.78));
        }
      }
    }
  }

  canvas.addEventListener("pointerup", finishStroke);
  canvas.addEventListener("pointercancel", finishStroke);

  blackBtn.addEventListener("click", () => setInkColor("#141619"));
  blueBtn.addEventListener("click", () => setInkColor("#0d3b8c"));

  nibBtns.forEach((b) => b.addEventListener("click", () => {
    nib = b.dataset.nib;
    nibBtns.forEach((el) => el.classList.toggle("active", el === b));
  }));

  assistRange.addEventListener("input", () => {
    const v = Number(assistRange.value);
    assist = v / 100;
    assistRange.style.setProperty("--pct", v + "%");
    const lbl = v === 0 ? "Libre" : v <= 30 ? "Suave" : v <= 70 ? "Profesional" : "Caligráfico";
    assistBadge.textContent = v + "% · " + lbl;
  });

  undoBtn.addEventListener("click", () => {
    if (!history.length) return;
    const snap = history.pop();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.putImageData(snap, 0, 0); ctx.restore();
    syncButtons();
  });

  clearBtn.addEventListener("click", () => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore();
    history = [];
    syncButtons();
    notify("Lienzo limpio");
  });

  function trimCanvas(src, pad) {
    const w = src.width, h = src.height;
    const d = src.getContext("2d").getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0, ok = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 4) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          ok = true;
        }
      }
    }
    if (!ok) return null;
    const cx = Math.max(0, minX - pad), cy = Math.max(0, minY - pad);
    const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);
    const out = document.createElement("canvas");
    out.width = cw; out.height = ch;
    out.getContext("2d").drawImage(src, cx, cy, cw, ch, 0, 0, cw, ch);
    return out;
  }

  function getOutputCanvas() {
    if (trimCheck.checked) {
      const trimmed = trimCanvas(canvas, Math.round(18 * dpr));
      if (trimmed) return trimmed;
    }
    return canvas;
  }

  copyBtn.addEventListener("click", async () => {
    if (!history.length) { notify("Dibuja una firma primero"); return; }
    const target = getOutputCanvas();
    try {
      const blobPromise = new Promise((resolve, reject) => {
        target.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG error"))), "image/png");
      });
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })]);
      copyBtn.textContent = "¡Copiada!";
      setTimeout(() => { copyBtn.textContent = "Copiar"; }, 1600);
      notify("¡Firma copiada al portapapeles!");
    } catch (e) {
      notify("No se pudo copiar la imagen");
    }
  });

  saveBtn.addEventListener("click", () => {
    if (!history.length) { notify("Dibuja una firma primero"); return; }
    const target = getOutputCanvas();
    const a = document.createElement("a");
    a.download = "firma-" + new Date().toISOString().slice(0, 10) + ".png";
    a.href = target.toDataURL("image/png");
    a.click();
    notify("¡Firma .PNG descargada!");
  });

  initCanvas();
})();