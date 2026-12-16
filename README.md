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
