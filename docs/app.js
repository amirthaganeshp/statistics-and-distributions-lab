const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', cur);
    try { localStorage.setItem('theme', cur); } catch (e) {}
  });
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function renderBarList(elId, items, maxVal) {
  document.getElementById(elId).innerHTML = items
    .map((it) => `
      <div>
        <div class="bar-row-top"><span>${it.label}</span><strong>${it.disp}</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, (it.val / maxVal) * 100).toFixed(1)}%"></div></div>
      </div>
    `)
    .join('');
}

// --- Chapter I: Dynamic Sampling & Simpson's Paradox ---
let sampSeed = 42;
function updateSampling() {
  const n = Number(document.getElementById('sampNInput').value);
  document.getElementById('sampNVal').textContent = String(n);
  const rng = mulberry32(sampSeed);
  const randN = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());

  const pop = [];
  for (let i = 0; i < 400; i++) pop.push(50 + 6 * randN());
  for (let i = 0; i < 400; i++) pop.push(75 + 6 * randN());
  for (let i = 0; i < 400; i++) pop.push(100 + 6 * randN());
  const trueMean = pop.reduce((a, b) => a + b, 0) / pop.length;

  let srsSum = 0;
  for (let i = 0; i < n; i++) srsSum += pop[Math.floor(rng() * pop.length)];

  const per = Math.max(1, Math.floor(n / 3));
  let stratSum = 0;
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < per; i++) stratSum += pop[s * 400 + Math.floor(rng() * 400)];
  }
  const convMean = pop.slice(0, Math.min(n, 400)).reduce((a, b) => a + b, 0) / Math.min(n, 400);

  renderBarList('samplingBars', [
    { label: 'True Population Mean', val: trueMean, disp: trueMean.toFixed(2) },
    { label: 'Stratified Sample (Balanced)', val: stratSum / (per * 3), disp: (stratSum / (per * 3)).toFixed(2) },
    { label: 'Simple Random Sample', val: srsSum / n, disp: (srsSum / n).toFixed(2) },
    { label: 'Convenience Sample (Biased!)', val: convMean, disp: convMean.toFixed(2) },
  ], 100);
}

function updateSimpson() {
  const sevPct = Number(document.getElementById('simpInput').value);
  document.getElementById('simpVal').textContent = `${sevPct}%`;
  const bSev = sevPct, bMild = 100 - sevPct;
  const aSev = 100 - sevPct, aMild = sevPct;
  const recA = aMild * 0.90 + aSev * 0.20;
  const recB = bMild * 0.95 + bSev * 0.30;

  renderBarList('simpsonBars', [
    { label: 'Mild Subgroup: B (95%) > A (90%)', val: 95, disp: 'B 95% vs A 90%' },
    { label: 'Severe Subgroup: B (30%) > A (20%)', val: 30, disp: 'B 30% vs A 20%' },
    { label: 'Overall Aggregate A', val: recA, disp: `${recA.toFixed(1)}%` },
    { label: `Overall Aggregate B (${recB < recA ? 'REVERSED!' : 'Aligned'})`, val: recB, disp: `${recB.toFixed(1)}%` },
  ], 100);
}

// --- Chapter II: Descriptive Formulas, Multi-Parameter Controls & Dynamic KDE ---
const EDA_PRESETS = {
  clean: '42, 45, 46, 48, 48, 50, 51, 52, 54',
  skewed: '38, 40, 41, 42, 44, 48, 55, 68, 92',
  bimodal: '36, 38, 39, 40, 40, 68, 70, 71, 72',
};

