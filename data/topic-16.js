// data/topic-16.js —— 专题 16：可复现项目、环境与版本管理
// 对应 meta 中 'deliverable'
// 阶段 4 项目交付（所有路线最终必修）。
// 5 个主要知识点 + 3 个交付任务。
// 一切能力最终收敛成一句话：「别人在干净环境里，按你的 README 能从零跑通并复现核心结果。」
// 全部用 Python 标准库（os / textwrap / json），runtime:'local'（因为要检查本机目录、写出交付物，运行后把终端输出粘贴回来验收）。
window.CONTENT = window.CONTENT || {};

window.CONTENT['deliverable'] = {
  id: 'deliverable',
  title: '可复现项目、环境与版本管理',
  subtitle: '把「你会做」升级为「别人也能做」：目录规范、依赖清单、README、从干净环境复现。',

  why: '前面的专题练的是「分析对、模型准」，但到交付时，如果你把成果打包给同事或老师，对方第一反应是「我怎么跑起来？」。如果它依赖你机器上某个特定路径、某几个没写明版本的库、或者压根没有使用说明，那它在你手里能跑、到别人手里就是一堆跑不起来的脚本——价值和可信度都归零。可复现不是加分项，是交付的前提：目录结构、依赖清单、README、seed、日志，这些决定别人能否从零复现你的核心结论。这一章把「可交付性」练成硬约束，它是整条课程的收尾能力（也是阶段 4 项目交付的考核点）。',
  role: '位于阶段 4 项目交付，是整个课程路线的最后一个必修专题。承接对应方向分支（数据分析 / ML / DL·CV）的成果，把它们串成「可复现、可运行、可检查」的最终项目。为后续 optional 的部署专题做铺垫（部署是「可复现」的延伸）。',
  prereq: '完成了至少一条方向路线的项目成果（数据分析项目、ML 模型、或 CV 模型之一），会基础 Python，会基本 Git。',
  outcome: '给你一份你的项目成果：1) 你能把它整理成规范目录（src/ data/ outputs/ tests/ + requirements.txt + .gitignore）；2) 能写明环境与依赖，并解释「固定 seed 能保证什么、不能保证什么」；3) 能写出让别人从干净环境一键运行并复现核心结果 的 README；4) 能诊断并修复「依赖缺失 / 路径硬编码 / 环境差异」导致跑不起来的问题。',

  knowledge: [
    {
      id: 'k01',
      title: '项目目录结构与启动入口：别人从哪开始看',
      concept: '一个可复现项目第一件事是「入口清晰」。目录按职责分（src 源码、data 数据、outputs 产物、tests 测试），并让 README 明确「第一步运行哪个文件、输入是什么、输出到哪」。',
      explain: '别人拿到你的项目，第一眼是目录结构。乱成一锅粥的根目录 = 别人不知道从哪下手。一个惯例清晰的布局大概长这样：`src/` 放代码（函数、模块），`data/raw` 与 `data/cleaned` 放数据（分层保存，见数据质量专题），`outputs/` 放图表和报告，`tests/` 放测试。启动入口要明确：要么一个 `run.py` 被 README 点名，要么 README 写清「先跑 src/main.py」。原则是**一个陌生人不需要看你的全部代码，只在 README 指引下就知道第一步做什么、怎么启动、结果去哪**。目录是给别人看的，别只顾自己顺手。',
      scenario: '你交付了一个房租价格分析。README 第一句写：「安装依赖后，运行 `python src/main.py` 读取 data/raw/house.csv，输出图与报告到 outputs/」。对方照着做，5 分钟内看到结果——这就是可入口的交付。',
      code: `# 用 os.makedirs 把规范目录造出来（src/data/outputs/tests）
import os
for d in ["src", "data/raw", "data/cleaned", "outputs/figures", "tests"]:
    os.makedirs(d, exist_ok=True)
print("项目目录: src / data / outputs / tests 已就绪")`,
      codeWalk: [
        '把职责不同的内容分进各自目录',
        '数据的 raw/cleaned 分层复用前面专题的约定',
        'outputs 放图表与报告',
        '这样就有一个陌生人能一眼看懂的结构'
      ],
      pitfalls: [
        '所有脚本堆根目录：没有入口，不知道先跑哪个',
        'outputs、data、src 混在一起：产物和代码不分，跑完一遍分不清哪是哪',
        '入口不写进 README：结构再规范，没说明还是找不到北'
      ],
      confusions: [
        '目录约定 vs 规范框架：这些是社区通用约定（src/package 布局），不是强制标准，但遵循它能降低别人的理解成本。'
      ],
      checklist: [
        '能搭出 src/data/outputs/tests 的规范目录',
        '能说清项目的启动入口是哪个文件',
        'README 明确告知输入与输出位置'
      ],
      quiz: [
        {
          q: '一个可复现项目最先要让人看明白的是？',
          options: ['用了哪个库版本', '入口在哪、怎么启动、结果到哪', '注释多不多', '名字好不好听'],
          answer: 1,
          explain: '入口 + 启动方式 + 输入输出最能让陌生人不看全部代码就开始复现。'
        }
      ]
    },

    {
      id: 'k02',
      title: '虚拟环境与依赖清单：requirements.txt',
      concept: 'Python 项目要用虚拟环境隔离依赖（venv），并把依赖列表写进 requirements.txt（库名 + 版本）。依赖可复现 = 版本可复现。',
      explain: '同一个代码，不同库版本可能跑出不同结果。要让别人复现，就要「锁定」你用的依赖。做法是：用虚拟环境（venv / conda）把项目依赖和系统隔离开，然后在环境里跑 `pip freeze > requirements.txt` 得到当前所有包及版本，或手写一份只含直接依赖的清单。别人拿到项目后：`python -m venv .venv` 建环境、`pip install -r requirements.txt` 装依赖，就能得到和你接近的环境。注意：requirements 里版本要写 `numpy==1.26.0` 这种精确版，而不是 `numpy`（不锁版本最易翻车）。如果你用 pandas/numpy/scikit-learn，这些必须在清单里。',
      scenario: '你的项目用了 pandas 2.1。同学机器上装的是 pandas 1.5，结果 `merge` 某个行为不一致，图对不上。如果你 requirements 里写 `pandas==2.1.0`，他 `pip install -r` 就装同一版，问题消失。',
      code: `# 依赖清单要求：库名 + 精确版本（==）
REQ = [
    "numpy==1.26.4",
    "pandas==2.2.2",
    "scikit-learn==1.4.2",
]
print("requirements.txt 建议写法（库名==精确版本）：")
print("\\n".join(REQ))`,
      codeWalk: [
        '每个依赖写 库名==版本 精确保版',
        '不确定版本就查一下再锁，宁缺勿滥',
        '可复现的关键是「版本锁定」'
      ],
      pitfalls: [
        'requirements 里只写库名不写版本：下次装到不同版本就翻车',
        '把系统里上百个无关包全 freeze 进去：接手的人装得痛苦',
        '不用 venv：污染全局环境，两个项目依赖打架'
      ],
      confusions: [
        'requirements.txt vs 完整 freeze：前者手写直接依赖（更清爽、可读）；freeze 输出全部安装包。交付常用前者，排查用后者。'
      ],
      checklist: [
        '能建 venv 并把直接依赖写成 requirements.txt 且带精确版本',
        '知道要求别人先 pip install -r requirements.txt',
        '不会把无关/多余包写进清单'
      ],
      quiz: [
        {
          q: 'requirements.txt 里最稳妥的依赖写法是？',
          options: ['numpy（只写名字）', 'numpy==1.26.4（名字+精确版本）', 'numpy>=1', 'latest'],
          answer: 1,
          explain: '精确版本锁定（==）才能保证别人装到的和你一致，>= 或裸名可能装到不同版本。'
        }
      ]
    },

    {
      id: 'k03',
      title: '配置与代码分离、.gitignore 与不应提交的文件',
      concept: '把「会变的配置」和「不变的代码」分开；用 .gitignore 挡掉不想/不该提交的文件（虚拟环境、数据、密钥、产物）。',
      explain: '好的项目里有两个无形约定：**配置与代码分离**——比如数据库地址、API key、路径等会随环境变的配置，放到配置文件或环境变量，而不是硬编码在代码里，这样换环境不用改代码。**.gitignore**——用版本管理时，你不该把 .venv/、data/raw 大数据、outputs 产物、以及密钥提交进 Git。`.gitignore` 的作用是「忽略未跟踪文件」，写清楚哪些目录/文件不提交。注意：它不会把已经提交进历史的文件清出来（那只 `git rm --cached`）。敏感信息（.env、密钥）尤其要挡住，一旦提交进历史很难彻底清除。',
      scenario: '你的脚本里写死了 `path = "C:/Users/me/Downloads/data.csv"`。同事换机器就跑不了。改成从配置文件或环境/命令行参数读路径，README 说明怎么传，就换环境不用改代码。同时 data/ 和大文件加了 .gitignore，不把几 GB 数据塞进仓库。',
      code: `# .gitignore 典型内容（示意）
GITIGNORE = """# 虚拟环境
.venv/
__pycache__/
# 数据与密钥
data/raw/
*.csv
.env
# 产物
outputs/
"""
print(".gitignore 应包含：.venv/、__pycache__/、data/、*.csv、.env、outputs/")`,
      codeWalk: [
        '虚拟环境 .venv/ 与缓存 __pycache__/ 绝不提交',
        '大体积数据 data/ 与 *.csv 挡掉',
        '密钥 .env 必须挡',
        '产物 outputs/ 可选是否提交（通常不提交）'
      ],
      pitfalls: [
        '把 .venv/ 提交进 Git：几百 MB 且人人不同，纯灾难',
        '把 .env 密钥提交：一旦进历史很难彻底清干净',
        '把本机绝对路径硬编码进代码：换环境就废',
        '以为 .gitignore 能把已提交的历史清出来：它只挡未跟踪的'
      ],
      confusions: [
        '.gitignore 挡「@未跟踪」文件：已经 git add/commit 的文件不会被它自动移除；要移除得用 git rm --cached，且历史仍要单独清理。'
      ],
      checklist: [
        '能把配置与代码分离，不在脚本里硬编码路径/密钥',
        '能写 .gitignore 挡掉数据、密钥、虚拟环境',
        '知道 .gitignore 只挡未跟踪文件，已提交的要用 git rm --cached'
      ],
      quiz: [
        {
          q: '把数据库连接串硬编码在代码里，问题主要是？',
          options: ['不能运行', '换环境要改代码，且可能泄露敏感信息', '代码太长', '没影响'],
          answer: 1,
          explain: '配置写死导致换环境即失效，且密钥/敏感信息直接暴露，应放配置/环境变量并挡进 .gitignore。'
        },
        {
          q: '.gitignore 的作用是？',
          options: ['删除已提交的文件', '忽略尚未跟踪的文件，使其不被 git add/commit', '自动备份', '加密数据'],
          answer: 1,
          explain: '.gitignore 挡住未跟踪文件；已提交的需要 git rm --cached 逐出。'
        }
      ]
    },

    {
      id: 'k04',
      title: 'README：从干净环境复现的操作说明',
      concept: 'README 是一份让别人「照做就能跑」的真实文档：环境怎么建、依赖怎么装、怎么运行、输入输出是什么、怎么复现核心结论。不是功能罗列，而是可执行步骤。',
      explain: 'README 是交付的门面，也是可复现的关键。一个好的 README 按「一个陌生人在一台干净机器上」视角写：**环境**：Python 版本、用什么建 venv；**安装**：`pip install -r requirements.txt`；**运行**：执行哪条命令、需要什么输入（数据放哪）；**输出**：结果写到哪、是什么；**复现**：核心结论怎么被验证（固定 seed 怎么用、预期得到什么）。不止写「我有这些功能」，而是写「你照着这 5 步，就能看到结果」。一个测试 README 是否合格的笨办法是：把它丢给一个没碰过你项目的人，看能不能只靠它把项目跑通。',
      scenario: 'README 里写「1) `python -m venv .venv`；2) `.venv\\Scripts\\activate`（Win，mac/linux 用 source）；3) `pip install -r requirements.txt`；4) 把输入 CSV 放 data/raw/；5) `python src/main.py`；6) 结果在 outputs/」。别人照抄就能复现——这就是可交付的 README。',
      code: `# README 的最小骨架（结构示意）
README = """# 项目名
## 环境
- Python 3.11
## 安装
pip install -r requirements.txt
## 运行
python src/main.py --input data/raw/house.csv
## 输出
outputs/report.md, outputs/figures/
## 复现
固定 seed，可复现核心指标（见 docs）
"""
print("README 需含：环境 / 安装 / 运行 / 输出 / 复现 五段")`,
      codeWalk: [
        '第一段说清环境和依赖怎么装',
        '运行段给出可直接执行的命令',
        '输出段说明结果位置与形态',
        '复现段说明 seed 与核心结论怎么验证'
      ],
      pitfalls: [
        'README 只写「功能feature」不写「怎么跑」',
        '命令和实际不符（写 main.py 实际没有）：最伤可信度',
        '不说明输入数据放哪：别人第一步就卡住',
        '认为 README 是给「自己」看的：它是给陌生环境里的人看的'
      ],
      confusions: [
        'README vs 项目文档：README 是「上手就跑」的快速入口，是最重要的一份；更深入的设计/决策可另写 docs。交付至少要有 README。'
      ],
      checklist: [
        '能写覆盖 环境/安装/运行/输出/复现 的 README',
        'README 里每条命令都真实可用',
        '能指出输入数据应放在哪',
      ],
      quiz: [
        {
          q: '判断 README 是否合格最直接的测试是？',
          options: ['看它多长', '让一个没接触过项目的人只靠它跑通并复现', '看有没有截图', '看字体'],
          answer: 1,
          explain: 'README 的价值在于「陌生人照着就能跑通复现」，这是最直接的检验标准。'
        }
      ]
    },

    {
      id: 'k05',
      title: '固定随机种子：能保证什么、不能保证什么',
      concept: '`seed`（随机种子）能让进行一次实验时结果可重复，但**不能保证跨版本 / 平台 / CPU / GPU 逐位一致**。它保证「同一环境内可复现」，不保证「所有环境完全一致」。',
      explain: '机器学习/采样代码里常 `random.seed(42)` 或 `torch.manual_seed(42)`，目的是让结果「可控可复现」：同一份代码、同一环境、同一个 seed，跑出来的划分/初值/随机结果一致，这样你做实验 A/B 对比时，只有你想变的变量在变。但很多人把 seed 理解过头了——PyTorch 官方文档明确说：**设置随机 seed 并不能保证不同版本、不同平台、CPU 与 GPU 得到完全一致的结果**（cuDNN / OpenBLAS 的非确定性无法消除）。所以：seed 保证「同环境内部可复现」，你在交付里应**记录环境**（版本信息）+ 说明「固定 seed 提高复现可能、但不承诺逐位一致」。可复现的重点是「核心结论稳定」，不是「逐字节相同」。',
      scenario: '你的模型在 GPU 上训练，验证集准确率 88.2%。同事在 CPU 上跑同样代码，得到 88.1%——结论一致但数字略不同。这是正常的：seed 锁住了随机初值与划分，但浮点运算在 CPU/GPU 上的实现有微小差异。README 里应说明「本报告中指标在同一环境 + seed 下可复现；跨平台可能有少量波动」。',
      code: `import random
random.seed(42)
print("固定 seed(42) 的两组随机数一致:", [random.random() for _ in range(3)] == [random.random() for _ in range(3)])
# 注意：这只是「同一进程内先跑一遍再跑一遍」
random.seed(42)
a = [random.random() for _ in range(3)]
random.seed(42)
b = [random.random() for _ in range(3)]
print("两次 seed 后序列一致:", a == b)`,
      codeWalk: [
        '在同一进程内先 seed 再运行，两次结果一致',
        'seed 保证「可重复采样」，提高复现性',
        '但不能承诺跨版本/平台/CPU-GPU 逐位一致',
        '交付时记录环境并说明波动边界'
      ],
      pitfalls: [
        '以为 seed 能跨版本/跨设备逐位一致：官方明确无法保证',
        '只在训练脚本里 seed 了 numpy/torch 却漏了 Python 内置 random：混用多个随机源要分别 seed',
        '报告里把「seed 可复现」写成「绝对必然一样」：过度承诺',
        '重跑前没重新 seed：不同实验起点不同，没法公平对比'
      ],
      confusions: [
        '可复现（reproducibility） vs 确定一致（determinism）：可复现指「同一环境 + seed 核心结果一致」；逐位确定一致是更强且更难保证的目标，交付通常要求前者即可。'
      ],
      checklist: [
        '能在训练/采样前固定 seed，使关键随机过程可重现',
        '能说出 seed 保证「同环境可复现」而非「跨平台逐位一致」',
        '交付时记录环境版本，说明结果波动边界'
      ],
      quiz: [
        {
          q: '固定 random.seed(42) 的作用是？',
          options: ['保证所有环境结果逐位一致', '让同一环境内随机过程可重现、优化实验对比', '消除所有不确定性', '提升模型精度'],
          answer: 1,
          explain: 'seed 让同一环境内随机划分/初值可控可复现，便于公平对比实验；但不承诺跨版本/平台逐位一致。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '把零散脚本整理成规范项目目录',
      level: 1,
      background: '你之前埋下了一堆散在根目录的脚本（data_clean.py、model.py、plot.py，外加几个 CSV 和几张图）。现在要把它整理成别人能看懂、能跑的项目结构，并在根目录生成 dependencies 清单。',
      goal: '建出 src/data/outputs/tests 规范目录，并输出一份依赖清单到终端。',
      knowledge: ['k01', 'k02'],

      requirements: [
        '用 os.makedirs 创建 src / data / outputs/figures / tests 目录',
        '定义 REQ 列表，写三个直接依赖：numpy、pandas、scikit-learn，均用 == 精确版本',
        '按行打印 REQ，形成依赖清单',
        '最后打印我要先跑 cli 的项目入口建议（src main）'
      ],
      input: `# 你的散乱脚本：data_clean.py, model.py, plot.py 都躺在根目录`,
      expected: `numpy==1.26.4
pandas==2.2.2
scikit-learn==1.4.2
入口: python src/main.py`,
      accept: {
        stdout: `python src/main.py`,
        mustCode: ['os.makedirs', '==', 'REQ'],
        forbidCode: [],
        minLines: 10,
        failTips: {
          mustCode: '核心是「规范目录 + 依赖清单」：os.makedirs 建目录，REQ 列表用 == 精确版本，最后给出入口命令。',
          stdout: '依赖用 库名==版本 三行，最后一行给出建议的启动入口 python src/main.py。'
        }
      },

      hints: [
        '目录：src、data/raw、data/cleaned、outputs/figures、tests。',
        'REQ 里三个依赖都要带 == 版本号。',
        '入口在输出里写 python src/main.py 即可（不要求真的创建该文件）。'
      ],
      solution: `import os
for d in ["src", "data/raw", "data/cleaned", "outputs/figures", "tests"]:
    os.makedirs(d, exist_ok=True)
REQ = ["numpy==1.26.4", "pandas==2.2.2", "scikit-learn==1.4.2"]
for r in REQ:
    print(r)
print("入口: python src/main.py")`
    },

    {
      id: 't02',
      title: '诊断并修复「在别人机器跑不起来」的项目',
      level: 2,
      background: "同事把项目发你运行，报错：`ModuleNotFoundError: No module named 'pandas'` 且脚本里有硬编码你机器的路径 `C:/Users/me/data.xlsx`。你要诊断「依赖缺失」与「路径硬编码」两类问题，并给出修复方案输出到终端。",
      goal: '识别项目跑不起来的根因（依赖缺 + 硬编码路径），并输出修复后的安装命令与应改写的路径写法。',
      knowledge: ['k02', 'k03'],

      requirements: [
        '定义要求列表 REQ（含 pandas 的精确版本）',
        '输出「依赖缺失」的诊断结论，并给安装命令 pip install -r requirements.txt',
        '识别硬编码路径问题，给出正确写法（用相对路径或 os.path.join）',
        '在输出中明确每一处修复的理由'
      ],
      input: `# run.py 里：import pandas  …  df = pd.read_excel("C:/Users/me/data.xlsx")`,
      expected: `问题1: 依赖缺失 pandas
修复: pip install -r requirements.txt
问题2: 硬编码绝对路径
修复: 改用相对路径或 os.path.join("data","file.xlsx")`,
      accept: {
        stdout: `改用相对路径或 os.path.join`,
        mustCode: ['requirements.txt', 'os.path.join'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '要体现「依赖清单 + 相对路径」两类修复：写 pip install -r requirements.txt 对应依赖缺失；写 os.path.join("data",...) 对应硬编码路径。',
          stdout: '两类根因都要点到——缺依赖（用 requirements 修）和绝对路径硬编码（用相对路径/os.path.join 修）。'
        }
      },

      hints: [
        '问题一：ModuleNotFoundError 说明缺依赖，需要 requirements.txt。',
        '问题二：read_excel 里写死了 C:/Users/me/…，应改成 data 下相对文件。',
        '输出时把两类问题和各自修复分开列。'
      ],
      solution: `print("问题1: 依赖缺失 pandas")
print("修复: pip install -r requirements.txt")
print("问题2: 硬编码绝对路径")
print("修复: 改用相对路径或 os.path.join(\"data\",\"file.xlsx\")")`
    },

    {
      id: 't03',
      title: '最终可复现交付：README + 目录 + 依赖 + seed',
      level: 3,
      background: '这是整条课程的收尾题。把你的项目整理成一份可复现交付物：建好目录、写出依赖清单、给出 README 骨架、说明固定 seed 的边界。验收标准是「干净环境按说明能运行并复现核心结果」。',
      goal: '输出一份完整交付物：规范目录 + requirements 清单 + README 五段骨架 + seed 边界说明。',
      knowledge: ['k01', 'k02', 'k03', 'k04', 'k05'],

      requirements: [
        '用 os.makedirs 建 src / data/raw / data/cleaned / outputs / tests 目录',
        '定义并打印 REQ（含 numpy、pandas，至少两项，带 == 版本）',
        '输出 README 五段骨架：环境 / 安装 / 运行 / 输出 / 复现',
        '针对「固定 seed」输出一句边界说明：保证同环境可复现，不承诺跨平台逐位一致',
        '输出 .gitignore 建议（至少 .venv/ 与 data/）'
      ],
      input: `# 你的最终项目成果（已完成的任一方向项目）`,
      expected: `安装: pip install -r requirements.txt
复现: 同一环境 + seed 可复现核心结果; 跨平台可能有少量波动
.gitignore: .venv/, data/, outputs/`,
      accept: {
        stdout: `跨平台可能有少量波动`,
        mustCode: ['requirements.txt', '.gitignore', 'seed'],
        forbidCode: [],
        minLines: 14,
        failTips: {
          mustCode: '收尾题要点到交付物三件套：requirements（依赖）、.gitignore（不该提交的）、seed 边界（README 的复现段）。',
          stdout: 'seed 边界是本题灵魂：要写明「同环境+seed 可复现、跨平台/版本不能保证逐位一致」。'
        }
      },

      hints: [
        '先建目录，再打印依赖清单。',
        'README 骨架用五段字符串，打印出来。',
        '.gitignore 至少要列出 .venv/ 和 data/。',
        'seed 边界那句一定要有「同环境可复现，跨平台有波动」。'
      ],
      solution: `import os
for d in ["src", "data/raw", "data/cleaned", "outputs", "tests"]:
    os.makedirs(d, exist_ok=True)
REQ = ["numpy==1.26.4", "pandas==2.2.2"]
print("依赖清单:")
for r in REQ: print(r)
print("安装: pip install -r requirements.txt")
print("运行: python src/main.py --input data/raw/xxx.csv")
print("输出: outputs/report.md, outputs/figures/")
print("复现: 同一环境 + seed 可复现核心结果; 跨平台可能有少量波动")
print(".gitignore: .venv/, data/, outputs/")`
    }
  ]
};