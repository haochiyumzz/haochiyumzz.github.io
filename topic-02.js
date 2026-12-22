// data/topic-02.js —— 专题 2：NumPy 数组与向量化
// 8 个知识点 + 6 个实践任务。所有参考答案都在 numpy 2.x 上实跑验证过输出格式。
window.CONTENT = window.CONTENT || {};

window.CONTENT['numpy'] = {
  id: 'numpy',
  title: 'NumPy 数组与向量化',
  subtitle: '用 ndarray 取代 for 循环：形状、轴、索引、广播、聚合、矩阵运算——图像在计算机里就是数组。',

  why: '一张 224×224 的彩色图是 150528 个数字。用 Python 列表遍历它，一秒钟只能处理几十张；换成 NumPy 的向量化写法，同样的操作快几十倍，代码还更短。后面 pandas 的列运算、PyTorch 的张量、OpenCV 的图像读写，全都建立在「n 维数组 + 按轴批量运算」这套心智上。跳过 NumPy 直接上深度学习，你会一直在和 shape 报错搏斗。',
  role: '承接专题 1 的容器与函数，是阶段 1 的地基。它直接支撑 pandas（DataFrame 底层就是数组）、matplotlib（画的就是数组）、以及阶段 2 的 PyTorch / OpenCV：PyTorch 的 Tensor 和 ndarray 几乎一一对应。',
  prereq: '会写 list / dict、能用 for 循环和函数；知道什么是二维表（行、列、下标）。不需要线性代数基础，矩阵部分会从形状讲起。',
  outcome: '拿到一个数值问题，能先想清楚「数据是什么 shape」，然后用切片、布尔掩码、广播和聚合函数把它写成 10 行以内的向量化代码；能读懂 shape 报错并自己修；能手写矩阵乘法、标准化、min-max 归一化、IoU 这类在 CV 里反复出现的数组运算。',

  knowledge: [
    {
      id: 'k01',
      title: '为什么用 ndarray',
      concept: 'ndarray 是同类型、定长、内存连续的 n 维数组；它的价值在于「整块内存 + 向量化运算」，而不是「更短的 list」。',
      explain: 'Python 的 list 像一排抽屉，每个抽屉里放着一张写着「去 0x7f3a 取东西」的纸条：你可以放任何东西，但每次取都要先看纸条再跑一趟内存，而且每个元素都是完整的 Python 对象，带引用计数和类型信息。ndarray 则像一整条连续的货架，所有格子同样大小、同样类型，取第 5 个就是「起点 + 5×格子大小」，一次算出来，CPU 还能用 SIMD 指令一次处理 8 个。所以 arr * 2 不是「循环 100 万次」，而是一段编译好的 C 循环，中间不产生任何 Python 对象。这也解释了它的两条限制：类型必须统一（否则退化成 object 数组）、长度创建后固定（增删要重新分配）。',
      scenario: '把一张 512×512 的灰度图整体调亮 20：用 list 要写双重循环、耗时几百毫秒；用 ndarray 写 img + 20，几毫秒完成，而且一行代码。',

      code: `import numpy as np
lst = [1, 2, 3]
arr = np.array([1, 2, 3])
print(arr * 2, arr.dtype, arr.nbytes)
print([x * 2 for x in lst])`,
      codeWalk: [
        '第 1 行：导入 numpy 并约定别名 np，这是全行业的写法，别改成别的名字。',
        '第 2 行：一个普通 Python 列表，元素是三个独立的 int 对象。',
        '第 3 行：np.array 把列表「拷」成连续内存的 ndarray，dtype 自动推断为 int64。',
        '第 4 行：arr * 2 是整块元素同时乘 2（C 层循环），dtype 是 int64，nbytes 是 3 个 × 8 字节 = 24。',
        '第 5 行：列表推导式做同一件事，但要创建新的 Python 对象、走一遍解释器循环，数据量大时慢一个数量级。'
      ],

      pitfalls: [
        '以为 np.array 会共享原列表：它是复制（除非用 np.asarray 且原对象已经是数组），改数组不会改列表。',
        '往数组里塞不同类型（np.array([1, "a"])）：整型会被悄悄转成字符串，dtype 变成 <U，后面所有数值计算全错。',
        '用 len(arr) 当元素总数：len 只返回第一维长度，总元素数要用 arr.size。'
      ],
      confusions: [
        'arr.shape 与 len(arr)：前者是每一维的长度元组，后者只是第 0 维长度，二维数组上两者完全不同。',
        'np.array(list) 与 np.asarray(list)：前者总是复制，后者在输入已是数组时直接返回原对象（不复制）。'
      ],
      checklist: [
        '能解释 ndarray 为什么比 list 快，说清「连续内存 + 同类型 + 向量化」三点。',
        '能说出 arr.shape / arr.size / arr.dtype / arr.nbytes 各自返回什么。',
        '知道 np.array 是复制而不是共享。'
      ],
      quiz: [
        {
          q: 'np.array([1, 2, 3]) * 2 的结果是？',
          options: ['[2, 4, 6]', '[1, 2, 3, 1, 2, 3]', '报错，数组不能乘整数', '[[2], [4], [6]]'],
          answer: 0,
          explain: '数组乘标量是逐元素相乘，得到 [2 4 6]。列表乘 2 才是重复拼接（选项 B 描述的是 list 的行为）。'
        },
        {
          q: 'NumPy 比 Python list 快，最根本的原因是？',
          options: [
            '同类型数据连续存储，循环在 C 层完成且不产生临时对象',
            'NumPy 默认开启多线程',
            'NumPy 会自动缓存上一次的计算结果',
            'Python 的 list 每次访问都要重新编译'
          ],
          answer: 0,
          explain: '向量化的本质是把 Python 层的循环下沉到编译好的 C 循环，中间不创建 Python 对象；NumPy 的基础运算本身是单线程的。'
        }
      ]
    },

    {
      id: 'k02',
      title: '数组创建与 dtype',
      concept: 'np.array / arange / linspace / zeros / ones / full / 随机函数负责造数组，dtype 决定每个元素占几字节、能表示什么范围。',
      explain: '造数组就像准备画布：zeros 是白纸，ones 是全 1，full 是涂满某个值，arange 是按步长的等差数列（像 range 的数组版），linspace 是「给定个数、均匀切分区间」（画坐标轴、做插值时用它更不容易差一）。dtype 则决定这块画布的「像素格式」：uint8 只有 0-255，正好装一张图，省 8 倍内存；float32 是深度学习默认；int64 是 Python 整数进来后的默认类型。新手最常踩的两个坑都在 dtype 上：一是图像用 int 做除法或加减导致溢出/截断，二是 float 转 int 时 astype 是截断而不是四舍五入。养成「先想 dtype 再想 shape」的习惯，后面能省掉大量诡异 bug。',
      scenario: '做数据增强时要生成一个 [0, 1] 区间的随机亮度系数：用 np.linspace 固定采样点做网格搜索，或用 rng.random 采样；而保存图像时必须转回 uint8，否则 imwrite 会静默失败或写出全黑图。',

      code: `import numpy as np
print(np.arange(0, 10, 3))
print(np.linspace(0, 1, 5))
print(np.zeros((2, 3), dtype=np.uint8).shape)
print(np.array([1.5, 2.5]).astype(np.int32))`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：arange(起点, 终点, 步长) 左闭右开，得到 [0 3 6 9]。',
        '第 3 行：linspace(起点, 终点, 个数) 两端都包含，5 个点把 [0, 1] 均分，步长 0.25。',
        '第 4 行：zeros 造 2 行 3 列的全 0 矩阵，dtype 指定 uint8（每元素 1 字节，适合存图像）。',
        '第 5 行：float 转 int32 是截断取整（1.5→1、2.5→2），不是四舍五入，需要四舍五入得用 np.round 再转。'
      ],

      pitfalls: [
        'arange 用小数步长（np.arange(0, 1, 0.1)）：浮点累积误差会让长度多一个或少一个，需要固定个数时用 linspace。',
        'np.zeros((3)) 和 np.zeros(3) 混用：前者参数是元组，后者是整数，两者都合法但写法不一致时容易在 reshape 时传错。',
        'uint8 数组上做减法：0 - 1 会变成 255（回绕），图像相减必须先用 astype(np.int16) 或 float32 转换。'
      ],
      confusions: [
        'arange 与 linspace：前者按「步长」生成、右端不含；后者按「个数」生成、两端都含。',
        'astype 与 np.round：astype(int) 是截断（1.9→1），np.round 才是四舍五入（1.9→2.0）。'
      ],
      checklist: [
        '能说出 arange 与 linspace 的区别，并知道什么时候必须用后者。',
        '能解释 uint8 / int32 / float32 的差别，知道图像为什么用 uint8。',
        '知道 astype 是截断，需要四舍五入时先 np.round。'
      ],
      quiz: [
        {
          q: 'np.arange(0, 10, 3) 的结果是？',
          options: ['[0 3 6 9]', '[0 3 6 9 12]', '[0 1 2 3]', '[3 6 9]'],
          answer: 0,
          explain: '从 0 开始每次加 3，且不包含终点 10，所以是 0、3、6、9。'
        },
        {
          q: 'np.zeros((2, 3)) 的 shape 是？',
          options: ['(3, 2)', '(2, 3)', '(2,)', '6'],
          answer: 1,
          explain: '元组 (2, 3) 直接就是形状：2 行 3 列。传参顺序就是维度顺序，不要和「几行几列」的口头习惯搞反。'
        }
      ]
    },

    {
      id: 'k03',
      title: '形状、reshape 与 axis',
      concept: 'shape 是每一维的长度；axis 指「沿哪一维做运算」，运算后该维被消掉（或保留为 1）。',
      explain: '数组的形状像 Excel 表格的「几行几列」：(2, 3) 是 2 行 3 列。reshape 不改变数据，只改变「怎么解读这块内存」，所以要求元素总数不变，而 -1 的意思是「这一维你自己算」。axis 是 NumPy 里最反直觉的概念，记住一句口诀：axis=k 表示「沿第 k 维移动，把这一维压掉」。二维数组上 axis=0 是竖着走（跨行，对每一列做运算），axis=1 是横着走（跨列，对每一行做运算）。很多人背「0 是列、1 是行」，一到三维就全乱；用「被消掉的那一维」来理解，三维四维都不会错。',
      scenario: '一批图像数据 shape 是 (N, H, W, C)，要算每个通道的均值：axis=(0, 1, 2)，结果 shape 是 (C,)。写错成 axis=1 会得到 (N, W, C)，形状对不上，后面归一化就整批错位。',

      code: `import numpy as np
a = np.arange(6).reshape(2, 3)
print(a.shape, a.ndim)
print(a.sum(), a.sum(axis=0), a.sum(axis=1))
print(a.reshape(-1).shape)`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：arange(6) 是 6 个元素，reshape(2, 3) 把它解读成 2 行 3 列，数据没动。',
        '第 3 行：shape 是 (2, 3)，ndim 是维度个数 2。',
        '第 4 行：不传 axis 是全加起来 15；axis=0 跨行求和得到每列的和 [3 5 7]；axis=1 跨列求和得到每行的和 [3 12]。',
        '第 5 行：reshape(-1) 让 NumPy 自己算这一维，结果拉平成一维，shape 是 (6,)。'
      ],

      pitfalls: [
        'reshape 的元素总数对不上：会直接 ValueError: cannot reshape array of size 6 into shape (4,2)，先算乘积再改。',
        '把 axis=0 当成「按行求和」：axis=0 是跨行（结果按列），按行求和是 axis=1。',
        '对一维数组用 axis=1：一维只有 axis=0，写 1 会报 AxisError。'
      ],
      confusions: [
        'shape 与 size：shape 是各维长度组成的元组，size 是元素总个数（各维相乘）。',
        'reshape 与 resize：reshape 返回新视图、元素数必须不变；resize 会原地改形状，元素不够时补 0。'
      ],
      checklist: [
        '能根据 shape 说出数组是几维、每维多长。',
        '能用「被消掉的那一维」解释 axis=0 和 axis=1 的结果形状。',
        '能用 -1 让 NumPy 自动推断维度。'
      ],
      quiz: [
        {
          q: '对 shape 为 (2, 3) 的数组执行 sum(axis=0)，结果的 shape 是？',
          options: ['(2,)', '(3,)', '(2, 3)', '标量'],
          answer: 1,
          explain: 'axis=0 把第 0 维（2 行）压掉，剩下第 1 维（3 列），所以 shape 是 (3,)，每个元素是一列的和。'
        },
        {
          q: 'a.reshape(-1) 里的 -1 表示？',
          options: ['删除这一维', '这一维的大小由 NumPy 自动推断', '变成 1 行 1 列', '报错，-1 不合法'],
          answer: 1,
          explain: '-1 是占位符：NumPy 用「总元素数 ÷ 其他维的乘积」自动算出这一维。常用在拉平数组 a.reshape(-1)。'
        }
      ]
    },

    {
      id: 'k04',
      title: '索引、切片与布尔掩码',
      concept: '基础索引和切片返回视图（共享内存），花式索引和布尔掩码返回副本；布尔掩码是「筛选」的标准写法。',
      explain: 'NumPy 的切片和 Python 列表长得一样，但语义不同：list[1:3] 复制出一个新列表，arr[1:3] 只是原数组的一个「窗口」，改窗口里的值，原数组跟着变。这是性能上的巨大优势（一亿个元素也不复制），也是新手最容易被咬的地方——想做独立副本必须写 arr[1:3].copy()。布尔掩码则是 NumPy 最漂亮的特性：arr > 3 直接得到一个同形状的真假数组，把它当下标就能筛出所有满足条件的元素，arr[arr > 3] = 0 还能就地赋值。后面做数据清洗、找异常点、按阈值二值化图像，全靠这一招，几乎不用写 if。',
      scenario: '图像二值化：mask = img > 128 得到前景，img[mask] = 255 把前景提亮。换成 for 循环要写 10 万次判断，用布尔索引一行搞定。',

      code: `import numpy as np
a = np.arange(10)
print(a[2:5], a[::3])
print(a[a % 2 == 0])
a[0] = 99
print(a[:3])`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：造 0 到 9 的一维数组。',
        '第 3 行：a[2:5] 取下标 2、3、4（左闭右开）；a[::3] 从头开始每 3 个取一个，得到 [0 3 6 9]。',
        '第 4 行：a % 2 == 0 生成布尔数组，把它当下标筛出所有偶数 [0 2 4 6 8]。',
        '第 5 行：给单个位置赋值，直接改原数组。',
        '第 6 行：再切前三个，看到 0 已经变成 99——说明前面拿到的都是同一块内存的视图。'
      ],

      pitfalls: [
        '以为切片是副本：arr[:] 是视图，改它会改原数组；需要独立数据必须 .copy()。',
        '布尔掩码长度和数组不一致：arr[[True, False]] 会 IndexError 或选错，掩码必须同形状。',
        '用 and / or 连接条件：数组上必须用 & | ~，并且每个条件加括号，写成 (a > 1) & (a < 5)。'
      ],
      confusions: [
        'arr[1:3] 与 arr[[1, 3]]：前者是切片（视图、连续区间），后者是花式索引（副本、任意下标）。',
        '视图与副本：view 共享内存，copy 独立分配；判断不准时用 arr.base 看是否指向别的数组。'
      ],
      checklist: [
        '能说清什么时候返回视图、什么时候返回副本。',
        '能用布尔掩码完成筛选和就地赋值。',
        '知道多个条件要用 & | ~ 并加括号。'
      ],
      quiz: [
        {
          q: 'a = np.arange(10)，a[a % 2 == 0] 的结果是？',
          options: ['[1 3 5 7 9]', '[0 2 4 6 8]', '一个全是 True/False 的数组', '报错'],
          answer: 1,
          explain: 'a % 2 == 0 生成布尔数组，用它做下标筛出偶数。只写 a % 2 == 0 才是布尔数组本身。'
        },
        {
          q: 'b = a[1:5] 之后修改 b 的值，a 会怎样？',
          options: ['不受影响，切片是副本', '跟着变，切片是视图', '报错，视图不可写', '变成元组'],
          answer: 1,
          explain: '基础切片返回视图（共享内存），改 b 等于改 a[1:5]。要独立副本必须写 a[1:5].copy()。'
        }
      ]
    },

    {
      id: 'k05',
      title: '广播机制',
      concept: '广播让形状不同的数组能逐元素运算：从最后一维往前比，长度相等或其中一方为 1 就对齐，否则报错。',
      explain: '广播像「盖章」：你有一个 4×3 的表格，还有一个长度为 3 的「每列系数」，盖章时这个系数会自动复制成 4 行，逐行盖上去。规则只有一条：从右往左逐维比较，长度相同、或者其中一方是 1（会被拉伸）、或者一方缺失（补成 1），就能算；否则 ValueError。它带来的好处是省内存（不真的复制）和表达力（均值中心化、标准化、通道加减都变成一行）。代价是「形状对但语义错」的 bug 特别隐蔽：你可能无意中把 (N, 1) 和 (1, M) 相加得到一个 (N, M) 的矩阵，程序不报错，结果全错。所以每次广播之后，都应该检查一下结果的 shape 是不是你想要的。',
      scenario: '标准化：X 形状 (N, D)，均值 mu 形状 (D,)，(X - mu) / std 直接就能广播到每一行。如果 mu 不小心算成了 (N, 1)，代码照样能跑，但每一行减的是自己的均值，标准化彻底失效。',

      code: `import numpy as np
a = np.arange(6).reshape(2, 3)
print(a + np.array([10, 20, 30]))
print((a - a.mean(axis=0)) / a.std(axis=0))`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：a 是 2 行 3 列：[[0 1 2], [3 4 5]]。',
        '第 3 行：(3,) 的向量被广播成 (2, 3)，每一行都加上 [10, 20, 30]，得到 [[10 21 32], [13 24 35]]。',
        '第 4 行：a.mean(axis=0) 和 a.std(axis=0) 都是 (3,)，广播后对每一列做标准化，每个元素变成 (x - 列均值) / 列标准差。'
      ],

      pitfalls: [
        '形状不匹配却以为能算：(4, 3) 和 (4,) 相加会报错，因为从右往左比，3 和 4 不相等且都不是 1。',
        '无意中造出 (N, 1) 与 (1, M) 的广播：不报错，但结果是一个 N×M 矩阵，数值全错，最难排查。',
        '想按行减均值却用了 axis=1 得到的 (2,)：形状对不上；按行标准化应该用 keepdims=True 保留 (2, 1)。'
      ],
      confusions: [
        '广播与复制：广播不真的分配内存，只是逻辑上拉伸；需要实体副本时得用 np.broadcast_to(...).copy()。',
        'a + b 与 a @ b：前者逐元素（要求形状可广播），后者矩阵乘法（要求内维相等），完全两回事。'
      ],
      checklist: [
        '能按照「从右往左、相等或为 1」的规则判断两个形状能不能广播。',
        '能用广播写出一行标准化代码。',
        '知道广播不报错不代表语义正确，会检查结果 shape。'
      ],
      quiz: [
        {
          q: 'shape 为 (4, 3) 的数组加上 shape 为 (3,) 的数组，结果的 shape 是？',
          options: ['(4, 3)', '(3,)', '(4,)', '报错'],
          answer: 0,
          explain: '(3,) 会被广播成 (4, 3)：最后一维 3 与 3 相等，缺失的那一维补 1 后拉伸成 4。'
        },
        {
          q: 'shape (4, 3) 与 shape (4,) 的数组相加会怎样？',
          options: ['得到 (4, 3)', '得到 (4,)', '报错：最后一维 3 与 4 不匹配', '自动转置后相加'],
          answer: 2,
          explain: '广播从最后一维开始比：3 和 4 既不相等也没有一方是 1，无法对齐，直接 ValueError。'
        }
      ]
    },

    {
      id: 'k06',
      title: '聚合与统计',
      concept: 'sum / mean / std / min / max / argmax 沿指定轴把数组压成更小的形状；keepdims=True 保留被压掉的那一维。',
      explain: '聚合就是「把一堆数合并成一个（或一列）数」。不传 axis 时全部合并成一个标量；传了 axis 就沿那一维合并且把这一维消掉——这是形状推导的核心。keepdims=True 则让被消掉的那一维保留为 1，好处是结果还能继续和原数组广播，比如 (a - a.mean(axis=1, keepdims=True)) 可以直接算，不用手动 reshape。argmax 返回的是「最大值的下标」而不是值本身，配合 np.unravel_index 能把扁平下标还原成 (行, 列)，找图中最亮点的坐标就靠它。均值/方差这类统计在归一化、损失计算、评估指标里无处不在。',
      scenario: '检测任务里，要取类别置信度最高的位置：conf 形状 (H, W)，idx = conf.argmax() 得到扁平下标，再用 np.unravel_index(idx, conf.shape) 换算成 (行, 列)，就能在原图上画框。',

      code: `import numpy as np
a = np.arange(6).reshape(2, 3)
print(a.mean(), np.median(a), round(a.std(), 3))
print(a.argmax(), np.unravel_index(a.argmax(), a.shape))
print(a.max(axis=1, keepdims=True).shape)`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：a 是 [[0 1 2], [3 4 5]]。',
        '第 3 行：不传 axis 时全部摊平统计：均值 2.5、中位数 2.5、标准差 1.708（保留三位）。',
        '第 4 行：argmax 返回最大值的扁平下标 5，unravel_index 把它还原成二维坐标 (1, 2)。',
        '第 5 行：axis=1 求出每行最大值，keepdims=True 保住被压掉的维，shape 从 (2,) 变成 (2, 1)。'
      ],

      pitfalls: [
        '对空数组求 mean：会得到 nan 并伴随 RuntimeWarning，后面所有计算全变 nan，先判断 a.size。',
        '以为 argmax 返回的是值：它返回下标；要值请用 max 或 a.flat[argmax]。',
        '按行标准化时忘了 keepdims：mean(axis=1) 得到 (2,)，形状对不上原数组，需要 reshape(-1, 1) 或 keepdims=True。'
      ],
      confusions: [
        'max 与 argmax：前者给最大值，后者给最大值的位置。',
        'std 的默认自由度：NumPy 默认 ddof=0（总体标准差），pandas 默认 ddof=1（样本标准差），同一批数据两边结果会略有差异。'
      ],
      checklist: [
        '能不假思索地说出每个聚合函数在 axis=0 / axis=1 下的结果形状。',
        '会用 keepdims=True 避免额外的 reshape。',
        '会用 argmax + unravel_index 定位最大值坐标。'
      ],
      quiz: [
        {
          q: '对 shape (2, 3) 的数组求 max(axis=1, keepdims=True)，结果的 shape 是？',
          options: ['(2,)', '(2, 1)', '(1, 3)', '(2, 3)'],
          answer: 1,
          explain: 'axis=1 被压掉但 keepdims 保留为 1，所以形状从 (2, 3) 变成 (2, 1)，正好能和原数组广播。'
        },
        {
          q: 'a.argmax() 返回的是？',
          options: ['最大值本身', '最大值所在的扁平下标', '最大值的个数', '排好序的数组'],
          answer: 1,
          explain: 'argmax 返回位置（一维扁平下标），要用二维坐标得配合 np.unravel_index。'
        }
      ]
    },

    {
      id: 'k07',
      title: '矩阵运算与线性代数',
      concept: '@ 是矩阵乘法（内维相等），* 是逐元素相乘；转置用 .T，解方程用 np.linalg.solve，求逆用 inv（尽量少用）。',
      explain: '线性代数在 CV 里不是选修课：图像的仿射变换是 3×3 矩阵乘法，相机标定解的是超定方程，PCA 是协方差矩阵的特征分解，神经网络的每一层都是 y = xW + b。NumPy 里 @ 运算符对应 np.matmul，遵循「(m, k) @ (k, n) → (m, n)」这条唯一的形状规则；而 * 是逐元素乘，两个操作长得像但语义完全不同，写混了往往不报错却算出垃圾。实践上还有一条重要建议：解 Ax=b 用 np.linalg.solve 而不是先 inv(A) 再乘，前者数值更稳、更快；只有真的需要逆矩阵本身时才用 inv。',
      scenario: '最小二乘拟合一条直线：X 是 (N, 2)（第一列全是 1 当偏置），y 是 (N,)，闭式解 θ = (XᵀX)⁻¹Xᵀy 用一行 @ 就能写出来，是理解线性回归最直接的方式。',

      code: `import numpy as np
A = np.array([[1., 2.], [3., 4.]])
b = np.array([5., 6.])
print(A @ b)
print(A.T @ A)
print(np.linalg.solve(A, b))`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：2×2 矩阵，dtype 用 float 避免整除和类型转换的麻烦。',
        '第 3 行：一维向量 b，形状 (2,)，@ 时被当成列向量。',
        '第 4 行：(2,2) @ (2,) 内维相等，结果是 (2,)：[1×5+2×6, 3×5+4×6] = [17, 39]。',
        '第 5 行：.T 转置后 (2,2) @ (2,2)，得到对称矩阵 [[10, 14], [14, 20]]。',
        '第 6 行：solve 直接解 Ax=b，结果 [-4, 4.5]，比先求逆再乘更稳。'
      ],

      pitfalls: [
        '把 @ 写成 *：逐元素乘不报错但结果完全不同，形状相同时尤其难发现。',
        '内维对不上还硬乘：(2,3) @ (2,3) 会 ValueError，需要先转置成 (3,2)。',
        '用 inv(A) @ b 解方程：数值稳定性差、还多算一次逆，能用 solve 就用 solve。'
      ],
      confusions: [
        '@ 与 np.dot：二维情况下等价；但 np.dot 对高维数组的语义和 matmul 不同，推荐统一用 @。',
        'A.T 与 A.reshape：转置是交换两个轴（对高维是反转轴顺序），reshape 只是换解读方式，数据顺序不变。'
      ],
      checklist: [
        '能根据形状判断一次矩阵乘法是否合法，并说出结果的形状。',
        '能区分 @ 和 *，知道它们各自要求什么形状。',
        '会用 np.linalg.solve 解线性方程组。'
      ],
      quiz: [
        {
          q: 'A @ B 与 A * B 的区别是？',
          options: ['完全一样', '@ 是矩阵乘法，* 是逐元素相乘', '@ 是逐元素，* 是矩阵乘', '@ 只能用于方阵'],
          answer: 1,
          explain: '@ 遵循内维相等的矩阵乘法规则；* 要求形状可广播，逐元素相乘。两者结果通常完全不同。'
        },
        {
          q: '解线性方程组 Ax = b，数值上更推荐的写法是？',
          options: ['np.linalg.inv(A) @ b', 'np.linalg.solve(A, b)', 'A / b', 'np.dot(A, b)'],
          answer: 1,
          explain: 'solve 直接做分解求解，比显式求逆再相乘更稳定、更快；inv(A) @ b 在病态矩阵上误差会被放大。'
        }
      ]
    },

    {
      id: 'k08',
      title: '排序、随机与实用函数',
      concept: 'argsort 给下标、clip 做截断、where 做条件选择、unique 去重、concatenate / stack 拼数组；随机数用 default_rng + seed 保证可复现。',
      explain: '这一组函数是「胶水」：真正写代码时，80% 的时间在排序、截断、按条件取值、拼数组。argsort 返回的是排序后的下标而不是排好序的数组，这一点和 sort 完全不同——正因为返回下标，你才能用它去「带着标签一起排序」（比如按分数排出姓名顺序）。clip 把越界值压回区间，图像处理里截断到 0-255 就靠它；where(cond, x, y) 是向量化的 if-else；concatenate 沿已有轴拼接，stack 则新增一个轴，两者在搭 batch 时天天用。随机部分务必用 np.random.default_rng(seed) 而不是老的 np.random.seed，前者是独立的 Generator 对象，不会污染全局状态，结果也可复现。',
      scenario: '比赛提交前要按置信度从高到低取前 100 个检测框：idx = scores.argsort()[::-1][:100]，再用 idx 去索引坐标数组，一次完成「带标签排序」。',

      code: `import numpy as np
rng = np.random.default_rng(0)
a = rng.integers(0, 100, size=5)
print(a)
print(np.sort(a), np.argsort(a))
print(np.clip(a, 20, 80))
print(np.where(a > 50, 1, 0))`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：用 seed=0 建一个独立的随机数生成器，同 seed 每次结果都一样，方便复现和调试。',
        '第 3 行：生成 5 个 [0, 100) 的整数，左闭右开。',
        '第 4 行：打印原始数组，看看随机出来的是什么。',
        '第 5 行：sort 返回排好序的新数组；argsort 返回「排序后每个位置在原数组中的下标」，两者别混。',
        '第 6 行：clip 把小于 20 的抬到 20、大于 80 的压到 80，中间不动。',
        '第 7 行：where 是向量化的 if-else：条件为真取 1，否则取 0。'
      ],

      pitfalls: [
        '以为 sort 会原地改数组：np.sort 返回新数组；原地排序要写 a.sort()，两者差一个点。',
        'argsort 后直接当值用：它给的是下标，要拿排序后的值需要 a[idx]。',
        '用全局 np.random.seed 又忘了重置：不同函数互相影响随机状态，结果不可复现；应该各自 default_rng。'
      ],
      confusions: [
        'concatenate 与 stack：前者沿已有轴拼接（不增加维度），后者新增一个轴（(3,) + (3,) → (2,3)）。',
        'sort 与 argsort：一个给排好序的值，一个给排序用的下标。'
      ],
      checklist: [
        '能用 argsort 完成「按某个字段排序同时保留其他字段」。',
        '会用 clip 做区间截断，用 where 做条件选择。',
        '知道 default_rng 与旧 global seed 的区别。'
      ],
      quiz: [
        {
          q: 'np.argsort(a) 返回的是？',
          options: ['排好序的数组', '排序后每个元素在原数组中的下标', '排序用的比较函数', '去重后的数组'],
          answer: 1,
          explain: 'argsort 返回下标数组，a[np.argsort(a)] 才等于 np.sort(a)。'
        },
        {
          q: 'np.clip(a, 0, 1) 的作用是？',
          options: ['把数组转成 0/1 的布尔值', '把小于 0 的变 0、大于 1 的变 1，中间不变', '四舍五入到 0 或 1', '只保留 0 和 1 的元素'],
          answer: 1,
          explain: 'clip 是区间截断：低于下界的抬到下界，高于上界的压到上界。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '造数组、看形状、求统计',
      level: 1,
      background: '带新人的第一个练习：给你 0 到 9 这 10 个数字，排成 2 行 5 列，然后回答「每行加起来多少、总共多少、平均多少」。这三个问题分别对应三种 axis 用法。',
      goal: '用 arange 生成 0~9 并 reshape 成 (2, 5)，输出形状、每行和、总和与均值。',
      knowledge: ['k02', 'k03', 'k06'],

      requirements: [
        '必须用 np.arange(10) 生成数据再 reshape(2, 5)，不要手写数组字面量',
        '按行求和用 axis=1（这是本任务唯一的坑）',
        '输出四行，格式见下方预期输出，数字和英文标点都要一致'
      ],
      input: '无输入，数据全部在代码里生成',
      expected: `shape: (2, 5)
行和: [10 35]
总和: 45
均值: 4.5`,

      accept: {
        stdout: `shape: (2, 5)
行和: [10 35]
总和: 45
均值: 4.5`,
        mustCode: ['arange', 'reshape', 'sum', 'mean'],
        forbidCode: [],
        minLines: 4,
        failTips: {
          mustCode: '要求用 arange 造数据、reshape 改形状、sum 求和、mean 求均值。少一个都说明你绕过了本任务要练的 API。',
          stdout: '形状那一行必须是 (2, 5) 这种带空格和括号的形式；行和如果是 [6 9 12...] 说明你把 axis 写成了 0。'
        }
      },

      hints: [
        'arange(10) 得到 0 到 9，元素个数正好 10；reshape 的参数是一个元组。',
        '按行求和是 axis=1，axis=0 才是按列求和——先用纸画一下 2×5 的格子。',
        '顺序：arange → reshape → print(shape) → print(sum(axis=1)) → print(sum()) → print(mean())，一行一个。'
      ],
      solution: `import numpy as np
a = np.arange(10).reshape(2, 5)
print("shape:", a.shape)
print("行和:", a.sum(axis=1))
print("总和:", a.sum())
print("均值:", a.mean())`
    },

    {
      id: 't02',
      title: '布尔掩码筛分数',
      level: 1,
      background: '一组成绩存在 ndarray 里。导师要三个数：及格人数、优秀人数、优秀同学的平均分。你可以写三层 for 循环，但这不是 NumPy 的写法。',
      goal: '用布尔掩码（而不是循环）统计及格人数、优秀人数和优秀均分。',
      knowledge: ['k04', 'k06', 'k01'],

      requirements: [
        '禁止使用 for 循环，全部用布尔掩码和数组方法完成',
        '及格线 60 分（>=），优秀线 85 分（>）',
        '优秀均分保留 1 位小数，输出格式见预期输出'
      ],
      input: 'scores = np.array([88, 59, 92, 75, 96, 61, 83])',
      expected: `及格人数: 6
优秀人数: 3
优秀均分: 92.0`,

      accept: {
        stdout: `及格人数: 6
优秀人数: 3
优秀均分: 92.0`,
        mustCode: ['np.array', 'mean'],
        forbidCode: ['for '],
        minLines: 5,
        failTips: {
          forbidCode: '这道题的目的就是让你摆脱循环。一旦出现 for，说明你还在用 Python 的思路写数组运算，换一种方式筛选。',
          mustCode: '必须用 np.array 显式建数组，均分必须由数组的 .mean() 算出来。'
        }
      },

      hints: [
        'scores >= 60 得到的是一个布尔数组，把它直接当下标用就能筛出元素。',
        'Boolean 数组的 .sum() 会把 True 当 1，所以计数不用 len，直接 sum。',
        '优秀均分用筛出来那部分的 .mean()，输出时用 f-string 的 :.1f 控制一位小数。'
      ],
      solution: `import numpy as np
scores = np.array([88, 59, 92, 75, 96, 61, 83])
passed = scores[scores >= 60]
excellent = scores[scores > 85]
print("及格人数:", passed.size)
print("优秀人数:", excellent.size)
print(f"优秀均分: {excellent.mean():.1f}")`
    },

    {
      id: 't03',
      title: '广播做列归一化',
      level: 2,
      background: '训练模型前必须做归一化。这里有一批 (4, 3) 的特征，需要按「每一列」做 min-max 归一化，把每列压到 [0, 1]。用 Python 写双重循环要 6 行，用广播只要 3 行。',
      goal: '用 axis=0 的 min/max 和广播，一行完成整批数据的 min-max 归一化。',
      knowledge: ['k05', 'k03', 'k06'],

      requirements: [
        '禁止 for 循环，归一化必须一行写完（利用广播）',
        '必须用 axis=0 计算每一列的最小值和最大值',
        '输出 shape、归一化后第 2 行、各列均值，浮点数保留 3 位小数'
      ],
      input: 'data = np.array([[1., 2., 3.], [4., 5., 6.], [7., 8., 9.], [10., 11., 12.]])',
      expected: `shape: (4, 3)
第2行: [0.333 0.333 0.333]
列均值: [0.5 0.5 0.5]`,

      accept: {
        stdout: `shape: (4, 3)
第2行: [0.333 0.333 0.333]
列均值: [0.5 0.5 0.5]`,
        mustCode: ['axis=0', 'round'],
        forbidCode: ['for '],
        minLines: 5,
        failTips: {
          mustCode: '按列统计必须写 axis=0；输出的小数要用 np.round 控制位数，否则会打印出一长串浮点误差。',
          forbidCode: '出现 for 就说明你在一列一列手动算，这道题要练的正是「一次算完」。',
          stdout: '如果第 2 行全是 0 或 1，检查一下你是按列归一化还是按整块归一化了；如果小数位数很长，检查 round 的位置。'
        }
      },

      hints: [
        '先想清楚：按列归一化时，col_min 的形状应该是 (3,) 还是 (4, 1)？它要能广播到 (4, 3) 上。',
        '公式是 (x - 列最小值) / (列最大值 - 列最小值)，三个量都能用 axis=0 一次算出来。',
        '结构：col_min = data.min(axis=0)；col_max = data.max(axis=0)；norm = (...) / (...)；然后三个 print。'
      ],
      solution: `import numpy as np
data = np.array([[1., 2., 3.], [4., 5., 6.], [7., 8., 9.], [10., 11., 12.]])
col_min = data.min(axis=0)
col_max = data.max(axis=0)
norm = (data - col_min) / (col_max - col_min)
print("shape:", norm.shape)
print("第2行:", np.round(norm[1], 3))
print("列均值:", np.round(norm.mean(axis=0), 3))`
    },

    {
      id: 't04',
      title: '矩阵运算解最小二乘',
      level: 3,
      background: '线性回归的闭式解就是一行矩阵运算：θ = (XᵀX)⁻¹Xᵀy。X 是 3 个样本、2 个特征（外加一列 1 作偏置），y 是 3 个标签。手动推导要写半页纸，写代码只要三个 @。',
      goal: '用矩阵乘法求闭式解 θ，并算出模型对这 3 个样本的预测值。',
      knowledge: ['k07', 'k03'],

      requirements: [
        '必须用 @ 做矩阵乘法，用 np.linalg 里的函数求逆（禁止 for 循环）',
        'X 的第一列全是 1（偏置项），不要漏掉',
        '输出 theta 和预测值，保留 2 位小数，格式见预期输出'
      ],
      input: `X = np.array([[1, 0], [1, 1], [1, 2]], dtype=float)
y = np.array([1, 3, 5], dtype=float)`,
      expected: `theta: [1. 2.]
预测: [1. 3. 5.]`,

      accept: {
        stdout: `theta: [1. 2.]
预测: [1. 3. 5.]`,
        mustCode: ['@', 'linalg'],
        forbidCode: ['for '],
        minLines: 4,
        failTips: {
          mustCode: '这道题只考察矩阵写法：@ 是矩阵乘法，linalg 提供 inv / lstsq。用 for 循环手算就失去意义了。',
          stdout: 'theta 应该是两个数 [1. 2.]，也就是直线 y = 1 + 2x。如果形状是 (2, 1) 或者一堆很小的浮点误差，检查是不是用了 np.round 以及有没有把 X 转置对。'
        }
      },

      hints: [
        '先确认形状：X 是 (3, 2)，y 是 (3,)。Xᵀ 是 (2, 3)，XᵀX 是 (2, 2)。',
        '闭式解三项：求逆 (XᵀX)⁻¹、Xᵀ、再乘 y，全部用 @ 串起来，顺序不能乱。',
        'theta = np.linalg.inv(X.T @ X) @ X.T @ y；预测是 X @ theta（形状 (3,)）。'
      ],
      solution: `import numpy as np
X = np.array([[1, 0], [1, 1], [1, 2]], dtype=float)
y = np.array([1, 3, 5], dtype=float)
theta = np.linalg.inv(X.T @ X) @ X.T @ y
print("theta:", np.round(theta, 2))
print("预测:", np.round(X @ theta, 2))`
    },

    {
      id: 't05',
      title: '图像像素统计',
      level: 2,
      background: '一张 4×4 的灰度图（每个像素 0~255）。质检环节要报告：最亮的像素值、它所在的位置、超过 100 的像素有多少个、以及把亮度截断到 100 之后的整体均值。',
      goal: '用 argmax + unravel_index 定位最亮点，用 clip 做截断，全程不用循环。',
      knowledge: ['k06', 'k08', 'k04'],

      requirements: [
        '定位最亮像素必须用 argmax 配合 np.unravel_index，直接打印 (行, 列)',
        '截断必须用 np.clip，禁止用 if 或循环逐像素处理',
        '输出格式见预期输出，位置写成 (行, 列) 的形式'
      ],
      input: `img = np.array([[10, 20, 30, 40],
                [50, 60, 70, 80],
                [90, 100, 110, 120],
                [130, 140, 150, 160]])`,
      expected: `最大值: 160
位置: (3, 3)
超过100的像素: 6
截断后均值: 71.875`,

      accept: {
        stdout: `最大值: 160
位置: (3, 3)
超过100的像素: 6
截断后均值: 71.875`,
        mustCode: ['argmax', 'unravel_index', 'clip'],
        forbidCode: ['for '],
        minLines: 4,
        failTips: {
          mustCode: '三个 API 各考一件事：argmax 找位置、unravel_index 把扁平下标换成 (行, 列)、clip 做截断。缺哪个就补哪个。',
          stdout: '位置必须打印成 (3, 3) 这种形式。如果打印出 np.int64(3) 之类的字样，说明你把 numpy 标量塞进了元组直接打印，要用 f-string 分别取值。'
        }
      },

      hints: [
        'argmax 给的是扁平下标（0~15），要变回 (行, 列) 需要知道原图的形状。',
        'unravel_index(下标, 形状) 返回一个元组；打印时分别取 [0] 和 [1] 更可控。',
        '统计个数用 (img > 100).sum()；截断用 np.clip(img, 0, 100)，两者都不需要循环。'
      ],
      solution: `import numpy as np
img = np.array([[10, 20, 30, 40],
                [50, 60, 70, 80],
                [90, 100, 110, 120],
                [130, 140, 150, 160]])
print("最大值:", img.max())
pos = np.unravel_index(img.argmax(), img.shape)
print(f"位置: ({pos[0]}, {pos[1]})")
print("超过100的像素:", int((img > 100).sum()))
print("截断后均值:", np.clip(img, 0, 100).mean())`
    },

    {
      id: 't06',
      title: '按分数排名与筛选',
      level: 2,
      background: '五个人的名字和分数分别存在两个数组里。你要出一份「前三名」名单，再找出所有不及格的人，最后给出平均分。难点是排序后名字要跟着分数一起动。',
      goal: '用 argsort 得到排序下标，用 np.where 找出不及格的人。',
      knowledge: ['k08', 'k04', 'k06'],

      requirements: [
        '必须用 np.argsort 排序、用 np.where 定位不及格下标，禁止用 sorted()',
        '前三名按分数从高到低，名字用「, 」连接',
        '平均分直接打印，保留默认精度即可（75.6）'
      ],
      input: `names = np.array(["甲", "乙", "丙", "丁", "戊"])
scores = np.array([72, 95, 58, 88, 65])`,
      expected: `前三名: 乙, 丁, 甲
不及格: 丙
平均分: 75.6`,

      accept: {
        stdout: `前三名: 乙, 丁, 甲
不及格: 丙
平均分: 75.6`,
        mustCode: ['argsort', 'np.where'],
        forbidCode: ['sorted('],
        minLines: 5,
        failTips: {
          mustCode: 'argsort 给的是下标，正好可以拿去索引 names；np.where 拿到的是满足条件的下标数组。这两个是本任务的核心。',
          forbidCode: '不要用 Python 的 sorted()，它会把数组转成 list，也就练不到 argsort 了。',
          stdout: '「前三名」的顺序必须是分数从高到低（95、88、72），不是名字顺序；分隔符是「, 」（逗号加空格）。'
        }
      },

      hints: [
        'argsort 返回的是「从小到大排好序的下标」，要高分在前，把下标数组反转一下。',
        '拿到下标后，names[idx] 就能把名字按同样的顺序取出来；切片 [:3] 取前三。',
        '不及格的下标是 np.where(scores < 60)[0]，再用它索引 names，最后用 ", ".join(...) 拼起来。'
      ],
      solution: `import numpy as np
names = np.array(["甲", "乙", "丙", "丁", "戊"])
scores = np.array([72, 95, 58, 88, 65])
order = np.argsort(scores)[::-1]
print("前三名:", ", ".join(names[order][:3]))
print("不及格:", ", ".join(names[np.where(scores < 60)]))
print("平均分:", scores.mean())`
    }
  ]
};
