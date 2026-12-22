// data/extra-numpy.js —— 分级练习（简单 / 中等 / 困难各 3 题）
// 每题都带参考答案、分步讲解、常见错误和验收标准；题目按专题知识点挂接。
window.CONTENT = window.CONTENT || {};
(function () {
  var t = window.CONTENT["numpy"];
  if (!t) { return; }
  var items = [
  {
    "id": "x01",
    "level": 1,
    "title": "创建数组并读形状",
    "background": "拿到一个 ndarray，第一件事不是算，而是确认它到底几行几列、几个维度、多少元素。形状读错，后面所有计算都白做。",
    "goal": "创建 1~6 的 2×3 数组，打印数组、shape、ndim、size。",
    "knowledge": [
      "k02",
      "k03"
    ],
    "requirements": [
      "用 np.arange(1, 7) 生成元素，再 reshape 成 (2, 3)",
      "依次打印数组本体、形状、维度数、元素数",
      "每行带固定前缀：数组 / 形状 / 维度 / 元素数"
    ],
    "input": "无输入",
    "hints": [
      "arange 右端不包含，所以到 7 才有 1~6。",
      "reshape(2, 3) 要求元素总数正好是 6。",
      "shape 是元组，直接 print 会显示 (2, 3)。"
    ],
    "solution": "import numpy as np\n\narr = np.arange(1, 7).reshape(2, 3)\nprint(\"数组:\")\nprint(arr)\nprint(\"形状:\", arr.shape)\nprint(\"维度:\", arr.ndim)\nprint(\"元素数:\", arr.size)\n",
    "mustCode": [
      "arange",
      "reshape",
      "shape"
    ],
    "minLines": 6,
    "steps": [
      "np.arange(1, 7) 生成 1 到 6 共 6 个元素，不包含终点 7。",
      "reshape(2, 3) 按行优先把 6 个元素填进 2 行 3 列。",
      "shape 是每个维度的长度元组，ndim 是维度个数，size 是元素总数，三者互相印证。",
      "打印数组本体可以直观看到排列是否符合预期。"
    ],
    "pitfalls": [
      "写成 np.arange(1, 6)，只有 5 个元素，reshape 会报 ValueError。",
      "把 shape 当成元素个数：shape 是元组，不是 6。"
    ],
    "acceptance": [
      "数组形状是 (2, 3)，维度 2，元素数 6。",
      "打印出来的矩阵是 [[1 2 3] [4 5 6]]。"
    ],
    "edge": "如果改成 reshape(3, 2) 呢？元素数仍然是 6，但排列顺序完全不同——动手看一眼。",
    "expected": "数组:\n[[1 2 3]\n [4 5 6]]\n形状: (2, 3)\n维度: 2\n元素数: 6",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "形状: (2, 3)",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果改成 reshape(3, 2) 呢？元素数仍然是 6，但排列顺序完全不同——动手看一眼。"
        }
      ],
      "mustCode": [
        "arange",
        "reshape",
        "shape"
      ],
      "forbidCode": [],
      "minLines": 6,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x02",
    "level": 1,
    "title": "用布尔掩码筛分数",
    "background": "NumPy 里筛数据不是写 if，而是先生成一个布尔数组，再用它去索引原数组。这个「掩码」思路是后面所有条件筛选的基础。",
    "goal": "从一组成绩里筛出不低于 70 的分数，并统计人数。",
    "knowledge": [
      "k04"
    ],
    "requirements": [
      "用 scores >= 70 生成布尔数组",
      "用布尔数组索引原数组得到结果",
      "打印及格数组和人数"
    ],
    "input": "scores = np.array([55, 72, 88, 49, 91])",
    "hints": [
      "scores >= 70 得到的是 [False True True False True]。",
      "把这个布尔数组写进方括号就是筛选：scores[scores >= 70]。",
      "人数用结果的 .size 或 len()。"
    ],
    "solution": "import numpy as np\n\nscores = np.array([55, 72, 88, 49, 91])\npassed = scores[scores >= 70]\nprint(\"及格:\", passed)\nprint(\"人数:\", passed.size)\n",
    "mustCode": [
      "scores >=",
      "passed.size"
    ],
    "minLines": 4,
    "steps": [
      "比较运算作用在整个数组上，返回同形状的布尔数组，这是向量化的一部分。",
      "布尔数组作为索引时，True 位置保留、False 位置丢弃，得到新数组。",
      "size 给元素个数，比手动累加计数省事。",
      "注意这是「筛选」，不是「赋值」；想改原数组得写成 scores[mask] = 值。"
    ],
    "pitfalls": [
      "以为 scores >= 70 已经把数组改掉了，其实只是生成了布尔数组。",
      "在条件里混用 Python 的 and：数组要用 &，并且每个条件加括号。"
    ],
    "acceptance": [
      "输出 [72 88 91]，人数 3。",
      "代码里确实用布尔数组索引，而不是写循环一条条判断。"
    ],
    "edge": "如果要筛「70 到 90 之间」，条件怎么组合？注意括号不能省。",
    "expected": "及格: [72 88 91]\n人数: 3",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "及格: [72 88 91]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果要筛「70 到 90 之间」，条件怎么组合？注意括号不能省。"
        }
      ],
      "mustCode": [
        "scores >=",
        "passed.size"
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
    "title": "分清 axis=0 和 axis=1",
    "background": "axis 是 NumPy 最容易记反的地方。别背「0 是列、1 是行」，直接看聚合之后形状怎么变：被聚合的那一维会消失。",
    "goal": "对 2×3 数组分别按列、按行求和，并打印结果形状。",
    "knowledge": [
      "k03",
      "k06"
    ],
    "requirements": [
      "用 arr.sum(axis=0) 求每列之和",
      "用 arr.sum(axis=1) 求每行之和",
      "两次都打印结果和它的 shape"
    ],
    "input": "arr = np.array([[1, 2, 3], [4, 5, 6]])",
    "hints": [
      "axis=0 沿着第 0 维（行方向）汇总，得到的是每列的结果。",
      "原来的 (2, 3) 汇总掉第 0 维后，形状变成 (3,)。",
      "axis=1 汇总掉第 1 维，形状变成 (2,)。"
    ],
    "solution": "import numpy as np\n\narr = np.array([[1, 2, 3], [4, 5, 6]])\ncol_sum = arr.sum(axis=0)\nrow_sum = arr.sum(axis=1)\nprint(\"每列和:\", col_sum, col_sum.shape)\nprint(\"每行和:\", row_sum, row_sum.shape)\n",
    "mustCode": [
      "axis=0",
      "axis=1"
    ],
    "minLines": 5,
    "steps": [
      "arr 形状 (2, 3)：第 0 维长 2（行），第 1 维长 3（列）。",
      "sum(axis=0) 沿第 0 维汇总，该维被压掉，结果形状 (3,)，三个数分别是三列之和。",
      "sum(axis=1) 沿第 1 维汇总，结果形状 (2,)，两个数分别是两行之和。",
      "记住判据：结果形状 = 原形状去掉被聚合的那一维。"
    ],
    "pitfalls": [
      "把 axis=0 理解成「取第 0 行」。",
      "二维转置混淆：axis=0 得到的是「每列的和」，不是「每行的和」。"
    ],
    "acceptance": [
      "每列和 [5 7 9]，形状 (3,)；每行和 [6 15]，形状 (2,)。",
      "两行输出都带 shape。"
    ],
    "edge": "三维数组 (2, 3, 4) 上 sum(axis=1) 的形状是什么？用形状规则推一遍，再跑代码验证。",
    "expected": "每列和: [5 7 9] (3,)\n每行和: [ 6 15] (2,)",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "每行和: [ 6 15] (2,)",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "三维数组 (2, 3, 4) 上 sum(axis=1) 的形状是什么？用形状规则推一遍，再跑代码验证。"
        }
      ],
      "mustCode": [
        "axis=0",
        "axis=1"
      ],
      "forbidCode": [],
      "minLines": 5,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x04",
    "level": 2,
    "title": "逐列标准化（含零标准差保护）",
    "background": "做模型前常要把每个特征标准化：(x - 均值) / 标准差。但某一列全相同时标准差为 0，直接除会得到 inf 或 nan。真实数据里这种情况很常见。",
    "goal": "对 3×2 数组按列标准化，并对标准差为 0 的列做保护。",
    "knowledge": [
      "k03",
      "k05"
    ],
    "requirements": [
      "用 mean(axis=0) 和 std(axis=0) 得到每列统计量",
      "标准差为 0 的列不能直接除，要用 np.where 或掩码替换分母",
      "打印列均值、列标准差、标准化后的结果（保留三位小数）"
    ],
    "input": "arr = np.array([[1.0, 10.0], [2.0, 20.0], [3.0, 30.0]])",
    "hints": [
      "means 和 stds 的形状都是 (2,)，正好对两列。",
      "safe_std = np.where(stds == 0, 1.0, stds) 先换掉 0。",
      "(arr - means) / safe_std 靠广播一次算完。"
    ],
    "solution": "import numpy as np\n\narr = np.array([[1.0, 10.0], [2.0, 20.0], [3.0, 30.0]])\nmeans = arr.mean(axis=0)\nstds = arr.std(axis=0)\nsafe_std = np.where(stds == 0, 1.0, stds)\nstandardized = (arr - means) / safe_std\n\nprint(\"列均值:\", np.round(means, 3).tolist())\nprint(\"列标准差:\", np.round(stds, 3).tolist())\nprint(\"标准化:\", np.round(standardized, 3).tolist())\n",
    "mustCode": [
      "mean",
      "std",
      "axis=0"
    ],
    "minLines": 7,
    "steps": [
      "axis=0 得到每列一个统计量，形状 (2,)，正好能和 (3, 2) 的数组广播。",
      "先算 std 再判断是否为零，是标准化前的必要检查。",
      "np.where(stds == 0, 1.0, stds) 把 0 换成一个安全分母，避免 inf。",
      "round 后再 tolist，输出稳定，便于核对数值。"
    ],
    "pitfalls": [
      "用 axis=1，得到的是每行的均值，与「逐列标准化」不符。",
      "不处理 0 标准差，结果出现 inf 或 nan。",
      "把 std 换成 var（方差），量纲就不对了。"
    ],
    "acceptance": [
      "列均值 [2.0, 20.0]，列标准差 [0.816, 8.165]。",
      "标准化结果每列均值为 0、标准差为 1（数值在 ±1.225 左右）。"
    ],
    "edge": "如果一列全相同（比如 [5, 5, 5]），你想让标准化结果全 0 还是保持原值？这取决于业务定义。",
    "expected": "列均值: [2.0, 20.0]\n列标准差: [0.816, 8.165]\n标准化: [[-1.225, -1.225], [0.0, 0.0], [1.225, 1.225]]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "列均值: [2.0, 20.0]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果一列全相同（比如 [5, 5, 5]），你想让标准化结果全 0 还是保持原值？这取决于业务定义。"
        }
      ],
      "mustCode": [
        "mean",
        "std",
        "axis=0"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x05",
    "level": 2,
    "title": "安全地做除法：把除零变成 NaN",
    "background": "报表里算比率时，分母为 0 的位置应该标为「无意义」，而不是让整张表报错或出现 inf。np.divide 的 where 参数正好处理这件事。",
    "goal": "用 np.divide + where 计算商，分母为 0 的位置保留 NaN。",
    "knowledge": [
      "k05"
    ],
    "requirements": [
      "先创建全 NaN 的结果数组",
      "np.divide(a, b, out=..., where=...) 只在分母非零处计算",
      "打印结果和无效值个数"
    ],
    "input": "numerators = np.array([10.0, 20.0, 30.0])\ndenominators = np.array([2.0, 0.0, 5.0])",
    "hints": [
      "np.full(shape, np.nan) 先铺一个 NaN 底板。",
      "where=denominators != 0 控制哪些位置参与计算。",
      "用 np.isnan(result).sum() 统计无效格数。"
    ],
    "solution": "import numpy as np\n\nnumerators = np.array([10.0, 20.0, 30.0])\ndenominators = np.array([2.0, 0.0, 5.0])\n\nresult = np.full(numerators.shape, np.nan)\nnp.divide(numerators, denominators, out=result, where=denominators != 0)\n\nprint(\"结果:\", np.round(result, 3))\nprint(\"无效个数:\", int(np.isnan(result).sum()))\n",
    "mustCode": [
      "np.divide",
      "where=",
      "np.nan"
    ],
    "minLines": 7,
    "steps": [
      "np.full 先给结果数组一个默认值 NaN，未被写入的位置就保持「无意义」。",
      "where 参数是布尔掩码，只有 True 的位置才真正执行除法。",
      "这样不会触发除零警告，也不会出现 inf。",
      "isnan 统计无效格数，比肉眼数更可靠。"
    ],
    "pitfalls": [
      "直接相除再替换：虽然结果看着对，但除法阶段已经产生 warning 或 inf。",
      "用 == 判断 NaN，永远为 False，必须用 np.isnan。"
    ],
    "acceptance": [
      "结果是 [5. nan 6.]，无效个数为 1。",
      "代码里出现 where= 参数，而不是先除后改。"
    ],
    "edge": "如果分母是整数 0 且用整数数组，np.divide 的行为会不会不同？换成 float 再试一次。",
    "expected": "结果: [ 5. nan  6.]\n无效个数: 1",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "无效个数: 1",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果分母是整数 0 且用整数数组，np.divide 的行为会不会不同？换成 float 再试一次。"
        }
      ],
      "mustCode": [
        "np.divide",
        "where=",
        "np.nan"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x06",
    "level": 2,
    "title": "切片是视图，改它会改原数组",
    "background": "arr[1:3] 看起来像「取出一段」，实际上它和原数组共享内存。改切片，原数组跟着变——这是新手最容易踩的坑之一。",
    "goal": "先演示视图联动，再用 copy() 得到真正独立的副本。",
    "knowledge": [
      "k04"
    ],
    "requirements": [
      "第一组：切片后修改，打印原数组，观察被改",
      "第二组：切片后 .copy() 再修改，打印原数组和切片",
      "输出前缀固定为「视图后 arr:」和「副本后 arr:」"
    ],
    "input": "arr = np.array([10, 20, 30, 40])",
    "hints": [
      "普通切片返回视图，不复制数据。",
      "想要独立数据，切片后立刻 .copy()。",
      "两组要用各自的数组，别共用同一个 arr。"
    ],
    "solution": "import numpy as np\n\narr = np.array([10, 20, 30, 40])\npart = arr[1:3]\npart[0] = 999\nprint(\"视图后 arr:\", arr)\n\narr2 = np.array([10, 20, 30, 40])\npart2 = arr2[1:3].copy()\npart2[0] = 999\nprint(\"副本后 arr:\", arr2, \"part:\", part2)\n",
    "mustCode": [
      "copy"
    ],
    "minLines": 7,
    "steps": [
      "切片返回的是原数组的一段视图，底层 buffer 是同一块内存。",
      "改 part[0] 等于改 arr[1]，所以第一组 arr 变成 [10 999 30 40]。",
      ".copy() 会分配新内存，副本与原数组彻底分离。",
      "第二组修改只影响 part2，原数组保持 [10 20 30 40]。"
    ],
    "pitfalls": [
      "以为切片一定是拷贝，改了切片却发现原数据变了。",
      "用 list 的切片思维理解 numpy 切片，两者语义不同。"
    ],
    "acceptance": [
      "视图那行显示 [10 999 30 40]。",
      "副本那行原数组仍是 [10 20 30 40]，只有 part 含 999。"
    ],
    "edge": "花式索引 arr[[1, 2]] 返回的是视图还是副本？动手验证，结论和普通切片不同。",
    "expected": "视图后 arr: [ 10 999  30  40]\n副本后 arr: [10 20 30 40] part: [999  30]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "副本后 arr: [10 20 30 40] part: [999  30]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "花式索引 arr[[1, 2]] 返回的是视图还是副本？动手验证，结论和普通切片不同。"
        }
      ],
      "mustCode": [
        "copy"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x07",
    "level": 3,
    "title": "带 NaN 的列统计",
    "background": "真实数据总有缺失。普通 mean 遇到 NaN 会整列变 NaN，得用 nanmean 才跳过缺失；同时还要知道每列到底有多少有效值，否则均值不可信。",
    "goal": "对含 NaN 的二维数组，按列求均值并统计有效值个数。",
    "knowledge": [
      "k06"
    ],
    "requirements": [
      "用 np.nanmean(..., axis=0) 求每列均值",
      "用 ~np.isnan(...) 加 sum 统计每列有效个数",
      "打印列均值和有效个数"
    ],
    "input": "data = np.array([[1.0, 10.0], [np.nan, 20.0], [3.0, np.nan]])",
    "hints": [
      "nanmean 会自动忽略 NaN，普通 mean 不会。",
      "~ 是按位取反，把「是 NaN」变成「不是 NaN」。",
      "布尔数组求和得到 True 的个数。"
    ],
    "solution": "import numpy as np\n\ndata = np.array([[1.0, 10.0], [np.nan, 20.0], [3.0, np.nan]])\nmeans = np.nanmean(data, axis=0)\nvalid_counts = np.sum(~np.isnan(data), axis=0)\nprint(\"列均值:\", np.round(means, 3).tolist())\nprint(\"有效个数:\", valid_counts.tolist())\n",
    "mustCode": [
      "nanmean",
      "isnan"
    ],
    "minLines": 5,
    "steps": [
      "数据形状 (3, 2)，axis=0 表示对每列做统计。",
      "nanmean 计算时跳过 NaN，所以第一列均值是 (1+3)/2 = 2.0，而不是 NaN。",
      "isnan 生成布尔掩码，取反后 True 表示有效。",
      "sum 沿 axis=0 统计每列 True 的个数，得到有效样本量。"
    ],
    "pitfalls": [
      "用普通 mean，整列直接变 NaN。",
      "用 data == np.nan 判断缺失，永远为 False。",
      "只看均值不看有效个数：两个值算出的均值和一个值算出的均值可信度差别很大。"
    ],
    "acceptance": [
      "列均值 [2.0, 15.0]，有效个数 [2, 2]。",
      "代码里用的是 nanmean 而不是 mean。"
    ],
    "edge": "如果某列全是 NaN，nanmean 会返回 NaN 并给警告。这种列在业务上要怎么处理？",
    "expected": "列均值: [2.0, 15.0]\n有效个数: [2, 2]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "有效个数: [2, 2]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果某列全是 NaN，nanmean 会返回 NaN 并给警告。这种列在业务上要怎么处理？"
        }
      ],
      "mustCode": [
        "nanmean",
        "isnan"
      ],
      "forbidCode": [],
      "minLines": 5,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x08",
    "level": 3,
    "title": "不用循环算每个点到原点的距离",
    "background": "向量化的典型场景：一批点算距离。写成循环当然能跑，但数据一大就慢；用广播 + 聚合一行搞定，而且没有 Python 层的循环。",
    "goal": "对点集计算每个点到原点的欧氏距离。",
    "knowledge": [
      "k05",
      "k07"
    ],
    "requirements": [
      "先对坐标平方，再沿 axis=1 求和，最后开方",
      "不能写显式 for 循环",
      "打印保留三位小数的距离列表"
    ],
    "input": "points = np.array([[0.0, 0.0], [3.0, 4.0]])",
    "hints": [
      "距离公式是 sqrt(x² + y²)。",
      "points ** 2 一次平方所有元素。",
      "sum(axis=1) 把同一行的坐标加起来，得到每个点自己的和。"
    ],
    "solution": "import numpy as np\n\npoints = np.array([[0.0, 0.0], [3.0, 4.0]])\nsquared = points ** 2\ndistances = np.sqrt(np.sum(squared, axis=1))\nprint(\"距离:\", np.round(distances, 3).tolist())\n",
    "mustCode": [
      "sqrt",
      "axis=1"
    ],
    "minLines": 4,
    "steps": [
      "points ** 2 是逐元素平方，形状保持 (2, 2)。",
      "sum(axis=1) 沿列方向把同一行的两个平方值相加，得到每个点的 x²+y²，形状 (2,)。",
      "axis=0 会把不同点的同一个坐标相加，语义完全错。",
      "sqrt 逐元素开方，得到最终距离。"
    ],
    "pitfalls": [
      "用 axis=0，把两个点的 x 相加、y 相加，结果没有物理意义。",
      "忘了开方，输出的是平方距离。",
      "用 Python 循环逐点算，虽然对但失去向量化的意义。"
    ],
    "acceptance": [
      "输出 [0.0, 5.0]。",
      "代码中没有 for 循环，且用了 axis=1。"
    ],
    "edge": "如果点是三维的 (x, y, z)，上面的代码要改吗？试着推广。",
    "expected": "距离: [0.0, 5.0]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "距离: [0.0, 5.0]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果点是三维的 (x, y, z)，上面的代码要改吗？试着推广。"
        }
      ],
      "mustCode": [
        "sqrt",
        "axis=1"
      ],
      "forbidCode": [],
      "minLines": 4,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x09",
    "level": 3,
    "title": "删掉零向量后做 L2 归一化",
    "background": "把每条样本缩放成长度为 1 的单位向量，是相似度计算、特征归一化的常见步骤。但长度为 0 的样本没法归一化，必须先剔掉，否则得到 inf/nan。",
    "goal": "删除零范数行，对剩余行做 L2 归一化，并验证每行长度都是 1。",
    "knowledge": [
      "k05",
      "k07"
    ],
    "requirements": [
      "用 np.linalg.norm(data, axis=1) 求每行长度",
      "用 n > 0 的掩码筛掉零向量",
      "归一化时用 [:, None] 把一维分母变成列向量再广播",
      "打印删除行数、归一化结果和每行长度"
    ],
    "input": "data = np.array([[3.0, 4.0], [0.0, 0.0], [5.0, 12.0]])",
    "hints": [
      "norm(..., axis=1) 得到每行的长度，形状 (3,)。",
      "valid = norms > 0 是布尔掩码。",
      "norms[valid][:, None] 形状变成 (2, 1)，才能和 (2, 2) 逐行相除。"
    ],
    "solution": "import numpy as np\n\ndata = np.array([[3.0, 4.0], [0.0, 0.0], [5.0, 12.0]])\nnorms = np.linalg.norm(data, axis=1)\nvalid = norms > 0\nfiltered = data[valid]\nnormalized = filtered / norms[valid][:, None]\n\nprint(\"删除的零范数行:\", int((~valid).sum()))\nprint(\"归一化:\", np.round(normalized, 3).tolist())\nprint(\"每行长度:\", np.round(np.linalg.norm(normalized, axis=1), 3).tolist())\n",
    "mustCode": [
      "linalg.norm",
      "None"
    ],
    "minLines": 7,
    "steps": [
      "norm 沿 axis=1 求每行的欧氏长度，长度 0 意味着整行都是 0。",
      "valid 掩码把零向量排除，避免后面除以 0。",
      "filtered / norms[:, None]：分母从 (2,) 变成 (2, 1)，广播到每一列，实现「每行除以自己的长度」。",
      "最后再求一次 norm，应该全为 1，这是归一化是否正确的直接证据。"
    ],
    "pitfalls": [
      "直接用 norms 相除，形状 (2, 2) 除以 (3,) 会触发维度不匹配或错误广播。",
      "忘了过滤零向量，结果出现 inf/nan。",
      "对行归一化却用了 axis=0 的范数。"
    ],
    "acceptance": [
      "删除 1 行，归一化结果为 [[0.6, 0.8], [0.385, 0.923]]，每行长度为 1。",
      "代码里出现 [:, None] 或等价的 reshape(-1, 1)。"
    ],
    "edge": "如果某行含有 NaN，norm 会返回 NaN，valid 判断也会失效。真实数据里要先处理缺失再做归一化。",
    "expected": "删除的零范数行: 1\n归一化: [[0.6, 0.8], [0.385, 0.923]]\n每行长度: [1.0, 1.0]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "删除的零范数行: 1",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果某行含有 NaN，norm 会返回 NaN，valid 判断也会失效。真实数据里要先处理缺失再做归一化。"
        }
      ],
      "mustCode": [
        "linalg.norm",
        "None"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  }
];
  items.forEach(function (x) { x.set = 'graded'; });
  t.tasks = (t.tasks || []).concat(items);
})();
