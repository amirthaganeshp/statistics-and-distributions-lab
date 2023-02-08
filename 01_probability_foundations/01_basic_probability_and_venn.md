# 01.1 · Basic Probability, Axioms, Venn Diagrams & Event Rules

Probability quantifies uncertainty on a scale from `0` (impossible) to `1` (certain). Understanding basic set operations eliminates most probability errors in A/B testing, risk analysis, and machine learning classification.

---

## 1. Sample Spaces, Events & Kolmogorov Axioms

- **Sample Space (`Ω`):** The set of every possible distinct outcome of an experiment.
  - Single die roll: `Ω = {1, 2, 3, 4, 5, 6}`
  - Two coin tosses: `Ω = {HH, HT, TH, TT}`
- **Event (`A`):** Any subset `A ⊆ Ω` (e.g., rolling an even number `A = {2, 4, 6}`).
- **Three Kolmogorov Axioms (What It Means & Why We Need Them):** All probability rules rest on three guarantees so risk scores never go negative or exceed 100%:
  1. **Non-negativity:** $P(A) \ge 0$ for every event $A$.
  2. **Normalization:** $P(\Omega) = 1$.
  3. **Countable Additivity (Disjoint Events):**

$$P(A_1 \cup A_2 \cup \dots) = \sum_{i} P(A_i)$$

```text
Venn Diagram (General Union P(A or B) = P(A) + P(B) - P(A and B)):
   +---------------------------- Sample Space Ω = 1.00 ------+
   |    .-------.     .-------.                                |
   |   /    A    \   /    B    \                               |
   |  |        ( A ∩ B )        |  <-- Overlap counted twice   |
   |   \         /   \         /       if you forget to        |
   |    '-------'     '-------'        subtract P(A ∩ B)!      |
   +-----------------------------------------------------------+
```

---

## 2. Core Probability Rules & Venn Inclusion–Exclusion

### Complement Rule (`NOT A`)
$$P(A^c) = 1 - P(A)$$
Often much faster to compute *"at least one success"* via its complement *"zero successes"*:
$$P(\text{at least one}) = 1 - P(\text{none})$$

### General Addition Rule (`A OR B`, Venn Diagram)
If events overlap, adding `P(A) + P(B)` double-counts the intersection `A ∩ B`, so you must subtract it once:
$$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$

For three events (`A, B, C`):
$$P(A \cup B \cup C) = P(A)+P(B)+P(C) - P(A\cap B) - P(A\cap C) - P(B\cap C) + P(A\cap B\cap C)$$

---

## 3. Mutually Exclusive vs Independent Events (Most Common Confusion!)

| Property | Mutually Exclusive (Disjoint) | Independent |
|---|---|---|
| **Meaning** | Events **cannot** both occur together | Knowing one occurred tells you **nothing** about the other |
| **Mathematical Definition** | $P(A \cap B) = 0$ | $P(A \cap B) = P(A)\cdot P(B)$ (equivalently $P(A\mid B)=P(A)$) |
| **Venn Visual** | Non-overlapping separate circles | Overlapping circles whose overlap fraction equals $P(A)\cdot P(B)$ |
| **Can two events (`P>0`) be BOTH?** | **No!** If $P(A)>0$ and $P(B)>0$, disjoint events are *maximally dependent* ($P(A\mid B)=0 \neq P(A)$). | Wait: only trivial $P=0$ or $P=1$ edge cases |
| **Example** | User converts **and** immediately bounces on landing page (`0` overlap) | Two separate users flipping fair coins or visiting a site independently |

---

## 4. Python & NumPy/SciPy Examples

```python
import numpy as np
from scipy import stats

# 1. Exact Addition Rule vs Monte Carlo Simulation Verification
p_a = 0.40  # User opens newsletter
p_b = 0.35  # User clicks promo banner (assume independent here)
p_both_exact = p_a * p_b
p_either_exact = p_a + p_b - p_both_exact

rng = np.random.default_rng(42)
n_sim = 100_000
event_a = rng.random(n_sim) < p_a
event_b = rng.random(n_sim) < p_b

print(f"Exact P(A and B): {p_both_exact:.4f} | Sim: {np.mean(event_a & event_b):.4f}")
print(f"Exact P(A or  B): {p_either_exact:.4f} | Sim: {np.mean(event_a | event_b):.4f}")

# 2. Complement trick: At least one defect in 10 units if defect rate = 0.04
p_at_least_one = 1.0 - stats.binom.pmf(0, n=10, p=0.04)
print(f"P(>= 1 defect in 10 units): {p_at_least_one:.4f}")

# 3. Birthday Paradox via complement rule (Probability >= 2 people share a birthday in group k)
def birthday_collision_prob(k: int) -> float:
    p_all_unique = np.prod([(365 - i) / 365 for i in range(k)])
    return 1.0 - float(p_all_unique)

for k in (10, 23, 50):
    print(f"k={k:2d} people -> P(shared birthday) = {birthday_collision_prob(k):.4f}")
```

---

## 5. Key Takeaways & Pitfalls
- **Never multiply probabilities blindly** (`P(A)·P(B)` only holds when `A` and `B` are independent).
- **Never add probabilities blindly** (`P(A)+P(B)` only equals `P(A∪B)` when `A` and `B` are mutually exclusive).
- When checking *"at least one"*, reach immediately for `1 - P(none)`.
