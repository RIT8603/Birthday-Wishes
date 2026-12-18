// ==========================================
// 1. Web Audio API (Music & Sound Effects)
// ==========================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlayingMusic = false;
    this.musicTimer = null;
    this.noteIndex = 0;

    // Happy Birthday melody (frequency in Hz, duration in ms)
    this.melody = [
      [261.63, 280], [261.63, 220], [293.66, 480], [261.63, 480], [349.23, 480], [329.63, 850],
      [261.63, 280], [261.63, 220], [293.66, 480], [261.63, 480], [392.00, 480], [349.23, 850],
      [261.63, 280], [261.63, 220], [523.25, 480], [440.00, 480], [349.23, 480], [329.63, 480], [293.66, 700],
      [466.16, 280], [466.16, 220], [440.00, 480], [349.23, 480], [392.00, 480], [349.23, 950],
    ];
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playTone(freq, durationMs, type = "triangle", volume = 0.12) {
    this.ensureCtx();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + durationMs / 1000);
  }

  playPop() {
    this.ensureCtx();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(90, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playTick() {
    this.playTone(720, 35, "square", 0.05);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 240, "triangle", 0.16), idx * 95);
    });
  }

  startMusic() {
    if (this.isPlayingMusic) return;
    this.ensureCtx();
    this.isPlayingMusic = true;
    this.scheduleNextNote();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  scheduleNextNote() {
    if (!this.isPlayingMusic) return;
    const [freq, dur] = this.melody[this.noteIndex];
    this.playTone(freq, dur * 0.9, "triangle", 0.1);
    this.noteIndex = (this.noteIndex + 1) % this.melody.length;
    this.musicTimer = setTimeout(() => this.scheduleNextNote(), dur);
  }
}

const sound = new SoundEngine();

// ==========================================
// 2. Canvas Fireworks & Confetti Engine
// ==========================================
const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas.getContext("2d");
let particles = [];
const colors = ["#ffd166", "#ff4d8d", "#4cc9f0", "#06d6a0", "#9b5de5", "#ffffff"];

function resizeFxCanvas() {
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeFxCanvas);
resizeFxCanvas();

function spawnBurst(x, y, count = 45, spread = 7) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * spread + 1.8;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012,
      gravity: 0.12,
    });
  }
}

function launchFireworksShow(bursts = 5) {
  for (let i = 0; i < bursts; i++) {
    setTimeout(() => {
      const x = Math.random() * (window.innerWidth * 0.7) + window.innerWidth * 0.15;
      const y = Math.random() * (window.innerHeight * 0.45) + window.innerHeight * 0.12;
      spawnBurst(x, y, 55, 8);
    }, i * 280);
  }
}

function animateParticles() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  particles = particles.filter((p) => p.alpha > 0.02);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.alpha -= p.decay;

    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, p.alpha);
    fxCtx.fillStyle = p.color;
    fxCtx.beginPath();
    fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fxCtx.fill();
    fxCtx.restore();
  }
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ==========================================
// 3. Entry Gift Box & Top Controls
// ==========================================
const entryScreen = document.getElementById("entry-screen");
const mainContent = document.getElementById("main-content");
const topControls = document.getElementById("top-controls");
const scrollProgressWrap = document.getElementById("scroll-progress-wrap");
const scrollProgressBar = document.getElementById("scroll-progress-bar");
const giftBoxBtn = document.getElementById("gift-box-btn");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const musicLabel = document.getElementById("music-label");
const fireworksBtn = document.getElementById("fireworks-btn");

giftBoxBtn.addEventListener("click", () => {
  sound.playFanfare();
  sound.startMusic();
  launchFireworksShow(6);

  entryScreen.hidden = true;
  mainContent.hidden = false;
  topControls.hidden = false;
  scrollProgressWrap.hidden = false;
  observeReveals();
  updateScrollProgress();
});

musicToggle.addEventListener("click", () => {
  if (sound.isPlayingMusic) {
    sound.stopMusic();
    musicIcon.textContent = "🔇";
    musicLabel.textContent = "संगीत: बंद";
  } else {
    sound.startMusic();
    musicIcon.textContent = "🎵";
    musicLabel.textContent = "संगीत: चालू";
  }
});

