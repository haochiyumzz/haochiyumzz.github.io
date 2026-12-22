// data/topic-01.js —— 专题 1：Python 核心强化
// 本章已具备基础，知识点精简为 6 个；九个内容字段（concept / explain / scenario / code /
// codeWalk / pitfalls / confusions / checklist / quiz）全部齐全，作为后续专题的格式范例。
window.CONTENT = window.CONTENT || {};

window.CONTENT['python-core'] = {
  id: 'python-core',
  title: 'Python 核心强化',
  subtitle: '把 Python 从「看得懂」练到「写得对」：可变性、容器、函数、字符串、异常与文件、模块环境。',

  why: '后面每个专题的代码都是 Python 写的。真正卡住人的不是语法，而是「改了一个变量，另一个变量也变了」「函数里 print 了但外面拿不到值」「读文件没写 encoding，换台电脑就乱码」这类问题。这些坑一次踩透，能省掉几十小时的排查时间。',
  role: '整条路线的第 0 层。它上接编程基础，下接 NumPy：NumPy 的「视图 vs 副本」、pandas 的「链式赋值」，本质都是本章可变性与引用的延伸。本章不稳，后面所有调试都会变成猜。',
  prereq: '会写 for 循环、if 判断、能装好 Python 并在终端里运行 .py 文件。不需要算法基础。',
  outcome: '能独立写出 20 行以内、可重复运行的数据处理脚本：安全地复制与传递列表、用函数拆逻辑、清洗字符串、读文件时正确处理编码和坏数据、把代码拆成模块并用虚拟环境锁定依赖。',

  knowledge: [
    {
      id: 'k01',
      title: '变量、类型与可变性',
      concept: '变量是「名字 → 对象」的绑定；int / str / tuple 不可变，list / dict / set 可变，赋值只复制引用不复制对象。',
      explain: '把变量想成贴纸，对象才是盒子：a = [1, 2, 3] 是造一个盒子并贴上 a；b = a 只是在同一个盒子上再贴一张 b。所以通过 b 往里塞东西（append、改元素、sort），两张贴纸看到的都是同一个盒子。不可变对象（数字、字符串、元组）像写好的纸条，你改不了上面的字，只能造一张新纸条——正因如此它们可以安全共享，不会被别人偷偷改掉。数据工作里最常见的 bug 就是「以为赋值等于复制」：函数参数传了个列表，函数内部一排序，调用方手里的数据顺序也没了。判断方法很简单：这个对象能不能原地改？能原地改的，就要警惕它被多个名字共享。',
      scenario: '清洗一份学生名单时，你把原始 list 传给函数做排序，函数里写了 items.sort()。sort 是原地操作，原始顺序当场没了，而你又需要用它和排序结果做对照。正确做法是让别人用 sorted(items) 拿新列表，或者调用前先 items[:] 复制一份。',

      code: `original = [3, 1, 2]
alias = original
alias.sort()
print(original)
copy = original[:]
copy.append(99)
print(original, len(copy))`,
      codeWalk: [
        '第 1 行：造一个列表对象 [3, 1, 2]，把名字 original 绑到它上面。',
        '第 2 行：alias = original 只多了一个名字，没有生成新列表，两者指向同一个对象。',
        '第 3 行：sort() 是原地排序，改的是对象本身，不是返回一个新列表。',
        '第 4 行：所以 original 也变成了 [1, 2, 3]——这就是共享引用的后果。',
        '第 5 行：original[:] 是切片全取，会生成一个新的列表对象（浅复制）。',
        '第 6 行：改 copy 不会影响 original，从此两者互不相干。',
        '第 7 行：original 仍是 3 个元素，copy 变成 4 个，len 验证了这一点。'
      ],

      pitfalls: [
        '写成 b = a 后改 b，以为 a 不会变：赋值从不复制对象；要独立副本必须显式复制（a[:]、list(a)、copy.deepcopy(a)）。',
        '把可变对象当默认参数（def f(x, acc=[])）：默认值只在函数定义时创建一次，所有调用共享同一个列表，结果会越积越多。改成 acc=None，函数里再 if acc is None: acc = []。',
        '用 is 判断值相等：is 比的是「是不是同一个对象」，小整数之外的结果不可靠；比值请用 ==，判 None 才用 is None。'
      ],
      confusions: [
        'a[:] 与 copy.deepcopy(a)：前者只复制第一层，嵌套列表仍共享；要把里层也断开必须 deepcopy。',
        '== 与 is：== 问「内容一样吗」，is 问「是不是同一个东西」，两个列表可能 == 但绝不是 is。'
      ],
      checklist: [
        '能说清哪些类型可变、哪些不可变，并解释为什么可变对象会被多个名字共享。',
        '能写出三种真正复制列表的写法，并说出它们的区别（切片 / list() / deepcopy）。',
        '能指出 def f(x, acc=[]) 这种写法为什么危险，并改对。'
      ],
      quiz: [
        {
          q: '执行 a = [1, 2, 3]; b = a; b.append(4) 之后，len(a) 是多少？',
          options: ['3', '4', '报错', '取决于 Python 版本'],
          answer: 1,
          explain: 'b = a 没有复制列表，a 和 b 指向同一个对象，通过 b 追加的元素 a 当然看得见，所以长度是 4。'
        },
        {
          q: '下面哪种写法不会改变原列表 a 的内容？',
          options: ['b = a; b.append(9)', 'a[0] = 9', 'c = a[:]; c.append(9)', 'a.sort()'],
          answer: 2,
          explain: 'a[:] 生成新列表，改 c 不影响 a。其余三种都是对同一个对象做原地修改：append、下标赋值、sort 都是原地操作。'
        }
      ]
    },

    {
      id: 'k02',
      title: '容器与推导式',
      concept: 'list 有序可重复、tuple 不可变、dict 按 key 存取、set 去重无序；推导式用一行表达式批量生成容器。',
      explain: '容器就是「装东西的盒子」，不同盒子开口方式不同：list 像一排带编号的格子，按位置取；dict 像字典，按词条查；set 像抽奖箱，只关心有没有、不关心顺序；tuple 像封好的快递盒，装进去就不能改，因此它可以当 dict 的 key。推导式则是流水线：[表达式 for 元素 in 可迭代 if 条件]，把「遍历 + 判断 + 追加」三件事压成一行，既比手写 for 快，也不容易写出索引越界。数据清洗里八成代码都是「从一个列表里筛出符合条件的字段」，所以推导式是后面 NumPy 布尔索引的预演：形状一样，只是把 Python 循环换成了数组运算。',
      scenario: '接口返回的原始标签列表里混着空串、大小写不一致、还有前后空格。你需要先清洗，再统计每个词的长度，做成一份词表 dict 给后面的图表用。',

      code: `raw = ["  Python ", "numpy", "PYTORCH", ""]
clean = [w.strip().lower() for w in raw if w.strip()]
print(clean)
sizes = {w: len(w) for w in clean}
print(sizes)`,
      codeWalk: [
        '第 1 行：原始数据故意做得很脏——带空格、全大写、还有一个空串。',
        '第 2 行：列表推导式一次完成三件事：遍历 raw、用 if w.strip() 过滤掉空串、对每个词 strip 后转小写。',
        '第 3 行：结果是一个新列表 ["python", "numpy", "pytorch"]，空串被丢掉了。',
        '第 4 行：字典推导式反过来生成 dict，key 是词、value 是长度。',
        '第 5 行：输出 {"python": 6, "numpy": 5, "pytorch": 7}，这就是后面统计词频要用的结构。'
      ],

      pitfalls: [
        '一边 for 遍历 list 一边 remove：索引会错位，元素被跳过。要遍历副本，或先标记再统一删除。',
        '拿 list 当 dict 的 key：list 不可哈希，会直接 TypeError；需要先 tuple(x) 转换。',
        '用 set 保存需要顺序的结果：set 无序，输出顺序不稳定，不能拿来当「保序去重」的答案（应该用 dict 或循环判断）。'
      ],
      confusions: [
        'a.append(x) 与 a = a.append(x)：append 返回 None，后一种写法会把 a 变成 None。',
        'dict.get(k) 与 dict[k]：前者 key 不存在时返回 None（可传默认值），后者直接抛 KeyError。'
      ],
      checklist: [
        '能根据「要不要顺序、要不要去重、要不要按 key 查」选对容器。',
        '能写出列表推导式和字典推导式，并带上过滤条件。',
        '能说清为什么 list 不能当 dict 的 key，而 tuple 可以。'
      ],
      quiz: [
        {
          q: '[x * 2 for x in range(3)] 的结果是？',
          options: ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '[0, 2, 4, 6]'],
          answer: 0,
          explain: 'range(3) 给出 0、1、2，各自乘 2 得到 0、2、4。选项 B 是 range(1,4) 的结果，D 多了一个元素。'
        },
        {
          q: '需要一个「不可修改、能作为 dict 的 key」的序列，应该选？',
          options: ['list', 'dict', 'tuple', 'set'],
          answer: 2,
          explain: 'tuple 不可变因此可哈希，能当 key。list 和 set 都不可哈希；dict 本身是映射类型，也不是「序列」。'
        }
      ]
    },

    {
      id: 'k03',
      title: '函数、参数与作用域',
      concept: '函数把逻辑封装成可复用单元；参数决定输入、return 决定输出、作用域决定变量在哪里可见。',
      explain: '函数像家里的开关面板：你只关心「按下去会亮」，不关心里面电线怎么走。写函数就是把重复逻辑收进面板，并约定好输入（参数）和输出（return）。默认参数是「不传就用这个值」，关键字参数让调用处一眼看懂每个值的含义（normalize(score=88, total=120) 比 normalize(88, 120) 清楚）。作用域则是「灯线归谁管」：函数里新建的变量外面看不见，想让外面拿到结果就必须 return；如果想改可变对象，函数拿到的是同一个对象的引用，改了外面也会变——这既是便利也是坑。把 200 行流水账拆成小函数后，才能单独测试、单独复用，也才能在接上 NumPy 时保持可读。',
      scenario: '「把分数换算成百分制并保留两位小数」这个动作，在成绩统计、图表标注、报告生成三处都要用。写成函数后规则一改只改一处，也不会出现三处四舍五入方式不一致。',

      code: `def normalize(score, total=100):
    if total <= 0:
        raise ValueError("total 必须为正数")
    return round(score / total, 2)
print(normalize(88))
print(normalize(88, 120))`,
      codeWalk: [
        '第 1 行：定义函数 normalize，score 是必填参数，total 有默认值 100。',
        '第 2 行：先做参数校验——分母为 0 会直接崩，不如提前给出明确错误。',
        '第 3 行：raise 主动抛异常，把「参数非法」这件事在源头暴露，而不是算出 inf 传到下游。',
        '第 4 行：return 把计算结果交回调用处，并顺手四舍五入到 2 位。',
        '第 5 行：只传 score，total 用默认的 100，结果 0.88。',
        '第 6 行：传满 120 分制，结果 0.73——同一份逻辑，改参数就能复用。'
      ],

      pitfalls: [
        '用 print 代替 return：print 只是把字打到屏幕，调用处拿到的还是 None，没法继续参与计算。',
        '默认参数写可变对象（def f(acc=[])）：默认值只创建一次，多次调用会共用同一个列表，数据莫名其妙累积。',
        '在函数里给外部变量赋值却不声明 global：那只是新建了局部变量，外面的值没变；正确做法是 return 出去，而不是靠 global。'
      ],
      confusions: [
        'return 与 print：一个把值交回调用处（可以继续算），一个把文本写到屏幕（只能看），函数没有 return 时返回 None。'
      ],
      checklist: [
        '能写出带默认参数、带参数校验、有返回值的函数。',
        '能说清局部变量和外部变量的关系，知道什么时候必须 return。',
        '能解释为什么「函数里 print 了」不等于「函数有结果」。'
      ],
      quiz: [
        {
          q: 'def f(a, b=2): return a * b，调用 f(1) 的结果是？',
          options: ['1', '2', '3', '报错：缺少参数'],
          answer: 1,
          explain: 'b 有默认值 2，不传就用 2，所以返回 1 * 2 = 2。默认参数的意义就是「可以省略」。'
        },
        {
          q: '一个函数执行到结尾都没有 return，它的返回值是？',
          options: ['0', 'None', '空字符串', '报错'],
          answer: 1,
          explain: 'Python 里没有显式 return 的函数一律返回 None。这也是「忘了 return、外面拿到 None」这类 bug 的来源。'
        }
      ]
    },

    {
      id: 'k04',
      title: '字符串处理与格式化',
      concept: '字符串是不可变序列；f-string 负责拼接与数字格式化，split / join / strip / replace 负责清洗，切片负责取子串。',
      explain: '字符串像印好的纸条：想改一个字只能重新印一张，所以 s[0] = "x" 会直接报错。实际工作里我们几乎不做「改字符串」，而是做「拆分—清洗—重组」：split 把一行 CSV 拆成字段，strip 去掉多余空白，replace 换掉脏字符，join 再拼回去；f-string 负责把变量塞进句子，并用 :.2f / :.1% / :>6 控制数字怎么显示。别小看显示格式：0.1 + 0.2 打印出来是一长串小数，汇报时很难看；而自动验收、日志解析、表格对齐都依赖固定格式。能把输出格式钉死，本身就是工程能力。',
      scenario: '日志行 2026-11-02 15:55:04 INFO user=42 cost=0.351s，你要取出耗时统一成 cost=351ms。做法是 split 切开、取下 cost= 那段、去掉单位转成浮点、再乘 1000 取整后用 f-string 拼回去。',

      code: `name, raw = " 张三 , 88 ".split(",")
print(f"{name.strip()} 得分 {int(raw)}")
print(f"得分率 {88 / 100:.1%}")
print("-".join(["a", "b", "c"]))`,
      codeWalk: [
        '第 1 行：split(",") 把一行拆成两段再解包给 name 和 raw，此时两段都还带着空格。',
        '第 2 行：f-string 里嵌表达式，name.strip() 去掉两端空格，int(raw) 把 " 88 " 转成数字 88。',
        '第 3 行：:.1% 是百分比格式，0.88 会显示成 88.0%，小数位数由 1 控制。',
        '第 4 行：join 是 split 的反操作，用 "-" 把三个元素连成一个字符串 a-b-c。'
      ],

      pitfalls: [
        '用 + 拼接字符串和数字："分数" + 88 会 TypeError，必须用 f-string 或 str(88)。',
        'split 之后不 strip：字段带空格，做字符串比较时会「看起来一样但不相等」，排查很久。',
        '以为字符串方法会修改原串：所有字符串方法都返回新串，s.replace(...) 不接住返回值等于没做。'
      ],
      confusions: [
        '"".join(list) 与 list(str)：前者把列表拼成字符串，后者把字符串拆成字符列表，方向正好相反。'
      ],
      checklist: [
        '能用 f-string 控制小数位、百分比、对齐宽度。',
        '能用 split / strip / join 完成一条文本的解析与重组。',
        '知道字符串不可变，方法都返回新串。'
      ],
      quiz: [
        {
          q: 'f"{3.14159:.2f}" 的输出是？',
          options: ['3.14', '3.1416', '3.1', '3.14159'],
          answer: 0,
          explain: ':.2f 表示定点小数保留 2 位，会四舍五入到 3.14。3.1416 是保留 4 位，3.1 是 :.1f。'
        },
        {
          q: '"a,b,c".split(",")[1] 的结果是？',
          options: ['a', 'b', 'c', "['a', 'b', 'c']"],
          answer: 1,
          explain: 'split 返回列表 ["a", "b", "c"]，下标 1 取到第二个元素 "b"。'
        }
      ]
    },

    {
      id: 'k05',
      title: '异常处理与文件 I/O',
      concept: 'try / except 让程序在坏数据上继续跑；with open 保证文件关闭，encoding 决定中文能否被正确读写。',
      explain: '异常像电路里的保险丝：坏数据（"abc" 转 int）本该让程序停摆，try / except 就是在可能出事的那一小段线路上装保险丝，出事只烧这一路，其余部分继续跑。关键是 try 里只放「可能失败的那一句」，范围太大就会把真正的 bug 也一起吞掉，排查时毫无线索。文件部分则是「借用—归还」：with 保证离开代码块时一定关闭文件，即使中途抛异常；encoding="utf-8" 必须显式写，否则中文 Windows 默认用 GBK，读 utf-8 文件会乱码或直接 UnicodeDecodeError。数据项目里九成的崩溃都发生在读文件那一步，而九成的「换台电脑就不行」都源于编码没写死。',
      scenario: '批量导入 300 个 CSV，其中一个文件是 GBK 编码、一个缺表头。你要用 try / except 把坏文件记进日志然后继续处理剩下的，而不是让整个任务在第 7 个文件处退出。',

      code: `try:
    score = int("88a")
except ValueError as e:
    score = 0
    print("解析失败:", e)
with open("demo.txt", "w", encoding="utf-8") as f:
    f.write(str(score))
print(open("demo.txt", encoding="utf-8").read())`,
      codeWalk: [
        '第 1 行：try 只包住真正可能失败的那一句转换。',
        '第 2 行：int("88a") 一定失败，抛 ValueError。',
        '第 3 行：捕获具体异常类型 ValueError 并用 as e 拿到异常对象，比裸 except 好排查得多。',
        '第 4 行：给出兜底值 0，让程序能继续往下走。',
        '第 5 行：打印原始错误信息，方便知道是哪条数据坏了。',
        '第 6 行：with open 打开文件写模式，encoding 显式写成 utf-8，离开代码块自动关闭。',
        '第 7 行：f.write 只接受字符串，所以要先 str(score) 转换。',
        '第 8 行：重新读回来验证写入结果，注意读的时候也要写 encoding。'
      ],

      pitfalls: [
        '用裸 except: 一网打尽：连键盘中断和真正的代码 bug 都吞掉，出了错只剩「没反应」。至少写 except ValueError as e 并打印原因。',
        '把整个函数体塞进 try：无法知道到底哪句出错，而且后续逻辑会在「半成品状态」继续执行。',
        '读文件不写 encoding：中文 Windows 默认 GBK，别人的 utf-8 文件到你这里就乱码。'
      ],
      confusions: [
        'except Exception 与 except BaseException：后者还包含 KeyboardInterrupt 和 SystemExit，几乎不该用。'
      ],
      checklist: [
        '能把 try 的范围收窄到「可能失败的那一句」。',
        '能用 as e 打印异常原因，并给出合理的兜底值。',
        '读写文件时能自觉写上 encoding，并用 with 管理资源。'
      ],
      quiz: [
        {
          q: 'try 块里某一句抛出异常并被 except 捕获后，程序会？',
          options: [
            '整个程序立刻退出',
            '从 try 块开头重新执行',
            '跳到对应的 except 块继续执行',
            '忽略异常，继续执行 try 块剩下的语句'
          ],
          answer: 2,
          explain: 'try 里剩下的语句会被跳过，控制权交给匹配的 except 块，之后继续执行 try/except 结构后面的代码。'
        },
        {
          q: '下面哪种读文件的写法最稳妥？',
          options: [
            'f = open("a.txt"); data = f.read()',
            'with open("a.txt", encoding="utf-8") as f: data = f.read()',
            'data = open("a.txt").read()',
            '用 os.popen("type a.txt").read()'
          ],
          answer: 1,
          explain: 'with 保证异常时也会关闭文件，encoding 显式指定避免平台默认编码差异。其余写法要么不关文件，要么依赖系统默认编码。'
        }
      ]
    },

    {
      id: 'k06',
      title: '模块、包与虚拟环境',
      concept: '模块是 .py 文件，包是带 __init__.py 的目录；import 只执行一次并缓存；__name__ == "__main__" 区分「被导入」与「直接运行」。',
      explain: 'import 像图书馆借书：第一次借要登记、把书搬过来（执行模块顶层代码），之后就都从你桌上拿（存在 sys.modules 里），所以模块顶层的耗时操作只会跑一次。__name__ 是模块的身份牌：直接 python demo.py 运行时它是 "__main__"，被 import 时它是模块名，因此把调试代码放进 if __name__ == "__main__": 下面，就能让这个文件既能当脚本跑，又能被别人安全导入而不乱打印。虚拟环境则是给每个项目单独一间书房：依赖版本互不污染，requirements.txt 记录书单，别人拿到就能复现。这三件事决定了你的代码是「只能在我电脑上跑」还是「别人也能跑」。',
      scenario: '把读数据、清洗、统计拆成 utils.py 和 main.py。utils.py 里原本有几行调试用的 print，被 main.py 导入后每次都会打印——把它们移到 if __name__ == "__main__": 下面，问题就消失了。',

      code: `import math, json
print(math.sqrt(16))
print(json.dumps({"a": 1}, ensure_ascii=False))
if __name__ == "__main__":
    print("作为脚本直接运行")`,
      codeWalk: [
        '第 1 行：一行导入两个标准库模块，每个模块只在第一次导入时执行其顶层代码。',
        '第 2 行：用「模块名.函数名」调用，保留命名空间，不会和自己的同名函数打架。',
        '第 3 行：json.dumps 把 dict 转成字符串，ensure_ascii=False 才能原样输出中文。',
        '第 4 行：判断当前文件是不是被直接运行——这是「脚本 / 模块两用」的标准写法。',
        '第 5 行：只有直接 python 这个文件时才打印；被 import 时这一行不会执行。'
      ],

      pitfalls: [
        '文件名和标准库同名（random.py、json.py）：import 时优先加载你自己的文件，标准库当场失效。',
        '在模块顶层写耗时逻辑或 print：任何 import 它的地方都会被执行一遍，测试环境里尤其致命。',
        'pip install 到全局却不记录依赖：换机器或换环境就跑不起来，应该用 venv 隔离并生成 requirements.txt。'
      ],
      confusions: [
        'import numpy as np 与 from numpy import array：前者保留命名空间（推荐），后者把名字直接搬进当前作用域，容易和自己定义的名字撞车。'
      ],
      checklist: [
        '能解释 import 为什么只执行一次顶层代码。',
        '能写出带 if __name__ == "__main__": 保护的可导入脚本。',
        '能用 venv 建环境、用 requirements.txt 固定依赖。'
      ],
      quiz: [
        {
          q: '写在 if __name__ == "__main__": 下面的代码，什么时候会执行？',
          options: ['被别的文件 import 时', '直接运行这个文件时', '永远都执行', '永远都不执行'],
          answer: 1,
          explain: '直接运行时 __name__ 的值是 "__main__"，条件成立；被 import 时 __name__ 是模块名，条件不成立。'
        },
        {
          q: '在同一个进程里第二次执行 import numpy，会发生什么？',
          options: ['模块顶层代码再完整执行一遍', '直接复用已缓存的模块对象', '报 ImportError', '必须手动 reload 才能用'],
          answer: 1,
          explain: '模块对象被缓存进 sys.modules，第二次 import 只是把名字绑定到已有对象，不会重复执行顶层代码。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '学生成绩统计',
      level: 1,
      background: '期末考完，班主任把四个人的成绩随手记成了一个字典，让你十分钟内给出平均分和第一名。数据只有 4 条，但要能一眼看出算得对不对。',
      goal: '用字典里保存的分数算出平均分，并找出最高分的同学和他的分数。',
      knowledge: ['k02', 'k04'],

      requirements: [
        '把 scores 字典按给定内容原样写进代码，不要改动数值',
        '平均分必须用 sum(...) / len(...) 算出来，不能手写死数字',
        '输出两行，格式严格为「平均分: 86.5」和「最高分: 小红 95」（冒号后一个空格）'
      ],
      input: 'scores = {"小明": 88, "小红": 95, "小刚": 73, "小美": 90}',
      expected: `平均分: 86.5
最高分: 小红 95`,

      accept: {
        stdout: `平均分: 86.5
最高分: 小红 95`,
        mustCode: ['sum', 'len', 'max'],
        forbidCode: [],
        minLines: 4,
        failTips: {
          mustCode: '任务要求用 sum / len / max 三个内建函数完成计算，而不是自己加减或直接写结果。注意 max(scores) 比较的是名字，你需要按分数比较。'
        }
      },

      hints: [
        '先想清楚：字典的 .values() 和 .items() 分别给你什么？求平均值需要哪一种？',
        '平均值 = sum(...) / len(...)；最高分不能直接 max(scores)，那比的是名字，要给 max 一个按值比较的 key。',
        '结构：avg = sum(...) / len(...)；top = max(scores, key=...)；然后两行 f-string，把名字和分数都拼进去。'
      ],
      solution: `scores = {"小明": 88, "小红": 95, "小刚": 73, "小美": 90}
avg = sum(scores.values()) / len(scores)
top = max(scores, key=scores.get)
print(f"平均分: {avg}")
print(f"最高分: {top} {scores[top]}")`
    },

    {
      id: 't02',
      title: '坏数据清洗',
      level: 2,
      background: '后台导出的成绩是「姓名,分数」的字符串列表，其中一条分数是脏数据 abc。直接 int() 转换会让整个统计崩掉，但你不能因为一条脏数据就放弃这份文件。',
      goal: '跳过无法解析的行，统计有效记录条数和这些记录的平均分。',
      knowledge: ['k05', 'k04', 'k02'],

      requirements: [
        '必须用 try / except 捕获转换失败，坏数据要跳过而不是让程序退出',
        '有效条数和总分分别累加，平均分在循环结束后一次算出',
        '输出格式为「有效记录: 3」和「平均分: 85.0」（平均分保留 1 位小数）'
      ],
      input: 'lines = ["张三,88", "李四,abc", "王五,92", "赵六,75"]',
      expected: `有效记录: 3
平均分: 85.0`,

      accept: {
        stdout: `有效记录: 3
平均分: 85.0`,
        mustCode: ['try', 'except', 'split'],
        forbidCode: ['input('],
        minLines: 6,
        failTips: {
          mustCode: '这条检查你有没有真的「接住」坏数据：split 拆字段、try / except 捕获 int() 失败。缺哪一步，脏数据都会让程序停下。',
          forbidCode: '本题的输入已经在代码里写好了，不要用 input() 从键盘读，验收环境里没有键盘。'
        }
      },

      hints: [
        '先定位：到底哪一句会抛异常？把它单独放进 try，不要把整个循环包进去。',
        '字符串拆字段用 split(",")，转数字用 int()，捕获 ValueError 之后 continue。',
        '循环里只累加 count 和 total，循环结束后再算 average = total / count，最后用 f"{...:.1f}" 输出。'
      ],
      solution: `lines = ["张三,88", "李四,abc", "王五,92", "赵六,75"]
count = 0
total = 0
for line in lines:
    name, raw = line.split(",")
    try:
        score = int(raw)
    except ValueError:
        continue
    count += 1
    total += score
print(f"有效记录: {count}")
print(f"平均分: {total / count:.1f}")`
    },

    {
      id: 't03',
      title: '去重但保序',
      level: 2,
      background: '埋点日志里同一个用户会被重复记录。你需要按首次出现的顺序去掉重复项，同时不能破坏原始数据——原始列表后面还要用来对账。',
      goal: '写一个函数返回「去重且保持首次出现顺序」的新列表，并验证原列表没有被改动。',
      knowledge: ['k03', 'k01', 'k02'],

      requirements: [
        '必须定义函数并用 return 返回新列表，不能在原列表上增删',
        '保持元素第一次出现的顺序',
        '输出「去重后: a,b,c」和「原列表长度: 5」，名字用逗号连接且不加空格'
      ],
      input: 'raw = ["a", "b", "a", "c", "b"]',
      expected: `去重后: a,b,c
原列表长度: 5`,

      accept: {
        stdout: `去重后: a,b,c
原列表长度: 5`,
        mustCode: ['def', 'return', 'join'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '任务要求把逻辑封成函数并 return，最后用 join 输出。缺 def / return 说明你还是写在流水账里；缺 join 说明输出格式不对。',
          stdout: '重点看第二行：如果长度不是 5，说明你的函数改动了传入的列表（原地删改），违反了「不破坏原数据」的要求。'
        },
        hidden: [
          {
            name: '换一批数据去重仍正确',
            after: 'assert dedupe(["x", "y", "x", "z", "y", "w"]) == ["x", "y", "z", "w"], "换数据后去重结果错误"',
            focus: '去重函数要「保持首次出现顺序」且不能改动入参——换任何一组数据都应当成立，不能只对这份样例有效。'
          },
          {
            name: '不破坏原列表',
            after: 'n = [7, 1, 7, 2]; o = list(n); dedupe(n); assert n == o, "dedupe 改动了原列表"',
            focus: '你的函数把 result 当成新列表返回了吗？如果在传入的列表上做了原地删除，原列表就被改变了，这里会报错。'
          }
        ]
      },

      hints: [
        '难点在于：判断「见过没有」需要一个容器，但你又不能改入参，所以容器必须是新建的。',
        '遍历入参，把还没出现过的元素追加到新列表；判断用 in。',
        '函数骨架：def dedupe(items): 新建空列表 → for item in items: if item not in 新列表: append → return 新列表。'
      ],
      solution: `raw = ["a", "b", "a", "c", "b"]
def dedupe(items):
    seen = []
    for item in items:
        if item not in seen:
            seen.append(item)
    return seen
result = dedupe(raw)
print("去重后: " + ",".join(result))
print("原列表长度: " + str(len(raw)))`
    },

    {
      id: 't04',
      title: '成绩分级报表',
      level: 3,
      background: '教研组要一份按分数从高到低排好的分级报表，还要统计每个等级的人数好安排补课。规则以后可能改，所以分级逻辑不能散落在各处。',
      goal: '用函数完成分级，按分数降序逐人输出，最后输出各等级人数。',
      knowledge: ['k03', 'k04', 'k02'],

      requirements: [
        '分级必须写成函数 grade(score)：>=90 为 A，>=75 为 B，>=60 为 C，其余为 D',
        '按分数从高到低排序，每行输出「姓名 分数 等级」，用空格分隔',
        '最后一行输出「等级人数 A=1 B=1 C=1 D=1」，顺序固定 A/B/C/D'
      ],
      input: 'data = {"小明": 88, "小红": 95, "小刚": 73, "小美": 58}',
      expected: `小红 95 A
小明 88 B
小刚 73 C
小美 58 D
等级人数 A=1 B=1 C=1 D=1`,

      accept: {
        stdout: `小红 95 A
小明 88 B
小刚 73 C
小美 58 D
等级人数 A=1 B=1 C=1 D=1`,
        mustCode: ['def', 'sorted', 'return'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '分级必须收敛到一个函数里（def + return），排序用 sorted 按分数比较。用 data.sort() 会报错，字典没有这个方法。',
          stdout: '注意两处：一是顺序必须按分数从高到低（不是字典插入顺序）；二是最后一行等级顺序固定为 A/B/C/D，不要按人数多少排。'
        },
        hidden: [
          {
            name: '分级边界（60/75/90）',
            after: 'assert grade(90) == "A" and grade(89) == "B", "90/89 分级错误"\nassert grade(75) == "B" and grade(74) == "C", "75/74 分级错误"\nassert grade(60) == "C" and grade(59) == "D", "60/59 分级错误"',
            focus: '分级的阈值边界最容易写错：>=90 才是 A，>=75 是 B，>=60 是 C。用 90/89、75/74、60/59 各测一次，能抓住差一点就错的边界。'
          },
          {
            name: '换一批成绩排序并统计',
            after: 'data2 = {"张三": 100, "李四": 55, "王五": 91, "赵六": 70}\nlabels2 = sorted(data2.items(), key=lambda kv: -kv[1])\norder2 = [n for n, s in labels2]\nassert order2 == ["张三", "王五", "赵六", "李四"], "按分数降序排序错误"\ng2 = [grade(s) for n, s in labels2]\nassert g2 == ["A", "A", "C", "D"], "新数据下分级错误"',
            focus: '换一组新成绩，程序的对错要靠真实计算而不是写死的排序/等级。如果这里断言失败，说明你的排序或 grade 只对样例有效。'
          }
        ]
      },

      hints: [
        '排序要按分数而不是按名字：sorted(data.items(), key=...) 里每个元素是 (姓名, 分数) 元组。',
        'key 写成 lambda kv: kv[1] 表示取分数；降序可以加 reverse=True，或对分数取负。',
        '人数统计用一个初始化好的 dict（A/B/C/D 都为 0），每行算出等级后 counts[g] += 1，最后按固定顺序拼出来。'
      ],
      solution: `data = {"小明": 88, "小红": 95, "小刚": 73, "小美": 58}
def grade(score):
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    elif score >= 60:
        return "C"
    return "D"
counts = {"A": 0, "B": 0, "C": 0, "D": 0}
for name, score in sorted(data.items(), key=lambda kv: -kv[1]):
    g = grade(score)
    counts[g] += 1
    print(f"{name} {score} {g}")
print("等级人数 " + " ".join(f"{k}={v}" for k, v in counts.items()))`
    }
  ]
};
