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
function randNorm(rng) {
  return Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());
}
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
function normPpf(p) {
  let lo = -4.5, hi = 4.5;
  for (let it = 0; it < 22; it++) { const midZ = 0.5 * (lo + hi); if (normCdf(midZ) < p) lo = midZ; else hi = midZ; }
  return 0.5 * (lo + hi);
}
function renderBarList(elId, items, maxVal) {
  document.getElementById(elId).innerHTML = items.map((it) => `
    <div>
      <div class="bar-row-top"><span>${it.label}</span><strong>${it.disp}</strong></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, Math.min(100, (it.val / (maxVal || 1)) * 100)).toFixed(1)}%"></div></div>
    </div>`).join('');
}

// Reusable SVG X & Y Axis Helper
function buildAxes(w, h, padL, padR, padT, padB, xTicks, yTicks, xLabel, yLabel) {
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  let out = `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="rgba(148,163,184,0.65)" stroke-width="1.3"/>`;
  out += `<line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="rgba(148,163,184,0.65)" stroke-width="1.3"/>`;

  yTicks.forEach(({ frac, label }) => {
    const yy = h - padB - frac * plotH;
    out += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${w - padR}" y2="${yy.toFixed(1)}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 3"/>`;
    out += `<text x="${padL - 7}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="10">${label}</text>`;
  });
  xTicks.forEach(({ frac, label }) => {
    const xx = padL + frac * plotW;
    out += `<line x1="${xx.toFixed(1)}" y1="${h - padB}" x2="${xx.toFixed(1)}" y2="${h - padB + 4}" stroke="rgba(148,163,184,0.65)"/>`;
    out += `<text x="${xx.toFixed(1)}" y="${h - padB + 16}" text-anchor="middle" fill="#94a3b8" font-size="10">${label}</text>`;
  });
  if (xLabel) {
    out += `<text x="${(padL + plotW / 2).toFixed(1)}" y="${h - 4}" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-weight="600">${xLabel}</text>`;
  }
  if (yLabel) {
    out += `<text x="13" y="${(padT + plotH / 2).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-weight="600" transform="rotate(-90 13 ${(padT + plotH / 2).toFixed(1)})">${yLabel}</text>`;
  }
  return out;
}
function linTicks(minV, maxV, count, dec) {
  return Array.from({ length: count }, (_, i) => {
    const f = i / (count - 1);
    return { frac: f, label: (minV + f * (maxV - minV)).toFixed(dec) };
  });
}

// --- Chapter 0: Probability Lab (Venn, Bayes, Combinatorics) ---
function updateProbLab() {
  const pA = Number(document.getElementById('pAInput').value);
  const pB = Number(document.getElementById('pBInput').value);
  const mutExcl = document.getElementById('mutExclChk').checked;
  document.getElementById('pAVal').textContent = pA.toFixed(2);
  document.getElementById('pBVal').textContent = pB.toFixed(2);

  const pInt = mutExcl ? 0 : pA * pB;
  const pUnion = Math.min(1, pA + pB - pInt);
  const pAgivenB = pInt / pB;
  const sep = mutExcl ? 128 : 66;
  document.getElementById('vennSvg').innerHTML = `
    <svg viewBox="0 0 320 130">
      <rect x="8" y="8" width="304" height="114" rx="8" fill="none" stroke="rgba(148,163,184,0.3)"/>
      <text x="18" y="22" fill="#94a3b8" font-size="9.5">Sample Space Ω = 1.00</text>
      <circle cx="${160 - sep / 2}" cy="68" r="40" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2"/>
      <circle cx="${160 + sep / 2}" cy="68" r="40" fill="rgba(52,211,153,0.28)" stroke="#34d399" stroke-width="2"/>
      <text x="${145 - sep / 2}" y="70" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">A (${pA.toFixed(2)})</text>
      <text x="${175 + sep / 2}" y="70" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">B (${pB.toFixed(2)})</text>
    </svg>`;
  document.getElementById('vennMeta').innerHTML = `<span><strong>P(A∩B):</strong> ${pInt.toFixed(3)}</span><span><strong>P(A∪B):</strong> ${pUnion.toFixed(3)}</span><span><strong>P(A|B):</strong> ${pAgivenB.toFixed(3)}</span>`;

  const prior = Number(document.getElementById('byPriorInput').value);
  const sens = Number(document.getElementById('bySensInput').value);
  const fpr = Number(document.getElementById('byFprInput').value);
  document.getElementById('byPriorVal').textContent = prior.toFixed(2);
  document.getElementById('bySensVal').textContent = sens.toFixed(2);
  document.getElementById('byFprVal').textContent = fpr.toFixed(2);
  const evid = sens * prior + fpr * (1 - prior);
  const post = (sens * prior) / evid;
  renderBarList('bayesOut', [
    { label: 'Prior P(H)', val: prior, disp: `${(prior * 100).toFixed(1)}%` },
    { label: 'Total Evidence P(+)', val: evid, disp: `${(evid * 100).toFixed(1)}%` },
    { label: 'Posterior P(H | +)', val: post, disp: `${(post * 100).toFixed(1)}%` },
  ], 1.0);

  const n = Number(document.getElementById('cntNInput').value);
  const r = Math.min(n, Number(document.getElementById('cntRInput').value));
  document.getElementById('cntNVal').textContent = String(n);
  document.getElementById('cntRVal').textContent = String(r);
  let perm = 1, factR = 1;
  for (let i = 0; i < r; i++) { perm *= (n - i); factR *= (i + 1); }
  const comb = Math.round(perm / factR);
  document.getElementById('countOut').innerHTML = `
    <div class="res-card"><span>Permutations P(${n},${r}) (Order Matters)</span><strong>${perm.toLocaleString()}</strong></div>
    <div class="res-card"><span>Combinations C(${n},${r}) (Order Ignored)</span><strong>${comb.toLocaleString()}</strong></div>
    <div class="res-card"><span>Fair Coin Toss E[X] / Binomial E[X]=np</span><strong>n·p</strong></div>
  `;
}

// --- Chapter I: Sampling vs Configurable True Mean ---
let sampSeed = 42;
function updateSampling() {
  const mu = Math.max(10, Number(document.getElementById('trueMeanInput').value) || 75);
  const n = Number(document.getElementById('sampNInput').value);
  document.getElementById('trueMeanVal').textContent = mu.toFixed(1);
  document.getElementById('trueMeanTitle').textContent = mu.toFixed(1);
  document.getElementById('sampNVal').textContent = String(n);

  const rng = mulberry32(sampSeed), pop = [];
  for (let i = 0; i < 400; i++) pop.push(mu - 20 + 6 * randNorm(rng));
  for (let i = 0; i < 400; i++) pop.push(mu + 6 * randNorm(rng));
  for (let i = 0; i < 400; i++) pop.push(mu + 20 + 6 * randNorm(rng));
  const trueMean = pop.reduce((a, b) => a + b, 0) / pop.length;

  let srsSum = 0;
  for (let i = 0; i < n; i++) srsSum += pop[Math.floor(rng() * pop.length)];
  const per = Math.max(1, Math.floor(n / 3));
  let stratSum = 0;
  for (let s = 0; s < 3; s++) for (let i = 0; i < per; i++) stratSum += pop[s * 400 + Math.floor(rng() * 400)];
  let convSum = 0;
  for (let i = 0; i < n; i++) convSum += pop[Math.floor(rng() * 400)];

  renderBarList('samplingBars', [
    { label: 'True Population Mean (μ)', val: trueMean, disp: trueMean.toFixed(2) },
    { label: 'Stratified Sample (Balanced)', val: stratSum / (per * 3), disp: (stratSum / (per * 3)).toFixed(2) },
    { label: 'Simple Random Sample (SRS)', val: srsSum / n, disp: (srsSum / n).toFixed(2) },
    { label: 'Convenience Sample (Lower-Stratum Bias!)', val: convSum / n, disp: (convSum / n).toFixed(2) },
  ], mu * 1.35);
}

function updateSimpson() {
  const sevPct = Number(document.getElementById('simpInput').value);
  document.getElementById('simpVal').textContent = `${sevPct}%`;
  const recA = sevPct * 0.90 + (100 - sevPct) * 0.20;
  const recB = (100 - sevPct) * 0.95 + sevPct * 0.30;
  renderBarList('simpsonBars', [
    { label: 'Mild Subgroup: B (95%) > A (90%)', val: 95, disp: 'B 95% vs A 90%' },
    { label: 'Severe Subgroup: B (30%) > A (20%)', val: 30, disp: 'B 30% vs A 20%' },
    { label: 'Overall Aggregate A', val: recA, disp: `${recA.toFixed(1)}%` },
    { label: `Overall Aggregate B (${recB < recA ? 'REVERSED!' : 'Aligned'})`, val: recB, disp: `${recB.toFixed(1)}%` },
  ], 100);
}

function updateSurveyCalc() {
  const N = Math.max(20, Number(document.getElementById('srvPop').value) || 10000);
  const z = Number(document.getElementById('srvConf').value);
  const e = Number(document.getElementById('srvMoe').value) / 100;
  const p = Number(document.getElementById('srvProp').value);
  document.getElementById('srvNVal').textContent = N.toLocaleString();
  document.getElementById('srvMoeVal').textContent = `${(e * 100).toFixed(1)}%`;
  document.getElementById('srvPVal').textContent = p.toFixed(2);

  const n0 = (z * z * p * (1 - p)) / (e * e);
  const nFpc = Math.min(N, Math.ceil(n0 / (1 + (n0 - 1) / N)));
  document.getElementById('srvOut').innerHTML = `
    <div class="res-card"><span>Cochran Unlimited Sample Size (n₀ for N = ∞)</span><strong>${Math.ceil(n0).toLocaleString()} respondents</strong></div>
    <div class="res-card"><span><strong>Recommended Survey Sample Size (for N = ${N.toLocaleString()})</strong></span><span class="badge ok">${nFpc.toLocaleString()} respondents (${((nFpc / N) * 100).toFixed(1)}% of N)</span></div>
  `;
}