fireworksBtn.addEventListener("click", () => {
  sound.playFanfare();
  launchFireworksShow(7);
});

// ==========================================
// 4. Love Counter Button
// ==========================================
const sendLoveBtn = document.getElementById("send-love-btn");
const loveCountEl = document.getElementById("love-count");
let loveCount = Number(localStorage.getItem("sachin_love_count") || 11);
loveCountEl.textContent = loveCount;

sendLoveBtn.addEventListener("click", (e) => {
  loveCount += 1;
  loveCountEl.textContent = loveCount;
  localStorage.setItem("sachin_love_count", String(loveCount));
  sound.playPop();

  const rect = e.currentTarget.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24, 5);
});

// ==========================================
// 5. Balloon Pop Game
// ==========================================
const balloonData = [
  { color: "#ff4d8d", emoji: "🌟", msg: "दुनिया के सबसे बेस्ट और कूल भैया — सचिन भैया!" },
  { color: "#4cc9f0", emoji: "🚀", msg: "नया साल आपके लिए ढेर सारी तरक्की और कामयाबी लाए!" },
  { color: "#9b5de5", emoji: "🍕", msg: "भैया, आज तो आपकी तरफ से शानदार पार्टी पक्की है न? 😋" },
  { color: "#06d6a0", emoji: "💪", msg: "हमेशा स्वस्थ, मस्त और जबरदस्त बने रहो भैया!" },
  { color: "#ff9f1c", emoji: "🦸‍♂️", msg: "बिना केप वाले हमारे असली सुपरहीरो हो आप!" },
  { color: "#f72585", emoji: "❤️", msg: "आपकी मुस्कान ही हमारी सबसे बड़ी खुशी है!" },
];

const balloonStage = document.getElementById("balloon-stage");
const balloonMsgBox = document.getElementById("balloon-message-box");
const poppedCountEl = document.getElementById("popped-count");
const resetBalloonsBtn = document.getElementById("reset-balloons-btn");
let poppedCount = 0;

function renderBalloons() {
  balloonStage.innerHTML = "";
  poppedCount = 0;
  poppedCountEl.textContent = "0";
  resetBalloonsBtn.hidden = true;
  balloonMsgBox.textContent = "किसी भी गुब्बारे पर क्लिक करें! 👆";

  balloonData.forEach((item, index) => {
    const btn = document.createElement("button");
    btn.className = "balloon-btn";
    btn.style.background = `radial-gradient(circle at 30% 30%, #ffffff55, ${item.color})`;
    btn.style.animationDelay = `${index * 0.25}s`;
    btn.setAttribute("aria-label", `गुब्बारा ${index + 1} फोड़ें`);
    btn.textContent = item.emoji;

    btn.addEventListener("click", (e) => {
      if (btn.classList.contains("popped")) return;
      btn.classList.add("popped");
      sound.playPop();

      const rect = e.currentTarget.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28, 6);

      poppedCount += 1;
      poppedCountEl.textContent = String(poppedCount);
      balloonMsgBox.textContent = item.msg;

      if (poppedCount === balloonData.length) {
        resetBalloonsBtn.hidden = false;
        sound.playFanfare();
      }
    });

    balloonStage.appendChild(btn);
  });
}

resetBalloonsBtn.addEventListener("click", renderBalloons);
renderBalloons();

// ==========================================
// 6. Interactive Cake & Candles
// ==========================================
const candlesRow = document.getElementById("candles-row");
const cakeWrapper = document.getElementById("cake-wrapper");
const cakeKnife = document.getElementById("cake-knife");
const cutSeam = document.getElementById("cut-seam");
const cakeInstruction = document.getElementById("cake-instruction");
const blowCandlesBtn = document.getElementById("blow-candles-btn");
const cutCakeBtn = document.getElementById("cut-cake-btn");
const resetCakeBtn = document.getElementById("reset-cake-btn");
const cakeCelebrationMsg = document.getElementById("cake-celebration-msg");

let isSlicingCake = false;
let sliceStartY = 0;
let lastSliceSparkY = 0;

