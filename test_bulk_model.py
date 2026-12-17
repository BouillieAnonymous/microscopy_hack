import unittest

import numpy as np

from bulk_model import models, fit


class BulkModels(unittest.TestCase):
    def test_all_models_zero_at_far_cut(self):
        for name, (fn, start, lo, hi) in models().items():
            self.assertAlmostEqual(float(fn(start, np.array([30.0]))[0]), 0.0, places=9, msg=name)

    def test_exponential_fit_recovers_parameters(self):
        fn, start, lo, hi = models()["exponential"]
        z = np.linspace(0, 30, 61)
        p = fit(fn, start, lo, hi, z, fn([500.0, 3.0], z))
        np.testing.assert_allclose(p, [500.0, 3.0], rtol=1e-6)


if __name__ == "__main__":
    unittest.main()
