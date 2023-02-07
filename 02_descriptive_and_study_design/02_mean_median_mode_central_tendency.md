# 02.2 · Central Tendency: Arithmetic Mean, Weighted Mean, Median & Mode

Central tendency summarizes the typical location of a dataset. Choosing the wrong summary metric under skewed data or outliers leads directly to misleading dashboards and pricing errors.

---

## 1. Exact Definitions & Mathematical Formulas

1. **Arithmetic Mean (`x̄`):**
   $$\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i$$
   - Minimizes **Sum of Squared Errors** $\sum (x_i - c)^2$.
   - **0% breakdown point:** even **1** extreme outlier (`∞`) pulls `x̄` arbitrarily far.
2. **Weighted Mean (`x̄_w`):**
   $$\bar{x}_w = \frac{\sum_{i=1}^n w_i x_i}{\sum_{i=1}^n w_i}$$
   - Required when observations have unequal sizes (e.g., averaging click-through rates across campaigns of size 100 vs 100,000!).
3. **Geometric Mean & Harmonic Mean:**
   - **Geometric Mean:** $(\prod x_i)^{1/n}$ — correct for compounding returns / growth rates (`+50%` then `-50%` ≠ `0%`!).
   - **Harmonic Mean:** $\frac{n}{\sum (1/x_i)}$ — correct for averaging rates/ratios (`speed`, `F1-score`).
4. **Median (`50th Percentile`):**
   - Minimizes **Sum of Absolute Errors** $\sum |x_i - c|$.
   - **50% breakdown point:** immune to extreme upper/lower outliers as long as fewer than half the data is corrupted.
5. **Mode:**
   - Most frequent value (`argmax freq(x)`). Works on Nominal categories and exposes bimodal clusters (`2` peaks) that both Mean and Median hide!

---

## 2. How Skewness Relates Mean, Median & Mode

- **Symmetric (Zero Skew):** `Mean ≈ Median ≈ Mode`
- **Right-Skewed (Positive Skew, e.g. salaries, latency):** `Mode < Median < Mean` (long right tail pulls Mean upward!)
- **Left-Skewed (Negative Skew, e.g. easy exam scores):** `Mean < Median < Mode` (long left tail pulls Mean downward!)

---

## 3. Python Examples with `numpy` & `scipy.stats`

```python
import numpy as np
from scipy import stats

# Right-skewed salary dataset (in $k) with one executive outlier
salaries = np.array([52, 55, 58, 60, 60, 62, 65, 68, 72, 450], dtype=float)

mean = np.mean(salaries)
median = np.median(salaries)
mode_res = stats.mode(salaries, keepdims=False)
trimmed_10 = stats.trim_mean(salaries, proportiontocut=0.10)  # Drops bottom 10% & top 10%

print(f"Mean (pulled by 450k!): ${mean:.1f}k")
print(f"Median (robust):         ${median:.1f}k")
print(f"Mode (most common):      ${mode_res.mode:.1f}k ({mode_res.count}x)")
print(f"10% Trimmed Mean:        ${trimmed_10:.1f}k")

# Weighted Mean (averaging conversion rates across differently sized cohorts)
rates = np.array([0.10, 0.20])
users = np.array([9_000, 1_000])
print(f"Naive avg={rates.mean():.3f} vs True Weighted avg={np.average(rates, weights=users):.3f}")

# Geometric Mean for multi-year investment growth (+50%, -40%)
multipliers = np.array([1.50, 0.60])
print(f"Geometric avg multiplier={stats.gmean(multipliers):.4f} (annualized {(stats.gmean(multipliers)-1)*100:.2f}%)")
```