function completeCakeCut() {
  if (cakeWrapper.classList.contains("cut")) return;
  isSlicingCake = false;
  cakeWrapper.classList.remove("ready-to-cut", "slicing");
  cakeWrapper.classList.add("cut");
  sound.playFanfare();
  const rect = cakeWrapper.getBoundingClientRect();
  setTimeout(() => {
    spawnBurst(rect.left + rect.width * 0.68, rect.top + rect.height * 0.5, 45, 7);
    launchFireworksShow(4);
  }, 220);
  cutCakeBtn.hidden = true;
  cakeCelebrationMsg.hidden = false;
  resetCakeBtn.hidden = false;
  cakeInstruction.textContent = "जन्मदिन मुबारक हो, सचिन भैया! 🍰";
}

blowCandlesBtn.addEventListener("click", () => {
  candlesRow.classList.add("blown");
  sound.playPop();
  cakeWrapper.classList.add("ready-to-cut");
  cakeInstruction.textContent = "👇 चाकू (🔪) को पकड़कर नीचे खींचें और केक काटें!";
  blowCandlesBtn.hidden = true;
  cutCakeBtn.hidden = false;
});

cutCakeBtn.addEventListener("click", completeCakeCut);

cakeWrapper.addEventListener("pointerdown", (e) => {
  if (!cakeWrapper.classList.contains("ready-to-cut") || cakeWrapper.classList.contains("cut")) return;
  isSlicingCake = true;
  sliceStartY = e.clientY;
  lastSliceSparkY = e.clientY;
  cakeWrapper.classList.add("slicing");
  cakeWrapper.setPointerCapture(e.pointerId);
});

cakeWrapper.addEventListener("pointermove", (e) => {
  if (!isSlicingCake) return;
  const dy = Math.max(0, Math.min(126, e.clientY - sliceStartY));
  const angle = -28 + (dy / 126) * 34;
  cakeKnife.style.transform = `translateY(${dy}px) rotate(${angle}deg)`;
  cutSeam.style.height = `${dy}px`;

  if (e.clientY - lastSliceSparkY > 22) {
    lastSliceSparkY = e.clientY;
    sound.playTick();
    const rect = cutSeam.getBoundingClientRect();
    spawnBurst(rect.left, rect.top + dy, 8, 2.5);
  }

  if (dy >= 92) {
    completeCakeCut();
  }
});

cakeWrapper.addEventListener("pointerup", () => {
  if (!isSlicingCake) return;
  isSlicingCake = false;
  cakeWrapper.classList.remove("slicing");
  if (!cakeWrapper.classList.contains("cut")) {
    cakeKnife.style.transform = "";
    cutSeam.style.height = "0px";
  }
});

resetCakeBtn.addEventListener("click", () => {
  candlesRow.classList.remove("blown");
  cakeWrapper.classList.remove("cut", "ready-to-cut", "slicing");
  cakeKnife.style.transform = "";
  cutSeam.style.height = "0px";
  blowCandlesBtn.hidden = false;
  cutCakeBtn.hidden = true;
  resetCakeBtn.hidden = true;
  cakeCelebrationMsg.hidden = true;
  cakeInstruction.textContent = "आँखें बंद करें, एक विश मांगें और मोमबत्तियां बुझाएं!";
});

// ==========================================
// 7. Spin the Wheel
// ==========================================
const wheelCanvas = document.getElementById("wheel-canvas");
const wheelCtx = wheelCanvas.getContext("2d");
const spinBtn = document.getElementById("spin-btn");
const wheelResult = document.getElementById("wheel-result");

const wheelSlices = [
  { label: "बॉस ऑफ द डे 👑", color: "#ff4d8d" },
  { label: "भैया से पार्टी! 🍕", color: "#9b5de5" },
  { label: "फुल आराम 🛋️", color: "#00bbf9" },
  { label: "मनपसंद डिनर 🍛", color: "#06d6a0" },
  { label: "बड़ा सा हग 🤗", color: "#f15bb5" },
  { label: "रितेश को ट्रीट 🍦", color: "#ff9f1c" },
];

let wheelAngle = 0;
let isSpinning = false;

