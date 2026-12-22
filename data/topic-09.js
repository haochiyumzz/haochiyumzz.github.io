// data/topic-09.js —— 专题 9：PyTorch / Deep Learning
// 8 个知识点 + 6 个任务；全部任务 runtime: "local"（Pyodide 里没有 torch，必须在本机 pip install torch 后运行）。
window.CONTENT = window.CONTENT || {};

window.CONTENT['pytorch'] = {
  id: 'pytorch',
  title: 'PyTorch 基础',
  subtitle: '张量、自动求导、nn.Module、训练循环：把「模型」从公式变成能跑起来的东西。',

  why: '前面所有专题都在 numpy 世界里手动算梯度。真实训练里参数有几百万个，手推不现实，所以需要框架替你记计算图、算梯度、更新参数。PyTorch 是这一层的事实标准：论文复现、开源模型、工业部署，八成代码都是它的写法。不掌握它，你只能调别人的脚本；掌握了，才能改结构、定位 loss 不降的原因。',
  role: '阶段 2 的转折点。数学专题给了导数与链式法则，这里把它们变成 autograd；后面 CNN、检测、分割全部是「定义 nn.Module + 写训练循环」的变体。本章的六个任务就是那套骨架的拆解。',
  prereq: '会 NumPy 的数组与形状；理解导数、链式法则、梯度下降（数学专题）；知道什么是损失函数。',
  outcome: '能自己写出一个完整的训练脚本：造数据、定义模型、选损失和优化器、写 epoch/batch 循环、保存与加载权重；看到 loss 不降时，能按学习率、梯度、数据三条线排查。',

  knowledge: [
    {
      id: 'k01',
      title: 'Tensor 是什么',
      concept: 'Tensor 是 NumPy 数组的加强版：一样有 shape/dtype，但能放到 GPU 上算，还能自动记录计算过程来求导。',
      explain: '把 Tensor 想成「会记账的数组」。它在内存里就是一块连续数据，做加减乘除和 numpy 没区别；但只要你打开 requires_grad，它在做每个运算时都会顺手记下「这步是谁生的、怎么求导」，最后你调一次 backward，它就能按链式法则把梯度一路算回去。第二个区别是设备：tensor.to("cuda") 之后运算在 GPU 上，同样一次矩阵乘能快几十倍。第三个是生态：数据加载、模型定义、优化器、保存加载全都围绕 Tensor 转。所以「学 PyTorch」本质是三件事：张量运算、自动求导、模块化封装。',
      scenario: '同一个卷积，在 CPU 上跑一张图要 20ms，在 GPU 上 0.5ms。代码几乎不用改，只把模型和数据 .to("cuda")——这就是为什么深度学习离不开 Tensor 这个抽象。',

      code: `import torch
t = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
print(t.shape, t.dtype)
print("是否求导:", t.requires_grad)
print("设备:", t.device.type)`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：用 Python 列表造一个 2×2 的 float32 张量，dtype 自动推断。',
        '第 3 行：shape 是 torch.Size([2, 2])，打印出来像元组但其实是 Size 对象。',
        '第 4 行：requires_grad 默认 False——不主动打开，PyTorch 不会为它记录计算图。',
        '第 5 行：device.type 是 cpu；调 .to("cuda") 之后会变成 cuda。'
      ],

      pitfalls: [
        '以为 Tensor 和 numpy 数组能混着算：tensor + ndarray 有时能跑，但设备/类型一变就报错，统一先 .to(device) 再算。',
        'float64 惯性：numpy 默认 float64，torch 默认 float32，混用会报 dtype 不匹配；用 torch.from_numpy 时尤其注意。',
        '随便打印整个张量：几万个数会刷屏，先 .shape 和 .dtype 看结构，再取切片。'
      ],
      confusions: [
        'Tensor 与 numpy 数组：前者能上 GPU、能求导、有 autograd 记录，后者只是内存块。',
        'tensor 与 Parameter：后者是 nn.Module 自动登记的「可训练张量」，优化器只认它。'
      ],
      checklist: [
        '能说出 Tensor 相比 numpy 数组多出来的三项能力。',
        '知道 requires_grad 默认是 False 意味着什么。',
        '能在 CPU/GPU 之间迁移张量并理解为什么要统一设备。'
      ],
      quiz: [
        {
          q: 'Tensor 相比 NumPy 数组，最关键的额外能力是？',
          options: ['能存更多数据', '支持 GPU 计算并且能自动求导', '语法更短', '不需要内存'],
          answer: 1,
          explain: 'autograd 与 device 迁移是框架存在的理由；存储和语法都不是本质区别。'
        },
        {
          q: 'requires_grad 默认为 False，意味着？',
          options: [
            '张量不能参与运算',
            'PyTorch 不为它记录计算图，无法对它求梯度',
            '它一定是常数',
            '它只能放在 CPU 上'
          ],
          answer: 1,
          explain: '不打开这个开关就不会有 grad_fn，backward 也传不到它；参数默认是 True，普通数据默认 False。'
        }
      ]
    },

    {
      id: 'k02',
      title: 'Tensor 创建与形状',
      concept: 'zeros/ones/randn/arange/full 造张量，reshape 改形状，dtype 决定精度与内存。',
      explain: '造张量就像准备画布：zeros 全 0（常用作占位、初始化 bias），ones 全 1（掩码），randn 标准正态（初始化权重、造测试数据），arange 等差数列（造索引、坐标网格）。形状是张量世界的硬约束：reshape 要求元素总数不变，-1 让 PyTorch 自己推。dtype 决定每个元素占几字节：float32 是深度学习默认（精度够、显存省一半于 float64），int64 用于标签和索引（CrossEntropyLoss 要求 long 标签），bool 用于掩码。新手最常踩的坑是标签 dtype：用 float 标签喂 CrossEntropyLoss 会直接报错。',
      scenario: '造一个 batch：输入 (32, 3, 224, 224) 的 float32 图像，标签 (32,) 的 int64。形状和 dtype 错一个，模型就前向不了——这是 90% 初学者第一天的报错来源。',

      code: `import torch
print(torch.zeros(2, 3).shape)
print(torch.ones(2, 3, dtype=torch.float64).dtype)
print(torch.arange(0, 10, 3))
print(torch.randn(2, 2).shape)`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：zeros 造 2×3 全 0，默认 float32，shape 打印成 torch.Size([2, 3])。',
        '第 3 行：显式指定 float64，dtype 就变成 torch.float64——精度翻倍、显存也翻倍。',
        '第 4 行：arange(起, 止, 步长) 左闭右开，得到 tensor([0, 3, 6, 9])。',
        '第 5 行：randn 造标准正态随机数，形状是 (2, 2)，常用于测试和初始化。'
      ],

      pitfalls: [
        '标签 dtype 用错：CrossEntropyLoss 要求 int64（long），传 float32 会报 Expected floating point type 之外的错。',
        'reshape 元素数不匹配：直接 RuntimeError: shape invalid，先算乘积。',
        '不设 dtype 就造浮点：默认 float32；从 numpy 转过来的是 float64，混用会报类型不一致。'
      ],
      confusions: [
        'torch.zeros 与 torch.empty：前者真的写 0，后者只分配内存（内容随机但更快），初始化后必须自己填。',
        'reshape 与 view：view 要求内存连续，reshape 不满足时会自动复制一份，日常用 reshape 更安全。'
      ],
      checklist: [
        '能造出指定形状和 dtype 的张量。',
        '知道图像输入和标签分别该用什么 dtype。',
        '能用 -1 让 reshape 自动推断维度。'
      ],
      quiz: [
        {
          q: 'CrossEntropyLoss 的标签应该是什么 dtype？',
          options: ['float32', 'int64（long）', 'bool', 'float64'],
          answer: 1,
          explain: '分类标签是类别索引，必须是 long；损失函数内部会拿它做索引查表。'
        },
        {
          q: 'torch.zeros(3, 4) 的 shape 是？',
          options: ['(3, 4)', '(4, 3)', '(12,)', '报错'],
          answer: 0,
          explain: '参数顺序就是维度顺序，3 行 4 列。'
        }
      ]
    },

    {
      id: 'k03',
      title: 'Tensor 运算与广播',
      concept: '逐元素运算要求形状可广播；矩阵乘 @ 要求内维相等：(m, n) @ (n, p) → (m, p)。',
      explain: 'Tensor 的运算规则和 numpy 完全一致，所以你在 numpy 专题里练的「从右往左比、相等或为 1」直接搬过来。区别只有一个：深度学习里矩阵乘出现得极其频繁——全连接层就是 x @ W + b，注意力里是 Q @ Kᵀ。把它和逐元素乘分清是基本功：a * b 是同一个位置相乘，a @ b 是「行乘列再求和」。广播则是省事利器：给 (batch, features) 加上形状 (features,) 的偏置，不用手动复制，PyTorch 会自动对齐。但广播也埋雷：你以为在按行加，实际按列加了，形状对得上、结果全错。',
      scenario: '一层全连接：x 是 (32, 128)，W 是 (128, 64)，b 是 (64,)，y = x @ W + b 得到 (32, 64)。b 靠广播加到每一行，这就是为什么要按 features 维度写。',

      code: `import torch
a = torch.arange(6).reshape(2, 3)
b = torch.tensor([10, 20, 30])
print((a + b).shape)
print((a.float() @ torch.ones(3, 4)).shape)`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：arange(6) 造 0~5，reshape 成 2×3（整型）。',
        '第 3 行：造一个长度为 3 的向量，准备广播。',
        '第 4 行：(3,) 被广播到每一行，结果仍是 (2, 3)——加法不改变形状。',
        '第 5 行：(2, 3) @ (3, 4) 内维都是 3，结果 (2, 4)；先用 float() 转成浮点，否则整型和浮点不能相乘。'
      ],

      pitfalls: [
        '把 @ 写成 *：形状相同时不报错，但算的是逐元素积，模型照样能跑，效果却莫名其妙地差。',
        '内维不匹配还硬乘：报 mat1 and mat2 shapes cannot be multiplied，先看两个 shape 中间那个数。',
        '广播方向搞反：(2, 3) 加 (2,) 会报错，因为从右往左比时 3 和 2 对不上。'
      ],
      confusions: [
        '@ 与 torch.mm：二维时等价，@ 还能处理批量（batched matmul），推荐统一用 @。',
        '广播与 expand：广播不分配内存，expand 显式扩展视图，两者都不复制数据，但 expand 可以单独调用。'
      ],
      checklist: [
        '能根据两个 shape 判断能否矩阵乘、结果什么形状。',
        '能区分逐元素乘和矩阵乘。',
        '能解释 (32, 128) @ (128, 64) + (64,) 为什么能跑。'
      ],
      quiz: [
        {
          q: '(8, 16) @ (16, 4) 的结果形状是？',
          options: ['(8, 4)', '(16, 16)', '(8, 16)', '报错'],
          answer: 0,
          explain: '内维 16 对上，留下外层的 8 和 4。'
        },
        {
          q: 'x @ W 与 x * W 的区别是？',
          options: [
            '完全一样',
            '@ 是矩阵乘法（行乘列求和），* 是逐元素相乘',
            '* 更快所以更常用',
            '@ 只能用于方阵'
          ],
          answer: 1,
          explain: '两者语义完全不同；形状恰好相同时 * 不会报错，这也是它危险的地方。'
        }
      ]
    },

    {
      id: 'k04',
      title: '自动求导与计算图',
      concept: 'requires_grad=True 的张量参与运算时会被记进计算图；调用 backward() 后，梯度累加到 .grad 里。',
      explain: '把计算图想成一个记账本：你每做一次运算，PyTorch 就记一笔「这一步是哪个函数、输入是谁」。前向算完，从输出开始往回走，按链式法则一层层乘，就把每个参数该往哪调的梯度算出来了——这就是 autograd。三个必须记住的点：一是 .grad 是累加的，不是覆盖的，所以每轮训练前必须 zero_grad()，否则梯度越滚越大；二是只有叶子节点（你自己创建的、requires_grad=True 的张量）才有 .grad，中间结果算完就释放；三是 backward() 只能对标量调用（或传一个同形状的梯度），因为「对向量求导」需要一个方向。',
      scenario: '训练时发现梯度每轮都在变大、loss 爆炸，八成是忘了 zero_grad。这个 bug 每届都有人踩，而且报错信息不会提醒你。',

      code: `import torch
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()
print(x.grad)
print(y.grad_fn.__class__.__name__)`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：造一个标量并要求记录梯度——这就是「叶子节点」。',
        '第 3 行：做一次平方，PyTorch 在后台建了一个 PowBackward 节点。',
        '第 4 行：backward 从 y 往回算，把 dy/dx = 2x 写进 x.grad。',
        '第 5 行：x.grad 是 tensor(6.)，正好是 2×3。',
        '第 6 行：y.grad_fn 的类型是 PowBackward0，说明它记得自己是怎么来的。'
      ],

      pitfalls: [
        '忘记 zero_grad：梯度累加，第二轮就变成两倍，训练直接跑飞。',
        '对中间变量调 backward 后又想读它：非叶子节点的 .grad 是 None，要读就 .retain_grad()。',
        '在 with torch.no_grad() 里做验证却忘了退出作用域：后面的训练也不记梯度，loss 不动。'
      ],
      confusions: [
        '.grad 与 .data：前者是梯度，后者是「不带梯度信息的数值」，改 .data 会绕过 autograd，容易埋 bug。',
        'backward 与 optimizer.step：前者只算梯度，后者才真正更新参数，顺序不能反。'
      ],
      checklist: [
        '能解释 requires_grad 与 grad_fn 的关系。',
        '知道 .grad 是累加的，必须配合 zero_grad。',
        '能说清 backward 和 step 各做什么。'
      ],
      quiz: [
        {
          q: '为什么每轮训练前要 opt.zero_grad()？',
          options: [
            '为了清空显存',
            '梯度默认是累加的，不清零会把历史梯度一起用上',
            '为了加快计算',
            '不写会报错'
          ],
          answer: 1,
          explain: 'PyTorch 的 .grad 是 += 语义，不清零会导致梯度越来越大。'
        },
        {
          q: 'x = torch.tensor(3.0, requires_grad=True); y = x**2; y.backward() 之后 x.grad 是？',
          options: ['3.0', '6.0', '9.0', 'None'],
          answer: 1,
          explain: 'dy/dx = 2x = 6。9 是 y 的值，不是梯度。'
        }
      ]
    },

    {
      id: 'k05',
      title: '神经网络：nn.Module',
      concept: 'nn.Module 把「层 + 参数 + forward」封成一个可复用对象；参数量 = 每个 Linear 的 (输入×输出 + 输出)。',
      explain: '写模型不是写算法，是搭积木。nn.Linear(in, out) 是一次 y = xW + b，参数是 in×out 个权重加 out 个偏置；nn.ReLU() 没有参数；把它们按顺序塞进 nn.Sequential，forward 就是依次调用。自定义模型时继承 nn.Module，在 __init__ 里声明层（必须赋给 self.xxx，这样才会被注册），在 forward 里写数据怎么流。参数量是面试必问：能算出来，你就知道模型为什么吃显存、为什么慢。经验上，参数量集中在最后几层的大 Linear 或第一层的大卷积。',
      scenario: '老板问「这个模型多大」，你不能只说「挺大的」。算一下：10→32 是 352 个参数，32→3 是 99 个，总共 451 个——比一个 word 文档还小，可以放心塞进嵌入式设备。',

      code: `import torch.nn as nn
net = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
print([m.__class__.__name__ for m in net])
print("参数量:", sum(p.numel() for p in net.parameters()))`,
      codeWalk: [
        '第 1 行：只导入 nn 就够，这一节不涉及张量运算。',
        '第 2 行：两层线性 + 一个激活，4 维输入、8 维隐藏、2 类输出。',
        '第 3 行：遍历模块拿到类名，得到 [Linear, ReLU, Linear]——结构一眼可见。',
        '第 4 行：parameters() 递归收集所有可训练参数，numel() 数元素个数，加起来 58（4×8+8 + 8×2+2）。'
      ],

      pitfalls: [
        '自定义层忘了赋给 self：写成 x = nn.Linear(...) 只是临时对象，不会被注册，参数也不会被优化器看到。',
        'forward 里写 Python 循环遍历 batch：应该整批张量一次算完，循环会把 GPU 优势全废掉。',
        '以为参数量等于计算量：参数量看的是权重个数，FLOPs 还跟输入尺寸有关。'
      ],
      confusions: [
        'nn.Module 与 nn.Sequential：后者是前者的一个便利子类，只能顺序执行，复杂结构要自己写 forward。',
        'parameters() 与 state_dict()：前者是张量对象（训练用），后者是名字到张量的字典（保存用）。'
      ],
      checklist: [
        '能算出任意 nn.Linear 的参数量。',
        '能写一个继承 nn.Module 的小网络。',
        '知道为什么层必须赋给 self。'
      ],
      quiz: [
        {
          q: 'nn.Linear(10, 32) 的参数量是？',
          options: ['320', '352', '42', '10×32×2'],
          answer: 1,
          explain: '权重 10×32 = 320，偏置 32，合计 352。'
        },
        {
          q: '自定义模块里把层写成局部变量（没赋给 self）会怎样？',
          options: [
            '正常工作',
            '层不会被注册，参数不在 parameters() 里，也不会被训练',
            '报语法错误',
            '自动变成全局变量'
          ],
          answer: 1,
          explain: 'nn.Module 通过 __setattr__ 注册子模块，不赋给 self 就等于没登记。'
        }
      ]
    },

    {
      id: 'k06',
      title: '激活函数与损失函数',
      concept: 'ReLU 解决梯度消失并引入非线性，Sigmoid 把输出压到 0~1；回归用 MSE，分类用 CrossEntropy（内部含 softmax）。',
      explain: '没有激活函数，堆多少层线性变换都等价于一层线性——网络再深也学不会弯曲的边界。ReLU 是最常用的：负数归零、正数原样，计算便宜，且正区间导数恒为 1，不会像 sigmoid 那样在两端把梯度压没。Sigmoid 现在主要用在二分类输出层和门控结构里，因为它天然是概率。损失函数选错会直接毁掉训练：回归任务用 MSE（预测值减真实值平方的均值），多分类用 CrossEntropyLoss。特别注意：PyTorch 的 CrossEntropyLoss 内部已经做了 log_softmax，所以模型最后一层要输出 logits（原始分数），千万别再加 softmax，否则等于做了两次，梯度会被压平。',
      scenario: '分类模型输出 [2.0, 0.0]，真实类别 0。CrossEntropy 先 softmax 得 [0.88, 0.12]，再取 -log(0.88) = 0.127。如果你提前 softmax 过一遍，损失会算出个奇怪的小数，训练几乎不动。',

      code: `import torch, torch.nn as nn
x = torch.tensor([-2.0, -1.0, 0.0, 1.0, 2.0])
print(torch.relu(x))
print(torch.sigmoid(x).round(decimals=3))
print(nn.CrossEntropyLoss()(torch.tensor([[2.0, 0.0]]), torch.tensor([0])))`,
      codeWalk: [
        '第 1 行：导入 torch 和 nn。',
        '第 2 行：一组从 −2 到 2 的输入，方便对比两种激活。',
        '第 3 行：ReLU 把负数压成 0，正数不变，得到 [0, 0, 0, 1, 2]。',
        '第 4 行：sigmoid 把每个值压到 (0,1)，−2 对应 0.119、0 对应 0.5、2 对应 0.881。',
        '第 5 行：CrossEntropy 对 logits [2, 0] 与标签 0 算损失，得到 0.1269——注意输入是原始分数，不是概率。'
      ],

      pitfalls: [
        '分类最后一层加了 softmax 又用 CrossEntropyLoss：等于算两遍，梯度被压小，训练极慢。',
        '回归任务用 CrossEntropy、分类用 MSE：损失和输出含义对不上，loss 曲线会一直平。',
        '标签没转 long：CrossEntropyLoss 要求 int64，float 标签直接报错。'
      ],
      confusions: [
        'Sigmoid 与 Softmax：前者各维度独立压到 0~1（多标签），后者在所有类别上归一化（互斥多分类）。',
        'CrossEntropyLoss 与 NLLLoss：前者输入 logits 内部做 log_softmax，后者要求你已经做过 log_softmax。'
      ],
      checklist: [
        '能说清 ReLU 为什么比 sigmoid 更适合深层网络。',
        '知道 CrossEntropyLoss 内部含 softmax，模型输出 logits。',
        '能按任务类型选对损失函数。'
      ],
      quiz: [
        {
          q: '多分类模型的最后一层通常输出什么？',
          options: ['softmax 后的概率', 'logits（原始分数）', 'one-hot 向量', '类别名'],
          answer: 1,
          explain: 'CrossEntropyLoss 内部会做 log_softmax，模型给原始分数就行。'
        },
        {
          q: 'ReLU 相比 Sigmoid 在深层网络里的主要优势是？',
          options: [
            '输出范围更大',
            '正区间梯度恒为 1，缓解梯度消失，且计算便宜',
            '一定不会过拟合',
            '输出一定是概率'
          ],
          answer: 1,
          explain: 'sigmoid 两端饱和、导数趋近 0，层一深梯度就传不回去。'
        }
      ]
    },

    {
      id: 'k07',
      title: '优化器与反向传播',
      concept: 'SGD 用梯度乘学习率更新参数，Adam 再加动量与自适应步长；完整顺序是 zero_grad → forward → loss → backward → step。',
      explain: '优化器是「怎么用梯度更新参数」的策略。SGD 最朴素：参数减去 lr × 梯度，简单但难调，学习率稍大就震荡。Adam 维护每个参数的一阶矩（动量）和二阶矩（梯度平方的滑动平均），相当于给每个参数配了自己的步长——所以它对学习率更宽容，是默认首选。无论用哪个，训练循环的五步顺序不能变：清梯度 → 前向 → 算损失 → 反向 → 更新。顺序错一步就会出怪事：先 step 后 backward 用的是上一轮的梯度；忘了 zero_grad 梯度会累加；在 no_grad 里 backward 会直接报错。',
      scenario: '换了个数据集，loss 前几轮就变成 nan。先看学习率（Adam 1e-3 是安全起点），再看有没有忘了 zero_grad，最后看损失函数有没有重复 softmax。三个检查点覆盖八成问题。',

      code: `import torch
w = torch.tensor([1.0], requires_grad=True)
opt = torch.optim.SGD([w], lr=0.1)
for _ in range(3):
    opt.zero_grad()
    (w ** 2).sum().backward()
    opt.step()
print(round(w.item(), 3), type(opt).__name__)`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：造一个可训练参数，初始 1.0。',
        '第 3 行：SGD 优化器只管这个参数，学习率 0.1。',
        '第 4 行：训练三轮，每轮做一遍完整的五步（这里省了前向，因为损失直接写成 w²）。',
        '第 5 行：zero_grad 清掉上一轮梯度，这是最容易被忘的一步。',
        '第 6 行：算损失并反向传播，梯度是 2w。',
        '第 7 行：step 按 w = w − lr × 2w 更新：1 → 0.8 → 0.64 → 0.512。',
        '第 8 行：打印最终值和优化器类型，确认用的确实是 SGD。'
      ],

      pitfalls: [
        'zero_grad 写在 backward 之后：梯度还没用就被清掉，参数永远不动。',
        'Adam 用大学习率：比如 0.1，前几步容易炸；Adam 默认 1e-3 更稳。',
        '把 optimizer.step() 写进 batch 循环外面：一个 epoch 才更新一次，训练极慢。'
      ],
      confusions: [
        'SGD 与 Adam：前者对学习率敏感、泛化有时更好；后者自适应、收敛快，是大多数任务的默认。',
        'step 与 backward：前者改参数值，后者只算梯度；谁先谁后不能换。'
      ],
      checklist: [
        '能默写训练循环的五步顺序。',
        '能说出 SGD 与 Adam 的核心差别。',
        '知道 loss 变 nan 时优先检查什么。'
      ],
      quiz: [
        {
          q: '训练循环的正确顺序是？',
          options: [
            'backward → zero_grad → step',
            'zero_grad → forward → loss → backward → step',
            'step → backward → zero_grad',
            'forward → step → backward'
          ],
          answer: 1,
          explain: '先清梯度，再前向算损失，反向求导，最后用梯度更新参数。'
        },
        {
          q: 'Adam 相比 SGD 的主要优势是？',
          options: [
            '不需要梯度',
            '为每个参数自适应调整步长，对学习率更宽容',
            '一定收敛更快',
            '不需要 loss'
          ],
          answer: 1,
          explain: 'Adam 用一二阶矩估计做自适应；「一定更快」不成立，某些任务上 SGD 泛化更好。'
        }
      ]
    },

    {
      id: 'k08',
      title: '训练循环与 Dataset/DataLoader',
      concept: 'Dataset 负责「一条样本怎么取」，DataLoader 负责「怎么组 batch、打不打乱」；一个 epoch = 把所有 batch 走一遍。',
      explain: '数据量一大就不能一次性塞进显存，所以要分批：batch_size 决定一次吃多少条。DataLoader 帮你把样本按 batch 组装、shuffle、多进程预取（num_workers）。为什么要打乱？因为如果数据按类别排好，每个 batch 里全是同一类，梯度方向会来回摆，模型学得很差；打乱让每个 batch 的分布接近全集，梯度更稳。Dataset 是你自己写的类，实现 __len__ 和 __getitem__ 就行——图像读取、增强、归一化都放在 __getitem__ 里。一个 epoch 表示把所有数据过一遍，通常要跑几十个 epoch。每个 epoch 结束后在验证集上评估一次，才是「训练/验证」的标准节奏。',
      scenario: '训练集按采集日期排序，忘了 shuffle，前几个 batch 全是周一的数据，loss 忽高忽低。加上 shuffle=True 之后曲线立刻平滑——这个坑非常常见。',

      code: `import torch
from torch.utils.data import TensorDataset, DataLoader
ds = TensorDataset(torch.arange(6).float(), torch.arange(6).float())
for xb, yb in DataLoader(ds, batch_size=2, shuffle=False):
    print(xb.tolist())`,
      codeWalk: [
        '第 1 行：导入 torch。',
        '第 2 行：导入现成的 Dataset 和 DataLoader，先用最简单的 TensorDataset 练手。',
        '第 3 行：造 6 条样本，特征是 0~5，标签同值——只为演示分批。',
        '第 4 行：batch_size=2、不打乱，遍历 DataLoader 会得到三个 batch。',
        '第 5 行：每个 batch 的 x 打印出来是 [0,1]、[2,3]、[4,5]，正好切三段。'
      ],

      pitfalls: [
        '数据有序却不开 shuffle：每个 batch 分布偏，训练不稳。',
        '最后一个 batch 尺寸小就报错：网络里写死了 32 的维度，用 x.size(0) 才安全。',
        '验证时忘了 model.eval() 和 no_grad()：dropout/BN 行为不对，还白占显存。'
      ],
      confusions: [
        'batch 与 epoch：前者是一次前向的样本量，后者是把整个数据集过一遍。',
        'shuffle 与随机采样：前者每轮打乱顺序，后者是有放回抽样（WeightedRandomSampler 用于类别不平衡）。'
      ],
      checklist: [
        '能写出 Dataset 的两个必需方法。',
        '能解释为什么训练要 shuffle、验证不用。',
        '知道 eval() 和 no_grad() 在验证时各起什么作用。'
      ],
      quiz: [
        {
          q: '一个 epoch 指的是？',
          options: ['一次前向', '把整个训练集完整过一遍', '一次参数更新', '一个 batch'],
          answer: 1,
          explain: '一个 epoch 包含若干个 batch，每个 batch 更新一次参数。'
        },
        {
          q: '训练时 DataLoader 为什么要 shuffle=True？',
          options: [
            '为了省内存',
            '让每个 batch 的分布接近全集，梯度更稳定',
            '为了加快读取',
            '必须打乱才能算 loss'
          ],
          answer: 1,
          explain: '数据有序时 batch 内类别单一，梯度方向来回震荡；打乱后更接近真实分布。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '造张量、看 dtype',
      level: 1,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: 'PyTorch 的第一课不是写模型，是造张量。形状和 dtype 错一个，后面全是报错。先把四种最常见的造法过一遍。',
      goal: '用 zeros/ones/randn/arange 造出四种张量，打印形状与 dtype。',
      knowledge: ['k01', 'k02'],

      requirements: [
        '造 zeros(2, 3)、ones(3, 4)、randn(2, 5)，以及 arange(6)',
        '每种都打印形状（用 tuple(t.shape) 转成普通元组）和 dtype',
        '最后打印 arange 的内容列表'
      ],
      input: '无输入，全部在代码里生成',
      expected: `zeros: (2, 3) torch.float32
ones: (3, 4) torch.float32
randn: (2, 5) torch.float32
arange: [0, 1, 2, 3, 4, 5]`,

      accept: {
        stdout: `zeros: (2, 3) torch.float32
ones: (3, 4) torch.float32
randn: (2, 5) torch.float32
arange: [0, 1, 2, 3, 4, 5]`,
        mustCode: ['zeros', 'ones', 'randn', 'arange'],
        forbidCode: [],
        minLines: 5,
        failTips: {
          mustCode: '四种造法各对应一个 API，少一个就少一种张量。',
          stdout: '形状要打印成 (2, 3) 这种普通元组，tuple(t.shape) 而不是直接 print(t.shape)（后者是 torch.Size([2, 3])）。'
        }
      },

      hints: [
        '四种造法参数不同：zeros/ones 收形状，randn 收形状，arange 收起止步长。',
        '打印形状用 tuple(t.shape)，dtype 直接打印。',
        'arange(6) 的结果要用 .tolist() 才是普通列表。'
      ],
      solution: `import torch
t1 = torch.zeros(2, 3)
t2 = torch.ones(3, 4)
t3 = torch.randn(2, 5)
print("zeros:", tuple(t1.shape), t1.dtype)
print("ones:", tuple(t2.shape), t2.dtype)
print("randn:", tuple(t3.shape), t3.dtype)
print("arange:", torch.arange(6).tolist())`
    },

    {
      id: 't02',
      title: '手算张量运算',
      level: 1,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '逐元素乘和矩阵乘长得很像，结果完全不同。这题要求你先在纸上算出四个结果，再用代码验证——手算过一次，以后再也不会把 @ 写成 *。',
      goal: '对给定张量手算逐元素乘、矩阵乘、广播加法和转置，并用代码核对。',
      knowledge: ['k03'],

      requirements: [
        '四个结果都要打印成嵌套列表（用 .tolist()）',
        '广播那一步用 arange(6).reshape(2, 3) 加 [10, 20, 30]',
        '顺序固定：逐元素乘 → 矩阵乘 → 广播 → 转置'
      ],
      input: `a = [[1, 2], [3, 4]]
b = [[10, 20], [30, 40]]
c = arange(6).reshape(2, 3)`,
      expected: `逐元素乘: [[10, 40], [90, 160]]
矩阵乘: [[70, 100], [150, 220]]
广播: [[10, 21, 32], [13, 24, 35]]
转置: [[1, 3], [2, 4]]`,

      accept: {
        stdout: `逐元素乘: [[10, 40], [90, 160]]
矩阵乘: [[70, 100], [150, 220]]
广播: [[10, 21, 32], [13, 24, 35]]
转置: [[1, 3], [2, 4]]`,
        mustCode: ['@', 'T'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '矩阵乘用 @，转置用 .T；这两个是本节核心。',
          stdout: '矩阵乘第一个元素是 1×10 + 2×30 = 70；如果得到 10，说明你写成了逐元素乘。'
        }
      },

      hints: [
        '逐元素乘用 *，矩阵乘用 @，两个符号别混。',
        '广播是把 [10, 20, 30] 加到每一行上，结果还是 2×3。',
        '转置用 .T，2×2 的转置把行列互换。'
      ],
      solution: `import torch
a = torch.tensor([[1, 2], [3, 4]])
b = torch.tensor([[10, 20], [30, 40]])
c = torch.arange(6).reshape(2, 3)
print("逐元素乘:", (a * b).tolist())
print("矩阵乘:", (a @ b).tolist())
print("广播:", (c + torch.tensor([10, 20, 30])).tolist())
print("转置:", a.T.tolist())`
    },

    {
      id: 't03',
      title: '自动求导 vs 手推',
      level: 2,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: 'y = x² 在 x=3 处的导数是 6，你手推得出来。但神经网络里手推不现实，所以要让 autograd 算，并且验证它算得对。',
      goal: '用 backward() 求 y=x² 在 x=3 的梯度，与解析解对比。',
      knowledge: ['k04'],

      requirements: [
        '必须用 requires_grad=True + backward() 让 PyTorch 自己算',
        '解析解直接写 6.0，不要从梯度里复制',
        '一致性判断用 abs(梯度 - 6.0) < 1e-6，输出 True/False'
      ],
      input: 'x = 3.0，y = x ** 2',
      expected: `自动求导: 6.0
解析解: 6.0
一致: True`,

      accept: {
        stdout: `自动求导: 6.0
解析解: 6.0
一致: True`,
        mustCode: ['requires_grad', 'backward', 'grad'],
        forbidCode: [],
        minLines: 5,
        failTips: {
          mustCode: '三步缺一不可：requires_grad 打开开关、backward 触发反向、.grad 取结果。',
          stdout: 'x.grad 是张量，要用 .item() 取标量；直接打印会得到 tensor(6.) 而不是 6.0。'
        }
      },

      hints: [
        '只有 requires_grad=True 的张量才会被记录，别忘了这个参数。',
        'y 是标量，直接 y.backward() 就行；如果 y 是向量要先求和。',
        '梯度存在 x.grad 里，用 .item() 转成 Python 数字。'
      ],
      solution: `import torch
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()
print("自动求导:", x.grad.item())
print("解析解:", 6.0)
print("一致:", abs(x.grad.item() - 6.0) < 1e-6)`
    },

    {
      id: 't04',
      title: '搭两层网络并数参数',
      level: 2,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '模型大小的第一直觉来自参数量。这题搭一个 10→32→3 的小网络，把层和参数都打印出来——算完之后，你看任何模型都会先估它多大。',
      goal: '用 nn.Sequential 搭两层全连接网络，打印层结构与总参数量。',
      knowledge: ['k05', 'k02'],

      requirements: [
        '结构固定：Linear(10, 32) → ReLU → Linear(32, 3)',
        '层名用 [m.__class__.__name__ for m in net] 打印',
        '参数量用 sum(p.numel() for p in net.parameters()) 计算'
      ],
      input: '无输入，模型结构写在代码里',
      expected: `层: ['Linear', 'ReLU', 'Linear']
总参数量: 451`,

      accept: {
        stdout: `层: ['Linear', 'ReLU', 'Linear']
总参数量: 451`,
        mustCode: ['Sequential', 'Linear', 'numel'],
        forbidCode: [],
        minLines: 5,
        failTips: {
          mustCode: '必须用 nn.Sequential 组装，并用 numel() 统计参数，不能手写 451。',
          stdout: '参数量 = 10×32+32 + 32×3+3 = 352 + 99 = 451。少算偏置就会得到 320+96。'
        }
      },

      hints: [
        'nn.Sequential 按顺序接收层，forward 就是依次调用。',
        '每一层都有 weight 和 bias，参数是 in×out + out。',
        'sum(p.numel() for p in net.parameters()) 一行统计全部。'
      ],
      solution: `import torch
import torch.nn as nn
net = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 3))
print("层:", [m.__class__.__name__ for m in net])
print("总参数量:", sum(p.numel() for p in net.parameters()))`
    },

    {
      id: 't05',
      title: '训练一个分类器',
      level: 3,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '这是整套流程的第一次完整跑通：造数据、建模型、选损失、写五步循环。跑完你要能回答「loss 为什么在下降」——不是玄学，是每步都在往梯度反方向挪。',
      goal: '训练一个小网络区分两簇点，打印 loss 检查点和最终准确率。',
      knowledge: ['k07', 'k06', 'k08'],

      requirements: [
        '两簇点：一簇中心 (-2,-2)，一簇 (2,2)，各 150 个，用 torch.randn 加偏移造',
        '优化器用 Adam(lr=0.05)，损失用 CrossEntropyLoss，训练 60 轮，每轮做完整五步',
        '在第 0、29、59 轮打印 loss（3 位小数），最后打印准确率（3 位小数）和「loss 下降」的判断',
        'loss 的绝对值会因 torch 版本和硬件有细微差异，验收只比对最后两行（准确率与下降趋势）'
      ],
      input: '无输入，数据用 torch.randn 现场生成（固定 manual_seed(0)）',
      expected: `epoch  0 loss 0.989
epoch 29 loss 0.000
epoch 59 loss 0.000
最终准确率: 1.0
loss 下降: True`,

      accept: {
        stdout: `最终准确率: 1.0
loss 下降: True`,
        mustCode: ['CrossEntropyLoss', 'Adam', 'zero_grad', 'backward', 'step'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '五步循环的每个 API 都要出现：zero_grad / backward / step，加上 CrossEntropyLoss 和 Adam。',
          stdout: '两簇分得很开，训练完准确率应该是 1.0；如果只有 0.5 左右，检查标签是不是被压成了同一类。'
        }
      },

      hints: [
        '造两簇点：torch.randn(150, 2) * 0.3 再加偏移 -2 和 +2，然后 torch.cat 拼起来。',
        '标签用 torch.cat([torch.zeros(150), torch.ones(150)]).long()。',
        '五步顺序：zero_grad → 前向 → loss → backward → step，一步都不能少。'
      ],
      solution: `import torch
import torch.nn as nn

torch.manual_seed(0)
X = torch.cat([torch.randn(150, 2) * 0.3 - 2.0, torch.randn(150, 2) * 0.3 + 2.0])
y = torch.cat([torch.zeros(150), torch.ones(150)]).long()

net = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 2))
opt = torch.optim.Adam(net.parameters(), lr=0.05)
loss_fn = nn.CrossEntropyLoss()

first = last = 0.0
for epoch in range(60):
    opt.zero_grad()
    loss = loss_fn(net(X), y)
    loss.backward()
    opt.step()
    if epoch == 0:
        first = loss.item()
    if epoch in (0, 29, 59):
        print(f"epoch {epoch:2d} loss {loss.item():.3f}")
    last = loss.item()

acc = (net(X).argmax(1) == y).float().mean().item()
print("最终准确率:", round(acc, 3))
print("loss 下降:", last < first)`
    },

    {
      id: 't06',
      title: '保存 → 加载 → 验证一致',
      level: 2,
      runtime: 'local',
      env: 'torch',
      install: 'pip install torch',
      background: '训了一晚上的模型，第二天要能原样恢复。最常见的错误是只存了权重却忘了结构，加载时对不上。这题走一遍标准流程并验证输出完全一致。',
      goal: '保存 state_dict，重新建同结构模型加载，验证同一输入输出一致。',
      knowledge: ['k05', 'k04'],

      requirements: [
        '保存用 torch.save(net.state_dict(), "model.pt")，加载用 load_state_dict',
        '重建一个结构完全相同的新模型再加载，不要复用原对象',
        '用 torch.allclose 比较前后输出，并打印最大误差'
      ],
      input: '无输入，模型与输入都在代码里生成',
      expected: `输出一致: True
最大误差: 0.0`,

      accept: {
        stdout: `输出一致: True
最大误差: 0.0`,
        mustCode: ['state_dict', 'torch.save', 'load_state_dict'],
        forbidCode: [],
        minLines: 10,
        failTips: {
          mustCode: '必须走 state_dict 这条路：保存 state_dict、新建模型、load_state_dict。',
          stdout: '重建的模型必须结构一致，否则 load_state_dict 会报 missing keys；输出一致判 True、误差 0.0 才算成功。'
        }
      },

      hints: [
        '先跑一次得到 before，再保存，别保存之后才前向。',
        '新模型要用同样的结构重新 nn.Sequential(...) 建一遍。',
        '比较浮点用 torch.allclose，误差用 (before - after).abs().max()。'
      ],
      solution: `import torch
import torch.nn as nn

torch.manual_seed(0)
net = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
x = torch.randn(3, 4)
before = net(x)
torch.save(net.state_dict(), "model.pt")
net2 = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
net2.load_state_dict(torch.load("model.pt"))
after = net2(x)
print("输出一致:", torch.allclose(before, after))
print("最大误差:", float((before - after).abs().max()))`
    }
  ]
};

// 本文件对应专题「PyTorch 基础」（stage 2 · data/topic-09.js）：8 个知识点、6 个任务。
// 所需本地依赖：pip install torch（任务全部 runtime: "local"，浏览器内不执行）。
