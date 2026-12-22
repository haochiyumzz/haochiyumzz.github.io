// data/topic-10.js —— 专题 10：CNN / ResNet
// 8 个知识点 + 6 个任务；全部任务 runtime: "local"（Pyodide 里没有 torch/torchvision）。
window.CONTENT = window.CONTENT || {};

window.CONTENT['cnn-resnet'] = {
  id: 'cnn-resnet',
  title: 'CNN 与 ResNet',
  subtitle: '卷积、感受野、池化、残差连接：图像为什么要用卷积网络，而不是把像素拉平喂全连接。',

  why: '一张 224×224 的彩色图有 15 万个数字。全连接层要把它压到 1024 维，光这一层就是 1.5 亿参数——训不动也存不下。卷积用「局部连接 + 权值共享」把参数量降到几千，还能保留空间结构。更深的问题在于：网络一深，梯度传不回去，训练反而变差，ResNet 用一个加法解决了它，从此才有了百层网络。不理解这两件事，你调不通任何视觉模型的 shape。',
  role: '阶段 2 的收口，也是阶段 3 的入口。前面 PyTorch 给了工具，这里第一次搭真正的图像网络；后面目标检测的骨干（ResNet-50、YOLO 的 CSP 结构）都是这一章的直系后代。',
  prereq: '会 PyTorch 的张量与 nn.Module；知道矩阵乘法、梯度是什么；理解「特征」这个概念（像素、边缘、纹理）。',
  outcome: '能自己算出一个卷积层的输出尺寸和参数量；能搭一个三层 CNN 并在小数据上训练；能解释 ResNet 的 skip connection 为什么有用；能用预训练模型做迁移学习并知道该冻哪一层。',

  knowledge: [
    {
      id: 'k01',
      title: '图像在计算机里的表示',
      concept: '图像是一个 H×W×C 的张量，像素值通常是 0~255 的 uint8；PyTorch 用 C×H×W 的 float32，并习惯归一化到 0~1 或标准化。',
      explain: '一张 640×480 的彩色图，在内存里就是 640×480×3 个数字，三个通道是红绿蓝。OpenCV 读出来是 H×W×C 的 uint8（0~255），PyTorch 要求 C×H×W 的 float，所以中间必然有一次 permute + 类型转换——这也是「读图后第一行代码」几乎总在干的事。数值范围也很关键：0~255 直接送进网络，梯度会大到爆炸，所以要么除以 255 归一化，要么用 ImageNet 的均值方差标准化。通道顺序（RGB/BGR）错了不会报错，只会让模型准确率莫名其妙地掉——这个坑在 OpenCV 那一章还会遇到。',
      scenario: '用 OpenCV 读图（BGR）→ 转 RGB → 转 float → 除以 255 → permute 成 C×H×W → unsqueeze 加 batch 维。这六步是每个图像项目的第一段代码，走错一步模型就「看起来能跑但效果很差」。',

      code: `import torch
img = torch.rand(3, 224, 224)
print(tuple(img.shape), img.dtype)
print("元素数:", img.numel())
print("单通道:", tuple(img[0].shape))`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：造一张 C×H×W 的假图，3 通道、224×224，float32。',
        '第 3 行：形状是 (3, 224, 224)，dtype 是 torch.float32——PyTorch 的图像张量默认就是这个布局。',
        '第 4 行：元素总数 3×224×224 = 150528，这就是「一张图 15 万个数字」的来源。',
        '第 5 行：img[0] 取第一个通道，形状 (224, 224)，说明通道是第 0 维。'
      ],

      pitfalls: [
        '把 H×W×C 直接喂给 Conv2d：PyTorch 期望 C×H×W，顺序不对会报通道数不匹配，或者静默算错。',
        '像素值 0~255 不归一化：梯度尺度差 255 倍，loss 直接 nan。',
        'RGB/BGR 搞反：不报错，但预训练模型的准确率会掉一大截。'
      ],
      confusions: [
        'uint8 与 float32：前者省内存（1 字节/像素）、用于存储；后者用于计算，因为梯度需要小数。',
        '归一化与标准化：前者除以 255 压到 0~1，后者再减均值除标准差，ImageNet 预训练模型要求后者。'
      ],
      checklist: [
        '能说清一张 224×224 彩色图的张量形状和元素数。',
        '知道 PyTorch 与 OpenCV 的通道顺序差异。',
        '能写出读图后到送入模型之间的标准转换链。'
      ],
      quiz: [
        {
          q: 'PyTorch 的 Conv2d 期望的输入形状是？',
          options: ['(H, W, C)', '(C, H, W)', '(N, H, W, C)', '(C, N, H, W)'],
          answer: 1,
          explain: 'PyTorch 用 channel-first；OpenCV/numpy 习惯 channel-last，转换时要 permute。'
        },
        {
          q: '像素值不除以 255 直接送进网络，最可能出现？',
          options: ['没有影响', '梯度过大、loss 变成 nan 或震荡', '自动归一化', '模型变慢'],
          answer: 1,
          explain: '数值尺度直接影响梯度大小，255 倍的差距足以让训练发散。'
        }
      ]
    },

    {
      id: 'k02',
      title: '卷积与卷积核',
      concept: '卷积用一个小核在图上滑动做加权求和；局部连接 + 权值共享让它用极少参数提取空间特征。',
      explain: '把卷积核想成一个「探照灯」：3×3 的窗口扫过整张图，每到一个位置就做一次 9 个数的加权求和，输出一个值。它的两个性质决定了它适合图像：一是局部性——相邻像素才有关系，没必要让每个输出都连到全图；二是权值共享——同一个核扫全图，等于假设「左边出现竖向边缘」和「右边出现竖向边缘」是同一种模式。这两点把参数量从「全连接的上亿」压到「9 个」，而且平移不变性天然成立。不同的核提取不同特征：Sobel 核找边缘，高斯核做模糊，训练时核的数值是学出来的。',
      scenario: '一个 3×3 的 Sobel 核 [[1,0,-1],[1,0,-1],[1,0,-1]] 作用在图上，就得到「竖直边缘有多强」的特征图。CNN 第一层的核，训练完看可视化，几乎都长这样。',

      code: `import torch, torch.nn as nn
conv = nn.Conv2d(1, 1, kernel_size=3, bias=False)
with torch.no_grad():
    conv.weight.copy_(torch.tensor([[[[1., 0., -1.], [1., 0., -1.], [1., 0., -1.]]]]))
x = torch.arange(16.).reshape(1, 1, 4, 4)
print("输出形状:", tuple(conv(x).shape))
print("参数量:", sum(p.numel() for p in conv.parameters()))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：单通道进、单通道出、3×3 的核，bias=False 让参数量只剩 9 个权重。',
        '第 3 行：进 no_grad 上下文，手工改权重不会被 autograd 记录。',
        '第 4 行：把核设成竖直边缘检测器（Sobel 的简化版），三行都是 [1, 0, −1]。',
        '第 5 行：把 4×4 的图铺成 0~15，方便看卷积怎么滑动。',
        '第 6 行：4×4 加 3×3 无填充，输出 2×2——每滑一步出一个值。',
        '第 7 行：参数量是 9，相比全连接的 4×4×4×4=256，少了两个数量级。'
      ],

      pitfalls: [
        '以为卷积核越大越好：5×5 相当于两层 3×3 的感受野，但参数多 78%，所以现代网络几乎只用 3×3。',
        '忘了卷积会缩小尺寸：3×3 无填充，每层每边少 2 个像素，深层网络不加 padding 很快就没了。',
        '把卷积当成「滤波去噪」：训练中核是学出来的，不一定可解释。'
      ],
      confusions: [
        '卷积与全连接：前者只看局部、参数共享；后者每个输入连每个输出，参数量爆炸且丢失空间结构。',
        '3×3 与 5×5：两个 3×3 堆叠的感受野等于一个 5×5，但参数更少、非线性更多。'
      ],
      checklist: [
        '能算出 Conv2d(3, 16, 3) 的参数量。',
        '能解释权值共享为什么能大幅减少参数。',
        '知道卷积会改变特征图尺寸。'
      ],
      quiz: [
        {
          q: 'nn.Conv2d(3, 16, kernel_size=3) 的参数量（含偏置）是？',
          options: ['144', '432', '448', '3×16×3'],
          answer: 2,
          explain: '16×3×3×3 = 432 个权重，加 16 个偏置 = 448。'
        },
        {
          q: '卷积相比全连接最适合图像的两点是？',
          options: [
            '局部连接与权值共享',
            '计算更快与精度更高',
            '不需要激活函数',
            '自动处理颜色'
          ],
          answer: 0,
          explain: '这两个归纳偏置让参数量可控，并且保留了平移不变性。'
        }
      ]
    },

    {
      id: 'k03',
      title: '特征图与感受野',
      concept: '特征图是卷积输出（每个通道一张图），感受野是某个输出像素「看到」的输入区域大小；堆叠卷积让感受野逐层扩大。',
      explain: '一个 3×3 卷积，输出图上每个点由输入的 3×3 区域算出来，所以感受野是 3。再来一层 3×3，第二个输出点看到的是第一层输出的 3×3，对应回原图就是 5×5——每加一层 3×3，感受野加 2。想让最深层的点「看到」整张图，要么堆足够多层，要么用 stride/池化快速缩小尺寸。这就是 CNN 的层次结构：浅层感受野小、看边缘纹理，深层感受野大、看整体形状。设计网络时要算清楚：最后的特征图尺寸 × 感受野，是否覆盖了你要识别的目标。',
      scenario: '缺陷检测里，一个 5 像素的划痕用深层特征根本看不见（被池化抹掉了），得用浅层的高分辨率特征图。这也是 U-Net 要做跳跃连接的原因。',

      code: `import torch, torch.nn as nn
x = torch.zeros(1, 1, 32, 32)
conv = nn.Conv2d(1, 4, 3, padding=1)
print("输入:", tuple(x.shape), "输出:", tuple(conv(x).shape))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：1×1×32×32 的输入（一张 32×32 的灰度图）。',
        '第 3 行：1 进 4 出、3×3 核、padding=1。',
        '第 4 行：输出 (1, 4, 32, 32)——通道从 1 变 4（4 张特征图），空间尺寸不变，因为 padding 补了一圈。'
      ],

      pitfalls: [
        '把通道数当特征图数搞混：输出通道数 = 卷积核的个数，每个核产生一张特征图。',
        '以为 padding=1 会让图变大：3×3 配 padding=1 恰好保持尺寸，配 padding=0 才缩小。',
        '忽视感受野：设计检测头时发现小目标检测不到，往往是感受野和特征图分辨率不匹配。'
      ],
      confusions: [
        '特征图与输入通道：输入通道是数据本身（RGB 是 3），特征图是卷积学出来的中间表示。',
        '感受野与特征图尺寸：前者是「看到多大范围」，后者是「还剩多少个像素」，池化让后者变小、前者变大。'
      ],
      checklist: [
        '能说出「输出通道数 = 卷积核个数」。',
        '能算 3×3、padding=1 时尺寸为何不变。',
        '能解释堆叠卷积如何扩大感受野。'
      ],
      quiz: [
        {
          q: 'Conv2d(1, 4, 3) 会输出几张特征图？',
          options: ['1', '3', '4', '6'],
          answer: 2,
          explain: '输出通道数等于卷积核个数，每个核扫出一张特征图。'
        },
        {
          q: '两层 3×3 卷积（无池化）的感受野是？',
          options: ['3', '5', '6', '9'],
          answer: 1,
          explain: '每加一层 3×3，感受野加 2：3 → 5。'
        }
      ]
    },

    {
      id: 'k04',
      title: '步长与填充',
      concept: '输出尺寸 = floor((H + 2p − k) / s) + 1；padding 保住边缘信息，stride 用来降采样。',
      explain: '这个公式是搭网络时用得最多的一条。三个参数各管一件事：k（核大小）决定看多大范围，p（padding）决定边缘补几圈零，s（stride）决定每次滑几步。s=1 时尺寸基本不变（配 p=(k−1)/2 可以严格不变），s=2 时尺寸大约减半，用来替代池化降采样。算错一个数，后面的 Flatten + Linear 就会报形状不匹配——这是搭网络最常遇到的错。记住常用组合：3×3 + p=1 + s=1 保持尺寸，3×3 + p=1 + s=2 尺寸减半。',
      scenario: '输入 64×64，用 3×3、s=2、p=1 的卷积：(64+2−3)/2+1 = 32.5 向下取整 32，正好减半。这样三层下来 64→32→16→8，最后 Flatten 成 8×8×C。',

      code: `import torch, torch.nn as nn
H, k, p, s = 32, 3, 1, 2
out = (H + 2 * p - k) // s + 1
print("公式:", out)
print("代码:", tuple(nn.Conv2d(3, 8, k, stride=s, padding=p)(torch.zeros(1, 3, H, H)).shape))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：四个参数：输入边长 32、核 3、padding 1、stride 2。',
        '第 3 行：按公式算 (32 + 2 − 3) // 2 + 1 = 16。',
        '第 4 行：公式结果 16。',
        '第 5 行：真的跑一遍卷积，输出形状 (1, 8, 16, 16)，和公式一致——写网络时先用公式算，再用代码验。'
      ],

      pitfalls: [
        '公式里忘了 2×padding：只写 (H−k)/s+1，加了 padding 就对不上。',
        '用整数除法时向下取整导致「差 1」：边缘刚好切不完整时，公式和代码都向下取整，别四舍五入。',
        'stride 和池化混着用：两者都降采样，叠多了特征图会小到没法用。'
      ],
      confusions: [
        'padding 与 stride：前者扩边界（保尺寸），后者跨步采样（降尺寸），解决的是不同问题。',
        'same padding 与 valid padding：前者让输出尺寸等于输入（需要 p=(k−1)/2），后者不补零、输出变小。'
      ],
      checklist: [
        '能默写输出尺寸公式并代入数字算对。',
        '知道「3×3, p=1, s=1 保持尺寸」这个常用组合。',
        '能用代码验证自己算的尺寸。'
      ],
      quiz: [
        {
          q: '输入 32×32，3×3 卷积、stride=2、padding=1，输出尺寸是？',
          options: ['15', '16', '17', '32'],
          answer: 1,
          explain: '(32+2−3)//2+1 = 31//2+1 = 16。'
        },
        {
          q: '想让 3×3 卷积不改变特征图尺寸，padding 应该设为？',
          options: ['0', '1', '2', '3'],
          answer: 1,
          explain: 'p=(k−1)/2=1，输出尺寸严格等于输入。'
        }
      ]
    },

    {
      id: 'k05',
      title: '池化',
      concept: '池化在局部窗口里取最大值或平均值，把特征图尺寸减半；目的是降维、扩大感受野、提供一定平移不变性。',
      explain: '池化是「下采样」的经典手段：2×2 窗口取最大，尺寸直接减半，计算量降到四分之一。最大池化保留最显著的响应（纹理、边缘最强的地方），平均池化保留整体强度。它带来的好处有三：参数量与计算量下降、感受野快速扩大、轻微的位置变化不影响输出（平移不变性）。代价是丢掉了精确位置信息——所以分割任务不敢多用池化，改用 stride 卷积或空洞卷积。现在很多网络（ResNet 之后）倾向于用 stride=2 的卷积替代池化，因为卷积还能学、池化不能学。',
      scenario: '分类任务里，最后几层靠池化把 7×7 压成 1×1 再接全连接；而检测任务要输出框的精确位置，就尽量减少池化，改用 stride 卷积。',

      code: `import torch, torch.nn as nn
x = torch.tensor([[[[1., 2.], [3., 4.]]]])
print(nn.MaxPool2d(2)(x))
print(nn.AvgPool2d(2)(x))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：一个 2×2 的特征图，四个数是 1、2、3、4。',
        '第 3 行：2×2 最大池化，唯一窗口取最大，得到 4。',
        '第 4 行：平均池化取均值 (1+2+3+4)/4 = 2.5，和最大池化形成对比。'
      ],

      pitfalls: [
        '以为池化有参数：池化没有可学习参数，只是一个固定运算。',
        '在需要精确定位的任务里滥用池化：位置信息被抹掉，框和掩码会变粗。',
        '池化核大于剩余尺寸：比如 3×3 的特征图用 4×4 池化，直接报错或全丢。'
      ],
      confusions: [
        '最大池化与平均池化：前者保留最显著响应，后者保留整体强度；分类常用前者。',
        '池化与 stride 卷积：前者不可学习、只降采样；后者可学习，现代网络更偏好它。'
      ],
      checklist: [
        '能说出池化的三个作用。',
        '知道池化没有参数、不可训练。',
        '能判断什么任务不该多用池化。'
      ],
      quiz: [
        {
          q: '2×2 最大池化作用在 [[1,2],[3,4]] 上，输出是？',
          options: ['1', '2.5', '4', '10'],
          answer: 2,
          explain: '取窗口最大值 4；2.5 是平均池化的结果。'
        },
        {
          q: '池化层有多少可训练参数？',
          options: ['0', '与核大小相同', '与通道数相同', '与输入尺寸相同'],
          answer: 0,
          explain: '池化是固定的取最大/取平均运算，没有任何参数。'
        }
      ]
    },

    {
      id: 'k06',
      title: 'CNN 基础结构',
      concept: '一个卷积块 = 卷积 → 归一化 → 激活，若干块后接池化降尺寸，最后 Flatten + 全连接出分类。',
      explain: '经典 CNN 的骨架就三段：特征提取（卷积块堆叠）、降维（池化或 stride 卷积）、分类（Flatten + 全连接）。每个卷积块内部的顺序通常是 Conv → BatchNorm → ReLU：先线性变换，再归一化让分布稳定，最后非线性。为什么 BN 在激活前？因为 ReLU 对输入分布敏感，先归一化能让激活值落在有效区间。堆叠时通道数逐层翻倍（16→32→64），空间尺寸逐层减半，这样每层的计算量大致持平——这是设计网络的基本节奏。最后 Flatten 前要算清楚尺寸，算错就是最常见的 shape 报错。',
      scenario: '一个 32×32 输入的小分类器：Conv(1→8)+ReLU+Pool → Conv(8→16)+ReLU+Pool → Conv(16→32)+ReLU → Flatten → Linear(32×8×8, 10)。每层尺寸都能手算出来。',

      code: `import torch, torch.nn as nn
net = nn.Sequential(nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2))
x = torch.zeros(2, 3, 64, 64)
print(tuple(net(x).shape))
print("参数量:", sum(p.numel() for p in net.parameters()))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：一个最小卷积块：3×3 卷积（保持尺寸）+ ReLU + 2×2 池化（减半）。',
        '第 3 行：batch=2、3 通道、64×64 的输入。',
        '第 4 行：输出 (2, 16, 32, 32)：通道 3→16，尺寸 64→32。',
        '第 5 行：参数量 16×3×3×3 + 16 = 448，池化和 ReLU 都是 0 参数。'
      ],

      pitfalls: [
        'Flatten 前没算尺寸：直接 Linear(未知, 10)，运行时报 mat1 and mat2 shapes cannot be multiplied。',
        '每个卷积都接池化：三层下来 224 → 28，小目标全丢了。',
        'BN 放在激活之后：效果通常不如放在之前，且训练更抖。'
      ],
      confusions: [
        'Flatten 与 view：前者把除 batch 外的维度拉平，view 需要自己算形状，推荐 Flatten。',
        '分类头与特征提取：前者是最后的全连接层，后者是前面的卷积堆。'
      ],
      checklist: [
        '能写出一个标准卷积块的层顺序。',
        '能算清 Flatten 之后的维度。',
        '知道通道翻倍、尺寸减半的节奏。'
      ],
      quiz: [
        {
          q: '卷积块里 BatchNorm 通常放在？',
          options: ['卷积之前', '卷积之后、激活之前', '激活之后', '池化之后'],
          answer: 1,
          explain: 'Conv → BN → ReLU 是标准顺序，归一化让激活输入分布稳定。'
        },
        {
          q: '输入 (2, 3, 64, 64) 经过 Conv(3→16, 3×3, p=1) + MaxPool(2) 后形状是？',
          options: ['(2, 16, 64, 64)', '(2, 16, 32, 32)', '(2, 3, 32, 32)', '(2, 16, 16, 16)'],
          answer: 1,
          explain: '卷积保尺寸、池化减半：通道 16、尺寸 32。'
        }
      ]
    },

    {
      id: 'k07',
      title: '残差连接与 ResNet',
      concept: '残差块输出 y = x + F(x)；恒等映射让梯度能绕过卷积层直接回传，解决深层网络的退化问题。',
      explain: '按理说网络越深拟合能力越强，但实验发现：56 层比 20 层训练误差还高——不是过拟合，是优化不动，这叫退化。ResNet 的解释是：让网络学「残差」F(x) 比学完整映射 H(x) 容易，最差情况把 F 学成 0，这层就退化成恒等映射，不会更差。更关键的是梯度：反向传播时 ∂y/∂x = 1 + ∂F/∂x，那个常数 1 让梯度有一条「高速公路」直接回到浅层，不会被连乘衰减到 0。所以残差连接本质上给梯度开了一条捷径。代价是要求 x 和 F(x) 形状一致，不一致时要用 1×1 卷积做投影。',
      scenario: '把 ResNet 的残差去掉，同样的深度和训练设置，loss 会明显更难降——这是论文里最直观的对照实验。你可以在自己的项目里做同样的 ablation。',

      code: `import torch, torch.nn as nn
class Res(nn.Module):
    def __init__(self):
        super().__init__()
        self.f = nn.Conv2d(8, 8, 3, padding=1)
    def forward(self, x):
        return x + self.f(x)
x = torch.zeros(1, 8, 16, 16)
print(tuple(Res()(x).shape))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：定义一个残差块，继承 nn.Module。',
        '第 3 行：构造函数开始。',
        '第 4 行：调用父类构造函数，这一步不能省，否则模块没被正确初始化。',
        '第 5 行：块内的变换 F：8→8 的 3×3 卷积，padding=1 保证尺寸不变（否则没法相加）。',
        '第 6 行：forward 声明输入输出。',
        '第 7 行：残差的核心——输入直接加变换结果。',
        '第 8 行：造一个和卷积输出同形状的输入（通道 8、16×16）。',
        '第 9 行：输出形状不变 (1, 8, 16, 16)——正因为形状一致，加法才成立。'
      ],

      pitfalls: [
        'x 与 F(x) 形状不一致还硬加：通道数或尺寸不同会直接报错，需要用 1×1 卷积投影。',
        '残差块里用 stride=2：输入输出尺寸不同，必须配下采样分支，否则加不起来。',
        '以为残差能防过拟合：它主要解决「深层难训练」，过拟合还是要靠正则和数据。'
      ],
      confusions: [
        '残差连接与跳跃连接：在 ResNet 语境下是同一个东西（skip connection）；U-Net 的跳跃连接是拼接不同层级特征，作用不同。',
        '恒等映射与投影捷径：形状相同时直接相加，不同时用 1×1 卷积调整通道。'
      ],
      checklist: [
        '能写出 y = x + F(x) 并解释为什么能缓解梯度消失。',
        '知道形状不一致时要加投影分支。',
        '能区分「退化」和「过拟合」。'
      ],
      quiz: [
        {
          q: '残差连接缓解梯度消失的关键是？',
          options: [
            '减少了参数量',
            '反向传播时 ∂y/∂x 里有一个常数 1，梯度可以直达浅层',
            '加了更多激活函数',
            '自动归一化'
          ],
          answer: 1,
          explain: '加法把梯度分成两条路，恒等那条不衰减。'
        },
        {
          q: '残差块的输入和 F(x) 尺寸不同时应该？',
          options: ['直接相加', '用 1×1 卷积把输入投影到相同形状再相加', '丢弃 F(x)', '报错就报错'],
          answer: 1,
          explain: '残差要求逐元素相加，形状必须一致，投影捷径就是干这个的。'
        }
      ]
    },

    {
      id: 'k08',
      title: '迁移学习',
      concept: '迁移学习复用在大数据集上训练好的骨干，冻结它的参数，只训练新任务的小分类头；数据足够多时再解冻部分层微调。',
      explain: '在 ImageNet 上训出来的卷积核，前几层几乎都是边缘/颜色检测器，这些特征对任何图像任务都有用。所以标准做法是：拿预训练 ResNet，把最后的 1000 类分类头换成你自己任务的类别数，冻结前面所有层（requires_grad=False），只训练新头。这样几百张图也能出效果，训练时间从几天变成几分钟。什么时候该微调？当你的数据和预训练数据差得远（比如医学影像、工业缺陷），或者数据量足够大（上万张），就解冻最后几个 block 一起训，学习率调小（1e-4 量级），避免把预训练特征冲掉。冻结时别忘了 model.eval() 里的 BN 行为——通常冻结阶段要把 BN 也设成 eval 模式。',
      scenario: '一个只有 500 张图的缺陷分类任务，从零训练准确率 0.7 左右；用 ImageNet 预训练、只训分类头，同样的数据能到 0.9 以上。这就是迁移学习的价值。',

      code: `import torch.nn as nn
from torchvision import models
net = models.resnet18(weights=None)
for p in net.parameters():
    p.requires_grad = False
net.fc = nn.Linear(512, 10)
print("可训练参数:", sum(p.numel() for p in net.parameters() if p.requires_grad))
print("总参数:", sum(p.numel() for p in net.parameters()))`,
      codeWalk: [
        '第 1 行：导入 nn，后面换分类头要用。',
        '第 2 行：导入 torchvision 的模型库。',
        '第 3 行：建 ResNet-18。weights=None 用随机权重，只为演示结构；真实项目写 weights="IMAGENET1K_V1" 会自动下载预训练权重。',
        '第 4 行：遍历所有参数。',
        '第 5 行：把 requires_grad 关掉，等于冻结骨干。',
        '第 6 行：换掉最后的全连接层，输出改成你的 10 个类别——新层默认 requires_grad=True。',
        '第 7 行：可训练参数只剩新分类头的 5130 个。',
        '第 8 行：总参数 1100 多万，绝大多数被冻结，训练时只更新那 5130 个。'
      ],

      pitfalls: [
        '换分类头前就冻结：新层的参数也会被冻住，训练完全不动。',
        '冻结了骨干却忘了把 BN 设成 eval：running_mean/var 还会被更新，等于偷偷改了预训练统计量。',
        '微调时学习率用 1e-2：预训练特征被冲掉，效果反而不如只训分类头。'
      ],
      confusions: [
        '冻结与微调：前者只训新头、学习率大；后者解冻部分层、学习率小，是有程度之分的。',
        '特征提取与 fine-tune：前者把骨干当固定特征生成器，后者让骨干也参与训练。'
      ],
      checklist: [
        '能写出「冻结骨干 + 换分类头」的标准代码。',
        '知道冻结后要检查 requires_grad 的数量。',
        '能判断什么时候该微调而不是只训头。'
      ],
      quiz: [
        {
          q: '冻结骨干后，可训练参数通常剩下？',
          options: ['整个网络', '只有新换的分类头', '没有任何参数', '第一层'],
          answer: 1,
          explain: 'requires_grad=False 的层不参与更新，只有新分类头是 True。'
        },
        {
          q: '什么情况下更该解冻部分层做微调？',
          options: [
            '数据只有几十张',
            '数据与预训练数据差异大，或数据量足够大',
            '永远不该微调',
            '显存不够时'
          ],
          answer: 1,
          explain: '差异大时预训练特征不够用；数据少时微调容易过拟合，只训头更稳。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '手算一次卷积',
      level: 1,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '卷积听起来玄，其实就是「窗口内加权求和再滑动」。这题用 3×3 的图和一个 2×2 的核，四个输出值先手算，再用 F.conv2d 验证。',
      goal: '用 torch.nn.functional.conv2d 对 3×3 图做 2×2 卷积，并打印四个结果。',
      knowledge: ['k02', 'k01'],

      requirements: [
        '核固定为 [[1, 2], [0, -1]]，无 padding、无 stride',
        '打印输入形状、输出形状（用 tuple() 转普通元组）',
        '结果用 flatten().tolist() 打印成一维列表'
      ],
      input: `x = [[[1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]]]  （1×1×3×3）
kernel = [[1, 2], [0, -1]]`,
      expected: `输入: (1, 1, 3, 3)
输出: (1, 1, 2, 2)
结果: [0.0, 2.0, 6.0, 8.0]`,

      accept: {
        stdout: `输入: (1, 1, 3, 3)
输出: (1, 1, 2, 2)
结果: [0.0, 2.0, 6.0, 8.0]`,
        mustCode: ['conv2d', 'flatten'],
        forbidCode: [],
        minLines: 5,
        failTips: {
          mustCode: '必须用 F.conv2d 真算，并 flatten 成一维打印；手写四个数不算。',
          stdout: '第一个输出是 1×1 + 2×2 + 4×0 + 5×(−1) = 0；如果得到 −4，说明核的符号或位置搞反了。'
        }
      },

      hints: [
        'F.conv2d 要求输入是 4 维：(batch, channel, H, W)。',
        '核也要 4 维：(out_channel, in_channel, kH, kW)。',
        '输出 2×2 有四个值，按行优先展平就是 [左上, 右上, 左下, 右下]。'
      ],
      solution: `import torch
import torch.nn.functional as F
x = torch.tensor([[[[1., 2., 3.], [4., 5., 6.], [7., 8., 9.]]]])
k = torch.tensor([[[[1., 2.], [0., -1.]]]])
y = F.conv2d(x, k)
print("输入:", tuple(x.shape))
print("输出:", tuple(y.shape))
print("结果:", y.flatten().tolist())`
    },

    {
      id: 't02',
      title: '输出尺寸：公式 vs 代码',
      level: 1,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '搭网络时最常犯的错就是尺寸算错，然后 Flatten 对不上。这题把公式和代码各走一遍，两边必须一致。',
      goal: '用公式算出 64×64 经 3×3/stride2/padding1 卷积后的尺寸，并用代码验证。',
      knowledge: ['k04', 'k03'],

      requirements: [
        '公式写在代码里：(H + 2p − k) // s + 1，不要直接写 32',
        '真的建一个 Conv2d(3, 16, 3, stride=2, padding=1) 并用全 0 输入跑一遍',
        '打印公式结果、代码结果的 H 维，以及两者是否一致'
      ],
      input: 'H = 64，kernel = 3，stride = 2，padding = 1',
      expected: `公式 H: 32
代码 H: 32
一致: True`,

      accept: {
        stdout: `公式 H: 32
代码 H: 32
一致: True`,
        mustCode: ['Conv2d', 'stride', 'padding'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '必须真的建卷积层并跑一遍，公式和代码都要出现。',
          stdout: '结果是 32：如果算成 31，检查有没有漏掉 2×padding；如果算成 33，检查是不是没做向下取整。'
        }
      },

      hints: [
        '公式：(64 + 2*1 − 3) // 2 + 1。',
        '卷积输出形状的第 2 维就是 H，用 y.shape[2] 取。',
        '比较用 == 会得到 Python 的 True/False。'
      ],
      solution: `import torch
import torch.nn as nn
H, W, k, s, p = 64, 64, 3, 2, 1
out_h = (H + 2 * p - k) // s + 1
conv = nn.Conv2d(3, 16, kernel_size=k, stride=s, padding=p)
y = conv(torch.zeros(1, 3, H, W))
print("公式 H:", out_h)
print("代码 H:", y.shape[2])
print("一致:", out_h == y.shape[2])`
    },

    {
      id: 't03',
      title: '三层 CNN 与逐层形状',
      level: 2,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '搭网络最稳的方式是一层一层打印形状。这题用 32×32 的单通道图，搭三个卷积块，把每次卷积后的形状都打出来，确认没算错。',
      goal: '搭 3 层卷积（每层后接池化或保持尺寸）并打印每次卷积后的特征图形状。',
      knowledge: ['k06', 'k03', 'k04'],

      requirements: [
        '结构固定：Conv(1→8,3,p=1)+ReLU+MaxPool(2) → Conv(8→16,3,p=1)+ReLU+MaxPool(2) → Conv(16→32,3,p=1)+ReLU',
        '输入用 torch.zeros(1, 1, 32, 32)',
        '遍历网络，只打印 Conv2d 之后的形状，标签写成 conv{下标}'
      ],
      input: '输入张量 (1, 1, 32, 32)',
      expected: `conv0: (1, 8, 32, 32)
conv3: (1, 16, 16, 16)
conv6: (1, 32, 8, 8)`,

      accept: {
        stdout: `conv0: (1, 8, 32, 32)
conv3: (1, 16, 16, 16)
conv6: (1, 32, 8, 8)`,
        mustCode: ['Conv2d', 'MaxPool2d', 'isinstance'],
        forbidCode: [],
        minLines: 9,
        failTips: {
          mustCode: '必须真搭出三个卷积 + 两个池化，并用 isinstance 判断哪些层是卷积。',
          stdout: '打印发生在卷积刚算完、池化之前：第一层是 32×32（padding 保尺寸），第二层 16×16（已经过了一次池化），第三层 8×8。'
        }
      },

      hints: [
        '把层按顺序放进 nn.Sequential，遍历它就能逐层前向。',
        '用 isinstance(layer, nn.Conv2d) 判断当前层是不是卷积。',
        '下标从 0 开始：卷积在 0、3、6 三个位置。'
      ],
      solution: `import torch, torch.nn as nn
net = nn.Sequential(
    nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(8, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(),
)
x = torch.zeros(1, 1, 32, 32)
for i, layer in enumerate(net):
    x = layer(x)
    if isinstance(layer, nn.Conv2d):
        print(f"conv{i}: {tuple(x.shape)}")`
    },

    {
      id: 't04',
      title: 'stride 对特征图的影响',
      level: 1,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: 'stride 是 CNN 里最便宜的降采样手段：同一个卷积层，stride 从 1 改成 2，输出尺寸直接减半，参数量却一个没变。',
      goal: '对比 stride=1 与 stride=2 的输出尺寸，并确认两者参数量相同。',
      knowledge: ['k04', 'k02'],

      requirements: [
        '两个卷积层除了 stride 其余完全相同：3→8、3×3、padding=1',
        '输入 32×32，打印两种输出形状',
        '用 sum(p.numel()) 比较参数量是否相同'
      ],
      input: '输入 (1, 3, 32, 32)',
      expected: `stride=1: (1, 8, 32, 32)
stride=2: (1, 8, 16, 16)
参数量相同: True`,

      accept: {
        stdout: `stride=1: (1, 8, 32, 32)
stride=2: (1, 8, 16, 16)
参数量相同: True`,
        mustCode: ['Conv2d', 'stride=2', 'numel'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '两个卷积层都要真的建出来并跑一遍，且必须显式写 stride=2。',
          stdout: 'stride=2 时尺寸减半到 16；参数量算法是 8×3×3×3+8 = 224，与 stride 无关。'
        }
      },

      hints: [
        'stride=2 时公式是 (32+2−3)//2+1 = 16。',
        '参数量只看 in/out/kernel，和 stride 没关系。',
        '比较两个 sum(...) 是否相等，打印布尔值。'
      ],
      solution: `import torch, torch.nn as nn
x = torch.zeros(1, 3, 32, 32)
c1 = nn.Conv2d(3, 8, 3, stride=1, padding=1)
c2 = nn.Conv2d(3, 8, 3, stride=2, padding=1)
print("stride=1:", tuple(c1(x).shape))
print("stride=2:", tuple(c2(x).shape))
print("参数量相同:", sum(p.numel() for p in c1.parameters()) == sum(p.numel() for p in c2.parameters()))`
    },

    {
      id: 't05',
      title: '冻结骨干，只训分类头',
      level: 2,
      runtime: 'local',
      env: 'torch / torchvision',
      install: 'pip install torch torchvision',
      background: '真实项目很少从零训练。标准动作：拿 ResNet-18，把 1000 类头换成你的类别数，冻结前面所有层。这题要把可训练参数算出来，确认真的只训了一个小头。',
      goal: '加载 ResNet-18、冻结全部参数、替换分类头，打印可训练参数量与占比。',
      knowledge: ['k08', 'k05'],

      requirements: [
        '用 models.resnet18(weights=None)（离线可跑；真实项目换成预训练权重）',
        '先把所有参数 requires_grad 设为 False，再替换 net.fc',
        '打印可训练参数、总参数、冻结比例（保留 4 位小数）'
      ],
      input: '无输入，模型来自 torchvision',
      expected: `可训练参数: 2052
总参数: 11178564
冻结比例: 0.0002`,

      accept: {
        stdout: `可训练参数: 2052
总参数: 11178564
冻结比例: 0.0002`,
        mustCode: ['resnet18', 'requires_grad', 'fc'],
        forbidCode: [],
        minLines: 7,
        failTips: {
          mustCode: '必须用 resnet18、真的设置 requires_grad=False，并替换 net.fc。',
          stdout: '新分类头是 512→4，参数 512×4+4 = 2052；如果可训练参数是一千多万，说明你没冻结骨干。'
        }
      },

      hints: [
        '先 for p in net.parameters(): p.requires_grad = False，再换 fc。',
        '顺序很重要：先冻结再换头，新头默认是可训练的。',
        '统计时加条件 if p.requires_grad。'
      ],
      solution: `import torch.nn as nn
from torchvision import models
net = models.resnet18(weights=None)
for p in net.parameters():
    p.requires_grad = False
net.fc = nn.Linear(512, 4)
trainable = sum(p.numel() for p in net.parameters() if p.requires_grad)
total = sum(p.numel() for p in net.parameters())
print("可训练参数:", trainable)
print("总参数:", total)
print("冻结比例:", round(trainable / total, 4))`
    },

    {
      id: 't06',
      title: '残差为什么能保住梯度',
      level: 3,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '「残差缓解梯度消失」这句话人人会说，但你能用代码证明吗？这题把残差块的变换层初始化成 0（等价于恒等映射），堆 10 层后看梯度还能不能传回输入。',
      goal: '用 10 层堆叠对比「有残差 / 无残差」的输入梯度范数，证明残差保住了梯度。',
      knowledge: ['k07', 'k04'],

      requirements: [
        'Block 的变换层用 nn.Linear(4, 4) 且权重、偏置都初始化为 0（nn.init.zeros_）',
        '同一个 Block 类，用 self.residual 开关决定 forward 是 x + f(x) 还是 f(x)',
        '堆 10 层，输入 torch.ones(1, 4, requires_grad=True)，backward 后取 x.grad.norm()'
      ],
      input: '无输入，参数初始化为 0',
      expected: `残差堆叠梯度范数: 2.0
普通堆叠梯度范数: 0.0
残差保住梯度: True`,

      accept: {
        stdout: `残差堆叠梯度范数: 2.0
普通堆叠梯度范数: 0.0
残差保住梯度: True`,
        mustCode: ['nn.init.zeros_', 'requires_grad', 'backward'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '必须把权重初始化为 0（nn.init.zeros_），这样才能证明「恒等映射」时残差把梯度原样传回。',
          stdout: '输入是 1×4 的全 1，梯度范数 sqrt(4)=2.0；普通堆叠每层乘 0，梯度直接归零。'
        }
      },

      hints: [
        '把 Linear 的 weight 和 bias 都设成 0，它就等价于恒等映射的「零变换」。',
        '残差 forward 写 return x + self.f(x)，普通版写 return self.f(x)。',
        '梯度范数 = x.grad.norm()，注意每次调用前要新建输入张量。'
      ],
      solution: `import torch, torch.nn as nn

class Block(nn.Module):
    def __init__(self, residual):
        super().__init__()
        self.residual = residual
        self.f = nn.Linear(4, 4)
        nn.init.zeros_(self.f.weight)
        nn.init.zeros_(self.f.bias)
    def forward(self, x):
        y = self.f(x)
        return x + y if self.residual else y

def grad_norm(residual):
    net = nn.Sequential(*[Block(residual) for _ in range(10)])
    x = torch.ones(1, 4, requires_grad=True)
    net(x).sum().backward()
    return round(float(x.grad.norm()), 3)

print("残差堆叠梯度范数:", grad_norm(True))
print("普通堆叠梯度范数:", grad_norm(False))
print("残差保住梯度:", grad_norm(True) > grad_norm(False))`
    }
  ]
};

// 本文件对应专题「CNN 与 ResNet」（stage 2 · data/topic-10.js）：8 个知识点、6 个任务。
// 所需本地依赖：pip install torch torchvision（任务全部 runtime: "local"，浏览器内不执行）。