// --- Chapter II: Sample Generator + Skew/Kurtosis + Histogram & KDE w/ Axes ---
let edaSeed = 99;
function updateChapter2() {
  const n = Number(document.getElementById('edaNInput').value);
  const shape = document.getElementById('edaShape').value;
  const outShift = Number(document.getElementById('outlierInput').value);
  const bw = Number(document.getElementById('kdeBwInput').value);
  const showSd = document.getElementById('showSdLimits').checked;
  const showMad = document.getElementById('showMadLimits').checked;

  document.getElementById('edaNVal').textContent = String(n);
  document.getElementById('outlierVal').textContent = `+${outShift}`;
  document.getElementById('kdeBwVal').textContent = bw.toFixed(1);

  const rng = mulberry32(edaSeed), raw = [];
  for (let i = 0; i < n; i++) {
    let v;
    if (shape === 'symmetrical') v = 50 + 8 * randNorm(rng);
    else if (shape === 'right') v = 35 + (-Math.log(Math.max(1e-9, rng()))) * 14;
    else v = 75 - (-Math.log(Math.max(1e-9, rng()))) * 14;
    raw.push(v);
  }
  if (outShift > 0) {
    const outCnt = Math.max(1, Math.round(n * 0.03));
    for (let i = 0; i < outCnt; i++) raw[i] = shape === 'left' ? 15 - outShift * 0.5 : 85 + outShift;
  }

  const sorted = [...raw].sort((a, b) => a - b);
  const mean = sorted.reduce((s, v) => s + v, 0) / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  const freq = {};
  sorted.forEach((v) => { const k = Math.round(v); freq[k] = (freq[k] || 0) + 1; });
  const maxF = Math.max(...Object.values(freq));
  const modeVal = Object.keys(freq).find((k) => freq[k] === maxF);

  const variance = sorted.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1);
  const sd = Math.sqrt(variance);
  const madMean = sorted.reduce((s, v) => s + Math.abs(v - mean), 0) / n;
  const devs = sorted.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
  const madMed = n % 2 === 1 ? devs[mid] : (devs[mid - 1] + devs[mid]) / 2;
  const q1 = sorted[Math.floor((n - 1) * 0.25)], q3 = sorted[Math.floor((n - 1) * 0.75)];
  const iqr = q3 - q1;
  const cv = (sd / Math.abs(mean)) * 100;
  const skew = sorted.reduce((s, v) => s + ((v - mean) / (sd || 1)) ** 3, 0) / n;
  const kurt = sorted.reduce((s, v) => s + ((v - mean) / (sd || 1)) ** 4, 0) / n - 3;

  const cards = [
    { name: 'Mean (x̄)', val: mean.toFixed(2), formula: 'x̄ = (1/n) Σ xᵢ' },
    { name: 'Median', val: median.toFixed(2), formula: '50th percentile' },
    { name: 'Mode (binned)', val: `${modeVal} (${maxF}×)`, formula: 'argmax freq(round(x))' },
    { name: 'Variance (s²)', val: variance.toFixed(2), formula: 's² = Σ(xᵢ−x̄)²/(n−1)' },
    { name: 'Std Dev (s)', val: sd.toFixed(2), formula: 's = √s²' },
    { name: 'MAD (Mean / Med)', val: `${madMean.toFixed(2)} / ${madMed.toFixed(2)}`, formula: 'med(|xᵢ−med|)' },
    { name: 'IQR & Range', val: `${iqr.toFixed(1)} (${(sorted[n - 1] - sorted[0]).toFixed(1)})`, formula: 'Q3 − Q1' },
    { name: 'Coeff. of Var', val: `${cv.toFixed(1)}%`, formula: '(s / |x̄|) × 100%' },
    { name: 'Skewness (γ₁)', val: skew.toFixed(2), formula: 'E[((X−μ)/σ)³]' },
    { name: 'Excess Kurtosis (γ₂)', val: kurt.toFixed(2), formula: 'E[((X−μ)/σ)⁴] − 3' },
  ];
  document.getElementById('formulaGrid').innerHTML = cards.map((c) => `<div class="f-card"><div class="f-name">${c.name}</div><div class="f-val">${c.val}</div><code>${c.formula}</code></div>`).join('');

  const kMin = Math.min(sorted[0], mean - 3.2 * sd, median - 3.2 * madMed) - 2;
  const kMax = Math.max(sorted[n - 1], mean + 3.2 * sd, median + 3.2 * madMed) + 2;
  const pts = 110, xs = Array.from({ length: pts }, (_, i) => kMin + (i / (pts - 1)) * (kMax - kMin));
  const kdeVals = xs.map((x) => {
    let s = 0; for (let i = 0; i < n; i++) { const u = (x - sorted[i]) / bw; s += Math.exp(-0.5 * u * u) / 2.506628; }
    return s / (n * bw);
  });

  const nBins = 22, binW = (kMax - kMin) / nBins, counts = Array(nBins).fill(0);
  sorted.forEach((v) => counts[Math.min(nBins - 1, Math.max(0, Math.floor((v - kMin) / binW)))]++);
  const binDen = counts.map((c) => c / (n * binW));
  const maxD = Math.max(...kdeVals, ...binDen, 0.005);

  const kw = 960, kh = 250, pL = 54, pR = 22, pT = 26, pB = 38;
  const sx = (v) => pL + ((v - kMin) / (kMax - kMin || 1)) * (kw - pL - pR);
  const sy = (d) => kh - pB - (d / maxD) * (kh - pT - pB);
  const rects = binDen.map((d, i) => {
    const rx = sx(kMin + i * binW), rw = sx(kMin + (i + 1) * binW) - rx, ry = sy(d);
    return `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${Math.max(2, rw - 1).toFixed(1)}" height="${(kh - pB - ry).toFixed(1)}" fill="rgba(56,189,248,0.18)" stroke="rgba(56,189,248,0.3)" />`;
  }).join('');

  const vLine = (val, col, dash, lbl, yOff) => (val >= kMin && val <= kMax)
    ? `<line x1="${sx(val).toFixed(1)}" y1="${pT}" x2="${sx(val).toFixed(1)}" y2="${kh - pB}" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ''}/><text x="${sx(val).toFixed(1)}" y="${pT - 6 + yOff}" text-anchor="middle" fill="${col}" font-size="9.5" font-weight="700">${lbl}</text>` : '';

  let ctrlSvg = vLine(mean, '#f472b6', '', 'Mean', 0) + vLine(median, '#fbbf24', '', 'Median', 11);
  if (showSd) ctrlSvg += vLine(mean - sd, '#f472b6', '4 3', '−1σ', 0) + vLine(mean + sd, '#f472b6', '4 3', '+1σ', 0) + vLine(mean - 2 * sd, '#f472b6', '2 3', '−2σ', 0) + vLine(mean + 2 * sd, '#f472b6', '2 3', '+2σ', 0) + vLine(mean - 3 * sd, '#f472b6', '1 3', '−3σ', 0) + vLine(mean + 3 * sd, '#f472b6', '1 3', '+3σ', 0);
  if (showMad) ctrlSvg += vLine(median - madMed, '#34d399', '5 3', '−1·MAD', 11) + vLine(median + madMed, '#34d399', '5 3', '+1·MAD', 11) + vLine(median - 2 * madMed, '#34d399', '2 3', '−2·MAD', 11) + vLine(median + 2 * madMed, '#34d399', '2 3', '+2·MAD', 11) + vLine(median - 3 * madMed, '#34d399', '1 3', '−3·MAD', 11) + vLine(median + 3 * madMed, '#34d399', '1 3', '+3·MAD', 11);

  const kdPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(kdeVals[i]).toFixed(1)}`).join(' ');
  const axes = buildAxes(kw, kh, pL, pR, pT, pB, linTicks(kMin, kMax, 6, 1), linTicks(0, maxD, 4, 3), 'Observed Value (x)', 'Density f̂(x)');
  document.getElementById('kdeChart').innerHTML = `<svg viewBox="0 0 ${kw} ${kh}">${axes}${rects}<path d="${kdPath}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>${ctrlSvg}</svg>`;
  document.getElementById('kdeLegend').innerHTML = `<span style="color:#f472b6">Pink: Mean (${mean.toFixed(1)}) · ±3σ = [${(mean - 3 * sd).toFixed(1)}, ${(mean + 3 * sd).toFixed(1)}]</span><span style="color:#34d399">Green: Median (${median.toFixed(1)}) · ±3·MAD = [${(median - 3 * madMed).toFixed(1)}, ${(median + 3 * madMed).toFixed(1)}]</span>`;

  // Box Plot (1.5*IQR Fences)
  const loFence = q1 - 1.5 * iqr, hiFence = q3 + 1.5 * iqr;
  const inliers = sorted.filter((v) => v >= loFence && v <= hiFence);
  const outliers = sorted.filter((v) => v < loFence || v > hiFence);
  const wLo = inliers.length ? inliers[0] : q1, wHi = inliers.length ? inliers[inliers.length - 1] : q3;
  const boxW = 440, boxH = 185, bpL = 48, bpR = 16, bpT = 18, bpB = 38;
  const bsMin = Math.min(sorted[0], loFence) - 3, bsMax = Math.max(sorted[n - 1], hiFence) + 3;
  const bx = (v) => bpL + ((v - bsMin) / (bsMax - bsMin || 1)) * (boxW - bpL - bpR);
  const cy = bpT + (boxH - bpT - bpB) * 0.5;
  const bAxes = buildAxes(boxW, boxH, bpL, bpR, bpT, bpB, linTicks(bsMin, bsMax, 5, 1), [{ frac: 0.5, label: 'Sample' }], 'Value (x)', 'Box');
  const outSvg = outliers.slice(0, 40).map((v) => `<circle cx="${bx(v).toFixed(1)}" cy="${cy.toFixed(1)}" r="3.6" fill="#f472b6"/>`).join('');
  document.getElementById('boxPlotChart').innerHTML = `<svg viewBox="0 0 ${boxW} ${boxH}">${bAxes}<line x1="${bx(wLo)}" y1="${cy}" x2="${bx(q1)}" y2="${cy}" stroke="#94a3b8" stroke-width="2"/><line x1="${bx(q3)}" y1="${cy}" x2="${bx(wHi)}" y2="${cy}" stroke="#94a3b8" stroke-width="2"/><line x1="${bx(wLo)}" y1="${cy - 12}" x2="${bx(wLo)}" y2="${cy + 12}" stroke="#94a3b8" stroke-width="2"/><line x1="${bx(wHi)}" y1="${cy - 12}" x2="${bx(wHi)}" y2="${cy + 12}" stroke="#94a3b8" stroke-width="2"/><rect x="${bx(q1)}" y="${cy - 20}" width="${Math.max(2, bx(q3) - bx(q1))}" height="40" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2"/><line x1="${bx(median)}" y1="${cy - 20}" x2="${bx(median)}" y2="${cy + 20}" stroke="#fbbf24" stroke-width="2.5"/><line x1="${bx(mean)}" y1="${cy - 14}" x2="${bx(mean)}" y2="${cy + 14}" stroke="#f472b6" stroke-dasharray="3 2" stroke-width="1.8"/>${outSvg}</svg>`;
  document.getElementById('boxMeta').innerHTML = `<span><strong>IQR Fences:</strong> [${loFence.toFixed(1)}, ${hiFence.toFixed(1)}]</span><span><strong>Flagged Outliers:</strong> ${outliers.length}/${n}</span>`;

  // Normal Q-Q Plot
  const stepQ = Math.max(1, Math.floor(n / 60));
  const qqPts = [];
  for (let i = 0; i < n; i += stepQ) qqPts.push([normPpf((i + 0.5) / n), sorted[i]]);
  const qxMin = -3.2, qxMax = 3.2, qyMin = Math.min(sorted[0], mean - 3.2 * sd), qyMax = Math.max(sorted[n - 1], mean + 3.2 * sd);
  const qsx = (z) => bpL + ((z - qxMin) / (qxMax - qxMin)) * (boxW - bpL - bpR);
  const qsy = (v) => boxH - bpB - ((v - qyMin) / (qyMax - qyMin || 1)) * (boxH - bpT - bpB);
  const qDots = qqPts.map(([z, v]) => `<circle cx="${qsx(Math.max(qxMin, Math.min(qxMax, z))).toFixed(1)}" cy="${qsy(v).toFixed(1)}" r="2.8" fill="#38bdf8" opacity="0.85"/>`).join('');
  const qAxes = buildAxes(boxW, boxH, bpL, bpR, bpT, bpB, linTicks(qxMin, qxMax, 5, 1), linTicks(qyMin, qyMax, 4, 0), 'Theoretical Normal Quantile (z)', 'Sample');
  document.getElementById('qqPlotChart').innerHTML = `<svg viewBox="0 0 ${boxW} ${boxH}">${qAxes}<line x1="${qsx(qxMin)}" y1="${qsy(mean + qxMin * sd)}" x2="${qsx(qxMax)}" y2="${qsy(mean + qxMax * sd)}" stroke="#34d399" stroke-dasharray="4 3" stroke-width="2"/>${qDots}</svg>`;
  document.getElementById('qqMeta').innerHTML = `<span><strong>Skewness:</strong> ${skew.toFixed(2)}</span><span class="badge ${Math.abs(skew) < 0.5 && outliers.length === 0 ? 'ok' : 'no'}">${Math.abs(skew) < 0.5 && outliers.length === 0 ? 'Close to Normal Diagonal' : 'Curved / Heavy Tail Departure'}</span>`;
}