function updateChapter2() {
  const preset = document.getElementById('edaPreset').value;
  const customInput = document.getElementById('edaCustom');
  if (preset !== 'custom') customInput.value = EDA_PRESETS[preset];

  const outlier = Number(document.getElementById('outlierInput').value);
  const bw = Number(document.getElementById('kdeBwInput').value);
  document.getElementById('outlierVal').textContent = String(outlier);
  document.getElementById('kdeBwVal').textContent = bw.toFixed(1);

  const parsed = customInput.value
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((v) => Number.isFinite(v));
  const vals = [...(parsed.length >= 3 ? parsed : [45, 48, 50, 52]), outlier];
  const sorted = [...vals].sort((a, b) => a - b);
  const n = sorted.length;

  const mean = sorted.reduce((s, v) => s + v, 0) / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  const freq = {};
  sorted.forEach((v) => { freq[v] = (freq[v] || 0) + 1; });
  const maxF = Math.max(...Object.values(freq));
  const modes = Object.keys(freq).filter((k) => freq[k] === maxF);
  const modeStr = maxF === 1 ? 'None' : modes.join(', ');

  const variance = sorted.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1);
  const sd = Math.sqrt(variance);
  const madMean = sorted.reduce((s, v) => s + Math.abs(v - mean), 0) / n;
  const devs = sorted.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
  const madMed = n % 2 === 1 ? devs[mid] : (devs[mid - 1] + devs[mid]) / 2;
  const q1 = sorted[Math.floor((n - 1) * 0.25)];
  const q3 = sorted[Math.floor((n - 1) * 0.75)];
  const iqr = q3 - q1;
  const cv = mean !== 0 ? (sd / Math.abs(mean)) * 100 : 0;

  const cards = [
    { name: 'Mean (x̄)', val: mean.toFixed(2), formula: 'x̄ = (1/n) Σ xᵢ' },
    { name: 'Median', val: median.toFixed(2), formula: 'Middle value (50th %ile)' },
    { name: 'Mode', val: modeStr, formula: 'argmax freq(x)' },
    { name: 'Variance (s²)', val: variance.toFixed(2), formula: 's² = Σ(xᵢ − x̄)² / (n − 1)' },
    { name: 'Std Dev (s)', val: sd.toFixed(2), formula: 's = √s²' },
    { name: 'MAD (Mean / Median)', val: `${madMean.toFixed(2)} / ${madMed.toFixed(2)}`, formula: 'mean(|xᵢ−x̄|) / med(|xᵢ−med|)' },
    { name: 'IQR & Range', val: `${iqr.toFixed(1)} (${(sorted[n - 1] - sorted[0]).toFixed(1)})`, formula: 'IQR = Q3 − Q1' },
    { name: 'Coeff. of Variation', val: `${cv.toFixed(1)}%`, formula: 'CV = (s / |x̄|) × 100%' },
  ];
  document.getElementById('formulaGrid').innerHTML = cards
    .map((c) => `<div class="f-card"><div class="f-name">${c.name}</div><div class="f-val">${c.val}</div><code>${c.formula}</code></div>`)
    .join('');

  // Dot Plot
  const minX = Math.min(...sorted) - 5, maxX = Math.max(...sorted) + 5;
  const w = 960, h = 100, pad = 34;
  const sx = (v) => pad + ((v - minX) / (maxX - minX || 1)) * (w - pad * 2);
  const dots = sorted
    .map((v) => `<circle cx="${sx(v).toFixed(1)}" cy="${v === outlier ? 42 : 56}" r="${v === outlier ? 7 : 5}" fill="${v === outlier ? '#f472b6' : '#38bdf8'}" opacity="0.88" />`)
    .join('');
  document.getElementById('dotPlot').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}">
      <line x1="${pad}" y1="74" x2="${w - pad}" y2="74" stroke="rgba(148,163,184,0.35)" />
      <line x1="${sx(mean).toFixed(1)}" y1="16" x2="${sx(mean).toFixed(1)}" y2="80" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="4 3" />
      <text x="${sx(mean).toFixed(1)}" y="13" text-anchor="middle" fill="#f472b6" font-size="11" font-weight="700">Mean ${mean.toFixed(1)}</text>
      <line x1="${sx(median).toFixed(1)}" y1="22" x2="${sx(median).toFixed(1)}" y2="80" stroke="#34d399" stroke-width="2.5" />
      <text x="${sx(median).toFixed(1)}" y="96" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Median ${median.toFixed(1)}</text>
      ${dots}
    </svg>
  `;

  // Dynamic Histogram + KDE Curve
  const kMin = minX - bw, kMax = maxX + bw;
  const pts = 110;
  const xs = Array.from({ length: pts }, (_, i) => kMin + (i / (pts - 1)) * (kMax - kMin));
  const kdeVals = xs.map((x) => {
    let sum = 0;
    for (const xi of sorted) {
      const u = (x - xi) / bw;
      sum += Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
    }
    return sum / (n * bw);
  });

  const nBins = 12;
  const binW = (kMax - kMin) / nBins;
  const binCounts = Array(nBins).fill(0);
  sorted.forEach((v) => {
    const idx = Math.min(nBins - 1, Math.max(0, Math.floor((v - kMin) / binW)));
    binCounts[idx]++;
  });
  const binDensity = binCounts.map((c) => c / (n * binW));
  const maxD = Math.max(...kdeVals, ...binDensity, 0.01);

  const kw = 960, kh = 195, kpad = 34;
  const ksx = (v) => kpad + ((v - kMin) / (kMax - kMin || 1)) * (kw - kpad * 2);
  const ksy = (d) => kh - kpad - (d / maxD) * (kh - kpad * 2);

  const histRects = binDensity.map((d, i) => {
    const rx = ksx(kMin + i * binW);
    const rw = ksx(kMin + (i + 1) * binW) - rx;
    const ry = ksy(d);
    return `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${Math.max(2, rw - 2).toFixed(1)}" height="${(kh - kpad - ry).toFixed(1)}" fill="rgba(56,189,248,0.18)" stroke="rgba(56,189,248,0.35)" />`;
  }).join('');

  const kdPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${ksx(x).toFixed(1)},${ksy(kdeVals[i]).toFixed(1)}`).join(' ');
  document.getElementById('kdeChart').innerHTML = `
    <svg viewBox="0 0 ${kw} ${kh}">
      <rect x="${kpad}" y="${kpad}" width="${kw - kpad * 2}" height="${kh - kpad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>
      ${histRects}
      <path d="${kdPath}" fill="none" stroke="#34d399" stroke-width="2.8" />
      <line x1="${ksx(mean).toFixed(1)}" y1="${kpad}" x2="${ksx(mean).toFixed(1)}" y2="${kh - kpad}" stroke="#f472b6" stroke-dasharray="4 3" stroke-width="2" />
      <line x1="${ksx(median).toFixed(1)}" y1="${kpad}" x2="${ksx(median).toFixed(1)}" y2="${kh - kpad}" stroke="#fbbf24" stroke-width="2" />
    </svg>
  `;
}

// --- Chapter III: All 13+1 Distributions w/ Formulas ---
function logGamma(z) {
  const g = 7;
  const p = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
function fact(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
function comb(n, k) { return k < 0 || k > n ? 0 : Math.exp(logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1)); }

const DIST_CONFIG = {
  bernoulli: { type: 'discrete', desc: 'Single binary trial {0, 1}.', f: { law: 'P(X=x) = pˣ(1−p)¹⁻ˣ', mean: 'E[X] = p', var: 'Var = p(1−p)', sd: 'SD = √(p(1−p))' }, sliders: [{ id: 'p', lbl: 'p', min: 0.05, max: 0.95, step: 0.05, val: 0.65 }] },
  binomial: { type: 'discrete', desc: 'Successes in n independent Bernoulli(p) trials.', f: { law: 'P(X=k) = C(n,k) pᵏ(1−p)ⁿ⁻ᵏ', mean: 'E[X] = np', var: 'Var = np(1−p)', sd: 'SD = √(np(1−p))' }, sliders: [{ id: 'n', lbl: 'n (trials)', min: 4, max: 30, step: 1, val: 14 }, { id: 'p', lbl: 'p', min: 0.05, max: 0.95, step: 0.05, val: 0.4 }] },
  geometric: { type: 'discrete', desc: 'Trials k >= 1 until the first success.', f: { law: 'P(X=k) = (1−p)ᵏ⁻¹ p', mean: 'E[X] = 1/p', var: 'Var = (1−p)/p²', sd: 'SD = √((1−p)/p²)' }, sliders: [{ id: 'p', lbl: 'p', min: 0.1, max: 0.9, step: 0.05, val: 0.35 }] },
  poisson: { type: 'discrete', desc: 'Rare event count per interval given average rate λ.', f: { law: 'P(X=k) = e⁻λ λᵏ / k!', mean: 'E[X] = λ', var: 'Var = λ', sd: 'SD = √λ' }, sliders: [{ id: 'lam', lbl: 'λ (rate)', min: 0.5, max: 12, step: 0.5, val: 4.5 }] },
  hypergeometric: { type: 'discrete', desc: 'Successes in N draws WITHOUT replacement from population M=50 with K good.', f: { law: 'P(X=k) = C(K,k)C(M−K,N−k)/C(M,N)', mean: 'E[X] = N(K/M)', var: 'Var = N(K/M)(1−K/M)(M−N)/(M−1)', sd: 'SD = √Var' }, sliders: [{ id: 'K', lbl: 'K (good)', min: 5, max: 40, step: 5, val: 20 }, { id: 'N', lbl: 'N (draws)', min: 5, max: 20, step: 1, val: 10 }] },
  normal: { type: 'continuous', desc: 'Symmetric bell curve (68-95-99.7 rule).', f: { law: 'f(x) = (1/(σ√2π)) exp(−(x−μ)²/(2σ²))', mean: 'E[X] = μ', var: 'Var = σ²', sd: 'SD = σ' }, sliders: [{ id: 'mu', lbl: 'μ (mean)', min: -4, max: 4, step: 0.5, val: 0 }, { id: 'sig', lbl: 'σ (std)', min: 0.5, max: 3, step: 0.25, val: 1 }] },
  standard_normal: { type: 'continuous', desc: 'Standard Normal Z ~ N(0, 1).', f: { law: 'φ(z) = (1/√2π) exp(−z²/2)', mean: 'E[Z] = 0', var: 'Var = 1', sd: 'SD = 1' }, sliders: [] },
  uniform: { type: 'continuous', desc: 'Constant density over [a, b].', f: { law: 'f(x) = 1 / (b − a)', mean: 'E[X] = (a+b)/2', var: 'Var = (b−a)²/12', sd: 'SD = (b−a)/√12' }, sliders: [{ id: 'a', lbl: 'a (min)', min: 0, max: 4, step: 0.5, val: 2 }, { id: 'b', lbl: 'b (max)', min: 5, max: 10, step: 0.5, val: 8 }] },
  exponential: { type: 'continuous', desc: 'Memoryless waiting time between Poisson arrivals.', f: { law: 'f(x) = λ e⁻λˣ (x >= 0)', mean: 'E[X] = 1/λ', var: 'Var = 1/λ²', sd: 'SD = 1/λ' }, sliders: [{ id: 'lam', lbl: 'λ (rate)', min: 0.2, max: 3, step: 0.2, val: 1.0 }] },
  student_t: { type: 'continuous', desc: 'Heavy-tailed small-sample distribution; approaches Z as ν → ∞.', f: { law: 'f(t) ∝ (1 + t²/ν)⁻⁽ν⁺¹⁾/²', mean: 'E[T] = 0 (ν>1)', var: 'Var = ν/(ν−2) (ν>2)', sd: 'SD = √Var' }, sliders: [{ id: 'df', lbl: 'ν (df)', min: 1, max: 30, step: 1, val: 3 }] },
  chi2: { type: 'continuous', desc: 'Sum of k squared standard Normals.', f: { law: 'f(x) ∝ x^(k/2−1) e⁻ˣ/²', mean: 'E[X] = k', var: 'Var = 2k', sd: 'SD = √(2k)' }, sliders: [{ id: 'df', lbl: 'k (df)', min: 1, max: 15, step: 1, val: 4 }] },
  f_dist: { type: 'continuous', desc: 'Ratio of two scaled Chi-Square variances (ANOVA).', f: { law: 'F = (χ²₁/d₁) / (χ²₂/d₂)', mean: 'E[F] = d₂/(d₂−2) (d₂>2)', var: 'Var = 2d₂²(d₁+d₂−2)/(d₁(d₂−2)²(d₂−4))', sd: 'SD = √Var' }, sliders: [{ id: 'd1', lbl: 'd1', min: 2, max: 20, step: 1, val: 5 }, { id: 'd2', lbl: 'd2', min: 3, max: 30, step: 1, val: 10 }] },
  beta: { type: 'continuous', desc: 'Probability distribution on [0, 1]; Bayesian prior for rates.', f: { law: 'f(x) = x^(α−1)(1−x)^(β−1) / B(α,β)', mean: 'E[X] = α/(α+β)', var: 'Var = αβ / ((α+β)²(α+β+1))', sd: 'SD = √Var' }, sliders: [{ id: 'a', lbl: 'α', min: 0.5, max: 8, step: 0.5, val: 2 }, { id: 'b', lbl: 'β', min: 0.5, max: 8, step: 0.5, val: 5 }] },
  cauchy: { type: 'continuous', desc: 'Famous heavy-tailed CLT exception: sample means NEVER converge to Normal!', f: { law: 'f(x) = 1 / (πγ[1 + ((x−x₀)/γ)²])', mean: 'E[X] = Undefined!', var: 'Var = ∞ (Undefined!)', sd: 'Median = x₀, IQR = 2γ' }, sliders: [{ id: 'x0', lbl: 'x₀ (loc)', min: -3, max: 3, step: 0.5, val: 0 }, { id: 'gam', lbl: 'γ (scale)', min: 0.5, max: 2.5, step: 0.25, val: 1 }] },
};

function renderDistControls() {
  const key = document.getElementById('distSelect').value;
  const cfg = DIST_CONFIG[key];
  document.getElementById('distDesc').textContent = cfg.desc;
  document.getElementById('distFormulaBar').innerHTML = `
    <span>Formula: <code>${cfg.f.law}</code></span>
    <span>Mean: <code>${cfg.f.mean}</code></span>
    <span>Variance: <code>${cfg.f.var}</code></span>
    <span>SD: <code>${cfg.f.sd}</code></span>
  `;
  document.getElementById('distControls').innerHTML = cfg.sliders
    .map((s) => `<label class="ctrl-box"><span class="ctrl-top"><span>${s.lbl}</span><strong id="d_${s.id}_val">${s.val}</strong></span><input id="d_${s.id}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.val}"></label>`)
    .join('');
  cfg.sliders.forEach((s) => document.getElementById(`d_${s.id}`).addEventListener('input', drawDistribution));
  drawDistribution();
}

function drawDistribution() {
  const key = document.getElementById('distSelect').value;
  const cfg = DIST_CONFIG[key];
  const pVal = (id) => {
    const el = document.getElementById(`d_${id}`);
    const v = Number(el.value);
    document.getElementById(`d_${id}_val`).textContent = String(v);
    return v;
  };
  const w = 960, h = 220, pad = 38;
  let meanTxt = '', varTxt = '', sdTxt = '';

  if (cfg.type === 'discrete') {
    let xs = [], ys = [];
    if (key === 'bernoulli') { const p = pVal('p'); xs = [0, 1]; ys = [1 - p, p]; meanTxt = p.toFixed(2); varTxt = (p * (1 - p)).toFixed(3); }
    else if (key === 'binomial') {
      const n = pVal('n'), p = pVal('p');
      xs = Array.from({ length: n + 1 }, (_, k) => k);
      ys = xs.map((k) => comb(n, k) * p ** k * (1 - p) ** (n - k));
      meanTxt = (n * p).toFixed(2); varTxt = (n * p * (1 - p)).toFixed(3);
    } else if (key === 'geometric') {
      const p = pVal('p');
      xs = Array.from({ length: 15 }, (_, i) => i + 1);
      ys = xs.map((k) => (1 - p) ** (k - 1) * p);
      meanTxt = (1 / p).toFixed(2); varTxt = ((1 - p) / (p * p)).toFixed(3);
    } else if (key === 'hypergeometric') {
      const M = 50, K = pVal('K'), N = pVal('N');
      xs = Array.from({ length: N + 1 }, (_, k) => k);
      const totalWays = comb(M, N);
      ys = xs.map((k) => (comb(K, k) * comb(M - K, N - k)) / totalWays);
      meanTxt = ((N * K) / M).toFixed(2); varTxt = ((N * K * (M - K) * (M - N)) / (M * M * (M - 1))).toFixed(3);
    } else {
      const lam = pVal('lam'), maxK = Math.max(15, Math.ceil(lam * 2.6));
      xs = Array.from({ length: maxK + 1 }, (_, k) => k);
      ys = xs.map((k) => (Math.exp(-lam) * lam ** k) / fact(k));
      meanTxt = lam.toFixed(2); varTxt = lam.toFixed(2);
    }
    sdTxt = Math.sqrt(Number(varTxt)).toFixed(3);
    const maxY = Math.max(...ys, 0.05), bw = (w - pad * 2) / xs.length;
    const bars = xs.map((xVal, i) => {
      const bh = (ys[i] / maxY) * (h - pad * 2), bx = pad + i * bw + 3, by = h - pad - bh;
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(4, bw - 6).toFixed(1)}" height="${bh.toFixed(1)}" fill="#38bdf8" rx="3" /><text x="${(bx + Math.max(4, bw - 6) / 2).toFixed(1)}" y="${h - 14}" text-anchor="middle" fill="#94a3b8" font-size="11">${xVal}</text>`;
    }).join('');
    document.getElementById('distChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>${bars}</svg>`;
  } else {
    let xMin = -5, xMax = 5, fn = (x) => x;
    if (key === 'normal' || key === 'standard_normal') {
      const mu = key === 'standard_normal' ? 0 : pVal('mu');
      const sig = key === 'standard_normal' ? 1 : pVal('sig');
      xMin = -10; xMax = 10;
      fn = (x) => Math.exp(-0.5 * ((x - mu) / sig) ** 2) / (sig * Math.sqrt(2 * Math.PI));
      meanTxt = mu.toFixed(2); varTxt = (sig * sig).toFixed(2); sdTxt = sig.toFixed(2);
    } else if (key === 'uniform') {
      const a = pVal('a'), b = pVal('b'); xMin = -1; xMax = 11;
      fn = (x) => (x >= a && x <= b ? 1 / (b - a) : 0);
      meanTxt = ((a + b) / 2).toFixed(2); varTxt = (((b - a) ** 2) / 12).toFixed(2); sdTxt = Math.sqrt(Number(varTxt)).toFixed(2);
    } else if (key === 'exponential') {
      const lam = pVal('lam'); xMin = 0; xMax = 10;
      fn = (x) => lam * Math.exp(-lam * x);
      meanTxt = (1 / lam).toFixed(2); varTxt = (1 / (lam * lam)).toFixed(2); sdTxt = (1 / lam).toFixed(2);
    } else if (key === 'student_t') {
      const df = pVal('df'); xMin = -5; xMax = 5;
      const c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
      fn = (x) => c * (1 + (x * x) / df) ** (-(df + 1) / 2);
      meanTxt = df > 1 ? '0.00' : 'undef'; varTxt = df > 2 ? (df / (df - 2)).toFixed(2) : '∞'; sdTxt = df > 2 ? Math.sqrt(df / (df - 2)).toFixed(2) : '∞';
    } else if (key === 'chi2') {
      const df = pVal('df'); xMin = 0.05; xMax = 25;
      const denom = 2 ** (df / 2) * Math.exp(logGamma(df / 2));
      fn = (x) => (x ** (df / 2 - 1) * Math.exp(-x / 2)) / denom;
      meanTxt = df.toFixed(1); varTxt = (2 * df).toFixed(1); sdTxt = Math.sqrt(2 * df).toFixed(2);
    } else if (key === 'f_dist') {
      const d1 = pVal('d1'), d2 = pVal('d2'); xMin = 0.05; xMax = 5.0;
      const B = Math.exp(logGamma(d1 / 2) + logGamma(d2 / 2) - logGamma((d1 + d2) / 2));
      fn = (x) => (Math.sqrt(((d1 * x) ** d1 * d2 ** d2) / ((d1 * x + d2) ** (d1 + d2)))) / (x * B);
      meanTxt = d2 > 2 ? (d2 / (d2 - 2)).toFixed(2) : '∞';
      const vNum = d2 > 4 ? ((2 * d2 * d2 * (d1 + d2 - 2)) / (d1 * (d2 - 2) ** 2 * (d2 - 4))) : null;
      varTxt = vNum !== null ? vNum.toFixed(2) : '∞'; sdTxt = vNum !== null ? Math.sqrt(vNum).toFixed(2) : '∞';
    } else if (key === 'beta') {
      const a = pVal('a'), b = pVal('b'); xMin = 0.01; xMax = 0.99;
      const B = Math.exp(logGamma(a) + logGamma(b) - logGamma(a + b));
      fn = (x) => (x ** (a - 1) * (1 - x) ** (b - 1)) / B;
      meanTxt = (a / (a + b)).toFixed(3);
      const vNum = (a * b) / (((a + b) ** 2) * (a + b + 1));
      varTxt = vNum.toFixed(4); sdTxt = Math.sqrt(vNum).toFixed(3);
    } else {
      const x0 = pVal('x0'), gam = pVal('gam'); xMin = -10; xMax = 10;
      fn = (x) => 1 / (Math.PI * gam * (1 + ((x - x0) / gam) ** 2));
      meanTxt = 'Undefined'; varTxt = '∞ (Undefined)'; sdTxt = `Undefined (Median = ${x0.toFixed(1)})`;
    }
    const pts = 120;
    const xs = Array.from({ length: pts }, (_, i) => xMin + (i / (pts - 1)) * (xMax - xMin));
    const ys = xs.map(fn);
    const maxY = Math.max(...ys, 0.1), sx = (i) => pad + (i / (pts - 1)) * (w - pad * 2), sy = (v) => h - pad - (v / maxY) * (h - pad * 2);
    const d = ys.map((v, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
    const area = `${d} L${sx(pts - 1).toFixed(1)},${h - pad} L${sx(0).toFixed(1)},${h - pad} Z`;
    document.getElementById('distChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/><path d="${area}" fill="rgba(56, 189, 248, 0.2)" /><path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.6" /><text x="${pad}" y="${h - 12}" fill="#94a3b8" font-size="11">${xMin}</text><text x="${w - pad}" y="${h - 12}" text-anchor="end" fill="#94a3b8" font-size="11">${xMax}</text></svg>`;
  }
  document.getElementById('distMeta').innerHTML = `<span><strong>Mean:</strong> ${meanTxt}</span><span><strong>Variance:</strong> ${varTxt}</span><span><strong>SD:</strong> ${sdTxt}</span>`;
}

// Dynamic LLN
let llnSeed = 17;
function updateLln() {
  const p = Number(document.getElementById('llnPInput').value);
  const N = Number(document.getElementById('llnNInput').value);
  document.getElementById('llnPVal').textContent = p.toFixed(2);
  document.getElementById('llnNVal').textContent = String(N);
  const rng = mulberry32(llnSeed);
  const running = [];
  let hits = 0;
  for (let i = 1; i <= N; i++) {
    if (rng() < p) hits++;
    running.push(hits / i);
  }
  const w = 440, h = 195, pad = 28;
  const path = running.map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + (i / (N - 1)) * (w - pad * 2)).toFixed(1)},${(h - pad - v * (h - pad * 2)).toFixed(1)}`).join(' ');
  const py = h - pad - p * (h - pad * 2);
  document.getElementById('llnChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/><line x1="${pad}" y1="${py.toFixed(1)}" x2="${w - pad}" y2="${py.toFixed(1)}" stroke="#f472b6" stroke-dasharray="4 3"/><path d="${path}" fill="none" stroke="#38bdf8" stroke-width="2.2"/><text x="${w / 2}" y="${h - 8}" text-anchor="middle" fill="#94a3b8" font-size="11">Final estimate: ${running[N - 1].toFixed(3)} vs true p = ${p.toFixed(2)}</text></svg>`;
}

