// =========================================================================
// 1. Scroll Progress Bar + Scroll-Spy Active Nav + KPI Count-Up
// =========================================================================
const scrollProgress = document.getElementById("scrollProgress");
const navLinks = document.querySelectorAll(".nav-link[data-spy]");
const sections = ["work", "bugsense-lab", "stack", "education", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollProgress && docHeight > 0) {
    scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
  }

  let current = "";
  sections.forEach((sec) => {
    if (scrollTop >= sec.offsetTop - 200) current = sec.id;
  });
  navLinks.forEach((a) => a.classList.toggle("active", a.dataset.spy === current));
});

function animateCounters() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = (target * eased).toFixed(decimals);
      el.textContent = `${val}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}
animateCounters();

// =========================================================================
// 2. Dark / Light Editorial Theme Toggle
// =========================================================================
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeIcon) themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  try { localStorage.setItem("abhilash_theme", theme); } catch {}
}

const savedTheme = (() => {
  try { return localStorage.getItem("abhilash_theme"); } catch { return null; }
})();
setTheme(savedTheme || "dark");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    showToast(next === "light" ? "Switched to Light Editorial mode" : "Switched to Dark Obsidian mode");
  });
}

// =========================================================================
// 3. Interactive Neural Constellation Canvas
// =========================================================================
(function initCanvas() {
  const canvas = document.getElementById("neuralCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, nodes;
  const mouse = { x: -999, y: -999 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(54, Math.floor((w * h) / 28000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 0.8
    }));
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  function tick() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const nodeColor = isLight ? "rgba(15, 23, 42, 0.35)" : "rgba(244, 244, 246, 0.35)";
    const lineRgb = isLight ? "15, 23, 42" : "255, 255, 255";

    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 145) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dist / 145) * 0.08})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 175) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - md / 175) * 0.25})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
    requestAnimationFrame(tick);
  }

  resize();
  tick();
})();

// =========================================================================
// 4. Spotlight Glow + Subtle 3D Tilt on Cards
// =========================================================================
function bindCardMotion() {
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.onmousemove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (card.classList.contains("tilt-card")) {
        const rx = ((y / rect.height) - 0.5) * -5;
        const ry = ((x / rect.width) - 0.5) * 5;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      }
    };
    card.onmouseleave = () => {
      if (card.classList.contains("tilt-card")) {
        card.style.transform = "";
      }
    };
  });
}

// =========================================================================
// 5. Playable Hero AI Sandbox (Nivesh Rakshak + BugSense)
// =========================================================================
const sandboxBody = document.getElementById("sandboxBody");
const sandboxTabs = document.querySelectorAll(".c-tab[data-sandbox]");
let activeSandbox = "nivesh";

const NIVESH_PRESETS = [
  {
    label: "VIP Stock Scam",
    text: "Admin +44 7911 882341: Join Motilal FII VIP Club! Guaranteed 300% IPO allotment profit. Download motilal-pro-vip.apk and pay margin to ravi9812@okicici."
  },
  {
    label: "Pump & Dump Tip",
    text: "Urgent upper-circuit buy call on smallcap stock XYZ! Admin +971 50 442 1190 promises 2x returns in 5 days. Transfer ₹50,000 to personal UPI."
  },
  {
    label: "Normal Family Chat",
    text: "Hey, let's check our SIP statement on Zerodha Coin this weekend and discuss long-term Nifty 50 index funds."
  }
];

const BUGSENSE_PRESETS = [
  {
    label: "Race Condition",
    text: "NullPointerException in utility thread when AbstractRecord.getLockCount() runs concurrently without synchronization."
  },
  {
    label: "Memory Leak",
    text: "OutOfMemoryError heap space exhausted after caching session objects in static HashMap that are never evicted or freed."
  },
  {
    label: "Deadlock",
    text: "Two worker threads hang indefinitely waiting on mutually acquired monitor locks while flushing the connection pool."
  }
];

function evaluateNivesh(input) {
  const masked = input.replace(/(\+\d{1,3})[\s-]?\d[\d\s-]{6,12}/g, (_, cc) => `<span class="masked-token">[PHONE:${cc}-XXXX]</span>`);
  const rules = [];
  if (/\+(?!91)\d{1,3}[\s-]?\d{4,}/.test(input)) rules.push("Foreign Admin Country Code");
  if (/guaranteed|300%|2x returns|sure\s*shot|upper[- ]circuit/i.test(input)) rules.push("Guaranteed Return Claim");
  if (/\.apk|sideload|download .*pro/i.test(input)) rules.push("APK Sideloading Risk");
  if (/okicici|okhdfcbank|@ybl|personal upi|margin to/i.test(input)) rules.push("Personal UPI Margin Trap");
  if (/vip club|fii|qib|motilal.*vip/i.test(input)) rules.push("SEBI Broker Impersonation");

  let level = "clean", label = "NO_RED_FLAGS_FOUND";
  if (rules.length >= 2) { level = "high"; label = "HIGH_RISK"; }
  else if (rules.length === 1) { level = "caution"; label = "CAUTION"; }

  return { masked, rules, level, label };
}

function evaluateBugSense(input) {
  const lower = input.toLowerCase();
  const signals = [];
  let category = "Processing Error", root = "Semantic", conf = 52;
  let score = 0.41;

  if (/deadlock|hang|mutually|lock.*wait/i.test(lower)) {
    category = "Deadlock"; root = "Concurrency"; conf = 78; score = 0.64;
    ["deadlock", "hang", "locks", "wait"].forEach((w) => { if (lower.includes(w)) signals.push(w); });
  } else if (/outofmemory|memory|leak|heap|cache|evict|freed/i.test(lower)) {
    category = "Memory Leak"; root = "Memory"; conf = 75; score = 0.61;
    ["outofmemoryerror", "heap", "cache", "static", "freed", "leak"].forEach((w) => { if (lower.includes(w)) signals.push(w); });
  } else if (/thread|concurrent|race|nullpointer|synchroniz|lockcount/i.test(lower)) {
    category = "Race Condition"; root = "Concurrency"; conf = 61; score = 0.54;
    ["thread", "concurrent", "nullpointerexception", "synchronization", "lock"].forEach((w) => { if (lower.includes(w)) signals.push(w); });
  } else {
    signals.push("tf-idf 1-2g");
  }

  const band = score >= 0.569 ? "Very Similar" : score >= 0.407 ? "Similar" : "Related";
  return { category, root, conf, score, band, signals };
}

function renderSandbox(mode, presetIdx = 0) {
  activeSandbox = mode;
  const presets = mode === "nivesh" ? NIVESH_PRESETS : BUGSENSE_PRESETS;
  const initialText = presets[presetIdx].text;

  sandboxBody.innerHTML = `
    <div class="preset-row">
      ${presets
        .map(
          (p, i) => `<button class="preset-btn ${i === presetIdx ? "active" : ""}" data-preset="${i}">${p.label}</button>`
        )
        .join("")}
    </div>
    <textarea class="sandbox-textarea" id="sandboxInput" aria-label="Test input">${initialText}</textarea>
    <div class="sandbox-run-row">
      <span class="mono-xs">${mode === "nivesh" ? "LOCAL CLIENT-SIDE SIMULATOR" : "CLIENT-SIDE NLP TRIAGE DEMO"}</span>
      <button class="btn-primary btn-sm" id="runSandboxBtn">${mode === "nivesh" ? "Run Zero-PII Check ▸" : "Analyze Bug ▸"}</button>
    </div>
    <div class="sandbox-output" id="sandboxOutput"></div>
  `;

  const inputEl = document.getElementById("sandboxInput");
  const outEl = document.getElementById("sandboxOutput");

  function runCheck() {
    const val = inputEl.value.trim();
    if (!val) return;
    if (mode === "nivesh") {
      const res = evaluateNivesh(val);
      outEl.innerHTML = `
        <div class="verdict-header">
          <span>verdict · <strong style="color:var(--text-1)">${res.rules.length}/12 rules</strong></span>
          <span class="verdict-pill ${res.level}">${res.label}</span>
        </div>
        <div class="masked-preview">masked: ${res.masked}</div>
        <div class="rule-hits">
          ${res.rules.length ? res.rules.map((r) => `<span>⚠ ${r}</span>`).join("") : `<span>✓ No scam signals detected (never marked "safe")</span>`}
        </div>
      `;
    } else {
      const res = evaluateBugSense(val);
      outEl.innerHTML = `
        <div class="verdict-header">
          <span>root_cause: <strong style="color:var(--emerald)">${res.root}</strong></span>
          <span class="verdict-pill caution">${res.category} (${res.conf}%)</span>
        </div>
        <div class="masked-preview">
          hybrid_top1: <span class="signal-token">score ${res.score.toFixed(2)} (${res.band})</span> · 0.70·cos + 0.15·P(cat) + 0.15·P(rc)
        </div>
        <div class="rule-hits">
          ${res.signals.map((s) => `<span>signal: ${s}</span>`).join("")}
        </div>
      `;
    }
  }

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      inputEl.value = presets[parseInt(btn.dataset.preset, 10)].text;
      runCheck();
    });
  });

  document.getElementById("runSandboxBtn").addEventListener("click", runCheck);
  runCheck();
}

sandboxTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    sandboxTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    renderSandbox(tab.dataset.sandbox);
  });
});
renderSandbox("nivesh");

// =========================================================================
// 6. Interactive Nivesh Rakshak Pipeline Stage Inspector
// =========================================================================
const ARCH_STAGES = [
  {
    title: "STAGE 01 · ZERO-PII BROWSER SANITIZER",
    body: "Regex + Unicode normalizer masks every phone number locally ([PHONE:+44-XXXX]) while preserving country codes for foreign-admin detection. Verified by an automated log-capture zero-PII leak test."
  },
  {
    title: "STAGE 02 · GEMINI 4 STRUCTURED EXTRACTION",
    body: "gemini-4-hydrogen parses text, safe in-memory WhatsApp .zip exports, QR UPI URIs, and Vision OCR screenshots into strict Pydantic v2 JSON inside <<<UNTRUSTED_CONTENT>>> delimiters."
  },
  {
    title: "STAGE 03 · DETERMINISTIC RULES + SEARCH GROUNDING",
    body: "Cross-checks 6 dated reference snapshots (SEBI intermediaries, NSE/BSE ASM/GSM, NPCI UPI handles, Levenshtein/homoglyph typosquats) augmented by gemini-4-argon Google Search Grounding; enforce_source_citations() drops uncited claims."
  },
  {
    title: "STAGE 04 · MULTILINGUAL ELDER MODE & RECOVERY",
    body: "Outputs natural verdicts in English, Hindi, and Kannada with Web Speech API readout, offline PWA scam-stage playbook, downloadable Evidence Card PNG, and masked Cybercrime 1930 / SEBI SCORES complaint drafts."
  }
];

const archDetail = document.getElementById("archDetail");
const archNodes = document.querySelectorAll(".arch-node[data-stage]");

function selectArchStage(idx) {
  const s = ARCH_STAGES[idx];
  if (!s || !archDetail) return;
  archNodes.forEach((n) => n.classList.toggle("active", parseInt(n.dataset.stage, 10) === idx));
  archDetail.innerHTML = `<strong>${s.title}</strong>${s.body}`;
}

archNodes.forEach((node) => {
  node.addEventListener("click", () => selectArchStage(parseInt(node.dataset.stage, 10)));
});
selectArchStage(0);

// =========================================================================
// 7. Project Catalog + Filtering + Case Study Drawer
// =========================================================================
const PROJECTS = [
  {
    id: "nivesh-rakshak",
    featured: true,
    title: "Nivesh Rakshak — Privacy-First Investment-Scam Checker",
    badge: "Live on Cloud Run · Gemini 4 Sprint",
    badgeStyle: "chip-emerald",
    categories: ["genai", "ml", "fullstack"],
    summary:
      "Production multimodal PWA & FastAPI verification engine protecting Indian retail investors from WhatsApp/Telegram fraud with Gemini 4 Vision/Search Grounding and 12 deterministic SEBI/NSE/NPCI rules.",
    metrics: ["100% F1 (60-Chat Eval)", "0.034s p95 Latency", "64 CI Tests Passing"],
    tags: ["Gemini 4 API", "FastAPI", "React 19", "TypeScript", "Google Cloud Run", "Firestore", "Docker"],
    repoUrl: "https://github.com/Abhilash0328/nivesh-rakshak",
    liveUrl: "https://nivesh-rakshak-3apdflhynq-as.a.run.app",
    demoUrl: "https://youtu.be/VuGGJoiwT2Y",
    details: {
      problem:
        "Indian retail investors lose crores yearly to WhatsApp/Telegram investment scams (fake SEBI brokers, foreign VIP clubs, sideloaded APKs, personal-UPI traps, pump-and-dump stocks). Manual verification across SEBI, NSE/BSE, and NPCI is slow and English-only, while users fear sharing personal chats.",
      approach: [
        "Masks phone numbers locally in the browser ([PHONE:+44-XXXX]) before upload so raw digits and chat text are never stored or logged.",
        "Extracts structured signals with gemini-4-hydrogen (strict Pydantic v2 JSON schema + Vision OCR + safe in-memory .zip extraction) inside untrusted-content delimiters.",
        "Verifies deterministically against 6 dated reference snapshots (SEBI intermediaries, NSE/BSE ASM/GSM surveillance, SEBI warnings, NPCI UPI handles, typosquat/homoglyph domains, stock volume spikes) augmented by gemini-4-argon Grounding with Google Search.",
        "Computes verdicts via 12 weighted Python rules (HIGH_RISK / CAUTION / NO_RED_FLAGS_FOUND — never 'safe') and drops any claim lacking a cited official URL.",
        "Ships Elder Mode guidance in English, Hindi, and Kannada with voice readout, Evidence Card PNG export, and masked Cybercrime 1930 / SEBI SCORES / Bank dispute drafts across 2 Google Cloud Run containers."
      ],
      impact: [
        "60-Chat Multilingual Benchmark: 100.00% Precision · 100.00% Recall · 100.00% F1 (42 TP, 0 FP, 18 TN, 0 FN).",
        "Live Cloud Run Smoke Test: p95 latency = 0.034s (well under 15s target) with 64 automated Python/TypeScript tests passing and 0 ruff/tsc errors."
      ]
    }
  },
  {
    id: "paper-trail",
    title: "Paper Trail — Supply Chain Control Tower",
    badge: "🏆 Winner · EXCEPTIONS 2026 @ RVCE",
    badgeStyle: "chip-emerald",
    categories: ["ml", "genai", "streaming", "fullstack"],
    visual: {
      svg: `<svg width="132" height="34" viewBox="0 0 132 34" fill="none"><path d="M8 26 L42 10 L84 22 L122 8" stroke="#34d399" stroke-width="2" stroke-linecap="round"/><path d="M42 10 L84 6 L122 8" stroke="rgba(148,163,184,0.45)" stroke-width="1.4" stroke-dasharray="3 3"/><circle cx="8" cy="26" r="3.5" fill="#f59e0b"/><circle cx="42" cy="10" r="3.5" fill="#34d399"/><circle cx="84" cy="22" r="4" fill="#38bdf8"/><circle cx="122" cy="8" r="3.5" fill="#10b981"/></svg>`,
      top: "0.9927 R² · 0.9787 AUC",
      sub: "Dual-XGBoost + NetworkX"
    },
    summary:
      "Winning 4-checkpoint real-time fleet & warehouse intelligence platform combining live GPS/SSE telemetry, SHA-256 hash-chained audit logs, Dual-XGBoost ETA & route-risk ML, NetworkX K-shortest-path rerouting, and a Gemini Agentic Copilot.",
    metrics: ["66.6% Lower ETA MAE", "0.9787 Risk ROC-AUC", "SHA-256 Audit Chain"],
    tags: ["FastAPI", "XGBoost", "NetworkX", "Gemini Copilot", "Next.js 15", "Leaflet", "PostgreSQL / Supabase"],
    repoUrl: "https://github.com/Abhilash0328/RV_Exceptions",
    details: {
      problem:
        "Traditional shipment trackers collapse when cellular dead zones drop GPS pings, storm corridors invalidate naive speed-based ETAs, or regional warehouse stockouts require multi-hop rerouting around failed hubs.",
      approach: [
        "Architected a dual-stream FastAPI + PostgreSQL/Supabase control plane separating high-frequency GPS vehicle telemetry (snap-to-route, dead-zone packet replay, coalesced SSE streaming, and QR mobile /driver device GPS) from a SHA-256 hash-chained tamper-evident audit log.",
        "Trained a Dual-XGBoost ML engine over 6,000 multi-modal trips (18 features): XGBRegressor predicting physics-anchored ETA multipliers with counterfactual delay attribution, and XGBClassifier scoring SLA breach probability.",
        "Built a NetworkX multi-objective optimizer (Yen's K-Shortest Simple Paths + UK DEFRA freight CO₂ factors) ranking AI_RECOMMENDED, FASTEST, GREENEST, and MOST_RELIABLE routes while auto-pruning failed hubs, paired with a Smart Warehouse stockout watchdog and Gemini tool-calling Ops Copilot."
      ],
      impact: [
        "Won 1st Place at EXCEPTIONS 2026 (Branch Wars: Code Edition, Path 4) at RV College of Engineering.",
        "Holdout ML Evaluation (1,200 test trips): XGBRegressor cut ETA MAE from 30.42 min (naive) to 10.15 min (66.6% reduction, R² = 0.9927); XGBClassifier reached ROC-AUC = 0.9787 and F1 = 0.9400."
      ]
    }
  },
  {
    id: "bugsense",
    title: "BugSense — Software Failure Analysis",
    badge: "MCA Capstone · In Progress",
    badgeStyle: "chip-amber",
    categories: ["ml"],
    visual: {
      svg: `<svg width="132" height="34" viewBox="0 0 132 34" fill="none"><rect x="2" y="24" width="16" height="8" rx="2" fill="rgba(148,163,184,0.35)"/><rect x="24" y="16" width="16" height="16" rx="2" fill="rgba(245,158,11,0.55)"/><rect x="46" y="10" width="16" height="22" rx="2" fill="#f59e0b"/><rect x="68" y="6" width="16" height="26" rx="2" fill="#10b981"/><rect x="90" y="3" width="16" height="29" rx="2" fill="#34d399"/><path d="M10 21 L32 14 L54 9 L76 5 L98 2" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="2 2"/></svg>`,
      top: "0.803 Macro-F1",
      sub: "50-fold leakage-free CV"
    },
    summary:
      "Offline NLP classification & probability-weighted retrieval assistant trained on 367 real Java bug reports. Predicts 12 failure categories, 3 root causes, and retrieves top-5 historical bugs with explanations.",
    metrics: ["0.803 Root-Cause F1", "+14.1% Hit@5 Lift", "50-Fold CV"],
    tags: ["Python", "Scikit-learn", "TF-IDF", "Streamlit", "SQLite", "Joblib"],
    repoUrl: "",
    repoNote: "Active Capstone · Repo Coming Soon",
    details: {
      problem:
        "Free-text bug reports defeat keyword search in issue trackers, and small labelled bug benchmarks suffer from severe evaluation leakage under naive train/test splits.",
      approach: [
        "Cleaned 371 raw reports into 367 labelled Java bugs (Hirsch & Hofer benchmark) via modular scripts (clean_data.py, train.py, evaluate.py, bug_engine.py).",
        "Fitted TF-IDF (1–2 grams, sublinear TF) + 33 domain keyword signals strictly inside each CV fold to guarantee zero leakage.",
        "Paired Logistic Regression (12 failure categories) with Naive Bayes (3 root causes) and designed a probability-weighted hybrid retriever (0.70 cosine + 0.15 P(cat) + 0.15 P(rc)).",
        "Packaged artifacts in joblib inside a local Streamlit + 5-table SQLite app with salted PBKDF2-SHA256 login, human-in-the-loop correction, word-weight explanations, and fix playbooks."
      ],
      impact: [
        "Root Cause Macro-F1: 0.803 ± 0.050 vs. 0.170 baseline.",
        "Failure Category Macro-F1: 0.443 ± 0.051 vs. 0.027 baseline (Deadlock 0.76, Memory Leak 0.75).",
        "Similar-bug Hit@5 lifted from 0.534 → 0.675 (+14.1%) and 0.647 on completely unseen projects; MRR improved 0.525 → 0.572."
      ]
    }
  },
  {
    id: "insidershield",
    title: "InsiderShield — Real-Time Threat Detection",
    badge: "Streaming + GenAI",
    badgeStyle: "chip-violet",
    categories: ["ml", "streaming", "genai"],
    visual: {
      svg: `<svg width="132" height="34" viewBox="0 0 132 34" fill="none"><path d="M2 22 C14 22 18 10 28 14 C38 18 44 26 56 16 C68 6 76 4 86 15 C96 26 106 9 118 11 L130 11" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/><circle cx="76" cy="8" r="4" fill="#fb7185"/><circle cx="76" cy="8" r="8" stroke="#fb7185" stroke-opacity="0.35"/></svg>`,
      top: "Kafka → Spark",
      sub: "7-day anomaly forecast"
    },
    summary:
      "Real-time security analytics platform combining a simulated Kafka-to-Spark streaming pipeline, 7-day breach risk forecasting, K-Means behavioral clustering, and Gemini API executive PDF reports.",
    metrics: ["Kafka → Spark Pipeline", "7-Day Risk Forecast", "Gemini API Reports"],
    tags: ["Apache Kafka", "Apache Spark", "Scikit-learn", "K-Means", "Gemini API", "Python"],
    repoUrl: "https://github.com/Abhilash0328/InsiderShield",
    details: {
      problem:
        "Security teams struggle to parse raw user-activity logs in real time and often catch insider breaches only after sensitive data has already leaked.",
      approach: [
        "Co-developed a simulated Kafka-to-Spark event streaming pipeline handling user activity telemetry end-to-end from ingestion to alerting.",
        "Trained a 7-day-ahead breach risk forecasting model and applied K-Means clustering to segment behavioral baselines and flag anomalous users.",
        "Integrated the Gemini API to translate raw alert telemetry into plain-English incident summaries.",
        "Added one-click PDF export generating audit-ready incident reports for every flagged alert."
      ],
      impact: [
        "Unified streaming ingestion, unsupervised anomaly detection, and generative AI summarization into a single analyst triage console.",
        "Removed manual log reading by automatically generating structured, audit-ready incident PDFs."
      ]
    }
  },
  {
    id: "complaint-prediction",
    title: "Public Complaint Resolution Prediction",
    badge: "ML & Geospatial",
    badgeStyle: "chip-muted",
    categories: ["ml"],
    visual: {
      svg: `<svg width="132" height="34" viewBox="0 0 132 34" fill="none"><rect x="2" y="3" width="18" height="12" rx="3" fill="rgba(16,185,129,0.28)"/><rect x="24" y="3" width="18" height="12" rx="3" fill="rgba(245,158,11,0.55)"/><rect x="46" y="3" width="18" height="12" rx="3" fill="rgba(251,113,133,0.65)"/><rect x="68" y="3" width="18" height="12" rx="3" fill="rgba(16,185,129,0.45)"/><rect x="90" y="3" width="18" height="12" rx="3" fill="rgba(245,158,11,0.35)"/><rect x="2" y="19" width="18" height="12" rx="3" fill="rgba(16,185,129,0.55)"/><rect x="24" y="19" width="18" height="12" rx="3" fill="rgba(16,185,129,0.35)"/><rect x="46" y="19" width="18" height="12" rx="3" fill="rgba(245,158,11,0.6)"/><rect x="68" y="19" width="18" height="12" rx="3" fill="rgba(251,113,133,0.45)"/><rect x="90" y="19" width="18" height="12" rx="3" fill="rgba(16,185,129,0.5)"/></svg>`,
      top: "Random Forest",
      sub: "Geo SLA hotspot map"
    },
    summary:
      "End-to-end machine learning pipeline and color-coded geospatial analytics dashboard estimating civic complaint turnaround times across departments and geographic zones.",
    metrics: ["Random Forest Pipeline", "Geospatial Maps", "SLA Bottleneck View"],
    tags: ["Python", "Pandas", "Scikit-learn", "Random Forest", "Plotly", "Streamlit"],
    repoUrl: "",
    repoNote: "ML & Geospatial Case Study",
    details: {
      problem:
        "Municipal departments lack data-driven visibility into expected complaint resolution times and which geographical areas fall behind SLA targets.",
      approach: [
        "Cleaned historical complaint records and conducted exploratory data analysis to uncover resolution delay drivers.",
        "Engineered domain features across complaint category and department and trained a Random Forest model.",
        "Built interactive, color-coded geographical maps comparing resolution performance across regions."
      ],
      impact: [
        "Enabled civic decision-makers to identify slow-performing regions and allocate field resources proactively."
      ]
    }
  },
  {
    id: "appetite",
    title: "APPETITE — Donation Management Platform",
    badge: "Full-Stack Web",
    badgeStyle: "chip-muted",
    categories: ["fullstack"],
    visual: {
      svg: `<svg width="132" height="34" viewBox="0 0 132 34" fill="none"><rect x="2" y="9" width="32" height="16" rx="4" stroke="#f59e0b" stroke-opacity="0.7" fill="rgba(245,158,11,0.12)"/><path d="M36 17 H48" stroke="rgba(148,163,184,0.5)" stroke-width="1.5"/><rect x="50" y="9" width="32" height="16" rx="4" stroke="#10b981" stroke-opacity="0.8" fill="rgba(16,185,129,0.12)"/><path d="M84 17 H96" stroke="rgba(148,163,184,0.5)" stroke-width="1.5"/><rect x="98" y="9" width="32" height="16" rx="4" stroke="#a78bfa" stroke-opacity="0.8" fill="rgba(167,139,250,0.12)"/></svg>`,
      top: "3-Role RBAC",
      sub: "Donor → Org → Admin"
    },
    summary:
      "Full-stack coordination platform connecting donors and charitable organizations with 3-role RBAC, approval workflows, and transparent real-time donation tracking.",
    metrics: ["3-Role RBAC", "Real-Time Tracking", "Approval Workflow"],
    tags: ["React", "Node.js", "JavaScript", "SQL/SQLite"],
    repoUrl: "",
    repoNote: "Full-Stack Case Study",
    details: {
      problem:
        "Community food and clothing drives frequently break down due to manual coordination and lack of status visibility for donors.",
      approach: [
        "Built end-to-end registration, login, donation submission, and organization approval flows.",
        "Implemented Role-Based Access Control (Admin, Donor, Organization) tailoring capabilities per user role.",
        "Backed real-time status updates with a structured relational database."
      ],
      impact: [
        "Created a transparent, end-to-end donation tracking experience from pledge to fulfillment."
      ]
    }
  }
];

const projectGrid = document.getElementById("projectGrid");
const flagshipCard = document.querySelector(".flagship-bento");
const filterPills = document.querySelectorAll(".f-pill");

function renderProjects(filter = "all") {
  if (flagshipCard) {
    const cats = flagshipCard.dataset.categories.split(" ");
    flagshipCard.classList.toggle("hidden", filter !== "all" && !cats.includes(filter));
  }

  const secondary = PROJECTS.filter(
    (p) => !p.featured && (filter === "all" || p.categories.includes(filter))
  );

  projectGrid.innerHTML = secondary
    .map(
      (p) => `
      <article class="project-card spotlight-card tilt-card">
        <div>
          <div class="pc-top">
            <span class="chip ${p.badgeStyle}">${p.badge}</span>
          </div>
          ${
            p.visual
              ? `<div class="pc-visual">${p.visual.svg}<div class="pc-visual-meta"><strong>${p.visual.top}</strong><span>${p.visual.sub}</span></div></div>`
              : ""
          }
          <h3 class="pc-title">${p.title}</h3>
          <p class="pc-summary">${p.summary}</p>
          <div class="pc-metrics">
            ${p.metrics.map((m) => `<span class="pc-metric">${m}</span>`).join("")}
          </div>
          <div class="tech-pills" style="margin-bottom:0;">
            ${p.tags.map((t) => `<span>${t}</span>`).join("")}
          </div>
        </div>
        <div class="pc-footer">
          <button class="btn-outline btn-sm" data-open-modal="${p.id}">Case Study →</button>
          ${
            p.repoUrl
              ? `<a class="btn-ghost btn-sm" href="${p.repoUrl}" target="_blank" rel="noopener">GitHub Repo ↗</a>`
              : `<span class="status-note">${p.repoNote || ""}</span>`
          }
        </div>
      </article>`
    )
    .join("");

  bindCardMotion();
  bindModalTriggers();
}

filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    renderProjects(pill.dataset.filter);
  });
});

// =========================================================================
// 8. BugSense Workbench + Live Hybrid Weight Tuner Playground
// =========================================================================
const BENCHMARKS = {
  "root-cause": {
    title: "Probable Root Cause Prediction (3 Classes)",
    desc: "Classifies free-text bug reports into Concurrency, Memory, or Semantic root causes using Naive Bayes combined with Model 1 probabilities. Ablation proved combining probabilities at inference keeps category & root cause 100% consistent.",
    formula: "5-Fold × 10 Repeated Stratified CV · N = 367 real open-source Java bugs",
    bars: [
      { label: "BugSense Combined (Naive Bayes + Model 1)", pct: 80.3, val: "0.803 ± 0.050 Macro-F1" },
      { label: "Linear SVM (Text-Only Reference)", pct: 80.4, val: "0.804 ± 0.048 Macro-F1" },
      { label: "Prior Iteration (Before Cleanup)", pct: 79.2, val: "0.792 Accuracy" },
      { label: "Baseline Classifier", pct: 17.0, val: "0.170 ± 0.002 Macro-F1", muted: true }
    ]
  },
  "failure-cat": {
    title: "Fine-Grained Failure Category (12 Classes)",
    desc: "Logistic Regression over leakage-free TF-IDF (1–2 grams, max 20k features) + 33 domain keyword signals (e.g., has_cme exception detector). Strongest classes: Deadlock (0.76 F1) and Memory Leak (0.75 F1).",
    formula: "TF-IDF fitted on training folds only · Unseen-project Macro-F1 = 0.400 ± 0.036",
    bars: [
      { label: "Deadlock (Per-Class F1)", pct: 76.0, val: "0.76 F1" },
      { label: "Memory Leak (Per-Class F1)", pct: 75.0, val: "0.75 F1" },
      { label: "Overall Accuracy (12 Classes)", pct: 50.7, val: "0.507 Accuracy" },
      { label: "Overall Macro-F1 (Combined Model)", pct: 44.3, val: "0.443 ± 0.051 Macro-F1" },
      { label: "Baseline Classifier", pct: 2.7, val: "0.027 ± 0.001 Macro-F1", muted: true }
    ]
  },
  retrieval: {
    title: "Probability-Weighted Hybrid Retrieval (Top-5)",
    desc: "Replaces hard-category filtering with soft probability weighting so a single wrong top-1 label never hides relevant past bugs. Calibrated percentile score bands reach 82% same-category accuracy in the 'Very Similar' band.",
    formula: "score = 0.70 · cosine(TF-IDF) + 0.15 · P(category) + 0.15 · P(root_cause)",
    bars: [
      { label: "Very Similar Score Band (Same Category)", pct: 82.0, val: "0.82 (92 results)" },
      { label: "Hybrid Hit@5 (Repeated 50-Fold CV)", pct: 67.5, val: "0.675 (+14.1%)" },
      { label: "Hybrid Hit@5 (Unseen Projects Holdout)", pct: 64.7, val: "0.647 (+13.8%)" },
      { label: "Mean Reciprocal Rank (MRR)", pct: 57.2, val: "0.572 (up from 0.525)" },
      { label: "Prior Hard-Category Filter Hit@5", pct: 53.4, val: "0.534 Hit@5", muted: true }
    ]
  }
};

const SAMPLE_KB_CANDIDATES = [
  { title: "NullPointerException in AbstractRecord.getLockCount", cat: "Race Condition", rc: "Concurrency", cos: 0.48, pCat: 0.57, pRc: 0.89, trueMatch: true },
  { title: "Utility thread NPE when console logger initializes", cat: "Processing Error", rc: "Semantic", cos: 0.56, pCat: 0.14, pRc: 0.08, trueMatch: false },
  { title: "Concurrent update drops lock reference on worker", cat: "Race Condition", rc: "Concurrency", cos: 0.39, pCat: 0.57, pRc: 0.89, trueMatch: true },
  { title: "Pool shutdown hangs during concurrent flush", cat: "Deadlock", rc: "Concurrency", cos: 0.28, pCat: 0.19, pRc: 0.89, trueMatch: false }
];

const benchView = document.getElementById("benchmarkView");
const wbTabs = document.querySelectorAll(".wb-tab");

function renderWeightTuner() {
  let wCos = 0.70, wCat = 0.15, wRc = 0.15;

  benchView.innerHTML = `
    <div>
      <h3>Interactive Hybrid Retrieval Weight Tuner</h3>
      <p>Drag the sliders to see how BugSense re-ranks historical bugs for query <em>"NullPointerException in utility thread, only appearing on console"</em> (True class: <strong>Race Condition</strong>).</p>
    </div>
    <div class="tuner-grid">
      <div class="slider-group">
        <div class="slider-row">
          <label><span>Cosine Similarity Weight</span><strong id="vCos">0.70</strong></label>
          <input type="range" id="sCos" min="0" max="100" value="70" />
        </div>
        <div class="slider-row">
          <label><span>P(Failure Category) Weight</span><strong id="vCat">0.15</strong></label>
          <input type="range" id="sCat" min="0" max="100" value="15" />
        </div>
        <div class="slider-row">
          <label><span>P(Root Cause) Weight</span><strong id="vRc">0.15</strong></label>
          <input type="range" id="sRc" min="0" max="100" value="15" />
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
          <button class="btn-outline btn-sm" id="snapOptimalBtn">Snap to Optimal (0.70 / 0.15 / 0.15)</button>
          <button class="btn-ghost btn-sm" id="snapCosineBtn">Pure Cosine (1.00 / 0 / 0)</button>
        </div>
      </div>
      <div class="rank-list" id="rankList"></div>
    </div>
    <div class="formula-pill" id="tunerFormula"></div>
  `;

  const sCos = document.getElementById("sCos");
  const sCat = document.getElementById("sCat");
  const sRc = document.getElementById("sRc");
  const rankList = document.getElementById("rankList");
  const tunerFormula = document.getElementById("tunerFormula");

  function updateRanks() {
    const rawCos = parseInt(sCos.value, 10);
    const rawCat = parseInt(sCat.value, 10);
    const rawRc = parseInt(sRc.value, 10);
    const total = Math.max(1, rawCos + rawCat + rawRc);

    wCos = rawCos / total;
    wCat = rawCat / total;
    wRc = rawRc / total;

    document.getElementById("vCos").textContent = wCos.toFixed(2);
    document.getElementById("vCat").textContent = wCat.toFixed(2);
    document.getElementById("vRc").textContent = wRc.toFixed(2);

    const scored = SAMPLE_KB_CANDIDATES.map((c) => {
      const score = wCos * c.cos + wCat * c.pCat + wRc * c.pRc;
      const band = score >= 0.569 ? "Very Similar" : score >= 0.407 ? "Similar" : score >= 0.327 ? "Related" : "Weak";
      return { ...c, score, band };
    }).sort((a, b) => b.score - a.score);

    rankList.innerHTML = scored
      .map(
        (c, i) => `
        <div class="rank-item ${c.trueMatch ? "match-true" : ""}">
          <div>
            <strong>#${i + 1} · ${c.title}</strong>
            <small>${c.cat} · ${c.rc} ${c.trueMatch ? "· ✓ TRUE MATCH" : ""}</small>
          </div>
          <div class="rank-score">
            <b>${c.score.toFixed(3)}</b>
            <small>${c.band}</small>
          </div>
        </div>`
      )
      .join("");

    tunerFormula.textContent = `score = ${wCos.toFixed(2)}·cosine + ${wCat.toFixed(2)}·P(cat) + ${wRc.toFixed(2)}·P(rc) → Top #1 is ${scored[0].trueMatch ? "TRUE Race Condition ✓" : "Wrong Category (Pure-text false positive)"}`;
  }

  [sCos, sCat, sRc].forEach((el) => el.addEventListener("input", updateRanks));
  document.getElementById("snapOptimalBtn").addEventListener("click", () => {
    sCos.value = 70; sCat.value = 15; sRc.value = 15; updateRanks();
  });
  document.getElementById("snapCosineBtn").addEventListener("click", () => {
    sCos.value = 100; sCat.value = 0; sRc.value = 0; updateRanks();
  });
  updateRanks();
}