// --- Chapter III: 18 Distributions + Axes + LLN + Exact Smooth CLT (n up to 10,000) ---
function logGamma(z) {
  const p = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1; let x = p[0]; for (let i = 1; i < 9; i++) x += p[i] / (z + i);
  const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
function fact(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
function comb(n, k) { return k < 0 || k > n ? 0 : Math.exp(logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1)); }

const DIST_CONFIG = {
  bernoulli: { type: 'discrete', desc: 'Single binary trial {0, 1}.', real: 'Modeling whether a single ad gets clicked (1) or ignored (0), or a coin flip.', f: { law: 'P(X=x) = pˣ(1−p)¹⁻ˣ', mean: 'E[X] = p', var: 'Var = p(1−p)', sd: 'SD = √(p(1−p))' }, sliders: [{ id: 'p', lbl: 'p', min: 0.05, max: 0.95, step: 0.05, val: 0.65 }] },
  binomial: { type: 'discrete', desc: 'Count of successes in n independent trials.', real: 'Counting defective chips in a QA batch of 50, email conversions among n site visitors, or survey Yes responses.', f: { law: 'P(X=k) = C(n,k) pᵏ(1−p)ⁿ⁻ᵏ', mean: 'E[X] = np', var: 'Var = np(1−p)', sd: 'SD = √(np(1−p))' }, sliders: [{ id: 'n', lbl: 'n (trials)', min: 4, max: 30, step: 1, val: 14 }, { id: 'p', lbl: 'p', min: 0.05, max: 0.95, step: 0.05, val: 0.4 }] },
  geometric: { type: 'discrete', desc: 'Number of trials until the first success.', real: 'How many sales cold-calls before the first signup, or retries until an API succeeds.', f: { law: 'P(X=k) = (1−p)ᵏ⁻¹ p', mean: 'E[X] = 1/p', var: 'Var = (1−p)/p²', sd: 'SD = √((1−p)/p²)' }, sliders: [{ id: 'p', lbl: 'p', min: 0.1, max: 0.9, step: 0.05, val: 0.35 }] },
  negbinomial: { type: 'discrete', desc: 'Number of failures k before reaching r successes.', real: 'Sales calls needed until closing r=3 deals, or insurance claims before hitting cap r.', f: { law: 'P(X=k) = C(k+r−1, k) pʳ(1−p)ᵏ', mean: 'E[X] = r(1−p)/p', var: 'Var = r(1−p)/p²', sd: 'SD = √Var' }, sliders: [{ id: 'r', lbl: 'r (successes)', min: 2, max: 8, step: 1, val: 3 }, { id: 'p', lbl: 'p', min: 0.2, max: 0.8, step: 0.05, val: 0.45 }] },
  poisson: { type: 'discrete', desc: 'Count of rare events in a fixed time or space window.', real: 'Support tickets arriving per hour, server errors per minute, or potholes per mile of road.', f: { law: 'P(X=k) = e⁻λ λᵏ / k!', mean: 'E[X] = λ', var: 'Var = λ', sd: 'SD = √λ' }, sliders: [{ id: 'lam', lbl: 'λ (rate)', min: 0.5, max: 12, step: 0.5, val: 4.5 }] },
  hypergeometric: { type: 'discrete', desc: 'Successes in N draws WITHOUT replacement from population M=50 with K target items.', real: 'Auditing a batch of invoices without replacement, or poker hand card probabilities.', f: { law: 'P(X=k) = C(K,k)C(M−K,N−k)/C(M,N)', mean: 'E[X] = N(K/M)', var: 'Var = N(K/M)(1−K/M)(M−N)/(M−1)', sd: 'SD = √Var' }, sliders: [{ id: 'K', lbl: 'K (good)', min: 5, max: 40, step: 5, val: 20 }, { id: 'N', lbl: 'N (draws)', min: 5, max: 20, step: 1, val: 10 }] },
  normal: { type: 'continuous', desc: 'Symmetric bell curve.', real: 'Human heights, manufacturing tolerances, measurement noise, and CLT sample means.', f: { law: 'f(x) = (1/(σ√2π)) exp(−(x−μ)²/(2σ²))', mean: 'E[X] = μ', var: 'Var = σ²', sd: 'SD = σ' }, sliders: [{ id: 'mu', lbl: 'μ (mean)', min: -4, max: 4, step: 0.5, val: 0 }, { id: 'sig', lbl: 'σ (std)', min: 0.5, max: 3, step: 0.25, val: 1 }] },
  standard_normal: { type: 'continuous', desc: 'Standard Normal Z ~ N(0, 1).', real: 'Computing standardized z-scores, p-values, and 95% confidence thresholds (z = ±1.96).', f: { law: 'φ(z) = (1/√2π) exp(−z²/2)', mean: 'E[Z] = 0', var: 'Var = 1', sd: 'SD = 1' }, sliders: [] },
  lognormal: { type: 'continuous', desc: 'Variable X whose log(X) is Normal (e^N(μ,σ²)).', real: 'Household incomes, stock prices, city populations, and long-tail API response latencies.', f: { law: 'f(x) = exp(−(ln x−μ)²/(2σ²)) / (xσ√2π)', mean: 'E[X] = exp(μ + σ²/2)', var: 'Var = (e^(σ²)−1)e^(2μ+σ²)', sd: 'SD = √Var' }, sliders: [{ id: 'mu', lbl: 'μ (log)', min: -0.5, max: 1.5, step: 0.25, val: 0.5 }, { id: 'sig', lbl: 'σ (log)', min: 0.2, max: 1.0, step: 0.1, val: 0.5 }] },
  uniform: { type: 'continuous', desc: 'Flat constant probability over [a, b].', real: 'Wait time when a shuttle arrives every 10 minutes, or pseudo-random number generators.', f: { law: 'f(x) = 1 / (b − a)', mean: 'E[X] = (a+b)/2', var: 'Var = (b−a)²/12', sd: 'SD = (b−a)/√12' }, sliders: [{ id: 'a', lbl: 'a (min)', min: 0, max: 4, step: 0.5, val: 2 }, { id: 'b', lbl: 'b (max)', min: 5, max: 10, step: 0.5, val: 8 }] },
  exponential: { type: 'continuous', desc: 'Memoryless continuous time between arrivals.', real: 'Time between customer arrivals at a checkout counter, or component time-to-failure.', f: { law: 'f(x) = λ e⁻λˣ (x >= 0)', mean: 'E[X] = 1/λ', var: 'Var = 1/λ²', sd: 'SD = 1/λ' }, sliders: [{ id: 'lam', lbl: 'λ (rate)', min: 0.2, max: 3, step: 0.2, val: 1.0 }] },
  gamma: { type: 'continuous', desc: 'Wait time for k independent Exponential arrivals (generalizes Exponential & χ²).', real: 'Total time for 3 customers to check out, aggregate insurance claim size, or rainfall modeling.', f: { law: 'f(x) = x^(k−1)e^(−x/θ) / (Γ(k)θ^k)', mean: 'E[X] = kθ', var: 'Var = kθ²', sd: 'SD = θ√k' }, sliders: [{ id: 'k', lbl: 'k (shape)', min: 1, max: 8, step: 0.5, val: 3 }, { id: 'th', lbl: 'θ (scale)', min: 0.5, max: 3, step: 0.25, val: 1.5 }] },
  weibull: { type: 'continuous', desc: 'Time-to-failure with flexible aging/wear-out hazard rate k.', real: 'Reliability engineering: wind speeds, turbine bearing wear-out (k>1) vs infant mortality (k<1).', f: { law: 'f(x) = (k/λ)(x/λ)^(k−1) e^−(x/λ)^k', mean: 'E[X] = λ Γ(1 + 1/k)', var: 'Var = λ²[Γ(1+2/k) − Γ²(1+1/k)]', sd: 'SD = √Var' }, sliders: [{ id: 'k', lbl: 'k (shape)', min: 0.6, max: 4, step: 0.2, val: 2.0 }, { id: 'lam', lbl: 'λ (scale)', min: 1, max: 6, step: 0.5, val: 3.0 }] },
  student_t: { type: 'continuous', desc: 'Heavy-tailed distribution for small samples with unknown σ.', real: 'Comparing A/B experiment means when sample sizes are small (t-tests & confidence intervals).', f: { law: 'f(t) ∝ (1 + t²/ν)⁻⁽ν⁺¹⁾/²', mean: 'E[T] = 0 (ν>1)', var: 'Var = ν/(ν−2) (ν>2)', sd: 'SD = √Var' }, sliders: [{ id: 'df', lbl: 'ν (df)', min: 1, max: 30, step: 1, val: 3 }] },
  chi2: { type: 'continuous', desc: 'Sum of k squared standard Normals.', real: 'Testing whether categorical survey counts differ from expected proportions (Chi-Square Goodness-of-Fit & Independence).', f: { law: 'f(x) ∝ x^(k/2−1) e⁻ˣ/²', mean: 'E[X] = k', var: 'Var = 2k', sd: 'SD = √(2k)' }, sliders: [{ id: 'df', lbl: 'k (df)', min: 1, max: 15, step: 1, val: 4 }] },
  f_dist: { type: 'continuous', desc: 'Ratio of two scaled variance estimates.', real: 'One-Way ANOVA F-test comparing variance between 3+ marketing channels vs noise inside channels.', f: { law: 'F = (χ²₁/d₁) / (χ²₂/d₂)', mean: 'E[F] = d₂/(d₂−2) (d₂>2)', var: 'Var = 2d₂²(d₁+d₂−2)/(d₁(d₂−2)²(d₂−4))', sd: 'SD = √Var' }, sliders: [{ id: 'd1', lbl: 'd1', min: 2, max: 20, step: 1, val: 5 }, { id: 'd2', lbl: 'd2', min: 3, max: 30, step: 1, val: 10 }] },
  beta: { type: 'continuous', desc: 'Flexible distribution strictly on [0, 1].', real: 'Bayesian A/B conversion rate priors after observing α successes and β failures.', f: { law: 'f(x) = x^(α−1)(1−x)^(β−1) / B(α,β)', mean: 'E[X] = α/(α+β)', var: 'Var = αβ / ((α+β)²(α+β+1))', sd: 'SD = √Var' }, sliders: [{ id: 'a', lbl: 'α', min: 0.5, max: 8, step: 0.5, val: 2 }, { id: 'b', lbl: 'β', min: 0.5, max: 8, step: 0.5, val: 5 }] },
  cauchy: { type: 'continuous', desc: 'Heavy-tailed CLT exception: infinite variance!', real: 'Physics resonance curves & ratio of two zero-mean Normals—famous counterexample where sample averages never stabilize!', f: { law: 'f(x) = 1 / (πγ[1 + ((x−x₀)/γ)²])', mean: 'E[X] = Undefined!', var: 'Var = ∞ (Undefined!)', sd: 'Median = x₀, IQR = 2γ' }, sliders: [{ id: 'x0', lbl: 'x₀ (loc)', min: -3, max: 3, step: 0.5, val: 0 }, { id: 'gam', lbl: 'γ (scale)', min: 0.5, max: 2.5, step: 0.25, val: 1 }] },
};

function renderDistControls() {
  const key = document.getElementById('distSelect').value, cfg = DIST_CONFIG[key];
  document.getElementById('distDesc').textContent = cfg.desc;
  document.getElementById('distUseCard').innerHTML = `<strong>When Used in Real Life:</strong> ${cfg.real}`;
  document.getElementById('distFormulaBar').innerHTML = `<span>Formula: <code>${cfg.f.law}</code></span><span>Mean: <code>${cfg.f.mean}</code></span><span>Variance: <code>${cfg.f.var}</code></span><span>SD: <code>${cfg.f.sd}</code></span>`;
  document.getElementById('distControls').innerHTML = cfg.sliders
    .map((s) => `<label class="ctrl-box"><span class="ctrl-top"><span>${s.lbl}</span><strong id="d_${s.id}_val">${s.val}</strong></span><input id="d_${s.id}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.val}"></label>`).join('');
  cfg.sliders.forEach((s) => document.getElementById(`d_${s.id}`).addEventListener('input', drawDistribution));
  drawDistribution();
}

function drawDistribution() {
  const key = document.getElementById('distSelect').value, cfg = DIST_CONFIG[key];
  const pVal = (id) => { const v = Number(document.getElementById(`d_${id}`).value); document.getElementById(`d_${id}_val`).textContent = String(v); return v; };
  const w = 960, h = 230, pL = 56, pR = 22, pT = 20, pB = 38;
  let meanTxt = '', varTxt = '', sdTxt = '';
  if (cfg.type === 'discrete') {
    let xs = [], ys = [];
    if (key === 'bernoulli') { const p = pVal('p'); xs = [0, 1]; ys = [1 - p, p]; meanTxt = p.toFixed(2); varTxt = (p * (1 - p)).toFixed(3); }
    else if (key === 'binomial') { const n = pVal('n'), p = pVal('p'); xs = Array.from({ length: n + 1 }, (_, k) => k); ys = xs.map((k) => comb(n, k) * p ** k * (1 - p) ** (n - k)); meanTxt = (n * p).toFixed(2); varTxt = (n * p * (1 - p)).toFixed(3); }
    else if (key === 'geometric') { const p = pVal('p'); xs = Array.from({ length: 15 }, (_, i) => i + 1); ys = xs.map((k) => (1 - p) ** (k - 1) * p); meanTxt = (1 / p).toFixed(2); varTxt = ((1 - p) / (p * p)).toFixed(3); }
    else if (key === 'negbinomial') { const r = pVal('r'), p = pVal('p'); xs = Array.from({ length: 18 }, (_, k) => k); ys = xs.map((k) => comb(k + r - 1, k) * (p ** r) * ((1 - p) ** k)); meanTxt = ((r * (1 - p)) / p).toFixed(2); varTxt = ((r * (1 - p)) / (p * p)).toFixed(3); }
    else if (key === 'hypergeometric') { const M = 50, K = pVal('K'), N = pVal('N'), tot = comb(M, N); xs = Array.from({ length: N + 1 }, (_, k) => k); ys = xs.map((k) => (comb(K, k) * comb(M - K, N - k)) / tot); meanTxt = ((N * K) / M).toFixed(2); varTxt = ((N * K * (M - K) * (M - N)) / (M * M * (M - 1))).toFixed(3); }
    else { const lam = pVal('lam'), maxK = Math.max(15, Math.ceil(lam * 2.6)); xs = Array.from({ length: maxK + 1 }, (_, k) => k); ys = xs.map((k) => (Math.exp(-lam) * lam ** k) / fact(k)); meanTxt = lam.toFixed(2); varTxt = lam.toFixed(2); }
    sdTxt = Math.sqrt(Number(varTxt)).toFixed(3);
    const maxY = Math.max(...ys, 0.05), bw = (w - pL - pR) / xs.length;
    const bars = xs.map((xv, i) => {
      const bh = (ys[i] / maxY) * (h - pT - pB), bx = pL + i * bw + 3, by = h - pB - bh;
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(4, bw - 6).toFixed(1)}" height="${bh.toFixed(1)}" fill="#38bdf8" rx="3" />`;
    }).join('');
    const xTicks = xs.filter((_, i) => xs.length <= 16 || i % 2 === 0).map((xv) => ({ frac: (xs.indexOf(xv) + 0.5) / xs.length, label: String(xv) }));
    const axes = buildAxes(w, h, pL, pR, pT, pB, xTicks, linTicks(0, maxY, 4, 2), 'Outcome Value (k)', 'Probability P(X=k)');
    document.getElementById('distChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${bars}</svg>`;
  } else {
    let xMin = -5, xMax = 5, fn = (x) => x;
    if (key === 'normal' || key === 'standard_normal') { const mu = key === 'standard_normal' ? 0 : pVal('mu'), sig = key === 'standard_normal' ? 1 : pVal('sig'); xMin = -10; xMax = 10; fn = (x) => Math.exp(-0.5 * ((x - mu) / sig) ** 2) / (sig * 2.506628); meanTxt = mu.toFixed(2); varTxt = (sig * sig).toFixed(2); sdTxt = sig.toFixed(2); }
    else if (key === 'lognormal') { const mu = pVal('mu'), sig = pVal('sig'); xMin = 0.05; xMax = 12; fn = (x) => Math.exp(-0.5 * ((Math.log(x) - mu) / sig) ** 2) / (x * sig * 2.506628); const mN = Math.exp(mu + 0.5 * sig * sig), vN = (Math.exp(sig * sig) - 1) * Math.exp(2 * mu + sig * sig); meanTxt = mN.toFixed(2); varTxt = vN.toFixed(2); sdTxt = Math.sqrt(vN).toFixed(2); }
    else if (key === 'uniform') { const a = pVal('a'), b = pVal('b'); xMin = -1; xMax = 11; fn = (x) => (x >= a && x <= b ? 1 / (b - a) : 0); meanTxt = ((a + b) / 2).toFixed(2); varTxt = (((b - a) ** 2) / 12).toFixed(2); sdTxt = Math.sqrt(Number(varTxt)).toFixed(2); }
    else if (key === 'exponential') { const lam = pVal('lam'); xMin = 0; xMax = 10; fn = (x) => lam * Math.exp(-lam * x); meanTxt = (1 / lam).toFixed(2); varTxt = (1 / (lam * lam)).toFixed(2); sdTxt = (1 / lam).toFixed(2); }
    else if (key === 'gamma') { const k = pVal('k'), th = pVal('th'), gDen = Math.exp(logGamma(k)) * (th ** k); xMin = 0.05; xMax = 18; fn = (x) => ((x ** (k - 1)) * Math.exp(-x / th)) / gDen; meanTxt = (k * th).toFixed(2); varTxt = (k * th * th).toFixed(2); sdTxt = (th * Math.sqrt(k)).toFixed(2); }
    else if (key === 'weibull') { const k = pVal('k'), lam = pVal('lam'); xMin = 0.05; xMax = 10; fn = (x) => (k / lam) * ((x / lam) ** (k - 1)) * Math.exp(-((x / lam) ** k)); const g1 = Math.exp(logGamma(1 + 1 / k)), g2 = Math.exp(logGamma(1 + 2 / k)), mW = lam * g1, vW = lam * lam * (g2 - g1 * g1); meanTxt = mW.toFixed(2); varTxt = vW.toFixed(2); sdTxt = Math.sqrt(vW).toFixed(2); }
    else if (key === 'student_t') { const df = pVal('df'), c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI); xMin = -5; xMax = 5; fn = (x) => c * (1 + (x * x) / df) ** (-(df + 1) / 2); meanTxt = df > 1 ? '0.00' : 'undef'; varTxt = df > 2 ? (df / (df - 2)).toFixed(2) : '∞'; sdTxt = df > 2 ? Math.sqrt(df / (df - 2)).toFixed(2) : '∞'; }
    else if (key === 'chi2') { const df = pVal('df'), denom = 2 ** (df / 2) * Math.exp(logGamma(df / 2)); xMin = 0.05; xMax = 25; fn = (x) => (x ** (df / 2 - 1) * Math.exp(-x / 2)) / denom; meanTxt = df.toFixed(1); varTxt = (2 * df).toFixed(1); sdTxt = Math.sqrt(2 * df).toFixed(2); }
    else if (key === 'f_dist') { const d1 = pVal('d1'), d2 = pVal('d2'), B = Math.exp(logGamma(d1 / 2) + logGamma(d2 / 2) - logGamma((d1 + d2) / 2)); xMin = 0.05; xMax = 5; fn = (x) => Math.sqrt(((d1 * x) ** d1 * d2 ** d2) / ((d1 * x + d2) ** (d1 + d2))) / (x * B); meanTxt = d2 > 2 ? (d2 / (d2 - 2)).toFixed(2) : '∞'; const vn = d2 > 4 ? ((2 * d2 * d2 * (d1 + d2 - 2)) / (d1 * (d2 - 2) ** 2 * (d2 - 4))) : null; varTxt = vn !== null ? vn.toFixed(2) : '∞'; sdTxt = vn !== null ? Math.sqrt(vn).toFixed(2) : '∞'; }
    else if (key === 'beta') { const a = pVal('a'), b = pVal('b'), B = Math.exp(logGamma(a) + logGamma(b) - logGamma(a + b)); xMin = 0.01; xMax = 0.99; fn = (x) => (x ** (a - 1) * (1 - x) ** (b - 1)) / B; meanTxt = (a / (a + b)).toFixed(3); const vn = (a * b) / (((a + b) ** 2) * (a + b + 1)); varTxt = vn.toFixed(4); sdTxt = Math.sqrt(vn).toFixed(3); }
    else { const x0 = pVal('x0'), gam = pVal('gam'); xMin = -10; xMax = 10; fn = (x) => 1 / (Math.PI * gam * (1 + ((x - x0) / gam) ** 2)); meanTxt = 'Undefined'; varTxt = '∞ (Undefined)'; sdTxt = `Undefined (Median=${x0.toFixed(1)})`; }
    const pts = 120, xs = Array.from({ length: pts }, (_, i) => xMin + (i / (pts - 1)) * (xMax - xMin)), ys = xs.map(fn);
    const maxY = Math.max(...ys, 0.1), sx = (i) => pL + (i / (pts - 1)) * (w - pL - pR), sy = (v) => h - pB - (v / maxY) * (h - pT - pB);
    const d = ys.map((v, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
    const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(xMin, xMax, 6, 1), linTicks(0, maxY, 4, 2), 'Random Variable (x)', 'Density f(x)');
    document.getElementById('distChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<path d="${d} L${sx(pts - 1).toFixed(1)},${h - pB} L${sx(0).toFixed(1)},${h - pB} Z" fill="rgba(56,189,248,0.2)"/><path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.6"/></svg>`;
  }
  document.getElementById('distMeta').innerHTML = `<span><strong>Mean:</strong> ${meanTxt}</span><span><strong>Variance:</strong> ${varTxt}</span><span><strong>SD:</strong> ${sdTxt}</span>`;
}

let llnSeed = 17;
function updateLln() {
  const p = Number(document.getElementById('llnPInput').value), N = Number(document.getElementById('llnNInput').value);
  document.getElementById('llnPVal').textContent = p.toFixed(2); document.getElementById('llnNVal').textContent = String(N);
  const rng = mulberry32(llnSeed), running = []; let hits = 0;
  for (let i = 1; i <= N; i++) { if (rng() < p) hits++; running.push(hits / i); }
  const w = 440, h = 215, pL = 48, pR = 16, pT = 16, pB = 36;
  const path = running.map((v, i) => `${i === 0 ? 'M' : 'L'}${(pL + (i / (N - 1)) * (w - pL - pR)).toFixed(1)},${(h - pB - v * (h - pT - pB)).toFixed(1)}`).join(' ');
  const py = h - pB - p * (h - pT - pB);
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(1, N, 5, 0), linTicks(0, 1, 5, 2), `Trials (1 to ${N})`, 'Running Prop p̂');
  document.getElementById('llnChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<line x1="${pL}" y1="${py.toFixed(1)}" x2="${w - pR}" y2="${py.toFixed(1)}" stroke="#f472b6" stroke-dasharray="4 3"/><path d="${path}" fill="none" stroke="#38bdf8" stroke-width="2.2"/><text x="${w - pR - 4}" y="${py - 5}" text-anchor="end" fill="#f472b6" font-size="10" font-weight="700">True p = ${p.toFixed(2)} (p̂=${running[N - 1].toFixed(3)})</text></svg>`;
}

const CLT_PRESETS = [1, 5, 30, 100, 1000, 5000, 10000];
document.getElementById('cltPresets').innerHTML = CLT_PRESETS.map((v) => `<button type="button" class="seg-btn" data-n="${v}">n=${v.toLocaleString()}</button>`).join('');
document.getElementById('cltPresets').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => {
  document.getElementById('cltNInput').value = b.dataset.n;
  updateClt();
}));

