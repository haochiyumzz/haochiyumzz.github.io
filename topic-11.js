// data/topic-11.js —— 专题 11：OpenCV 图像处理
// 8 个知识点 + 7 个任务；全部任务 runtime: "local"（Pyodide 里没有 cv2）。
window.CONTENT = window.CONTENT || {};

window.CONTENT['opencv'] = {
  id: 'opencv',
  title: 'OpenCV 图像处理',
  subtitle: '读图、颜色空间、阈值、滤波、形态学、轮廓测量：把一张图变成可量化的数字。',

  why: '缺陷检测、尺寸测量、显微计数，这些工业任务的第一步都不是深度学习，而是把图像处理干净：去噪、二值化、把目标和背景分开、量出面积和长宽。OpenCV 就是这套工具的标准库，五分钟能写出一个原型，用来验证「这条路走不走得通」，再决定要不要上模型。不会 OpenCV，你连数据长什么样都看不清。',
  role: '阶段 2 的收口。前面 CNN 学的是「让网络自己找特征」，这一章学的是「人先把图像变成干净的二值图」。工业项目里两者常常组合：OpenCV 做预处理和粗定位，CNN 做精细分类。',
  prereq: '会 NumPy 的数组与切片；知道像素、通道、灰度这些概念。不需要图像处理基础，本章从 imread 讲起。',
  outcome: '能写一条完整的预处理流水线（去噪 → 阈值 → 形态学 → 轮廓），量出目标的面积、周长、外接矩形，并输出一张带标注的结果图；知道光照不均、噪声类型不同时该换哪个参数。',

  knowledge: [
    {
      id: 'k01',
      title: '图像的读取与保存',
      concept: 'cv2.imread 把图读成 H×W×C 的 uint8 数组（BGR），cv2.imwrite 写回磁盘；路径含中文要绕道。',
      explain: 'OpenCV 读图就一行：img = cv2.imread("a.jpg")。返回的是 numpy 数组，形状 (高, 宽, 通道)，dtype 是 uint8（0~255）。两个坑几乎人人都踩：一是读失败不报错，只返回 None——路径写错、文件不存在，后面所有操作都会 AttributeError；二是路径含中文时，Windows 上的 OpenCV 用 ANSI 编码打开文件，读不到。前者的解法是每次都断言 if img is None；后者用 np.fromfile + cv2.imdecode 绕开。保存同理：cv2.imwrite 对中文路径也会失败，用 cv2.imencode + tofile。',
      scenario: '批量处理 300 张显微图，脚本跑完发现 20 张没输出——全是文件名带中文。改成 imdecode 读、imencode 写，一次解决。',

      code: `import cv2, numpy as np
img = np.zeros((80, 120, 3), dtype=np.uint8)
img[20:60, 30:90] = (0, 128, 255)
cv2.imwrite("demo.png", img)
back = cv2.imread("demo.png")
print("shape:", back.shape, "dtype:", back.dtype)
print("读取失败时返回:", cv2.imread("nope.png"))`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：造一张 80×120 的黑图（3 通道），用 numpy 造图比找素材快。',
        '第 3 行：往中间画一块橙色的矩形（BGR 顺序：(0,128,255) 是橙色）。',
        '第 4 行：存成 PNG。',
        '第 5 行：读回来，形状 (80, 120, 3)、dtype uint8——这就是 OpenCV 的图像格式。',
        '第 6 行：打印形状和类型，确认读进来的和图对得上。',
        '第 7 行：读一个不存在的文件不会抛异常，只返回 None，这是最常见的翻车点。'
      ],

      pitfalls: [
        '不检查 imread 的返回值：路径错了它只返回 None，你会在后面某一行收到莫名其妙的 AttributeError。',
        '路径含中文：Windows 下 imread/imwrite 会静默失败，用 np.fromfile + cv2.imdecode 解决。',
        '以为 imwrite 会覆盖失败：返回 False 时不会报错，批量处理时要检查返回值。'
      ],
      confusions: [
        'imread 与 imdecode：前者按路径读（受中文路径影响），后者从内存字节解码，路径问题用它绕开。',
        '读入后的形状与显示：数组是 (H, W, C)，但 matplotlib 显示时也认这个顺序，cv2.imshow 则要求 BGR。'
      ],
      checklist: [
        '能读写一张图并打印形状与 dtype。',
        '知道 imread 失败返回 None 而不是抛异常。',
        '会处理中文路径。'
      ],
      quiz: [
        {
          q: 'cv2.imread 读一个不存在的文件会怎样？',
          options: ['抛 FileNotFoundError', '返回 None', '返回空数组', '程序直接退出'],
          answer: 1,
          explain: 'OpenCV 不抛异常，静默返回 None，所以要自己判断。'
        },
        {
          q: 'Windows 上路径含中文导致 imread 失败，应该？',
          options: [
            '改文件名',
            '用 np.fromfile 读字节再用 cv2.imdecode 解码',
            '用 PIL 代替',
            '没办法'
          ],
          answer: 1,
          explain: 'OpenCV 用系统编码打开文件，中文路径会失败；走内存解码可以绕开。'
        }
      ]
    },

    {
      id: 'k02',
      title: '颜色空间：BGR 与 RGB',
      concept: 'OpenCV 默认按 BGR 存彩色图，而 matplotlib/PIL 用 RGB；顺序搞反不会报错，但颜色全错。',
      explain: '为什么是 BGR？这是 OpenCV 早期的历史包袱（当年相机厂商的字节序），一直没改。后果是：你用 cv2.imread 读进来直接 plt.imshow，红色会变成蓝色。解决办法就一行 cv2.cvtColor(img, cv2.COLOR_BGR2RGB)，但你必须记得做。反过来，把 PIL 读的 RGB 图直接给 cv2.imwrite，存出来的颜色也是错的。这条规则要背下来：**凡是 OpenCV 和外部库交界的地方，都要检查颜色顺序**。深度学习里更狠：预训练模型都是在 RGB 上训的，喂 BGR 进去不会报错，准确率悄悄掉十几个点。',
      scenario: '用 OpenCV 读图、用 matplotlib 画框做可视化，结果框是绿色的但显示成红色——忘了 BGR2RGB。这种 bug 不报错，只能靠肉眼发现。',

      code: `import cv2, numpy as np
img = np.zeros((2, 2, 3), dtype=np.uint8)
img[:, :] = (255, 0, 0)
print("BGR 像素:", img[0, 0].tolist())
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
print("转 RGB 后:", rgb[0, 0].tolist())`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：造一个 2×2 的图。',
        '第 3 行：把所有像素设成 (255, 0, 0)，在 BGR 里这是纯蓝。',
        '第 4 行：打印出来是 [255, 0, 0]——第一个分量是 B。',
        '第 5 行：用 COLOR_BGR2RGB 转换，通道顺序对调。',
        '第 6 行：变成 [0, 0, 255]，现在第一个分量是 R，可以直接给 matplotlib。'
      ],

      pitfalls: [
        '把 BGR 图直接喂给 matplotlib：红蓝互换，不报错。',
        '把 RGB 数组交给 cv2.imwrite：存出来的图颜色也是错的。',
        '喂给预训练模型前不检查通道：ImageNet 模型要 RGB，喂 BGR 准确率会掉。'
      ],
      confusions: [
        'cvtColor(BGR2RGB) 与 img[:, :, ::-1]：前者是官方转换（还能转其他空间），后者是切片倒序，效果一样但可读性差。',
        '颜色空间与通道顺序：颜色空间是「用什么模型描述颜色」（RGB/HSV/Lab），通道顺序只是同一空间里的排列。'
      ],
      checklist: [
        '能说出 OpenCV 为什么是 BGR。',
        '能写出一行 BGR→RGB 转换。',
        '知道在交界处（OpenCV ↔ matplotlib/模型）必须检查顺序。'
      ],
      quiz: [
        {
          q: 'cv2.imread 读入的彩色图，颜色通道顺序是？',
          options: ['RGB', 'BGR', 'HSV', '灰度'],
          answer: 1,
          explain: 'OpenCV 的历史约定是 BGR，交给其他库前要转。'
        },
        {
          q: 'BGR 图直接 plt.imshow 会怎样？',
          options: ['报错', '红蓝互换，颜色不对', '自动转换', '变成灰度'],
          answer: 1,
          explain: 'matplotlib 按 RGB 解释，通道顺序错位就红蓝颠倒。'
        }
      ]
    },

    {
      id: 'k03',
      title: '灰度化与通道操作',
      concept: 'cvtColor(BGR2GRAY) 按人眼亮度加权（0.114B + 0.587G + 0.299R）把三通道压成一通道；也可以用切片单独取某个通道。',
      explain: '绝大多数图像处理只需要亮度，不需要颜色，所以第一步几乎总是转灰度：数据量降到 1/3，计算快三倍，而且阈值、轮廓这些算法本来就是为单通道设计的。注意灰度不是简单平均——人眼对绿色最敏感、蓝色最不敏感，所以加权系数是 0.114/0.587/0.299。直接 img.mean(axis=2) 得到的灰度看起来会「发灰」，因为忽略了感知权重。另一种操作是取单通道：img[:, :, 0] 拿蓝色通道，常用来做「只看红色荧光」这类任务。转完灰度记得检查 shape 从 (H,W,3) 变成 (H,W)。',
      scenario: '荧光显微图里，目标只在绿色通道亮，那就直接取 img[:, :, 1]，比转灰度更干净——因为灰度会把另外两个通道的背景噪声也混进来。',

      code: `import cv2, numpy as np
img = np.array([[[255, 0, 0], [0, 255, 0]]], dtype=np.uint8)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
print("灰度 shape:", gray.shape)
print("灰度值:", gray.tolist())
print("单通道:", img[:, :, 0].shape)`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：造两个像素：一个纯蓝 (255,0,0)、一个纯绿 (0,255,0)（BGR 顺序）。',
        '第 3 行：转灰度，按 0.114/0.587/0.299 加权。',
        '第 4 行：形状从 (1,2,3) 变成 (1,2)——三通道被压掉了。',
        '第 5 行：纯蓝对应 29、纯绿对应 150，说明绿色权重大得多。',
        '第 6 行：用切片取第 0 个通道，形状 (1,2)，这就是「只看蓝色」。'
      ],

      pitfalls: [
        '用 mean(axis=2) 当灰度：忽略感知权重，结果偏亮、对比度差。',
        '转完灰度还按三通道取像素：gray[y, x] 是标量，写成 gray[y, x, 0] 会报错。',
        '在灰度图上用彩色参数：cv2.rectangle 的 color 传 (0,255,0) 会报错，要传 255。'
      ],
      confusions: [
        'BGR2GRAY 与取单通道：前者是加权混合，后者是只留一个通道，用途不同。',
        '灰度与二值：灰度还是 0~255 的连续值，二值只剩 0/255。'
      ],
      checklist: [
        '能转灰度并说出形状变化。',
        '知道灰度是加权而不是平均。',
        '会用切片取单个通道。'
      ],
      quiz: [
        {
          q: '转灰度后图像的 shape 变化是？',
          options: ['(H,W,3) → (H,W)', '(H,W,3) → (H,W,1)', '不变', '(H,W) → (H,W,3)'],
          answer: 0,
          explain: 'OpenCV 的灰度图是二维数组，没有通道维。'
        },
        {
          q: '灰度化的加权系数里，权重最大的是？',
          options: ['蓝色', '绿色', '红色', '三者相同'],
          answer: 1,
          explain: '人眼对绿光最敏感，系数 0.587；蓝光只有 0.114。'
        }
      ]
    },

    {
      id: 'k04',
      title: '阈值分割与 Otsu',
      concept: 'threshold 按一个固定值把灰度图分成 0/255；Otsu 自动选一个让类间方差最大的阈值。',
      explain: '二值化是「把图像变成非黑即白」：大于阈值的变 255，小于的变 0。固定阈值简单，但换个光照条件就失效——暗图里目标可能整体低于 128，全被判成背景。Otsu 的思路是：遍历所有可能的阈值，选那个让「前景和背景分得最开」的（类间方差最大）。它不需要你猜数字，对整体亮度变化也不敏感。但它有前提：直方图要接近双峰。如果图像大部分是背景、目标只占几个像素，Otsu 会退化（切在极端值）。另外还有 THRESH_BINARY_INV、THRESH_TRUNC 等类型，做「找暗目标」或「截断亮部」时会用到。',
      scenario: '一批显微图有的拍得亮、有的拍得暗。固定阈值 128 在暗图上一片全黑，改成 Otsu 之后三批图都能分出目标，不用逐张调参。',

      code: `import cv2, numpy as np
gray = np.array([[10, 60, 120, 200]], dtype=np.uint8)
_, binary = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY)
t, otsu = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
print("固定阈值结果:", binary.tolist())
print("Otsu 阈值:", int(t))`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：一行四列的灰度值：10、60、120、200。',
        '第 3 行：固定阈值 100，大于 100 的变 255，其余变 0。',
        '第 4 行：Otsu 模式，阈值参数填 0 让它自己算（THRESH_OTSU 要和其他类型相加）。',
        '第 5 行：结果 [0, 0, 255, 255]，前两个是背景、后两个是前景。',
        '第 6 行：Otsu 算出的阈值是 60——正好落在两个簇之间。'
      ],

      pitfalls: [
        'Otsu 只用于 8 位单通道图：彩色图或 float 图会报错，先转灰度。',
        '直方图不是双峰还硬用 Otsu：目标占比极小时阈值会退化，改用自适应阈值或手动调。',
        '忘了 THRESH_OTSU 要和 THRESH_BINARY 相加：只写 THRESH_OTSU 会得到意外结果。'
      ],
      confusions: [
        '固定阈值与 Otsu：前者要人工调、对光照敏感；后者自动、依赖双峰假设。',
        'THRESH_BINARY 与 THRESH_BINARY_INV：前者亮的变白，后者反过来（找暗目标时用）。'
      ],
      checklist: [
        '能写出固定阈值二值化并解释参数含义。',
        '知道 Otsu 的适用前提与失效场景。',
        '会按「找亮目标还是暗目标」选 THRESH_BINARY 或 INV。'
      ],
      quiz: [
        {
          q: 'Otsu 方法的核心思想是？',
          options: [
            '取图像的平均灰度作为阈值',
            '遍历阈值，选让前景背景类间方差最大的那个',
            '固定用 128',
            '取最大灰度的一半'
          ],
          answer: 1,
          explain: '类间方差最大等价于两类分得最开；不是平均也不是固定值。'
        },
        {
          q: '用 Otsu 时，cv2.threshold 的阈值参数应该填？',
          options: ['128', '0', '255', '不需要填'],
          answer: 1,
          explain: '填 0 占位，实际阈值由 THRESH_OTSU 算出来并通过返回值给出。'
        }
      ]
    },

    {
      id: 'k05',
      title: '自适应阈值',
      concept: '自适应阈值对每个像素取邻域均（或高斯加权）再减常数作为局部阈值，专门对付光照不均。',
      explain: '一张纸左边被灯照亮、右边发暗，全局阈值只能照顾一边：亮度高的那边全变白，暗的那边全变黑。自适应阈值的做法是「就地判断」——每个像素只和自己的邻居比：比周围平均值亮出 C 以上就算前景。这样阴影区里的目标依然能分出来。两个参数要调：blockSize（邻域大小，必须是奇数）和 C（偏移量，越大越严格、前景越少）。blockSize 太小会把噪声当目标，太大又退化成全局阈值。代价是噪点更明显、速度更慢，所以通常先高斯模糊再自适应。',
      scenario: '扫描件文档识别：纸面有阴影，全局阈值把右下角整片判成文字。换成 adaptiveThreshold（blockSize=11, C=5）之后，阴影消失、笔画完整。',

      code: `import cv2, numpy as np
g = np.tile(np.arange(0, 200, 10, dtype=np.uint8), (100, 1))
_, fixed = cv2.threshold(g, 128, 255, cv2.THRESH_BINARY)
a = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 11, 5)
print("固定阈值前景:", int((fixed == 255).sum()))
print("自适应前景:", int((a == 255).sum()))`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：造一张「从左到右逐渐变亮」的图（0 到 190），模拟光照渐变。',
        '第 3 行：固定阈值 128，只有右半部分能过线。',
        '第 4 行：自适应阈值：11×11 邻域取均值、减 5，每个像素跟自己周围比。',
        '第 5 行：固定阈值只有 700 个前景——左半边全丢了。',
        '第 6 行：自适应有 1700 个，渐变区里也能分出边缘，这就是它的价值。'
      ],

      pitfalls: [
        'blockSize 传偶数：OpenCV 要求奇数，直接报错。',
        'C 设得太大：前景被削得太狠，细小的目标直接消失。',
        '不先去噪就自适应：邻域统计被噪声带偏，结果全是麻点。'
      ],
      confusions: [
        '自适应阈值与 Otsu：前者是局部策略（每个像素一个阈值），后者是全局策略（整张图一个阈值）。',
        'MEAN_C 与 GAUSSIAN_C：前者邻域等权平均，后者按距离加权，后者对噪声更稳。'
      ],
      checklist: [
        '能说清光照不均时固定阈值为什么失效。',
        '会调 blockSize 和 C 两个参数。',
        '知道自适应之前通常要先模糊。'
      ],
      quiz: [
        {
          q: '光照不均时，最合适的二值化方法是？',
          options: ['固定阈值 128', 'Otsu', '自适应阈值', '不处理直接找轮廓'],
          answer: 2,
          explain: '自适应用局部邻域做阈值，能跟上亮度的缓慢变化。'
        },
        {
          q: 'adaptiveThreshold 的 blockSize 参数必须是？',
          options: ['偶数', '奇数', '2 的幂', '任意整数'],
          answer: 1,
          explain: '邻域必须以当前像素为中心，所以边长是奇数。'
        }
      ]
    },

    {
      id: 'k06',
      title: '滤波与去噪',
      concept: '均值滤波模糊均匀噪声，高斯滤波按距离加权、适合高斯噪声，中值滤波取邻域中位数、专治椒盐噪声。',
      explain: '噪声分两类，对应两种滤波器。椒盐噪声是「随机几个像素变成纯黑或纯白」——这种用中值滤波最有效，因为排序后取中间值，孤立的极值会被直接丢掉。高斯噪声是「每个像素都叠加一点随机扰动」——用高斯滤波，邻域按距离加权，中心像素权重最大，边缘被平滑。均值滤波最简单但对椒盐噪声无能为力（它会把极值平均进去，只是变灰而不是消失）。选择的关键是先判断噪声类型：图像上有没有孤立的白点/黑点？有就用中值；整体发毛、颗粒感强，用高斯。核越大越平滑，但也越糊——细节和噪声往往一起被抹掉。',
      scenario: '工业相机在暗光下拍的图有椒盐点，先 medianBlur(k=3) 去掉，再 GaussianBlur 平滑，最后才二值化——顺序反了会把噪点放大成目标。',

      code: `import cv2, numpy as np
img = np.zeros((5, 5), dtype=np.uint8)
img[2, 2] = 255
print("原图总和:", int(img.sum()))
print("均值滤波中心:", cv2.blur(img, (3, 3))[2, 2])
print("中值滤波中心:", cv2.medianBlur(img, 3)[2, 2])`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：造一张 5×5 的黑图。',
        '第 3 行：把中心一个像素点亮到 255——模拟一个椒盐噪点。',
        '第 4 行：全图只有这一个亮点，总和就是 255。',
        '第 5 行：均值滤波后中心变成 255/9 ≈ 28，噪点被摊薄了但还是存在（变灰）。',
        '第 6 行：中值滤波后中心是 0，噪点被彻底干掉——这就是两者的本质差别。'
      ],

      pitfalls: [
        '用高斯滤波处理椒盐噪声：极值被平均进去，变成一片灰斑，噪点没消失。',
        '核越大越好：3×3 够用就别上 7×7，细节会和噪声一起糊掉。',
        '先二值化再去噪：噪声已经被固化成黑白块，中值滤波也救不回来。'
      ],
      confusions: [
        '均值与高斯：前者邻域等权，后者距离越近权重越大，后者更自然、边缘保留稍好。',
        '滤波与形态学：前者做加权平均（平滑），后者取局部极值（腐蚀/膨胀），目的不同。'
      ],
      checklist: [
        '能按噪声类型选对滤波器。',
        '知道中值滤波为什么能去椒盐噪声。',
        '明白核大小与细节丢失的权衡。'
      ],
      quiz: [
        {
          q: '图像上有随机白点黑点（椒盐噪声），应该用？',
          options: ['均值滤波', '高斯滤波', '中值滤波', '不处理'],
          answer: 2,
          explain: '中值取邻域排序的中间值，孤立极值会被直接排除。'
        },
        {
          q: '均值滤波对椒盐噪声的效果是？',
          options: [
            '完全去除',
            '把噪点摊成一片灰，边缘变糊，噪点还在',
            '让噪点更亮',
            '没有影响'
          ],
          answer: 1,
          explain: '平均只是把极值分给邻居，视觉上变成灰斑，并没有消除。'
        }
      ]
    },

    {
      id: 'k07',
      title: '形态学操作',
      concept: '腐蚀让前景收缩、去掉小亮点；膨胀让前景扩张、填补小洞；开运算=先腐蚀后膨胀（去小噪点），闭运算=先膨胀后腐蚀（补小洞）。',
      explain: '形态学是「按形状做集合运算」。腐蚀：用一个核扫过图像，只有当核覆盖的区域全是前景时中心才保留——效果是前景变瘦、细小的连接断开、孤立亮点消失。膨胀反过来，只要邻域有前景中心就变前景——前景变胖、小洞被填上。把两者组合：先腐蚀再膨胀叫开运算，能去掉比核小的噪点而大致保持目标大小；先膨胀再腐蚀叫闭运算，能填上目标内部的小孔洞。参数只有一个：核的大小。核越大，去掉/填补的东西越大，同时目标形状也被改变得越多。在「二值化之后、找轮廓之前」这一步，开运算是标配。',
      scenario: '二值化后图上有几十个 1~2 像素的噪点，直接找轮廓会得到几百个假目标。先做一次 3×3 开运算，噪点全消失，只剩三个真实目标。',

      code: `import cv2, numpy as np
img = np.zeros((5, 5), dtype=np.uint8)
img[2, 2] = 255
k = np.ones((3, 3), np.uint8)
print("腐蚀后中心:", cv2.erode(img, k)[2, 2])
print("膨胀后非零像素:", int((cv2.dilate(img, k) > 0).sum()))`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：5×5 的黑图。',
        '第 3 行：中心一个亮点。',
        '第 4 行：3×3 的全 1 核，形态学的结构元素。',
        '第 5 行：腐蚀要求 3×3 邻域全是前景才保留，单个亮点直接被抹掉，结果是 0。',
        '第 6 行：膨胀反过来，一个点扩成 3×3 共 9 个像素。'
      ],

      pitfalls: [
        '开运算核太大：噪点没了，目标也被啃掉一圈，面积测量偏小。',
        '把开运算和闭运算搞反：开=先腐后膨（去小点），闭=先膨后腐（补小洞）。',
        '在灰度图上直接做形态学：效果和预期不同，通常先二值化再操作。'
      ],
      confusions: [
        '开运算与闭运算：前者去「小的前景噪点」，后者补「小的背景空洞」。',
        '腐蚀与开运算：腐蚀会缩小目标，开运算恢复大小，只去掉放不下的部分。'
      ],
      checklist: [
        '能说清腐蚀与膨胀各自的效果。',
        '知道开运算去哪类噪声、闭运算补哪类洞。',
        '会按噪点大小选核尺寸。'
      ],
      quiz: [
        {
          q: '要去掉二值图上的小噪点，同时保持目标大小基本不变，应该用？',
          options: ['腐蚀', '膨胀', '开运算', '闭运算'],
          answer: 2,
          explain: '开运算 = 先腐蚀去噪点，再膨胀把目标长回来。'
        },
        {
          q: '目标内部有小孔洞，应该用？',
          options: ['腐蚀', '膨胀', '开运算', '闭运算'],
          answer: 3,
          explain: '闭运算 = 先膨胀补洞，再腐蚀恢复边界。'
        }
      ]
    },

    {
      id: 'k08',
      title: '轮廓检测与测量',
      concept: 'findContours 找出所有前景边界；contourArea/arcLength 量面积周长，boundingRect/minAreaRect 给外接矩形。',
      explain: '轮廓是「同一个连通区域的外边界点集」。findContours 返回两个东西：轮廓列表（每个是 N×1×2 的点数组）和层级信息（谁套在谁里面）。测尺寸就用 contourArea 和 arcLength——注意面积是「像素个数」，要换算成物理单位得乘以像素当量（比如 1 像素 = 5 微米）。外接矩形有两种：boundingRect 给轴对齐的 (x,y,w,h)，简单但不紧凑；minAreaRect 给最小面积旋转矩形，能拿到旋转角，适合斜放的目标。实战里常按面积过滤：太小的当噪声丢掉，太大的当背景或伪影。',
      scenario: '数细胞：二值化 → 开运算 → findContours → 按面积过滤掉 <50 像素的碎片 → 统计个数和平均直径。整套流程不到 15 行。',

      code: `import cv2, numpy as np
img = np.zeros((50, 50), dtype=np.uint8)
cv2.rectangle(img, (10, 10), (30, 40), 255, -1)
contours, _ = cv2.findContours(img, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
c = contours[0]
print("轮廓数:", len(contours))
print("面积:", cv2.contourArea(c))
print("外接矩形宽高:", cv2.boundingRect(c)[2:])`,
      codeWalk: [
        '第 1 行：导入 cv2 和 numpy。',
        '第 2 行：50×50 的黑图。',
        '第 3 行：画一个实心矩形，-1 表示填充。',
        '第 4 行：找轮廓，RETR_EXTERNAL 只要最外层，CHAIN_APPROX_SIMPLE 压缩直线上的点。',
        '第 5 行：只有一个目标，取第一个轮廓。',
        '第 6 行：轮廓数为 1。',
        '第 7 行：面积 600.0（像素单位，浮点数）。',
        '第 8 行：boundingRect 返回 (x, y, w, h)，取后两位是 21×31。'
      ],

      pitfalls: [
        '把轮廓面积当实际面积：单位是像素²，要乘像素当量才能变成 mm²。',
        '不做面积过滤：噪点和伪影也会成为轮廓，数量虚高。',
        'findContours 的返回值版本差异：OpenCV 3 返回三个值，4 以后返回两个，网上老代码会报错。'
      ],
      confusions: [
        'boundingRect 与 minAreaRect：前者轴对齐、简单；后者最小面积、可带旋转角。',
        '轮廓面积与像素计数：contourArea 用格林公式算多边形面积，实心区域的像素数会差一点。'
      ],
      checklist: [
        '能找出轮廓并数出个数。',
        '能量面积、周长、外接矩形。',
        '知道面积要换算物理单位才有意义。'
      ],
      quiz: [
        {
          q: 'cv2.findContours 在 OpenCV 4+ 返回几个值？',
          options: ['1', '2', '3', '4'],
          answer: 1,
          explain: '返回 (contours, hierarchy) 两个；OpenCV 3 才是三个。'
        },
        {
          q: '要拿到目标的最小外接旋转矩形，应该用？',
          options: ['boundingRect', 'minAreaRect', 'contourArea', 'arcLength'],
          answer: 1,
          explain: 'minAreaRect 返回 ((cx,cy),(w,h),angle)，boundingRect 只给轴对齐矩形。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '读图并体检',
      level: 1,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '拿到一张图，第一件事不是处理，是确认它到底读进来了没有、多大、什么类型。这三行检查能省掉后面 80% 的玄学报错。',
      goal: '用 numpy 造图、imwrite 存盘、imread 读回，打印形状、dtype 和通道数。',
      knowledge: ['k01', 'k02'],

      requirements: [
        '用 np.zeros((120, 160, 3), uint8) 造图，在中间画一块 (0, 128, 255) 的矩形',
        '存成 demo.png 再用 cv2.imread 读回来',
        '打印 shape、dtype 和通道数'
      ],
      input: '无输入，图像由代码生成',
      expected: `shape: (120, 160, 3)
dtype: uint8
通道数: 3`,

      accept: {
        stdout: `shape: (120, 160, 3)
dtype: uint8
通道数: 3`,
        mustCode: ['imread', 'imwrite', 'shape'],
        forbidCode: [],
        minLines: 5,
        failTips: {
          mustCode: '必须真的存盘再读回来：imwrite、imread 都要出现，只看内存里的数组不算。',
          stdout: '形状是 (高, 宽, 通道) = (120, 160, 3)，别把宽高写反。'
        }
      },

      hints: [
        'np.zeros 的 shape 是 (高, 宽, 通道)，不是 (宽, 高, 通道)。',
        '往图上画可以用切片赋值：img[20:60, 30:90] = (0, 128, 255)。',
        '读回来先判 None 再取属性，避免路径问题导致 AttributeError。'
      ],
      solution: `import cv2, numpy as np
img = np.zeros((120, 160, 3), dtype=np.uint8)
img[20:60, 30:90] = (0, 128, 255)
cv2.imwrite("demo.png", img)
back = cv2.imread("demo.png")
print("shape:", back.shape)
print("dtype:", back.dtype)
print("通道数:", back.shape[2])`
    },

    {
      id: 't02',
      title: '灰度化的代价与收益',
      level: 1,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '把彩色图转灰度能省多少？不只是文件小，内存直接降到三分之一。这题用随机图对比原始字节和磁盘文件大小。',
      goal: '转灰度并对比内存占用与文件大小。',
      knowledge: ['k03', 'k01'],

      requirements: [
        '用 200×200 的随机彩色图（cv2.randu 造，保证可压缩性有差异）',
        '转灰度后分别存成 color.png 和 gray.png',
        '打印两者的 nbytes，以及「灰度文件更小」的布尔值'
      ],
      input: '无输入，图像由代码生成',
      expected: `彩色原始字节: 120000
灰度原始字节: 40000
灰度文件更小: True`,

      accept: {
        stdout: `彩色原始字节: 120000
灰度原始字节: 40000
灰度文件更小: True`,
        mustCode: ['cvtColor', 'imwrite', 'nbytes'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '必须用 cvtColor 转灰度，并真的写两个文件后比较大小。',
          stdout: '200×200×3 = 120000 字节，灰度是 200×200 = 40000，正好三分之一。'
        }
      },

      hints: [
        'cv2.randu(img, 0, 255) 可以给整张图填随机值。',
        'nbytes 是 numpy 的属性，直接用。',
        '文件大小用 os.path.getsize 取。'
      ],
      solution: `import cv2, numpy as np, os
img = np.zeros((200, 200, 3), dtype=np.uint8)
cv2.randu(img, 0, 255)
cv2.imwrite("color.png", img)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
cv2.imwrite("gray.png", gray)
print("彩色原始字节:", img.nbytes)
print("灰度原始字节:", gray.nbytes)
print("灰度文件更小:", os.path.getsize("gray.png") < os.path.getsize("color.png"))`
    },

    {
      id: 't03',
      title: '固定阈值 vs Otsu',
      level: 2,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '同一套参数（阈值 128）在亮图和暗图上表现完全不同。这题造两张亮度差一倍的图，看固定阈值怎么失效、Otsu 怎么自适应。',
      goal: '在亮图与暗图上分别用固定阈值和 Otsu，对比前景像素数。',
      knowledge: ['k04'],

      requirements: [
        '造两张 8×8 图：暗图中心 4×4 区域灰度 90，亮图同样位置灰度 190，其余为 0',
        '分别用阈值 128 和 Otsu 二值化，统计 255 的像素数',
        '最后判断「Otsu 在暗图上找回的目标比固定阈值多」'
      ],
      input: '无输入，两张图由代码生成',
      expected: `暗图 固定阈值前景: 0
暗图 Otsu 前景: 16
亮图 固定阈值前景: 16
亮图 Otsu 前景: 16
Otsu 在暗图上更好: True`,

      accept: {
        stdout: `暗图 固定阈值前景: 0
暗图 Otsu 前景: 16
亮图 固定阈值前景: 16
亮图 Otsu 前景: 16
Otsu 在暗图上更好: True`,
        mustCode: ['threshold', 'THRESH_OTSU'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '必须真的调用 cv2.threshold 两次，Otsu 那次要带 THRESH_OTSU 标志。',
          stdout: '暗图目标灰度 90 低于 128，固定阈值一个都留不下；Otsu 会把阈值压到 90 以下，16 个全找回。'
        }
      },

      hints: [
        '两张图结构一样，只是目标灰度不同：90 和 190。',
        'Otsu 的标志写在 type 参数里：cv2.THRESH_BINARY + cv2.THRESH_OTSU。',
        '统计前景用 int((binary == 255).sum())。'
      ],
      solution: `import cv2, numpy as np
dim = np.zeros((8, 8), dtype=np.uint8)
dim[2:6, 2:6] = 90
bright = np.zeros((8, 8), dtype=np.uint8)
bright[2:6, 2:6] = 190
_, fd = cv2.threshold(dim, 128, 255, cv2.THRESH_BINARY)
_, od = cv2.threshold(dim, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
_, fb = cv2.threshold(bright, 128, 255, cv2.THRESH_BINARY)
_, ob = cv2.threshold(bright, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
print("暗图 固定阈值前景:", int((fd == 255).sum()))
print("暗图 Otsu 前景:", int((od == 255).sum()))
print("亮图 固定阈值前景:", int((fb == 255).sum()))
print("亮图 Otsu 前景:", int((ob == 255).sum()))
print("Otsu 在暗图上更好:", int((od == 255).sum()) > int((fd == 255).sum()))`
    },

    {
      id: 't04',
      title: '椒盐噪声：中值 vs 高斯',
      level: 2,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '一张均匀灰图（128）上撒了一批纯黑纯白的点。用两种滤波各处理一遍，比较「离原始灰度有多远」——你会发现中值滤波几乎完全恢复。',
      goal: '给图加椒盐噪声，用中值和两种滤波处理并对比误差。',
      knowledge: ['k06'],

      requirements: [
        '造 40×40 的灰度 128 底图，用固定规则在两条对角线上撒 255 和 0（每 4 个像素一个）',
        '分别做 medianBlur(3) 和 GaussianBlur((3,3), 0)',
        '计算各自相对灰度 128 的绝对误差总和，并判断中值是否更好'
      ],
      input: '无输入，噪声按固定规则添加',
      expected: `噪声后误差: 2550
中值滤波误差: 0
高斯滤波误差: 2320
中值更适合椒盐: True`,

      accept: {
        stdout: `噪声后误差: 2550
中值滤波误差: 0
高斯滤波误差: 2320
中值更适合椒盐: True`,
        mustCode: ['medianBlur', 'GaussianBlur'],
        forbidCode: [],
        minLines: 10,
        failTips: {
          mustCode: '两种滤波都要真的调用：medianBlur 和 GaussianBlur。',
          stdout: '中值滤波误差是 0——孤立极值被完全丢掉；高斯滤波只是把噪点摊开，误差仍有 2320。'
        }
      },

      hints: [
        '噪声用循环按固定步长撒点，保证每次结果一样。',
        '算误差前先转 int，uint8 相减会溢出。',
        '误差 = |像素 - 128| 求和，用 np.abs(...).sum()。'
      ],
      solution: `import cv2, numpy as np
clean = np.full((40, 40), 128, dtype=np.uint8)
noisy = clean.copy()
for i in range(0, 40, 4):
    noisy[i, i] = 255
    noisy[i, 39 - i] = 0
print("噪声后误差:", int(np.abs(noisy.astype(int) - 128).sum()))
med = cv2.medianBlur(noisy, 3)
gau = cv2.GaussianBlur(noisy, (3, 3), 0)
print("中值滤波误差:", int(np.abs(med.astype(int) - 128).sum()))
print("高斯滤波误差:", int(np.abs(gau.astype(int) - 128).sum()))
print("中值更适合椒盐:", int(np.abs(med.astype(int) - 128).sum()) < int(np.abs(gau.astype(int) - 128).sum()))`
    },

    {
      id: 't05',
      title: '开运算去噪后数目标',
      level: 2,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '二值图上除了两个真实目标，还有一串 1 像素宽的碎点。直接数轮廓会得到 9 个；做一次开运算，只剩 2 个。',
      goal: '用开运算去掉细小噪点，再统计轮廓数量。',
      knowledge: ['k07', 'k08'],

      requirements: [
        '画两个 21×21 的实心方块，再在中间画一列 1 像素宽的短线段当噪声',
        '分别在开运算前后调用 findContours，打印轮廓数',
        '再用面积 > 50 过滤一次，确认只剩真实目标'
      ],
      input: '无输入，图形由代码绘制',
      expected: `处理前轮廓数: 9
处理后轮廓数: 2
面积大于 50 的轮廓: 2`,

      accept: {
        stdout: `处理前轮廓数: 9
处理后轮廓数: 2
面积大于 50 的轮廓: 2`,
        mustCode: ['morphologyEx', 'MORPH_OPEN', 'findContours'],
        forbidCode: [],
        minLines: 9,
        failTips: {
          mustCode: '必须用 morphologyEx + MORPH_OPEN 做开运算，再 findContours 数轮廓。',
          stdout: '噪声是 1 像素宽的短线段，3×3 开运算会把它们整段吃掉；两个方块尺寸远大于核，基本不变。'
        }
      },

      hints: [
        '开运算：cv2.morphologyEx(img, cv2.MORPH_OPEN, kernel)，kernel 用 np.ones((3,3), uint8)。',
        'findContours 在 4.x 返回两个值，别按老代码写三个。',
        '面积过滤用 cv2.contourArea(c) > 50。'
      ],
      solution: `import cv2, numpy as np
img = np.zeros((100, 100), dtype=np.uint8)
cv2.rectangle(img, (10, 10), (30, 30), 255, -1)
cv2.rectangle(img, (60, 60), (80, 80), 255, -1)
for x in range(40, 60, 3):
    img[x, 40] = 255
before, _ = cv2.findContours(img, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print("处理前轮廓数:", len(before))
k = np.ones((3, 3), np.uint8)
opened = cv2.morphologyEx(img, cv2.MORPH_OPEN, k)
after, _ = cv2.findContours(opened, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print("处理后轮廓数:", len(after))
big = [c for c in after if cv2.contourArea(c) > 50]
print("面积大于 50 的轮廓:", len(big))`
    },

    {
      id: 't06',
      title: '量出每个轮廓的尺寸',
      level: 2,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '数出目标是第一步，量出它多大才是交付物。这题对两个目标分别算面积、周长、最小外接矩形的宽高，按面积从大到小输出。',
      goal: '对每个轮廓输出面积、周长和最小外接矩形尺寸。',
      knowledge: ['k08'],

      requirements: [
        '画一个矩形和一个圆（矩形 20×30，圆半径 12）',
        '用 contourArea、arcLength、minAreaRect 分别测量',
        '按面积降序排列，每行格式为「轮廓 N: 面积=.. 周长=.. 宽=.. 高=..」'
      ],
      input: '无输入，图形由代码绘制',
      expected: `轮廓 1: 面积=551 周长=96.0 宽=29 高=19
轮廓 2: 面积=408 周长=77.3 宽=23 高=23`,

      accept: {
        stdout: `轮廓 1: 面积=551 周长=96.0 宽=29 高=19
轮廓 2: 面积=408 周长=77.3 宽=23 高=23`,
        mustCode: ['contourArea', 'arcLength', 'minAreaRect'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '三个测量函数都要用：contourArea 面积、arcLength 周长、minAreaRect 外接矩形。',
          stdout: '注意面积是 551 而不是 600：矩形轮廓沿边界走，面积按多边形算是 (w−1)×(h−1)；minAreaRect 返回 (中心, (宽, 高), 角度)。'
        }
      },

      hints: [
        'findContours 之后先按 contourArea 降序排序。',
        'minAreaRect 返回三元组：((cx,cy), (w,h), angle)，宽高在第二个元素里。',
        '周长用 cv2.arcLength(c, True)，True 表示闭合轮廓。'
      ],
      solution: `import cv2, numpy as np
img = np.zeros((100, 100), dtype=np.uint8)
cv2.rectangle(img, (10, 10), (29, 39), 255, -1)
cv2.circle(img, (70, 70), 12, 255, -1)
contours, _ = cv2.findContours(img, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
contours = sorted(contours, key=cv2.contourArea, reverse=True)
for i, c in enumerate(contours, 1):
    area = cv2.contourArea(c)
    peri = cv2.arcLength(c, True)
    (_, _), (w, h), _ = cv2.minAreaRect(c)
    print(f"轮廓 {i}: 面积={int(area)} 周长={round(peri, 1)} 宽={int(round(w))} 高={int(round(h))}")`
    },

    {
      id: 't07',
      title: '综合：显微图像预处理与测量',
      level: 3,
      runtime: 'local',
      env: 'cv2',
      install: 'pip install opencv-python numpy',
      background: '模拟一张显微图：三个圆形细胞 + 一个角上的小脏点。完整流水线是去噪 → 阈值 → 开运算 → 找轮廓 → 面积过滤 → 画框标注 → 保存。这是工业检测里最常写的一段代码。',
      goal: '跑通完整预处理流水线，输出目标数量、面积列表和带标注的结果图。',
      knowledge: ['k06', 'k04', 'k07', 'k08'],

      requirements: [
        '依次做：GaussianBlur 去噪 → Otsu 二值化 → 5×5 开运算 → findContours',
        '按面积 > 100 过滤目标，打印过滤前后的数量',
        '对保留的目标画外接矩形，保存成 result.png，并打印面积（降序）与保存结果'
      ],
      input: '无输入，模拟图由代码绘制（3 个圆 + 1 个小脏点）',
      expected: `原始轮廓: 4
过滤后目标: 3
面积(降序): [1450, 662, 268]
标注图已保存: True`,

      accept: {
        stdout: `原始轮廓: 4
过滤后目标: 3
面积(降序): [1450, 662, 268]
标注图已保存: True`,
        mustCode: ['GaussianBlur', 'threshold', 'MORPH_OPEN', 'boundingRect', 'imwrite'],
        forbidCode: [],
        minLines: 15,
        failTips: {
          mustCode: '流水线每一步都要出现：去噪、二值化、开运算、画框、保存，缺一步就少一环。',
          stdout: '原始 4 个轮廓里有 1 个是角上的小脏点，面积过滤后剩 3 个；面积按降序输出，最大的圆是 1450。'
        }
      },

      hints: [
        '顺序不能乱：先去噪再二值化，噪点才不会在阈值阶段被固化成目标。',
        'Otsu 用 cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)。',
        '画框要在彩色图上：cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR) 再 rectangle。'
      ],
      solution: `import cv2, numpy as np, os
img = np.zeros((200, 200), dtype=np.uint8)
cv2.circle(img, (50, 60), 15, 180, -1)
cv2.circle(img, (140, 80), 22, 200, -1)
cv2.circle(img, (90, 150), 10, 160, -1)
cv2.rectangle(img, (10, 10), (14, 14), 255, -1)
blur = cv2.GaussianBlur(img, (5, 5), 0)
_, th = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
opened = cv2.morphologyEx(th, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
contours, _ = cv2.findContours(opened, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print("原始轮廓:", len(contours))
kept = [c for c in contours if cv2.contourArea(c) > 100]
areas = sorted([int(cv2.contourArea(c)) for c in kept], reverse=True)
print("过滤后目标:", len(kept))
print("面积(降序):", areas)
out = cv2.cvtColor(opened, cv2.COLOR_GRAY2BGR)
for c in kept:
    x, y, w, h = cv2.boundingRect(c)
    cv2.rectangle(out, (x, y), (x + w, y + h), (0, 255, 0), 1)
cv2.imwrite("result.png", out)
print("标注图已保存:", os.path.exists("result.png"))`
    }
  ]
};

// 本文件对应专题「OpenCV 图像处理」（stage 2 · data/topic-11.js）：8 个知识点、7 个任务。
// 所需本地依赖：pip install opencv-python numpy（任务全部 runtime: "local"，浏览器内不执行）。
