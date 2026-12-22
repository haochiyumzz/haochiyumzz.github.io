// data/topic-03.js —— 专题 3：pandas 数据分析
// 8 个知识点 + 6 个实践任务；所有示例代码与参考答案都在 pandas 2.x/3.x 上实跑通过。
window.CONTENT = window.CONTENT || {};

window.CONTENT['pandas'] = {
  id: 'pandas',
  title: 'pandas 数据分析',
  subtitle: '把一张表读进来、看清楚、筛干净、按类别汇总，再存回去——数据分析里 80% 的活都在这儿。',

  why: '真实数据几乎都是表格：一定是 CSV、Excel，或者数据库里的一张表。用 list 套 dict 处理一万行还能忍，十万行就开始又慢又容易错，改一个字段要遍历全表。pandas 把「按列运算」做成默认行为，缺失值、重复行、分组统计、表连接都有现成的写法，一行顶你手写十几行。',
  role: '上接 NumPy：DataFrame 的底层就是「数组 + 行索引 + 列名」，所以 shape、广播、布尔掩码的思路完全复用。下接 Matplotlib：你画的几乎都是 df 的某一列；再往后所有实验数据整理、模型评估报表，都是这一章的组合。',
  prereq: '会 NumPy 的数组、形状、布尔索引；能读写文本文件；知道表格有行和列、有表头。不需要 SQL 基础，但学过一点会更好理解 groupby 和 merge。',
  outcome: '拿到一个陌生的 CSV，能在 10 行内说清它的规模、字段、脏数据在哪；能有依据地选择删还是填；能按维度汇总成一张小表并导出；能读懂 pandas 的链式调用和常见报错。',

  // 入门诊断（评审点 2）：8 题，先答这套再决定「直接进迁移题 / 只学薄弱点 / 从头学」。
  // tag 维度和分流阈值见 ai-lab-course/docs/06-diagnostic-bank.md。诊断不计通过，只用于分流与复测池。
  diagnostic: [
    { tag: 'io',   q: 'df 是一张 100 行表，df.loc[df["age"] > 30] 得到的是什么？', options: ['行子集', '列子集', '原表的副本', '一张神经网络'], answer: 0, risk: false, explainOpt: false },
    { tag: 'io',   q: 'df.isna().sum() 返回值的形状是？', options: ['一个标量', '每行一个数的 Series', '每列一个数的 Series', '和 df 同形状的布尔表'], answer: 2, risk: false, explainOpt: false },
    { tag: 'api',  q: 'df["x"] 和 df[["x"]] 分别返回什么？', options: ['都是 DataFrame', 'Series 和 DataFrame', 'DataFrame 和 Series', '都是 Series'], answer: 1, risk: false, explainOpt: false },
    { tag: 'api',  q: 'df.groupby("dept").agg(sum=("amount", "sum")) 对每个部门做了什么？', options: ['算出 "sum" 列：部门内 amount 求和', '给表改名', '筛选出 amount 最大的行', '删除 amount 列'], answer: 0, risk: false, explainOpt: false },
    { tag: 'risk', q: '两表 merge 后行数变多，最可能的原因是？', options: ['键在某一侧有重复导致一对多放大', 'pandas 出了 bug', '数据编码错乱', '本该用 concat'], answer: 0, risk: true, explainOpt: false },
    { tag: 'risk', q: '数值列大量缺失时无脑 fillna(0) 总是安全吗？', options: ['安全', '不安全——会把「缺失」伪装成「真实的 0」，扭曲分布', '只对整数安全', '只对字符串安全'], answer: 1, risk: true, explainOpt: false },
    { tag: 'explain', q: '读一个不熟悉的 CSV，应该先做下面哪件事再谈缺失处理？', options: ['直接 fillna', '先看 shape / dtypes / 每列非空数', '先画图', '先按金额排序'], answer: 1, risk: false, explainOpt: true },
    { tag: 'explain', q: '空 DataFrame（0 行）调用 groupby 会发生什么？', options: ['必定抛异常', '返回空的分组结果，不会崩', '把索引变成 None', '自动补一行'], answer: 1, risk: false, explainOpt: true }
  ],

  knowledge: [
    {
      id: 'k01',
      title: 'Series 与 DataFrame',
      concept: 'Series 是带索引的一维数组；DataFrame 是共享同一套行索引的多个 Series 拼成的二维表，每列可以有各自的类型。',
      explain: '把 Series 想成一列贴了编号的格子：有值、有一个索引（默认 0,1,2…，也可以换成样品编号），还有名字。DataFrame 就是几张这样的列并排粘在同一个行索引上——所以 df["length"] 拿到的是一列（Series），df[["length"]] 拿到的是一张只有一列的表（DataFrame），两者形状完全不同。这也是「为什么不用列表套字典」的答案：list of dict 每一行都要重复存键名、没有列类型、没法整列运算、排序要自己写比较函数；DataFrame 把数据按列连续存放，df["x"] * 2 是整列向量化，百万行也是毫秒级。',
      scenario: '传感器每秒写一条记录，你先把它落成 list of dict，10 万条之后要算每列均值就得自己写循环。换成 DataFrame 后，df.mean() 一行出结果，还能顺手按时间列排序、按设备分组。',

      code: `import pandas as pd
s = pd.Series([12.4, 11.8, 13.1], index=["S01", "S02", "S03"], name="length")
df = s.to_frame()
df["batch"] = ["A", "A", "B"]
print(s["S02"], s.dtype)
print(df.shape, list(df.columns))`,
      codeWalk: [
        '第 1 行：导入 pandas，惯例简写 pd。',
        '第 2 行：造一个 Series：三个值 + 自定义索引（样品号）+ 列名 length，索引让后面的对齐成为可能。',
        '第 3 行：to_frame() 把一列升成一张表，原来的 name 自动变成列名。',
        '第 4 行：给表加一列，赋值一个等长列表——这是 DataFrame 最常用的「加字段」写法。',
        '第 5 行：s["S02"] 按标签取值得到 11.8；dtype 是 float64，说明一列只能有一种类型。',
        '第 6 行：shape 是 (3, 2)，columns 是列名列表——先看形状和列名，是接手任何表的第一个动作。'
      ],

      pitfalls: [
        '把 df["x"] 当成 DataFrame 用：它是一列 Series，`df["x"].shape` 是 (n,) 而不是 (n,1)，传给只接受二维的函数会报错。要保留二维用 df[["x"]]。',
        '以为 DataFrame 的列可以随便混类型还能整列算：一列里混进字符串，整列都会变成 object，sum/mean 直接报错或给出奇怪结果。',
        '忘记索引会被「带着走」：切片/筛选之后索引不连续是正常的（0,2,5…），需要重置时用 reset_index(drop=True)，否则后面按位置取值容易错。'
      ],
      confusions: [
        'df["x"] 与 df[["x"]]：前者是 Series（一维），后者是 DataFrame（二维），差一对方括号就差一个维度。',
        'len(df) 与 df.shape[0]：都返回行数，但 len 只给第一维，列数要用 df.shape[1]。'
      ],
      checklist: [
        '能说出 Series、DataFrame、list of dict 三者的区别，以及 DataFrame 快在哪。',
        '能写出「按列取值」和「按列取表」两种写法并解释形状差异。',
        '能在拿到一张表时先看 shape 和 columns。'
      ],
      quiz: [
        {
          q: 'df 是一张 100 行 4 列的表，df["age"] 的 shape 是？',
          options: ['(100, 4)', '(100,)', '(100, 1)', '(4, 100)'],
          answer: 1,
          explain: '单列取值返回 Series，是一维的，shape 只有行数。要 (100, 1) 得写 df[["age"]]。'
        },
        {
          q: '相比「list 套 dict」，DataFrame 的核心优势是？',
          options: [
            '可以存任意 Python 对象，更灵活',
            '按列连续存储且能整列向量化运算',
            '自带数据库，能直接执行 SQL',
            '会自动帮你清洗缺失值'
          ],
          answer: 1,
          explain: 'DataFrame 按列存放同类型数据，整列运算下沉到 NumPy/C 层；它不会自动清洗数据，也不自带数据库。'
        }
      ]
    },

    {
      id: 'k02',
      title: '数据读取：read_csv / read_excel',
      concept: 'read_csv / read_excel 把文件解析成 DataFrame，关键参数是 sep（分隔符）、header（表头行）、encoding（编码）、usecols 与 dtype。',
      explain: '读文件是数据分析里最容易翻车的一步，因为文件不会告诉你它错在哪。三个参数要养成习惯：分隔符（CSV 不一定用逗号，也可能是分号或制表符）、表头（第一行是列名还是数据）、编码（Windows 上中文常见 GBK，跨机器就乱码）。另外两个参数能省掉后面的麻烦：usecols 只读你要的列（几十列的表读全量很浪费），dtype 提前把 ID 列定成字符串（否则 001 会变成 1，邮编和编号全毁）。经验做法是：先读 5 行看看列名和分隔符，确认无误再读全量。',
      scenario: '同事发来一个「导出.csv」，用 read_csv 打开发现只有一列：因为对方用分号分隔。加 sep=";" 立刻正常；又发现中文乱码，补上 encoding="gbk" 解决。这两个坑几乎每个数据人都踩过。',

      code: `import pandas as pd, io
csv = "sample,length_mm\\nS01,12.4\\nS02,11.8"
df = pd.read_csv(io.StringIO(csv), sep=",", header=0)
print(df.shape, list(df.columns))
print(df["length_mm"].dtype)`,
      codeWalk: [
        '第 1 行：导入 pandas，顺便导入 io 用来把字符串当成文件句柄（效果等同于真实文件对象）。',
        '第 2 行：一段最小的 CSV 文本，第一行是表头。',
        '第 3 行：read_csv 读入；sep 明确指定逗号，header=0 表示第 0 行是列名——这两项写出来，读错文件时更容易定位。',
        '第 4 行：输出形状 (2, 2) 和列名列表，确认表头解析正确。',
        '第 5 行：length_mm 被自动推断成 float64；如果这一列混了「未知」二字，它会变成 object，后面就没法求均值。'
      ],

      pitfalls: [
        '不写 encoding 读中文 CSV：在中文 Windows 上默认按 GBK 解码，遇到 utf-8 文件直接 UnicodeDecodeError，或者读出一堆乱码列名。',
        'sep 用错：分号/制表符文件读成单列。症状是 df.shape[1] == 1，先看前几行原文再改 sep。',
        '让 pandas 自动推断 dtype：编号 001 变成 1、手机号变成科学计数法。对 ID 类字段显式写 dtype={"id": str}。'
      ],
      confusions: [
        'header=None 与 header=0：前者表示「没有表头」，第一行数据也会被当数据；后者表示「第 0 行是表头」，正好相反。',
        'read_csv 的 na_values 与后面 fillna：前者在读取时就把某些字符串（如 "N/A"、"未知"）识别成 NaN，后者是读进来之后再处理。'
      ],
      checklist: [
        '能说出读取 CSV 时最容易错的三个参数，并知道症状是什么。',
        '会用 usecols / dtype 控制读取范围与类型。',
        '遇到「只有一列」或「乱码」时知道先查 sep 和 encoding。'
      ],
      quiz: [
        {
          q: 'read_csv 读出来只有 1 列，最可能的原因是？',
          options: ['文件编码不对', '分隔符参数 sep 与实际不符', '表头行数设错', '文件太大被截断'],
          answer: 1,
          explain: '编码错通常是乱码或报错，不会变成单列；只有 sep 不对时，整行会被当成一个字段。'
        },
        {
          q: 'CSV 第一行是列名，读取时应该？',
          options: ['header=None', 'header=0', 'skiprows=1 且 header=None', '不需要设置，默认就是对的'],
          answer: 1,
          explain: 'header=0 表示用第 0 行作列名（默认值也是 0，但写出来更清楚）。header=None 会把列名当数据。'
        }
      ]
    },

    {
      id: 'k03',
      title: '查看数据与选择列',
      concept: '接手一张表先做三件事：head 看长相、info 看类型与缺失、describe 看数值分布；取列用 df["x"]（Series）或 df[["x","y"]]（DataFrame）。',
      explain: '看数据像医生问诊：head() 是看脸色（前几行长什么样、列名对不对），info() 是拍片子（每列类型、非空数量、内存占用），describe() 是量指标（均值、分位数、最大最小）。三步下来你能立刻发现「这列明明是数字却是 object」「这列 90% 是空的」这类致命问题。取列的两个写法必须分清：df["x"] 给你一列 Series 去做计算，df[["x","y"]] 给你一张子表去做后续的 groupby 或导出。新手最常见的错误是用 df["x","y"]（少了内层方括号），这会直接 KeyError。',
      scenario: '接手同事留下的 3 万行设备日志，第一件事 head() 发现时间列是 "2026/11/2 8:05" 字符串；info() 发现 sensor_id 有 1200 个缺失；describe() 发现温度最大值 9999——明显是传感器故障值。三分钟就定下了清洗清单。',

      code: `import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3], "b": [4.0, 5.0, 6.0]})
print(df["a"].tolist())
print(df[["a", "b"]].shape)
print(round(df["b"].mean(), 2))`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：手工造一张两列三行的表，a 是整数列、b 是浮点列。',
        '第 3 行：df["a"] 取一列（Series），tolist() 转成普通列表方便打印和核对。',
        '第 4 行：df[["a", "b"]] 取两列组成子表，shape 是 (3, 2)——注意是二维。',
        '第 5 行：对一列做聚合，mean 得到 5.0，round 控制在两位小数，避免打印出一长串浮点尾数。'
      ],

      pitfalls: [
        '写 df["a", "b"] 想取两列：这会报 KeyError，多列必须写成 df[["a", "b"]]（列表套在方括号里）。',
        '只看 head() 就下结论：前 5 行往往是最干净的数据，脏值常在中后段或某一列末尾，info/describe 更能暴露问题。',
        '把 describe() 的输出当全表统计：默认只统计数值列，字符串列会被静默跳过，要看全貌得传 include="all"。'
      ],
      confusions: [
        'df.info() 与 df.describe()：前者讲「结构」（类型、非空数、内存），后者讲「分布」（均值、分位数），一个看骨架一个看血肉。',
        'df.shape 与 df.size：shape 是 (行, 列)，size 是元素总数（行×列）。'
      ],
      checklist: [
        '拿到新表能按 head → info → describe 的顺序过一遍。',
        '能区分取一列和取多列的写法与返回类型。',
        '能从 info() 里读出「哪一列有缺失、哪一列类型不对」。'
      ],
      quiz: [
        {
          q: '要一次取出 a、b 两列组成新表，正确写法是？',
          options: ['df["a", "b"]', 'df[["a", "b"]]', 'df("a", "b")', 'df.loc["a", "b"]'],
          answer: 1,
          explain: '列名要放在一个列表里再交给方括号。df["a","b"] 会被当成元组键，直接 KeyError。'
        },
        {
          q: 'df.info() 最主要告诉你什么？',
          options: ['每列的均值和分位数', '每列的类型、非空数量与内存占用', '前 5 行数据', '列之间的相关系数'],
          answer: 1,
          explain: 'info 输出的是结构信息：列名、非空计数、dtype、内存。均值和分位数是 describe 的事。'
        }
      ]
    },

    {
      id: 'k04',
      title: '行选择：loc 与 iloc',
      concept: 'loc 用「标签」定位（行索引名、列名），iloc 用「位置」定位（从 0 开始的整数），两者切片是否包含右端点也不同。',
      explain: '这两个是 pandas 里最容易混的一对。记住一句话：loc 认名字，iloc 认序号。loc["S01":"S02"] 是闭区间，两头都包含；iloc[0:2] 跟 Python 一致，右端不包含——所以 loc 的 "S01":"S02" 是 2 行，iloc 的 0:2 也是 2 行，写法不同结果才一样。更坑的是索引被筛过之后：行索引变成 0,3,7，这时 iloc[2] 是第三行（原索引 7），loc[2] 却会报 KeyError（没有标签 2）。经验法则：位置固定（取前 N 行、最后一列）用 iloc；按业务主键取（某个样品、某个日期）用 loc。混用时先 reset_index 让索引回到 0..n-1。',
      scenario: '你要取「样品 S02 的长度」和「表格第一行第一列」，前者写 df.loc["S02", "length"]，后者写 df.iloc[0, 0]。如果有人把索引重排过，前者仍然对，后者就悄悄取错行了——这类 bug 最难查。',

      code: `import pandas as pd
df = pd.DataFrame({"length": [12.4, 11.8, 13.1]}, index=["S01", "S02", "S03"])
print(df.loc["S02", "length"])
print(df.iloc[0, 0])
print(df.loc["S01":"S02"].shape, df.iloc[0:2].shape)`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：建表时把索引设成样品号，这样 loc 才有「名字」可用。',
        '第 3 行：loc[行标签, 列名] 取单值，得到 11.8。',
        '第 4 行：iloc[行位置, 列位置] 取单值，第 0 行第 0 列得到 12.4。',
        '第 5 行：loc 切片两端都含（S01、S02 共 2 行），iloc 切片右端不含（0、1 共 2 行），两者形状相同但规则不同。'
      ],

      pitfalls: [
        '以为 iloc 也能用列名：iloc 只接受整数位置，写成 df.iloc["S02"] 会直接报错。',
        'loc 切片以为和 Python 一样不含右端：loc["S01":"S02"] 含 S02，这是 pandas 的约定，不是 bug。',
        '筛选后直接 iloc 又按原位置理解：df 被过滤后索引不连续，iloc[1] 指的是「剩下数据里的第二行」，不是原表第 2 行。'
      ],
      confusions: [
        'loc 与 iloc：一个按标签（可能是字符串、日期），一个按整数位置，永远别混用同一个下标含义。',
        'df.loc[:, "x"] 与 df["x"]：前者显式说「所有行、x 列」，写法和结果都等价于后者，但可读性更好。'
      ],
      checklist: [
        '能说出 loc 和 iloc 各自的参数含义和切片是否含右端。',
        '能按业务主键取单行、取多行、取某个单元格。',
        '知道索引不连续时 iloc 会「跳着取」，需要时先 reset_index。'
      ],
      quiz: [
        {
          q: 'df 的索引是 ["S01","S02","S03"]，df.loc["S01":"S02"] 返回几行？',
          options: ['1 行', '2 行', '3 行', '报错'],
          answer: 1,
          explain: 'loc 的切片两端都包含，所以是 S01 和 S02 两行。iloc[0:2] 才是右端不含的写法。'
        },
        {
          q: 'df.iloc[0] 与 df.loc[0] 的区别是？',
          options: ['完全一样', 'iloc 取第 0 行位置，loc 取标签为 0 的那一行', 'loc 只能取列', 'iloc 只能取列'],
          answer: 1,
          explain: '如果索引恰好是 0..n-1 两者结果相同；一旦索引被改成样品号，loc[0] 会 KeyError，iloc[0] 照取第一行。'
        }
      ]
    },

    {
      id: 'k05',
      title: '条件筛选',
      concept: '用布尔 Series 当行索引筛选：单条件 df[df["x"] > 3]，多条件用 & | ~ 并给每个条件加括号，集合与区间用 isin / between。',
      explain: '布尔筛选是 pandas 最常用的操作，思路和 NumPy 的掩码完全一样：df["len"] > 12 得到一个 True/False 的 Series，把它塞进 df[...] 就只留下 True 的行。多条件必须用 &（与）、|（或）、~（非），不能用 and/or——因为 and 只能处理单个布尔值，遇到一整列会直接报「truth value is ambiguous」。每个条件外面的括号不能省，& 的优先级比比较运算符高，少了括号会先算错再比较。还有两个更好读的写法：isin 判断「属于某几个值之一」，between 判断「在闭区间内」，比连写两个 > < 清爽得多。',
      scenario: '质量管理要筛「长度在 12–13 mm 且等级为 A」的样品，用 df["len"].between(12, 13) & (df["quality"] == "A")；同一个值通常从配置里传进来，所以先写成变量再组合，比把数字硬编码在条件里好维护。',

      code: `import pandas as pd
df = pd.DataFrame({"len": [12.4, 11.8, 13.1], "q": ["A", "B", "A"]})
print(df[(df["len"] > 12) & (df["q"] == "A")]["len"].tolist())
print(int(df["q"].isin(["A", "B"]).sum()), int(df["len"].between(12, 13).sum()))`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：造一张两列的表：len 是长度，q 是等级。',
        '第 3 行：两个布尔 Series 用 & 组合（每个都加了括号），筛出长度大于 12 且等级为 A 的行，再取 len 列转列表。',
        '第 4 行：isin 判断「q 属于 A 或 B」，between 判断「len 落在 [12, 13] 闭区间」；bool 求和就是计数。'
      ],

      pitfalls: [
        '用 and / or 连接条件：报 ValueError: The truth value of a Series is ambiguous。必须用 & | ~。',
        '少了括号：df["a"] > 1 & df["b"] < 2 会先算 1 & df["b"]，结果莫名其妙。每个条件都要 ( )。',
        '筛选后直接改值：df[df["x"] > 3]["y"] = 0 在链式赋值下可能不生效（SettingWithCopyWarning），应该用 df.loc[mask, "y"] = 0。'
      ],
      confusions: [
        '& 与 and：前者逐元素做位运算，适合整列；后者是 Python 的短路逻辑，只接受单个布尔值。',
        'between(12, 13) 与 (12 < x < 13)：前者是闭区间含两端，后者是开区间，边界值会被丢掉。'
      ],
      checklist: [
        '能用布尔掩码筛行，并正确使用 & | ~ 与括号。',
        '会用 isin 和 between 写更易读的条件。',
        '知道链式赋值可能不生效，改值用 loc。'
      ],
      quiz: [
        {
          q: '筛选 a 列大于 1 且 b 列等于 "x" 的行，正确写法是？',
          options: [
            'df[df.a > 1 and df.b == "x"]',
            'df[(df.a > 1) & (df.b == "x")]',
            'df[df.a > 1 & df.b == "x"]',
            'df[(df.a > 1) or (df.b == "x")]'
          ],
          answer: 1,
          explain: 'and/or 不能作用于整列；& 的优先级高于比较，必须给每个条件加括号。选项 C 少了括号会算错。'
        },
        {
          q: 'df["x"].between(2, 5) 会保留哪些值？',
          options: ['2 < x < 5', '2 ≤ x ≤ 5', '2 ≤ x < 5', 'x = 2 或 x = 5'],
          answer: 1,
          explain: 'between 默认是闭区间，两端都包含；要开区间得传 inclusive="neither"。'
        }
      ]
    },

    {
      id: 'k06',
      title: '缺失值处理',
      concept: 'isna 找缺失、dropna 删行、fillna 填值；先算清楚缺多少、缺在哪列，再决定删还是填，不要默认删。',
      explain: '缺失值不是错误，是信息：一列缺 1% 和缺 60% 处理方式完全不同。第一步永远是量化——df.isna().sum() 看每列缺几个，df.isna().mean() 看缺失比例。然后才决策：如果缺失极少（比如几十行里 1 个）且这行其他字段很重要，删掉等于白扔数据；如果整行大部分字段都空，删了更干净。用 fillna 填充时要选有业务含义的值：数值列常用中位数（比均值抗极值），类别列常用 "unknown" 或众数，时间序列用前向填充 ffill。还有一个隐藏坑：pandas 里的 NaN 不等于它自己，判断缺失只能用 isna()，不能写 df["x"] == np.nan。',
      scenario: '一份 500 行的实验记录，width_um 缺了 3 行。这 3 行的 length、quality 都是好的，直接 dropna 会丢掉 3 条有效样本；用中位数填充，既能保留样本，也不会把均值拉偏。若换成一列缺 70% 的传感器读数，填充反而会造出假数据，这时更合理的是整列丢弃。',

      code: `import pandas as pd
df = pd.DataFrame({"w": [4.1, None, 3.9]})
print(int(df["w"].isna().sum()))
print(df["w"].fillna(df["w"].median()).tolist())
print(df.dropna().shape[0])`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：造一列带缺失的数据，None 会被自动转成 NaN。',
        '第 3 行：isna 得到布尔 Series，sum 就是缺失个数（True 当 1），int 转成干净的整数。',
        '第 4 行：用中位数 4.0 填充，tolist 后能看到中间那个位置已经变成 4.0。',
        '第 5 行：dropna 删掉含缺失的整行，只剩 2 行——这就是「删」的代价。'
      ],

      pitfalls: [
        '用 df["x"] == np.nan 判断缺失：永远返回 False（NaN 不等于任何值，包括自己），必须用 isna()。',
        '不填就直接 dropna()：在多列表格里，dropna 默认只要任意一列缺失就删整行，很容易一次删掉一半数据。想只按某几列判断要传 subset=["width"]。',
        'fillna 传字符串给数值列：列 dtype 会从 float 变成 object，后面 sum/mean 全失效。数值列要填数值。'
      ],
      confusions: [
        'dropna(how="any") 与 how="all"：前者只要有一个缺失就删，后者必须整行全空才删，默认是 any。',
        'fillna 与 interpolate：前者填固定值，后者按前后点做线性插值，适合有顺序的时间序列。'
      ],
      checklist: [
        '能用 isna().sum() 和 isna().mean() 量化缺失。',
        '能说出「删」和「填」各自的适用条件，而不是无脑 dropna。',
        '知道 NaN 不能用 == 比较，判断缺失只能用 isna。'
      ],
      quiz: [
        {
          q: '判断 DataFrame 里哪些位置是缺失值，应该用？',
          options: ['df == None', 'df.isna()', 'df == np.nan', 'df.empty'],
          answer: 1,
          explain: 'NaN 与任何值（包括自己）比较都是 False，所以只能用 isna()/notna()；df.empty 只表示整张表是否为空。'
        },
        {
          q: '一列数值缺 1%，且这行其他字段都完整，比较合理的做法是？',
          options: ['直接 dropna 删掉整行', '用中位数填充并保留这行', '把整列删掉', '把缺失改成 0 当作真实值'],
          answer: 1,
          explain: '缺失比例很低且其他字段有效时，删行会白扔数据；填 0 会引入假信号。中位数填充是稳妥选择。'
        }
      ]
    },

    {
      id: 'k07',
      title: '去重与排序',
      concept: 'duplicated 标记重复行、drop_duplicates 去重（可按列子集判断）、sort_values 按一列或多列排序。',
      explain: '重复记录是数据合并后的常见产物：两次导出拼在一起、join 时一对多放大。判断重复要先想清楚「什么算同一条」：整行完全相同是重复，还是同一个样品号只该保留一条？前者直接 drop_duplicates()，后者用 subset=["sample"] 指定判重列。sort_values 则是让数据可读的基础操作：单列排序传列名，多列排序传列表（先按第一列，相同时再按第二列），ascending 也可以传列表做到「一个升一个降」。注意 sort_values 默认返回新表，不改变原数据；要原地改得写 inplace=True 或者 df = df.sort_values(...)。',
      scenario: '合并了三个批次的检测记录，发现有 12 行完全重复（导出脚本跑了两遍）。先 duplicated().sum() 报出 12，再用 drop_duplicates() 去掉；接着按长度降序排，方便看最长的几根纤维是否有异常。',

      code: `import pandas as pd
df = pd.DataFrame({"id": ["S07", "S08", "S07"], "len": [9.8, 11.5, 9.8]})
print(int(df.duplicated().sum()))
print(df.drop_duplicates().shape[0])
print(df.sort_values("len", ascending=False)["id"].tolist())`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：造一张有重复 id 的表，最后一行和第一行完全相同。',
        '第 3 行：duplicated 从第二行开始标记「和前面某行重复」，sum 得到重复条数 1（保留第一条，只算多出来的）。',
        '第 4 行：drop_duplicates 保留首次出现的行，行数从 3 变成 2。',
        '第 5 行：按 len 降序排，id 顺序变成 S08、S07——排序只换顺序，不改变内容。'
      ],

      pitfalls: [
        '用 duplicated 的返回值当筛选条件搞反：df[df.duplicated()] 拿到的是「要删的那些」，而 df[~df.duplicated()] 才是去重后的表。',
        '忘了 subset：整行不同但业务主键相同的记录不会被删，需要 df.drop_duplicates(subset=["sample"])。',
        '以为 sort_values 会改原表：它默认返回新对象；写 df.sort_values(...) 而不接住返回值，等于什么都没做。'
      ],
      confusions: [
        'duplicated(keep="first") 与 keep=False：前者把「重复出现的后面几条」标 True，后者把所有参与重复的行都标 True（方便一次性看到全部重复项）。',
        'sort_values 与 sort_index：前者按某一列的值排，后者按行索引排，别用错。'
      ],
      checklist: [
        '能说清「整行重复」和「主键重复」的区别，并选对 subset。',
        '能用 duplicated().sum() 先报数，再决定怎么去重。',
        '知道 sort_values 默认不改原表，多列排序要传列表。'
      ],
      quiz: [
        {
          q: 'df 有 3 行，其中第 1、3 行完全相同，df.duplicated().sum() 是？',
          options: ['0', '1', '2', '3'],
          answer: 1,
          explain: 'duplicated 把「重复出现的后面那条」标为 True，第一条保留不计数，所以是 1。'
        },
        {
          q: '按 a 升序、a 相同时按 b 降序，写法是？',
          options: [
            'df.sort_values(["a", "b"])',
            'df.sort_values(["a", "b"], ascending=[True, False])',
            'df.sort_values(["a", "b"], ascending=False)',
            'df.sort_index(["a", "b"])'
          ],
          answer: 1,
          explain: '多列排序时 ascending 传列表，与列一一对应；只传一个 False 会让两列都降序。'
        }
      ]
    },

    {
      id: 'k08',
      title: '分组统计与合并',
      concept: 'groupby 按某列的值把行分成若干组，再用 agg 对每组算多个统计量；merge 按共同列把两张表拼起来，how 决定保留哪些行。',
      explain: '分组统计是「从明细到汇总」的核心动作：df.groupby("batch") 只是把数据切好，真正的计算发生在聚合函数上（size 计数、mean 均值、sum 求和）。agg 可以一次给出多个结果并命名，避免反复 groupby。merge 则是「横向拼表」：两张表有共同的键列，how="inner" 只留两边都有的，how="left" 保留左表全部（右表没有的填 NaN），how="right" 反过来，how="outer" 全都要。新手最常踩的坑是 merge 之后行数变多——那是键有重复导致一对多放大，不是 pandas 出错。做合并前先确认键在两边是否唯一。',
      scenario: '质检明细表要按批次出汇总：每批多少件、平均长度、A 级占比。用 groupby("batch").agg(...) 一次算完；再和批次信息表 merge，把「一批」「二批」的名字带上，导出给主管。',

      code: `import pandas as pd
df = pd.DataFrame({"b": ["A", "A", "B"], "len": [12.4, 11.8, 10.6]})
info = pd.DataFrame({"b": ["A", "B", "C"], "name": ["b1", "b2", "b3"]})
print(df.groupby("b")["len"].mean().round(2).to_dict())
print(df.merge(info, on="b", how="left").shape)
print(df.merge(info, on="b", how="right").shape)`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：明细表：两行 A、一行 B，各带一个长度值。',
        '第 3 行：批次信息表，键 b 唯一，还多了一个 C 批次。',
        '第 4 行：按 b 分组求均值，round(2) 后转 dict，得到 {"A": 12.1, "B": 10.6}。',
        '第 5 行：left merge 保留左表 3 行，形状 (3, 3)——每行都补上了批次名。',
        '第 6 行：right merge 以右表为准，多出的 C 批次也进来了，形状变成 (4, 3)，左表没有的部分是 NaN。'
      ],

      pitfalls: [
        'merge 后行数暴涨：说明键在某一侧不唯一（一对多），先用 df["key"].is_unique 检查。',
        '用 iterrows 遍历聚合结果：整行会被转成同一个 dtype，整数 n 变成 3.0，写进报告就成了笑话；要保留每列类型用 itertuples()。',
        'groupby 默认丢弃分组键并把它变成索引：想留成普通列要加 as_index=False 或 .reset_index()。',
        '用 size 和 count 混着算：size 数行数（含 NaN），count 只数非空值，缺数据时两者结果不同。'
      ],
      confusions: [
        'merge 与 concat：merge 按「键」横向对齐拼列，concat 按「行列方向」直接堆叠，不做键匹配。',
        'how="left" 与 how="inner"：前者保留左表所有行（匹配不到填 NaN），后者只保留两边都能匹配上的行。'
      ],
      checklist: [
        '能用 groupby + agg 一次算出「计数 + 均值」并命名结果列。',
        '能说清 inner / left / right / outer 四种连接各自保留哪些行。',
        '合并前会检查键是否唯一，避免行数被放大。'
      ],
      quiz: [
        {
          q: 'left merge 之后行数比左表多，最可能的原因是？',
          options: ['pandas 的 bug', '右表的键列有重复，一对多放大了行数', '左表索引不连续', '没有指定 how'],
          answer: 1,
          explain: 'merge 按匹配关系展开，右表同一个键出现两次，左表那一行就会被复制成两行。',
        },
        {
          q: 'df.groupby("batch").size() 与 .count() 的区别是？',
          options: [
            '完全一样',
            'size 数行数（含缺失），count 只数非空值',
            'size 只数非空值，count 数行数',
            'count 只能用于字符串列'
          ],
          answer: 1,
          explain: 'size 返回每组行数，与是否有缺失无关；count 是逐列统计非空值个数，有 NaN 时结果更小。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '读表体检',
      level: 1,
      background: '同事把一批纤维实验数据导出成 CSV 发给你，文件不大但字段不少。你还没开始分析，先要回答三个问题：多少行多少列、字段叫什么、样本编号长什么样。',
      goal: '用 read_csv 读入实验数据，输出形状、列名和前 3 个样本编号。',
      knowledge: ['k02', 'k03'],

      requirements: [
        '把下面的 CSV 原文写进代码，先写到 lab.csv 再用 pd.read_csv 读取（要显式写 encoding="utf-8"）',
        '形状用 df.shape 输出，列名用 list(df.columns) 输出',
        '前 3 个样本用 df.head(3) 取，输出 Python 列表的原始格式'
      ],
      input: `sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C`,
      expected: `shape: (9, 5)
columns: ['sample', 'batch', 'length_mm', 'width_um', 'quality']
前3个样本: ['S01', 'S02', 'S03']`,

      accept: {
        stdout: `shape: (9, 5)
columns: ['sample', 'batch', 'length_mm', 'width_um', 'quality']
前3个样本: ['S01', 'S02', 'S03']`,
        mustCode: ['read_csv', 'shape', 'columns', 'head'],
        forbidCode: [],
        minLines: 10,
        failTips: {
          mustCode: '读表四件事各对应一个 API：read_csv 读、shape 看形状、columns 看列名、head 看前几行。少哪个就补哪个。',
          stdout: '注意 shape 是元组写法 (9, 5)，列名和样本列表是 Python 列表的原始格式（单引号、逗号后一个空格），不要手动拼字符串。'
        }
      },

      hints: [
        '先把 CSV 原样放进三引号字符串，写文件 → read_csv 读回来，顺序别反。',
        '列名要用 list(df.columns)，直接 print(df.columns) 会输出成 Index 对象，格式不一样。',
        '前 3 个样本 = df.head(3)["sample"] 再 .tolist()，这样得到的是普通列表。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C"""
open("lab.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("lab.csv", encoding="utf-8")
print("shape:", df.shape)
print("columns:", list(df.columns))
print("前3个样本:", df.head(3)["sample"].tolist())`
    },

    {
      id: 't02',
      title: '双条件筛选',
      level: 2,
      background: '质检要求：长度不低于 12 mm 且等级为 A 的样品才是特级品。主管要一份名单，还要知道这批特级品的平均长度。',
      goal: '用布尔索引同时满足两个条件，输出命中条数、样本编号和平均长度。',
      knowledge: ['k05', 'k03'],

      requirements: [
        '两个条件必须用 & 组合，每个条件都要加括号；禁止 for 循环逐行判断',
        '命中条数用 len() 或 .shape[0]，样本用列表输出，平均长度保留 2 位小数',
        '输出格式严格为「命中条数: 3」「样本: [...]」「平均长度: 12.57」'
      ],
      input: '同 t01 的 lab.csv 数据（9 行，含 1 条重复与 1 个缺失）',
      expected: `命中条数: 3
样本: ['S01', 'S03', 'S06']
平均长度: 12.57`,

      accept: {
        stdout: `命中条数: 3
样本: ['S01', 'S03', 'S06']
平均长度: 12.57`,
        mustCode: ['read_csv', '&', 'mean'],
        forbidCode: ['for '],
        minLines: 12,
        failTips: {
          mustCode: '这道题考的是布尔索引：& 组合条件，.mean() 算均值。用 for 循环过滤就失去意义了。',
          forbidCode: '一旦出现 for，说明你还在用 Python 列表的思路处理表格；pandas 里一个布尔表达式就够了。',
          stdout: '顺序和数量都要对：S07 是 C 级不进结果，S05 长度够但 width 缺失不影响筛选。列表格式是单引号。'
        }
      },

      hints: [
        '先把两个条件分别写成布尔 Series，各自加括号，再用 & 连起来。',
        '(df["length_mm"] >= 12) & (df["quality"] == "A") 这个组合直接塞进 df[...] 就能筛行。',
        '命中之后：len(hit) 是条数，hit["sample"].tolist() 是名单，round(hit["length_mm"].mean(), 2) 是均值。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C"""
open("lab.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("lab.csv", encoding="utf-8")
hit = df[(df["length_mm"] >= 12) & (df["quality"] == "A")]
print("命中条数:", len(hit))
print("样本:", hit["sample"].tolist())
print("平均长度:", round(hit["length_mm"].mean(), 2))`
    },

    {
      id: 't03',
      title: '缺失值：先算代价，再决定填还是删',
      level: 2,
      background: 'width_um 那一列有空值。直接 dropna 会连带丢掉那一行里完好的长度和等级信息，但保留空值又会让后续均值算不出来。你要把两种做法的代价都量化出来。',
      goal: '统计缺失数量，比较 dropna 与 fillna 后的行数，再用中位数填充并复算均值。',
      knowledge: ['k06', 'k03'],

      requirements: [
        '用 isna().sum() 统计缺失数，用 len(df.dropna()) 和 len(df.fillna(...)) 比较行数',
        '填充值用该列的中位数，必须真的调用 fillna',
        '填充后的均值保留 4 位小数（对比填充前的 3.9125 差多少）'
      ],
      input: '同 t01 的 lab.csv 数据，其中 S05 的 width_um 为空',
      expected: `缺失数: 1
dropna 后行数: 8
fillna 后行数: 9
填充值: 3.95
填充后均值: 3.9167`,

      accept: {
        stdout: `缺失数: 1
dropna 后行数: 8
fillna 后行数: 9
填充值: 3.95
填充后均值: 3.9167`,
        mustCode: ['isna', 'dropna', 'fillna', 'median'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '四个 API 各考一件事：isna 定位缺失、dropna 算代价、median 取填充值、fillna 执行填充。缺哪个就说明那一步没做。',
          stdout: '填充值是 8 个有效值的中位数 3.95；填充后均值是 3.9167，注意它和填充前的 3.9125 不一样——填进去的 3.95 把均值抬高了一点。'
        }
      },

      hints: [
        '先只做统计：isna().sum() 看缺几个，dropna() 看会少几行，两个数字放一起就有决策依据了。',
        '中位数用 df["width_um"].median()，它默认跳过 NaN，不需要先删除缺失行。',
        '填充后重新求均值，用 round(..., 4) 输出；fillna 返回新表，原表不会变。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C"""
open("lab.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("lab.csv", encoding="utf-8")
fill_value = df["width_um"].median()
print("缺失数:", int(df["width_um"].isna().sum()))
print("dropna 后行数:", len(df.dropna()))
print("fillna 后行数:", len(df.fillna({"width_um": fill_value})))
print("填充值:", round(fill_value, 2))
print("填充后均值:", round(df["width_um"].fillna(fill_value).mean(), 4))`
    },

    {
      id: 't04',
      title: '重复记录审计',
      level: 1,
      background: '这份 CSV 是两次导出拼接而成的，里面混进了完全相同的行。直接去重之前，主管想知道：到底重复了几条、是哪几个样品。',
      goal: '统计整行重复的条数，去重后报告行数，并找出是哪几个样品被重复记录了。',
      knowledge: ['k07', 'k01'],

      requirements: [
        '用 duplicated().sum() 统计重复条数，用 drop_duplicates() 去重',
        '输出重复条数、去重后行数、重复涉及的样品编号（列表，去重并排序）',
        '不要用 for 循环逐行比对'
      ],
      input: '同 t01 的 lab.csv 数据，其中 S07 那条记录出现了两次',
      expected: `重复条数: 1
去重后行数: 8
重复的样本: ['S07']`,

      accept: {
        stdout: `重复条数: 1
去重后行数: 8
重复的样本: ['S07']`,
        mustCode: ['duplicated', 'drop_duplicates'],
        forbidCode: ['for '],
        minLines: 10,
        failTips: {
          mustCode: 'duplicated 负责「标出来」，drop_duplicates 负责「去掉」，题目要你两个都用到。',
          forbidCode: '不需要循环比较，pandas 有现成的重复检测。',
          stdout: '注意「重复条数」是 1 不是 2：duplicated 默认保留第一条，只把多出来的那条算作重复。'
        }
      },

      hints: [
        '先报数再去重：df.duplicated().sum() 给出的是「多出来的条数」。',
        '想看清楚是哪几行重复，用 df[df.duplicated(keep=False)] 把参与重复的行都取出来。',
        '样品编号用 set() 去重再 sorted() 排序，转成列表后打印。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C"""
open("lab.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("lab.csv", encoding="utf-8")
dup_rows = df[df.duplicated(keep=False)]
print("重复条数:", int(df.duplicated().sum()))
print("去重后行数:", len(df.drop_duplicates()))
print("重复的样本:", sorted(set(dup_rows["sample"])))`
    },

    {
      id: 't05',
      title: '按批次分组统计',
      level: 2,
      background: '领导不看明细，只看每个批次的表现：一批多少件、平均长度多少。手工筛选三次等于把 groupby 重新发明一遍，而且改数据就得重写。',
      goal: '去重后按 batch 分组，统计每组的样本数和平均长度，按批次名排序逐行输出。',
      knowledge: ['k08', 'k07'],

      requirements: [
        '先 drop_duplicates() 再去分组（重复行会污染计数）',
        '用 groupby + agg 一次算出 n 和 mean_length，不要写三次筛选',
        '每行格式固定为「A: n=3, mean=12.43」，均值保留 2 位小数'
      ],
      input: '同 t01 的 lab.csv 数据（先去重，A/B 各 3 条，C 2 条）',
      expected: `A: n=3, mean=12.43
B: n=3, mean=11.90
C: n=2, mean=10.65`,

      accept: {
        stdout: `A: n=3, mean=12.43
B: n=3, mean=11.90
C: n=2, mean=10.65`,
        mustCode: ['groupby', 'agg', 'drop_duplicates'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '必须真的用 groupby + agg 一次算出两列；三次布尔筛选拼出来的结果不算。',
          stdout: '注意 B 的均值是 11.90 而不是 11.9（保留两位），C 去重后只有 2 条——如果 C 是 3，说明你忘了先去重。'
        }
      },

      hints: [
        '先想清楚：重复行会让 C 批次变成 3 条，所以第一步是去重。',
        '命名聚合：agg(n=("sample", "size"), mean_length=("length_mm", "mean"))，一次得到两列。',
        '遍历用 itertuples() 而不是 iterrows()：后者会把整行转成浮点，n 会变成 3.0；输出时用 f"{mean_length:.2f}" 控制小数位。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C"""
open("lab.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("lab.csv", encoding="utf-8")
df = df.drop_duplicates()
g = df.groupby("batch").agg(n=("sample", "size"), mean_length=("length_mm", "mean"))
for batch, n, mean_length in g.itertuples():
    print(f"{batch}: n={n}, mean={mean_length:.2f}")`
    },

    {
      id: 't06',
      title: '综合：读 → 洗 → 分组 → 导出',
      level: 3,
      background: '周报要一张按批次汇总的表：每批样本数、平均长度、A 级占比，还要把结果导出成 CSV 交给下游系统。原始数据有重复行和一个缺失值，两步都得处理，顺序不能乱。',
      goal: '完成一条完整的流水线：读入 → 去重 → 填充 → 分组聚合 → 导出 CSV → 打印汇总。',
      knowledge: ['k02', 'k06', 'k07', 'k08'],

      requirements: [
        '清洗顺序固定：先 drop_duplicates()，再用 width_um 的中位数 fillna',
        '用 groupby + agg 一次算出 n、mean_length、a_rate（A 级占比）',
        '用 to_csv("report.csv", index=False) 导出，并打印导出的行数（含表头）'
      ],
      input: '同 t01 的 lab.csv 数据（9 行 / 1 重复 / 1 缺失）',
      expected: `A n=3 mean=12.43 a_rate=0.67
B n=3 mean=11.90 a_rate=0.33
C n=2 mean=10.65 a_rate=0.00
导出文件行数(含表头): 4`,

      accept: {
        stdout: `A n=3 mean=12.43 a_rate=0.67
B n=3 mean=11.90 a_rate=0.33
C n=2 mean=10.65 a_rate=0.00
导出文件行数(含表头): 4`,
        mustCode: ['read_csv', 'drop_duplicates', 'fillna', 'groupby', 'to_csv'],
        forbidCode: [],
        minLines: 15,
        failTips: {
          mustCode: '这条流水线的每一步都要留下痕迹：read_csv、drop_duplicates、fillna、groupby、to_csv，缺哪步就补哪步。',
          stdout: '三个数字互相印证：C 只有 2 条说明去重生效；a_rate 用 (s == "A").mean() 得到比例而不是条数；导出 3 行数据 + 1 行表头 = 4。'
        }
      },

      hints: [
        '顺序很关键：先去重再填缺失，否则重复行会影响中位数的计算。',
        'a_rate 用 agg 里的 lambda：a_rate=("quality", lambda s: (s == "A").mean())。',
        '导出后想验证文件对不对，直接重新 open 读回来数行数，比肉眼看可靠。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,quality
S01,A,12.4,4.1,A
S02,A,11.8,3.9,B
S03,A,13.1,4.4,A
S04,B,10.6,3.7,C
S05,B,12.9,,B
S06,B,12.2,4.2,A
S07,C,9.8,3.5,C
S08,C,11.5,4.0,B
S07,C,9.8,3.5,C"""
open("lab.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("lab.csv", encoding="utf-8")
df = df.drop_duplicates()
df["width_um"] = df["width_um"].fillna(df["width_um"].median())
g = df.groupby("batch").agg(n=("sample", "size"), mean_length=("length_mm", "mean"), a_rate=("quality", lambda s: (s == "A").mean()))
for batch, n, mean_length, a_rate in g.itertuples():
    print(f"{batch} n={n} mean={mean_length:.2f} a_rate={a_rate:.2f}")
g.to_csv("report.csv", index=False)
print("导出文件行数(含表头):", len(open("report.csv", encoding="utf-8").read().splitlines()))`
    }
  ]
};

// 本文件对应专题「pandas 数据分析」（stage 1 · data/topic-03.js）：8 个知识点、6 个实践任务。