function updateClt() {
  const src = document.getElementById('cltSource').value;
  const n = Math.max(1, Math.min(10000, Number(document.getElementById('cltNInput').value) || 100));
  const lockAxis = document.getElementById('cltLockAxis').checked;
  document.getElementById('cltNVal').textContent = n.toLocaleString();
  const rng = mulberry32(101);
  // Use 3000 simulated sample means so every histogram (even at n=5000 or n=10000) is smooth!
  const reps = 3000;
  const means = [];
  const POP_CFG = {
    exponential: { mu: 1, sd: 1, min: 0, max: 5 },
    uniform: { mu: 5, sd: 10 / Math.sqrt(12), min: 0, max: 10 },
    binomial: { mu: 2, sd: Math.sqrt(1.6), min: 0, max: 7 },
    poisson: { mu: 2, sd: Math.sqrt(2), min: 0, max: 7 },
    chi2: { mu: 2, sd: 2, min: 0, max: 8 },
    bimodal: { mu: 0, sd: Math.sqrt(4.36), min: -4.5, max: 4.5 },
    cauchy: { mu: 0, sd: null, min: -10, max: 10 },
  }[src];

  for (let r = 0; r < reps; r++) {
    if (src === 'cauchy') {
      // Sample mean of n i.i.d. Cauchy(0,1) is ALWAYS identically distributed as Cauchy(0,1)
      means.push(Math.tan(Math.PI * (rng() - 0.5)));
    } else if (n > 150) {
      means.push(POP_CFG.mu + (POP_CFG.sd / Math.sqrt(n)) * randNorm(rng));
    } else {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const u = Math.max(1e-9, rng());
        if (src === 'exponential') sum += -Math.log(u);
        else if (src === 'uniform') sum += u * 10;
        else if (src === 'binomial') { let b = 0; for (let k = 0; k < 10; k++) if (rng() < 0.2) b++; sum += b; }
        else if (src === 'poisson') { const L = Math.exp(-2); let k = 0, p = 1; do { k++; p *= Math.max(1e-9, rng()); } while (p > L); sum += k - 1; }
        else if (src === 'chi2') { const z1 = randNorm(rng), z2 = randNorm(rng); sum += z1 * z1 + z2 * z2; }
        else sum += (rng() < 0.5 ? -2 : 2) + 0.6 * randNorm(rng);
      }
      means.push(sum / n);
    }
  }

  const clipped = src === 'cauchy' ? means.map((m) => Math.max(-10, Math.min(10, m))) : means;
  let minM, maxM;
  if (src === 'cauchy') { minM = -10; maxM = 10; }
  else if (lockAxis || n === 1) { minM = POP_CFG.min; maxM = POP_CFG.max; }
  else {
    const seTheo = POP_CFG.sd / Math.sqrt(n);
    minM = POP_CFG.mu - 3.6 * seTheo;
    maxM = POP_CFG.mu + 3.6 * seTheo;
  }

  const bins = lockAxis && n > 30 ? 50 : 28;
  const binW = (maxM - minM) / bins;
  const counts = Array(bins).fill(0);
  clipped.forEach((m) => {
    const idx = Math.floor((m - minM) / binW);
    if (idx >= 0 && idx < bins) counts[idx]++;
  });
  const empDen = counts.map((c) => c / (reps * binW));

  // Overlay exact Normal N(mu, sd/sqrt(n)) curve for comparison
  const curveXs = Array.from({ length: 100 }, (_, i) => minM + (i / 99) * (maxM - minM));
  let theoDen = [];
  if (src !== 'cauchy') {
    const se = POP_CFG.sd / Math.sqrt(n);
    theoDen = curveXs.map((x) => Math.exp(-0.5 * ((x - POP_CFG.mu) / se) ** 2) / (se * 2.506628));
  }

  const maxY = Math.max(...empDen, ...(theoDen.length ? theoDen : [0]), 0.05);
  const w = 440, h = 215, pL = 52, pR = 16, pT = 16, pB = 38;
  const bw = (w - pL - pR) / bins;
  const sx = (v) => pL + ((v - minM) / (maxM - minM)) * (w - pL - pR);
  const sy = (d) => h - pB - (d / maxY) * (h - pT - pB);

  const barCol = src === 'cauchy' ? '#f472b6' : '#34d399';
  const bars = empDen.map((d, i) => {
    const ry = sy(d);
    return `<rect x="${(pL + i * bw + 0.8).toFixed(1)}" y="${ry.toFixed(1)}" width="${Math.max(1.8, bw - 1.6).toFixed(1)}" height="${(h - pB - ry).toFixed(1)}" fill="${barCol}" opacity="0.72" rx="1.5"/>`;
  }).join('');

  let curveSvg = '';
  if (theoDen.length && n >= 5) {
    const pathD = curveXs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(theoDen[i]).toFixed(1)}`).join(' ');
    curveSvg = `<path d="${pathD}" fill="none" stroke="#fbbf24" stroke-width="2.2"/>`;
  }

  const dec = (maxM - minM) < 0.5 ? 3 : (maxM - minM) < 3 ? 2 : 1;
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(minM, maxM, 5, dec), linTicks(0, maxY, 4, maxY >= 2 ? 1 : 2), 'Sample Mean (x̄)', 'Density');
  document.getElementById('cltChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${bars}${curveSvg}</svg>`;

  const empMean = means.reduce((a, b) => a + b, 0) / reps;
  const empSe = Math.sqrt(means.reduce((s, v) => s + (v - empMean) ** 2, 0) / (reps - 1));
  document.getElementById('cltMeta').innerHTML = src === 'cauchy'
    ? `<span><strong>Cauchy Exception (n=${n.toLocaleString()}):</strong> Wide heavy tails NEVER shrink into a Normal bell!</span>`
    : `<span><strong>Mean of x̄:</strong> ${empMean.toFixed(3)}</span><span><strong>Empirical SE:</strong> ${empSe.toFixed(4)} (Gold curve = N(μ, σ/√n))</span>`;
}

