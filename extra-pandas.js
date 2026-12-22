// data/extra-pandas.js —— 分级练习（简单 / 中等 / 困难各 3 题）
// 每题都带参考答案、分步讲解、常见错误和验收标准；题目按专题知识点挂接。
window.CONTENT = window.CONTENT || {};
(function () {
  var t = window.CONTENT["pandas"];
  if (!t) { return; }
  var items = [
  {
    "id": "x01",
    "level": 1,
    "title": "先看清表长什么样",
    "background": "拿到一份数据，别急着算。先看前几行、行列数、每列类型，确认「数字是不是被读成了字符串」——这一步省下的返工时间最多。",
    "goal": "创建小表，打印前两行、形状，并判断 score 是不是整数类型。",
    "knowledge": [
      "k01",
      "k03"
    ],
    "requirements": [
      "用 DataFrame 从字典建表",
      "打印前两行（不带索引更清楚）",
      "打印形状，并用 pd.api.types.is_integer_dtype 判断 score 列"
    ],
    "input": "data = {\"name\": [\"Mia\", \"Noah\", \"Ava\"], \"score\": [88, 92, 95]}",
    "hints": [
      "head(2) 取前两行，to_string(index=False) 去掉行号更好读。",
      "df.shape 是 (行数, 列数)。",
      "is_integer_dtype 比手写字符串比较更稳。"
    ],
    "solution": "import pandas as pd\n\ndata = {\"name\": [\"Mia\", \"Noah\", \"Ava\"], \"score\": [88, 92, 95]}\ndf = pd.DataFrame(data)\n\nprint(\"前两行:\")\nprint(df.head(2).to_string(index=False))\nprint(\"形状:\", df.shape)\nprint(\"score 是整数:\", pd.api.types.is_integer_dtype(df[\"score\"]))\n",
    "mustCode": [
      "head",
      "shape"
    ],
    "minLines": 7,
    "steps": [
      "head(2) 看前两行，是最快的「数据长什么样」检查。",
      "shape 给出行列规模，先确认行数是否符合预期，能发现漏读、重复读的问题。",
      "score 是整数说明这一列被正确解析；如果显示 False，多半是被读成了字符串。",
      "类型检查要放在分析之前，否则后面排序、求和会出现奇怪结果。"
    ],
    "pitfalls": [
      "只看表格外观不检查 dtype，数字列被读成字符串也没发现。",
      "用 len(df) 代替 shape，拿不到列数信息。"
    ],
    "acceptance": [
      "形状 (3, 2)，score 判断为 True。",
      "前两行输出包含 Mia 88 和 Noah 92。"
    ],
    "edge": "如果从 CSV 读进来发现 score 是 object 类型，你会用什么参数或哪一步来修？",
    "expected": "前两行:\nname  score\n Mia     88\nNoah     92\n形状: (3, 2)\nscore 是整数: True",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "score 是整数: True",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果从 CSV 读进来发现 score 是 object 类型，你会用什么参数或哪一步来修？"
        }
      ],
      "mustCode": [
        "head",
        "shape"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x02",
    "level": 1,
    "title": "条件筛选并按分数排序",
    "background": "「分数不低于 80 的人，按分数从高到低排」是最常见的一步筛选，也是 loc + sort_values 的标准组合。",
    "goal": "筛出分数 ≥ 80 的学生并按分数降序，打印姓名和分数。",
    "knowledge": [
      "k05",
      "k07"
    ],
    "requirements": [
      "用布尔条件配合 loc 筛选",
      "sort_values 降序排列",
      "分别打印入选姓名列表和分数列表"
    ],
    "input": "df = pd.DataFrame({\"name\": [\"Mia\", \"Noah\", \"Ava\"], \"score\": [88, 72, 95]})",
    "hints": [
      "df[\"score\"] >= 80 是布尔 Series。",
      "df.loc[条件] 取满足条件的行。",
      "ascending=False 才是从高到低。"
    ],
    "solution": "import pandas as pd\n\ndf = pd.DataFrame({\"name\": [\"Mia\", \"Noah\", \"Ava\"], \"score\": [88, 72, 95]})\nresult = df.loc[df[\"score\"] >= 80].sort_values(\"score\", ascending=False)\n\nprint(\"入选:\", result[\"name\"].tolist())\nprint(\"分数:\", result[\"score\"].tolist())\n",
    "mustCode": [
      "loc",
      "sort_values"
    ],
    "minLines": 4,
    "steps": [
      "比较运算作用在整列上，返回布尔 Series，长度与行数一致。",
      "loc 用布尔 Series 选行，索引自动对齐。",
      "sort_values 默认升序，要降序必须显式写 ascending=False。",
      "分别取 name 和 score 转成列表打印，输出最稳定。"
    ],
    "pitfalls": [
      "用 > 80 把恰好 80 分的人漏掉。",
      "忘了 ascending=False，顺序正好相反。",
      "用 df[df[\"score\"] >= 80][\"name\"] 链式索引，虽能跑但可读性差、容易触发警告。"
    ],
    "acceptance": [
      "入选 ['Ava', 'Mia']，分数 [95, 88]。",
      "代码里出现 loc 和 sort_values。"
    ],
    "edge": "如果有两人同分，排序结果稳定吗？sort_values 支持传入多个列名来做二级排序。",
    "expected": "入选: ['Ava', 'Mia']\n分数: [95, 88]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "入选: ['Ava', 'Mia']",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果有两人同分，排序结果稳定吗？sort_values 支持传入多个列名来做二级排序。"
        }
      ],
      "mustCode": [
        "loc",
        "sort_values"
      ],
      "forbidCode": [],
      "minLines": 4,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x03",
    "level": 1,
    "title": "新增一列计算列",
    "background": "表格分析里最常见的操作就是「加一列 = 两列运算」。pandas 是向量化的，不需要写循环逐行算。",
    "goal": "给商品表加 total 列（价格 × 数量），并打印这一列和合计。",
    "knowledge": [
      "k01"
    ],
    "requirements": [
      "用 df[\"price\"] * df[\"quantity\"] 直接生成新列",
      "打印 total 列表和总和"
    ],
    "input": "df = pd.DataFrame({\"price\": [10.0, 20.0, 30.0], \"quantity\": [2, 1, 3]})",
    "hints": [
      "列与列相乘是按行对齐的逐元素运算。",
      "赋值给 df[\"total\"] 就把新列加进去了。",
      "求和用 .sum()。"
    ],
    "solution": "import pandas as pd\n\ndf = pd.DataFrame({\"price\": [10.0, 20.0, 30.0], \"quantity\": [2, 1, 3]})\ndf[\"total\"] = df[\"price\"] * df[\"quantity\"]\n\nprint(\"total:\", df[\"total\"].tolist())\nprint(\"合计:\", df[\"total\"].sum())\n",
    "mustCode": [
      "df[\"total\"]",
      "sum"
    ],
    "minLines": 4,
    "steps": [
      "两列相乘时按索引对齐，行数一致所以逐行对应相乘。",
      "结果直接赋给新列名，DataFrame 就多了一列。",
      "sum() 汇总整列，比分两步手工累加更安全。",
      "不要把循环写进来：向量化不仅快，也不容易错行。"
    ],
    "pitfalls": [
      "只写了 df[\"price\"] * df[\"quantity\"] 却没赋值，表里根本没有新列。",
      "用 apply 逐行计算，既慢又容易写错轴方向。"
    ],
    "acceptance": [
      "total 为 [20.0, 20.0, 90.0]，合计 130.0。",
      "没有使用 for 循环逐行累加。"
    ],
    "edge": "如果 quantity 里有缺失值，乘积会变成 NaN。想想是填 0 还是保留缺失更合理。",
    "expected": "total: [20.0, 20.0, 90.0]\n合计: 130.0",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "total: [20.0, 20.0, 90.0]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果 quantity 里有缺失值，乘积会变成 NaN。想想是填 0 还是保留缺失更合理。"
        }
      ],
      "mustCode": [
        "df[\"total\"]",
        "sum"
      ],
      "forbidCode": [],
      "minLines": 4,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x04",
    "level": 2,
    "title": "缺失值：均值填充并留下痕迹",
    "background": "成绩缺失时，直接删行会丢样本，填 0 会把平均拉低。常见做法是用非缺失部分的均值填充，同时保留原始列以便追溯。",
    "goal": "计算非缺失均值，新增 score_filled 列用均值填充，并打印缺失个数。",
    "knowledge": [
      "k06"
    ],
    "requirements": [
      "用 mean() 算非缺失均值（pandas 默认跳过 NaN）",
      "用 fillna 生成新列，不要覆盖原始 score",
      "打印均值、填充后的列表、缺失个数"
    ],
    "input": "df = pd.DataFrame({\"name\": [\"Mia\", \"Noah\", \"Ava\", \"Liam\"], \"score\": [88, None, 95, 77]})",
    "hints": [
      "df[\"score\"].mean() 会自动忽略 NaN。",
      "fillna(mean_score) 返回新 Series，赋给新列即可。",
      "isna().sum() 统计缺失个数。"
    ],
    "solution": "import pandas as pd\n\ndf = pd.DataFrame({\"name\": [\"Mia\", \"Noah\", \"Ava\", \"Liam\"], \"score\": [88, None, 95, 77]})\nmean_score = df[\"score\"].mean()\ndf[\"score_filled\"] = df[\"score\"].fillna(mean_score)\n\nprint(\"非缺失均值:\", round(mean_score, 3))\nprint(\"填充后:\", df[\"score_filled\"].round(3).tolist())\nprint(\"缺失个数:\", int(df[\"score\"].isna().sum()))\n",
    "mustCode": [
      "fillna",
      "mean"
    ],
    "minLines": 5,
    "steps": [
      "pandas 的统计函数默认 skipna=True，所以 mean 只用 3 个有效值算平均。",
      "fillna 只填缺失位置，其他值原样保留。",
      "生成新列而不是覆盖原列，保留了「哪里原本缺失」的信息。",
      "isna().sum() 给出缺失数量，是数据体检的常规指标。"
    ],
    "pitfalls": [
      "直接 fillna(0)：0 分是有效分数，会污染统计。",
      "用 inplace=True 覆盖原列，之后再也分不清哪些是原始值。",
      "用 == None 判断缺失。"
    ],
    "acceptance": [
      "均值 86.667，填充后 [88.0, 86.667, 95.0, 77.0]，缺失 1 个。",
      "原 score 列仍然保留缺失。"
    ],
    "edge": "如果整列都缺失，均值是 NaN，填充后仍是 NaN。这种列你会直接删除还是标记出来？",
    "expected": "非缺失均值: 86.667\n填充后: [88.0, 86.667, 95.0, 77.0]\n缺失个数: 1",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "缺失个数: 1",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果整列都缺失，均值是 NaN，填充后仍是 NaN。这种列你会直接删除还是标记出来？"
        }
      ],
      "mustCode": [
        "fillna",
        "mean"
      ],
      "forbidCode": [],
      "minLines": 5,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x05",
    "level": 2,
    "title": "分组汇总：人数、均值、最高分",
    "background": "按维度分组再算多个指标，是 pandas 的核心用法。命名聚合能让输出列名清楚可控，而不是一堆多层列名。",
    "goal": "按队伍汇总人数、平均分、最高分，并按队伍名排序。",
    "knowledge": [
      "k08"
    ],
    "requirements": [
      "用 groupby + agg 命名聚合",
      "reset_index 把分组键还原成列",
      "按队伍名排序，输出每个队伍一行"
    ],
    "input": "df = pd.DataFrame({\"team\": [\"A\", \"B\", \"A\", \"B\", \"A\"], \"score\": [80, 90, 100, 70, 90]})",
    "hints": [
      "agg(count=(\"score\", \"count\"), average=(\"score\", \"mean\")) 是命名聚合写法。",
      "reset_index() 之后分组键会变成普通列。",
      "排序用 sort_values(\"team\")。"
    ],
    "solution": "import pandas as pd\n\ndf = pd.DataFrame({\"team\": [\"A\", \"B\", \"A\", \"B\", \"A\"], \"score\": [80, 90, 100, 70, 90]})\nsummary = (df.groupby(\"team\")\n             .agg(count=(\"score\", \"count\"),\n                  average=(\"score\", \"mean\"),\n                  highest=(\"score\", \"max\"))\n             .reset_index()\n             .sort_values(\"team\"))\n\nfor row in summary.itertuples(index=False):\n    print(f\"{row.team} 人数={row.count} 平均={row.average:.1f} 最高={row.highest}\")\n",
    "mustCode": [
      "groupby",
      "agg"
    ],
    "minLines": 8,
    "steps": [
      "groupby(\"team\") 把同队记录分到一组，后续函数在每组内计算。",
      "命名聚合的写法是 新列名=(\"原列\", \"聚合函数\")，列名清楚，不会出现多层索引。",
      "reset_index 把 team 从索引还原成普通列，方便继续处理。",
      "itertuples 逐行取值打印，格式可控。"
    ],
    "pitfalls": [
      "用 size 代替 count 时要注意：size 统计行数（含缺失），count 只统计非空值。",
      "不 reset_index，team 还是索引，后面排序会报错找不到列。",
      "把所有指标塞进一个字符串列，输出没法机器处理。"
    ],
    "acceptance": [
      "A 队 3 人、均值 90.0、最高 100；B 队 2 人、均值 80.0、最高 90。",
      "输出按队伍名升序。"
    ],
    "edge": "如果某队所有分数都缺失，average 会是 NaN。报表里要显示 0、空白，还是加一列标记「无有效数据」？",
    "expected": "A 人数=3 平均=90.0 最高=100\nB 人数=2 平均=80.0 最高=90",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "B 人数=2 平均=80.0 最高=90",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果某队所有分数都缺失，average 会是 NaN。报表里要显示 0、空白，还是加一列标记「无有效数据」？"
        }
      ],
      "mustCode": [
        "groupby",
        "agg"
      ],
      "forbidCode": [],
      "minLines": 8,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x06",
    "level": 2,
    "title": "左连接后统计每位客户的订单数",
    "background": "left join 保留所有客户，但没下单的客户会带上 NaN。直接对合并后的表 groupby.size() 会把占位行也算成一笔订单，这是很典型的错误。",
    "goal": "左连接客户与订单，正确统计每位客户的订单数（无订单记 0）。",
    "knowledge": [
      "k08"
    ],
    "requirements": [
      "customers.merge(orders, on=\"customer_id\", how=\"left\") 并打印合并后的行数",
      "用 orders.groupby(...).size() 统计真实订单数",
      "用 join 挂到客户表，缺失的订单数填 0 并转成整数",
      "逐行打印「姓名 订单数=...」"
    ],
    "input": "customers: 1-Mia, 2-Noah, 3-Ava\norders: (1,20) (1,40) (3,15)",
    "hints": [
      "left join 后行数 = 左表行数 + 匹配到多条记录产生的额外行。",
      "真实订单数应该从 orders 表统计，而不是从合并结果数行。",
      "fillna(0).astype(int) 把 NaN 变成 0，避免显示 0.0。"
    ],
    "solution": "import pandas as pd\n\ncustomers = pd.DataFrame({\"customer_id\": [1, 2, 3], \"name\": [\"Mia\", \"Noah\", \"Ava\"]})\norders = pd.DataFrame({\"customer_id\": [1, 1, 3], \"amount\": [20, 40, 15]})\n\nmerged = customers.merge(orders, on=\"customer_id\", how=\"left\")\nprint(\"合并后行数:\", len(merged))\n\norder_counts = orders.groupby(\"customer_id\").size().rename(\"order_count\")\nresult = customers.join(order_counts, on=\"customer_id\")\nresult[\"order_count\"] = result[\"order_count\"].fillna(0).astype(int)\n\nfor row in result.itertuples(index=False):\n    print(f\"{row.name} 订单数={row.order_count}\")\n",
    "mustCode": [
      "merge",
      "how=\"left\"",
      "groupby"
    ],
    "minLines": 9,
    "steps": [
      "左表 3 行，客户 1 匹配到 2 条订单，所以合并后是 1+2+1 = 4 行。",
      "行数膨胀说明这是一对多关系，不能把合并结果当「一人一行」用。",
      "订单数应该回到 orders 表按客户分组统计，得到真实的 2、1。",
      "join 把统计结果挂回客户表，没下单的客户是 NaN，填 0 后转 int。"
    ],
    "pitfalls": [
      "对 merged 直接 groupby().size()，无订单客户会被算成 1 单。",
      "用 count 统计 amount，如果 amount 有缺失会少算订单。",
      "忘记 astype(int)，报表里出现 0.0。"
    ],
    "acceptance": [
      "打印「合并后行数: 4」。",
      "Mia 2 单、Noah 0 单、Ava 1 单。"
    ],
    "edge": "如果一个客户有两笔订单，merge 后他的姓名会出现两次。做「客户数」统计时该怎么去重？",
    "expected": "合并后行数: 4\nMia 订单数=2\nNoah 订单数=0\nAva 订单数=1",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "合并后行数: 4",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果一个客户有两笔订单，merge 后他的姓名会出现两次。做「客户数」统计时该怎么去重？"
        }
      ],
      "mustCode": [
        "merge",
        "how=\"left\"",
        "groupby"
      ],
      "forbidCode": [],
      "minLines": 9,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x07",
    "level": 3,
    "title": "重复键导致的合并行数膨胀",
    "background": "两张表按同一个键合并，如果两边都有重复键，结果是笛卡尔积——行数悄悄翻倍，却不报错。这是数据分析里最危险的「静默错误」。",
    "goal": "算出合并后的行数，解释原因，并用 validate 让 pandas 主动拦住重复键。",
    "knowledge": [
      "k08"
    ],
    "requirements": [
      "直接 merge 并打印行数",
      "解释 id=1 组合数为什么是 4",
      "用 validate=\"one_to_one\" 再合并一次，捕获异常并打印是否被拦住"
    ],
    "input": "left: id [1,1,2] value [a,b,c]\nright: id [1,1,2] label [x,y,z]",
    "hints": [
      "id=1 在左表出现 2 次、右表 2 次，组合数是 2×2。",
      "id=2 各出现 1 次，贡献 1 行。",
      "validate 参数不满足时抛 MergeError，用 try/except 捕获。"
    ],
    "solution": "import pandas as pd\n\nleft = pd.DataFrame({\"id\": [1, 1, 2], \"value\": [\"a\", \"b\", \"c\"]})\nright = pd.DataFrame({\"id\": [1, 1, 2], \"label\": [\"x\", \"y\", \"z\"]})\n\nmerged = left.merge(right, on=\"id\", how=\"inner\")\nprint(\"合并后行数:\", len(merged))\nprint(\"id=1 的行数:\", len(merged[merged[\"id\"] == 1]))\n\ncaught = False\ntry:\n    left.merge(right, on=\"id\", how=\"inner\", validate=\"one_to_one\")\nexcept Exception as error:\n    caught = True\n    print(\"异常类型:\", type(error).__name__)\n\nprint(\"validate 拦住了重复键:\", caught)\n",
    "mustCode": [
      "validate",
      "merge"
    ],
    "minLines": 10,
    "steps": [
      "merge 按匹配键做「所有组合」，不会因为你以为是一对一就只留一行。",
      "id=1 左 2 条 × 右 2 条 = 4 行；id=2 各 1 条 = 1 行；合计 5 行。",
      "validate=\"one_to_one\" 明确声明「两边键都必须唯一」，不满足就抛异常。",
      "捕获异常并打印，证明这道防线真的生效——比事后发现数字不对强得多。"
    ],
    "pitfalls": [
      "只检查合并成功，不检查行数和键唯一性。",
      "用 drop_duplicates 直接把重复键删掉，掩盖了数据本身的问题。",
      "以为 merge 会自动去重。"
    ],
    "acceptance": [
      "输出合并后 5 行、id=1 有 4 行。",
      "validate 检查被正确拦下，打印 True。"
    ],
    "edge": "如果业务上确实是多对多（比如标签表），行数膨胀是正常的——这时你会在报表里怎么说明？",
    "expected": "合并后行数: 5\nid=1 的行数: 4\n异常类型: MergeError\nvalidate 拦住了重复键: True",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "validate 拦住了重复键: True",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果业务上确实是多对多（比如标签表），行数膨胀是正常的——这时你会在报表里怎么说明？"
        }
      ],
      "mustCode": [
        "validate",
        "merge"
      ],
      "forbidCode": [],
      "minLines": 10,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x08",
    "level": 3,
    "title": "规范化脏日期与脏金额",
    "background": "从系统导出或人工录入的数据，日期和金额常混着 \"bad-date\"、\"unknown\"。直接 to_datetime 会整列报错，所以要用 errors=\"coerce\" 把它们变成缺失，再决定怎么处理。",
    "goal": "把日期、金额转成正确类型，非法值转 NaN，只保留两者都有效的行。",
    "knowledge": [
      "k02",
      "k07"
    ],
    "requirements": [
      "用 pd.to_datetime(..., errors=\"coerce\") 处理日期",
      "用 pd.to_numeric(..., errors=\"coerce\") 处理金额",
      "用 notna 组合条件筛选，打印原始行数和清洗后行数、日期类型判断"
    ],
    "input": "date: [\"2025-01-02\", \"bad-date\", \"2025-01-04\"]\namount: [\"10.5\", \"unknown\", \"20\"]",
    "hints": [
      "errors=\"coerce\" 把无法解析的值变成 NaT / NaN。",
      "条件是 (df[\"date\"].notna()) & (df[\"amount\"].notna())，括号不能省。",
      "检查日期列类型可以用 dtype 字符串是否以 datetime 开头。"
    ],
    "solution": "import pandas as pd\n\ndf = pd.DataFrame({\"date\": [\"2025-01-02\", \"bad-date\", \"2025-01-04\"],\n                   \"amount\": [\"10.5\", \"unknown\", \"20\"]})\n\ndf[\"date\"] = pd.to_datetime(df[\"date\"], errors=\"coerce\")\ndf[\"amount\"] = pd.to_numeric(df[\"amount\"], errors=\"coerce\")\n\nclean = df.loc[df[\"date\"].notna() & df[\"amount\"].notna()].copy()\n\nprint(\"原始行数:\", len(df))\nprint(\"清洗后行数:\", len(clean))\nprint(\"日期是时间类型:\", str(clean[\"date\"].dtype).startswith(\"datetime\"))\n",
    "mustCode": [
      "to_datetime",
      "to_numeric",
      "coerce"
    ],
    "minLines": 8,
    "steps": [
      "to_datetime 默认遇到无法解析的值就报错，coerce 改成「变成 NaT」。",
      "to_numeric 同理，把 \"unknown\" 变成 NaN，顺便把字符串 \"20\" 转成数字。",
      "两个条件都要加括号，再用 & 组合；少一个括号就是优先级错误。",
      "最后统计行数变化，确认只丢了真正无效的那一行。"
    ],
    "pitfalls": [
      "用 errors=\"ignore\"，整列仍是混合字符串，后续计算会崩。",
      "条件写成 and，pandas 里会报 truth value ambiguous。",
      "清洗后不检查行数，丢了多少条心里没数。"
    ],
    "acceptance": [
      "原始 3 行，清洗后 2 行。",
      "日期列被识别为时间类型。"
    ],
    "edge": "如果某一列的非法值特别多（比如 80% 都转不了），你还敢直接 dropna 吗？",
    "expected": "原始行数: 3\n清洗后行数: 2\n日期是时间类型: True",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "清洗后行数: 2",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果某一列的非法值特别多（比如 80% 都转不了），你还敢直接 dropna 吗？"
        }
      ],
      "mustCode": [
        "to_datetime",
        "to_numeric",
        "coerce"
      ],
      "forbidCode": [],
      "minLines": 8,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x09",
    "level": 3,
    "title": "生成可验证的客户月度报表",
    "background": "一个完整的小分析链路：清洗 → 提取月份 → 分组统计 → 自检。真实交付里，最后那步自检往往被省略，结果错了也没人发现。",
    "goal": "清洗订单表，按客户和月份统计订单数与销售额，并断言销售额无缺失。",
    "knowledge": [
      "k06",
      "k08"
    ],
    "requirements": [
      "日期转 datetime、金额转数值，非法值变缺失",
      "dropna 只删除 date / amount 缺失的行",
      "用 dt.to_period(\"M\") 提取月份并转成字符串",
      "按客户 + 月份分组统计，断言销售额列无缺失，逐行打印"
    ],
    "input": "orders: customer [1,1,2,2,3], date [\"2025-01-02\",\"2025-02-03\",\"2025-01-10\",\"bad-date\",\"2025-01-20\"], amount [20,30,10,50,None]",
    "hints": [
      "dropna(subset=[...]) 只按指定列判断缺失，不会误删别的行。",
      "dt.to_period(\"M\") 得到形如 2025-01 的期间，astype(str) 可读性更好。",
      "分组后 sum 得到的销售额列不应该有 NaN，用 assert 验证。"
    ],
    "solution": "import pandas as pd\n\norders = pd.DataFrame({\n    \"customer_id\": [1, 1, 2, 2, 3],\n    \"date\": [\"2025-01-02\", \"2025-02-03\", \"2025-01-10\", \"bad-date\", \"2025-01-20\"],\n    \"amount\": [20, 30, 10, 50, None],\n})\n\norders = orders.copy()\norders[\"date\"] = pd.to_datetime(orders[\"date\"], errors=\"coerce\")\norders[\"amount\"] = pd.to_numeric(orders[\"amount\"], errors=\"coerce\")\nclean = orders.dropna(subset=[\"date\", \"amount\"]).copy()\nclean[\"month\"] = clean[\"date\"].dt.to_period(\"M\").astype(str)\n\nreport = (clean.groupby([\"customer_id\", \"month\"])\n               .agg(order_count=(\"amount\", \"size\"), sales=(\"amount\", \"sum\"))\n               .reset_index()\n               .sort_values([\"customer_id\", \"month\"]))\n\nassert report[\"sales\"].notna().all()\nprint(\"记录数:\", len(report))\nfor row in report.itertuples(index=False):\n    print(f\"客户{row.customer_id} {row.month} 订单={row.order_count} 销售额={row.sales}\")\n",
    "mustCode": [
      "to_period",
      "dropna",
      "assert"
    ],
    "minLines": 14,
    "steps": [
      "先把日期和金额统一成正确类型，非法值统一成缺失，后面才有统一口径。",
      "dropna(subset=[...]) 只针对这两列，避免因为其他列缺失误删记录。",
      "to_period(\"M\") 把日期降到「月」粒度，astype(str) 得到 2025-01 这种可读形式。",
      "分组同时按客户和月份，size 统计订单条数，sum 汇总销售额。",
      "assert 检查销售额没有缺失——只要分组逻辑写错（比如金额没转数值），这里会立刻暴露。"
    ],
    "pitfalls": [
      "先分组再清洗，非法日期会把整组算错。",
      "用 dropna() 不带 subset，把其他无关列的缺失行也删掉。",
      "用 dt.month 只取月份数字，跨年时 1 月会混在一起。"
    ],
    "acceptance": [
      "记录数 3：客户 1 的 1 月和 2 月、客户 2 的 1 月。",
      "客户 3 因为金额缺失被剔除，不在报表里。"
    ],
    "edge": "如果要求「客户 3 虽然金额缺失，也要出现一行销售额为空」，dropna 就不合适了，该怎么做？",
    "expected": "记录数: 3\n客户1 2025-01 订单=1 销售额=20.0\n客户1 2025-02 订单=1 销售额=30.0\n客户2 2025-01 订单=1 销售额=10.0",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "记录数: 3",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果要求「客户 3 虽然金额缺失，也要出现一行销售额为空」，dropna 就不合适了，该怎么做？"
        }
      ],
      "mustCode": [
        "to_period",
        "dropna",
        "assert"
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