// Dynamic CLT (+ Binomial, Poisson, Chi2, Cauchy Exception!)
function updateClt() {
  const src = document.getElementById('cltSource').value;
  const n = Number(document.getElementById('cltNInput').value);
  document.getElementById('cltNVal').textContent = String(n);
  const rng = mulberry32(101), reps = 900, means = [];

  for (let r = 0; r < reps; r++) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const u = Math.max(1e-9, rng());
      if (src === 'exponential') sum += -Math.log(u);
      else if (src === 'uniform') sum += u * 10;
      else if (src === 'binomial') {
        let b = 0;
        for (let k = 0; k < 10; k++) if (rng() < 0.2) b++;
        sum += b;
      } else if (src === 'poisson') {
        const L = Math.exp(-2);
        let k = 0, pProd = 1;
        do { k++; pProd *= Math.max(1e-9, rng()); } while (pProd > L);
        sum += k - 1;
      } else if (src === 'chi2') {
        const z1 = Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());
        const z2 = Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());
        sum += z1 * z1 + z2 * z2;
      } else if (src === 'bimodal') {
        const z = Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());
        sum += (rng() < 0.5 ? -2 : 2) + 0.6 * z;
      } else {
        // Cauchy via tan(pi * (u - 0.5))
        sum += Math.tan(Math.PI * (rng() - 0.5));
      }
    }
    means.push(sum / n);
  }

  const clipped = src === 'cauchy' ? means.map((m) => Math.max(-10, Math.min(10, m))) : means;
  const minM = src === 'cauchy' ? -10 : Math.min(...clipped);
  const maxM = src === 'cauchy' ? 10 : Math.max(...clipped);
  const bins = 22, counts = Array(bins).fill(0);
  clipped.forEach((m) => counts[Math.min(bins - 1, Math.max(0, Math.floor(((m - minM) / (maxM - minM || 1)) * bins)))]++);

  const empMean = means.reduce((a, b) => a + b, 0) / reps;
  const empSe = Math.sqrt(means.reduce((s, v) => s + (v - empMean) ** 2, 0) / (reps - 1));

  const w = 440, h = 180, pad = 24, maxC = Math.max(...counts), bw = (w - pad * 2) / bins;
  const barColor = src === 'cauchy' ? '#f472b6' : '#34d399';
  const bars = counts.map((c, i) => `<rect x="${(pad + i * bw + 1).toFixed(1)}" y="${(h - pad - (c / (maxC || 1)) * (h - pad * 2)).toFixed(1)}" width="${Math.max(2, bw - 2).toFixed(1)}" height="${((c / (maxC || 1)) * (h - pad * 2)).toFixed(1)}" fill="${barColor}" rx="2" />`).join('');
  document.getElementById('cltChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>${bars}</svg>`;
  document.getElementById('cltMeta').innerHTML = src === 'cauchy'
    ? `<span><strong>Cauchy CLT Exception!</strong> Heavy tails stay wide (clipped [-10, 10])—mean &amp; SE do NOT converge!</span>`
    : `<span><strong>Mean of x̄:</strong> ${empMean.toFixed(3)}</span><span><strong>Empirical SE:</strong> ${empSe.toFixed(3)} (shrinks as 1/√n)</span>`;
}