function drawWheel() {
  const cx = wheelCanvas.width / 2;
  const cy = wheelCanvas.height / 2;
  const radius = cx - 6;
  const sliceArc = (Math.PI * 2) / wheelSlices.length;

  wheelCtx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);

  wheelSlices.forEach((slice, i) => {
    const start = wheelAngle + i * sliceArc;
    const end = start + sliceArc;

    wheelCtx.beginPath();
    wheelCtx.moveTo(cx, cy);
    wheelCtx.arc(cx, cy, radius, start, end);
    wheelCtx.closePath();
    wheelCtx.fillStyle = slice.color;
    wheelCtx.fill();
    wheelCtx.lineWidth = 2;
    wheelCtx.strokeStyle = "#120826";
    wheelCtx.stroke();

    wheelCtx.save();
    wheelCtx.translate(cx, cy);
    wheelCtx.rotate(start + sliceArc / 2);
    wheelCtx.textAlign = "right";
    wheelCtx.fillStyle = "#ffffff";
    wheelCtx.font = "bold 14px 'Noto Sans Devanagari', sans-serif";
    wheelCtx.fillText(slice.label, radius - 16, 5);
    wheelCtx.restore();
  });

  // Center hub
  wheelCtx.beginPath();
  wheelCtx.arc(cx, cy, 18, 0, Math.PI * 2);
  wheelCtx.fillStyle = "#ffd166";
  wheelCtx.fill();
}

drawWheel();

spinBtn.addEventListener("click", () => {
  if (isSpinning) return;
  isSpinning = true;
  wheelResult.hidden = true;

  const totalRotation = Math.PI * 2 * (5 + Math.random() * 4);
  const startAngle = wheelAngle;
  const duration = 3800;
  const startTime = performance.now();
  let lastTickSlice = -1;

  function step(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - t, 3);

    wheelAngle = startAngle + totalRotation * easeOut;
    drawWheel();

    const sliceArc = (Math.PI * 2) / wheelSlices.length;
    const currentSlice = Math.floor(((wheelAngle % (Math.PI * 2)) / sliceArc));
    if (currentSlice !== lastTickSlice) {
      sound.playTick();
      lastTickSlice = currentSlice;
    }

    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      isSpinning = false;
      // Pointer is at top (-PI/2)
      const normalized = (Math.PI * 1.5 - (wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const winningIndex = Math.floor(normalized / sliceArc) % wheelSlices.length;
      const winner = wheelSlices[winningIndex];

      wheelResult.textContent = `🎉 बधाई हो भैया! आज आपका इनाम है: ${winner.label}`;
      wheelResult.hidden = false;
      sound.playFanfare();
      launchFireworksShow(3);
    }
  }

  requestAnimationFrame(step);
});

// ==========================================
// 8. Flip Cards
// ==========================================
document.querySelectorAll(".flip-card").forEach((card) => {
  const toggleFlip = () => {
    card.classList.toggle("flipped");
    sound.playPop();
  };
  card.addEventListener("click", toggleFlip);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFlip();
    }
  });
});

// ==========================================
// 9. Wish Wall (with localStorage)
// ==========================================
const wishForm = document.getElementById("wish-form");
const senderInput = document.getElementById("sender-name");
const wishInput = document.getElementById("wish-text");
const wishWall = document.getElementById("wish-wall");

const defaultWishes = [
  {
    name: "रितेश (आपका भाई) ❤️",
    text: "जन्मदिन मुबारक हो सचिन भैया! आप मेरे सबसे बड़े हीरो हो। आज तो आपकी तरफ से शानदार पार्टी बनती है भैया! 🍕🎉",
  },
  {
    name: "परिवार की तरफ से 🌟",
    text: "ईश्वर आपको हमेशा अच्छी सेहत, लंबी उम्र और ढेर सारी खुशियां दें! 💐",
  },
];

function loadWishes() {
  try {
    const saved = JSON.parse(localStorage.getItem("sachin_wishes"));
    return Array.isArray(saved) && saved.length > 0 ? saved : defaultWishes;
  } catch {
    return defaultWishes;
  }
}

