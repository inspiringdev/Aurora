/* ============================================
   AESTHETIQ — Core data model & utilities
   Mock data simulating the AI facial analysis engine
   ============================================ */

window.AESTHETIQ = window.AESTHETIQ || {};

(function (A) {

  // ---- Storage helpers --------------------------------------------------
  A.store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem("aesthetiq:" + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("aesthetiq:" + key, JSON.stringify(value)); }
      catch (e) { console.warn("storage error", e); }
    },
    del(key) { localStorage.removeItem("aesthetiq:" + key); }
  };

  // ---- Random helpers --------------------------------------------------
  A.rng = (seed => {
    let s = seed || 12345;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  })(424242);

  A.rand = (min, max, decimals = 0) => {
    const v = min + A.rng() * (max - min);
    return decimals ? parseFloat(v.toFixed(decimals)) : Math.round(v);
  };

  // ---- Format helpers --------------------------------------------------
  A.fmt = {
    pct: (n) => Math.round(n) + "%",
    num: (n, d = 0) => Number(n).toFixed(d),
    cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    money: (n) => "$" + Number(n).toFixed(0)
  };

  // ---- Top-level biometrics -------------------------------------------
  A.biometrics = () => ({
    femininity:        A.rand(48, 78),
    masculinity:       A.rand(42, 72),
    averageness:       A.rand(55, 85),
    symmetry:          A.rand(72, 96),
    cheekActivation:   A.rand(45, 80),
    visualAge:         A.rand(22, 38),
    perceivedAge:      A.rand(24, 40),
    harmony:           A.rand(60, 88),
    skinClarity:       A.rand(50, 92),
    boneStructure:     A.rand(55, 86),
    jawDefinition:     A.rand(48, 82),
    eyeAppeal:         A.rand(60, 90),
    lipFullness:       A.rand(50, 84)
  });

  // ---- Feature categories with sub-tests -------------------------------
  // Mirrors QOVES-style 160+ marker system
  const CATEGORIES = [
    { id: "brows",   label: "Eyebrows", total: 14, weight: 0.10 },
    { id: "eyes",    label: "Eyes",     total: 26, weight: 0.18 },
    { id: "nose",    label: "Nose",     total: 17, weight: 0.14 },
    { id: "lips",    label: "Lips",     total: 16, weight: 0.12 },
    { id: "cheeks",  label: "Cheeks",   total: 13, weight: 0.10 },
    { id: "jaw",     label: "Jaw",      total: 11, weight: 0.12 },
    { id: "chin",    label: "Chin",     total: 8,  weight: 0.06 },
    { id: "skin",    label: "Skin",     total: 20, weight: 0.10 },
    { id: "hair",    label: "Hair",     total: 12, weight: 0.04 },
    { id: "overall", label: "Overall",  total: 23, weight: 0.04 }
  ];

  // Test name pool per category (illustrative subset)
  const TEST_NAMES = {
    brows: [
      "Arch Height", "Arch Position", "Brow Tail Angle", "Brow Thickness",
      "Brow Symmetry", "Brow-to-Eye Distance", "Inner Brow Angle", "Outer Brow Lift",
      "Brow Tail Definition", "Brow Density", "Brow Shape Compatibility", "Under-brow Smoothness",
      "Brow Color Harmony", "Tail Length Ratio"
    ],
    eyes: [
      "Eye Aspect Ratio", "Canthal Tilt", "Eye Size", "Inter-canthal Distance",
      "Palpebral Fissure", "Iris Visibility", "Eye Symmetry", "Upper Lid Crease",
      "Lower Lid Tone", "Crow's Feet Depth", "Under-eye Hollowness", "Eye Color Vibrancy",
      "Sclera Whiteness", "Pupil Centering", "Outer Canthus Definition", "Inner Canthus Definition",
      "Upper Lid Fullness", "Lower Lid Position", "Eye Aperture", "Globe Projection",
      "Eye-to-Brow Gap", "Eye Convexity", "Light Reflection Symmetry", "Upper Lid Skin Laxity",
      "Lower Lid Fat Pads", "Eye Brightness"
    ],
    nose: [
      "Nasal Bridge Width", "Bridge Straightness", "Tip Projection", "Tip Rotation",
      "Nasofrontal Angle", "Nasolabial Angle", "Nostril Symmetry", "Alar Base Width",
      "Dorsal Height", "Tip Definition", "Columella Show", "Nasal Length Ratio",
      "Bridge-to-Tip Ratio", "Dorsal Smoothness", "Wing Symmetry", "Nostril Shape",
      "Nose-to-Face Ratio"
    ],
    lips: [
      "Lip Symmetry", "Upper Lip Height", "Lower Lip Height", "Lip Fullness",
      "Cupid's Bow Definition", "Vermilion Border", "Lip Projection", "Philtrum Length",
      "Mouth Corner Lift", "Lip Color Vibrancy", "Lip Smoothness", "Lip-to-Nose Distance",
      "Smile Width", "Smile Symmetry", "Lower Lip Curve", "Lip Hydration"
    ],
    cheeks: [
      "Cheekbone Projection", "Midface Volume", "Cheek Fullness", "Sub-zygomatic Hollow",
      "Buccal Fat Position", "Cheek Symmetry", "Cheekbone Definition", "Apple Fullness",
      "Nasolabial Fold Depth", "Marionette Smoothness", "Cheek Skin Quality", "Cheekbone Width",
      "Cheek-to-Jaw Transition"
    ],
    jaw: [
      "Jawline Definition", "Mandibular Angle", "Gonial Angle", "Jaw Width",
      "Jaw Symmetry", "Pre-jowl Sulcus", "Masseter Definition", "Sub-mandibular Contour",
      "Mandibular Plane", "Jaw-to-Neck Angle", "Jawline Sharpness"
    ],
    chin: [
      "Chin Projection", "Chin Height", "Chin Width", "Mental Crease",
      "Chin-to-Lip Distance", "Chin Symmetry", "Chin Shape", "Chin-to-Neck Angle"
    ],
    skin: [
      "Pore Visibility", "Skin Evenness", "Skin Hydration", "Sebum Balance",
      "Hyperpigmentation", "Redness", "Acne Marks", "Fine Lines",
      "Skin Texture", "Radiance", "Pigmentation Uniformity", "Under-eye Darkness",
      "Lip Color", "Skin Elasticity", "Surface Smoothness", "Blackheads",
      "Whiteheads", "Dehydration Lines", "Neck Skin Quality", "Décolletage Quality"
    ],
    hair: [
      "Hairline Shape", "Hairline Density", "Hair Thickness", "Hair Shine",
      "Hair Color Match", "Hair Symmetry", "Sideburn Definition", "Facial Hair Density",
      "Eyebrow Hair Quality", "Eyelash Length", "Eyebrow-to-Hairline Harmony", "Hair Volume"
    ],
    overall: [
      "Facial Thirds", "Facial Fifths", "Golden Ratio Phi", "Total Symmetry",
      "Feature Harmony", "Overall Proportion", "Light Distribution", "Shadow Balance",
      "Photogenic Angle", "Side Profile Score", "Three-Quarter Score", "Expression Neutrality",
      "Photograph Quality", "Lighting Harmony", "Color Harmony", "Skin-Bone Harmony",
      "Eye-Lip Harmony", "Nose-Lip Harmony", "Top-Bottom Harmony", "Left-Right Harmony",
      "Center Mass", "Visual Weight Balance", "Perceived Approachability"
    ]
  };

  A.CATEGORIES = CATEGORIES;
  A.TEST_NAMES = TEST_NAMES;

  // ---- Generate a complete analysis dataset ---------------------------
  A.generateAnalysis = (opts = {}) => {
    const rng = (opts.seed ? (() => { let s = opts.seed; return () => { s = (s * 9301 + 49297) % 233280; return s/233280; }; })() : A.rng);
    const tests = {};
    let totalScore = 0;
    let totalWeight = 0;

    CATEGORIES.forEach(cat => {
      const names = TEST_NAMES[cat.id];
      const items = [];
      const categoryScore = [];
      for (let i = 0; i < cat.total; i++) {
        const name = names[i % names.length] + (i >= names.length ? " " + (Math.floor(i/names.length) + 1) : "");
        const score = Math.round(35 + rng() * 60);  // 35-95
        const ideal = Math.round(70 + rng() * 25); // 70-95
        items.push({
          id: cat.id + "_" + i,
          name,
          score,
          ideal,
          deviation: ideal - score,
          notes: A._testNote(cat.id, score)
        });
        categoryScore.push(score);
      }
      const avg = categoryScore.reduce((a, b) => a + b, 0) / categoryScore.length;
      tests[cat.id] = { label: cat.label, items, avg: Math.round(avg), weight: cat.weight };
      totalScore += avg * cat.weight;
      totalWeight += cat.weight;
    });

    const bio = A.biometrics();
    return {
      id: "rep_" + Date.now(),
      createdAt: new Date().toISOString(),
      overall: Math.round(totalScore / totalWeight),
      biometrics: bio,
      categories: tests,
      progress: {
        week1: { ...bio, overall: Math.round(totalScore / totalWeight) - 6 },
        week4: { ...bio, overall: Math.round(totalScore / totalWeight) - 3 },
        week8: { ...bio, overall: Math.round(totalScore / totalWeight) },
        current: bio
      }
    };
  };

  A._testNote = (cat, score) => {
    if (score >= 80) return "Excellent — within ideal range";
    if (score >= 65) return "Good — minor optimization possible";
    if (score >= 50) return "Moderate — actionable improvement available";
    return "Significant deviation — high-impact target";
  };

  // ---- Recommendations per category -----------------------------------
  A.protocolLibrary = [
    {
      cat: "brows",
      title: "Brow shaping — arch correction",
      method: "non-surgical",
      week: "Week 1-2",
      science: "Brow arch position influences perceived eye size and emotional expression (Sadr et al., 2003). A 2-4mm arch lift increases perceived attentiveness.",
      steps: [
        "Schedule brow mapping with a thread-brow specialist (avoid waxing the tail).",
        "Daily: apply castor oil along the brow line at night to encourage growth direction.",
        "Styling: use a brow gel with light hold to set arch peak 5mm above the outer iris."
      ]
    },
    {
      cat: "eyes",
      title: "Canthal tilt optimization",
      method: "non-surgical",
      week: "Week 2-4",
      science: "Positive canthal tilt (≥4°) is associated with higher perceived trustworthiness and youth (Springer et al., 2017).",
      steps: [
        "Inner-canthus mewing: tongue posture against the palate to lift the midface.",
        "Lower lid: peptide eye cream AM/PM (Argireline + Matrixyl).",
        "Concealer placement: 1mm below the lash line to optically lift the outer canthus."
      ]
    },
    {
      cat: "nose",
      title: "Nasal bridge symmetry work",
      method: "non-surgical",
      week: "Week 4-6",
      science: "Small asymmetries in the dorsal line are exaggerated by direct frontal lighting (Farkas, 1994).",
      steps: [
        "Lymphatic massage: 90 sec/day along the nasal sidewalls.",
        "Contour placement: matte contour powder, 2mm wide, starting at the inner brow.",
        "Avoid saline nasal sprays — switch to isotonic to reduce mucosal swelling."
      ]
    },
    {
      cat: "lips",
      title: "Lip hydration & vermilion border",
      method: "skincare",
      week: "Week 1-2",
      science: "Lip color uniformity and vermilion sharpness are stronger predictors of perceived health than absolute lip size (Little & Jones, 2012).",
      steps: [
        "AM: lanolin-based balm with SPF 30.",
        "PM: gentle lactic-acid exfoliation 2x/week to remove dry lip cells.",
        "Optional: tinted lip oil with jojoba + evening primrose for vermilion definition."
      ]
    },
    {
      cat: "cheeks",
      title: "Midface volume activation",
      method: "lifestyle",
      week: "Week 2-8",
      science: "Cheekbone projection is associated with perceived estrogen exposure and immune competence (Thornhill & Gangestad, 2006).",
      steps: [
        "Mewing posture protocol: 4 hrs/day conscious effort, building to full habit.",
        "Buccal massage: 5 min/day with a jade roller, upward and outward strokes.",
        "Sleep position: avoid side-sleeping to prevent midface compression."
      ]
    },
    {
      cat: "jaw",
      title: "Jawline definition",
      method: "non-surgical",
      week: "Week 4-12",
      science: "Masseter hypertrophy reduction and chin projection together account for ~23% of perceived masculine attractiveness variance (Pound et al., 2014).",
      steps: [
        "Daily: 10 min mewing + chin-tuck exercises (3x15 reps).",
        "Diet: avoid gum chewing >10 min/day to reduce masseter bulk.",
        "Gua sha: 3x/week along the mandibular border."
      ]
    },
    {
      cat: "skin",
      title: "Skin barrier & clarity",
      method: "skincare",
      week: "Week 1-4",
      science: "Skin evenness accounts for ~30% of facial attractiveness variance when controlling for shape (Fink & Matts, 2008).",
      steps: [
        "AM: vitamin C serum (10-15%) + SPF 50 mineral sunscreen.",
        "PM: niacinamide 5% + gentle retinol 0.025% 2x/week, building to nightly.",
        "Weekly: AHA exfoliation (mandelic or lactic, 8%)."
      ]
    },
    {
      cat: "hair",
      title: "Hairline shape & framing",
      method: "lifestyle",
      week: "Week 2-6",
      science: "Forehead-to-hairline ratio influences perceived femininity/masculinity (Cunningham, 1986).",
      steps: [
        "Microneedling scalp 1x/week (0.5mm) to support density.",
        "Haircut consultation: select a style that frames the canthus width.",
        "Daily: 3 min scalp massage with rosemary oil blend."
      ]
    }
  ];

  // ---- Saved-state default --------------------------------------------
  A.ensureAnalysis = () => {
    let a = A.store.get("analysis");
    if (!a) {
      a = A.generateAnalysis({ seed: 7777 });
      A.store.set("analysis", a);
    }
    return a;
  };

  A.resetAnalysis = () => {
    A.store.del("analysis");
    A.store.del("protocol");
    A.store.del("photos");
    A.store.del("user");
    location.reload();
  };

  // ---- Animations / reveals -------------------------------------------
  A.reveal = () => {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  };

  // ---- Gauges (SVG half-circle) ---------------------------------------
  A.gauge = (value, max = 100, opts = {}) => {
    const pct = Math.max(0, Math.min(max, value)) / max;
    const angle = -90 + pct * 180;
    const r = 70;
    const cx = 90, cy = 90;
    const start = polar(cx, cy, r, 180);
    const end = polar(cx, cy, r, 0);
    const tip = polar(cx, cy, r, angle);
    const big = pct > 0.5 ? 1 : 0;
    const bgPath = `M ${start.x} ${start.y} A ${r} ${r} 0 1 1 ${end.x} ${end.y}`;
    const fillPath = `M ${start.x} ${start.y} A ${r} ${r} 0 ${big} 1 ${tip.x} ${tip.y}`;
    const color = pct >= 0.75 ? "#6ecf97" : pct >= 0.55 ? "#c8a27a" : pct >= 0.4 ? "#f0c674" : "#e07b7b";
    return `
      <svg viewBox="0 0 180 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_${value}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#7a8fb8"/>
            <stop offset="100%" stop-color="${color}"/>
          </linearGradient>
        </defs>
        <path d="${bgPath}" stroke="rgba(255,255,255,0.06)" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="${fillPath}" stroke="url(#g_${value})" stroke-width="10" fill="none" stroke-linecap="round"/>
        <circle cx="${tip.x}" cy="${tip.y}" r="6" fill="${color}"/>
      </svg>`;
    function polar(cx, cy, r, deg) {
      const rad = (deg * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }
  };

  // ---- Icons (inline SVG) ---------------------------------------------
  A.icon = (name, size = 18) => {
    const icons = {
      upload:    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>`,
      chart:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18M7 14l4-4 4 4 6-6"/></svg>`,
      face:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>`,
      gear:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      user:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg>`,
      chat:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
      send:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>`,
      cube:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg>`,
      sun:       `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
      mic:       `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></svg>`,
      video:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
      users:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      sparkle:   `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>`,
      camera:    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
      download:  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>`,
      lock:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
      arrow:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`,
      check:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>`,
      close:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
      menu:      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>`,
      rotate:    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
      clock:     `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
      eye:       `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
      layers:    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
      rocket:    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`
    };
    return icons[name] || "";
  };

  // ---- Nav rendering --------------------------------------------------
  A.renderNav = (active = "") => {
    const links = [
      { href: "index.html",     label: "Home",       key: "home" },
      { href: "about.html",     label: "Science",    key: "about" },
      { href: "pages/upload.html",  label: "Analysis",  key: "upload" },
      { href: "pages/dashboard.html", label: "Dashboard", key: "dashboard" },
      { href: "pages/protocol.html", label: "Protocol",   key: "protocol" },
      { href: "pages/3d-viewer.html", label: "3D Viewer", key: "3d" },
      { href: "pages/pricing.html", label: "Pricing",     key: "pricing" }
    ];
    const inPages = active.startsWith("pages/");
    const resolve = href => {
      if (inPages) {
        return href.startsWith("pages/") ? href.replace("pages/", "") : "../" + href;
      }
      return href;
    };
    return `
      <nav class="nav">
        <div class="container nav-inner">
          <a href="${resolve("index.html")}" class="logo">
            <div class="logo-mark"></div>
            AESTHETIQ
          </a>
          <button class="nav-toggle" onclick="document.querySelector('.nav-links').classList.toggle('open')">
            ${A.icon("menu")}
          </button>
          <ul class="nav-links">
            ${links.slice(0, 4).map(l => `<li><a href="${resolve(l.href)}">${l.label}</a></li>`).join("")}
            ${links.slice(4).map(l => `<li><a href="${resolve(l.href)}">${l.label}</a></li>`).join("")}
          </ul>
          <div class="nav-cta">
            <a href="${resolve("pages/upload.html")}" class="btn btn-ghost btn-sm">Sign in</a>
            <a href="${resolve("pages/upload.html")}" class="btn btn-primary btn-sm">Get Started</a>
          </div>
        </div>
      </nav>`;
  };

  A.renderFooter = () => {
    const root = (location.pathname.includes("/pages/") ? "../" : "");
    return `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="${root}index.html" class="logo">
                <div class="logo-mark"></div>
                AESTHETIQ
              </a>
              <p class="text-muted mt-3" style="max-width:300px;font-size:0.9rem">
                A data-driven, non-surgical facial aesthetics platform. Personalized analysis,
                evidence-based protocols, and visualizations — built for the modern person.
              </p>
            </div>
            <div class="footer-col">
              <h4>Platform</h4>
              <ul>
                <li><a href="${root}pages/upload.html">Upload Photos</a></li>
                <li><a href="${root}pages/dashboard.html">Dashboard</a></li>
                <li><a href="${root}pages/protocol.html">Protocol</a></li>
                <li><a href="${root}pages/3d-viewer.html">3D Viewer</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Innovations</h4>
              <ul>
                <li><a href="${root}pages/aging.html">Aging Simulator</a></li>
                <li><a href="${root}pages/lighting.html">Lighting Engine</a></li>
                <li><a href="${root}pages/community.html">Community</a></li>
                <li><a href="${root}pages/coach.html">AI Coach</a></li>
                <li><a href="${root}pages/voice.html">Voice & Video</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Company</h4>
              <ul>
                <li><a href="${root}about.html">About</a></li>
                <li><a href="${root}pages/pricing.html">Pricing</a></li>
                <li><a href="#">Privacy</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <div>© ${new Date().getFullYear()} AESTHETIQ. All rights reserved.</div>
            <div class="row gap-3">
              <span>${A.icon("lock", 14)} End-to-end encrypted</span>
              <span>•</span>
              <span>HIPAA-aligned</span>
            </div>
          </div>
        </div>
      </footer>`;
  };

  // ---- Bootstrapping -------------------------------------------------
  A.boot = (active) => {
    const navRoot = document.getElementById("nav");
    if (navRoot) navRoot.innerHTML = A.renderNav(active);
    const footerRoot = document.getElementById("footer");
    if (footerRoot) footerRoot.innerHTML = A.renderFooter();
    A.reveal();

    // Highlight active link
    const path = location.pathname.split("/").pop();
    document.querySelectorAll(".nav-links a, .dash-nav a").forEach(a => {
      if (a.getAttribute("href") && a.getAttribute("href").endsWith(path)) {
        a.classList.add("active");
      }
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    A.boot();
  });

})(window.AESTHETIQ);