// --- Chapter IV: Spam-Detection Type I / II / Power ---
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
function updatePower() {
  const thr = Number(document.getElementById('thrInput').value);
  const d = Number(document.getElementById('effInput').value);
  const n = Number(document.getElementById('pwrNInput').value);
  document.getElementById('thrVal').textContent = thr.toFixed(2);
  document.getElementById('effVal').textContent = d.toFixed(2);
  document.getElementById('pwrNVal').textContent = String(n);

  const ncp = d * Math.sqrt(n / 2);
  const alpha = 1 - normCdf(thr);
  const beta = normCdf(thr - ncp);
  const power = 1 - beta;

  const w = 440, h = 195, pad = 28;
  const xMin = -3.5, xMax = Math.max(4.5, ncp + 3.5);
  const sx = (v) => pad + ((v - xMin) / (xMax - xMin)) * (w - pad * 2);
  const sy = (v) => h - pad - (v / 0.42) * (h - pad * 2);
  const pdf = (x, mu) => Math.exp(-0.5 * (x - mu) ** 2) / Math.sqrt(2 * Math.PI);
  const xs = Array.from({ length: 120 }, (_, i) => xMin + (i / 119) * (xMax - xMin));

  const p0 = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(pdf(x, 0)).toFixed(1)}`).join(' ');
  const p1 = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(pdf(x, ncp)).toFixed(1)}`).join(' ');

  // Shade Type I (alpha: H0 right of thr) & Type II (beta: H1 left of thr)
  const alphaPts = xs.filter((x) => x >= thr);
  const betaPts = xs.filter((x) => x <= thr);
  const alphaArea = alphaPts.length
    ? `M${sx(alphaPts[0]).toFixed(1)},${h - pad} ` + alphaPts.map((x) => `L${sx(x).toFixed(1)},${sy(pdf(x, 0)).toFixed(1)}`).join(' ') + ` L${sx(alphaPts[alphaPts.length - 1]).toFixed(1)},${h - pad} Z`
    : '';
  const betaArea = betaPts.length
    ? `M${sx(betaPts[0]).toFixed(1)},${h - pad} ` + betaPts.map((x) => `L${sx(x).toFixed(1)},${sy(pdf(x, ncp)).toFixed(1)}`).join(' ') + ` L${sx(betaPts[betaPts.length - 1]).toFixed(1)},${h - pad} Z`
    : '';

  document.getElementById('powerChart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}">
      <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>
      ${alphaArea ? `<path d="${alphaArea}" fill="rgba(244, 114, 182, 0.45)" />` : ''}
      ${betaArea ? `<path d="${betaArea}" fill="rgba(251, 191, 36, 0.35)" />` : ''}
      <line x1="${sx(thr).toFixed(1)}" y1="${pad}" x2="${sx(thr).toFixed(1)}" y2="${h - pad}" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="4 3"/>
      <path d="${p0}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
      <path d="${p1}" fill="none" stroke="#34d399" stroke-width="2.4"/>
      <text x="${sx(0).toFixed(1)}" y="${pad + 14}" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">H₀: Real Email</text>
      <text x="${sx(ncp).toFixed(1)}" y="${pad + 14}" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Hₐ: Spam</text>
    </svg>
  `;
  document.getElementById('powerMeta').innerHTML = `<span><strong>Type I (α · Real flagged):</strong> ${(alpha * 100).toFixed(1)}%</span><span><strong>Type II (β · Spam missed):</strong> ${(beta * 100).toFixed(1)}%</span><span><strong>Power (1−β):</strong> ${(power * 100).toFixed(1)}%</span>`;
}

function updateAb() {
  const convA = Number(document.getElementById('abAInput').value);
  const convB = Number(document.getElementById('abBInput').value);
  document.getElementById('abAVal').textContent = String(convA);
  document.getElementById('abBVal').textContent = String(convB);
  const n = 1000, pA = convA / n, pB = convB / n, pooled = (convA + convB) / (2 * n);
  const se = Math.sqrt(pooled * (1 - pooled) * (2 / n));
  const z = se > 0 ? (pB - pA) / se : 0;
  const pVal = 2 * (1 - normCdf(Math.abs(z)));
  const sig = pVal < 0.05;
  document.getElementById('abResult').innerHTML = `
    <div class="res-card"><span>Conversion Lift: ${(pA * 100).toFixed(1)}% → ${(pB * 100).toFixed(1)}%</span><strong>${((pB - pA) * 100).toFixed(1)} pp</strong></div>
    <div class="res-card"><span>Z-Test: z = ${z.toFixed(2)}, p = ${pVal.toFixed(4)}</span><span class="badge ${sig ? 'ok' : 'no'}">${sig ? 'Reject H₀' : 'Fail to Reject'}</span></div>
  `;
}

// --- Chapter V: Dynamic OLS vs Ridge, Dynamic DiD & Dynamic Kaplan-Meier ---
const REG_PTS = [
  [-2.0, -1.8], [-1.5, -1.0], [-1.0, -0.5], [-0.4, 0.2], [0.0, 0.1],
  [0.5, 0.9], [1.0, 1.3], [1.6, 2.2], [2.1, 2.5], [2.5, 3.0],
];
function updateRidge() {
  const lam = Number(document.getElementById('ridgeInput').value);
  document.getElementById('ridgeVal').textContent = String(lam);
  const n = REG_PTS.length;
  const mx = REG_PTS.reduce((s, p) => s + p[0], 0) / n;
  const my = REG_PTS.reduce((s, p) => s + p[1], 0) / n;
  const sxx = REG_PTS.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  const sxy = REG_PTS.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
  const b1Ols = sxy / sxx, b0Ols = my - b1Ols * mx;
  const b1Ridge = sxy / (sxx + lam), b0Ridge = my - b1Ridge * mx;

  const tss = REG_PTS.reduce((s, p) => s + (p[1] - my) ** 2, 0);
  const rssRidge = REG_PTS.reduce((s, p) => s + (p[1] - (b0Ridge + b1Ridge * p[0])) ** 2, 0);
  const r2 = 1 - rssRidge / tss;

  const w = 440, h = 190, pad = 28;
  const sx = (x) => pad + ((x + 2.5) / 5.5) * (w - pad * 2);
  const sy = (y) => h - pad - ((y + 2.5) / 6.0) * (h - pad * 2);
  const dots = REG_PTS.map(([x, y]) => `<circle cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="4.2" fill="#fbbf24" />`).join('');
  document.getElementById('regChart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}">
      <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>
      <line x1="${sx(-2.2)}" y1="${sy(b0Ols - 2.2 * b1Ols)}" x2="${sx(2.6)}" y2="${sy(b0Ols + 2.6 * b1Ols)}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.8" />
      <line x1="${sx(-2.2)}" y1="${sy(b0Ridge - 2.2 * b1Ridge)}" x2="${sx(2.6)}" y2="${sy(b0Ridge + 2.6 * b1Ridge)}" stroke="#38bdf8" stroke-width="2.6" />
      ${dots}
    </svg>
  `;
  document.getElementById('regMeta').innerHTML = `<span><strong>OLS slope:</strong> ${b1Ols.toFixed(3)}</span><span><strong>Ridge slope (λ=${lam}):</strong> ${b1Ridge.toFixed(3)}</span><span><strong>R²:</strong> ${r2.toFixed(3)}</span>`;
}