function renderWishes() {
  const wishes = loadWishes();
  wishWall.innerHTML = "";
  wishes.forEach((w) => {
    const note = document.createElement("div");
    note.className = "wish-note";

    const p = document.createElement("p");
    p.textContent = `"${w.text}"`;

    const span = document.createElement("span");
    span.textContent = `— ${w.name}`;

    note.appendChild(p);
    note.appendChild(span);
    wishWall.appendChild(note);
  });
}

wishForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = senderInput.value.trim();
  const text = wishInput.value.trim();
  if (!name || !text) return;

  const wishes = loadWishes();
  wishes.unshift({ name, text });
  localStorage.setItem("sachin_wishes", JSON.stringify(wishes));

  senderInput.value = "";
  wishInput.value = "";
  renderWishes();
  sound.playFanfare();
  spawnBurst(window.innerWidth / 2, window.innerHeight * 0.6, 30, 6);
});

renderWishes();

// ==========================================
// 10. Scroll Progress, Reveal & Tap Sparkles
// ==========================================
function updateScrollProgress() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
  scrollProgressBar.style.width = `${pct}%`;
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });

function observeReveals() {
  const sections = document.querySelectorAll(".reveal-section");
  if (!("IntersectionObserver" in window)) {
    sections.forEach((s) => s.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  sections.forEach((s) => observer.observe(s));
}

// Tap anywhere on empty background for mini sparkle burst
document.addEventListener("pointerdown", (e) => {
  if (mainContent.hidden) return;
  if (e.target.closest("button, a, input, textarea, canvas, .flip-card")) return;
  spawnBurst(e.clientX, e.clientY, 16, 4.5);
});

// ==========================================
// 11. Golden Scratch Card
// ==========================================
const scratchCanvas = document.getElementById("scratch-canvas");
const scratchCtx = scratchCanvas.getContext("2d", { willReadFrequently: true });
const resetScratchBtn = document.getElementById("reset-scratch-btn");
let isScratching = false;
let scratchRevealed = false;

function initScratchCard() {
  scratchRevealed = false;
  scratchCanvas.style.opacity = "1";
  scratchCanvas.style.pointerEvents = "auto";
  resetScratchBtn.hidden = true;

  const grad = scratchCtx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
  grad.addColorStop(0, "#ffd166");
  grad.addColorStop(0.5, "#f4a261");
  grad.addColorStop(1, "#e9c46a");

  scratchCtx.globalCompositeOperation = "source-over";
  scratchCtx.fillStyle = grad;
  scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

  scratchCtx.fillStyle = "#2c1259";
  scratchCtx.font = "bold 18px 'Noto Sans Devanagari', sans-serif";
  scratchCtx.textAlign = "center";
  scratchCtx.fillText("✨ यहाँ उंगली से स्क्रैच करें ✨", scratchCanvas.width / 2, 72);
  scratchCtx.font = "600 13px 'Noto Sans Devanagari', sans-serif";
  scratchCtx.fillText("पार्टी टाइम सीक्रेट कार्ड 🍕", scratchCanvas.width / 2, 98);
}

function getScratchPos(e) {
  const rect = scratchCanvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * scratchCanvas.width,
    y: ((e.clientY - rect.top) / rect.height) * scratchCanvas.height,
  };
}

function scratchAt(e) {
  if (!isScratching || scratchRevealed) return;
  const { x, y } = getScratchPos(e);
  scratchCtx.globalCompositeOperation = "destination-out";
  scratchCtx.beginPath();
  scratchCtx.arc(x, y, 22, 0, Math.PI * 2);
  scratchCtx.fill();
  checkScratchProgress();
}

function checkScratchProgress() {
  if (scratchRevealed) return;
  const pixels = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let transparent = 0;
  const total = pixels.length / 4;
  for (let i = 3; i < pixels.length; i += 16) {
    if (pixels[i] < 128) transparent += 4;
  }
  if (transparent / total > 0.42) {
    scratchRevealed = true;
    scratchCanvas.style.opacity = "0";
    scratchCanvas.style.pointerEvents = "none";
    resetScratchBtn.hidden = false;
    sound.playFanfare();
    const rect = scratchCanvas.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 42, 7);
  }
}

