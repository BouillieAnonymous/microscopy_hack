# CoPc AFM · Topic 3.5 势能面重建

[开发记录](docs/DEVELOPMENT.md) · [环境复现](docs/SETUP.md) · [物理公式](docs/PHYSICS.md)

## 一条命令跑完整流程

~~~powershell
.venv/Scripts/python.exe src/pipeline.py --budget 25.6 --grid 16 32
.venv/Scripts/python.exe -m unittest discover
~~~

目录：`src/` 全部代码（流程、模块和各阶段研究脚本），`tests/` 单元测试，`reports/` 各阶段报告，`docs/` 开发记录与说明，`TipVoxel/` 模拟器子模块。命令都在仓库根目录运行。

流程依次为：电流预扫描 → 漂移标定 → 稳定换层扫描加瞬态反演 → 漂移校正 → 随高度调整的 GP → PCHIP 加 SJ 反演得到势能 → 尖端/整体针尖分离 → 经过校准的置信带。说明与结果见 [P11 报告](reports/pipeline/README.md)。

## 主要结果（25.6 s 模拟预算，单个 CoPc 样品）

| | 经典基线 | 本流程 |
|---|---:|---:|
| 势能 RMSE，平滑参考 | 2.872 meV | **0.576 meV** |
| 势能 RMSE，原参考（含约 4.7 meV 不可预测纹理） | 5.594 meV | 4.843 meV |
| 漂移 0.01 Å/s，不校正 → 校正（Z ≥ 0.8 Å） | 4.79 meV | 0.49 meV |
| 整条曲线 95% 置信带，测试区覆盖率 | – | 93.1% |
| 尖端分量，Z = 0 | – | RMS 26 meV，衰减长度约 1.0 Å |

## 研究报告（按阶段）

| 阶段 | 内容 |
|---|---|
| [经典基线](reports/joint/README.md) | 二次间距、16 层 PCHIP、SJ 反演 |
| [P1–P3 GP 与主动选点](reports/active/README.md) | 二维 GP 重建，主动选点在短预算下没有胜过规则网格 |
| [P4 瞬态反演](reports/transient/README.md) | 每点三次短读数反推平衡频移；三维 GP 没有稳定收益 |
| [P5 换层等待与 XY 加密](reports/density/README.md) | 把节省的时间用于更多 XY 点 |
| [P6 误差下限与 wide GP](reports/floor/README.md) | 4.7 meV 纹理下限、平滑参考、不同高度一个点代表的范围 |
| [P7 电流预扫描](reports/prescan/README.md) | 作为回归先验时收益在 ±2% 以内 |
| [P8 读数噪声](reports/noise/README.md) | 停留时间与点数的取舍；有噪声时 wide GP 是关键（25.6 s、16×32：0.01 Hz 下 1.18 → 0.78 meV，0.05 Hz 下 4.76 → 1.31 meV），无噪声时 GP 相比普通插值提升有限，精度主要来自多测的点 |
| [P9 尖端/整体针尖分离](reports/apex_bulk/README.md) | 用电流图选背景位置，合成数据误差约 1 meV 以内（带 1 meV 噪声时为 1.02） |
| [P10 漂移校正](reports/drift/README.md) | 用电流测距，漂移速度估计误差在 2% 以内 |
| [P11 端到端与置信度](reports/pipeline/README.md) | 一条命令完成全部流程 |
| [P12 粗扫 + 再分配](reports/allocation/README.md) | 未采用：10 组配对只赢 3 组 |
| [P13 合成样品](reports/synthetic/README.md) | 真值已知：采样 0.12 meV，现实噪声下置信带覆盖率 96.7% 和 99.6%（无噪声时偏窄），尖端误差约 5%；远端尾巴修正使误差降低 59% |
| [P14 自校准置信度](reports/selfcal/README.md) | 不用真值；0.01 Hz 噪声下逐点覆盖率 95–99%，整条曲线 86–99%；无噪声时偏窄 |
| [P15 按精度停机](reports/precision/README.md) | 输入目标精度；4 meV 目标在 4–13 s 达到（固定方案为 25.6 s）；更严格的目标不稳定或达不到 |
| [P16 整体背景的物理模型](reports/bulk_model/README.md) | 指数衰减，λ ≈ 5 Å，不符合宏观范德华形式 |
| [P19 稳健置信带](reports/holdout/README.md) | 不用真值；所有噪声水平和两个样品上 95% 整条曲线覆盖率均为 100%，半宽 3–5 meV |
| [P18 高度相关的长度下限](reports/footprint/README.md) | 大噪声时置信带减半且仍可信，中等噪声时过度自信；可选，未设默认 |
| [P17 修正反演公式](reports/inversion/README.md) | 正向模型迭代修正 + 尾巴：合成样品上反演误差 10.8 → 0.0003 meV |

可选参数 `--absolute` 会额外输出修正后的势能：把 30 Å 之外的 Δf 尾巴计入反演（P13），并迭代消除 SJ 近似偏差（P17）。CoPc 在 Z = 0 处约加深 35 meV。这与 P16 中"30 Å 之外的势能本身约 2.2 meV"是两个不同的量，见 [P13](reports/synthetic/README.md)。

使用 Python 3.12。新机器先按 SETUP.md 初始化子模块并下载数据。首次运行会在 `.cache` 下建立约 1.9 GB 的参考缓存。
