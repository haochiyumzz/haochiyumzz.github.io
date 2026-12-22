// data/meta.js —— 课程总目标、三条路线、阶段与专题骨架（21+ 个专题）
// 按课程评审意见重构：明确总能力目标、三条方向路线、必修/选修属性、每题先修与退出标准。
// ready:true 表示 data/topic-XX.js 已实现并已在 index.html 中引入。
// 未实现的专题保留 desc / plan / hold，用于「待建设」页面说明原因，保证入口不是死链接。

window.META = {
  version: 'v2',
  name: 'AI 技术成长实验室',

  // 总能力目标：学完指定路线后，学习者能独立做成一件事（可观察、可验收）
  goal: '学完指定路线后，能独立从原始数据或图像出发：检查数据质量 → 选择合适的处理与分析方法 → 建立并评价（基线/指标/过拟合/数据泄漏）模型 → 解释结果的可信度与局限 → 交付一份在干净环境先生、可复现、可检查的项目。',

  // 六种可观察能力（评审第一节）
  abilities: [
    { name: '读代码和查问题', standard: '能读懂常见报错，判断错误发生在数据、环境、形状、类型还是逻辑层。' },
    { name: '操作数据', standard: '能读取、检查、清洗、筛选、转换并保存数据。' },
    { name: '分析问题', standard: '能选择合适的统计量、图表或模型，并解释选择理由。' },
    { name: '写可靠代码', standard: '能把代码拆成函数或模块，写基本测试，处理边界情况。' },
    { name: '评价结果', standard: '能建立简单基线，选合适指标，识别过拟合、数据泄漏和不确定性。' },
    { name: '交付项目', standard: '别人在干净环境中按说明能运行项目并复现核心结果。' }
  ],

  // 三条方向路线：mandatory = 该路线必修；empty.= 选修 / 按需深入
  // 说明：routes 只表达「同一阶段内可并行学习的方向」，实际学习顺序仍由 stages[].topics 的顺序决定。
  routes: {
    'data': {
      title: '数据分析与可视化',
      desc: '面向「从数据得出可解释结论」：读数、清洗、统计、作图、报告。不学 CV / 深度学习也能完整交付数据分析项目。',
      optional: true,
      mandatory: {
        base: ['python-core', 'linux-git', 'debug-test', 'stats'],
        data: ['numpy', 'pandas', 'sql', 'data-quality', 'matplotlib', 'data-project'],
        project: ['deliverable']
      },
      elective: ['ai-eng', 'deploy', 'aigc']
    },
    'ml': {
      title: '传统机器学习',
      desc: '面向「用模型做预测并可靠评估」：在数据路线的共同基础上，重点学预处理 Pipeline、数据泄漏、交叉验证、误差分析。',
      optional: true,
      mandatory: {
        base: ['python-core', 'linux-git', 'debug-test', 'stats'],
        data: ['numpy', 'pandas', 'sql', 'data-quality'],
        ml: ['math', 'ml', 'deliverable']
      },
      elective: ['pytorch', 'cnn-resnet', 'opencv', 'deploy', 'ai-eng']
    },
    'cv': {
      title: '深度学习 / 计算机视觉',
      desc: '面向「建立并交付图像模型」：在机器学习路线基础上，学 PyTorch、CNN/ResNet、OpenCV 与视觉项目实践。',
      optional: true,
      mandatory: {
        base: ['python-core', 'linux-git', 'debug-test', 'stats'],
        data: ['numpy', 'pandas', 'data-quality'],
        ml: ['math', 'ml'],
        cv: ['pytorch', 'cnn-resnet', 'opencv', 'deliverable']
      },
      elective: ['stats', 'sql', 'detection', 'segmentation', 'transformer', 'vlm']
    }
  },

  stages: [
    {
      id: 1,
      title: '共同基础（所有路线必修）',
      desc: 'Python、工程环境、调试测试、基础统计。后面一切方向都建在这一层。',
      topics: ['python-core', 'linux-git', 'debug-test', 'stats']
    },
    {
      id: 2,
      title: '数据能力（数据分析 / 机器学习方向必修）',
      desc: '把数据读进来、洗干净、查得出来、算得出来、画得出来。',
      topics: ['numpy', 'pandas', 'sql', 'data-quality', 'matplotlib']
    },
    {
      id: 3,
      title: '建模与图像（分方向）',
      desc: '机器学习方向：模型与评估；CV 方向：再加上 PyTorch / CNN / OpenCV。',
      topics: ['data-project', 'math', 'ml', 'pytorch', 'cnn-resnet', 'opencv']
    },
    {
      id: 4,
      title: '项目交付',
      desc: '把学到的能力串成一个可复现、可运行、可检查的项目。',
      topics: ['deliverable']
    },
    {
      id: 5,
      title: '高级 / 储备方向（按需选修）',
      desc: '检测、分割、跟踪、Transformer、多模态、部署、AIGC。不急着学，按项目目标插入。',
      topics: ['detection', 'segmentation', 'tracking', 'transformer', 'vlm', 'industrial', 'ai-eng', 'deploy', 'llm-rag', 'agent', 'backend', 'aigc']
    }
  ],

  topics: {
    /* ===== 阶段 1 · 共同基础 ===== */
    'python-core': {
      title: 'Python 核心强化',
      stage: 1, ready: true,
      file: 'data/topic-01.js',
      role: '必修·所有方向',
      minutes: 100,
      desc: '把 Python 从「看得懂」练到「写得对」：可变性、容器、函数、字符串、异常与文件、模块环境。',
      exit: [
        '能独立写出 20 行内、可复现的数据处理脚本',
        '能复制/传递列表而不互相污染，能拆函数、洗字符串、正确处理文件编码与坏数据',
        '能写带 if __name__ 保护的可导入模块并用 venv 锁定依赖'
      ]
    },
    'linux-git': {
      title: 'Linux 与 Git',
      stage: 1, ready: true,
      file: 'data/topic-06.js',
      role: '必修·所有方向',
      minutes: 120,
      desc: '服务器上的生存技能：路径、文件、管道、虚拟环境、提交、分支、远程协作。',
      exit: [
        '能建出标准项目目录，用 venv 建环境并用 requirements.txt 复现依赖',
        '能 init 仓库、.gitignore、commit、开分支合并',
        '知道 data/ 与 .venv/ 为什么不该进版本库'
      ]
    },
    'debug-test': {
      title: '调试、测试与代码质量',
      stage: 1, ready: true,
      file: 'data/topic-12.js',
      role: '必修·所有方向',
      minutes: 120,
      desc: '把「代码为什么错、怎么防改坏」做成独立能力：读报错、最小复现、断言、单元测试、边界情况。',
      exit: [
        '能从报错信息判断错在哪一层（数据/环境/形状/类型/逻辑）',
        '能用最小复现缩小问题范围，用 assert 与边界用例把问题钉死并修掉',
        '能把长脚本拆成可测的小函数，并决定该提示用户还是该停机'
      ]
    },
    'stats': {
      title: '统计推断与实验设计',
      stage: 1, ready: true,
      file: 'data/topic-14.js',
      role: '必修·所有方向',
      minutes: 150,
      desc: '把「调用统计函数」升级为「懂统计」：总体/样本、抽样波动、置信区间、假设检验边界、相关≠因果、实验设计、数据泄漏、类别不平衡、不确定性报告。',
      exit: [
        '能判断数据是总体还是样本，识别抽样偏差，变量类型不滥用',
        '能用均值/中位数/分位数/标准差描述偏态分布，先确认离群点来源再决定处理',
        '能给点估计补充置信区间并正确表达其统计含义',
        '能正确解释 p 值边界、区分统计显著与实际意义，识别相关≠因果',
        '能识别数据泄漏、类别不平衡并选对评价指标'
      ]
    },

    /* ===== 阶段 2 · 数据能力 ===== */
    'numpy': {
      title: 'NumPy 数组与向量化',
      stage: 2, ready: true,
      file: 'data/topic-02.js',
      role: '必修·数据分析 / 机器学习 / CV',
      minutes: 150,
      desc: '用 ndarray 取代 for 循环：形状、轴、索引、广播、聚合、矩阵运算，图像在计算机里就是数组。',
      exit: [
        '能说清 shape/ndim/size/dtype 关系，跟踪 axis 运算前后的形状',
        '能用布尔索引/切片/广播写 10 行内向量化代码',
        '能处理 nan/inf、除数为 0 的归一化'
      ]
    },
    'pandas': {
      title: 'pandas 数据分析',
      stage: 2, ready: true,
      file: 'data/topic-03.js',
      role: '必修·数据分析 / 机器学习',
      minutes: 160,
      desc: '表格数据的筛选、分组、合并，处理真实 CSV 的主力工具。',
      exit: [
        '能独立读取陌生 CSV 并检查 shape/字段/类型/缺失',
        '能做条件筛选、去重、排序、分组、合并',
        '能解释 JOIN 前后行数变化，处理至少两类缺失并说明理由',
        '能导出后重新读取验证'
      ]
    },
    'sql': {
      title: 'SQL 与数据库基础',
      stage: 2, ready: true,
      file: 'data/topic-13.js',
      role: '必修·数据分析 / 机器学习',
      minutes: 140,
      desc: '数据常先存在数据库里，pandas 不该是读取一切的默认工具：表结构、查询、聚合、连接、NULL 处理与性能直觉。',
      exit: [
        '能建表并理解主外键，用 SELECT / WHERE / ORDER BY / LIMIT 取出正确子集',
        '会用 COUNT / SUM / AVG / GROUP BY / HAVING 做分组聚合',
        '能用 INNER / LEFT JOIN 连表并预判行数变化、发现重复膨胀',
        '能处理 NULL，解释每条查询为什么这么写'
      ]
    },
    'data-quality': {
      title: '数据采集、数据协议与数据字典',
      stage: 2, ready: true,
      file: 'data/topic-15.js',
      role: '必修·数据分析 / 机器学习（进阶基础）',
      minutes: 120,
      desc: '数据常要从文件、接口或别人交付里获得：CSV/JSON/Excel 结构、API 请求、编码/日期/单位一致性、数据字典、质量检查。',
      plan: [
        '常见数据文件结构差异',
        'API 请求/分页/状态码/错误处理',
        '编码、日期、单位、时区一致性',
        '数据字典：字段含义/单位/范围/缺失意义',
        '原始/清洗/分析三层存储与来源记录',
        '数据质量检查与隐私意识'
      ],
      hold: '综合任务需要一份「混合格式 + 数据字典」素材库；纯离线也需内置几张示例数据表。'
    },
    'matplotlib': {
      title: 'Matplotlib 可视化',
      stage: 2, ready: true,
      file: 'data/topic-04.js',
      role: '必修·数据分析方向（其余方向入门用）',
      minutes: 140,
      desc: '把结论画出来：折线、柱状、散点、直方图、箱线图与多子图。',
      exit: [
        '能按问题类型选对图（趋势/分类/分布/关系/组间）',
        '标题/轴标签/单位/图例齐全，比较使用一致尺度',
        '能用一两句话准确概括图中信息'
      ]
    },

    /* ===== 阶段 3 · 建模与图像 ===== */
    'data-project': {
      title: '数据分析小项目',
      stage: 3, ready: true,
      file: 'data/topic-05.js',
      role: '必修·数据分析方向（方法论对全体有价值）',
      minutes: 180,
      desc: '从原始 CSV 到一份能讲清楚的结论：体检、清洗、统计、图表、交付。',
      exit: [
        '能写分析问题与成功标准',
        '能交付数据字典 + 清洗决策记录 + 关键图表 + 文字结论',
        '能说明结论哪些确定、哪些存在局限',
        '能从原始数据一键跑到最终报告'
      ]
    },
    'math': {
      title: '机器学习数学基础',
      stage: 3, ready: true,
      file: 'data/topic-07.js',
      role: '必修·ML / CV',
      minutes: 150,
      desc: '导数、链式法则、向量、矩阵、特征值、概率与梯度下降，全部落到 NumPy 代码。',
      exit: [
        '能用 numpy 算向量长度/夹角、手算验算矩阵乘法',
        '能数值差分验证导数、手写均值/方差/标准差',
        '能用梯度下降找极值并诊断学习率问题'
      ]
    },
    'ml': {
      title: '机器学习入门',
      stage: 3, ready: true,
      file: 'data/topic-08.js',
      role: '必修·ML / CV',
      minutes: 180,
      desc: '线性回归、逻辑回归、树模型、过拟合与评估指标，用 sklearn 跑通全流程。',
      exit: [
        '能先建简单基线再比较模型',
        '能正确做数据切分、预处理 Pipeline，识别数据泄漏',
        '会用交叉验证与超参搜索，做误差分析并解释指标'
      ]
    },
    'pytorch': {
      title: 'PyTorch 基础',
      stage: 3, ready: true,
      file: 'data/topic-09.js',
      role: '必修·CV 方向',
      minutes: 180,
      desc: '张量、自动求导、nn.Module、训练循环与保存加载（需要本地 torch）。',
      exit: [
        '能区分 train/eval、no_grad、device 管理',
        '能搭 Dataset/DataLoader 训练循环并监控验证集',
        '能保存/加载模型并验证，识别结果波动与复现边界'
      ]
    },
    'cnn-resnet': {
      title: 'CNN 与 ResNet',
      stage: 3, ready: true,
      file: 'data/topic-10.js',
      role: '必修·CV 方向',
      minutes: 160,
      desc: '卷积、感受野、步长填充、池化、残差连接与迁移学习（需要本地 torch）。',
      exit: [
        '能推卷积输出尺寸、说出 Flatten 后线性层输入',
        '理解 BatchNorm 训练/推理差异、残差形状约束',
        '能做合理切分、冻结训练、保存加载、看错分样本'
      ]
    },
    'opencv': {
      title: 'OpenCV 图像处理',
      stage: 3, ready: true,
      file: 'data/topic-11.js',
      role: '必修·CV 方向',
      minutes: 150,
      desc: '读图、颜色空间、阈值、滤波、形态学、轮廓测量（需要本地 cv2）。',
      exit: [
        '能处理 BGR/RGB、灰度与 dtype，正确选滤波与形态学算子',
        '能明确「什么算一个目标」，说明结构元素与面积阈值如何选',
        '能定量评估并说明误差与失败案例'
      ]
    },

    /* ===== 阶段 4 · 项目交付 ===== */
    'deliverable': {
      title: '可复现项目、环境与版本管理',
      stage: 4, ready: true,
      file: 'data/topic-16.js',
      role: '必修·所有方向（作为结业项目）',
      minutes: 180,
      desc: '把「项目能在别人机器上跑起来」做成明确的交付标准：目录结构、依赖、README、从干净环境复现。',
      plan: [
        '项目目录结构与启动入口',
        'venv 与依赖清单，Python/库版本记录',
        '配置与代码分离',
        '.gitignore 与不应提交的文件',
        'README：环境、安装、运行、输入输出、复现步骤',
        '固定随机种子的作用与边界',
        '在干净环境重新运行项目'
      ],
      hold: '需要一个端到端项目模板 + 「从干净环境复现」的验收指令；依赖前面专题都完成后才有意义，作为路线结业验收。'
    },

    /* ===== 阶段 5 · 高级 / 储备 ===== */
    'agent': {
      title: 'Agent 工作流与评估', stage: 5, ready: true,
      file: 'data/lesson-agent.js', role: '选修·大模型应用', minutes: 90,
      desc: '状态、工具调度、停止条件和任务评估。'
    },
    'backend': {
      title: 'AI 后端接口基础', stage: 5, ready: true,
      file: 'data/lesson-backend.js', role: '选修·工程应用', minutes: 90,
      desc: '请求响应、JSON、输入校验与测试。'
    },
    'detection': {
      title: '目标检测',
      stage: 5, ready: false,
      role: '选修·CV 进阶',
      desc: '从 R-CNN 到 YOLO：框回归、锚框、NMS、mAP 评估。',
      plan: [
        'IoU、锚框与正负样本分配',
        'YOLO 系列的一阶段思路',
        'NMS 与后处理',
        'mAP 的计算过程与坑'
      ],
      hold: '依赖 pytorch 与 cnn-resnet 专题；核心任务要训练检测器，浏览器跑不动。可以先做「纯 NumPy 的 IoU / NMS / mAP 实现」，但那需要先定好检测专题的知识点切分，避免和 numpy 专题重复。'
    },
    'segmentation': {
      title: '语义与实例分割',
      stage: 5, ready: false,
      role: '选修·CV 进阶',
      desc: 'FCN、U-Net、Mask R-CNN，以及 mIoU 评估。',
      plan: [
        '上采样与跳跃连接',
        'U-Net 的结构与医学图像应用',
        '实例分割与 Mask R-CNN 的两阶段流程',
        'mIoU / Dice 的计算'
      ],
      hold: '依赖 detection 专题的评估概念（框、掩码、匹配）；顺序上必须排在检测之后。'
    },
    'tracking': {
      title: '多目标跟踪',
      stage: 5, ready: false,
      role: '选修·CV 进阶',
      desc: 'SORT / DeepSORT / ByteTrack：数据关联、卡尔曼滤波、ID 切换。',
      plan: [
        '检测 → 跟踪的两段式框架',
        '卡尔曼滤波预测与匈牙利匹配',
        '外观特征与 ReID',
        'MOTA / IDF1 与 ID Switch'
      ],
      hold: '需要视频序列数据才能体现「跟踪」，仓库里没有可离线使用的序列数据；同时依赖 detection 专题。'
    },
    'transformer': {
      title: 'Transformer 与注意力',
      stage: 5, ready: false,
      role: '选修·CV/多模态进阶',
      desc: 'Self-Attention、位置编码、ViT、Swin 的窗口注意力。',
      plan: [
        '缩放点积注意力的形状推导',
        '多头注意力与位置编码',
        'ViT 如何把图像切成 patch',
        'Swin 的窗口与移位'
      ],
      hold: '核心是形状推导，最适合「给定输入形状，断言输出形状」这类自动验收，但这需要在验收引擎里新增「形状断言」能力（现在只有 stdout/stdin 比对），要单独排期。'
    },
    'vlm': {
      title: '视觉语言模型',
      stage: 5, ready: false,
      role: '选修·多模态进阶',
      desc: 'CLIP、BLIP、LLaVA：图文对齐、零样本分类、多模态指令微调。',
      plan: [
        '对比学习与 InfoNCE',
        'CLIP 的零样本分类流程',
        '视觉编码器 + LLM 的连接方式',
        '多模态评测基准'
      ],
      hold: '依赖 transformer 专题，且推理需要大模型权重与算力，浏览器和离线环境都不可行。'
    },
    'industrial': {
      title: '工业视觉缺陷检测',
      stage: 5, ready: false,
      role: '选修·CV 工程',
      desc: '小样本缺陷、异常检测、产线指标与误检代价。',
      plan: [
        '缺陷数据的特点：类别极不均衡、样本极少',
        'PatchCore / PaDiM 等异常检测方法',
        '漏检与过杀的代价权衡',
        '产线节拍与部署约束'
      ],
      hold: '需要真实工业缺陷图和产线指标定义才有讨论价值；目前没有可公开使用的数据集。'
    },
    'ai-eng': {
      title: 'AI 工程化',
      stage: 5, ready: true, file: 'data/lesson-ai-eng.js',
      role: '选修·工程部署',
      desc: '把实验代码变成服务：配置、日志、测试、Docker、CI。',
      plan: [
        '配置管理与可复现实验',
        '日志、指标与错误处理',
        '单元测试与数据校验',
        'Docker 镜像与 CI 流水线'
      ],
      hold: '任务要跑 docker、起服务、看日志，静态页无法执行；需要设计「提供命令 + 校验真实输出」的验收形态。'
    },
    'deploy': {
      title: '模型部署与推理优化',
      stage: 5, ready: false,
      role: '选修·工程部署',
      desc: 'ONNX、量化、TensorRT、批处理与延迟优化。',
      plan: [
        'ONNX 导出与算子兼容',
        'FP16 / INT8 量化与精度损失',
        '批处理、异步与吞吐权衡',
        '服务化与监控'
      ],
      hold: '依赖本机 CUDA / TensorRT 环境，而且不同显卡结果不同；在环境约定清楚之前，验收无法做到稳定可复现。'
    },
    'llm-rag': {
      title: 'LLM 与 RAG',
      stage: 5, ready: true, file: 'data/lesson-llm-rag.js',
      role: '选修·大模型应用',
      desc: '检索增强生成：切分、向量化、召回、重排、评测。',
      plan: [
        '文本切分与向量化',
        '向量检索与混合检索',
        '重排与 Prompt 组装',
        'RAG 的评测指标'
      ],
      hold: '需要向量库或模型 API，离线无法复现；纯本地的检索部分可以先做，但要等「本地模型 / 嵌入」方案定下来。'
    },
    'aigc': {
      title: '生成模型与 AIGC',
      stage: 5, ready: false,
      role: '选修·生成方向',
      desc: 'VAE、GAN、扩散模型：从噪声到图像。',
      plan: [
        '自编码器与 VAE 的重参数化',
        'GAN 的对抗训练与不稳定问题',
        '扩散模型的前向加噪与反向去噪',
        '条件生成与 ControlNet'
      ],
      hold: '训练与采样都需要 GPU 算力，浏览器内不可行；没有可运行的实践任务就不符合「每个任务真跑真验收」的约定。'
    }
  }
};