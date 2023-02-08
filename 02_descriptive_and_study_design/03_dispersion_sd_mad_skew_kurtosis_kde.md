# 02.3 · Dispersion, Variance, SD, MAD, Skewness, Kurtosis, Control Limits & KDE

Two datasets can share an identical Mean (`50.0`) yet behave completely differently in risk, reliability, and shape.

---

## 1. Dispersion Metrics & Robust Alternatives

- **Range:** $\max(x) - \min(x)$ — fragile; determined by 2 extreme values only.
- **Sample Variance (`s²`) & Std Dev (`s`)** *(uses $n-1$ **Bessel's correction** because sample deviations around $\bar{x}$ slightly underestimate population spread around $\mu$)*:

$$s^2 = \frac{1}{n - 1}\sum_{i=1}^n (x_i - \bar{x})^2, \quad s = \sqrt{s^2}$$
- **MAD (`Mean Absolute Deviation` vs `Median Absolute Deviation`):**
  - Mean MAD: $\frac{1}{n}\sum |x_i - \bar{x}|$
  - Robust Median MAD: $\text{MAD} = \text{median}(|x_i - \text{median}(x)|)$ (50% breakdown point — immune to extreme outliers!).
  - *Note:* In `scipy.stats.median_abs_deviation(x, scale='normal')`, multiplying raw MAD by `1.4826` makes it a consistent estimator of `σ` for Normal data; pass `scale=1.0` for raw unscaled MAD!
- **IQR (`Interquartile Range`):** $Q_3 - Q_1$ (middle 50% width; standard Tukey outlier fence is $[Q_1 - 1.5\cdot\text{IQR}, \; Q_3 + 1.5\cdot\text{IQR}]$).
- **Coefficient of Variation (`CV`):** $(s / |\bar{x}|) \times 100\%$ — compares relative spread across different units (e.g., weight in kg vs height in cm).
- **Z-Score (Standard Score):** $z_i = \frac{x_i - \bar{x}}{s}$ — distances expressed in standard deviations.

---

## 2. Control Limits (`±SD` vs Robust `Median ± MAD`)

- **Classical Shewhart / Sigma Limits (`Mean ± k·σ`):** `[x̄ − 2s, x̄ + 2s]` captures `~95.4%` of Normal data. *Catch:* one corrupted sensor spike inflates both `x̄` and `s`, hiding real anomalies!
- **Robust Anomaly Control Limits (`Median ± k·MAD`):** `[Median − 2·MAD, Median + 2·MAD]` stays anchored cleanly on the true bulk even when `5%–10%` of values are extreme outliers.

---

## 3. Shape: Skewness, Excess Kurtosis & Gaussian KDE

- **Skewness (`γ₁`):** $\frac{1}{n}\sum \left(\frac{x_i - \bar{x}}{s}\right)^3$. Measures tail asymmetry (`0` = symmetric, `> 0` right tail, `< 0` left tail).
- **Excess Kurtosis (`γ₂`):** $\frac{1}{n}\sum \left(\frac{x_i - \bar{x}}{s}\right)^4 - 3$. Measures tail heaviness / extreme outlier propensity vs Normal (`0`).
- **Gaussian Kernel Density Estimate (`KDE`):** Places a smooth Normal curve of bandwidth `h` over every observation and averages them (solving histogram bin-edge artifacts and exposing hidden bimodal peaks):

$$\hat{f}(x) = \frac{1}{n h} \sum_{i=1}^n \frac{1}{\sqrt{2\pi}} \exp\!\left(-\frac{(x - x_i)^2}{2h^2}\right)$$

```text
Control Limits Comparison Under 3% Extreme Sensor Spikes:
  |          .-""-.                       x   x  (3 spikes)
  |   |     /      \     |           |
  +---+----+--------+----+-----------+----------------->
   -2·MAD  Med    +2·MAD           Mean+2σ (SD inflated -> misses real alerts!)
```

---

## 4. Python Examples with `numpy` & `scipy.stats`

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(123)
x = np.append(rng.normal(loc=50, scale=8, size=97), [130.0, 145.0, 160.0])  # 3 outliers

mean = np.mean(x)
median = np.median(x)
sd = np.std(x, ddof=1)
var = np.var(x, ddof=1)
mad_mean = np.mean(np.abs(x - mean))
mad_med_raw = stats.median_abs_deviation(x, scale=1.0)
mad_med_scaled = stats.median_abs_deviation(x, scale="normal")  # ~ sigma estimate for Normal core
q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
z_scores = stats.zscore(x, ddof=1)
skew = stats.skew(x, bias=False)
ex_kurt = stats.kurtosis(x, fisher=True, bias=False)

print(f"Var={var:.2f}, SD={sd:.2f}, CV={sd/mean*100:.1f}%, IQR={iqr:.2f}")
print(f"MAD(mean)={mad_mean:.2f}, MAD(median raw)={mad_med_raw:.2f}, MAD(scaled)={mad_med_scaled:.2f}")
print(f"Skewness={skew:.2f}, Excess Kurtosis={ex_kurt:.2f}")
print(f"SD 2-sigma limits:     [{mean - 2*sd:.1f}, {mean + 2*sd:.1f}]  <-- inflated by outliers!")
print(f"Robust MAD 3x limits:  [{median - 3*mad_med_scaled:.1f}, {median + 3*mad_med_scaled:.1f}]")

# Gaussian KDE evaluation across a grid
kde = stats.gaussian_kde(x, bw_method="scott")
grid = np.linspace(x.min(), x.max(), 50)
densities = kde(grid)
print("Peak KDE density:", round(float(densities.max()), 4))
```
