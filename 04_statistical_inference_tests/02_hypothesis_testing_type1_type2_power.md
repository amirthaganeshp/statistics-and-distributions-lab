# 04.2 · Hypothesis Testing: `p`-Values, Type I ($\alpha$), Type II ($\beta$) & Power ($1-\beta$)

---

## 1. What Hypothesis Testing Means & Why We Need It

Random noise can make two identical groups look slightly different in any finite sample. Hypothesis testing asks: *"If nothing real actually changed ($H_0$ is true), how likely would we be to observe a difference this large purely by luck?"*

```mermaid
flowchart LR
    H0["Null Hypothesis H0 (Status Quo / No Difference)"]
    Data["Observe Sample Metric (z_obs, t_obs)"]
    P["Compute p-value = P(Data >= Observed | H0)"]
    Dec{"p < alpha?"}
    Rej["Reject H0 (Statistically Significant)"]
    Keep["Fail to Reject H0 (Insufficient Evidence)"]
    H0 --> Data --> P --> Dec
    Dec -->|Yes| Rej
    Dec -->|No| Keep
```

---

## 2. Type I ($\alpha$), Type II ($\beta$) & Statistical Power ($1-\beta$) — Spam Filter Example

Consider a real-world **Email Spam Filter** deciding for every incoming message:
- $H_0$: Email is **Legitimate (Ham)**
- $H_a$: Email is **Spam**

| True Email Type ↓ / Filter Decision → | Keep in Inbox (Fail to Reject $H_0$) | Send to Spam Folder (Reject $H_0$) |
|---|---|---|
| **Actually Real Email ($H_0$)** | Correct Delivery ($1 - \alpha$) | **Type I Error ($\alpha$, False Positive):** Important job offer or bank alert lost in Spam! |
| **Actually Spam ($H_a$)** | **Type II Error ($\beta$, False Negative):** Phishing/spam slips into Inbox! | **Statistical Power ($1 - \beta$, True Positive):** Spam caught accurately! |

```text
          H0: Real Email                    Ha: Spam Email
              .-""-.                           .-""-.
            .'      '.                       .'      '.
           /    1-α   \        Cutoff z*    /  Power   \
          /            \    β  |    α      /   1 - β    \
  -------'--------------'------|----------'--------------'-------
                          Missed Spam  Real Flagged!
```

### How It Helps You Make Better Decisions
- **Business Cost Asymmetry Dictates $\alpha$:** If flagging a real email costs more than seeing 1 spam message, choose a smaller $\alpha$ (`0.01`). If missing an error (fraud / safety defect) is catastrophic, accept slightly higher $\alpha$ or **collect more samples ($n$)** so $\beta$ drops without raising $\alpha$.
- **Why Increasing $n$ Solves the Tradeoff:** Larger sample sizes shrink standard error ($\propto 1/\sqrt{n}$), narrowing *both* bell curves so $\alpha$ stays tiny (`0.05`) while **Power rises above `80%–90%`**.

---

## 3. Deep Dive: `z_obs`, `p`-Values, Effect Size & Multiple Testing

- **What `p` Means:** Assuming $H_0$ is true, the `p`-value is the shaded tail probability beyond your observed test statistic $z_{\text{obs}} = (\bar{x} - \mu_0)/\text{SE}$.
- **How Changing $\alpha$ Flips Decisions Without Changing Data:** Suppose an A/B experiment observes $z_{\text{obs}} = 2.10$ (`two-tailed p = 0.0357`).
  - At $\alpha = 0.05$: $0.0357 < 0.05 \implies$ **Reject $H_0$** (significant at 95%).
  - At $\alpha = 0.01$: $0.0357 \ge 0.01 \implies$ **Fail to Reject $H_0$** (stricter bar requires $|z| \ge 2.58$).
- **Statistical vs Practical Significance (Effect Size):** At $n = 5{,}000{,}000$, a pointless `+0.01%` lift gives `p < 0.0001`. Always pair `p`-values with **Cohen's $d = (\bar{x}_1 - \bar{x}_2)/s_{\text{pooled}}$** (`0.2` small, `0.5` medium, `0.8` large) or **Cramér's $V$** plus Confidence Intervals.

### The Multiple Testing Trap (Bonferroni vs Benjamini–Hochberg FDR)
Running $m = 20$ separate metric tests at $\alpha = 0.05$ guarantees a false alarm rate (FWER) of:

$$\text{FWER} = P(\ge 1 \text{ False Positive}) = 1 - (1 - \alpha)^m = 1 - 0.95^{20} \approx 64.2\%$$

- **Bonferroni Correction (Strict):** Reject only if $p_i \le \frac{\alpha}{m}$ (`0.0025` for `m=20`). Protects against *any* false positive, but hurts statistical power.
- **Benjamini–Hochberg (BH FDR, Balanced):** Sort $p_{(1)} \le \dots \le p_{(m)}$ and reject up to the largest $k$ where $p_{(k)} \le \frac{k}{m} q$ (e.g. `q = 0.05`), controlling the *expected share* of false discoveries while keeping high power!

---

## 4. Python Examples (`scipy.stats` & `statsmodels`)

```python
import numpy as np
from scipy import stats
from statsmodels.stats.power import TTestIndPower

# 1. Comparing p-value against multiple significance thresholds (alpha)
z_obs = 2.15
p_two_tailed = 2.0 * stats.norm.sf(abs(z_obs))
for alpha in (0.10, 0.05, 0.01):
    verdict = "Reject H0 (Significant)" if p_two_tailed < alpha else "Fail to Reject H0"
    print(f"z={z_obs:.2f}, p={p_two_tailed:.4f} vs alpha={alpha:.2f} -> {verdict}")

# 2. Sample Size Planning BEFORE running an experiment (Power = 80%, alpha = 0.05)
power_calc = TTestIndPower()
n_needed = power_calc.solve_power(effect_size=0.40, alpha=0.05, power=0.80, alternative="two-sided")
print(f"\nMinimum users per arm for d=0.40, Power=80%: {int(np.ceil(n_needed))}")

# 3. Multiple Testing Corrections: Bonferroni vs Benjamini-Hochberg (FDR) via SciPy
raw_pvals = np.array([0.001, 0.008, 0.025, 0.041, 0.19, 0.44, 0.72, 0.89])
bonf_adj = np.minimum(1.0, raw_pvals * len(raw_pvals))
bh_adj = stats.false_discovery_control(raw_pvals, method="bh")
print("Bonferroni rejected (<0.05):", (bonf_adj < 0.05).tolist())
print("BH-FDR rejected (<0.05):    ", (bh_adj < 0.05).tolist())
```