scratchCanvas.addEventListener("pointerdown", (e) => {
  isScratching = true;
  scratchCanvas.setPointerCapture(e.pointerId);
  scratchAt(e);
});
scratchCanvas.addEventListener("pointermove", scratchAt);
scratchCanvas.addEventListener("pointerup", () => {
  isScratching = false;
});
resetScratchBtn.addEventListener("click", initScratchCard);
initScratchCard();

// ==========================================
// 12. Birthday Josh Meter Slider
// ==========================================
const joshSlider = document.getElementById("josh-slider");
const joshEmoji = document.getElementById("josh-emoji");
const joshStatus = document.getElementById("josh-status");
let joshBlasted = false;

joshSlider.addEventListener("input", () => {
  const val = Number(joshSlider.value);
  joshEmoji.style.transform = `scale(${1 + val / 220})`;

  if (val < 25) {
    joshEmoji.textContent = "😊";
    joshStatus.textContent = `अभी जोश: ${val}% — और बढ़ाओ भैया!`;
    joshBlasted = false;
  } else if (val < 60) {
    joshEmoji.textContent = "😎";
    joshStatus.textContent = `अभी जोश: ${val}% — मूड बन रहा है!`;
    joshBlasted = false;
  } else if (val < 95) {
    joshEmoji.textContent = "🔥";
    joshStatus.textContent = `अभी जोश: ${val}% — फुल स्वैग मोड ऑन!`;
    joshBlasted = false;
  } else {
    joshEmoji.textContent = "🚀";
    joshStatus.textContent = `जोश: ${val}% — 100% बर्थडे पार्टी ब्लास्ट! 🎉`;
    if (!joshBlasted) {
      joshBlasted = true;
      sound.playFanfare();
      launchFireworksShow(4);
    }
  }
});

// ==========================================
// 13. Ambient Background Bokeh & Stars Canvas
// ==========================================
const bgCanvas = document.getElementById("bg-canvas");
const bgCtx = bgCanvas.getContext("2d");
let bgOrbs = [];

function resizeBgCanvas() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeBgCanvas);
resizeBgCanvas();

function initBgOrbs() {
  const count = Math.min(36, Math.max(18, Math.floor(window.innerWidth / 24)));
  bgOrbs = Array.from({ length: count }, () => ({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 14 + 3,
    vy: -(Math.random() * 0.45 + 0.15),
    vx: (Math.random() - 0.5) * 0.25,
    alpha: Math.random() * 0.32 + 0.08,
    twinkle: Math.random() * Math.PI * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
}

function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  for (const o of bgOrbs) {
    o.y += o.vy;
    o.x += o.vx;
    o.twinkle += 0.025;

    if (o.y < -o.r * 2) o.y = bgCanvas.height + o.r * 2;
    if (o.x < -o.r * 2) o.x = bgCanvas.width + o.r * 2;
    if (o.x > bgCanvas.width + o.r * 2) o.x = -o.r * 2;

    const curAlpha = o.alpha * (0.65 + 0.35 * Math.sin(o.twinkle));
    bgCtx.save();
    bgCtx.globalAlpha = curAlpha;
    bgCtx.fillStyle = o.color;
    bgCtx.beginPath();
    bgCtx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    bgCtx.fill();
    bgCtx.restore();
  }

  requestAnimationFrame(animateBg);
}

initBgOrbs();
animateBg();

// ==========================================
// 14. Interactive Sachin Bhaiya Photo Tap
// ==========================================
const bhaiyaPhotoBtn = document.getElementById("bhaiya-photo-btn");
const photoCompliment = document.getElementById("photo-compliment");
const photoCompliments = [
  "सबसे हैंडसम भैया! 😎✨",
  "आज के बर्थडे किंग! 👑🔥",
  "फुल स्वैग और स्टाइल! 🚀",
  "पार्टी देने वाले बेस्ट भैया! 🍕😄",
];
let complimentIdx = 0;

bhaiyaPhotoBtn.addEventListener("click", (e) => {
  sound.playPop();
  photoCompliment.textContent = photoCompliments[complimentIdx];
  complimentIdx = (complimentIdx + 1) % photoCompliments.length;
  const rect = e.currentTarget.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34, 6);
});