// --- Chapter IV: Spam Type I/II/Power & A/B ---
function updatePower() {
  const thr = Number(document.getElementById('thrInput').value), d = Number(document.getElementById('effInput').value), n = Number(document.getElementById('pwrNInput').value);
  document.getElementById('thrVal').textContent = thr.toFixed(2); document.getElementById('effVal').textContent = d.toFixed(2); document.getElementById('pwrNVal').textContent = String(n);
  const ncp = d * Math.sqrt(n / 2), alpha = 1 - normCdf(thr), beta = normCdf(thr - ncp), power = 1 - beta;
  const w = 440, h = 215, pL = 50, pR = 16, pT = 20, pB = 38, xMin = -3.5, xMax = Math.max(4.5, ncp + 3.5);
  const sx = (v) => pL + ((v - xMin) / (xMax - xMin)) * (w - pL - pR), sy = (v) => h - pB - (v / 0.42) * (h - pT - pB);
  const pdf = (x, mu) => Math.exp(-0.5 * (x - mu) ** 2) / 2.506628;
  const xs = Array.from({ length: 120 }, (_, i) => xMin + (i / 119) * (xMax - xMin));
  const p0 = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(pdf(x, 0)).toFixed(1)}`).join(' ');
  const p1 = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(pdf(x, ncp)).toFixed(1)}`).join(' ');
  const aPts = xs.filter((x) => x >= thr), bPts = xs.filter((x) => x <= thr);
  const aArea = aPts.length ? `M${sx(aPts[0]).toFixed(1)},${h - pB} ` + aPts.map((x) => `L${sx(x).toFixed(1)},${sy(pdf(x, 0)).toFixed(1)}`).join(' ') + ` L${sx(aPts[aPts.length - 1]).toFixed(1)},${h - pB} Z` : '';
  const bArea = bPts.length ? `M${sx(bPts[0]).toFixed(1)},${h - pB} ` + bPts.map((x) => `L${sx(x).toFixed(1)},${sy(pdf(x, ncp)).toFixed(1)}`).join(' ') + ` L${sx(bPts[bPts.length - 1]).toFixed(1)},${h - pB} Z` : '';
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(xMin, xMax, 5, 1), linTicks(0, 0.42, 4, 2), 'Spam Score Statistic (z)', 'Density');
  document.getElementById('powerChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${aArea ? `<path d="${aArea}" fill="rgba(244,114,182,0.45)"/>` : ''}${bArea ? `<path d="${bArea}" fill="rgba(251,191,36,0.35)"/>` : ''}<line x1="${sx(thr).toFixed(1)}" y1="${pT}" x2="${sx(thr).toFixed(1)}" y2="${h - pB}" stroke="#fff" stroke-dasharray="4 3"/><path d="${p0}" fill="none" stroke="#38bdf8" stroke-width="2.4"/><path d="${p1}" fill="none" stroke="#34d399" stroke-width="2.4"/><text x="${sx(0).toFixed(1)}" y="${pT + 12}" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="700">H₀: Real Email</text><text x="${sx(ncp).toFixed(1)}" y="${pT + 12}" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">Hₐ: Spam</text></svg>`;
  document.getElementById('powerMeta').innerHTML = `<span><strong>Type I (α · Real flagged):</strong> ${(alpha * 100).toFixed(1)}%</span><span><strong>Type II (β · Spam missed):</strong> ${(beta * 100).toFixed(1)}%</span><span><strong>Power (1−β):</strong> ${(power * 100).toFixed(1)}%</span>`;
}
function updateAb() {
  const cA = Number(document.getElementById('abAInput').value), cB = Number(document.getElementById('abBInput').value);
  document.getElementById('abAVal').textContent = String(cA); document.getElementById('abBVal').textContent = String(cB);
  const n = 1000, pA = cA / n, pB = cB / n, pooled = (cA + cB) / (2 * n), se = Math.sqrt(pooled * (1 - pooled) * (2 / n));
  const z = se > 0 ? (pB - pA) / se : 0, pVal = 2 * (1 - normCdf(Math.abs(z))), sig = pVal < 0.05;
  document.getElementById('abResult').innerHTML = `
    <div class="res-card"><span>Conversion Lift: ${(pA * 100).toFixed(1)}% → ${(pB * 100).toFixed(1)}%</span><strong>${((pB - pA) * 100).toFixed(1)} pp</strong></div>
    <div class="res-card"><span>Z-Test: z = ${z.toFixed(2)}, p = ${pVal.toFixed(4)}</span><span class="badge ${sig ? 'ok' : 'no'}">${sig ? 'Reject H₀' : 'Fail to Reject'}</span></div>`;
}

// Interactive p-Value vs Alpha Significance Explorer
function invNorm(p) {
  // Bisection on normCdf over [0, 5] for upper tail quantile
  let lo = 0, hi = 5;
  for (let i = 0; i < 30; i++) { const m = 0.5 * (lo + hi); if (normCdf(m) < 1 - p) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}
function updatePval() {
  const zObs = Number(document.getElementById('pvalZ').value);
  const alpha = Number(document.getElementById('pvalAlpha').value);
  const tail = document.getElementById('pvalTail').value;
  document.getElementById('pvalZVal').textContent = (zObs >= 0 ? '+' : '') + zObs.toFixed(2);
  document.getElementById('pvalAlphaVal').textContent = alpha.toFixed(3);

  const zCrit = invNorm(tail === 'two' ? alpha / 2 : alpha);
  const pVal = tail === 'two' ? 2 * (1 - normCdf(Math.abs(zObs))) : (1 - normCdf(zObs));
  const sig = pVal < alpha;

  const w = 960, h = 215, pL = 54, pR = 20, pT = 20, pB = 38, xMin = -4.2, xMax = 4.2;
  const sx = (v) => pL + ((v - xMin) / (xMax - xMin)) * (w - pL - pR), sy = (d) => h - pB - (d / 0.42) * (h - pT - pB);
  const pdf = (x) => Math.exp(-0.5 * x * x) / 2.506628;
  const xs = Array.from({ length: 160 }, (_, i) => xMin + (i / 159) * (xMax - xMin));
  const shade = (pts, col) => pts.length < 2 ? '' : `<path d="M${sx(pts[0]).toFixed(1)},${h - pB} ${pts.map((x) => `L${sx(x).toFixed(1)},${sy(pdf(x)).toFixed(1)}`).join(' ')} L${sx(pts[pts.length - 1]).toFixed(1)},${h - pB} Z" fill="${col}"/>`;

  const alphaRight = shade(xs.filter((x) => x >= zCrit), 'rgba(251,191,36,0.32)');
  const alphaLeft = tail === 'two' ? shade(xs.filter((x) => x <= -zCrit), 'rgba(251,191,36,0.32)') : '';
  const absZ = Math.abs(zObs);
  const pRight = shade(xs.filter((x) => x >= (tail === 'two' ? absZ : zObs)), 'rgba(244,114,182,0.52)');
  const pLeft = tail === 'two' ? shade(xs.filter((x) => x <= -absZ), 'rgba(244,114,182,0.52)') : '';
  const curve = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(pdf(x)).toFixed(1)}`).join(' ');
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(xMin, xMax, 9, 1), linTicks(0, 0.42, 4, 2), 'Null Distribution Z ~ N(0, 1)', 'Density');

  document.getElementById('pvalChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${alphaRight}${alphaLeft}${pRight}${pLeft}<path d="${curve}" fill="none" stroke="#38bdf8" stroke-width="2.5"/><line x1="${sx(zCrit)}" y1="${pT}" x2="${sx(zCrit)}" y2="${h - pB}" stroke="#fbbf24" stroke-dasharray="4 3" stroke-width="1.8"/>${tail === 'two' ? `<line x1="${sx(-zCrit)}" y1="${pT}" x2="${sx(-zCrit)}" y2="${h - pB}" stroke="#fbbf24" stroke-dasharray="4 3" stroke-width="1.8"/>` : ''}<line x1="${sx(zObs)}" y1="${pT}" x2="${sx(zObs)}" y2="${h - pB}" stroke="#f472b6" stroke-width="2.6"/><text x="${sx(zObs)}" y="${pT + 12}" text-anchor="middle" fill="#f472b6" font-size="11" font-weight="800">z_obs = ${zObs.toFixed(2)}</text></svg>`;
  document.getElementById('pvalMeta').innerHTML = `<span><strong>Amber Zone (α):</strong> ${alpha.toFixed(3)} (z_crit = ${tail === 'two' ? '±' : ''}${zCrit.toFixed(2)})</span><span><strong>Pink Tail Area (p-value):</strong> ${pVal.toFixed(4)}</span><span class="badge ${sig ? 'ok' : 'no'}">${sig ? `p < α → Reject H₀ (Significant!)` : `p ≥ α → Fail to Reject H₀`}</span>`;
}

// --- Chapter V: CI Capture, ANOVA, Chi-Square & Correlation w/ Full Axes ---
let ciSeed = 51;
function updateCi() {
  const z = Number(document.getElementById('ciConf').value), n = Number(document.getElementById('ciNInput').value);
  document.getElementById('ciNVal').textContent = String(n);
  const rng = mulberry32(ciSeed), trueMu = 50, popSig = 12, moe = z * (popSig / Math.sqrt(n));
  const w = 440, h = 235, pL = 48, pR = 16, pT = 14, pB = 38;
  const xMin = 32, xMax = 68, sx = (v) => pL + ((v - xMin) / (xMax - xMin)) * (w - pL - pR);
  let hits = 0, lines = '';
  for (let i = 0; i < 20; i++) {
    const xb = trueMu + (popSig / Math.sqrt(n)) * randNorm(rng);
    const lo = xb - moe, hi = xb + moe, ok = lo <= trueMu && hi >= trueMu;
    if (ok) hits++;
    const y = pT + 6 + (i / 19) * (h - pT - pB - 12), col = ok ? '#34d399' : '#f472b6';
    lines += `<line x1="${sx(lo).toFixed(1)}" y1="${y.toFixed(1)}" x2="${sx(hi).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="2.8"/><circle cx="${sx(xb).toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#fff"/>`;
  }
  const yTicks = [{ frac: 0, label: '20' }, { frac: 0.5, label: '10' }, { frac: 1, label: '1' }];
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(xMin, xMax, 5, 0), yTicks, 'Estimated Mean Interval (True μ = 50)', 'Sample #');
  document.getElementById('ciChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<line x1="${sx(trueMu)}" y1="${pT}" x2="${sx(trueMu)}" y2="${h - pB}" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>${lines}</svg>`;
  document.getElementById('ciMeta').innerHTML = `<span><strong>Captured True μ:</strong> ${hits}/20 (${((hits / 20) * 100).toFixed(0)}%)</span><span><strong>Half-Width MoE:</strong> ±${moe.toFixed(2)}</span>`;
}

function updateAnova() {
  const mA = Number(document.getElementById('anA').value), mB = Number(document.getElementById('anB').value), mC = Number(document.getElementById('anC').value), s = Number(document.getElementById('anS').value);
  document.getElementById('anAVal').textContent = String(mA); document.getElementById('anBVal').textContent = String(mB); document.getElementById('anCVal').textContent = String(mC); document.getElementById('anSVal').textContent = s.toFixed(1);
  const grand = (mA + mB + mC) / 3, ng = 12, k = 3, N = ng * k;
  const ssb = ng * ((mA - grand) ** 2 + (mB - grand) ** 2 + (mC - grand) ** 2);
  const ssw = (N - k) * s * s;
  const sst = ssb + ssw;
  const msb = ssb / (k - 1), msw = ssw / (N - k);
  const fStat = msb / msw, sig = fStat > 3.29;
  const rng = mulberry32(73), w = 440, h = 195, pL = 52, pR = 16, pT = 14, pB = 38;
  const xMin = 20, xMax = 90, sx = (v) => pL + ((v - xMin) / (xMax - xMin)) * (w - pL - pR);
  const groups = [{ m: mA, col: '#38bdf8', frac: 0.78 }, { m: mB, col: '#34d399', frac: 0.5 }, { m: mC, col: '#fbbf24', frac: 0.22 }];
  const gSvg = groups.map((g) => {
    const yy = h - pB - g.frac * (h - pT - pB);
    let pts = ''; for (let i = 0; i < ng; i++) pts += `<circle cx="${sx(g.m + s * randNorm(rng)).toFixed(1)}" cy="${(yy + (rng() - 0.5) * 12).toFixed(1)}" r="3.4" fill="${g.col}" opacity="0.82"/>`;
    return `<line x1="${sx(g.m)}" y1="${yy - 11}" x2="${sx(g.m)}" y2="${yy + 11}" stroke="#fff" stroke-width="2.4"/>${pts}`;
  }).join('');
  const yTicks = [{ frac: 0.22, label: 'Grp C' }, { frac: 0.5, label: 'Grp B' }, { frac: 0.78, label: 'Grp A' }];
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(xMin, xMax, 5, 0), yTicks, 'Observed Metric Value', 'Group');
  document.getElementById('anovaChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${gSvg}</svg>`;
  document.getElementById('anovaMeta').innerHTML = `<span><strong>SST (${sst.toFixed(0)})</strong> = <strong>SSB Between (${ssb.toFixed(0)})</strong> + <strong>SSW Noise (${ssw.toFixed(0)})</strong></span><span><strong>F = MSB/MSW:</strong> ${fStat.toFixed(2)}</span><span class="badge ${sig ? 'ok' : 'no'}">${sig ? 'Significant Difference (p < 0.05)' : 'Means Indistinguishable from Noise'}</span>`;
}

