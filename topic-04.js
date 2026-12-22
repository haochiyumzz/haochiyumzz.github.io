// data/topic-04.js —— 专题 4：Matplotlib 数据可视化
// 8 个知识点 + 6 个实践任务；所有示例代码与参考答案都在 matplotlib 3.8/3.11 + Agg 后端实跑通过。
window.CONTENT = window.CONTENT || {};

window.CONTENT['matplotlib'] = {
  id: 'matplotlib',
  title: 'Matplotlib 数据可视化',
  subtitle: '把数字变成别人一眼能看懂的图：选对图型、调好四件套、导出一张能进报告的 PNG。',

  why: '一份表格没人看，一张图能被记住。但画错图比不画更糟：用饼图比较 8 个类别、用折线画无序分类、直方图 bins 选得太粗，都会把结论讲反。视图能力本质上是在替读者做一次「信息压缩」，压缩错了就是误导。另外论文、周报、答辩 PPT 的图，尺寸、字体、清晰度都有硬要求，随手截图是过不了关的。',
  role: '阶段 1 的出口。前面 pandas 负责把数据整理成干净的一列列，这里负责把它画出来；后面所有实验报告、模型评估曲线（loss/PR 曲线）、论文配图、工业检测的可视化复盘，都是这一章的复用。',
  prereq: '会 NumPy / pandas 的基础操作，能从 DataFrame 里取出一列数；知道「比较 / 关系 / 分布」这几种分析目的的区别。不需要美术基础。',
  outcome: '能根据分析目的选对图型（折线/柱状/散点/直方/箱线），写出标题、轴标签、图例、网格齐全的图，用 subplots 拼多子图，并保存成可放进报告的 PNG；能一眼看出别人图里的问题。',

  knowledge: [
    {
      id: 'k01',
      title: '为什么可视化 + Figure/Axes 两层结构',
      concept: 'Figure 是整张画布，Axes 是画布上的一块坐标系；一个 Figure 可以有多块 Axes，几乎所有绘图 API 都作用在 Axes 上。',
      explain: '可视化不是「把数据画出来」，而是替读者完成一次信息压缩：比较大小用柱、看趋势用线、看关系用点、看分布用直方图或箱线图。选错图型，读者就会得出错误结论。结构上，matplotlib 分两层：Figure 像一张纸，Axes 是纸上画出来的一个个坐标框。用 plt.subplots() 一次性拿到 fig 和 ax，之后所有操作都写 ax.xxx()，你随时知道自己动的是哪块图。老教程里的 plt.plot() 其实是「对当前坐标框」操作，多子图时极容易画串，所以现在推荐显式对象写法。',
      scenario: '做实验报告要一张 2×2 的组合图：左上温度曲线、右上批次柱状、左下长度分布、右下散点。只有拿到 fig 和 axes 数组，才能分别往四块坐标框里画，最后统一保存。',

      code: `import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(4, 3))
ax.plot([0, 1, 2], [1, 4, 9])
ax.set_title("square")
fig.savefig("demo.png")
print(len(fig.axes), ax.get_title())`,
      codeWalk: [
        '第 1 行：导入 pyplot，惯例简写 plt。',
        '第 2 行：subplots 返回 fig（画布）和 ax（坐标系），figsize 用英寸指定大小，决定导出图的比例。',
        '第 3 行：在 ax 上画折线，x 是 0,1,2，y 是 1,4,9。',
        '第 4 行：给这块坐标系加标题——标题属于 ax，不属于 fig。',
        '第 5 行：把整张画布存成 PNG；不保存或 show 的话，图只存在于内存里，脚本结束就没了。',
        '第 6 行：len(fig.axes) 是 1，说明画布上只有一块坐标系；get_title 能取回刚才设的标题。'
      ],

      pitfalls: [
        '混用 plt.plot 和 ax.plot：多子图时 plt.xxx 画在「当前」坐标框上，一不小心就画到别的子图里。',
        '忘记 savefig：脚本跑完图就没了，只 print 不保存等于白画。',
        'figsize 用像素思维：单位是英寸，配合 dpi 才是像素数。6×4 英寸 @ 150 dpi = 900×600 像素。'
      ],
      confusions: [
        'Figure 与 Axes：前者是整张纸，后者是纸上的一个坐标框；一张纸可以贴 4 个框。',
        'plt.subplots() 与 plt.subplot()：前者一次返回 fig 和 ax（复数，推荐），后者是「切换到第 n 个子图」的老式状态机写法。'
      ],
      checklist: [
        '能说出 fig 和 ax 各自负责什么。',
        '能用 fig, ax = plt.subplots() 写出一张带标题的图。',
        '知道图要 savefig 才会落盘，figsize 单位是英寸。'
      ],
      quiz: [
        {
          q: 'ax.set_title() 影响的是什么？',
          options: ['整张画布的标题', '某一块坐标系的标题', 'x 轴刻度', '图例文字'],
          answer: 1,
          explain: '标题属于 Axes。整张画布的标题是 fig.suptitle()。'
        },
        {
          q: 'figsize=(6, 4) 且 dpi=150 时，导出的图片像素是？',
          options: ['6×4', '150×100', '900×600', '600×400'],
          answer: 2,
          explain: '英寸 × dpi = 像素：(6×150) × (4×150) = 900×600。'
        }
      ]
    },

    {
      id: 'k02',
      title: '折线图 plot',
      concept: '折线图用 plot(x, y) 画，适合展示「随有序变量变化」的趋势；label + legend 让多条线可区分。',
      explain: '折线图的前提是 x 轴有先后顺序：时间、温度、浓度、epoch。它表达的是「连续变化」，所以数据点之间的连线本身有意义。反过来说，如果 x 是类别（批次、城市）且没有顺序，用折线就是在暗示一个不存在的趋势，应该换柱状图。多条线对比时，每条线都要给 label，并且必须调用 legend()，否则读者不知道哪条是哪条。样式上 linewidth 控制粗细，marker 标记真实采样点（点少的时候很有用），linestyle 区分实线虚线，方便黑白打印。',
      scenario: '两台设备连续 6 小时的温度曲线放在同一张图里：横轴小时、纵轴摄氏度，两条线用不同 linestyle，这样即使打印成黑白也能分清。',

      code: `import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([0, 1, 2, 3], [20, 22, 21, 25], label="plant A")
ax.plot([0, 1, 2, 3], [19, 21, 23, 24], label="plant B")
ax.legend()
print(len(ax.lines), [line.get_label() for line in ax.lines])`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：创建画布和坐标系。',
        '第 3 行：画第一条线，label 是它将来在图例里显示的名字。',
        '第 4 行：画第二条线，横轴用同一组 x，两条线才能对齐比较。',
        '第 5 行：调用 legend() 把 label 渲染成图例——不调用的话 label 不会显示。',
        '第 6 行：ax.lines 里存着两条 Line2D，len 是 2，get_label 能取回名字。'
      ],

      pitfalls: [
        '写 label 但忘了 ax.legend()：图例不会出现，label 只是挂在对象上的一个字符串。',
        '对无序类别用折线：会暗示一个不存在的趋势，应该用柱状图。',
        '多条线不区分样式：黑白打印或色弱读者会分不清，配合 linestyle/marker 更稳。'
      ],
      confusions: [
        '折线图与散点图：折线强调「顺序 + 连续」，散点强调「两个变量的关系」，后者不连线。',
        'plot 与 scatter：plot 的第三个参数是格式串（如 "ro-"），scatter 用参数控制大小和颜色。'
      ],
      checklist: [
        '能用 plot 画多条线并正确加图例。',
        '能判断什么时候不该用折线图。',
        '知道 marker 对少量采样点更友好。'
      ],
      quiz: [
        {
          q: '给两条线都写了 label，但图上没有图例，最可能的原因是？',
          options: ['label 拼写错误', '没有调用 ax.legend()', '没有设标题', '没有调用 show()'],
          answer: 1,
          explain: 'label 只是元数据，legend() 才会把它渲染出来。'
        },
        {
          q: '下面哪种数据适合用折线图？',
          options: ['五个城市的 GDP 对比', '两种材料的强度对比', '一小时内的温度变化', '一百个样品的长度分布'],
          answer: 2,
          explain: '时间序列有明确顺序和连续性。城市对比用柱状，分布用直方图。'
        }
      ]
    },

    {
      id: 'k03',
      title: '柱状图 bar',
      concept: '柱状图用 bar(x, height) 比较离散类别的大小；barh 画横向，传入多组 height 或手动堆叠可做分组/堆叠对比。',
      explain: '柱状图是「比大小」的默认选择：每个类别一根柱子，长度对应数值，读者扫一眼就能排序。它的两条纪律：纵轴从 0 开始（截断会放大差异，是常见误导手法），柱子宽度留白（width 0.6 左右，太宽会挤在一起）。类别名长的时候用 barh 横向画，文字不会挤成一团。多组对比有两种做法：分组柱状（每组并排几根，适合比较「同类别内不同系列」）和堆叠柱状（叠起来看总量与构成，但中间几段难比较）。经验上超过 6 个类别就考虑横向或改折线。',
      scenario: '三个批次的平均强度对比，用竖向柱状；如果批次名是「2026 年 11 月第一批」这种长中文，改用 barh 横向，标签就放得下了。',

      code: `import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.bar(["A", "B", "C"], [12, 18, 9])
print(len(ax.patches), [float(p.get_height()) for p in ax.patches])
ax.barh(["A", "B", "C"], [12, 18, 9])
print(len(ax.patches))`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：创建画布和坐标系。',
        '第 3 行：画竖向柱状图，x 是类别名，height 是对应的数值。',
        '第 4 行：每根柱子是一个 Rectangle（patches），get_height 能取回数值，用于核对或标注。',
        '第 5 行：barh 画横向柱状，类别名在纵轴上，适合长标签。',
        '第 6 行：patches 累加到 6 个——同一张图上两种图同时存在，这是可以但通常不该做的事。'
      ],

      pitfalls: [
        '纵轴不从 0 开始：视觉差异被放大，属于误导性图表。matplotlib 默认从数据范围起算，必要时显式 ax.set_ylim(0, ...)。',
        '类别太多还竖着画：标签重叠，应该改 barh 或只画 Top N。',
        '堆叠图用超过 3 段：中间那几段无法比较，读者只能看总量。',
        '在绘制之前读 get_xticklabels()：3.5 之类的老版本会返回空字符串，因为刻度文本是 draw 时才生成的，取之前先 fig.canvas.draw()。'
      ],
      confusions: [
        'bar 与 hist：前者比较已知类别的值，后者展示连续数据的分布（bins 是区间）。',
        '分组柱状与堆叠柱状：前者并排比「各组的值」，后者叠起来比「总量 + 构成」，目的不同。'
      ],
      checklist: [
        '能用 bar 画分类对比，并在需要时改 barh。',
        '知道纵轴必须从 0 开始，以及为什么。',
        '能说清分组柱状和堆叠柱状各自适合回答什么问题。'
      ],
      quiz: [
        {
          q: '比较 15 个省份的销量，最合适的画法是？',
          options: ['竖向柱状图', '横向柱状图', '饼图', '折线图'],
          answer: 1,
          explain: '类别多且名字长，横向柱状能放下标签，从上到下也符合阅读排序。'
        },
        {
          q: '柱状图纵轴从 50 开始而不是 0，会造成什么问题？',
          options: ['没有影响', '看起来差异被放大，误导读者', '柱子会画不出来', '颜色会变'],
          answer: 1,
          explain: '截断坐标轴会放大相对差异，是常见但严重的误导手法。'
        }
      ]
    },

    {
      id: 'k04',
      title: '散点图 scatter',
      concept: '散点图用 scatter(x, y) 展示两个连续变量的关系；s 控制点大小、c 控制颜色、cmap 做连续色彩映射。',
      explain: '散点图回答的是「x 变大时 y 怎么变」：正相关、负相关、还是根本没规律。它是发现异常值最直观的工具——离群点会孤零零地挂在角落。scatter 比 plot 多三个维度：点的大小 s 可以编码第三个变量（比如样本量），颜色 c 可以编码第四个（配合 cmap 渐变），透明度 alpha 能缓解点重叠。常见错误是「相关当因果」：图上看两条线一起涨，不代表一个导致另一个，可能只是共同的时间趋势。另外点太多时（几万个）会糊成一团，改用 hexbin 或先采样。',
      scenario: '纤维的长度和宽度通常正相关：长纤维往往也粗。把 8 个样品画成散点，颜色按宽度渐变，一眼就能看出有没有又细又长的异常样品。',

      code: `import matplotlib.pyplot as plt
fig, ax = plt.subplots()
sc = ax.scatter([1, 2, 3], [4, 5, 7], c=[0.1, 0.5, 0.9], cmap="viridis")
print(len(sc.get_offsets()))
print(sc.get_array().tolist())`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：创建画布和坐标系。',
        '第 3 行：画三个点；c 传入一组数值，cmap 指定用哪种渐变把这些数值映射成颜色。',
        '第 4 行：get_offsets 返回所有点的坐标，len 就是点数 3。',
        '第 5 行：get_array 取回颜色数组，能看到三个原始数值 0.1、0.5、0.9。'
      ],

      pitfalls: [
        '把相关当因果：图上同涨同跌可能只是共同趋势，不能直接下因果结论。',
        '点太多不设 alpha：几百个点叠在一起变成黑块，看不见密度分布。',
        'c 传了类别字符串却没配 cmap/图例：颜色含义无人能懂，读者只能猜。'
      ],
      confusions: [
        'scatter 与 plot(marker=...)：前者是专门画散点的（支持大小/颜色映射），后者是折线的副产物，功能弱。',
        '颜色映射 c 与固定色 color：c 是「按数值上色」，需要 cmap；color 是「所有点一个颜色」。'
      ],
      checklist: [
        '能用 scatter 画两变量关系，并用 c/cmap 编码第三个维度。',
        '知道点密集时要调 alpha 或换 binning 图。',
        '不会从散点图直接下因果结论。'
      ],
      quiz: [
        {
          q: '想让散点的颜色随第三个变量变化，应该用？',
          options: ['color="red"', 'c=第三个变量, cmap="viridis"', 'marker="o"', 'alpha=0.5'],
          answer: 1,
          explain: 'c 接收一组数值，cmap 把数值映射成颜色；color 只能给一个固定颜色。'
        },
        {
          q: '散点图最主要的用途是？',
          options: ['展示时间趋势', '比较类别大小', '观察两个变量之间的关系与离群点', '展示数据分布形状'],
          answer: 2,
          explain: '关系与离群点是散点图的核心；趋势用折线，类别用柱状，分布用直方图。'
        }
      ]
    },

    {
      id: 'k05',
      title: '直方图 hist',
      concept: '直方图用 hist(data, bins=N) 把连续数据切成分区间统计频数，bins 决定分多少组，直接影响对分布形状的判断。',
      explain: '直方图回答「数据长什么样」：单峰还是双峰、偏左还是偏右、有没有长尾。它和柱状图长得像但本质不同——柱状图的类别是给定的，直方图的区间是你自己切的。bins 太少（比如 5）会把双峰糊成一个宽峰，bins 太多又会全是毛刺，看不出趋势。经验做法是同一份数据画 3 种 bins 对比，找到能稳定呈现形状的那个。还有一个关键点：纵轴可以是频数（count）也可以是密度（density），两者形状一样但含义不同，汇报时要说清楚。数据量少于 30 时直方图意义不大，直接列点或画箱线图更实在。',
      scenario: '200 根纤维的长度分布，先用 bins=10 看整体形状；发现像双峰（可能混了两个批次），再把两个批次的颜色叠着画，问题立刻暴露。',

      code: `import matplotlib.pyplot as plt
import numpy as np
rng = np.random.default_rng(0)
data = rng.normal(10, 1, 200)
fig, ax = plt.subplots()
counts, bins, _ = ax.hist(data, bins=5)
print(len(counts), int(counts.sum()))`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：导入 numpy，用来生成示例数据。',
        '第 3 行：用固定种子的随机数生成器，保证每次跑出来的图一样，方便复现。',
        '第 4 行：生成 200 个均值 10、标准差 1 的正态样本。',
        '第 5 行：创建画布和坐标系。',
        '第 6 行：画直方图，bins=5 表示切成 5 个等宽区间；返回值依次是每格计数、区间边界、柱子对象。',
        '第 7 行：计数数组长度是 5，求和等于样本总数 200——这是检查直方图有没有画错的最快方法。'
      ],

      pitfalls: [
        'bins 太少就下结论：5 个区间会把双峰看成单峰，换 20/50 再确认一次。',
        '把直方图当柱状图解释：区间是连续的，柱子之间没有间隙，x 轴是数值不是类别。',
        '不看纵轴单位：density=True 时纵轴是密度不是个数，直接说「这个区间有 0.3 个样本」就闹笑话了。'
      ],
      confusions: [
        'hist 与 bar：hist 自己切区间并统计，bar 需要你自己给出类别和数值。',
        'bins 与 range：bins 控制「切几段或切在哪」，range 控制「统计哪个区间范围」，超出范围的值不计入。'
      ],
      checklist: [
        '能说出 bins 过多/过少分别会掩盖或制造什么特征。',
        '知道用 counts.sum() 校验直方图没画错。',
        '清楚频数与密度的区别。'
      ],
      quiz: [
        {
          q: '同一批数据先用 bins=5 画，发现是单峰；为了确认是否存在双峰，应该？',
          options: ['把 bins 改小到 3', '把 bins 加大到 20 或 50 再看', '换用散点图', '把数据排序'],
          answer: 1,
          explain: 'bins 太少会把相邻的两个峰合并，加大 bins 才能看清细节。'
        },
        {
          q: 'ax.hist 的返回值 counts、bins 分别表示？',
          options: ['每格计数、区间边界', '区间边界、每格计数', '均值、方差', 'x 标签、y 标签'],
          answer: 0,
          explain: '顺序是 counts, bins, patches：先计数，后边界，边界数组比计数多一个元素。'
        }
      ]
    },

    {
      id: 'k06',
      title: '箱线图 boxplot',
      concept: '箱线图用五个数（下须、Q1、中位数、Q3、上须）概括一组数据的分布，超出须的点标为离群点。',
      explain: '箱线图是「用五个数讲完一组数据」：箱子上下边是 Q1 和 Q3（中间 50% 的数据），箱内横线是中位数，须延伸到 1.5 倍 IQR 范围内最远的值，更远的点单独画出来当离群点。它的最大价值是横向比较：三个批次并排放，谁的中位数高、谁更离散、谁有异常，一目了然。代价是它隐藏了样本量和具体分布形状——两组完全不同的数据可能画出一样的箱线图（经典的 anscombe 四组）。所以正式报告里，箱线图常和散点/小提琴图叠着用。离群点不等于错误数据，先查清是设备故障还是真实的极端情况再决定去留。',
      scenario: '三组工艺参数下的纤维长度，中位数差不多但 C 组明显更分散（箱子更长），而且还拖着一个偏低的离群点——这说明 C 工艺的稳定性最差，光看均值是发现不了的。',

      code: `import matplotlib.pyplot as plt
fig, ax = plt.subplots()
bp = ax.boxplot([[1, 2, 3, 4, 100], [2, 3, 4, 5], [1, 1, 2, 9]])
print(len(bp["boxes"]))
print(bp["fliers"][0].get_ydata().tolist())`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：创建画布和坐标系。',
        '第 3 行：一次传三组数据，每组画一个箱子；第一组里那个 100 是故意放的极端值。',
        '第 4 行：bp 是字典，boxes 里存三个箱体对象，len 就是组数 3。',
        '第 5 行：fliers[0] 是第一组的离群点集合，取出它的 y 数据能看到那个 100。'
      ],

      pitfalls: [
        '把离群点直接删掉：它可能是真实故障，也可能是有价值的极端样本，先查原因再处理。',
        '只看箱线图就判断分布形状：它不显示双峰，也不显示样本量。',
        '用中位数代替均值做业务汇报：两者含义不同，中位数抗极值但要说明用的是哪个。'
      ],
      confusions: [
        '箱线图与直方图：前者压缩成五数概括、便于多组对比；后者展示完整分布形状。',
        'IQR 与标准差：IQR 是中位数体系下的离散度（抗极值），标准差是均值体系下的，受离群点影响大。'
      ],
      checklist: [
        '能解释箱线图五条线各代表什么。',
        '能用箱线图横向比较多组的中心与离散程度。',
        '知道离群点 ≠ 错误数据。'
      ],
      quiz: [
        {
          q: '箱线图箱体的上下边分别代表？',
          options: ['最大值和最小值', 'Q3 和 Q1', '均值和标准差', '中位数和均值'],
          answer: 1,
          explain: '箱子覆盖 Q1 到 Q3（中间 50% 数据），箱内横线才是中位数。'
        },
        {
          q: '比较五个批次的稳定性，最直观的图是？',
          options: ['五张直方图', '一张箱线图并排放五组', '一张折线图', '一张饼图'],
          answer: 1,
          explain: '箱线图就是为「多组离散度对比」设计的；直方图叠五层会看不清。'
        }
      ]
    },

    {
      id: 'k07',
      title: '四件套：标题、轴标签、图例、网格',
      concept: '一张能给别人看的图至少要有标题（讲什么）、轴标签（单位）、图例（谁是谁）、网格（读数辅助）。',
      explain: '这四样东西决定了图能不能离开你的电脑。标题要说清「这张图在回答什么问题」，不写「图 1」；轴标签必须带单位（温度 (C)、长度 (mm)），否则读者只能猜；多条线/多种颜色必须给图例；网格是灰度辅助线，能让人准确读数，但别画太密太深，压过数据就本末倒置。还有两个细节能显著提升专业度：轴范围（set_xlim/set_ylim）控制留白，避免柱子顶到边框；刻度方向与字号统一，放进 PPT 后不显得杂乱。做完这四件套，图才算「可交付」。',
      scenario: '周报里放一张折线图，标题写「本周产量」、纵轴标「产量（件）」、图例写三条产线名、网格淡灰——主管不用问你任何问题就能看懂。',

      code: `import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [2, 4, 3], label="run 1")
ax.set_title("yield vs time")
ax.set(xlabel="time (h)", ylabel="yield (%)")
ax.legend(loc="upper left")
ax.grid(True, alpha=0.3)
print(ax.get_title(), ax.get_legend().get_texts()[0].get_text())`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：创建画布和坐标系。',
        '第 3 行：画一条线并给 label，图例靠它显示名字。',
        '第 4 行：标题说明这张图在讲什么。',
        '第 5 行：set() 一次设置 x/y 轴标签，单位写在括号里。',
        '第 6 行：渲染图例，loc 控制位置，避免压住数据。',
        '第 7 行：打开网格并调淡（alpha=0.3），让它帮忙读数但不抢戏。',
        '第 8 行：从对象里把标题和图例文字取回来，验证确实设置成功了。'
      ],

      pitfalls: [
        '轴标签不写单位：读者无法判断 12 是毫米还是英寸，只能猜。',
        '图例压在数据上：默认位置常常挡住曲线，用 loc 参数或 bbox_to_anchor 挪开。',
        '网格线太深：喧宾夺主，alpha 0.2–0.3 比较合适，或者只留 y 轴网格。'
      ],
      confusions: [
        'set_title 与 suptitle：前者是单个坐标框的标题，后者是整张画布的总标题。',
        'legend() 与 text()：前者自动根据 label 生成图例，后者是手动往图上写字。'
      ],
      checklist: [
        '能说出四件套各解决什么阅读障碍。',
        '能用 set(xlabel=, ylabel=) 一次设置两个轴标签。',
        '知道图例要挪位置、网格要调淡。'
      ],
      quiz: [
        {
          q: '一张图的纵轴写了「长度」但没有单位，问题在哪？',
          options: ['没有影响', '读者无法判断数值含义，mm 和 um 差 1000 倍', 'matplotlib 会报错', '颜色会不对'],
          answer: 1,
          explain: '单位是数据的一部分。同一组数字用 mm 和 um 表述，量级差三个数量级。'
        },
        {
          q: '图例默认位置挡住曲线时，应该？',
          options: ['删掉图例', '用 ax.legend(loc=...) 换位置', '把曲线删掉', '把图例字号调到 1'],
          answer: 1,
          explain: 'loc 支持 upper left、lower right 等位置，也可以用 bbox_to_anchor 精确摆放。'
        }
      ]
    },

    {
      id: 'k08',
      title: '中文字体、保存图片与多子图',
      concept: '中文要显式指定支持中文的字体并关闭 unicode_minus；savefig 控制 dpi 与 bbox_inches；subplots(m, n) 一次拿 m×n 个坐标框。',
      explain: '中文显示成方框是每个人都遇过的第一课：matplotlib 默认字体不含汉字，必须把 font.sans-serif 指到系统里的中文字体（Windows 有 SimHei / Microsoft YaHei，macOS 有 PingFang SC），再把 axes.unicode_minus 关掉，否则负号也会变成方框。保存图片时 dpi 决定清晰度：屏幕预览 100，报告/论文 150–300；bbox_inches="tight" 能裁掉多余白边。多子图用 plt.subplots(2, 2) 拿到 2×2 的 axes 数组，用 axes[0, 0] 这样的下标往里画，配 fig.tight_layout() 自动调间距，避免标题和标签互相压住。注意：网页/服务器环境（包括本页的在线运行时）通常没有中文字体，所以示例里的图内文字用英文更稳。',
      scenario: '答辩 PPT 需要一张 2×2 组合图：四个子图分别展示趋势、对比、分布、关系，统一 150 dpi 保存成 PNG，插进 PPT 后字号依然清晰。',

      code: `import matplotlib.pyplot as plt
plt.rcParams.update({"font.sans-serif": ["SimHei", "Microsoft YaHei", "DejaVu Sans"], "axes.unicode_minus": False})
fig, axes = plt.subplots(1, 2, figsize=(6, 2.5))
axes[0].plot([1, 2], [1, 2]); axes[0].set_title("A")
axes[1].bar([1, 2], [3, 1]); axes[1].set_title("B")
fig.tight_layout()
fig.savefig("subplots.png", dpi=150)
print(len(fig.axes), axes[1].get_title())`,
      codeWalk: [
        '第 1 行：导入 pyplot。',
        '第 2 行：一次性改两个全局参数——中文字体候选列表（按顺序找，找不到就用下一个）和负号显示。',
        '第 3 行：1 行 2 列的子图，figsize 控制整体比例。',
        '第 4 行：左上角画折线并设标题；分号让两条语句写一行，方便对照布局。',
        '第 5 行：右边画柱状并设标题——axes 是数组，用下标区分每块坐标框。',
        '第 6 行：自动调整子图间距，防止标题互相压住。',
        '第 7 行：保存成 PNG，dpi=150 保证贴进报告后不模糊。',
        '第 8 行：len(fig.axes) 是 2，确认两张子图都在；标题也能取回。'
      ],

      pitfalls: [
        '字体列表里一个中文字体都没有：汉字仍然显示成方框，需要按系统装有的字体名写。',
        'savefig 放在 show() 之后：某些后端会清空画布，存出来是空白图。先存再显示。',
        '子图不加 tight_layout：标题和轴标签互相重叠，尤其图多的时候。'
      ],
      confusions: [
        'fig.savefig 与 plt.savefig：前者明确指定画布（多图时不会存错），后者存「当前画布」。',
        'dpi 与 figsize：前者决定像素密度，后者决定物理尺寸，最终像素 = 英寸 × dpi。'
      ],
      checklist: [
        '能写出中文字体设置的两行代码并解释为什么需要。',
        '会用 subplots(m, n) + 下标画多子图，并加 tight_layout。',
        '知道 dpi 与 bbox_inches 对导出文件的影响。'
      ],
      quiz: [
        {
          q: '图里的中文全部显示成方框，应该改什么？',
          options: ['把字体大小调大', '设置 rcParams["font.sans-serif"] 为系统中文字体', '换用 scatter', '提高 dpi'],
          answer: 1,
          explain: '默认字体不含汉字，必须指定支持中文的字体；负号显示还要关掉 unicode_minus。'
        },
        {
          q: '想得到 1200×800 像素的图，figsize 和 dpi 可以是？',
          options: ['figsize=(12, 8), dpi=100', 'figsize=(6, 4), dpi=100', 'figsize=(6, 4), dpi=50', 'figsize=(12, 8), dpi=200'],
          answer: 0,
          explain: '12×100=1200，8×100=800。像素 = 英寸 × dpi。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '温度变化折线图',
      level: 1,
      background: '两座城市 6 个时间点的气温数据摆在面前，你要给出一张能直接放进周报的折线图：两条线、有标题、有轴标签、有图例。',
      goal: '用 plot 画两条温度曲线并配齐四件套，最后打印图表的自检信息。',
      knowledge: ['k02', 'k01', 'k07'],

      requirements: [
        '两条线都要有 label，必须调用 ax.legend()；x 轴共享同一组小时数',
        '标题固定为 Temperature by hour，x 轴 hour，y 轴 temperature (C)',
        '不要调用 plt.show()（验收环境没有图形界面，会阻塞）；打印四行自检信息'
      ],
      input: `hours = [8, 10, 12, 14, 16, 18]
beijing = [18, 21, 25, 27, 24, 20]
shanghai = [22, 24, 27, 28, 26, 23]`,
      expected: `标题: Temperature by hour
线数: 2
图例: Beijing, Shanghai
y轴: temperature (C)`,

      accept: {
        stdout: `标题: Temperature by hour
线数: 2
图例: Beijing, Shanghai
y轴: temperature (C)`,
        mustCode: ['plot(', 'set_title', 'set_xlabel', 'legend'],
        forbidCode: ['plt.show'],
        minLines: 8,
        failTips: {
          mustCode: '这张图要考察的是「两条线 + 四件套」：plot 画线、set_title 标题、set_xlabel 轴标签、legend 图例。',
          forbidCode: '验收环境没有图形界面，plt.show() 会卡住脚本，改用 savefig 或直接不显示。',
          stdout: '图例文字来自 label，顺序是画线的顺序（Beijing 先、Shanghai 后），用 ", " 连接。'
        }
      },

      hints: [
        '两条线要有先后顺序：先画哪条，图例里就排哪个。',
        '每条 plot 都写 label=...，最后统一调用一次 ax.legend()。',
        '自检信息可以从对象里取：ax.get_title()、len(ax.lines)、ax.get_legend().get_texts()。'
      ],
      solution: `import matplotlib.pyplot as plt
hours = [8, 10, 12, 14, 16, 18]
beijing = [18, 21, 25, 27, 24, 20]
shanghai = [22, 24, 27, 28, 26, 23]
fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(hours, beijing, marker="o", label="Beijing")
ax.plot(hours, shanghai, marker="o", label="Shanghai")
ax.set_title("Temperature by hour")
ax.set_xlabel("hour")
ax.set_ylabel("temperature (C)")
ax.legend()
print("标题:", ax.get_title())
print("线数:", len(ax.lines))
print("图例:", ", ".join(t.get_text() for t in ax.get_legend().get_texts()))
print("y轴:", ax.get_ylabel())`
    },

    {
      id: 't02',
      title: '批次强度对比柱状图',
      level: 1,
      background: '三个批次各测了若干样品的平均强度，主管要一张「一眼看出谁更强」的图，最好柱子上还能标出数值。',
      goal: '用 bar 画分类对比柱状图，并在柱顶标数值、打印柱高与类别标签。',
      knowledge: ['k03', 'k07'],

      requirements: [
        '用 ax.bar 画三根柱子，纵轴标签写 strength (MPa)',
        '用 ax.bar_label 把数值标在柱顶（保留 1 位小数）',
        '打印柱数、每根柱子的高度、x 轴类别标签；取刻度标签前必须先 fig.canvas.draw()（标签是绘制时才生成的）'
      ],
      input: `batches = ["A", "B", "C"]
strength = [12.4, 10.8, 13.9]`,
      expected: `柱数: 3
高度: [12.4, 10.8, 13.9]
标签: ['A', 'B', 'C']`,

      accept: {
        stdout: `柱数: 3
高度: [12.4, 10.8, 13.9]
标签: ['A', 'B', 'C']`,
        mustCode: ['bar(', 'set_title', 'set_ylabel'],
        forbidCode: ['plt.show'],
        minLines: 7,
        failTips: {
          mustCode: '必须真的用 bar 画柱子，并给标题和 y 轴标签；用 plot 折线代替不算。',
          stdout: '高度从 patches 里取：每根柱子是 Rectangle，get_height() 给出数值；标签从 get_xticklabels() 取文本——如果取到空字符串，说明还没 fig.canvas.draw()。'
        }
      },

      hints: [
        'ax.bar 的返回值（BarContainer）可以直接交给 ax.bar_label 用。',
        '柱高用 [float(p.get_height()) for p in ax.patches]，注意是 numpy 标量，用 float 转一下。',
        '刻度标签是延迟生成的，读之前先 fig.canvas.draw()，否则早版本 matplotlib 会给你一串空字符串。'
      ],
      solution: `import matplotlib.pyplot as plt
batches = ["A", "B", "C"]
strength = [12.4, 10.8, 13.9]
fig, ax = plt.subplots(figsize=(5, 4))
bars = ax.bar(batches, strength, color="#4c9be8", width=0.6)
ax.set_title("Mean strength by batch")
ax.set_ylabel("strength (MPa)")
ax.bar_label(bars, fmt="%.1f")
fig.canvas.draw()
print("柱数:", len(ax.patches))
print("高度:", [round(float(p.get_height()), 1) for p in ax.patches])
print("标签:", [t.get_text() for t in ax.get_xticklabels() if t.get_text()])`
    },

    {
      id: 't03',
      title: '纤维长度分布直方图',
      level: 2,
      background: '200 根纤维的长度数据堆在一起，你需要回答「这批纤维的长度是怎么分布的」。只看均值没有意义，要看形状。同时要证明：bins 的选择真的会改变你看到的东西。',
      goal: '用两组 bins 画直方图，对比区间数量，并找出最密集区间的位置。',
      knowledge: ['k05', 'k07'],

      requirements: [
        '用 np.random.seed(42) 固定随机数，再生成 200 个均值 12、标准差 1.2 的样本（否则每次图都不一样）',
        '用 subplots(1, 2) 画两张并排的直方图，bins 分别是 5 和 20',
        '打印两种 bins 下的区间数、计数总和，以及 bins=20 时最密区间的中心值（保留 2 位小数）'
      ],
      input: '无输入，数据由固定种子的正态分布生成',
      expected: `bins=5 区间数: 5 总数: 200
bins=20 区间数: 20 总数: 200
最密区间中心: 12.22`,

      accept: {
        stdout: `bins=5 区间数: 5 总数: 200
bins=20 区间数: 20 总数: 200
最密区间中心: 12.22`,
        mustCode: ['hist(', 'bins=', 'subplots('],
        forbidCode: ['plt.show'],
        minLines: 9,
        failTips: {
          mustCode: '这道题要你真画两次直方图：hist 的 bins 参数分别传 5 和 20，并且用 subplots 并排放。',
          stdout: '总数必须是 200（校验没画丢数据）；最密区间中心 = (右边界 + 左边界) / 2，注意用 bins 数组取边界而不是自己估算。'
        }
      },

      hints: [
        '先固定种子再采样：np.random.seed(42) 之后 np.random.normal(12, 1.2, 200)。',
        'ax.hist 返回三个值：counts、bins、patches，只接前两个就够了。',
        '最密区间：i = counts.argmax()，中心 = (bins[i] + bins[i + 1]) / 2。'
      ],
      solution: `import numpy as np
import matplotlib.pyplot as plt
np.random.seed(42)
lengths = np.random.normal(12.0, 1.2, 200)
fig, axes = plt.subplots(1, 2, figsize=(8, 3.5))
c5, e5, _ = axes[0].hist(lengths, bins=5)
c20, e20, _ = axes[1].hist(lengths, bins=20)
axes[0].set_title("bins=5"); axes[1].set_title("bins=20")
print("bins=5 区间数:", len(c5), "总数:", int(c5.sum()))
print("bins=20 区间数:", len(c20), "总数:", int(c20.sum()))
i = int(c20.argmax())
print("最密区间中心:", round((e20[i] + e20[i + 1]) / 2, 2))`
    },

    {
      id: 't04',
      title: '长度-宽度散点图',
      level: 2,
      background: '质检怀疑「细长的纤维更容易断裂」。要验证这个猜想，先得把长度和宽度画在一起看关系，顺便看看有没有明显偏离整体的异常样品。',
      goal: '用 scatter 画长度-宽度关系，颜色按宽度映射并加 colorbar。',
      knowledge: ['k04', 'k07'],

      requirements: [
        '用 ax.scatter 画，x 是长度、y 是宽度，c 传宽度并用 cmap="viridis" 做渐变',
        '用 fig.colorbar 加颜色条并给它设标签',
        '打印点数、颜色数组的最小最大值、画布上的坐标轴数量'
      ],
      input: `length = [9.8, 10.6, 11.2, 11.8, 12.0, 12.4, 12.9, 13.1]
width  = [3.5, 3.7, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4]`,
      expected: `点数: 8
颜色范围: 3.5 4.4
colorbar 轴数: 2`,

      accept: {
        stdout: `点数: 8
颜色范围: 3.5 4.4
colorbar 轴数: 2`,
        mustCode: ['scatter(', 'colorbar'],
        forbidCode: ['plt.show'],
        minLines: 8,
        failTips: {
          mustCode: '必须用 scatter（不是 plot），并且真的要加 colorbar——这题考的就是第三个维度怎么表达。',
          stdout: 'colorbar 会额外占用一个坐标轴，所以 fig.axes 是 2 而不是 1；颜色范围用 get_array().min()/max() 取。'
        }
      },

      hints: [
        'scatter 的 c 接收一组数值，不是颜色名字；cmap 决定数值到颜色的映射。',
        'colorbar 要挂在画布和坐标系上：fig.colorbar(sc, ax=ax)。',
        '点数 = len(sc.get_offsets())，颜色值 = sc.get_array()。'
      ],
      solution: `import matplotlib.pyplot as plt
length = [9.8, 10.6, 11.2, 11.8, 12.0, 12.4, 12.9, 13.1]
width = [3.5, 3.7, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4]
fig, ax = plt.subplots(figsize=(5, 4))
sc = ax.scatter(length, width, s=[40 + (x - 9.8) * 80 for x in length], c=width, cmap="viridis", alpha=0.85)
ax.set_title("Length vs width")
ax.set_xlabel("length (mm)")
ax.set_ylabel("width (um)")
cb = fig.colorbar(sc, ax=ax)
cb.set_label("width (um)")
print("点数:", len(sc.get_offsets()))
print("颜色范围:", round(float(sc.get_array().min()), 2), round(float(sc.get_array().max()), 2))
print("colorbar 轴数:", len(fig.axes))`
    },

    {
      id: 't05',
      title: '三组样本箱线图对比',
      level: 2,
      background: '三组工艺各做了 5 次长度测量，其中一次的读数明显偏大。主管想知道哪组更稳定、那根异常值到底在哪一组。',
      goal: '用一张箱线图并排对比三组，输出组数、各组中位数和离群点个数。',
      knowledge: ['k06', 'k07'],

      requirements: [
        '用 ax.boxplot 一次传入三组数据，并用 set_xticks/set_xticklabels 把横轴标成 A/B/C',
        '中位数从 bp["medians"] 里取，离群点从 bp["fliers"] 里数',
        '打印组数、中位数列表（保留原值）、每组离群点个数'
      ],
      input: `group_a = [11.8, 12.1, 12.4, 12.6, 25.0]
group_b = [10.9, 11.2, 11.6, 11.9, 12.2]
group_c = [9.8, 10.1, 10.6, 11.0, 10.3]`,
      expected: `组数: 3
中位数: [12.4, 11.6, 10.3]
离群点: [1, 0, 0]`,

      accept: {
        stdout: `组数: 3
中位数: [12.4, 11.6, 10.3]
离群点: [1, 0, 0]`,
        mustCode: ['boxplot(', 'set_xticklabels'],
        forbidCode: ['plt.show'],
        minLines: 8,
        failTips: {
          mustCode: '必须用 boxplot 一次画三组，并把横轴标签改成 A/B/C（标签是这张图可读性的关键）。',
          stdout: '中位数按 A、B、C 的顺序；A 组那个 25.0 超出须的范围，会被算作 1 个离群点。'
        }
      },

      hints: [
        'boxplot 接收的是「一组数据的列表」：ax.boxplot([group_a, group_b, group_c])。',
        '中位数在 bp["medians"] 里，每个是 Line2D，取 get_ydata()[0]。',
        '离群点用 bp["fliers"]，每个元素的 get_ydata() 长度就是该组离群点个数。'
      ],
      solution: `import matplotlib.pyplot as plt
group_a = [11.8, 12.1, 12.4, 12.6, 25.0]
group_b = [10.9, 11.2, 11.6, 11.9, 12.2]
group_c = [9.8, 10.1, 10.6, 11.0, 10.3]
fig, ax = plt.subplots(figsize=(5, 4))
bp = ax.boxplot([group_a, group_b, group_c], patch_artist=True, widths=0.5)
ax.set_xticks([1, 2, 3])
ax.set_xticklabels(["A", "B", "C"])
ax.set_title("Length by group")
medians = [float(line.get_ydata()[0]) for line in bp["medians"]]
print("组数:", len(bp["boxes"]))
print("中位数:", medians)
print("离群点:", [len(f.get_ydata()) for f in bp["fliers"]])`
    },

    {
      id: 't06',
      title: '综合：2×2 实验数据报告图',
      level: 3,
      background: '周报要一张图讲完整个实验：温度趋势、批次强度、长度分布、长宽关系，四张子图排在 2×2 的画布上，导出成 PNG 直接插进文档。',
      goal: '用 subplots(2, 2) 拼四张图，加总标题、调间距、保存 PNG 并打印自检信息。',
      knowledge: ['k01', 'k02', 'k03', 'k04', 'k05', 'k08'],

      requirements: [
        '四块子图分别画：折线（温度）、柱状（批次强度）、直方图（长度分布）、散点（长宽关系）',
        '每块子图都要 set_title，整张图用 fig.suptitle("Lab report")',
        '用 fig.savefig("report.png", dpi=120) 保存，并打印子图数、四个标题、保存是否成功'
      ],
      input: `hours = [8, 10, 12, 14, 16, 18] / temp = [18, 21, 25, 27, 24, 20]
batches = ["A", "B", "C"] / strength = [12.4, 10.8, 13.9]
lengths = [9.8, 10.6, 11.2, 11.8, 12.0, 12.4, 12.9, 13.1, 12.2, 11.5]
widths  = [3.5, 3.7, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.0, 3.6]`,
      expected: `子图数: 4
标题: ['Temperature', 'Yield by batch', 'Length distribution', 'Length vs width']
保存成功: True`,

      accept: {
        stdout: `子图数: 4
标题: ['Temperature', 'Yield by batch', 'Length distribution', 'Length vs width']
保存成功: True`,
        mustCode: ['subplots(', 'savefig', 'suptitle'],
        forbidCode: ['plt.show'],
        minLines: 15,
        failTips: {
          mustCode: '必须用 subplots 一次创建 2×2，并用 savefig 落盘、suptitle 加总标题；一张一张画四张图拼起来不算。',
          stdout: '顺序是 axes[0,0]、[0,1]、[1,0]、[1,1]，标题列表就按这个顺序；保存成功要检查文件存在且大小大于 0。'
        }
      },

      hints: [
        '命名别硬编码下标：axes[0, 0] 是左上，axes[1, 1] 是右下，画错位置图会对不上标题。',
        '总标题用 fig.suptitle，子图标题用各自 ax.set_title，两者不冲突。',
        '验证保存用 os.path.exists("report.png") and os.path.getsize("report.png") > 0。'
      ],
      solution: `import os
import matplotlib.pyplot as plt
hours, temp = [8, 10, 12, 14, 16, 18], [18, 21, 25, 27, 24, 20]
batches, strength = ["A", "B", "C"], [12.4, 10.8, 13.9]
lengths = [9.8, 10.6, 11.2, 11.8, 12.0, 12.4, 12.9, 13.1, 12.2, 11.5]
widths = [3.5, 3.7, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.0, 3.6]
fig, axes = plt.subplots(2, 2, figsize=(8, 6))
axes[0, 0].plot(hours, temp, marker="o"); axes[0, 0].set_title("Temperature")
axes[0, 1].bar(batches, strength); axes[0, 1].set_title("Yield by batch")
axes[1, 0].hist(lengths, bins=5); axes[1, 0].set_title("Length distribution")
axes[1, 1].scatter(lengths, widths); axes[1, 1].set_title("Length vs width")
fig.suptitle("Lab report")
fig.tight_layout()
fig.savefig("report.png", dpi=120)
print("子图数:", len(fig.axes))
print("标题:", [ax.get_title() for ax in fig.axes])
print("保存成功:", os.path.exists("report.png") and os.path.getsize("report.png") > 0)`
    }
  ]
};

// 本文件对应专题「Matplotlib 数据可视化」（stage 1 · data/topic-04.js）：8 个知识点、6 个实践任务。
