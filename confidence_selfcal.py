"""P14 evaluation: coverage of the self-calibrated band, no scale fitted on reference data."""
import csv

import numpy as np

import alloc_study as A
from active_eval import split, grid, rms
from confidence import loo_correlation, band, bootstrap_band
from drift_study import corrected_rows
from full_reference import build
from layered import targets
from pipeline import reconstruct
from run_experiment import ROOT

OUT = ROOT / "reports" / "selfcal"


def main():
    cache, native, params = build()
    y, x, z = native
    ids = np.arange(2, 200, 5)
    _, _, test = split(ids)
    ij = grid([ids, ids])[test.ravel()]
    q = np.column_stack([y[ij[:, 0]], x[ij[:, 1]]])
    u_ref, u_smooth = targets(cache, native, params, ij)
    results = []
    for path, kind, b, s, seed in A.jobs(cache):
        if kind != "uniform":
            continue
        with np.load(path) as d:
            rows = corrected_rows(d["rows"], float(d["v_hat"]))
        h, mean, sd = reconstruct(rows, q)
        R, loo_rms = loo_correlation(rows)
        zvec = loo_correlation.last_z
        for label, RR in (("independent layers (P11 raw)", np.eye(len(h))), ("LOO correlation matrix (P14)", R),
                          ("LOO residual-vector bootstrap", None)):
            if RR is None:
                u, sig, curve = bootstrap_band(h, mean, sd, zvec, native, params)
            else:
                u, sig, curve = band(h, mean, sd, RR, native, params)
            err = u - u_smooth
            results.append(dict(seconds=b, noise_Hz=s, seed=seed, band=label,
                                smooth_meV=round(rms(err), 4),
                                pointwise_coverage=round(float(np.mean(np.abs(err) <= 1.96 * sig)), 4),
                                curve_multiplier=round(curve, 3),
                                curve_coverage=round(float(np.mean(np.all(np.abs(err) <= curve * sig, axis=1))), 4),
                                curve_halfwidth_meV=round(float((curve * sig).mean()), 4),
                                mean_adjacent_R=round(float(np.mean(np.diag(R if RR is None else RR, 1))), 3)))
            print(results[-1], flush=True)
    OUT.mkdir(parents=True, exist_ok=True)
    with (OUT / "selfcal.csv").open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=results[0], lineterminator="\n")
        w.writeheader()
        w.writerows(results)


if __name__ == "__main__":
    main()