function renderBench(key) {
  if (key === "tuner") {
    renderWeightTuner();
    return;
  }
  const b = BENCHMARKS[key];
  if (!b || !benchView) return;
  benchView.innerHTML = `
    <div>
      <h3>${b.title}</h3>
      <p>${b.desc}</p>
    </div>
    <div class="bar-stack">
      ${b.bars
        .map(
          (row) => `
        <div>
          <div class="bar-meta">
            <span>${row.label}</span>
            <strong>${row.val}</strong>
          </div>
          <div class="bar-bg">
            <div class="bar-val ${row.muted ? "muted" : ""}" style="width:${row.pct}%"></div>
          </div>
        </div>`
        )
        .join("")}
    </div>
    <div class="formula-pill">${b.formula}</div>
  `;
}

wbTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    wbTabs.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderBench(btn.dataset.bench);
  });
});
renderBench("root-cause");

// =========================================================================
// 9. Slide-Over Case Study Drawer
// =========================================================================
const modalBackdrop = document.getElementById("projectModal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");

function openModal(id) {
  const p = PROJECTS.find((item) => item.id === id);
  if (!p) return;

  const links = [];
  if (p.liveUrl) links.push(`<a class="btn-primary btn-sm" href="${p.liveUrl}" target="_blank" rel="noopener">Open Live App ↗</a>`);
  if (p.demoUrl) links.push(`<a class="btn-outline btn-sm" href="${p.demoUrl}" target="_blank" rel="noopener">Watch Demo ↗</a>`);
  if (p.repoUrl) links.push(`<a class="btn-outline btn-sm" href="${p.repoUrl}" target="_blank" rel="noopener">GitHub Repo ↗</a>`);

  modalBody.innerHTML = `
    <span class="chip ${p.badgeStyle}">${p.badge}</span>
    <h2 id="modalTitle" style="margin-top:12px; font-size:1.55rem; line-height:1.2;">${p.title}</h2>
    <div class="pc-metrics" style="margin-top:14px;">
      ${p.metrics.map((m) => `<span class="pc-metric">${m}</span>`).join("")}
    </div>
    ${links.length ? `<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">${links.join("")}</div>` : ""}
    <div class="drawer-section">
      <h4>The Problem</h4>
      <p style="color:var(--text-2); font-size:0.92rem;">${p.details.problem}</p>
    </div>
    <div class="drawer-section">
      <h4>Architecture &amp; Engineering</h4>
      <ul>${p.details.approach.map((a) => `<li>${a}</li>`).join("")}</ul>
    </div>
    <div class="drawer-section">
      <h4>Verified Results &amp; Impact</h4>
      <ul>${p.details.impact.map((i) => `<li>${i}</li>`).join("")}</ul>
    </div>
    <div class="drawer-section">
      <h4>Tech Stack</h4>
      <div class="tech-pills" style="margin-bottom:0;">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
    </div>
  `;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  modalBackdrop.setAttribute("aria-hidden", "true");
}

function bindModalTriggers() {
  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.onclick = () => openModal(btn.dataset.openModal);
  });
}

closeModalBtn.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});

// =========================================================================
// 10. Command Palette (Ctrl+K / Cmd+K)
// =========================================================================
const cmdModal = document.getElementById("cmdModal");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");
const cmdTrigger = document.getElementById("cmdTrigger");

const COMMANDS = [
  { label: "Open Nivesh Rakshak Live App", hint: "Cloud Run ↗", run: () => window.open("https://nivesh-rakshak-3apdflhynq-as.a.run.app", "_blank") },
  { label: "Watch Nivesh Rakshak Demo Video", hint: "YouTube ↗", run: () => window.open("https://youtu.be/VuGGJoiwT2Y", "_blank") },
  { label: "Open Executive ATS Resume", hint: "resume.html", run: () => (window.location.href = "resume.html") },
  { label: "Launch BugSense Weight Tuner Playground", hint: "Interactive", run: () => {
    document.getElementById("bugsense-lab").scrollIntoView({ behavior: "smooth" });
    wbTabs.forEach((b) => b.classList.toggle("active", b.dataset.bench === "tuner"));
    renderBench("tuner");
  }},
  { label: "Case Study: Paper Trail (EXCEPTIONS 2026 Winner 🏆)", hint: "Drawer", run: () => openModal("paper-trail") },
  { label: "Open Paper Trail GitHub Repo (RV_Exceptions)", hint: "GitHub ↗", run: () => window.open("https://github.com/Abhilash0328/RV_Exceptions", "_blank") },
  { label: "Case Study: Nivesh Rakshak", hint: "Drawer", run: () => openModal("nivesh-rakshak") },
  { label: "Case Study: BugSense MCA Capstone", hint: "Drawer", run: () => openModal("bugsense") },
  { label: "Case Study: InsiderShield (Kafka + Spark)", hint: "Drawer", run: () => openModal("insidershield") },
  { label: "Open GitHub (@Abhilash0328)", hint: "GitHub ↗", run: () => window.open("https://github.com/Abhilash0328", "_blank") },
  { label: "Open LinkedIn (N Abhilash)", hint: "LinkedIn ↗", run: () => window.open("https://www.linkedin.com/in/nabhilash0328", "_blank") },
  { label: "Copy Email (nabhilash0328@gmail.com)", hint: "Clipboard", run: () => copyEmail() },
  { label: "Toggle Dark / Light Theme", hint: "Theme", run: () => themeToggle.click() }
];

function renderCmdList(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  cmdList.innerHTML = filtered
    .map(
      (c, i) => `
      <button class="cmd-item ${i === 0 ? "selected" : ""}" data-cmd-idx="${COMMANDS.indexOf(c)}">
        <span>${c.label}</span>
        <small>${c.hint}</small>
      </button>`
    )
    .join("");

  cmdList.querySelectorAll(".cmd-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeCmd();
      COMMANDS[parseInt(btn.dataset.cmdIdx, 10)].run();
    });
  });
}

function openCmd() {
  cmdModal.classList.add("open");
  cmdModal.setAttribute("aria-hidden", "false");
  cmdInput.value = "";
  renderCmdList("");
  setTimeout(() => cmdInput.focus(), 20);
}

function closeCmd() {
  cmdModal.classList.remove("open");
  cmdModal.setAttribute("aria-hidden", "true");
}

cmdTrigger.addEventListener("click", openCmd);
cmdInput.addEventListener("input", () => renderCmdList(cmdInput.value));
cmdInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const first = cmdList.querySelector(".cmd-item");
    if (first) first.click();
  }
});
cmdModal.addEventListener("click", (e) => {
  if (e.target === cmdModal) closeCmd();
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdModal.classList.contains("open") ? closeCmd() : openCmd();
  } else if (e.key === "Escape") {
    closeCmd();
    closeModal();
  }
});

// =========================================================================
// 11. Email Copy Toast + Scroll Reveal
// =========================================================================
const copyEmailBtn = document.getElementById("copyEmailBtn");
const toast = document.getElementById("toast");

function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

async function copyEmail() {
  const email = "nabhilash0328@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    showToast("✓ Copied nabhilash0328@gmail.com to clipboard");
  } catch {
    window.location.href = "mailto:" + email;
  }
}

if (copyEmailBtn) copyEmailBtn.addEventListener("click", copyEmail);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  },
  { threshold: 0.08 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Initialize
renderProjects("all");
bindCardMotion();
bindModalTriggers();
