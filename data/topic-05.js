// data/topic-05.js —— 专题 5：完整数据分析项目（木纤维实验数据分析系统）
// 6 个项目阶段 + 6 个里程碑；所有示例与参考答案均在 pandas 3.x / matplotlib 3.11 与 Pyodide 内置版本上跑通。
window.CONTENT = window.CONTENT || {};

window.CONTENT['data-project'] = {
  id: 'data-project',
  title: '数据分析小项目',
  subtitle: '从一份原始 CSV 到一份能交给别人的结论：需求拆解、体检、清洗、统计、图表、交付，一条流水线走完。',

  why: '前面四个专题都是单项技能：读表、筛选、画图。真实工作里没人给你「请做一次 groupby」，给的是「这批纤维的强度到底稳不稳，下周要不要改工艺」。你要自己决定先看什么、脏数据怎么处理、用哪张图说服人、结论怎么写才不会被追问。项目能力就是把这些零散技能串成一条别人能复现的流水线。',
  role: '阶段 1 的收口。它把 Python 核心、NumPy、pandas、Matplotlib 全部用一遍，产出的「读 → 洗 → 算 → 画 → 写」流程，后面做模型评估、论文实验、工业质检报告时可以直接照搬。',
  prereq: '能独立完成 pandas 的读写、筛选、缺失值、分组，能用 Matplotlib 画出带四件套的图，知道什么是均值、标准差、分位数。',
  outcome: '拿到一份陌生数据，能在半小时内交付：一份体检报告（规模/缺失/异常）、一套有理由的清洗方案、一张分组统计表、四张图、以及一段带数字的结论；还能把这些写成保存到磁盘的脚本和文件。',

  knowledge: [
    {
      id: 'k01',
      title: '项目拆解：六步流水线',
      concept: '任何数据分析项目都可以拆成六步：需求 → 体检 → 清洗 → 统计 → 图表 → 结论，每一步都有明确的输入输出。',
      explain: '新手拿到数据就急着画图，画完发现异常值把坐标轴撑爆了，又回头重新来。有经验的顺序是先想清楚「要回答什么问题」，再体检数据能不能回答，然后清洗到可信，再做统计和图表，最后写结论。这六步的价值在于每一步都能单独交付、单独被打断：体检报告可以发给同事看，清洗方案可以让人评审，图表可以单独放进周报。拆解还有一个好处：一旦结论被质疑，你能精确回溯是哪一步出的问题——是数据缺失没处理，还是统计口径变了，还是图画错了。',
      scenario: '主管问「A 工艺是不是比 B 工艺强」。你不能直接画柱状图，得先确认两批样本量是否相当、有没有异常值、强度指标是否同一批设备测的——这些都在体检和清洗阶段解决。',

      code: `import pandas as pd
df = pd.DataFrame({"len": [12.4, 11.8, 13.1], "defect": [0, 0, 1]})
print("体检:", df.shape, int(df.isna().sum().sum()))
print("清洗:", len(df.drop_duplicates()), "结论:", round(df["len"].mean(), 2))`,
      codeWalk: [
        '第 1 行：导入 pandas，模拟项目里的数据层。',
        '第 2 行：造一张只有三行的迷你表，代表「原始数据」。',
        '第 3 行：体检——形状说明规模，缺失总数说明还要不要清洗，一行就能判断数据能不能直接用。',
        '第 4 行：清洗（去重）后算均值，这就是从脏数据到结论的最短链路，真实项目只是把每一步展开。'
      ],

      pitfalls: [
        '跳过体检直接画图：坐标轴被异常值撑爆、空值把均值变成 NaN，图画出来才发现要重做。',
        '先定结论再找数据：只挑支持自己观点的样本，这不是分析，是包装。',
        '六步只做一半就交付：没有清洗结论就没有可信度，没有结论数字别人没法引用。'
      ],
      confusions: [
        '「数据清洗」与「数据变换」：清洗是把错的改成对的（缺失、重复、越界），变换是把对的改成可用的（归一化、编码），顺序不能反。',
        '「分析结论」与「描述现象」：前者回答「所以我们要做什么」，后者只是把数字重说一遍。'
      ],
      checklist: [
        '能对着一个模糊需求写出六步计划，并说清每步的输入输出。',
        '知道体检和清洗必须发生在统计和画图之前。',
        '能解释为什么结论必须能回溯到某一步的数据处理。'
      ],
      quiz: [
        {
          q: '拿到一份陌生 CSV，第一步应该做什么？',
          options: ['直接画散点图看趋势', '先体检：形状、字段、缺失、异常', '先做 groupby 汇总', '先写结论再找证据'],
          answer: 1,
          explain: '体检决定后面所有步骤怎么做；不体检就画图，异常值和空值会让你返工。'
        },
        {
          q: '六步流水线里，「清洗」的输入和输出分别是什么？',
          options: [
            '原始数据 → 干净的、口径统一的数据',
            '需求 → 分析计划',
            '干净数据 → 图表',
            '结论 → 报告'
          ],
          answer: 0,
          explain: '清洗的产物必须是「可信的数据」，后面的统计和图表都建立在它上面。'
        }
      ]
    },

    {
      id: 'k02',
      title: '数据体检',
      concept: '体检看三件事：规模（shape）、字段与类型（dtypes）、缺失与异常概览（isna / describe / 极值）。',
      explain: '体检就像入职体检：不是治病，是先知道哪里可能有病。shape 告诉你样本够不够（12 行和 12000 行能做的分析完全不同）；dtypes 告诉你哪些列「看起来是数字其实是字符串」（一旦是 object，sum/mean 就全废）；isna().sum() 告诉你哪列缺、缺多少；describe() 和极值告诉你有没有明显越界的值（长度 45mm 的纤维、温度 9999）。体检做完，你应该能说出「这份数据能回答什么问题、不能回答什么问题」。这一步的输出最好是一段文字，发给同事就能看懂。',
      scenario: '接手纤维实验数据，体检发现：12 行 7 列、width_um 缺 1 条、length_mm 最大 45.0（其余都在 10~13）。三个发现直接决定了后面的三步：按批次填缺失、用 IQR 处理异常、样本量小所以不做复杂建模。',

      code: `import pandas as pd
df = pd.DataFrame({"a": [1.0, 2.0, None], "b": ["x", "y", "z"]})
print(df.shape, df.isna().sum().to_dict())
print(df.describe().loc["mean"].round(2).to_dict())`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：造一张带缺失的小表，一列数值一列文本。',
        '第 3 行：形状 (3, 2) 说明规模，isna().sum() 给出每列缺失数 {"a": 1, "b": 0}。',
        '第 4 行：describe 只统计数值列，取 mean 行看到 a 的均值 1.5——b 是文本列被自动跳过了，这正是要留意的点。'
      ],

      pitfalls: [
        '只看 shape 不看缺失：12 行里缺 3 行，等于有效样本只剩 9 行，结论强度差很多。',
        '用 df.info() 的输出当报告：它是给开发看的结构信息，不是给同事看的体检结论，要自己总结成两三句话。',
        '忽略极值：describe 的 max 如果远离 75% 分位数，基本可以确定有异常值，先别急着算均值。'
      ],
      confusions: [
        '缺失数量与缺失比例：12 行缺 1 条是 8%，看起来少；但如果只有 3 列有效，缺的就是关键字段。',
        'describe() 与 value_counts()：前者看数值分布，后者看类别分布，类别列的体检要用后者。'
      ],
      checklist: [
        '能对任何一张表输出「规模 / 缺失 / 极值」三行体检结论。',
        '知道 dtypes 里出现 object 意味着什么，会去查是哪一列。',
        '能从 describe 的 max 看出异常值的存在。'
      ],
      quiz: [
        {
          q: '体检时发现某一列 dtype 是 object，最应该担心什么？',
          options: [
            '这列存了中文',
            '这列可能混进了非数字字符，数值运算会失效',
            '这列一定全是缺失值',
            'pandas 版本太旧'
          ],
          answer: 1,
          explain: 'object 说明这列是 Python 对象，常见的坑是「12.4」里混了一个「未知」，整列就不能求和了。'
        },
        {
          q: 'describe() 的 max 远大于 75% 分位数，说明什么？',
          options: ['数据完全正常', '很可能存在异常值，需要先处理再算均值', '这列一定是类别型', '样本量太少'],
          answer: 1,
          explain: '极值远离主体分布是异常值的典型信号；不处理会直接把均值拉偏。'
        }
      ]
    },

    {
      id: 'k03',
      title: '异常值识别：3σ / IQR / 业务规则',
      concept: '3σ 假设数据近似正态，超过均值 ±3 倍标准差算异常；IQR 用四分位距离（1.5 倍）不依赖正态假设；业务规则用「物理上不可能」的边界兜底。',
      explain: '三种方法回答的是不同问题。3σ 最直观，但均值和标准差本身就被异常值污染——一个 45mm 的样本能把标准差撑大，结果反而「检测不出」它自己，所以小样本别用。IQR 用中位数体系，25% 和 75% 分位点不受极值影响，一两个离群点不会让边界失效，是数据科学里的默认选择。业务规则是最后一道闸：长度不可能是负数、温度不会到 9999、强度不会超过材料理论上限——这类值不用统计方法，直接按规则筛。实战顺序通常是：先业务规则（明显错的直接标出来），再 IQR（统计意义上的离群），最后看 3σ（如果你确定数据近似正态）。判断出异常之后还要想清楚是删、是修、还是保留并标注，这个决定要写进报告。',
      scenario: '12 根纤维的长度里有一根 45mm，其余都在 10~13。IQR 算出上界 14.79，45 直接越界；而 3σ 因为标准差被它撑到 10 以上，反而算不出它是异常。这就是小样本必须用 IQR 的原因。',

      code: `import pandas as pd
s = pd.Series([10.2, 11.5, 12.4, 12.9, 45.0])
q1, q3 = s.quantile(0.25), s.quantile(0.75)
iqr = q3 - q1
print(round(q1, 2), round(q3, 2), round(iqr, 2))
print(s[(s < q1 - 1.5 * iqr) | (s > q3 + 1.5 * iqr)].tolist())`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：一组带极端值的数据，最后一个 45.0 是明显的离群点。',
        '第 3 行：用 25% / 75% 分位数算 Q1、Q3，它们只和位置有关，不受 45 影响。',
        '第 4 行：IQR = Q3 - Q1，衡量中间 50% 数据的跨度，是后面边界的尺子。',
        '第 5 行：打印三个统计量，看到 11.5 / 12.9 / 1.4。',
        '第 6 行：1.5 倍 IQR 之外判为异常，| 连接两侧条件，结果只有 [45.0]。'
      ],

      pitfalls: [
        '小样本用 3σ：均值和方法都被异常值污染，n<30 时几乎失效，优先用 IQR。',
        '把异常值一律删掉：45mm 可能是真实的长纤维，也可能是录入时多打了一个 0，删之前先确认来源。',
        '只在全表上算 IQR：不同批次的正常范围本来就不同，按批次分组算更合理。'
      ],
      confusions: [
        '3σ 与 IQR：前者假设正态且对极值敏感，后者基于分位数、抗极值，实战默认用 IQR。',
        '异常值（outlier）与错误值（error）：异常只是「少见」，错误是「不可能」，后者必须改，前者要判断。'
      ],
      checklist: [
        '能说出 3σ 和 IQR 各自的前提条件，以及为什么小样本别用 3σ。',
        '能用 quantile 手写 IQR 边界并筛出异常值。',
        '能区分「少见但真实」和「明显录错」两类异常。'
      ],
      quiz: [
        {
          q: '只有 12 行数据时，检测异常值优先用哪种方法？',
          options: ['3σ', 'IQR', '取最大值当异常', '都不用'],
          answer: 1,
          explain: '样本太小时均值和标准差都被极值影响，3σ 会失效；IQR 基于分位数，不受极值拖累。'
        },
        {
          q: 'IQR 判定异常值的边界是？',
          options: ['Q1 和 Q3 之外', 'Q1 - 1.5×IQR 到 Q3 + 1.5×IQR 之外', '均值 ± 1 倍标准差之外', '超过最大值'],
          answer: 1,
          explain: '标准做法是 1.5 倍 IQR（更严格可用 3 倍）。边界之外的点判为离群。'
        }
      ]
    },

    {
      id: 'k04',
      title: '描述统计：均值、标准差、分位数、偏度',
      concept: '均值给中心、标准差给离散度、分位数给分布形状、偏度给不对称方向；四个一起看才不会被单个数字骗。',
      explain: '均值是最容易被误用的指标：它把每个点的信息压成一个数，也把异常值的影响放大。标准差告诉你数据有多散，但同样怕极值。分位数（25/50/75）不依赖分布假设，中位数比均值更抗极值，所以报告里最好两个都给。偏度描述分布往哪边拖尾：偏度 > 0 是右偏（少数很大的值把尾巴拉到右边），这对纤维长度、收入、房价这类数据很常见。四个指标合起来的读法是：「均值 18.4 但中位数 12.4、偏度 2.2」——立刻能判断出这是被一个极大值拉高的右偏分布，而不是「平均每根 18mm」。',
      scenario: '汇报纤维长度时，如果只说「平均 18.4mm」，听的人会以为是常态；补一句「中位数 12.4mm、偏度 2.2，均值被一根 45mm 的样本拉高」，结论立刻可信。',

      code: `import pandas as pd
s = pd.Series([10.2, 11.5, 12.4, 12.9, 45.0])
print(round(s.mean(), 2), round(s.std(), 2), round(s.skew(), 2))
print(s.quantile([0.25, 0.5, 0.75]).round(2).tolist())`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：同一组带极端值的数据。',
        '第 3 行：一次打印均值、标准差、偏度：标准差 15 量级，说明离散度被那个 45 撑大了，偏度为正表示右偏。',
        '第 4 行：三个分位数一起看，中位数 12.4 与均值差了一大截，这就是「均值不可单独汇报」的证据。'
      ],

      pitfalls: [
        '只报均值不报中位数：右偏数据里均值会被少数极值拉高，读者会误解「典型值」。',
        '把标准差当「误差」：它衡量的是数据分布，不是测量误差，两者含义完全不同。',
        '用 describe 的 25%/75% 当业务阈值：分位数只是统计描述，业务阈值要结合工艺规范。'
      ],
      confusions: [
        '总体标准差与样本标准差：pandas 默认 ddof=1（样本），numpy 默认 ddof=0（总体），同一批数据两边结果略有差异。',
        '偏度与峰度：偏度说「往哪边歪」，峰度说「尾巴多厚」，报告里别混着解释。'
      ],
      checklist: [
        '能在一次输出里同时给出均值、标准差、中位数、偏度。',
        '能看出「均值远大于中位数 + 偏度为正」意味着右偏。',
        '知道 pandas 与 numpy 的标准差默认分母不同。'
      ],
      quiz: [
        {
          q: '均值 18.4、中位数 12.4、偏度 2.2，最合理的解读是？',
          options: ['数据集中在 18 附近', '分布右偏，均值被少数大值拉高', '数据有两组峰', '标准差为 0'],
          answer: 1,
          explain: '均值明显大于中位数、偏度为正，是典型右偏分布，典型值应该看中位数。'
        },
        {
          q: 'pandas 的 s.std() 与 numpy 的 np.std(s) 结果为什么可能不同？',
          options: [
            'pandas 算错了',
            'pandas 默认样本标准差（n-1），numpy 默认总体标准差（n）',
            'pandas 会先去掉异常值',
            '两者永远相同'
          ],
          answer: 1,
          explain: 'ddof 默认值不同：pandas 用 ddof=1，numpy 用 ddof=0，小样本时差异明显。'
        }
      ]
    },

    {
      id: 'k05',
      title: '图表选型：四种目的，四种图',
      concept: '看分布用直方图、比组间用箱线图、看关系用散点、看趋势用折线；图型由「你要回答的问题」决定，不由审美决定。',
      explain: '一张图只回答一个问题。想知道「长度整体长什么样」，用直方图看形状和双峰；想知道「A/B/C 三批谁更稳」，用箱线图并排比中位数和离散度；想知道「长度和强度是不是一起涨」，用散点看关系和相关；想知道「强度随温度怎么变」，用折线看趋势。错配的代价很大：用柱状图看分布会丢掉形状，用折线画无序类别会暗示一个不存在的趋势，用饼图比较 8 个类别基本没法读。项目报告里常见的四联图就是按这四个问题排的，一张 2×2 的画布讲完整个实验。',
      scenario: '木纤维项目最后要一张 2×2 的图：左上长度分布（直方图）、右上三批长度对比（箱线图）、左下长度与强度关系（散点）、右下强度随温度变化（折线）。四个问题，四种图，一页讲完。',

      code: `import matplotlib.pyplot as plt
data = [10.2, 11.5, 12.4, 12.9, 45.0]
fig, axes = plt.subplots(1, 2, figsize=(6, 2.5))
axes[0].hist(data, bins=5)
axes[1].boxplot(data)
print(len(fig.axes), len(axes[0].patches))`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：同一组数据，用两种图回答两个不同的问题。',
        '第 3 行：1 行 2 列的子图，左边看分布、右边看离散与离群。',
        '第 4 行：直方图把数据切成 5 个区间，能看出「绝大多数挤在左边、右边有一根孤立的」。',
        '第 5 行：箱线图把同一批数据压成箱体，离群点单独画出来。',
        '第 6 行：打印子图数和直方图柱子数，确认两张图都画出来了。'
      ],

      pitfalls: [
        '用柱状图看分布：柱子之间有空隙，会被误读成类别对比，分布形状也看不出来。',
        '对无序类别用折线：暗示了并不存在的趋势，读者会以为「A 到 B 在增长」。',
        '一张图塞四个变量：读者不知道该看哪里，拆成两张图反而更清楚。'
      ],
      confusions: [
        '直方图与柱状图：前者区间连续、由数据切分，后者类别离散、由你给定。',
        '箱线图与散点图：前者压缩分布便于多组比较，后者保留每个点便于看关系和密度。'
      ],
      checklist: [
        '能对「分布 / 对比 / 关系 / 趋势」四类问题各选一种图。',
        '能说出箱线图相比直方图在「多组比较」上的优势。',
        '知道 2×2 四联图适合放在报告里一页讲完。'
      ],
      quiz: [
        {
          q: '想比较 A/B/C 三个批次的长度谁更稳定，最合适的图是？',
          options: ['三张直方图叠在一起', '一张箱线图并排放三组', '一张折线图', '一张饼图'],
          answer: 1,
          explain: '箱线图就是为多组离散度对比设计的，中位线和箱体长度一眼可比。'
        },
        {
          q: '「强度随温度怎么变化」应该用哪种图？',
          options: ['折线图', '饼图', '直方图', '堆叠柱状图'],
          answer: 0,
          explain: '温度是有序的连续变量，趋势用折线；直方图看的是分布，不是趋势。'
        }
      ]
    },

    {
      id: 'k06',
      title: '结论与交付：导出文件，留下能复现的证据',
      concept: '交付物至少三样：一份导出的汇总 CSV、一张保存到磁盘的图、一段带具体数字的结论；外加一段能重跑的脚本。',
      explain: '分析的终点不是「屏幕上有个图」，而是「别人拿到文件能继续用」。导出的 CSV 要带表头、不带索引（index=False），列名要能直接看懂；图片要指定 dpi（120~300），文件名说明内容；结论段落必须带数字，且数字能从交付文件里对上——「A 批次强度最高，38.87 MPa」比「A 批次表现较好」有用一百倍。最后，把整个流程写成脚本：读哪个文件、怎么清洗、按什么分组、输出到哪。这样下周数据更新，改一个文件名就能重跑，而不是重新点一遍。可复现是分析可信度的前提。',
      scenario: '周报要提交三样东西：report.csv（按批次汇总）、report.png（2×2 四联图）、以及正文里一段两行的结论。下周新数据来了，跑一遍脚本就能更新全部三个文件。',

      code: `import pandas as pd
df = pd.DataFrame({"batch": ["A", "A", "B"], "strength": [38.2, 36.9, 31.2]})
g = df.groupby("batch")["strength"].mean().round(2)
g.to_csv("summary.csv")
print(g.to_dict(), open("summary.csv", encoding="utf-8").read().splitlines())`,
      codeWalk: [
        '第 1 行：导入 pandas。',
        '第 2 行：准备一份能算出结论的迷你明细表。',
        '第 3 行：分组求均值并保留两位，这一步的产物就是结论里的数字来源。',
        '第 4 行：to_csv 落盘；不写 index=False 的话会多出一列无名索引，下游读的时候很难看。',
        '第 5 行：同时打印内存结果和文件内容，确认「算出来的」和「存下去的」一致——这是交付前最便宜的一次自检。'
      ],

      pitfalls: [
        'to_csv 不加 index=False：下游多出一列 Unnamed: 0，每次都要手动删。',
        '结论只有形容词没有数字：「效果不错」无法被验证，也无法被引用。',
        '脚本里写死文件路径和参数：换台机器就跑不了，路径应该集中成变量。'
      ],
      confusions: [
        'to_csv 与 to_excel：前者纯文本、通用、可 diff；后者保留格式但需要额外依赖，交付给下游优先 CSV。',
        '结论与建议：结论是「数据说明了什么」，建议是「所以我们应该做什么」，报告里分开写更专业。'
      ],
      checklist: [
        '能导出带表头、不带索引的 CSV 并验证行数。',
        '能把图保存成指定 dpi 的 PNG 并确认文件非空。',
        '能写出带具体数字、能从文件里核对上的结论。'
      ],
      quiz: [
        {
          q: '导出汇总表给下游系统，to_csv 最该加的参数是？',
          options: ['index=False', 'sep=";"', 'header=False', 'encoding="gbk"'],
          answer: 0,
          explain: '不加 index=False 会多出一列无名索引，下游每次都要处理；表头要保留，编码建议 utf-8。'
        },
        {
          q: '一段合格的结论应该包含什么？',
          options: [
            '形容词，比如「效果不错」',
            '具体数字，并能在交付文件里核对上',
            '所有原始数据',
            '完整的代码'
          ],
          answer: 1,
          explain: '结论要可引用、可核对；没有数字的结论没法验证，也没法写进决策材料。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '数据体检报告',
      level: 1,
      background: '木纤维实验刚做完第一批，数据导成了一份 CSV。在动手清洗之前，先出一份体检报告：多少行多少列、有哪些字段、哪里缺数据、长度范围是否合理。',
      goal: '读入 fiber.csv，输出规模、字段、缺失概览和长度极值。',
      knowledge: ['k02', 'k01'],

      requirements: [
        '把下面的 CSV 原文写进代码，先写到 fiber.csv 再用 pd.read_csv 读入（显式写 encoding="utf-8"）',
        '缺失概览只列出有缺失的列，格式为「列名=条数」，用 ", " 连接',
        '长度范围用 min 和 max，中间用 " ~ " 连接'
      ],
      input: `sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0`,
      expected: `shape: (12, 7)
columns: ['sample', 'batch', 'length_mm', 'width_um', 'strength_mpa', 'temp_c', 'defect']
缺失: width_um=1
length 范围: 10.2 ~ 45.0`,

      accept: {
        stdout: `shape: (12, 7)
columns: ['sample', 'batch', 'length_mm', 'width_um', 'strength_mpa', 'temp_c', 'defect']
缺失: width_um=1
length 范围: 10.2 ~ 45.0`,
        mustCode: ['read_csv', 'shape', 'isna', 'columns'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '体检四件套各对应一个 API：read_csv 读入、shape 看规模、columns 看字段、isna 找缺失。少一个就说明那一步没做。',
          stdout: '缺失那一行只列有缺失的列（width_um=1），不要把所有列都打出来；长度范围用 min() 和 max()，不要手写数字。'
        }
      },

      hints: [
        '先读进来再谈别的：写文件 → read_csv → 打印 shape，三步确认数据没读错。',
        '缺失概览可以这样算：miss = df.isna().sum()，再筛出 miss > 0 的项。',
        '要打出「width_um=1」这种格式，用 ", ".join(f"{k}={v}" for k, v in ...)；极值用 df["length_mm"].min()/max()。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0"""
open("fiber.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("fiber.csv", encoding="utf-8")
miss = df.isna().sum()
print("shape:", df.shape)
print("columns:", list(df.columns))
print("缺失:", ", ".join(f"{k}={v}" for k, v in miss[miss > 0].items()))
print("length 范围:", df["length_mm"].min(), "~", df["length_mm"].max())`
    },

    {
      id: 't02',
      title: '缺失值处理方案',
      level: 2,
      background: '体检发现 width_um 缺了一条（S05）。直接全局中位数填充会忽略「不同批次工艺不同」，这题要求按批次中位数填，并说明为什么。',
      goal: '定位缺失样本，按所属批次的中位数填充，并验证填充结果。',
      knowledge: ['k02', 'k01'],

      requirements: [
        '先定位缺失行，输出缺失样本编号和它所属的批次',
        '用 groupby + transform 得到「每行所属批次的中位数」，再用 fillna 填充（不要用全局中位数）',
        '输出该批次的中位数（保留 2 位）和填充后的缺失数'
      ],
      input: '同 t01 的 fiber.csv（S05 的 width_um 为空，B 批次宽度只有 3.7 和 4.2 两个有效值）',
      expected: `缺失样本: ['S05']
所属批次: B
该批次中位数: 3.95
填充后缺失数: 0`,

      accept: {
        stdout: `缺失样本: ['S05']
所属批次: B
该批次中位数: 3.95
填充后缺失数: 0`,
        mustCode: ['groupby', 'transform', 'median', 'fillna'],
        forbidCode: [],
        minLines: 13,
        failTips: {
          mustCode: '这题的关键是「按批次」：groupby + transform 把每组的中位数广播回每一行，再交给 fillna。只写全局 median 不算。',
          stdout: 'B 批次有效宽度是 3.7 和 4.2，中位数 3.95，不是全局中位数（3.95 恰好相同，但方法必须按批次）。'
        }
      },

      hints: [
        '先找出缺失行：df[df["width_um"].isna()]，从里面取 sample 和 batch。',
        'transform("median") 的妙处：它返回和原表等长的序列，每个位置都是自己组的中位数，可以无缝传给 fillna。',
        '中位数可以这样取：df.groupby("batch")["width_um"].median()，再按批次号查。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0"""
open("fiber.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("fiber.csv", encoding="utf-8")
na = df[df["width_um"].isna()]
batch = na["batch"].tolist()[0]
med = df.groupby("batch")["width_um"].transform("median")
df["width_um"] = df["width_um"].fillna(med)
print("缺失样本:", na["sample"].tolist())
print("所属批次:", batch)
print("该批次中位数:", round(float(df.groupby("batch")["width_um"].median()[batch]), 2))
print("填充后缺失数:", int(df["width_um"].isna().sum()))`
    },

    {
      id: 't03',
      title: 'IQR 异常检测与前后对比',
      level: 2,
      background: '长度里有一根 45mm，明显和其他 10~13mm 不是一路。质检要求先量化：IQR 边界是多少、有几个越界、去掉之后均值变了多少。',
      goal: '用 IQR 算出上下界，标记异常值，并对比处理前后的均值。',
      knowledge: ['k03', 'k04'],

      requirements: [
        '用 quantile 计算 Q1、Q3，边界取 1.5 倍 IQR，全部保留 2 位小数',
        '异常值判定用布尔掩码（两侧都要判），禁止用 for 循环',
        '输出处理前后的均值，用来证明异常值对均值的影响'
      ],
      input: '同 t01 的 fiber.csv，length_mm 列里 S11 是 45.0',
      expected: `Q1: 11.73
Q3: 12.95
IQR: 1.22
下界: 9.89 上界: 14.79
异常值个数: 1
处理前均值: 14.79
处理后均值: 12.05`,

      accept: {
        stdout: `Q1: 11.73
Q3: 12.95
IQR: 1.22
下界: 9.89 上界: 14.79
异常值个数: 1
处理前均值: 14.79
处理后均值: 12.05`,
        mustCode: ['quantile', 'mask', 'mean'],
        forbidCode: ['for '],
        minLines: 13,
        failTips: {
          mustCode: '边界必须由 quantile 算出来，用掩码筛行。用 if 一个个判断就回到 Python 老路了。',
          forbidCode: '不要用 for 循环逐行判断，一个问题一个布尔表达式就够了。',
          stdout: '处理前均值 14.79、处理后 12.05，差了 2.7mm——这就是那根 45mm 对结论的影响，报告里必须说明。'
        }
      },

      hints: [
        '三个分位数：q1 = s.quantile(0.25)，q3 = s.quantile(0.75)，iqr = q3 - q1。',
        '边界是 q1 - 1.5*iqr 和 q3 + 1.5*iqr，两侧都要判，用 | 连接。',
        '筛出正常数据用 ~mask，再分别对 s 和 s[~mask] 求均值。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0"""
open("fiber.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("fiber.csv", encoding="utf-8")
s = df["length_mm"]
q1, q3 = s.quantile(0.25), s.quantile(0.75)
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
mask = (s < low) | (s > high)
print(f"Q1: {q1:.2f}")
print(f"Q3: {q3:.2f}")
print(f"IQR: {iqr:.2f}")
print(f"下界: {low:.2f} 上界: {high:.2f}")
print("异常值个数:", int(mask.sum()))
print(f"处理前均值: {s.mean():.2f}")
print(f"处理后均值: {s[~mask].mean():.2f}")`
    },

    {
      id: 't04',
      title: '分组统计表',
      level: 2,
      background: '清洗完的数据要按批次汇总：每批多少根、平均长度、平均强度。这张表是后面所有图和结论的数据源。',
      goal: '去重并剔除长度异常值后，按批次输出样本数与两个均值。',
      knowledge: ['k04', 'k06'],

      requirements: [
        '先 drop_duplicates() 去重，再按 t03 的 IQR 上下界剔除异常行',
        '用 groupby + agg 一次算出样本数、长度均值、强度均值',
        '每行格式固定为「A n=3 length=12.43 strength=38.87」，均值保留 2 位'
      ],
      input: '同 t01 的 fiber.csv（清洗后应为 A:3、B:3、C:4）',
      expected: `A n=3 length=12.43 strength=38.87
B n=3 length=11.90 strength=34.80
C n=4 length=11.60 strength=34.67`,

      accept: {
        stdout: `A n=3 length=12.43 strength=38.87
B n=3 length=11.90 strength=34.80
C n=4 length=11.60 strength=34.67`,
        mustCode: ['drop_duplicates', 'groupby', 'agg'],
        forbidCode: [],
        minLines: 14,
        failTips: {
          mustCode: '这张表必须是 groupby + agg 算出来的；三次筛选拼出来的结果不算，而且数据一变就会错。',
          stdout: 'C 批次是 4 条而不是 5 条——说明你去重成功了；如果 B 的 strength 不是 34.80，检查有没有把 45mm 那行算进去。'
        }
      },

      hints: [
        '清洗顺序：先 drop_duplicates()，再用掩码剔除 length 越界的行。',
        '命名聚合：agg(n=("sample", "size"), length=("length_mm", "mean"), strength=("strength_mpa", "mean"))。',
        '遍历用 for b, n, length, strength in g.itertuples()，用 f-string 保留两位小数。'
      ],
      solution: `import pandas as pd
csv_text = """sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0"""
open("fiber.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("fiber.csv", encoding="utf-8").drop_duplicates()
q1, q3 = df["length_mm"].quantile(0.25), df["length_mm"].quantile(0.75)
iqr = q3 - q1
clean = df[(df["length_mm"] >= q1 - 1.5 * iqr) & (df["length_mm"] <= q3 + 1.5 * iqr)]
g = clean.groupby("batch").agg(n=("sample", "size"), length=("length_mm", "mean"), strength=("strength_mpa", "mean"))
for b, n, length, strength in g.itertuples():
    print(f"{b} n={n} length={length:.2f} strength={strength:.2f}")`
    },

    {
      id: 't05',
      title: '四联图：一页讲完实验',
      level: 2,
      background: '报告的图位只有一页，要同时回答四个问题：长度分布、三批对比、长度与强度的关系、强度随温度的变化。四张子图，2×2 排开。',
      goal: '用 subplots(2, 2) 画四张不同类型的图，保存 PNG 并打印每张图的自检信息。',
      knowledge: ['k05', 'k06'],

      requirements: [
        '四块子图依次是：直方图（长度分布，bins=8）、箱线图（三批长度）、散点图（长度-强度）、折线图（温度-平均强度）',
        '每块子图都要 set_title，整张图 savefig 到 figs.png（dpi=120），不要调用 plt.show()',
        '打印子图数、四个标题、直方图柱子数、箱线图组数、散点数、折线点数'
      ],
      input: '同 t01 的 fiber.csv，先按 t04 的方式清洗（去重 + 剔除长度异常）',
      expected: `子图数: 4
标题: ['Length distribution', 'Length by batch', 'Length vs strength', 'Strength vs temperature']
直方图柱子: 8
箱线图组数: 3
散点数: 10
折线点数: 3`,

      accept: {
        stdout: `子图数: 4
标题: ['Length distribution', 'Length by batch', 'Length vs strength', 'Strength vs temperature']
直方图柱子: 8
箱线图组数: 3
散点数: 10
折线点数: 3`,
        mustCode: ['subplots(', 'hist(', 'boxplot(', 'scatter(', 'savefig'],
        forbidCode: ['plt.show'],
        minLines: 16,
        failTips: {
          mustCode: '四张图对应四个 API：hist / boxplot / scatter / plot，缺一个就少了一张图；subplots(2, 2) 是布局。',
          forbidCode: '验收环境没有图形界面，plt.show() 会阻塞，用 savefig 落盘。',
          stdout: '散点是 10 个（清洗后行数），折线是 3 个（三个温度点）。如果散点是 12，说明你画的是原始数据。'
        }
      },

      hints: [
        'axes 是 2×2 的二维数组，用 axes[0, 0] 这样的下标，四个位置别弄反。',
        '箱线图要传「三组数据的列表」：每一组从 clean 里按 batch 筛出来再取长度列。',
        '折线的 x 用 df.groupby("temp_c")["strength_mpa"].mean() 的索引，y 用它的值。'
      ],
      solution: `import pandas as pd
import matplotlib.pyplot as plt
csv_text = """sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0"""
open("fiber.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("fiber.csv", encoding="utf-8").drop_duplicates()
q1, q3 = df["length_mm"].quantile(0.25), df["length_mm"].quantile(0.75)
iqr = q3 - q1
clean = df[(df["length_mm"] >= q1 - 1.5 * iqr) & (df["length_mm"] <= q3 + 1.5 * iqr)]
fig, axes = plt.subplots(2, 2, figsize=(8, 6))
axes[0, 0].hist(clean["length_mm"], bins=8)
axes[0, 0].set_title("Length distribution")
bp = axes[0, 1].boxplot([clean[clean["batch"] == b]["length_mm"] for b in ["A", "B", "C"]])
axes[0, 1].set_title("Length by batch")
axes[1, 0].scatter(clean["length_mm"], clean["strength_mpa"])
axes[1, 0].set_title("Length vs strength")
trend = clean.groupby("temp_c")["strength_mpa"].mean()
axes[1, 1].plot(trend.index, trend.values, marker="o")
axes[1, 1].set_title("Strength vs temperature")
fig.tight_layout()
fig.savefig("figs.png", dpi=120)
print("子图数:", len(fig.axes))
print("标题:", [a.get_title() for a in fig.axes])
print("直方图柱子:", len(axes[0, 0].patches))
print("箱线图组数:", len(bp["boxes"]))
print("散点数:", len(axes[1, 0].collections[0].get_offsets()))
print("折线点数:", len(axes[1, 1].lines[0].get_xdata()))`
    },

    {
      id: 't06',
      title: '综合：一条可复现的分析流水线',
      level: 3,
      background: '前面五步都是零散的。周报要的是「一条命令跑完」的脚本：读数据、去重、填缺失、去异常、分组汇总、导出 CSV 和图、最后给出带数字的结论。',
      goal: '把体检 → 清洗 → 统计 → 导出 → 结论串成一个脚本，输出汇总表、两张文件和一个结论句。',
      knowledge: ['k01', 'k02', 'k03', 'k06'],

      requirements: [
        '清洗顺序固定：drop_duplicates → 按批次中位数填 width_um → IQR 剔除 length 异常',
        '用 groupby + agg 算出每批的样本数、平均强度、缺陷率，并 to_csv("report.csv") 导出',
        '用 fig.savefig("report.png") 保存一张图（内容随意，但必须真的落盘），最后打印带数字的结论'
      ],
      input: '同 t01 的 fiber.csv（清洗后 10 行；缺陷行 S03/S06/S09）',
      expected: `清洗后行数: 10
导出 report.csv 行数(含表头): 4
最佳批次: A
整体缺陷率: 0.30
结论: A 批次平均强度最高 (38.87 MPa), 缺陷率 0.33`,

      accept: {
        stdout: `清洗后行数: 10
导出 report.csv 行数(含表头): 4
最佳批次: A
整体缺陷率: 0.30
结论: A 批次平均强度最高 (38.87 MPa), 缺陷率 0.33`,
        mustCode: ['read_csv', 'drop_duplicates', 'fillna', 'groupby', 'to_csv', 'savefig'],
        forbidCode: ['plt.show'],
        minLines: 20,
        failTips: {
          mustCode: '这条流水线每一步都要留下痕迹：read_csv 读、drop_duplicates 去重、fillna 填缺失、groupby 汇总、to_csv 导出、savefig 存图。',
          stdout: '四个数字互相印证：10 行 = 12 行去重去异常后的结果；3 行数据 + 表头 = 4；缺陷率 0.30 是 3/10；结论里的 38.87 必须和汇总表对得上。'
        }
      },

      hints: [
        '先写清洗三行，确认 len(df) 是 10，再往下写统计——中间结果对不上就别继续。',
        '缺陷率用 agg 里的 lambda：defect=("defect", lambda s: s.mean())，得到的是比例不是条数。',
        '最佳批次用 g["strength"].idxmax() 拿到索引名，再用 g.loc[best] 取这一行的数字写进结论。'
      ],
      solution: `import pandas as pd
import matplotlib.pyplot as plt
csv_text = """sample,batch,length_mm,width_um,strength_mpa,temp_c,defect
S01,A,12.4,4.1,38.2,180,0
S02,A,11.8,3.9,36.9,180,0
S03,A,13.1,4.4,41.5,180,1
S04,B,10.6,3.7,31.2,200,0
S05,B,12.9,,35.8,200,0
S06,B,12.2,4.2,37.4,200,1
S07,C,10.2,3.5,28.6,220,0
S08,C,11.5,4.0,34.1,220,0
S09,C,12.7,4.3,39.8,220,1
S10,C,12.0,4.1,36.2,220,0
S03,A,13.1,4.4,41.5,180,1
S11,A,45.0,4.2,37.0,180,0"""
open("fiber.csv", "w", encoding="utf-8").write(csv_text)
df = pd.read_csv("fiber.csv", encoding="utf-8")
df = df.drop_duplicates()
df["width_um"] = df["width_um"].fillna(df.groupby("batch")["width_um"].transform("median"))
q1, q3 = df["length_mm"].quantile(0.25), df["length_mm"].quantile(0.75)
iqr = q3 - q1
df = df[(df["length_mm"] >= q1 - 1.5 * iqr) & (df["length_mm"] <= q3 + 1.5 * iqr)]
g = df.groupby("batch").agg(n=("sample", "size"), strength=("strength_mpa", "mean"),
                            defect=("defect", "mean"))
g.to_csv("report.csv")
print("清洗后行数:", len(df))
print("导出 report.csv 行数(含表头):", len(open("report.csv", encoding="utf-8").read().splitlines()))
best = g["strength"].idxmax()
print("最佳批次:", best)
print(f"整体缺陷率: {df['defect'].mean():.2f}")
print(f"结论: {best} 批次平均强度最高 ({g.loc[best, 'strength']:.2f} MPa), 缺陷率 {g.loc[best, 'defect']:.2f}")
fig, ax = plt.subplots(figsize=(4, 3))
ax.bar(g.index, g["strength"])
fig.savefig("report.png", dpi=120)`
    }
  ]
};

// 本文件对应专题「数据分析小项目」（stage 1 · data/topic-05.js）：6 个项目阶段（知识点）、6 个里程碑（任务）。
