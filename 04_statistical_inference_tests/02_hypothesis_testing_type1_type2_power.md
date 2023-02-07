# 04.2 · Hypothesis Testing: `p`-Values, Type I (`α`), Type II (`β`) & Power (`1−β`)

Hypothesis testing is a formal courtroom framework: we assume the **Null Hypothesis (`H₀`)** ("no effect / business as usual") holds until sample data proves sufficiently surprising to reject it in favor of the **Alternative (`Hₐ`)**.

---

## 1. Real-Life Analogy: Email Spam Filter (`Type I` vs `Type II`)

Let's frame the spam detector test explicitly:
- **$H_0$:** Email is **Legitimate (Ham)**
- **$H_a$:** Email is **Spam**

| True State ↓ / Filter Action → | Keep in Inbox (Fail to Reject `H₀`) | Send to Spam Folder (Reject `H₀`) |
|---|---|---|
| **Actually Real Email (`H₀`)** | Correct Inbox (`1 − α`) | **Type I Error (`α`, False Positive):** Real job offer hidden in Spam! |
| **Actually Spam (`Hₐ`)** | **Type II Error (`β`, False Negative):** Phishing/spam lands in Inbox! | **Power (`1 − β`, True Positive):** Spam caught accurately! |

### Core Tradeoff & Levers
1. **Tightening `α` (e.g., `0.05 → 0.01`):** Fewer legitimate emails get flagged (`α ↓`), *but* threshold shifts right so more spam sneaks through (`β ↑`, `Power ↓`).
2. **Raising Effect Size (`d`):** Stronger separation between spam & ham distributions cuts *both* `α` and `β`.
3. **Raising Sample Size (`n`):** Standard error shrinks ($\propto 1/\sqrt{n}$), dramatically boosting **Power (`1 − β`)** without inflating Type I error!

---

## 2. What a `p`-Value Actually Means (And What It Doesn't!)

- **Definition:** Assuming $H_0$ is true, the `p`-value is the probability of observing a test statistic at least as extreme as your sample.
- **NOT True:** `"p = 0.03"` does **NOT** mean "3% probability $H_0$ is true"! It conditions strictly on $H_0$: $P(\text{Data} \mid H_0)$, not $P(H_0 \mid \text{Data})$.
- **Practical Significance vs Statistical Significance:** With $n = 10{,}000{,}000$, a tiny `0.001%` lift gives `p < 0.001` even though business value is zero — always inspect **Effect Size** & Confidence Intervals!

---

## 3. Python Example: Power Analysis & Sample Sizing (`statsmodels`)

```python
import numpy as np
from scipy import stats
from statsmodels.stats.power import TTestIndPower

# 1. Exact Minimum Sample Size per Group to detect standardized effect d = 0.40 at 80% Power & alpha = 0.05
power_calc = TTestIndPower()
n_per_group = power_calc.solve_power(effect_size=0.40, alpha=0.05, power=0.80, alternative="two-sided")
print(f"Required n per A/B arm (d=0.40, power=80%): {int(np.ceil(n_per_group))}")  # ~99 per group

# 2. Power curve across increasing sample sizes for Spam / Effect separation d = 0.55
for n in (16, 32, 64, 128):
    pwr = power_calc.solve_power(effect_size=0.55, nobs1=n, alpha=0.05, alternative="two-sided")
    print(f"n={n:3d} -> Power (1 - beta) = {pwr:.3f} (Type II beta = {1 - pwr:.3f})")
```
