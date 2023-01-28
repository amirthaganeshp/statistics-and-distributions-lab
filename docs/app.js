const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', cur);
    try { localStorage.setItem('theme', cur); } catch (e) {}
  });
}

// 1. Mean, Median, Mode + Outlier Pull
const BASE_VALS = [42, 45, 46, 48, 48, 50, 51, 52, 54];
function updateOutlierDemo() {
  const x10 = Number(document.getElementById('outlierInput').value);
  document.getElementById('outlierVal').textContent = String(x10);
  const arr = [...BASE_VALS, x10].sort((a, b) => a - b);
  const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
  const median = (arr[4] + arr[5]) / 2;
  const mode = 48;
  const sd = Math.sqrt(arr.reduce((s, v) => s + (v - mean) ** 2, 0) / (arr.length - 1));

  document.getElementById('descStats').innerHTML = [
    { val: mean.toFixed(1), lbl: 'Mean (pulled!)' },
    { val: median.toFixed(1), lbl: 'Median (robust)' },
    { val: mode, lbl: 'Mode (most freq)' },
    { val: sd.toFixed(1), lbl: 'Std Dev (s)' },
  ]
    .map((m) => `<div class="kpi-mini"><strong>${m.val}</strong><span>${m.lbl}</span></div>`)
    .join('');

  const w = 960, h = 110, pad = 34;
  const sx = (v) => pad + ((v - 38) / (165 - 38)) * (w - pad * 2);
  const dots = arr
    .map((v, idx) => `<circle cx="${sx(v).toFixed(1)}" cy="${v === x10 && idx === arr.lastIndexOf(x10) ? 44 : 58}" r="${v === x10 ? 7 : 5}" fill="${v === x10 ? '#f472b6' : '#38bdf8'}" opacity="0.88" />`)
    .join('');

  document.getElementById('dotPlot').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}">
      <line x1="${pad}" y1="76" x2="${w - pad}" y2="76" stroke="rgba(148,163,184,0.35)" />
      <line x1="${sx(mean).toFixed(1)}" y1="16" x2="${sx(mean).toFixed(1)}" y2="82" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="4 3" />
      <text x="${sx(mean).toFixed(1)}" y="14" text-anchor="middle" fill="#f472b6" font-size="11" font-weight="700">Mean ${mean.toFixed(1)}</text>
      <line x1="${sx(median).toFixed(1)}" y1="22" x2="${sx(median).toFixed(1)}" y2="82" stroke="#34d399" stroke-width="2.5" />
      <text x="${sx(median).toFixed(1)}" y="98" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Median ${median.toFixed(1)} | Mode 48</text>
      ${dots}
    </svg>
  `;
}

// 2. Probability Distributions Math Helpers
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
function comb(n, k) { return Math.exp(logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1)); }

const DIST_CONFIG = {
  bernoulli: { type: 'discrete', desc: 'Single binary trial {0, 1} with success probability p.', sliders: [{ id: 'p', lbl: 'p', min: 0.05, max: 0.95, step: 0.05, val: 0.65 }] },
  binomial: { type: 'discrete', desc: 'Number of successes in n independent Bernoulli(p) trials.', sliders: [{ id: 'n', lbl: 'n (trials)', min: 4, max: 30, step: 1, val: 14 }, { id: 'p', lbl: 'p', min: 0.05, max: 0.95, step: 0.05, val: 0.4 }] },
  geometric: { type: 'discrete', desc: 'Number of trials k >= 1 until the first success.', sliders: [{ id: 'p', lbl: 'p', min: 0.1, max: 0.9, step: 0.05, val: 0.35 }] },
  poisson: { type: 'discrete', desc: 'Count of rare events per interval given average rate λ.', sliders: [{ id: 'lam', lbl: 'λ (rate)', min: 0.5, max: 12, step: 0.5, val: 4.5 }] },
  normal: { type: 'continuous', desc: 'Symmetric bell curve (68-95-99.7 rule); limit of sample means (CLT).', sliders: [{ id: 'mu', lbl: 'μ (mean)', min: -4, max: 4, step: 0.5, val: 0 }, { id: 'sig', lbl: 'σ (std)', min: 0.5, max: 3, step: 0.25, val: 1 }] },
  uniform: { type: 'continuous', desc: 'Constant density over interval [a, b].', sliders: [{ id: 'a', lbl: 'a (min)', min: 0, max: 4, step: 0.5, val: 2 }, { id: 'b', lbl: 'b (max)', min: 5, max: 10, step: 0.5, val: 8 }] },
  exponential: { type: 'continuous', desc: 'Memoryless waiting time between Poisson events.', sliders: [{ id: 'lam', lbl: 'λ (rate)', min: 0.2, max: 3, step: 0.2, val: 1.0 }] },
  student_t: { type: 'continuous', desc: 'Heavy-tailed curve for small samples; converges to Normal as ν grows.', sliders: [{ id: 'df', lbl: 'ν (df)', min: 1, max: 30, step: 1, val: 3 }] },
  chi2: { type: 'continuous', desc: 'Sum of k squared standard Normals; used in goodness-of-fit tests.', sliders: [{ id: 'df', lbl: 'k (df)', min: 1, max: 15, step: 1, val: 4 }] },
  beta: { type: 'continuous', desc: 'Distribution over [0, 1]; conjugate prior for proportions p.', sliders: [{ id: 'a', lbl: 'α', min: 0.5, max: 8, step: 0.5, val: 2 }, { id: 'b', lbl: 'β', min: 0.5, max: 8, step: 0.5, val: 5 }] },
};

function renderDistControls() {
  const key = document.getElementById('distSelect').value;
  const cfg = DIST_CONFIG[key];
  document.getElementById('distDesc').textContent = cfg.desc;
  document.getElementById('distControls').innerHTML = cfg.sliders
    .map((s) => `
      <label class="ctrl-box">
        <span class="ctrl-top"><span>${s.lbl}</span><strong id="d_${s.id}_val">${s.val}</strong></span>
        <input id="d_${s.id}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.val}">
      </label>
    `)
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

  const w = 960, h = 250, pad = 38;
  let meanTxt = '', varTxt = '';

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
    } else {
      const lam = pVal('lam');
      const maxK = Math.max(15, Math.ceil(lam * 2.6));
      xs = Array.from({ length: maxK + 1 }, (_, k) => k);
      ys = xs.map((k) => (Math.exp(-lam) * lam ** k) / fact(k));
      meanTxt = lam.toFixed(2); varTxt = lam.toFixed(2);
    }
    const maxY = Math.max(...ys, 0.05);
    const bw = (w - pad * 2) / xs.length;
    const bars = xs.map((xVal, i) => {
      const bh = (ys[i] / maxY) * (h - pad * 2);
      const bx = pad + i * bw + 3;
      const by = h - pad - bh;
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(4, bw - 6).toFixed(1)}" height="${bh.toFixed(1)}" fill="#38bdf8" rx="3" />
              <text x="${(bx + Math.max(4, bw - 6) / 2).toFixed(1)}" y="${h - 14}" text-anchor="middle" fill="#94a3b8" font-size="11">${xVal}</text>`;
    }).join('');
    document.getElementById('distChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>${bars}</svg>`;
  } else {
    let xMin = -5, xMax = 5, fn = (x) => x;
    if (key === 'normal') {
      const mu = pVal('mu'), sig = pVal('sig'); xMin = -10; xMax = 10;
      fn = (x) => Math.exp(-0.5 * ((x - mu) / sig) ** 2) / (sig * Math.sqrt(2 * Math.PI));
      meanTxt = mu.toFixed(2); varTxt = (sig * sig).toFixed(2);
    } else if (key === 'uniform') {
      const a = pVal('a'), b = pVal('b'); xMin = -1; xMax = 11;
      fn = (x) => (x >= a && x <= b ? 1 / (b - a) : 0);
      meanTxt = ((a + b) / 2).toFixed(2); varTxt = (((b - a) ** 2) / 12).toFixed(2);
    } else if (key === 'exponential') {
      const lam = pVal('lam'); xMin = 0; xMax = 10;
      fn = (x) => lam * Math.exp(-lam * x);
      meanTxt = (1 / lam).toFixed(2); varTxt = (1 / (lam * lam)).toFixed(2);
    } else if (key === 'student_t') {
      const df = pVal('df'); xMin = -5; xMax = 5;
      const c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
      fn = (x) => c * (1 + (x * x) / df) ** (-(df + 1) / 2);
      meanTxt = df > 1 ? '0.00' : 'undefined'; varTxt = df > 2 ? (df / (df - 2)).toFixed(2) : '∞';
    } else if (key === 'chi2') {
      const df = pVal('df'); xMin = 0.05; xMax = 25;
      const denom = 2 ** (df / 2) * Math.exp(logGamma(df / 2));
      fn = (x) => (x ** (df / 2 - 1) * Math.exp(-x / 2)) / denom;
      meanTxt = df.toFixed(1); varTxt = (2 * df).toFixed(1);
    } else {
      const a = pVal('a'), b = pVal('b'); xMin = 0.01; xMax = 0.99;
      const B = Math.exp(logGamma(a) + logGamma(b) - logGamma(a + b));
      fn = (x) => (x ** (a - 1) * (1 - x) ** (b - 1)) / B;
      meanTxt = (a / (a + b)).toFixed(3); varTxt = ((a * b) / (((a + b) ** 2) * (a + b + 1))).toFixed(4);
    }
    const pts = 120;
    const xs = Array.from({ length: pts }, (_, i) => xMin + (i / (pts - 1)) * (xMax - xMin));
    const ys = xs.map(fn);
    const maxY = Math.max(...ys, 0.1);
    const sx = (i) => pad + (i / (pts - 1)) * (w - pad * 2);
    const sy = (v) => h - pad - (v / maxY) * (h - pad * 2);
    const d = ys.map((v, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
    const area = `${d} L${sx(pts - 1).toFixed(1)},${h - pad} L${sx(0).toFixed(1)},${h - pad} Z`;
    document.getElementById('distChart').innerHTML = `
      <svg viewBox="0 0 ${w} ${h}">
        <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>
        <path d="${area}" fill="rgba(56, 189, 248, 0.2)" />
        <path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.6" />
        <text x="${pad}" y="${h - 12}" fill="#94a3b8" font-size="11">${xMin}</text>
        <text x="${w - pad}" y="${h - 12}" text-anchor="end" fill="#94a3b8" font-size="11">${xMax}</text>
      </svg>
    `;
  }
  document.getElementById('distMeta').innerHTML = `<span><strong>Theoretical Mean:</strong> ${meanTxt}</span><span><strong>Theoretical Variance:</strong> ${varTxt}</span>`;
}

// 3. Central Limit Theorem Simulator
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function updateClt() {
  const src = document.getElementById('cltSource').value;
  const n = Number(document.getElementById('cltNInput').value);
  document.getElementById('cltNVal').textContent = String(n);
  const rng = mulberry32(101);
  const reps = 600;
  const means = [];

  for (let r = 0; r < reps; r++) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const u = Math.max(1e-9, rng());
      if (src === 'exponential') sum += -Math.log(u);
      else if (src === 'uniform') sum += u * 10;
      else {
        const z = Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());
        sum += (rng() < 0.5 ? -2 : 2) + 0.6 * z;
      }
    }
    means.push(sum / n);
  }

  const minM = Math.min(...means), maxM = Math.max(...means);
  const bins = 20;
  const counts = Array(bins).fill(0);
  means.forEach((m) => {
    const idx = Math.min(bins - 1, Math.floor(((m - minM) / (maxM - minM || 1)) * bins));
    counts[idx]++;
  });
  const empMean = means.reduce((a, b) => a + b, 0) / reps;
  const empSe = Math.sqrt(means.reduce((s, v) => s + (v - empMean) ** 2, 0) / (reps - 1));

  const w = 440, h = 210, pad = 28;
  const maxC = Math.max(...counts);
  const bw = (w - pad * 2) / bins;
  const bars = counts.map((c, i) => {
    const bh = (c / (maxC || 1)) * (h - pad * 2);
    return `<rect x="${(pad + i * bw + 1).toFixed(1)}" y="${(h - pad - bh).toFixed(1)}" width="${Math.max(2, bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" fill="#34d399" rx="2" />`;
  }).join('');
  document.getElementById('cltChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="rgba(148,163,184,0.22)"/>${bars}</svg>`;
  document.getElementById('cltMeta').innerHTML = `<span><strong>Sample Mean (x̄):</strong> ${empMean.toFixed(3)}</span><span><strong>Empirical SE:</strong> ${empSe.toFixed(3)} (shrinks as 1/√n)</span>`;
}

