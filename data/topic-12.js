// data/topic-12.js —— 专题 12：调试、测试与代码质量
// 对应 meta 中 'debug-test'
// 8 个知识点 + 6 个实践任务；内容真实可跑，纯 Python，不依赖第三方库。
// 本专题是「把代码为什么错、怎么防改坏」做成独立学习目标：读报错、最小复现、断言、
// 单元测试、边界情况、职责拆分、异常与日志、静态质量检查。
window.CONTENT = window.CONTENT || {};

window.CONTENT['debug-test'] = {
  id: 'debug-test',
  title: '调试、测试与代码质量',
  subtitle: '不是「让代码输出对的」，而是「怎么发现代码错在哪、怎么防止把它改坏」。',

  why: '前面每个专题都要求你「写出对的代码」，但没人教你怎么把一段报错、或一段看似对实则错（边界没处理）的代码修好。真实项目里 80% 的时间不是写新代码，而是在「这个 TypeError 到底哪来的」「改了这里会不会把别处弄坏」。不会调试，你会在环境、数据、形状、类型、逻辑这几层之间来回猜；不会测试，你每次改动都像在赌。这一章把这两件事练成硬技能，后面所有项目都靠它兜底。',
  role: '位于共同基础层（阶段 1），承接 Python 核心，是所有方向的必修为。它教你「先定位再动手」「用边界用例逼出隐藏 bug」的通用方法——这些方法在 NumPy/pandas/SQL/ML/PyTorch 里全都适用。',
  prereq: '会写基础 Python（函数、列表、字典、异常处理），能读懂 SyntaxError / TypeError 这类报错。不需要第三方库。',
  outcome: '给你一段带报错或带隐藏边界 bug 的代码，你能：1) 从报错信息判断错在哪一层；2) 用最小复现缩小问题范围；3) 用 assert 和边界用例把问题钉死并修掉；4) 把长脚本拆成可测的小函数；5) 决定什么时候该提示用户、什么时候该让程序停下来。',

  knowledge: [
    {
      id: 'k01',
      title: '读错误信息：报错会告诉你哪行、哪种、哪一层',
      concept: 'Python 的异常由「异常类型 + 错误描述 + 调用栈（Traceback）」三部分组成；读顺序是「从下往上」找真正出错的那行，再按类型判断是在数据、类型、索引、命名还是文件层。',
      explain: '报错就像侦探留下的线索：Traceback 最下面一行才是「案发现场」，往上都是「来这里的路上」。新手最容易犯的错是从第一行开始读，结果被一堆调用栈吓住。真正的技巧是：1) 先看最后一行 —— 是什么异常（TypeError? ValueError?）；2) 看它标红的那行代码 —— 具体是哪一句触发；3) 回读报错描述里的「为什么」。判断层级有几条口诀：`NameError`＝名字没定义（拼写或作用域），`TypeError`＝类型不对（比如对整数取下标），`ValueError`＝值不对但类型对（int("abc")），`IndexError`＝下标越界，`SyntaxError`＝代码写错了根本没跑起来，`FileNotFoundError`＝文件或路径不存在。定位到层级，你就知道该去查哪里了。',
      scenario: '你运行脚本，最后一行是 `ValueError: invalid literal for int() with base 10: "abc"`。这不是类型错误，是「想转数字但给的是非数字字符串」——说明数据自带脏值，你该去查那一列为什么混进了 "abc"，而不是去改 int()。',
      code: `def parse(line):
    name, raw = line.split(",")
    return name, int(raw)
try:
    print(parse("小红,88"))
    print(parse("小刚,abc"))
except ValueError as e:
    print("数据层错误:", e)`,
      codeWalk: [
        '第 1 行：定义解析函数，把一行按逗号拆成姓名和分数',
        '第 2 行：split(",") 拆出两段',
        '第 3 行：int(raw) 把数字字符串转 int——这正是可能抛异常的地方',
        '第 5 行：第一次调用，输入正常',
        '第 6 行：第二次调用给的是 "abc"，int() 必然失败',
        '第 7 行：捕获 ValueError，说明问题在「数据值」这一层，而不是代码写错',
        '第 8 行：把真实原因打印出来，方便判断该跳过还是该报错'
      ],
      pitfalls: [
        '从 Traceback 第一行开始读：调用栈是「到这里的路径」，真正出错的是最下面的那一行。从下往上读。',
        '用裸 except: 把异常吞掉：这样报错不出现在你面前，改成「连报错都看不到」，更难查。至少用 except ValueError as e 并打印原因。',
        '把语法错误当逻辑错误查：SyntaxError 说明代码根本没进入运行阶段，先检查缩进、括号、冒号，别在变量上折腾。'
      ],
      confusions: [
        'TypeError 与 ValueError：TypeError＝操作的类型不对（如整数 + 字符串、对 int 取下标）；ValueError＝类型对但值不合法（如 int("abc")）。底层错误先想哪个，能大大缩短排查。',
        'IndexError 与 KeyError：IndexError 是对序列（列表/元组/字符串）用了越界下标；KeyError 是对字典用了不存在的键。看容器类型就能区分。'
      ],
      checklist: [
        '能说出任何一个报错的「异常类型 + 触发行 + 属于哪一层」。',
        '能根据 NameError / TypeError / ValueError / IndexError / SyntaxError / FileNotFoundError 判断该去哪查。',
        '能写出带具体异常类型和 as e 的捕获，而不是裸 except。'
      ],
      quiz: [
        {
          q: '运行 `print(1 + "a")` 会得到哪种异常？',
          options: ['ValueError', 'TypeError', 'SyntaxError', 'NameError'],
          answer: 1,
          explain: '把 int(1) 和 str("a") 相加，是「操作的类型不对」，属于 TypeError。'
        },
        {
          q: '读 Traceback 时，最重要的一行是？',
          options: ['第一行', '标红的那几行 + 最后一行', '中间的所有行', '最上面一行'],
          answer: 1,
          explain: '最后一行是异常类型与描述的汇总，标红的那几行才是真实触发点——这两处决定你查哪里。'
        }
      ]
    },

    {
      id: 'k02',
      title: '调试最小化：先缩小范围，再动手改',
      concept: '拿到 bug 不要整段重看，而是：1) 确认输入是什么；2) 用 print/暂时改代码确认中间变量、形状、类型；3) 把问题缩到最小复现（最简单能触发同样错误的代码）。',
      explain: '调试的本质是「二分缩小范围」，不是「通读重写」。想象一条流水线：数据 → 清洗 → 计算 → 输出，输出错了，你并不知道错在哪一段。正确做法是在每段的交接处打一个 checkpoint（print 出当前变量的值、长度、类型、shape），跑一次，看哪个 check point 开始对不上——错误就在它和上一个之间。再进一步：把能触发错误的那几行抽出来，做成一个不依赖其它数据的最小复现脚本。最小复现的价值在于：它把「环绕的噪音」全去掉，只剩触发 bug 的最小条件，你盯着它改，几乎立刻能定位。',
      scenario: '一个 200 行的清洗脚本输出全是 0。你不会从头读到尾，而是打印 `len(data)`、`data[:3]`、`data.dtype`（或类型），突然发现 `data[:3]` 是字符串数字清单，忘了转 float——多半就是这里。再把两行抽出来复制进新文件，确认「字符串没转数字」是根因。',
      code: `rows = ["10", 20, "30"]
try:
    total = 0
    for r in rows:
        total += r          # 这里有坑：字符串没法加进位
except TypeError as e:
    print("在累加处断点:", r, type(r), "->", e)`,
      codeWalk: [
        '第 1 行：一列数据里混着字符串和数字——这是真实数据常见的情况',
        '第 2 行：外层 try 只包住可能出错的累加段',
        '第 3 行：把调试位置放在「最可疑的那一步」而不是整个脚本开头',
        '第 4 行：执行到这里，r 是字符串 "30"（第三次），加不进 total',
        '第 5 行：捕获并把「到底是哪个值、什么类型」打出来',
        '第 6 行：输出 r 的类型，立刻确认问题在「类型」，下一步决定是 float() 还是把它丢弃'
      ],
      pitfalls: [
        '一次改很多处再跑：改了好几行，报错还在，你分不清是哪处改错了。一次只改一个变量/一处，跑一次验证一次。',
        '不打 checkpoint 直接猜：与其盯着屏幕猜，不如打印中间值——print 一行代码，信息量大过半小时的看。',
        '把整个脚本塞进 try:：范围太大，不知道到底哪句出错。只把「可能失败的一小段」放进 try。'
      ],
      confusions: [
        '断点调试（Debugger）vs print 调试：断点适合调到哪停住逐行看变量，print 适合快速确认一两处值。本专题用 print 即可完成，理解「在哪打印」比工具更重要。'
      ],
      checklist: [
        '遇到 bug 能先确认输入、再在可疑段打 checkpoint，而不是通读重写。',
        '能把出错的几行抽成最小复现。',
        '能做到一次只改一处、改完就验证。'
      ],
      quiz: [
        {
          q: '一段 200 行的脚本输出全错，第一步应该？',
          options: ['重写整个脚本', '在每个处理段的交接处打印中间变量确认', '直接改最后输出的那行', '换一种算法'],
          answer: 1,
          explain: '二分缩小范围：在段与段之间打 checkpoint，看哪一段开始对不上，错误就定位在这段。'
        },
        {
          q: '最小复现（minimal reproduction）指的是？',
          options: ['把错误代码写成最简形式反复运行直到错误消失', '抽出让错误发生的最小代码片段', '删除所有注释让程序最短', '换台机器复现'],
          answer: 1,
          explain: '最小复现 = 去掉环绕噪音，只留「能触发同样错误」的最小条件，便于盯住根因。'
        }
      ]
    },

    {
      id: 'k03',
      title: '断言与验证：让程序自己检查「假设」',
      concept: 'assert 在条件为 False 时抛 AssertionError；它用来验证函数的「前设」（输入该满足什么）和「后设」（输出该满足什么），比如范围、非空、shape、类型，把「数据不合适」提前挡在源头。',
      explain: '你写函数时心里总有几个假设：「分数应该在 0-100」「入参不会是空列表」「结果应该是正数」。但你不说，函数就默默接受任何一个违背假设的输入，产生一个奇怪的结果，几小时后的你真不知道是数据还是逻辑错了。assert 就是把这些假设写进代码、让程序在你面前炸，而不是在未来某一天悄悄给错。规则很简单：`assert 条件, "出错时想看到的提示"`。注意 assert 适合「开发阶段验证前设」，因为它在 python -O 下会被优化掉——所以对外不可控输入（用户给的数据）不要依赖 assert，那要用显式的 if + raise ValueError 来处理。一句话：assert 挡逻辑层的错，if/raise 挡数据层的错。这两者的区别本身就是工程素养。',
      scenario: '你写了一个归一化函数 normalize(score, lo, hi)。按你的假设，lo <= hi，而且 score 在 [lo, hi] 内。如果调用方传了 lo > hi 或 score 越界，你不加 assert 就返回一个无意义的结果。加一行 `assert lo <= hi` 和 `assert lo <= score <= hi`，错误立刻在源头出现，而不是变成一张全错的图。',
      code: `def normalize(score, lo, hi):
    assert lo <= hi, "lo 必须 <= hi"
    assert lo <= score <= hi, f"score {score} 越界"
    return (score - lo) / (hi - lo)
print(normalize(60, 0, 100))
for x in [0, 50, 100]:
    pct = normalize(x, 0, 100)
    assert 0 <= pct <= 1, "归一化结果应在 0..1"
print("全部断言通过")`,
      codeWalk: [
        '第 1 行：定义归一化函数',
        '第 2 行：校验前置假设 lo <= hi —— 违反则立刻报错',
        '第 3 行：校验 score 在区间内 —— 输入越界直接炸，而不是算出一个错值',
        '第 4 行：核心公式',
        '第 7 行：对多组合法输入逐一套用',
        '第 8 行：每个结果再用断言验证「后设」是否满足',
        '第 9 行：全过才打印，否则中途就 AssertionError'
      ],
      pitfalls: [
        '把 assert 当运行时防线：python -O 会去掉 assert，所以对外部输入（真实用户的脏数据）要用显式 if + raise，而不是 assert。',
        'assert 条件带副作用（如 assert f()）：测试可能被优化掉，连带 f() 也没执行。',
        '断言失败提示写得含糊：assert type(score) == float, "类型"：提示看不出期望什么，应写清楚「score 应为 float，拿到的是 " + str(type(score))」。'
      ],
      confusions: [
        'assert 与 raise：assert 是开发期验证假设、可被 -O 移除；raise（配 if）是运行期处理不可控外部输入、永远生效。数据清洗用 raise，函数内部不变量用 assert。'
      ],
      checklist: [
        '能在函数开头用 assert 校验「输入假设」，在函数末尾或调用处校验「输出假设」。',
        '能给断言写清楚的错误提示。',
        '能判断什么时候用 assert、什么时候用 if + raise。'
      ],
      quiz: [
        {
          q: 'assert 主要适合用来？',
          options: ['挡所有实时用户输入', '在开发期验证函数前后设（且允许被 -O 去掉）', '替代所有异常处理', '提高程序运行速度'],
          answer: 1,
          explain: 'assert 是开发期的不变量检查，python -O 下会被移除，所以外部脏数据要用 if + raise 处理。'
        },
        {
          q: 'assert 0 <= x <= 1 在 x=1.5 时会？',
          options: ['返回 False', '抛 AssertionError', '返回 True', '静默通过'],
          answer: 1,
          explain: '1.5 不满足 x<=1，断言为 False，抛出 AssertionError。'
        }
      ]
    },

    {
      id: 'k04',
      title: '单元测试：不只测「正常情况」',
      concept: '单元测试是「对一小段纯逻辑的输入输出验证」；好的测试同时覆盖正常路径和边界（空输入、单元素、两端值）、异常路径（不该让它过的它别过）。目标不是达到覆盖率数字，而是「你敢改代码、不会悄悄改坏」。',
      explain: '单元测试就像给函数上保险：每个测试证明「给定某个输入，应该得到某输出」。它真正的价值不是当下——而是你不小心改坏某个函数时，回归测试立刻告诉你哪里裂了。但新手最容易只测「正常情况」：给一个正常的表、给一个正常的分数、验证正确输出。这叫 happy path，几乎测不出 bug。真正值钱的是边界（empty 列表、一个元素、最大值）、异常（非法输入要报错而不是悄悄返回错值）。约定一个极简测试形态：写一批 (输入, 期望输出) 的用例，循环 assert，任何一条不满足就带信息地失败。这样测试本身就是「把边界想清楚」的过程。',
      scenario: '你写了个 avg(values) 返回均值。你测了 [1,2,3] = 2，通过了。但你没测空列表 []——真实数据里完全可能传空，你的 avg 会除零报错。补一个边界用例 avg([]) 触发某种明确失败，你就提前发现了这个隐患，而不是上线后在夜里崩。',
      code: `def avg(values):
    if not values:
        raise ValueError("空列表无法求均值")
    return sum(values) / len(values)

def test_avg():
    CASES = [
        ([1, 2, 3], 2.0),
        ([42], 42.0),
        ([-1, 1], 0.0),
    ]
    for v, expect in CASES:
        got = avg(v)
        assert got == expect, f"avg({v}) = {got}，期望 {expect}"
    try:
        avg([])
    except ValueError:
        pass
    else:
        raise AssertionError("空输入应抛 ValueError")
    print("avg 全部用例通过")

test_avg()`,
      codeWalk: [
        '第 1 行：被测函数 avg',
        '第 2 行：处理空输入的边界——不能被除零',
        '第 3 行：正常逻辑',
        '第 5 行：定义测试函数',
        '第 6 行：用一组 (输入, 期望) 显式列出用例',
        '第 8 行：单元素也算边界',
        '第 9 行：负数也覆盖',
        '第 10 行：循环对每个用例断言',
        '第 12-15 行：空输入必须抛 ValueError，否则测试失败',
        '第 18 行：跑一遍'
      ],
      pitfalls: [
        '只测 happy path：正常输入都过，一遇边界就崩。至少覆盖空输入、单元素、极值。',
        '浮点直接 ==：0.1+0.2 != 0.3，比较浮点结果要用 abs(a-b) < 1e-9 这类容差。',
        '把测试和业务打印混在一起：测试要能独立判定通过与否，别依赖肉眼去看一段 stdout。'
      ],
      confusions: [
        '单元测试 vs 集成测试：单元测单个函数，集成测多段拼起来是否符合预期。本专题先练单函数。'
      ],
      checklist: [
        '能给一个纯函数列出至少 3 个用例：正常 + 边界 + 异常。',
        '能给每个用例写断言和清晰的失败信息。',
        '浮点比较会用容差而不是 ==。'
      ],
      quiz: [
        {
          q: '测一个求均值函数时，下面哪种情况最该补一个用例？',
          options: ['已测 [1,2,3]', '空列表 []', '测了 [5]', '测了 [10,20]'],
          answer: 1,
          explain: '空输入是真实最容易触发且最常被忽略的边界情况，avg([]) 会导致除零或明确失败。'
        },
        {
          q: '比较两个浮点结果时，最稳妥的做法是？',
          options: ['直接 ==', '用 abs(a-b) < 1e-9 容差', '用 str(a) == str(b)', '转成 int 再比'],
          answer: 1,
          explain: '浮点有表示误差，0.1+0.2 != 0.3；应该用绝对差 < 容差来判接近。'
        }
      ]
    },

    {
      id: 'k05',
      title: '参数化测试：同一函数、一批输入',
      concept: '把测试写成「一组 (输入, 期望) 的表」，一个循环跑完全部用例，任何一条失败都会指出是哪一组；这正是参数化测试的朴素形态，覆盖空、单行、缺失值等组合。',
      explain: '你不需要给每个输入写一段独立测试代码——那样又啰嗦又容易漏。更聪明的是把用例数据化：准备一张表，每行是一个用例（名字、输入、期望输出），用一个循环统一执行、统一断言、失败时打印是哪个用例出了问题。这样加一条用例只是往表里加一行，测试数量线性增长而代码不增长。边界用例尤其值得这样批量加：空输入、单个元素、缺失字段、空字符串、重复值。跑一次，所有边界在几毫秒内全部验证过，你就能很有底气地说「这个函数对这些情况是稳的」。',
      scenario: '你写了一个 clean_name(s)（去掉首尾空格、空转 None）。为它准备参数化用例表：("", None)、(" 张三 ", "张三")、("   ", None)、("Ab  c", "Ab  c")。循环跑一遍，任何一个边界不对立刻开红。以后改 clean_name 时重跑一遍，就知道有没有改坏。',
      code: `def clean_name(s):
    s = s.strip() if isinstance(s, str) else s
    return None if not s else s

CASES = [
    ("普通", " 张三 ", "张三"),
    ("全空白", "   ", None),
    ("空串", "", None),
    ("含中空", "Ab c", "Ab c"),
]
for label, inp, expect in CASES:
    got = clean_name(inp)
    assert got == expect, f"[{label}] clean_name({inp!r}) = {got!r}，期望 {expect!r}"
print(f"{len(CASES)} 个用例全部通过")`,
      codeWalk: [
        '第 1 行：被测函数，处理字符串清洗',
        '第 2 行：先判断是不是字符串，避免对 None/数字调用 .strip()',
        '第 3 行：空结果统一映射为 None',
        '第 5 行：参数化用例表，每行 = (名字, 输入, 期望)',
        '第 7 行：覆盖「全空白」这一边界',
        '第 8 行：覆盖「空字符串」',
        '第 9 行：覆盖含内部空格的正常情况',
        '第 11 行：用一条循环驱动所有用例',
        '第 12 行：失败时打印是哪个用例、拿到什么、期望什么',
        '第 13 行：全过才到达这里'
      ],
      pitfalls: [
        '用例表没有名字/标签：失败时不知道是哪一条，排查慢。给每行起个简短标签。',
        '断言失败信息不含输入和期望：assert False 看不出什么，要打输入、实际、期望三样。',
        '漏了「输入不是字符串」的边界：真实数据里可能混着 None 或数字，直接 .strip() 会崩。'
      ],
      confusions: [
        '多组用例一把循环 vs 每个用例一段代码：前者（参数化）易维护、易扩展；后者复制粘贴容易漏改。'
      ],
      checklist: [
        '能把用例组织成 (标签, 输入, 期望) 的表，用一个循环跑完。',
        '用例至少含：空输入、单元素、缺失/异常值、正常值。',
        '断言失败信息能指出是哪个用例、输入与期望值。'
      ],
      quiz: [
        {
          q: '参数化测试最大的好处是？',
          options: ['代码行数更少', '加一个用例只用添一行数据，数据结构化、一眼能看全', '跑得更快', '不需要写断言'],
          answer: 1,
          explain: '把用例数据化成表，既清晰又易扩展；一条循环驱动全部。'
        },
        {
          q: '一个清洗函数直接对输入调用 s.strip() 前，先检查 isinstance(s, str) 是为了防？',
          options: ['SyntaxError', '输入是 None 或数字时崩溃（AttributeError/TypeError）', '编码乱码', '内存泄漏'],
          answer: 1,
          explain: 'None 没有 .strip()，数字也一样；真实数据可能混入这些，需先判类型或兜底。'
        }
      ]
    },

    {
      id: 'k06',
      title: '模块与职责拆分：一个函数只做一件事',
      concept: '可测性来自粒度：把「读输入 → 处理 → 计算 → 格式化输出」拆成独立函数，每个函数输入输出干净，才能单独测、单独复用。判断标准：一个函数能讲清「它吃进什么、吐出什么、不附带什么」。',
      explain: '200 行挤在一个 main 里的脚本，看着像完整的，其实没人能测、没人敢改——因为里面每一步都耦合在一起，动一处可能影响十处。拆分的思路是按「职责」切：读数据做一件事（返回原始结构），清洗做一件事（脏进净出），计算做一件事（纯函数，不关心数据哪来的），格式化输出做一件事（把结果拼成文本或报表）。每个小函数都能单独传一组输入、验证一组输出——这就是「可测」的含义。判断拆得对不对：看一个函数能不能一句话说清它做什么，且不偷偷干别的。如果它既读文件又算均值又打印，就该拆。',
      scenario: '你有一个脚本：读 CSV → 清除异常值 → 求各分组均值 → 打印报表。把它拆成 load_data()、clean(dirty)、group_mean(df)、print_report(stats) 四个函数。想测 clean，直接给一组故意脏的数据即可，不用造文件；想改打印格式，只动 print_report，其它不动。',
      code: `def load(lines):
    return [line.strip().split(",") for line in lines if line.strip()]

def safe_int(s):
    try:
        return int(s)
    except ValueError:
        return None

def clean(rows):
    out = []
    for row in rows:
        if len(row) == 2:
            v = safe_int(row[1])
            if v is not None:
                out.append((row[0], v))
    return out

def report(data):
    return sorted(data, key=lambda x: x[1], reverse=True)[:3]

print(report(clean(load(["张三,88", "李四,abc", "王五,92"]))))`,
      codeWalk: [
        '第 1 行：load 只负责解析文本行成二维结构——输入输出干净',
        '第 2 行：只做拆分，不转类型',
        '第 4 行：safe_int 把「可能失败的转换」封装，失败返回 None',
        '第 9 行：clean 依赖 load 的产物，负责过滤脏行',
        '第 14 行：core：算出有效记录',
        '第 17 行：report 是纯计算，返回前三',
        '第 19 行：main 只负责串起来并 print——职责单向传递，每段都能单独测'
      ],
      pitfalls: [
        '一个函数既读文件又打印：无法独立测「逻辑」，只能测「整段输出」。',
        '函数悄悄改入参：外面拿同一份数据又用又算，状态互相污染。尽量不原地改传入的结构，返回新结果。',
        '把可复用的转换（safe_int）写进某个业务流程里：改了一处，别处又要再写一遍。'
      ],
      confusions: [
        '纯函数 vs 有副作用函数：纯函数返回值只由输入决定、不读外部状态也不改外部（最好测）；读文件、打印、写库都有副作用（难测，把它放外层）。把纯计算和副作用分开，是拆分的关键。'
      ],
      checklist: [
        '能把「读→处理→计算→输出」拆成四个职责清晰的函数。',
        '每个函数能一句话说清它做什么，且不附带其它职责。',
        '知道纯函数更好测，把读打印等副作用放外层。'
      ],
      quiz: [
        {
          q: '下面哪个函数「最好测」（最接近纯函数、副作用最少）？',
          options: ['一个读文件并返回数据的函数', '一个输入两个数返回和的函数', '一个既打印又算均值的函数', '一个直接写数据库的函数'],
          answer: 1,
          explain: '纯函数：输入决定输出、不改外部——sum 就是这样，最好测。'
        },
        {
          q: '「一个函数只做一件事」的直接好处是？',
          options: ['代码一定更短', '每个函数可以单独传输入验证输出，可测性强', '不用写测试', '运行更快'],
          answer: 1,
          explain: '职责单一 + 输入输出干净 = 可单独驱动测试，这才是拆分的核心价值。'
        }
      ]
    },

    {
      id: 'k07',
      title: '日志与异常处理：什么时候提示，什么时候停下',
      concept: '错误处理的边界不是「尽量不崩」，而是「分类处理」：可恢复的（坏数据、缺一个）记日志继续；不可恢复的（配置错、路径不存在、总量非法）让程序带明确信息停下来。判断依据是「继续下去还有没有意义」。',
      explain: '新手往往两个极端：要么把所有东西塞进 try: 期望永不崩，要么任何小异常就让整个程序退出。两者都错。真正的原则是「按后果分类」。可恢复错误：比如 300 个里有一个坏数据，跳过它、记一条日志、继续处理剩下 299 个——这是合理的。不可恢复错误：比如数据文件不存在，继续也没意义，应该用 raise 抛出（或 os 层面直接崩），但要让错误信息说清楚「是文件问题、路径问题，还是内容问题」。另一个关键是「在哪里捕获」：在源头 stage 捕获最小范围并附上下文（是哪一行数据、哪个文件），而不是在顶层一个大 try 里把错误信息糊成一句「发生错误」。写日志的信息量决定你事后能不能快速定位。',
      scenario: '批量导入 300 个 CSV：文件不存在（第 3 个打不开）——这是环境问题，应该停下来报「找不到 data/a.csv」而不是假装跳过。但某个文件里 5 行是脏数据——这是数据问题，记一条「a.csv 第 17 行跳过：不能解析」继续。两种处理方式完全不同。',
      code: `def process_one(row, idx):
    try:
        v = int(row[1])
    except (ValueError, IndexError) as e:
        print(f"行 {idx}: 跳过，原因={e}")
        return None
    return row[0], v

rows = [("a", "1"), ("b", "z"), ("c", "3")]
ok = [r for r in (process_one(r, i) for i, r in enumerate(rows)) if r is not None]
print("有效记录:", ok)`,
      codeWalk: [
        '第 1 行：单行处理函数，接受行与行号以给出上下文',
        '第 2 行：try 只包住最可能失败的一句 int(row[1])',
        '第 3 行：捕获可能的两类错误：值解析失败、下标越界',
        '第 4 行：打印带行号的日志（可恢复，继续）',
        '第 5 行：失败返回 None 表示这行跳过',
        '第 7 行：输入：第 1 行正常，第 2 行 "z" 无法解析',
        '第 8 行：用生成器逐个处理，None 被过滤掉',
        '第 9 行：最终只有有效行 [("a",1),("c",3)]'
      ],
      pitfalls: [
        '一个大 try 包住整个主流程：出错时不知道是哪一段、哪一行。把 try 收到单条记录处理里。',
        'except 里什么都不做或只写 pass：错误被吞掉且无记录，事后无法排查。至少打印上下文。',
        '该停不停：路径/配置错误不该跳过，继续只会产生一堆错结果。区分「可恢复 vs 不可恢复」。'
      ],
      confusions: [
        '日志（logging）vs print：生产中更适合用 logging 模块（可分级别 DEBUG/INFO/WARNING/ERROR、可输出到文件）。本专题因浏览器环境用 print 示意，但理解「带级别、带上下文的记录」这一思想。'
      ],
      checklist: [
        '能把 try 收窄到逐条处理，错误信息带行号/上下文。',
        '能判断哪些是「可恢复」记日志继续、哪些是「不可恢复」该停下。',
        '捕获时用具体异常类型而不是裸 except，并附有用的描述。'
      ],
      quiz: [
        {
          q: '导入 300 个文件，其中一个文件不存在。合理的做法是？',
          options: ['跳过它继续', '停下并报错说明是哪个文件、为什么', '把整个导入包在 try 里当没发生', '重试 100 次'],
          answer: 1,
          explain: '文件不存在是「不可恢复」的环境问题，继续导入也无意义，应带明确信息停下；而文件内部的脏数据才是可恢复的。'
        },
        {
          q: '处理大量记录时遇到一条坏数据，更合理的是？',
          options: ['让整个程序崩溃', '跳过这条并记录上下文继续处理其余', '静默忽略', '把坏数据改成 0 继续'],
          answer: 1,
          explain: '单条坏数据是可恢复的：记日志（带行号+原因）后继续，避免一粒老鼠屎坏一锅。'
        }
      ]
    },

    {
      id: 'k08',
      title: '静态质量：命名、常量、类型标注与格式',
      concept: '代码质量不只「跑得对」，还要「读得懂、改得稳」：有意义命名、魔法数字提成常量、简单类型标注、统一格式。它的作用是降低「改代码时出错」的概率，而不是让代码好看。',
      explain: '你写代码是写给「下个月的自己」和「审你代码的人」读的——不规范的命名和到处散落的魔法数字，是隐藏 bug 的温床：你改了一处数字忘了另一处，两处逻辑对不上。几条低成本、高收益的规则：1) 命名有意义：total 而不是 t，count_valid 而不是 c；布尔用 is_valid / has_header，一眼能读出真假。2) 魔法数字提成常量：SCORE_MAX = 100，而不是代码里到处写 100。3) 简单类型标注：def clean(s: str) -> str，让调用方知道期望什么。4) 统一格式：缩进一致、print 的 separators 一致。真正的「静态检查」（如 flake8）能自动揪出未用变量、不可达代码、越界命名——本专题先理解「为什么要做」而不是精通某个工具。',
      scenario: '一段代码里有 `if x > 100: ... elif x > 60: ...` 你猜 100 和 60 是什么？魔法数字。改成 `PASS = 60; EXCELLENT = 100` 后，规则从数字变成「可读的意图」，而且以后同步改规则只要改常量。',
      code: `PASS = 60
EXCELLENT = 100

def grade(score: int) -> str:
    if score >= EXCELLENT:
        return "A"
    if score >= PASS:
        return "B"
    return "C"

print(grade(95), grade(70), grade(40))`,
      codeWalk: [
        '第 1-2 行：把规则数字提成常量，而不是散落在逻辑里',
        '第 3 行：函数签名带类型标注 score: int-> str，声明输入与输出类型',
        '第 5 行：用常量而不是写死 100',
        '第 6 行：返回的字符串，注解 str 与之匹配',
        '第 10 行：调用处传入的是 int，和标注一致'
      ],
      pitfalls: [
        '命名用单字母或缩写（t、c、cnt）：一个月后连自己都看不出意思。宁可长一点。',
        '魔法数字散落多处以不同值出现：改动不同步，逻辑悄悄对不上。',
        '类型标注与真实类型不符：注释也会说谎，保持标注与实现一致。'
      ],
      confusions: [
        '代码格式（formatting）vs 代码质量（quality）：格式是空格/缩进/换行的机械规则；质量是命名、职责、可测性这类结构判断。两者都被「静态检查工具」关注，但层次不同。'
      ],
      checklist: [
        '能给变量起有意义的名字，布尔用 is_/has_ 前缀。',
        '能把魔法数字提成模块常量。',
        '能给关键函数加上简单类型标注并保持与实现一致。'
      ],
      quiz: [
        {
          q: 'if x > 100 ... 里的 100 直接写死，最可能带来的问题是？',
          options: ['运行更慢', '两处规则不同步、改一处漏一处', '语法错误', '占内存'],
          answer: 1,
          explain: '魔法数字重复出现会导致改一处漏一处，逻辑对不上；应提成常量统一修改。'
        },
        {
          q: 'type hint `def clean(s: str) -> str` 的作用是？',
          options: ['让程序跑得更快', '表达输入和输出的预期类型，帮助读代码和静态检查', '让 s 被强制转成字符串', 'Python 必需'],
          answer: 1,
          explain: '类型标注给调用方和检查工具提供预期类型信息，运行时不强制，但改善可读性。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '修一个带报错的脚本',
      level: 1,
      background: '同事的脚本跑不过去，报 TypeError。你还没法改数据结构（数据是固定的），只能把代码改正确，让它在同一份输入上跑出正确结果。',
      goal: '读懂报错，修复其中的类型错误，让脚本输出与预期一致。',
      knowledge: ['k01', 'k02'],

      requirements: [
        '不要改 rows 这一行输入数据',
        '把累加逻辑改成能正确处理混有字符串数字的列表',
        '输出格式见预期输出',
        '你的修复要能让「类型出错是你主动处理的」而不是碰巧没报错'
      ],
      input: `rows = ["10", "20", "30"]`,
      expected: `总和: 60
有效行: 3`,

      accept: {
        stdout: `总和: 60
有效行: 3`,
        mustCode: ['def', 'int', 'try', 'except'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '这个任务考察「读报错→最小修复」：把解析封进一个函数，用 try/except 处理不能转的字段，用 int() 完成转换。缺 def 说明你没封装，缺 try/except 说明没用「容错」而是绕开了。',
          stdout: '输出必须是「总和: 60」和「有效行: 3」两行。如果 total 变字符串拼接（"102030"）说明你漏了 int()。'
        }
      },

      hints: [
        '先想清楚报错为什么发生：rows 里的元素是字符串，"10" + "20" 是拼接不是加法。',
        '需要先把每个元素转成 int；但注意要「能处理异常」而不是假设数据都对——用一个函数封装 int() 转换。',
        '结构：def safe(v): 用 try/except 返回数字或跳过 → 对每行累加 → 分别 print 总和与有效行数。'
      ],
      solution: `rows = ["10", "20", "30"]
total = 0
valid = 0

def safe_int(s):
    try:
        return int(s)
    except ValueError:
        return None

for r in rows:
    v = safe_int(r)
    if v is not None:
        total += v
        valid += 1

print("总和:", total)
print("有效行:", valid)`
    },

    {
      id: 't02',
      title: '给清洗函数补边界用例',
      level: 2,
      background: '你写了个 clean 函数，happy path 都过了。但现在要你对它做边界测试：空列表、含空字符串、含不可解析的值、列表本身是空槽。你需要在代码里用 assert 把这些用例验掉，任何一条不通过就要报出清清楚楚的信息。',
      goal: '为给定的 clean 函数补一组边界用例，用 assert 验证正常与异常输入都返回预期，并给出清晰失败信息。',
      knowledge: ['k03', 'k04', 'k05'],

      requirements: [
        '必须用 assert 写用例，不允许只靠 print 肉眼判断',
        '用例至少覆盖：正常、含空串、含无法解析的值',
        '失败信息要能指出是哪个输入、实际得到什么',
        '输出最后一行必须是「%d 个用例全部通过」'
      ],
      input: `def clean(items):
    out = []
    for it in items:
        if isinstance(it, str) and it.strip():
            out.append(it.strip())
    return out`,
      expected: `4 个用例全部通过`,

      accept: {
        stdout: `4 个用例全部通过`,
        mustCode: ['assert', 'CASE'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '本任务的核心是「边界测试」：你必须用 assert 对多组输入断言，并把用例组织成 CASE 表。缺 assert 说明没在验证，缺 CASE 说明不是参数化批量测。',
          stdout: '只有把所有用例都断言通过才打印「4 个用例全部通过」。任何一条不过都会在这之前 AssertionError 并带出你的提示信息。'
        }
      },

      hints: [
        '把用例想成一张表：每组 = (标签, 输入, 期望输出)。你需要 4 组。',
        '期望输出要想清楚：clean([""]) 应该返回空列表；clean([None]) 呢？clean(["  a "]) 呢？',
        '用 enumerate 或留 label，循环里 assert got == want, f"..."，让失败信息包含输入、实际、期望。'
      ],
      solution: `def clean(items):
    out = []
    for it in items:
        if isinstance(it, str) and it.strip():
            out.append(it.strip())
    return out

CASES = [
    ("正常", [" a ", " b "], ["a", "b"]),
    ("空串", ["", "  "], []),
    ("混None", [" x ", None, ""], ["x"]),
    ("空列表", [], []),
]
for label, inp, want in CASES:
    got = clean(inp)
    assert got == want, f"[{label}] clean({inp!r}) = {got!r}，期望 {want!r}"
print(f"{len(CASES)} 个用例全部通过")`
    },

    {
      id: 't03',
      title: '把长脚本拆成可测函数',
      level: 2,
      background: '一段 15 行挤在一起的脚本（读→清洗→统计→输出）你要把它拆成职责清晰的函数，同时保证结果完全一致。这是单人项目转成可测代码的典型动作。',
      goal: '把给定的长脚本按「读、清理、统计、输出」拆成四个函数，保持最终输出与原来完全一致。',
      knowledge: ['k06', 'k02', 'k03'],

      requirements: [
        '必须定义 load / clean / stats / report 四个函数',
        '每个函数只做一件事，返回值传给下一个',
        '最终输出与预期逐字一致'
      ],
      input: `data = ["张三,88", "李四,abc", "王五,92", "赵六,75"]`,
      expected: `有效: 3
平均分: 85.0`,

      accept: {
        stdout: `有效: 3
平均分: 85.0`,
        mustCode: ['def load', 'def clean', 'def stats', 'def report'],
        forbidCode: [],
        minLines: 18,
        failTips: {
          mustCode: '任务要求四个职责单一的函数：load（解析行）、clean（过滤脏数据并从字符串转数字）、stats（算统计）、report（格式化输出）。缺哪一个、或把两件事塞进一个函数都算没做到。',
          stdout: '输出必须逐字为「有效: 3」「平均分: 85.0」。如果平均分不是 85.0，检查你 stats 里是否数对了有效行。'
        }
      },

      hints: [
        '先照任务给出的四段想：「读」返回什么？「清洗」在哪发生？「统计」算什么？「输出」长什么样？',
        'def stats 应接收已清洗的数据并返回 (有效数, 平均分)，它不该自己 print。',
        '最后一行用 report 统一打印，main 逻辑只做 data = load(...) → clean(...) → stats(...) → report(...)。'
      ],
      solution: `def load(line):
    name, raw = line.split(",")
    return name, raw

def safe_int(s):
    try:
        return int(s)
    except ValueError:
        return None

def clean(rows):
    out = []
    for name, raw in rows:
        v = safe_int(raw)
        if v is not None:
            out.append((name, v))
    return out

def stats(records):
    vals = [v for _, v in records]
    return len(vals), sum(vals) / len(vals)

def report(n, avg):
    print("有效:", n)
    print("平均分:", round(avg, 1))

data = ["张三,88", "李四,abc", "王五,92", "赵六,75"]
parsed = [load(x) for x in data]
cleaned = clean(parsed)
n, avg = stats(cleaned)
report(n, avg)`
    },

    {
      id: 't04',
      title: '定位错误类型并分层处理',
      level: 2,
      background: '一批解析结果混着各类触发错误的输入。你要写一个 classify(rows) 函数，把它分类：能解析的进有效，否则按错误类型归入对应清单，最后输出每类数量。',
      goal: '按异常类型对输入分类，用 try 捕获并区分数据错误与格式错误，输出各段数量。',
      knowledge: ['k01', 'k07', 'k02'],

      requirements: [
        '至少区分两类错误：ValueError（值无法解析）与 IndexError（缺字段）',
        '分别用 except 分支处理并计数',
        '输出格式见预期输出'
      ],
      input: `rows = ["a,10", "b", "c,abc", "d,30", "e,20"]`,
      expected: `ok: 3
value_error: 1
index_error: 1`,

      accept: {
        stdout: `ok: 3
value_error: 1
index_error: 1`,
        mustCode: ['except ValueError', 'except IndexError'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '核心是「按异常类型分层处理」：必须分别写 except ValueError 和 except IndexError 两个分支并各自计数。缺一个都说明没做到分类。',
          stdout: 'a,c,d,e 中 a/c/d/e 可解析（ok=3），"c,abc" 是 value_error（abc 转不了整型），"b" 只有一段是 index_error。'
        }
      },

      hints: [
        '解析一行：先 split(",")，段数不足会 IndexError；段够但转 int 失败会 ValueError。',
        '把 split 和 int 放在同一 try 里，但用两个 except 分别计数。',
        '注意计数要放在对应 except 里，别混。'
      ],
      solution: `rows = ["a,10", "b", "c,abc", "d,30", "e,20"]
ok = value_err = index_err = 0
for row in rows:
    try:
        parts = row.split(",")
        v = int(parts[1])
        ok += 1
    except ValueError:
        value_err += 1
    except IndexError:
        index_err += 1
print("ok:", ok)
print("value_error:", value_err)
print("index_error:", index_err)`
    },

    {
      id: 't05',
      title: '健壮的平均分：容差与空输入',
      level: 2,
      background: '你要写一个 robust_avg(values)，它对空输入抛明确的 ValueError，对浮点结果用容差断言验证，并且正确处理混合类型。这是「把边界想清楚」的典型任务。',
      goal: '实现一个能处理空列表、清除非数值、并用断言验证精度的平均函数。',
      knowledge: ['k03', 'k04', 'k05'],

      requirements: [
        '空输入必须抛 ValueError（用 raise 或 assert 都行）',
        '忽略列表中的非数值项（字符串数字除外，它要能转）',
        '用一个 assert 验证结果与手算值在 1e-9 容差内',
        '输出见预期'
      ],
      input: `values = [10, "20", 30, "bad", None]`,
      expected: `均值: 20.0`,

      accept: {
        stdout: `均值: 20.0`,
        mustCode: ['def robust_avg', 'ValueError', 'assert'],
        forbidCode: [],
        minLines: 10,
        failTips: {
          mustCode: '本任务练「健壮函数」：必须定义 robust_avg 函数；空输入要触发 ValueError；最后要用 assert 对均值做容差验证。缺 ValueError 说明空输入没处理，缺 assert 说明没做精度验证。',
          stdout: '10、"20"(转成20)、30 三个有效值，平均是 20.0；"bad" 和 None 应被跳过。均值必须打印成 20.0。'
        }
      },

      hints: [
        'robust_avg 要自己过滤非数值：对每个元素判断，能转 int/float 的保留。',
        '空输入处理：if not valid: raise ValueError(...)。',
        '手算 20.0，用 assert abs(got - 20.0) < 1e-9 验证后 print。'
      ],
      solution: `def robust_avg(values):
    nums = []
    for v in values:
        if v is None:
            continue
        try:
            nums.append(float(v))
        except (ValueError, TypeError):
            continue
    if not nums:
        raise ValueError("没有可计算的数值")
    return sum(nums) / len(nums)

values = [10, "20", 30, "bad", None]
got = robust_avg(values)
assert abs(got - 20.0) < 1e-9
print("均值:", got)`
    },

    {
      id: 't06',
      title: '综合：带测试的可复用清洗模块',
      level: 3,
      background: '现在要你交付一个真实的「数据清洗模块」：包含净化函数（含参数化用例表 + 断言）、健壮性（空/异常输入）、以及清晰的错误信息。它要能被别处 import 并信任。',
      goal: '写出一个可测试、可复用、带边界用例的清洗模块，并让所有用例通过。',
      knowledge: ['k03', 'k04', 'k05', 'k06', 'k07', 'k08'],

      requirements: [
        '必须定义 normalize(v) 函数：字符串去首尾空格、数字原样返回、不可转的抛 ValueError 并带原因',
        '必须定义 test_normalize() 用参数化 CASES 断言，含空串、含空格、数字、非法输入',
        '模特的输入校验要放在最前面，魔法数字提成常量（如 MAX_LEN）',
        '所有用例通过后打印「清洗模块 %d 个用例全部通过」'
      ],
      input: `# 提供一组混合输入供测试参考`,
      expected: `清洗模块 5 个用例全部通过`,

      accept: {
        stdout: `清洗模块 5 个用例全部通过`,
        mustCode: ['def normalize', 'def test_normalize', 'CASES', 'raise ValueError', 'MAX_'],
        forbidCode: [],
        minLines: 20,
        failTips: {
          mustCode: '本任务要把本专题的知识全串起来：normalize 要实现具体规则并处理异常（raise ValueError）；test_normalize 用 CASES 参数化断言；魔法数字用 MAX_ 常量而非写死。五项缺一不可。',
          stdout: '只有当 5 组用例全部通过才打印那行。任何一条不过会先 AssertionError 并带出你的提示。'
        }
      },

      hints: [
        'normalize 要分三类处理：isinstance(v, str)→strip 后还要处理空；isinstance(v,(int,float))→原样（可能有上限检查用 MAX_）；其它→raise ValueError。',
        '断言失败提示要包含输入、实际、期望三样。',
        'CASES 至少 5 组：正常字符串、纯空格、数字、超出 MAX_LEN、非法类型。'
      ],
      solution: `MAX_LEN = 20

def normalize(v):
    if isinstance(v, str):
        s = v.strip()
        if not s:
            raise ValueError(f"空字符串不允许: {v!r}")
        if len(s) > MAX_LEN:
            raise ValueError(f"超长: {len(s)} > {MAX_LEN}")
        return s
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return v
    raise ValueError(f"非法类型: {type(v).__name__}")

def test_normalize():
    CASES = [
        ("正常", " a ", "a"),
        ("纯空格", "   ", ValueError),
        ("数字", 42, 42),
        ("bool拦截", True, ValueError),
        ("超长", "x" * 30, ValueError),
    ]
    for label, inp, want in CASES:
        try:
            got = normalize(inp)
        except ValueError:
            if want is ValueError:
                continue
            raise AssertionError(f"[{label}] 意外抛错 inp={inp!r}")
        assert got == want, f"[{label}] normalize({inp!r}) = {got!r}，期望 {want!r}"
    return len(CASES)

n = test_normalize()
print(f"清洗模块 {n} 个用例全部通过")`
    }
  ]
};