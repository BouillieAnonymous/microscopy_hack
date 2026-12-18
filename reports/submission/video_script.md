# 2-minute video script (7 slides, ~290 words, ~18 s per slide)

Open `video_slides.pptx` in slideshow mode and screen-record (PowerPoint: Record → From current slide; or OBS / Zoom).
The same narration is in each slide's speaker notes. Speak at a calm pace; it fits in about 1:55.

| # | Slide | Narration | Time |
|---|---|---|---|
| 1 | Title | We reconstruct the full 3D tip–sample potential of a CoPc molecule from a dynamic AFM simulator, using about 25 seconds of measurement, with error bars and an apex–bulk split. Our error is 0.58 meV, five times lower than a classic grid scan. | 0:00–0:15 |
| 2 | The challenge | The field has 120 million voxels, but we can afford to read only a few thousand points, on a simulator that rings, lags and drifts like a real microscope. We also have to say how sure we are, and which part of the interaction comes from the tip apex. | 0:15–0:32 |
| 3 | Seven steps | Everything runs as one command: a fast current prescan and a current–height calibration, a short-dwell frequency-shift scan, a drift check, a height-aware Gaussian process, a corrected inversion to potential, and finally the apex–bulk split and the confidence band. | 0:32–0:50 |
| 4 | Faster | Speed comes from physics. Instead of waiting for the cantilever to settle, we read three times in a few milliseconds and solve its equations for the settled value. We only wait when the Z stage moves between layers, so the saved time buys eight times more points. And the Gaussian process knows that, far from the surface, one point represents a wider area. | 0:50–1:13 |
| 5 | Tunnelling current | The tunnelling current decays exponentially with distance and has no lag, so we use it twice. As a ruler, it measures how far the tip has drifted and corrects every height. As a locator, the lowest-current pixels show bare substrate; fitting the bulk-tip background there isolates the apex contribution, the molecule's cross, with about one meV error on a synthetic test. | 1:13–1:35 |
| 6 | Trustworthy | Our error band uses no ground truth. It accounts for correlated errors between layers and for interpolation in z, and it covered the true curve in all fourteen tests. On a synthetic sample with known truth we also found that the textbook inversion itself was the biggest error, and removed it with a forward-model correction. | 1:35–1:52 |
| 7 | Takeaways | In short: five times lower error in the same time, honest 95 % error bars without ground truth, and a physically grounded apex–bulk split. We also report what did not work. Code, tests and reports are linked below. Thank you. | 1:52–2:05 |

Before recording, replace `[TEAM NAME] · [MEMBERS]` (slide 1) and `[CODE LINK]` (slide 7) in the deck,
and the same placeholders in `summary.docx`, then re-export `summary.pdf`.
