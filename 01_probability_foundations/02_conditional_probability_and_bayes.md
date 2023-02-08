# 01.2 · Conditional Probability, Law of Total Probability & Bayes' Theorem

Conditional probability shrinks the universe (`Ω`) down to the events we already know occurred. Bayes' Theorem reverses that conditioning so we can update prior beliefs with observed evidence.

---

## 1. Conditional Probability & Chain Rule

Given `P(B) > 0`, the probability of `A` **given that `B` has occurred** is:
$$P(A \mid B) = \frac{P(A \cap B)}{P(B)}$$

Rearranging yields the **Multiplication (Chain) Rule**, valid even for dependent events:
$$P(A \cap B) = P(A \mid B) \, P(B) = P(B \mid A) \, P(A)$$

---

## 2. Law of Total Probability

Suppose hypotheses `{H₁, H₂, ..., Hₖ}` partition the entire sample space (mutually exclusive and sum to 1). To find the total probability of an observed outcome `E`, weight `P(E | Hᵢ)` across every branch:
$$P(E) = \sum_{i=1}^{k} P(E \mid H_i)\, P(H_i)$$

**Example (Server Latency Breakdown):**
- 70% of traffic hits Server Pool A (`P(Slow | A) = 0.02`)
- 30% of traffic hits Server Pool B (`P(Slow | B) = 0.12`)
- Overall probability of a slow response: `P(Slow) = 0.70(0.02) + 0.30(0.12) = 0.014 + 0.036 = 0.050 (5.0%)`.

---

## 3. Bayes' Theorem & Base-Rate Neglect

Combining conditional probability with the Law of Total Probability yields **Bayes' Theorem**:
$$P(H \mid E) = \frac{P(E \mid H) \, P(H)}{P(E)} = \frac{P(E \mid H) \, P(H)}{P(E \mid H)P(H) + P(E \mid \neg H)P(\neg H)}$$

- **Prior `P(H)`:** Base rate before seeing new data.
- **Likelihood `P(E | H)`:** How likely the evidence is if `H` is true (Sensitivity / Recall).
- **Evidence `P(E)`:** Normalizing probability of observing `E` across both `H` and `¬H`.
- **Posterior `P(H | E)`:** Updated belief after observing `E`.

```mermaid
flowchart LR
    Prior["Prior Belief P(H)"] --> L["New Evidence Likelihood P(+ | H)"]
    FP["False Alarm Rate P(+ | not H)"] --> Norm["Total Evidence P(+)"]
    Prior --> Norm
    L --> Norm
    Norm --> Post["Posterior Probability P(H | +)"]
```

### Why We Need It & How It Helps (Base-Rate Neglect)
Even with a **99% accurate medical test** (`Sensitivity = 0.99`, `False Positive Rate = 0.01`), if a disease affects only **0.1%** (`1 in 1,000`) of people:
- Out of 1,000 people: `~1` truly sick tests positive; out of `999` healthy, `~10` (`999 × 0.01`) test false-positive!
- Posterior probability given a positive result is only `1 / (1 + 9.99) ≈ 9.1%`!

---

## 4. Python Examples: Medical Diagnosis & Sequential Spam Updating

```python
import numpy as np


def bayes_update(prior: float, likelihood_true: float, likelihood_false: float) -> float:
    """Single Bayesian update returning posterior P(H | Evidence)."""
    marginal = likelihood_true * prior + likelihood_false * (1.0 - prior)
    return (likelihood_true * prior) / marginal


# 1. Rare-event Screening (Base-Rate Paradox)
p_disease_given_pos = bayes_update(prior=0.001, likelihood_true=0.99, likelihood_false=0.01)
print(f"Rare Disease P(Sick | +Test): {p_disease_given_pos:.4f}")  # 0.0902 (~9.0%)

# If the SAME patient takes a second independent test and tests positive again:
p_after_second = bayes_update(prior=p_disease_given_pos, likelihood_true=0.99, likelihood_false=0.01)
print(f"After 2nd Positive Test:       {p_after_second:.4f}")       # 0.9075 (~90.8%)

# 2. Naive Bayes Text / Spam Word Evidence
# Prior P(Spam) = 0.20; word "WINNER" appears in 60% of Spam vs 2% of Ham; "INVOICE" in 5% Spam vs 15% Ham
p_spam = 0.20
p_spam = bayes_update(p_spam, likelihood_true=0.60, likelihood_false=0.02)  # saw "WINNER"
p_spam_2 = bayes_update(p_spam, likelihood_true=0.05, likelihood_false=0.15)  # saw "INVOICE"
print(f"Spam prob after ['WINNER']: {p_spam:.4f} -> after ['WINNER', 'INVOICE']: {p_spam_2:.4f}")
```