function updateChi() {
  const tS = Number(document.getElementById('chiT').value), cS = Number(document.getElementById('chiC').value);
  document.getElementById('chiTVal').textContent = String(tS); document.getElementById('chiCVal').textContent = String(cS);
  const tF = 100 - tS, cF = 100 - cS, totS = tS + cS, totF = tF + cF;
  const eTS = totS / 2, eCS = totS / 2, eTF = totF / 2, eCF = totF / 2;
  const chi2 = ((tS - eTS) ** 2) / eTS + ((cS - eCS) ** 2) / eCS + ((tF - eTF) ** 2) / eTF + ((cF - eCF) ** 2) / eCF;
  const sig = chi2 > 3.841;
  const w = 440, h = 185, pL = 48, pR = 16, pT = 16, pB = 38;
  const sy = (v) => h - pB - (v / 100) * (h - pT - pB);
  const bar = (x, val, col) => {
    const ry = sy(val);
    return `<rect x="${x}" y="${ry.toFixed(1)}" width="52" height="${(h - pB - ry).toFixed(1)}" rx="4" fill="${col}"/>`;
  };
  const xTicks = [{ frac: 0.14, label: `Trt (${tS})` }, { frac: 0.34, label: `Exp (${Math.round(eTS)})` }, { frac: 0.64, label: `Ctrl (${cS})` }, { frac: 0.84, label: `Exp (${Math.round(eCS)})` }];
  const axes = buildAxes(w, h, pL, pR, pT, pB, xTicks, linTicks(0, 100, 5, 0), 'Observed vs Expected Groups (n = 100 each)', 'Success Count');
  document.getElementById('chiChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${bar(76, tS, '#34d399')}${bar(150, eTS, 'rgba(148,163,184,0.35)')}${bar(264, cS, '#38bdf8')}${bar(338, eCS, 'rgba(148,163,184,0.35)')}</svg>`;
  document.getElementById('chiMeta').innerHTML = `<span><strong>χ² (df=1):</strong> ${chi2.toFixed(2)} (crit = 3.84)</span><span class="badge ${sig ? 'ok' : 'no'}">${sig ? 'Dependent / Significant (p < 0.05)' : 'Independent (Not Sig)'}</span>`;
}

function updateCorr() {
  const targetR = Number(document.getElementById('corrR').value), addOut = document.getElementById('corrOutChk').checked;
  document.getElementById('corrRVal').textContent = (targetR >= 0 ? '+' : '') + targetR.toFixed(2);
  const rng = mulberry32(21), pts = [];
  for (let i = 0; i < 24; i++) {
    const x = 1.5 + (i / 23) * 6.5, z = randNorm(rng);
    const y = 5 + targetR * ((x - 4.75) / 1.9) * 1.8 + Math.sqrt(Math.max(0.02, 1 - targetR * targetR)) * z * 1.4;
    pts.push([x, Math.max(0.8, Math.min(9.2, y)), false]);
  }
  if (addOut) pts.push([9.5, 1.5, true]);
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  const sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0), syy = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0), sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
  const rObs = sxy / Math.sqrt(sxx * syy || 1), b1 = sxy / (sxx || 1), b0 = my - b1 * mx;

  const w = 440, h = 195, pL = 48, pR = 16, pT = 16, pB = 38;
  const sx = (x) => pL + (x / 10) * (w - pL - pR), sy = (y) => h - pB - (y / 10) * (h - pT - pB);
  const dots = pts.map(([x, y, out]) => `<circle cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="${out ? 6 : 4}" fill="${out ? '#f472b6' : '#38bdf8'}"/>`).join('');
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(0, 10, 5, 1), linTicks(0, 10, 5, 1), 'Predictor Variable (X)', 'Response (Y)');
  document.getElementById('corrChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<line x1="${sx(0.8)}" y1="${sy(b0 + b1 * 0.8)}" x2="${sx(9.6)}" y2="${sy(b0 + b1 * 9.6)}" stroke="#34d399" stroke-width="2.4"/>${dots}</svg>`;
  document.getElementById('corrMeta').innerHTML = `<span><strong>Sample Pearson r:</strong> ${rObs.toFixed(3)}</span><span><strong>R² (Explained Var):</strong> ${(rObs * rObs * 100).toFixed(1)}%</span>`;
}

// --- Continuous Bayesian Beta-Binomial Updating (Ch 0) ---
function updateBayesBeta() {
  const [a0, b0] = document.getElementById('betaPrior').value.split(',').map(Number);
  const n = Number(document.getElementById('betaN').value);
  const kEl = document.getElementById('betaK');
  kEl.max = String(n);
  const k = Math.min(n, Number(kEl.value));
  kEl.value = String(k);
  document.getElementById('betaNVal').textContent = String(n);
  document.getElementById('betaKVal').textContent = String(k);

  const a1 = a0 + k, b1 = b0 + (n - k);
  const betaPdf = (x, a, b) => Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - (logGamma(a) + logGamma(b) - logGamma(a + b)));
  const xs = Array.from({ length: 120 }, (_, i) => 0.006 + (i / 119) * 0.988);
  const priorY = xs.map((x) => betaPdf(x, a0, b0));
  const postY = xs.map((x) => betaPdf(x, a1, b1));
  const maxY = Math.max(...priorY, ...postY, 1.5);

  const w = 960, h = 210, pL = 52, pR = 22, pT = 18, pB = 38;
  const sx = (x) => pL + x * (w - pL - pR), sy = (y) => h - pB - (y / maxY) * (h - pT - pB);
  const priorPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(priorY[i]).toFixed(1)}`).join(' ');
  const postPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(postY[i]).toFixed(1)}`).join(' ');
  const postMean = a1 / (a1 + b1), postSd = Math.sqrt((a1 * b1) / (((a1 + b1) ** 2) * (a1 + b1 + 1))), mle = k / n;
  const ciLo = Math.max(0, postMean - 1.96 * postSd), ciHi = Math.min(1, postMean + 1.96 * postSd);
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(0, 1, 6, 2), linTicks(0, maxY, 4, 1), 'True Success Probability (θ)', 'Belief Density');

  document.getElementById('bayesBetaChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<path d="${priorPath}" fill="none" stroke="#94a3b8" stroke-dasharray="5 4" stroke-width="2"/><path d="${postPath} L${sx(0.994).toFixed(1)},${(h - pB).toFixed(1)} L${sx(0.006).toFixed(1)},${(h - pB).toFixed(1)} Z" fill="rgba(52,211,153,0.18)"/><path d="${postPath}" fill="none" stroke="#34d399" stroke-width="2.6"/><line x1="${sx(mle)}" y1="${pT}" x2="${sx(mle)}" y2="${h - pB}" stroke="#fbbf24" stroke-dasharray="3 3" stroke-width="1.8"/><line x1="${sx(postMean)}" y1="${pT}" x2="${sx(postMean)}" y2="${h - pB}" stroke="#38bdf8" stroke-width="2.2"/></svg>`;
  document.getElementById('bayesBetaMeta').innerHTML = `<span style="color:#94a3b8">Dashed Prior Beta(${a0},${b0}): Mean ${(a0 / (a0 + b0)).toFixed(2)}</span><span style="color:#fbbf24">Yellow MLE (k/n): ${mle.toFixed(3)}</span><span style="color:#34d399">Posterior Beta(${a1},${b1}) Mean: ${postMean.toFixed(3)} · ~95% Credible Int: [${ciLo.toFixed(2)}, ${ciHi.toFixed(2)}]</span>`;
}

// --- Multiple Hypothesis Testing & FDR Simulator (Ch IV) ---
let multiSeed = 107;
function updateMultiTest() {
  const m = Number(document.getElementById('multiM').value);
  const pi0 = Number(document.getElementById('multiPi0').value) / 100;
  const eff = Number(document.getElementById('multiEff').value);
  document.getElementById('multiMVal').textContent = String(m);
  document.getElementById('multiPi0Val').textContent = `${Math.round(pi0 * 100)}%`;
  document.getElementById('multiEffVal').textContent = eff.toFixed(1);

  const rng = mulberry32(multiSeed), nNull = Math.round(m * pi0), alpha = 0.05;
  const tests = [];
  for (let i = 0; i < m; i++) {
    const isNull = i < nNull;
    const z = (isNull ? 0 : eff) + randNorm(rng);
    const p = Math.min(1, Math.max(1e-6, 2 * (1 - normCdf(Math.abs(z)))));
    tests.push({ p, isNull });
  }
  tests.sort((a, b) => a.p - b.p);

  const bonfCut = alpha / m;
  let bhMaxIdx = -1;
  tests.forEach((t, i) => { if (t.p <= ((i + 1) / m) * alpha) bhMaxIdx = i; });
  const uncorrFp = tests.filter((t) => t.p <= alpha && t.isNull).length;
  const uncorrTot = tests.filter((t) => t.p <= alpha).length;
  const bonfTot = tests.filter((t) => t.p <= bonfCut).length;
  const bonfFp = tests.filter((t) => t.p <= bonfCut && t.isNull).length;
  const bhTot = bhMaxIdx + 1;
  const bhFp = bhMaxIdx >= 0 ? tests.slice(0, bhTot).filter((t) => t.isNull).length : 0;

  const w = 960, h = 220, pL = 54, pR = 22, pT = 18, pB = 38;
  const maxP = 0.25, sx = (rank) => pL + ((rank - 0.5) / m) * (w - pL - pR), sy = (p) => h - pB - (Math.min(maxP, p) / maxP) * (h - pT - pB);
  const bhLine = `<line x1="${sx(1).toFixed(1)}" y1="${sy(alpha / m).toFixed(1)}" x2="${sx(m).toFixed(1)}" y2="${sy(alpha).toFixed(1)}" stroke="#38bdf8" stroke-width="2"/>`;
  const dots = tests.map((t, i) => `<circle cx="${sx(i + 1).toFixed(1)}" cy="${sy(t.p).toFixed(1)}" r="4.5" fill="${t.isNull ? '#f472b6' : '#34d399'}" stroke="#0b1020" stroke-width="1"/>`).join('');
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(1, m, Math.min(6, m), 0), linTicks(0, maxP, 5, 2), 'Sorted Hypothesis Rank (i)', 'p-Value (capped 0.25)');
  document.getElementById('multiChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<line x1="${pL}" y1="${sy(alpha)}" x2="${w - pR}" y2="${sy(alpha)}" stroke="#fbbf24" stroke-dasharray="5 3" stroke-width="1.8"/><line x1="${pL}" y1="${sy(bonfCut)}" x2="${w - pR}" y2="${sy(bonfCut)}" stroke="#f472b6" stroke-dasharray="3 3" stroke-width="1.8"/>${bhLine}${dots}</svg>`;
  const fwer = (1 - (1 - alpha) ** nNull) * 100;
  document.getElementById('multiMeta').innerHTML = `<span><strong>Null FWER P(≥1 FP):</strong> ${fwer.toFixed(0)}%</span><span style="color:#fbbf24">Uncorrected (α=0.05): ${uncorrTot} sig (${uncorrFp} FP)</span><span style="color:#f472b6">Bonferroni (α/m=${bonfCut.toFixed(4)}): ${bonfTot} sig (${bonfFp} FP)</span><span style="color:#38bdf8">BH FDR (≤5%): ${bhTot} sig (${bhFp} FP)</span>`;
}

