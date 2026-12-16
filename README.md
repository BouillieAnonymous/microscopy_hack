# CoPc AFM · 3.5 经典基线

[开发总览和实测结果](DEVELOPMENT.md) · [环境复现](SETUP.md) · [物理公式](PHYSICS.md)

在当前 Windows 工作区运行默认动态实验和测试

~~~powershell
.venv/Scripts/python.exe run_experiment.py
.venv/Scripts/python.exe -m unittest discover
~~~

使用 Python 3.12。新机器先按 SETUP.md 初始化子模块并下载数据。实验输出位于 results 下的独立时间戳目录。

## 经典采样预算曲线

[性能图](reports/baseline/curves.png) · [12 组数据](reports/baseline/metrics.csv) · [评价口径与结论](DEVELOPMENT.md#budget)

~~~powershell
.venv/Scripts/python.exe budget_sweep.py --workers 2
~~~

该命令会重新采集 12 组数据，每次实验保存在独立的 results 子目录，并刷新 reports/baseline 下的汇总表和图。运行需要官方 HDF5 和已初始化的 TipVoxel 子模块。

## 固定预算经典基线

[实验记录与复现流程](DEVELOPMENT.md) · [24 组全分辨率对比](reports/classic1024/rmse.csv)

单次输出推荐配置的场和图（原有 17×17 评价网格），或复现 200×200 全分辨率对比

~~~powershell
.venv/Scripts/python.exe run_experiment.py --grid 8 8 16 --z-power 2 --method pchip --budget 51.2
.venv/Scripts/python.exe score1024.py
.venv/Scripts/python.exe plot1024.py
~~~

[经典方法并行研究记录](DEVELOPMENT.md) · [固定停留预算曲线](reports/dwell/comparison.png) · [矩阵反演](reports/inverse/README.md) · [自适应采样](reports/sampling/README.md) · [Z 插值比较](reports/interpolation/README.md)

[最新经典联合验证与复现](reports/joint/README.md) · [分离](reports/separation/README.md) · [边界](reports/tail/README.md) · [置信度](reports/confidence/README.md)
