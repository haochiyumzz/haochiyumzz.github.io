// data/extra-project.js —— 分级练习（简单 / 中等 / 困难各 3 题）
// 每题都带参考答案、分步讲解、常见错误和验收标准；题目按专题知识点挂接。
window.CONTENT = window.CONTENT || {};
(function () {
  var t = window.CONTENT["data-project"];
  if (!t) { return; }
  var items = [
  {
    "id": "x01",
    "level": 3,
    "title": "综合练习：从 CSV 到可验证的统计表",
    "background": "把四个专题串起来做一遍：pandas 读表、筛选、分组导出，NumPy 复核均值，最后用断言和文件存在性自检。这才是「一份能被别人检查的分析」。",
    "goal": "读入 scores.csv，筛出 ≥80 的 3 人，按组导出统计表，并用断言核对均值一致。",
    "knowledge": [
      "k06",
      "k02"
    ],
    "requirements": [
      "把 4 行示例数据写成 scores.csv，再用 read_csv 读入",
      "筛出 score ≥ 80 并断言人数为 3",
      "按 group 统计人数与平均分，导出 outputs/group_summary.csv",
      "用 np.isclose 核对 NumPy 均值与 pandas 均值一致",
      "打印统计表、均值一致性、导出文件是否存在"
    ],
    "input": "scores.csv: name,group,score / Mia,A,88 / Noah,B,72 / Ava,A,95 / Liam,B,80",
    "hints": [
      "Path(...).write_text 先造数据，再 read_csv。",
      "导出用 to_csv(..., index=False)，别把索引写进文件。",
      "浮点比较用 np.isclose，不要用 ==。"
    ],
    "solution": "from pathlib import Path\nimport numpy as np\nimport pandas as pd\n\nPath(\"scores.csv\").write_text(\n    \"name,group,score\\nMia,A,88\\nNoah,B,72\\nAva,A,95\\nLiam,B,80\\n\",\n    encoding=\"utf-8\",\n)\n\ndf = pd.read_csv(\"scores.csv\")\nprint(\"形状:\", df.shape)\n\npassed = df.loc[df[\"score\"] >= 80].copy()\nassert len(passed) == 3\n\nsummary = (df.groupby(\"group\")\n             .agg(count=(\"score\", \"count\"), average_score=(\"score\", \"mean\"))\n             .reset_index())\n\nPath(\"outputs\").mkdir(exist_ok=True)\nsummary.to_csv(\"outputs/group_summary.csv\", index=False)\n\nnumpy_average = np.mean(df[\"score\"].to_numpy())\npandas_average = df[\"score\"].mean()\nassert np.isclose(numpy_average, pandas_average)\n\nprint(\"统计表:\")\nfor row in summary.itertuples(index=False):\n    print(f\"{row.group} 人数={row.count} 平均={row.average_score:.2f}\")\nprint(\"均值一致:\", bool(np.isclose(numpy_average, pandas_average)))\nprint(\"导出文件存在:\", Path(\"outputs/group_summary.csv\").exists())\n",
    "mustCode": [
      "read_csv",
      "to_csv",
      "isclose"
    ],
    "minLines": 14,
    "steps": [
      "先用 Path.write_text 造一份可复现的输入，别人拿到脚本就能跑出同样结果。",
      "read_csv 之后先看 shape，确认 4 行 3 列，避免读错分隔符或多读空行。",
      "筛选用 >= 80，恰好 80 的 Liam 应该被算进来，断言人数为 3 就是防这个错。",
      "groupby + 命名聚合生成统计表，to_csv 导出时 index=False 去掉行号列。",
      "NumPy 与 pandas 各算一次均值并用 isclose 对比，是交叉验证的雏形。"
    ],
    "pitfalls": [
      "用 > 80 把 Liam 漏掉，人数变成 2，断言会立刻失败。",
      "导出时忘记 index=False，文件多一列无名索引。",
      "用 == 比较浮点，可能因为精度差异误判。"
    ],
    "acceptance": [
      "输出形状 (4, 3)、统计表两行、均值一致 True、导出文件存在 True。"
    ],
    "edge": "如果 group 列有缺失值，groupby 默认会把它丢掉。想想报表里要不要单独列一行「未知分组」。",
    "expected": "形状: (4, 3)\n统计表:\nA 人数=2 平均=91.50\nB 人数=2 平均=76.00\n均值一致: True\n导出文件存在: True",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "导出文件存在: True",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果 group 列有缺失值，groupby 默认会把它丢掉。想想报表里要不要单独列一行「未知分组」。"
        }
      ],
      "mustCode": [
        "read_csv",
        "to_csv",
        "isclose"
      ],
      "forbidCode": [],
      "minLines": 14,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  }
];
  items.forEach(function (x) { x.set = 'graded'; });
  t.tasks = (t.tasks || []).concat(items);
})();