// 4. A/B Z-Test & Bayes Update
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

function updateAb() {
  const convA = Number(document.getElementById('abAInput').value);
  const convB = Number(document.getElementById('abBInput').value);
  document.getElementById('abAVal').textContent = String(convA);
  document.getElementById('abBVal').textContent = String(convB);

  const n = 1000;
  const pA = convA / n, pB = convB / n;
  const pooled = (convA + convB) / (2 * n);
  const se = Math.sqrt(pooled * (1 - pooled) * (2 / n));
  const z = se > 0 ? (pB - pA) / se : 0;
  const pVal = 2 * (1 - normCdf(Math.abs(z)));
  const sig = pVal < 0.05;

  const postA = 2 + convB;
  const postB = 8 + (n - convB);
  const postMean = postA / (postA + postB);

  document.getElementById('abResult').innerHTML = `
    <div class="res-card">
      <div><strong>Conversion Lift (B - A)</strong><div style="font-size:12px;color:var(--muted)">${(pA * 100).toFixed(1)}% → ${(pB * 100).toFixed(1)}%</div></div>
      <strong>${((pB - pA) * 100).toFixed(1)} pp</strong>
    </div>
    <div class="res-card">
      <div><strong>Two-Sided Z-Test</strong><div style="font-size:12px;color:var(--muted)">z = ${z.toFixed(2)}, p-value = ${pVal.toFixed(4)}</div></div>
      <span class="badge ${sig ? 'ok' : 'no'}">${sig ? 'Significant (p < 0.05)' : 'Not Significant'}</span>
    </div>
    <div class="res-card">
      <div><strong>Bayesian Posterior Mean (Variant B)</strong><div style="font-size:12px;color:var(--muted)">Beta(2, 8) prior → Beta(${postA}, ${postB})</div></div>
      <strong>${(postMean * 100).toFixed(2)}%</strong>
    </div>
  `;
}

document.getElementById('outlierInput').addEventListener('input', updateOutlierDemo);
document.getElementById('distSelect').addEventListener('change', renderDistControls);
document.getElementById('cltSource').addEventListener('change', updateClt);
document.getElementById('cltNInput').addEventListener('input', updateClt);
document.getElementById('abAInput').addEventListener('input', updateAb);
document.getElementById('abBInput').addEventListener('input', updateAb);

updateOutlierDemo();
renderDistControls();
updateClt();
updateAb();
