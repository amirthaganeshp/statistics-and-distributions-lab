# 01 · Probability Foundations (Model → Data)

Probability starts with a known generative model (`P(E)`) and predicts what sample outcomes we should observe. Together with the Statistical track (`Data → Model`), it meets at the **Bridge** (Law of Large Numbers, Sampling Distributions, and Central Limit Theorem).

---

## 1. Sample Spaces, Events & Basic Probability Rules

- **Sample Space (`Ω`):** Set of all possible elementary outcomes (e.g., rolling a 6-sided die: `{1, 2, 3, 4, 5, 6}`).
- **Event (`A ⊆ Ω`):** Subset of outcomes. `0 ≤ P(A) ≤ 1` and `P(Ω) = 1`.
- **Complement Rule:** `P(Aᶜ) = 1 − P(A)`.
- **Addition Rule (Venn Diagram Inclusion–Exclusion):**
  $$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$
- **Mutually Exclusive (Disjoint) vs Independent Events:**
  - *Mutually Exclusive:* Cannot happen together → `P(A ∩ B) = 0`. Note: if both `P(A) > 0` and `P(B) > 0`, disjoint events are **strongly dependent** (knowing `A` occurred forces `B` to be impossible).
  - *Independent:* Knowing `A` occurred gives zero information about `B` → `P(A | B) = P(A)` and `P(A ∩ B) = P(A) · P(B)`.

```python
# Venn Inclusion-Exclusion & Independence Check in Python
p_a, p_b = 0.40, 0.35

# Case 1: Independent
p_intersection_indep = p_a * p_b
p_union_indep = p_a + p_b - p_intersection_indep

# Case 2: Mutually Exclusive (Disjoint)
p_intersection_disjoint = 0.0
p_union_disjoint = p_a + p_b

print(f"Independent Union: {p_union_indep:.3f} | Disjoint Union: {p_union_disjoint:.3f}")
```

---

## 2. Conditional Probability, Law of Total Probability & Bayes' Theorem

- **Conditional Probability:**
  $$P(A \mid B) = \frac{P(A \cap B)}{P(B)}, \quad P(B) > 0$$
- **Law of Total Probability:** If `{H₁, H₂, ..., Hₖ}` partition `Ω`:
  $$P(E) = \sum_{i=1}^{k} P(E \mid H_i) \, P(H_i)$$
- **Bayes' Theorem:** Updates prior belief `P(H)` into posterior probability `P(H | E)` after observing evidence `E`:
  $$P(H \mid E) = \frac{P(E \mid H) \, P(H)}{P(E)} = \frac{P(E \mid H) \, P(H)}{P(E \mid H)P(H) + P(E \mid \neg H)P(\neg H)}$$

```python
def bayes_posterior(prior: float, sensitivity: float, false_pos_rate: float) -> dict[str, float]:
    """Compute P(Hypothesis | Positive Evidence) via Bayes' Theorem."""
    evidence = sensitivity * prior + false_pos_rate * (1.0 - prior)
    posterior = (sensitivity * prior) / evidence
    return {"prior": prior, "evidence_p": evidence, "posterior": posterior}


# Rare fraud/disease screening: 1% base rate, 95% sensitivity, 5% false positive rate
res = bayes_posterior(prior=0.01, sensitivity=0.95, false_pos_rate=0.05)
print(res)  # Posterior is only ~16.1% because false positives dominate rare priors!
```

---

## 3. Counting: Permutations & Combinations (`scipy.special`)

- **Permutations (`nPr`, order matters):** Selecting and arranging `r` items from `n`:
  $$P(n, r) = \frac{n!}{(n - r)!}$$
- **Combinations (`nCr`, order ignored):** Selecting a subset of size `r` from `n`:
  $$\binom{n}{r} = \frac{n!}{r!(n - r)!}$$

```python
from scipy.special import comb, perm

n, r = 8, 3
n_perm = perm(n, r, exact=True)   # 336 ordered sequences
n_comb = comb(n, r, exact=True)   # 56 unordered subsets
print(f"P({n},{r}) = {n_perm}, C({n},{r}) = {n_comb}")
```

---

## 4. Random Variables, PMF/PDF/CDF & Expectations

- **Discrete Random Variable (`PMF`):** `p(x) = P(X = x)`, with `E[X] = Σ x·p(x)` and `Var(X) = E[X²] − (E[X])²`.
- **Continuous Random Variable (`PDF`):** `P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx`, while point probability `P(X = c) = 0`.
- **Cumulative Distribution Function (`CDF`):** `F(x) = P(X ≤ x)` is always non-decreasing from `0` to `1`.
- **Linearity of Expectation (always holds, even if dependent!):** `E[aX + bY] = aE[X] + bE[Y]`.
- **Variance of Sums:** `Var(aX + bY) = a²Var(X) + b²Var(Y) + 2ab·Cov(X, Y)`.

```python
import numpy as np
from scipy import stats

# Custom discrete random variable (e.g., game payoff X in {0, 5, 20})
xk = np.array([0, 5, 20])
pk = np.array([0.5, 0.35, 0.15])
rv = stats.rv_discrete(name="payoff", values=(xk, pk))

print("Mean E[X]:", rv.mean())     # 4.75
print("Variance:", rv.var())       # 44.6875
print("Std Dev:", rv.std())        # 6.6849
print("CDF P(X <= 5):", rv.cdf(5)) # 0.85
```