function updateDid() {
  const lift = Number(document.getElementById('didLiftInput').value);
  document.getElementById('didLiftVal').textContent = (lift >= 0 ? '+' : '') + lift.toFixed(1);
  const cPre = 20, cPost = 24, tPre = 22;
  const counterPost = tPre + (cPost - cPre);
  const tPost = counterPost + lift;

  const w = 440, h = 190, pad = 34;
  const syD = (v) => h - pad - ((v - 14) / (44 - 14)) * (h - pad * 2);
  document.getElementById('didChart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}">
      <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>
      <line x1="${pad + 45}" y1="${syD(cPre)}" x2="${w - pad - 45}" y2="${syD(cPost)}" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="${pad + 45}" y1="${syD(tPre)}" x2="${w - pad - 45}" y2="${syD(counterPost)}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
      <line x1="${pad + 45}" y1="${syD(tPre)}" x2="${w - pad - 45}" y2="${syD(tPost)}" stroke="#34d399" stroke-width="2.8"/>
      <text x="${pad + 45}" y="${h - 10}" text-anchor="middle" fill="#94a3b8" font-size="11">Pre</text>
      <text x="${w - pad - 45}" y="${h - 10}" text-anchor="middle" fill="#94a3b8" font-size="11">Post (Treated ${tPost.toFixed(1)} vs Counterfactual ${counterPost.toFixed(1)})</text>
    </svg>
  `;
  document.getElementById('didMeta').innerHTML = `<span>Control +4.0 · Treated +${(tPost - tPre).toFixed(1)} · <strong>Causal DiD = ${(lift >= 0 ? '+' : '') + lift.toFixed(1)}</strong></span>`;
}

function updateKm() {
  const haz = Number(document.getElementById('kmHazInput').value);
  document.getElementById('kmHazVal').textContent = `${haz.toFixed(2)}×`;
  const times = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  const ctrl = times.map((t) => Math.exp(-0.07 * t));
  const trt = times.map((t) => Math.exp(-0.07 * haz * t));

  const w = 960, h = 175, pad = 34;
  const stepPath = (arr) => arr.map((s, i) => {
    const x = pad + (times[i] / 20) * (w - pad * 2);
    const y = h - pad - s * (h - pad * 2);
    if (i === 0) return `M${x.toFixed(1)},${y.toFixed(1)}`;
    const prevY = h - pad - arr[i - 1] * (h - pad * 2);
    return `L${x.toFixed(1)},${prevY.toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  document.getElementById('kmChart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}">
      <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>
      <path d="${stepPath(ctrl)}" fill="none" stroke="#f472b6" stroke-width="2.5" />
      <path d="${stepPath(trt)}" fill="none" stroke="#34d399" stroke-width="2.8" />
      <text x="${w / 2}" y="${h - 10}" text-anchor="middle" fill="#94a3b8" font-size="11">Follow-up Time t (0–20) · Pink: Control · Green: Treatment (Hazard ${haz.toFixed(2)}×)</text>
    </svg>
  `;
}

async function boot() {
  const resp = await fetch('data/dashboard.json');
  const data = await resp.json();
  const st = data.inference.tests_suite;
  document.getElementById('suitePills').innerHTML = [
    `Welch t p=${st.welch_t_p}`,
    `ANOVA F=${st.anova_f} (p=${st.anova_p})`,
    `Chi² p=${st.chi2_p}`,
    `Fisher p=${st.fisher_exact_p}`,
    `Mann-Whitney p=${st.mann_whitney_p}`,
    `Kruskal p=${st.kruskal_p}`,
    `Permutation p=${st.permutation_p}`,
  ].map((t) => `<span class="suite-pill">${t}</span>`).join('');

  const m = data.modeling;
  document.getElementById('modelCards').innerHTML = `<span><strong>MCMC Posterior Mean:</strong> ${m.mcmc.posterior_mean} (95% CrI [${m.mcmc.credible_interval_95.join(', ')}], acceptance ${(m.mcmc.acceptance_rate * 100).toFixed(0)}%)</span>`;
}

document.getElementById('sampNInput').addEventListener('input', updateSampling);
document.getElementById('btnResample').addEventListener('click', () => { sampSeed += 7; updateSampling(); });
document.getElementById('simpInput').addEventListener('input', updateSimpson);

document.getElementById('edaPreset').addEventListener('change', updateChapter2);
document.getElementById('edaCustom').addEventListener('input', () => {
  document.getElementById('edaPreset').value = 'custom';
  updateChapter2();
});
document.getElementById('outlierInput').addEventListener('input', updateChapter2);
document.getElementById('kdeBwInput').addEventListener('input', updateChapter2);

document.getElementById('distSelect').addEventListener('change', renderDistControls);
document.getElementById('llnPInput').addEventListener('input', updateLln);
document.getElementById('llnNInput').addEventListener('input', updateLln);
document.getElementById('btnLlnRerun').addEventListener('click', () => { llnSeed += 13; updateLln(); });

document.getElementById('cltSource').addEventListener('change', updateClt);
document.getElementById('cltNInput').addEventListener('input', updateClt);
document.getElementById('thrInput').addEventListener('input', updatePower);
document.getElementById('effInput').addEventListener('input', updatePower);
document.getElementById('pwrNInput').addEventListener('input', updatePower);
document.getElementById('abAInput').addEventListener('input', updateAb);
document.getElementById('abBInput').addEventListener('input', updateAb);

document.getElementById('ridgeInput').addEventListener('input', updateRidge);
document.getElementById('didLiftInput').addEventListener('input', updateDid);
document.getElementById('kmHazInput').addEventListener('input', updateKm);

updateSampling();
updateSimpson();
updateChapter2();
renderDistControls();
updateLln();
updateClt();
updatePower();
updateAb();
updateRidge();
updateDid();
updateKm();
boot();
