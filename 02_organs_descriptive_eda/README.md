# Chapter II · The Organs: Descriptive & Exploratory Statistics

Summarizing, visualizing, and diagnosing the vital signs of a dataset.

## 1. Univariate Summaries
- **Central Tendency:** Arithmetic mean (`x̄`), weighted mean (`Σ wᵢxᵢ / Σ wᵢ`), median (50th percentile, robust to outliers), mode.
- **Dispersion (Spread):** Range (`max - min`), sample variance (`s²`), standard deviation (`s`), **Interquartile Range (`IQR = Q3 - Q1`)**, **Coefficient of Variation (`CV = s / |x̄|`)**.
- **Relative Standing:** Percentiles, quartiles (`Q1, Q2, Q3`), and **Z-scores (`z = (x - x̄) / s`)**.
- **Shape:** **Skewness** (asymmetry; `> 0` right-tail) and **Excess Kurtosis** (tail heaviness vs Normal `= 0`), modality (unimodal vs bimodal).

## 2. Data Visualization
- **Distributions:** Histograms, **Kernel Density Estimates (KDE)**, boxplots (`Q1–Q3` + `1.5×IQR` whiskers), violin plots.
- **Relationships:** Scatter plots, correlation heatmaps, contingency tables, stacked/grouped bar charts.
