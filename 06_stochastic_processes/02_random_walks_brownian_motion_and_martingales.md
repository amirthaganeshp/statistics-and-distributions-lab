# 06.2 · Random Walks, Brownian Motion (Wiener Process) & Martingales

---

## 1. Random Walks & Brownian Motion ($W_t$)

### What It Means
Start at `0` and add independent coin-flip steps $Z_i \in \{-1, +1\}$: $S_n = \sum_{i=1}^n Z_i$.
If you shrink step sizes by $1/\sqrt{n}$ while taking $n$ steps per unit time ($n \to \infty$), the jagged discrete **Random Walk** converges to **Standard Brownian Motion (Wiener Process $W_t$)**:
1. $W_0 = 0$, continuous sample paths (no jumps).
2. Independent increments: future moves $W_{t+s} - W_t$ are independent of past history.
3. Gaussian increments:

$$W_{t+s} - W_t \sim \mathcal{N}(0,\; s), \qquad \text{SD}(W_t) = \sqrt{t}$$

### Geometric Brownian Motion (`GBM`) for Prices
Asset prices cannot drop below zero and scale proportionally, so quantitative finance models log-returns with drift $\mu$ and volatility $\sigma$:

$$dS_t = \mu S_t\, dt + \sigma S_t\, dW_t \implies S_t = S_0 \exp\!\left[\left(\mu - \frac{\sigma^2}{2}\right)t + \sigma W_t\right]$$

```text
Variance grows linearly with time (Envelope = +- 2 * sigma * sqrt(t)):
  ^        .  ..''       <-- +2*sqrt(t) Diffusion Envelope
  |     .''  /\/\_/\
S |  .-'   /\        \/\/\    (Sample GBM / Brownian paths fan out!)
  | 0-----'-----------------> t
  |  '-.     \_/\
  v     ''..__           <-- -2*sqrt(t)
```

### Why We Need It & How It Helps
- Explains **why uncertainty widens with $\sqrt{\text{horizon}}$** (a 4-day forecast has $2\times$ the uncertainty band of a 1-day forecast — critical in trading risk / VaR, inventory safety stock, and heat/molecule diffusion!).
- Forms the engine of **Black–Scholes option pricing** and continuous-time Monte Carlo stress testing.

---

## 2. Martingales (`Fair-Game` Processes)

### What It Means
A process $\{X_t\}$ is a **Martingale** if your expected future value given everything known today equals today's value:

$$E[X_{t+1} \mid \mathcal{F}_t] = X_t$$

- Fair symmetric coin-toss Random Walk: Martingale!
- Brownian Motion $W_t$: Martingale!
- Discounted asset prices under risk-neutral pricing (`Q`-measure): Martingale — the core theorem allowing derivatives to be priced by expectation rather than guessing investor risk preference!

---

## 3. Runnable Python Examples (`numpy` + `scipy`)

```python
import numpy as np

rng = np.random.default_rng(7)

# 1. Brownian Motion Simulation over t in [0, 1] with 252 trading steps
T, steps, n_paths = 1.0, 252, 5000
dt = T / steps
dW = rng.normal(0.0, np.sqrt(dt), size=(n_paths, steps))
W = np.hstack([np.zeros((n_paths, 1)), np.cumsum(dW, axis=1)])

print(f"At t=1.0 -> Empirical Mean={W[:, -1].mean():+.4f} (theo 0), Empirical Var={W[:, -1].var():.4f} (theo 1.00)")

# 2. Geometric Brownian Motion (S0=100, drift mu=8%, volatility sigma=20%) & Monte Carlo Call Option
S0, mu, sigma, r, K = 100.0, 0.08, 0.20, 0.04, 105.0
t_grid = np.linspace(0, T, steps + 1)
# Under Risk-Neutral measure (drift = r) for fair call option pricing:
S_rn = S0 * np.exp((r - 0.5 * sigma**2) * T + sigma * W[:, -1])
call_price = np.exp(-r * T) * np.mean(np.maximum(S_rn - K, 0.0))
print(f"Monte Carlo Risk-Neutral European Call Price (K={K}): ${call_price:.2f}")
```
