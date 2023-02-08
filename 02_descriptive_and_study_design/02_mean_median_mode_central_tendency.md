# 02.2 · Central Tendency: Arithmetic Mean, Weighted Mean, Median & Mode

Central tendency summarizes the typical location of a dataset. Choosing the wrong summary metric under skewed data or outliers leads directly to misleading dashboards and pricing errors.

---

## 1. Exact Definitions, Why We Need Each & Mathematical Formulas

1. **Arithmetic Mean (`x̄`)** — Balanced center of gravity minimizing squared error $\sum(x_i - c)^2$ (*0% breakdown point*: 1 extreme outlier `∞` pulls `x̄` indefinitely):

$$\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i$$

2. **Weighted Mean (`x̄_w`)** — Required whenever cohorts have unequal sizes (averaging conversion rates across a 100-user test and a 100,000-user campaign prevents *base-rate distortion*):

$$\bar{x}_w = \frac{\sum_{i=1}^n w_i x_i}{\sum_{i=1}^n w_i}$$

3. **Geometric Mean & Harmonic Mean:**
   - **Geometric Mean:** $(\prod x_i)^{1/n}$ — essential for **compounding growth rates** (`+50%` followed by `-50%` loses `25%`, not `0%`!).
   - **Harmonic Mean:** $\frac{n}{\sum (1/x_i)}$ — essential for **rates/ratios** (average speed over equal distances, `F1-score`).
4. **Median (`50th Percentile`):** Minimizes $\sum |x_i - c|$ with a **50% breakdown point** — stays stable on skewed incomes, home prices, and API p50 latency even when top 1% spikes `100×`.
5. **Mode:** Most frequent peak value (`argmax freq(x)`). Only center metric defined for Nominal categories and essential for exposing **bimodal** clusters (`two groups`) that both Mean and Median average into empty space!

```text
Right-Skewed Data (e.g. Salaries / API Latency):
  |   *
  |  * *
  | *   *   Mode < Median < Mean
  |*     * . . . . . . . . . . . (long upper tail pulls Mean right!)
  +------------------------------------->
     Mode  Median       Mean
```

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
