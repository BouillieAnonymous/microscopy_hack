"""P14: self-calibrated confidence for U, from measured data only.

Diagnosis (reports/selfcal): the per-layer GP standard deviations are roughly right
(standardised errors 0.75–1.6), but reconstruction errors on neighbouring far-field
layers are strongly correlated (r ≈ 0.85–1.0 without read noise). The SJ inversion
integrates them coherently, so independent per-layer Monte Carlo is ~4× too narrow.

Fix, no reference data involved:
  1. per layer, closed-form leave-one-out (LOO) residuals of the fitted GP at the
     measured sites, standardised by their LOO standard deviation;
  2. R = correlation of those standardised residuals across layers (shared sites),
     shrunk slightly towards the identity;
  3. correlated Monte Carlo: draw = mean + sd · (chol(R) ξ) per column → PCHIP → SJ;
  4. a whole-curve multiplier from the draws themselves: 95 % quantile over draws of
     max_z |U_draw − U| / σ_U.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.linalg import cho_solve, cholesky

from active_eval import invert, MEV
from gp_xy import kernel, predict, trend
from layered import layers


def loo_correlation(rows, variant="wide", shrink=0.05, min_length=None):
    """Cross-layer correlation of standardised LOO residuals; needs shared XY sites."""
    planes = layers(rows)
    xy = planes[0][1]
    if not all(np.array_equal(p[1], xy) for p in planes):
        raise ValueError("LOO correlation needs the same XY sites on every layer")
    obs = np.column_stack([p[2] for p in planes])
    _, _, fits = predict(xy, obs, xy[:1], variant, min_length)
    z = np.empty_like(obs)
    for k in range(obs.shape[1]):
        length, _, noise, var = fits[k]
        r = obs[:, k] - trend(xy, obs[:, k], False)[0]
        C = var * (kernel(xy, xy, length) + (noise + 1e-9) * np.eye(len(xy)))
        L = cholesky(C, lower=True)
        inv = cho_solve((L, True), np.eye(len(xy)))
        z[:, k] = (inv @ r) / np.diag(inv) * np.sqrt(np.diag(inv))
    loo_correlation.last_z = z                    # standardised LOO residual vectors (sites, layers)
    good = z.std(axis=0) > 0
    R = np.eye(obs.shape[1])
    R[np.ix_(good, good)] = np.corrcoef(z[:, good].T)
    R = (1 - shrink) * R + shrink * np.eye(len(R))
    w, v = np.linalg.eigh(R)
    R = (v * np.maximum(w, 1e-6)) @ v.T
    d = np.sqrt(np.diag(R))
    return R / np.outer(d, d), np.sqrt(np.mean(z ** 2, axis=0))


def band(h, mean, sd, R, native, params, n_mc=64, seed=0):
    """U mean, pointwise σ_U and whole-curve multiplier (meV) with correlated layer errors."""
    z = native[2]
    u = invert(z * 1e-10, PchipInterpolator(h, mean, axis=1)(z), *params)[1] / MEV
    Lr = np.linalg.cholesky(R)
    rng = np.random.default_rng(seed)
    draws = []
    for _ in range(n_mc):
        xi = rng.standard_normal(mean.shape) @ Lr.T
        draw = mean + sd * xi
        draws.append(invert(z * 1e-10, PchipInterpolator(h, draw, axis=1)(z), *params)[1] / MEV)
    draws = np.stack(draws)
    s = draws.std(axis=0)
    ratio = np.abs(draws - u) / np.maximum(s, 1e-12)
    curve = float(np.quantile(ratio.max(axis=2), 0.95))
    return u, s, curve


def bootstrap_band(h, mean, sd, zvec, native, params, n_mc=64, seed=0):
    """Like ``band`` but each draw uses a resampled measured site's whole standardised LOO
    residual vector across layers: keeps the empirical cross-layer dependence and the
    per-layer miscalibration (rms z ≠ 1). Measured data only."""
    z = native[2]
    u = invert(z * 1e-10, PchipInterpolator(h, mean, axis=1)(z), *params)[1] / MEV
    rng = np.random.default_rng(seed)
    draws = []
    for _ in range(n_mc):
        pick = zvec[rng.integers(0, len(zvec), len(mean))]           # (columns, layers)
        sign = rng.choice([-1.0, 1.0], size=(len(mean), 1))          # symmetrise
        draw = mean + sd * pick * sign
        draws.append(invert(z * 1e-10, PchipInterpolator(h, draw, axis=1)(z), *params)[1] / MEV)
    draws = np.stack(draws)
    s = np.sqrt(np.mean((draws - u) ** 2, axis=0))
    ratio = np.abs(draws - u) / np.maximum(s, 1e-12)
    curve = float(np.quantile(ratio.max(axis=2), 0.95))
    return u, s, curve