// --- Chapter VI: Markov Chain Equilibrium & Brownian Paths ---
function updateMarkov() {
  const pAb = Number(document.getElementById('mcAb').value), pBa = Number(document.getElementById('mcBa').value);
  const steps = Number(document.getElementById('mcSteps').value);
  document.getElementById('mcAbVal').textContent = pAb.toFixed(2);
  document.getElementById('mcBaVal').textContent = pBa.toFixed(2);
  document.getElementById('mcStepsVal').textContent = String(steps);

  let a = 1.0, b = 0.0;
  const histA = [a], histB = [b];
  for (let t = 1; t <= steps; t++) {
    const na = a * (1 - pAb) + b * pBa, nb = 1 - na;
    a = na; b = nb; histA.push(a); histB.push(b);
  }
  const eqA = pBa / (pAb + pBa), eqB = pAb / (pAb + pBa);
  const w = 440, h = 195, pL = 48, pR = 16, pT = 16, pB = 38;
  const sx = (t) => pL + (t / steps) * (w - pL - pR), sy = (p) => h - pB - p * (h - pT - pB);
  const pathA = histA.map((v, t) => `${t === 0 ? 'M' : 'L'}${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const pathB = histB.map((v, t) => `${t === 0 ? 'M' : 'L'}${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(0, steps, 5, 0), linTicks(0, 1, 5, 2), 'Time Step (t)', 'State Share');
  document.getElementById('mcChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}<line x1="${pL}" y1="${sy(eqA)}" x2="${w - pR}" y2="${sy(eqA)}" stroke="#34d399" stroke-dasharray="4 3" stroke-width="1.3"/><line x1="${pL}" y1="${sy(eqB)}" x2="${w - pR}" y2="${sy(eqB)}" stroke="#f472b6" stroke-dasharray="4 3" stroke-width="1.3"/><path d="${pathA}" fill="none" stroke="#34d399" stroke-width="2.4"/><path d="${pathB}" fill="none" stroke="#f472b6" stroke-width="2.4"/></svg>`;
  document.getElementById('mcMeta').innerHTML = `<span style="color:#34d399">Steady State π(Active): ${(eqA * 100).toFixed(1)}%</span><span style="color:#f472b6">Steady State π(Churned): ${(eqB * 100).toFixed(1)}%</span>`;
}

let rwSeed = 211;
function updateRandomWalk() {
  const mu = Number(document.getElementById('rwMu').value), sig = Number(document.getElementById('rwSig').value), nP = Number(document.getElementById('rwPaths').value);
  document.getElementById('rwMuVal').textContent = (mu >= 0 ? '+' : '') + mu.toFixed(2);
  document.getElementById('rwSigVal').textContent = sig.toFixed(1);
  document.getElementById('rwPathsVal').textContent = String(nP);

  const T = 36, rng = mulberry32(rwSeed), paths = [];
  let minY = -4, maxY = 4;
  for (let p = 0; p < nP; p++) {
    let y = 0; const arr = [0];
    for (let t = 1; t <= T; t++) { y += mu + sig * randNorm(rng); arr.push(y); if (y < minY) minY = y; if (y > maxY) maxY = y; }
    paths.push(arr);
  }
  minY = Math.min(minY, mu * T - 1.6 * sig * Math.sqrt(T)) - 1;
  maxY = Math.max(maxY, mu * T + 1.6 * sig * Math.sqrt(T)) + 1;
  const w = 440, h = 195, pL = 48, pR = 16, pT = 16, pB = 38;
  const sx = (t) => pL + (t / T) * (w - pL - pR), sy = (y) => h - pB - ((y - minY) / (maxY - minY || 1)) * (h - pT - pB);
  const cols = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#fb7185', '#22d3ee'];
  const pSvg = paths.map((arr, idx) => `<path d="${arr.map((v, t) => `${t === 0 ? 'M' : 'L'}${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${cols[idx % cols.length]}" stroke-width="1.6" opacity="0.82"/>`).join('');
  const upEnv = Array.from({ length: T + 1 }, (_, t) => `${t === 0 ? 'M' : 'L'}${sx(t).toFixed(1)},${sy(mu * t + sig * Math.sqrt(t)).toFixed(1)}`).join(' ');
  const loEnv = Array.from({ length: T + 1 }, (_, t) => `${t === 0 ? 'M' : 'L'}${sx(t).toFixed(1)},${sy(mu * t - sig * Math.sqrt(t)).toFixed(1)}`).join(' ');
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(0, T, 5, 0), linTicks(minY, maxY, 5, 1), 'Time Step (t)', 'Process Value X(t)');
  document.getElementById('rwChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${pSvg}<path d="${upEnv}" fill="none" stroke="#fff" stroke-dasharray="4 3" stroke-width="1.4"/><path d="${loEnv}" fill="none" stroke="#fff" stroke-dasharray="4 3" stroke-width="1.4"/></svg>`;
  document.getElementById('rwMeta').innerHTML = `<span><strong>E[X(T)]:</strong> ${(mu * T).toFixed(1)}</span><span><strong>SD[X(T)] = σ√T:</strong> ±${(sig * Math.sqrt(T)).toFixed(1)}</span>`;
}

// --- OLS 4-Test LINE Diagnostics (Linearity, Independence, Normality, Equal Variance) ---
let lineSeed = 313;
function updateLineDiagnostics() {
  const mode = document.getElementById('lineMode').value;
  const sev = Number(document.getElementById('lineSev').value);
  document.getElementById('lineSevVal').textContent = `${sev.toFixed(1)}×`;

  const n = 56, rng = mulberry32(lineSeed);
  const xs = [], ys = [];
  let prevErr = 0;
  for (let i = 0; i < n; i++) {
    const x = 1 + (i / (n - 1)) * 9;
    const base = 3 + 1.8 * x;
    let y = base;
    if (mode === 'valid') y += 1.4 * randNorm(rng);
    else if (mode === 'nonlin') y += sev * 0.48 * ((x - 5.5) ** 2 - 6.75) + 0.9 * randNorm(rng);
    else if (mode === 'autocorr') { const rho = Math.min(0.92, 0.45 * sev + 0.25); prevErr = rho * prevErr + Math.sqrt(1 - rho * rho) * 1.9 * randNorm(rng); y += prevErr; }
    else if (mode === 'nonnorm') { const eExp = (-Math.log(Math.max(1e-9, rng())) - 1) * (1.8 * sev); y += eExp; }
    else if (mode === 'hetero') y += (0.25 + sev * 0.36 * (x - 1)) * randNorm(rng);
    xs.push(x); ys.push(y);
  }

  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const b1 = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / (sxx || 1), b0 = my - b1 * mx;
  const yhat = xs.map((x) => b0 + b1 * x);
  const res = ys.map((y, i) => y - yhat[i]);
  const sdR = Math.sqrt(res.reduce((s, r) => s + r * r, 0) / (n - 2)) || 1;
  const stdR = res.map((r) => r / sdR);

  // L-test: Quadratic fit R^2 on residuals vs x (rainbow/curvature score)
  const xm = yhat.reduce((a, b) => a + b, 0) / n;
  const xc = yhat.map((v) => v - xm), xc2 = xc.map((v) => v * v);
  const mx2 = xc2.reduce((a, b) => a + b, 0) / n;
  const covQ = xc2.reduce((s, v, i) => s + (v - mx2) * res[i], 0);
  const varX2 = xc2.reduce((s, v) => s + (v - mx2) ** 2, 0) || 1;
  const ssRes = res.reduce((s, r) => s + r * r, 0) || 1;
  const quadR2 = Math.min(0.99, (covQ * covQ) / (varX2 * ssRes));
  const passL = quadR2 < 0.14;

  // I-test: Durbin-Watson DW = sum((e_t - e_{t-1})^2) / sum(e_t^2)
  let diffSq = 0;
  for (let i = 1; i < n; i++) diffSq += (res[i] - res[i - 1]) ** 2;
  const dw = diffSq / ssRes;
  const passI = dw >= 1.45 && dw <= 2.55;

  // N-test: Jarque-Bera statistic on standardized residuals (chi2 df=2 crit=5.99)
  const skewR = stdR.reduce((s, z) => s + z ** 3, 0) / n;
  const kurtR = stdR.reduce((s, z) => s + z ** 4, 0) / n - 3;
  const jb = (n / 6) * (skewR * skewR + 0.25 * kurtR * kurtR);
  const passN = jb < 5.99;

  // E-test: Breusch-Pagan R^2 of e_i^2 regressed on y_hat_i (n*R^2 ~ chi2 df=1, crit 3.84)
  const e2 = res.map((r) => r * r), me2 = e2.reduce((a, b) => a + b, 0) / n;
  const covBp = xc.reduce((s, v, i) => s + v * (e2[i] - me2), 0);
  const varXc = xc.reduce((s, v) => s + v * v, 0) || 1;
  const varE2 = e2.reduce((s, v) => s + (v - me2) ** 2, 0) || 1;
  const bpLm = n * ((covBp * covBp) / (varXc * varE2));
  const passE = bpLm < 3.84;

  const badge = (ok, title, stat, meaning, test) => `<div class="f-card" style="border-left:4px solid ${ok ? '#34d399' : '#f472b6'}"><div class="f-name">${title}</div><div class="f-val" style="color:${ok ? '#34d399' : '#f472b6'}">${ok ? 'PASS ✓' : 'FAIL ✗'} · ${stat}</div><div class="muted" style="font-size:11.5px;margin-bottom:4px;">${meaning}</div><code>${test}</code></div>`;
  document.getElementById('lineVerdicts').innerHTML =
    badge(passL, 'L · Linearity', `Curv R²=${(quadR2 * 100).toFixed(1)}%`, 'Checks if leftover error forms a curve instead of random cloud around 0.', 'RESET / Curvature R² < 14%') +
    badge(passI, 'I · Independence', `DW = ${dw.toFixed(2)}`, 'Checks if consecutive errors echo step-to-step rather than resetting randomly.', 'Durbin–Watson: 1.45 ≤ DW ≤ 2.55') +
    badge(passN, 'N · Normality', `JB = ${jb.toFixed(2)}`, 'Checks if residuals follow a symmetric bell curve (skew & tail thickness).', 'Jarque–Bera JB < 5.99 (p ≥ 0.05)') +
    badge(passE, 'E · Equal Variance', `BP LM = ${bpLm.toFixed(2)}`, 'Checks if error spread stays even across ŷ rather than fanning out.', 'Breusch–Pagan LM < 3.84 (p ≥ 0.05)');

  const w = 440, h = 180, pL = 48, pR = 14, pT = 14, pB = 38;
  const yhMin = Math.min(...yhat) - 0.5, yhMax = Math.max(...yhat) + 0.5;
  const rMaxAbs = Math.max(2.5, ...res.map(Math.abs)) * 1.1;

  // Chart L: Residuals vs Fitted + binned smooth trend
  const lx = (v) => pL + ((v - yhMin) / (yhMax - yhMin || 1)) * (w - pL - pR);
  const ly = (r) => h - pB - ((r + rMaxAbs) / (2 * rMaxAbs)) * (h - pT - pB);
  const lDots = yhat.map((yh, i) => `<circle cx="${lx(yh).toFixed(1)}" cy="${ly(res[i]).toFixed(1)}" r="3.2" fill="${passL ? '#38bdf8' : '#f472b6'}" opacity="0.82"/>`).join('');
  const cQ = covQ / varX2;
  const lCurve = Array.from({ length: 24 }, (_, j) => {
    const yh = yhMin + (j / 23) * (yhMax - yhMin), d = yh - xm;
    return `${j === 0 ? 'M' : 'L'}${lx(yh).toFixed(1)},${ly(cQ * (d * d - mx2)).toFixed(1)}`;
  }).join(' ');
  const lAxes = buildAxes(w, h, pL, pR, pT, pB, linTicks(yhMin, yhMax, 5, 1), linTicks(-rMaxAbs, rMaxAbs, 5, 1), 'Fitted Value (ŷ)', 'Residual (e)');
  document.getElementById('lineChartL').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${lAxes}<line x1="${pL}" y1="${ly(0)}" x2="${w - pR}" y2="${ly(0)}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.4"/><path d="${lCurve}" fill="none" stroke="#fbbf24" stroke-width="2"/>${lDots}</svg>`;

  // Chart I: Residuals vs Order t
  const ix = (i) => pL + (i / (n - 1)) * (w - pL - pR);
  const iPath = res.map((r, i) => `${i === 0 ? 'M' : 'L'}${ix(i).toFixed(1)},${ly(r).toFixed(1)}`).join(' ');
  const iDots = res.map((r, i) => `<circle cx="${ix(i).toFixed(1)}" cy="${ly(r).toFixed(1)}" r="2.7" fill="${passI ? '#34d399' : '#f472b6'}"/>`).join('');
  const iAxes = buildAxes(w, h, pL, pR, pT, pB, linTicks(1, n, 5, 0), linTicks(-rMaxAbs, rMaxAbs, 5, 1), 'Observation Order (t)', 'Residual (e_t)');
  document.getElementById('lineChartI').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${iAxes}<line x1="${pL}" y1="${ly(0)}" x2="${w - pR}" y2="${ly(0)}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.4"/><path d="${iPath}" fill="none" stroke="${passI ? '#34d399' : '#f472b6'}" stroke-width="1.6" opacity="0.75"/>${iDots}</svg>`;

  // Chart N: Normal Q-Q on standardized residuals
  const sortedStd = [...stdR].sort((a, b) => a - b);
  const qMinZ = -2.6, qMaxZ = 2.6, zMin = Math.min(-2.8, sortedStd[0] - 0.3), zMax = Math.max(2.8, sortedStd[n - 1] + 0.3);
  const qx = (z) => pL + ((z - qMinZ) / (qMaxZ - qMinZ)) * (w - pL - pR);
  const qy = (v) => h - pB - ((v - zMin) / (zMax - zMin || 1)) * (h - pT - pB);
  const qqDots = sortedStd.map((v, i) => `<circle cx="${qx(Math.max(qMinZ, Math.min(qMaxZ, normPpf((i + 0.5) / n)))).toFixed(1)}" cy="${qy(v).toFixed(1)}" r="3" fill="${passN ? '#38bdf8' : '#f472b6'}" opacity="0.85"/>`).join('');
  const nAxes = buildAxes(w, h, pL, pR, pT, pB, linTicks(qMinZ, qMaxZ, 5, 1), linTicks(zMin, zMax, 5, 1), 'Theoretical Normal (z)', 'Std Resid');
  document.getElementById('lineChartN').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${nAxes}<line x1="${qx(-2.5)}" y1="${qy(-2.5)}" x2="${qx(2.5)}" y2="${qy(2.5)}" stroke="#34d399" stroke-dasharray="4 3" stroke-width="1.8"/>${qqDots}</svg>`;

  // Chart E: Scale-Location sqrt(|stdR|) vs Fitted yhat
  const sqAbs = stdR.map((z) => Math.sqrt(Math.abs(z)));
  const eMax = Math.max(1.8, ...sqAbs) * 1.1;
  const ey = (v) => h - pB - (v / eMax) * (h - pT - pB);
  const ms = sqAbs.reduce((a, b) => a + b, 0) / n;
  const slSlope = xc.reduce((s, d, i) => s + d * (sqAbs[i] - ms), 0) / varXc;
  const eDots = yhat.map((yh, i) => `<circle cx="${lx(yh).toFixed(1)}" cy="${ey(sqAbs[i]).toFixed(1)}" r="3.2" fill="${passE ? '#38bdf8' : '#f472b6'}" opacity="0.82"/>`).join('');
  const eAxes = buildAxes(w, h, pL, pR, pT, pB, linTicks(yhMin, yhMax, 5, 1), linTicks(0, eMax, 4, 1), 'Fitted Value (ŷ)', '√|Std Resid|');
  document.getElementById('lineChartE').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${eAxes}<line x1="${lx(yhMin)}" y1="${ey(ms + slSlope * (yhMin - xm))}" x2="${lx(yhMax)}" y2="${ey(ms + slSlope * (yhMax - xm))}" stroke="#fbbf24" stroke-width="2"/>${eDots}</svg>`;
}

['pAInput', 'pBInput', 'mutExclChk', 'byPriorInput', 'bySensInput', 'byFprInput', 'cntNInput', 'cntRInput'].forEach((id) => document.getElementById(id).addEventListener('input', updateProbLab));
['betaPrior', 'betaN', 'betaK'].forEach((id) => document.getElementById(id).addEventListener('input', updateBayesBeta));
document.getElementById('trueMeanInput').addEventListener('input', updateSampling);
document.getElementById('sampNInput').addEventListener('input', updateSampling);
document.getElementById('btnResample').addEventListener('click', () => { sampSeed += 7; updateSampling(); });
document.getElementById('simpInput').addEventListener('input', updateSimpson);
['srvPop', 'srvConf', 'srvMoe', 'srvProp'].forEach((id) => document.getElementById(id).addEventListener('input', updateSurveyCalc));
['edaNInput', 'edaShape', 'outlierInput', 'kdeBwInput', 'showSdLimits', 'showMadLimits'].forEach((id) => document.getElementById(id).addEventListener('input', updateChapter2));
document.getElementById('btnEdaRegen').addEventListener('click', () => { edaSeed += 11; updateChapter2(); });
document.getElementById('distSelect').addEventListener('change', renderDistControls);
document.getElementById('llnPInput').addEventListener('input', updateLln);
document.getElementById('llnNInput').addEventListener('input', updateLln);
document.getElementById('btnLlnRerun').addEventListener('click', () => { llnSeed += 13; updateLln(); });
document.getElementById('cltSource').addEventListener('change', updateClt);
document.getElementById('cltNInput').addEventListener('input', updateClt);
document.getElementById('cltLockAxis').addEventListener('change', updateClt);
['thrInput', 'effInput', 'pwrNInput'].forEach((id) => document.getElementById(id).addEventListener('input', updatePower));
['abAInput', 'abBInput'].forEach((id) => document.getElementById(id).addEventListener('input', updateAb));
['pvalZ', 'pvalAlpha', 'pvalTail'].forEach((id) => document.getElementById(id).addEventListener('input', updatePval));
['multiM', 'multiPi0', 'multiEff'].forEach((id) => document.getElementById(id).addEventListener('input', updateMultiTest));
document.getElementById('btnMultiRerun').addEventListener('click', () => { multiSeed += 17; updateMultiTest(); });
document.getElementById('ciConf').addEventListener('change', updateCi);
document.getElementById('ciNInput').addEventListener('input', updateCi);
document.getElementById('btnCiRedraw').addEventListener('click', () => { ciSeed += 19; updateCi(); });
['anA', 'anB', 'anC', 'anS'].forEach((id) => document.getElementById(id).addEventListener('input', updateAnova));
['chiT', 'chiC'].forEach((id) => document.getElementById(id).addEventListener('input', updateChi));
['corrR', 'corrOutChk'].forEach((id) => document.getElementById(id).addEventListener('input', updateCorr));
['lineMode', 'lineSev'].forEach((id) => document.getElementById(id).addEventListener('input', updateLineDiagnostics));
document.getElementById('btnLineRerun').addEventListener('click', () => { lineSeed += 29; updateLineDiagnostics(); });
['mcAb', 'mcBa', 'mcSteps'].forEach((id) => document.getElementById(id).addEventListener('input', updateMarkov));
['rwMu', 'rwSig', 'rwPaths'].forEach((id) => document.getElementById(id).addEventListener('input', updateRandomWalk));
document.getElementById('btnRwRerun').addEventListener('click', () => { rwSeed += 23; updateRandomWalk(); });

// --- Chapter V: Non-Parametric Bootstrap CI & Permutation Test (Isolated PRNGs) ---
let resampSeed = 401;
function updateBootstrap() {
  const statMode = document.getElementById('bootStat').value;
  const distMode = document.getElementById('bootDist').value;
  const B = Number(document.getElementById('bootB').value);
  document.getElementById('bootBVal').textContent = B.toLocaleString();

  const n = 36, rng = mulberry32(resampSeed), sample = [];
  for (let i = 0; i < n; i++) {
    if (distMode === 'skew') sample.push(15 + (-Math.log(Math.max(1e-9, rng()))) * 24);
    else if (distMode === 'outlier') sample.push(i === 0 ? 185 : 35 + 8 * randNorm(rng));
    else sample.push(40 + 10 * randNorm(rng));
  }
  const calcStat = (arr) => {
    if (statMode === 'mean') return arr.reduce((a, b) => a + b, 0) / arr.length;
    const s = [...arr].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
    return s.length % 2 === 1 ? s[m] : 0.5 * (s[m - 1] + s[m]);
  };
  const obsStat = calcStat(sample), sMean = sample.reduce((a, b) => a + b, 0) / n;
  const sSd = Math.sqrt(sample.reduce((s, v) => s + (v - sMean) ** 2, 0) / (n - 1));
  const paramLo = obsStat - 1.96 * (sSd / Math.sqrt(n)), paramHi = obsStat + 1.96 * (sSd / Math.sqrt(n));

  const bootVals = [];
  for (let b = 0; b < B; b++) {
    const resamp = Array.from({ length: n }, () => sample[Math.floor(rng() * n)]);
    bootVals.push(calcStat(resamp));
  }
  bootVals.sort((a, b) => a - b);
  const ciLo = bootVals[Math.floor(0.025 * B)], ciHi = bootVals[Math.min(B - 1, Math.floor(0.975 * B))];

  const w = 440, h = 185, pL = 48, pR = 14, pT = 16, pB = 38;
  const bMin = Math.min(bootVals[0], paramLo) - 1, bMax = Math.max(bootVals[B - 1], paramHi) + 1;
  const bins = 22, binW = (bMax - bMin) / bins || 1, cnts = Array(bins).fill(0);
  bootVals.forEach((v) => cnts[Math.min(bins - 1, Math.max(0, Math.floor((v - bMin) / binW)))]++);
  const maxC = Math.max(...cnts, 1);
  const sx = (v) => pL + ((v - bMin) / (bMax - bMin || 1)) * (w - pL - pR), sy = (c) => h - pB - (c / maxC) * (h - pT - pB);
  const bars = cnts.map((c, i) => {
    const midV = bMin + (i + 0.5) * binW, inCi = midV >= ciLo && midV <= ciHi;
    const rx = sx(bMin + i * binW), rw = Math.max(2, sx(bMin + (i + 1) * binW) - rx - 1), ry = sy(c);
    return `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${(h - pB - ry).toFixed(1)}" fill="${inCi ? 'rgba(52,211,153,0.72)' : 'rgba(148,163,184,0.35)'}" rx="2"/>`;
  }).join('');
  const axes = buildAxes(w, h, pL, pR, pT, pB, linTicks(bMin, bMax, 5, 1), linTicks(0, maxC, 4, 0), `Bootstrap ${statMode === 'mean' ? 'Mean' : 'Median'} (θ*)`, 'Freq');
  const normLines = statMode === 'mean' ? `<line x1="${sx(paramLo)}" y1="${pT}" x2="${sx(paramLo)}" y2="${h - pB}" stroke="#f472b6" stroke-dasharray="3 3" stroke-width="1.6"/><line x1="${sx(paramHi)}" y1="${pT}" x2="${sx(paramHi)}" y2="${h - pB}" stroke="#f472b6" stroke-dasharray="3 3" stroke-width="1.6"/>` : '';
  document.getElementById('bootChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${axes}${bars}${normLines}<line x1="${sx(ciLo)}" y1="${pT}" x2="${sx(ciLo)}" y2="${h - pB}" stroke="#34d399" stroke-width="2"/><line x1="${sx(ciHi)}" y1="${pT}" x2="${sx(ciHi)}" y2="${h - pB}" stroke="#34d399" stroke-width="2"/><line x1="${sx(obsStat)}" y1="${pT}" x2="${sx(obsStat)}" y2="${h - pB}" stroke="#fbbf24" stroke-width="2.2"/></svg>`;
  document.getElementById('bootMeta').innerHTML = `<span><strong>Observed ${statMode}:</strong> ${obsStat.toFixed(2)}</span><span style="color:#34d399">Bootstrap 95% CI: [${ciLo.toFixed(2)}, ${ciHi.toFixed(2)}]</span>${statMode === 'mean' ? `<span style="color:#f472b6">Z-Formula CI: [${paramLo.toFixed(2)}, ${paramHi.toFixed(2)}]</span>` : ''}`;
}

function updatePermutation() {
  const lift = Number(document.getElementById('permLift').value), gSd = Number(document.getElementById('permSd').value), Bp = Number(document.getElementById('permB').value);
  document.getElementById('permLiftVal').textContent = `+${lift.toFixed(1)}`;
  document.getElementById('permSdVal').textContent = gSd.toFixed(1);
  document.getElementById('permBVal').textContent = Bp.toLocaleString();

  const w = 440, h = 185, pL = 48, pR = 14, pT = 16, pB = 38;
  const rng = mulberry32(resampSeed + 997);
  const nA = 20, nB = 20, pooled = [];
  for (let i = 0; i < nA; i++) pooled.push(50 + gSd * randNorm(rng));
  for (let i = 0; i < nB; i++) pooled.push(50 + lift + gSd * randNorm(rng));
  const meanOf = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const obsDiff = meanOf(pooled.slice(nA)) - meanOf(pooled.slice(0, nA));
  const totalSum = pooled.reduce((a, b) => a + b, 0);

  const nullDiffs = [];
  let extCnt = 0;
  for (let b = 0; b < Bp; b++) {
    const arr = [...pooled];
    for (let k = 0; k < nB; k++) { const j = k + Math.floor(rng() * (arr.length - k)); const tmp = arr[k]; arr[k] = arr[j]; arr[j] = tmp; }
    const sumB = arr.slice(0, nB).reduce((s, v) => s + v, 0);
    const d = (sumB / nB) - ((totalSum - sumB) / nA);
    nullDiffs.push(d);
    if (Math.abs(d) >= Math.abs(obsDiff)) extCnt++;
  }
  const pPerm = (extCnt + 1) / (Bp + 1), sig = pPerm < 0.05;
  nullDiffs.sort((a, b) => a - b);
  const pMin = Math.min(nullDiffs[0], -Math.abs(obsDiff) - 0.5), pMax = Math.max(nullDiffs[Bp - 1], Math.abs(obsDiff) + 0.5);
  const pBins = 22, pBinW = (pMax - pMin) / pBins || 1, pCnts = Array(pBins).fill(0);
  nullDiffs.forEach((v) => pCnts[Math.min(pBins - 1, Math.max(0, Math.floor((v - pMin) / pBinW)))]++);
  const pMaxC = Math.max(...pCnts, 1);
  const px = (v) => pL + ((v - pMin) / (pMax - pMin || 1)) * (w - pL - pR), py = (c) => h - pB - (c / pMaxC) * (h - pT - pB);
  const pBars = pCnts.map((c, i) => {
    const midV = pMin + (i + 0.5) * pBinW, extr = Math.abs(midV) >= Math.abs(obsDiff);
    const rx = px(pMin + i * pBinW), rw = Math.max(2, px(pMin + (i + 1) * pBinW) - rx - 1), ry = py(c);
    return `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${(h - pB - ry).toFixed(1)}" fill="${extr ? 'rgba(244,114,182,0.85)' : 'rgba(56,189,248,0.5)'}" rx="2"/>`;
  }).join('');
  const pAxes = buildAxes(w, h, pL, pR, pT, pB, linTicks(pMin, pMax, 5, 1), linTicks(0, pMaxC, 4, 0), 'Null Shuffled Diff (Δ*)', 'Freq');
  document.getElementById('permChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${pAxes}${pBars}<line x1="${px(obsDiff)}" y1="${pT}" x2="${px(obsDiff)}" y2="${h - pB}" stroke="#f472b6" stroke-width="2.4"/><line x1="${px(-obsDiff)}" y1="${pT}" x2="${px(-obsDiff)}" y2="${h - pB}" stroke="#f472b6" stroke-dasharray="3 3" stroke-width="1.4"/></svg>`;
  document.getElementById('permMeta').innerHTML = `<span><strong>Sample Δ_obs:</strong> ${obsDiff >= 0 ? '+' : ''}${obsDiff.toFixed(2)}</span><span><strong>Exact Perm p:</strong> ${pPerm.toFixed(4)}</span><span class="badge ${sig ? 'ok' : 'no'}">${sig ? 'Significant (p < 0.05)' : 'Null Shuffles Match Δ_obs'}</span>`;
}
function updateResampling() { updateBootstrap(); updatePermutation(); }
['bootStat', 'bootDist', 'bootB'].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener('input', updateBootstrap);
  el.addEventListener('change', updateBootstrap);
});
['permLift', 'permSd', 'permB'].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener('input', updatePermutation);
  el.addEventListener('change', updatePermutation);
});
document.getElementById('btnResampRerun').addEventListener('click', () => { resampSeed += 31; updateResampling(); });

updateProbLab();
updateBayesBeta();
updateSampling();
updateSimpson();
updateSurveyCalc();
updateChapter2();
renderDistControls();
updateLln();
updateClt();
updatePower();
updateAb();
updatePval();
updateMultiTest();
updateCi();
updateAnova();
updateChi();
updateCorr();
updateLineDiagnostics();
updateResampling();
updateMarkov();
updateRandomWalk();
