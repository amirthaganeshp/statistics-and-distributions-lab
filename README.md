# Statistics & Distributions Visual Lab

Visual, code-backed fundamentals of statistics and probability distributions—from **mean, median, mode** and **skewness** through **discrete & continuous distributions**, the **Central Limit Theorem**, **hypothesis testing & p-values**, and **Bayes' theorem**.

**Live Interactive Visual Explorer:** https://amirthaganeshp.github.io/statistics-and-distributions-lab/

## Modules

| Module | Concepts Covered | Code / Guide |
|---|---|---|
| `00_stats_anatomy_and_basics` | Anatomy of statistical inference (Population → Sample → Statistic → Estimator → Decision) + formulas | [README.md](00_stats_anatomy_and_basics/README.md) |
| `01_descriptive_statistics` | Mean, median, mode, variance, std dev, IQR, skewness & outlier sensitivity | [descriptive.py](src/stats_lab/descriptive.py) |
| `02_probability_distributions` | Discrete (Bernoulli, Binomial, Geometric, Poisson) & Continuous (Uniform, Normal, Exponential, Student-t, Chi-Square, Beta) | [distributions.py](src/stats_lab/distributions.py) |
| `03_clt_and_inference` | Central Limit Theorem simulator, 95% confidence intervals, two-sample A/B z-test, statistical power, Bayes' rule | [inference.py](src/stats_lab/inference.py) |
| `docs/` | Interactive GitHub Pages lab with live sliders for every distribution, outlier pull, CLT sampling, and hypothesis test | [index.html](docs/index.html) |

## Quickstart

```bash
uv sync
uv run ruff check .
uv run pytest -v
uv run stats-lab summary
```
