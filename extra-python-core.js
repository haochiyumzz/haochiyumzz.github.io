// data/extra-python-core.js —— 分级练习（简单 / 中等 / 困难各 3 题）
// 每题都带参考答案、分步讲解、常见错误和验收标准；题目按专题知识点挂接。
window.CONTENT = window.CONTENT || {};
(function () {
  var t = window.CONTENT["python-core"];
  if (!t) { return; }
  var items = [
  {
    "id": "x01",
    "level": 1,
    "title": "赋值不是复制：先预测，再验证",
    "background": "a = [1, 2] 之后写 b = a，再 b.append(3)，很多人以为 a 还是 [1, 2]。这道题先把「共享同一个列表」的结果打出来，再换成真正的拷贝，两种结果对照着看。",
    "goal": "分别输出「共享对象」和「copy 之后」两组结果，讲清赋值到底做了什么。",
    "knowledge": [
      "k01"
    ],
    "requirements": [
      "第一组：b = a 后 b.append(3)，打印 a 和 b",
      "第二组：改成 b = a.copy() 再 append(3)，打印 a 和 b",
      "输出格式固定为「共享: ...」和「拷贝: ...」两行"
    ],
    "input": "无输入，直接写在脚本里",
    "hints": [
      "b = a 不会新建列表，只是给同一个对象再加一个名字。",
      "想要独立的一份，用列表的 .copy()（浅拷贝）。",
      "两组要各自从 a = [1, 2] 重新开始，否则前一组的影响会带到后一组。"
    ],
    "solution": "a = [1, 2]\nb = a\nb.append(3)\nprint(\"共享:\", a, b)\n\na = [1, 2]\nb = a.copy()\nb.append(3)\nprint(\"拷贝:\", a, b)\n",
    "mustCode": [
      "copy",
      "append"
    ],
    "minLines": 6,
    "steps": [
      "b = a 只复制了「引用」，a 和 b 指向同一个列表对象，任何一方 append 都会让两边都看到变化。",
      "所以第一组打印出来是两个 [1, 2, 3]。",
      "a.copy() 新建了一个列表，元素照抄一份；之后改 b 不再影响 a，得到 [1, 2] 与 [1, 2, 3]。",
      "记住这条规则：赋值传引用，可变对象要想隔离，必须显式复制。"
    ],
    "pitfalls": [
      "把 b = a 当成复制，后面改 b 却以为 a 不变——这是最常见的逻辑 bug。",
      "以为 .copy() 是深拷贝：嵌套列表里的子列表仍然共享，真隔离要用 copy.deepcopy。"
    ],
    "acceptance": [
      "第一行两个列表都含 3；第二行只有 b 含 3。",
      "代码里确实用了 .copy()，不是手写一个新的列表字面量糊弄过去。"
    ],
    "edge": "把 a 换成 [[1, 2]] 这种嵌套列表，再试一次 .copy()，看看还隔不隔离。",
    "expected": "共享: [1, 2, 3] [1, 2, 3]\n拷贝: [1, 2] [1, 2, 3]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "拷贝: [1, 2] [1, 2, 3]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "把 a 换成 [[1, 2]] 这种嵌套列表，再试一次 .copy()，看看还隔不隔离。"
        }
      ],
      "mustCode": [
        "copy",
        "append"
      ],
      "forbidCode": [],
      "minLines": 6,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x02",
    "level": 1,
    "title": "清理并格式化姓名",
    "background": "从表单或文件里读来的姓名常常带多余空格、大小写混乱。先去掉两端空白，再统一成每个词首字母大写，最后按固定格式输出，才算干净的数据。",
    "goal": "把 \"  lin mei  \" 处理成 Name: Lin Mei。",
    "knowledge": [
      "k04"
    ],
    "requirements": [
      "用 strip() 去掉两端空白",
      "用 title() 把每个单词首字母转成大写",
      "用 f-string 输出，格式固定为 Name: 名字"
    ],
    "input": "raw_name = \"  lin mei  \"",
    "hints": [
      "strip() 只管两端，不管中间；中间多空格会影响 title 的结果。",
      "title() 会把空格后面每个词的首字母都大写。",
      "输出必须带 \"Name: \" 前缀，冒号用半角。"
    ],
    "solution": "raw_name = \"  lin mei  \"\nname = raw_name.strip().title()\nprint(f\"Name: {name}\")\n",
    "mustCode": [
      "strip",
      "title"
    ],
    "minLines": 3,
    "steps": [
      "strip() 去掉首尾空白，得到 \"lin mei\"，这是后面大小写处理的前提。",
      "title() 按单词首字母大写，得到 \"Lin Mei\"。",
      "f-string 把结果拼进固定前缀，输出是给人看的数据，格式稳定才好被下游使用。",
      "如果输入是 \"LIN MEI\"，title() 会先全转小写再首字母大写，结果仍是 Lin Mei。"
    ],
    "pitfalls": [
      "只 strip 没 title，得到 \"lin mei\"，大小写没统一。",
      "用手动拼接 \"Name:\" + name，容易漏空格，输出变成 \"Name:Lin Mei\"。"
    ],
    "acceptance": [
      "输出恰好是 Name: Lin Mei。",
      "代码里出现 strip 和 title，而不是把结果直接写死成字符串。"
    ],
    "edge": "把输入改成 \"  lin  mei  \"（中间两个空格），title 之后会变成 \"Lin  Mei\"，想想真实场景里要不要先把中间空格规整成一个。",
    "expected": "Name: Lin Mei",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "Name: Lin Mei",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "把输入改成 \"  lin  mei  \"（中间两个空格），title 之后会变成 \"Lin  Mei\"，想想真实场景里要不要先把中间空格规整成一个。"
        }
      ],
      "mustCode": [
        "strip",
        "title"
      ],
      "forbidCode": [],
      "minLines": 3,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x03",
    "level": 1,
    "title": "写一个能处理空列表的 average 函数",
    "background": "求平均是最常用的函数，但空列表会直接 ZeroDivisionError。函数要能返回结果给调用者，而不是自己 print 完就算完。",
    "goal": "写 average(scores)：非空返回平均值，空列表返回 None，并打印两种情况。",
    "knowledge": [
      "k03"
    ],
    "requirements": [
      "函数签名 average(scores)，用 return 返回结果",
      "空列表返回 None，不能让程序崩",
      "分别打印 [80, 90, 100] 和 [] 的调用结果，前缀固定"
    ],
    "input": "调用两次：average([80, 90, 100]) 与 average([])",
    "hints": [
      "先判断 if not scores，把空输入挡在前面。",
      "非空时 sum(scores) / len(scores)。",
      "打印时加前缀「平均:」和「空列表:」，这样输出才好比对。"
    ],
    "solution": "def average(scores):\n    if not scores:\n        return None\n    return sum(scores) / len(scores)\n\nprint(\"平均:\", average([80, 90, 100]))\nprint(\"空列表:\", average([]))\n",
    "mustCode": [
      "sum",
      "len",
      "return"
    ],
    "minLines": 5,
    "steps": [
      "if not scores 同时覆盖空列表、空元组等「长度为 0」的输入，比 len(scores) == 0 更简洁。",
      "提前 return None，后面的除法就不会在空输入上执行。",
      "非空路径用 sum / len 一次算出平均值并 return，调用者可以继续拿它做别的计算。",
      "函数不 print，打印交给调用处，这样它既能算数也能被测试。"
    ],
    "pitfalls": [
      "用 print 代替 return，函数变成「只能看不能用」，无法参与后续计算。",
      "忘了判空，空列表直接 ZeroDivisionError。"
    ],
    "acceptance": [
      "非空返回 90.0，空列表返回 None。",
      "返回值类型正确：None 不是字符串 \"None\"。"
    ],
    "edge": "如果列表里有 None 或字符串，sum 会直接报 TypeError。想想该在函数里检查，还是让调用方保证输入干净。",
    "expected": "平均: 90.0\n空列表: None",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "空列表: None",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果列表里有 None 或字符串，sum 会直接报 TypeError。想想该在函数里检查，还是让调用方保证输入干净。"
        }
      ],
      "mustCode": [
        "sum",
        "len",
        "return"
      ],
      "forbidCode": [],
      "minLines": 5,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x04",
    "level": 2,
    "title": "去重但保留第一次出现的顺序",
    "background": "set 能去重，但它打乱顺序。业务里经常要求「按首次出现的顺序去重」——比如用户行为序列、日志里的接口调用链。",
    "goal": "写 unique_in_order 函数：去重且保留每个元素第一次出现的位置。",
    "knowledge": [
      "k02"
    ],
    "requirements": [
      "函数接收列表，返回去重后的列表",
      "顺序按元素第一次出现的顺序",
      "用 set 做「见过没」的快速判断，用列表保存输出顺序"
    ],
    "input": "[\"a\", \"b\", \"a\", \"c\", \"b\"]",
    "hints": [
      "用一个 set 记录已经出现过的元素。",
      "再准备一个 result 列表，只在第一次遇到时 append。",
      "不要用 list(set(items))，它不保证保留原顺序。"
    ],
    "solution": "def unique_in_order(items):\n    seen = set()\n    result = []\n    for item in items:\n        if item not in seen:\n            seen.add(item)\n            result.append(item)\n    return result\n\nprint(unique_in_order([\"a\", \"b\", \"a\", \"c\", \"b\"]))\nprint(unique_in_order([]))\n",
    "mustCode": [
      "set",
      "append"
    ],
    "minLines": 7,
    "steps": [
      "seen 负责 O(1) 判断「这个元素出现过没有」，result 负责保序输出，两个容器分工不同。",
      "只有第一次遇到某元素时才同时写入两个容器，因此顺序被固定下来。",
      "list(set(items)) 虽然也能去重，但集合无序，输出顺序不稳定，不能表达「首次出现顺序」。",
      "空列表会直接返回 []，天然满足边界。"
    ],
    "pitfalls": [
      "用 list(set(items)) 交卷：去重对了，顺序却不受控。",
      "忘了 result.append，导致只记录不输出。"
    ],
    "acceptance": [
      "输入 [\"a\",\"b\",\"a\",\"c\",\"b\"] 输出 [\"a\",\"b\",\"c\"]。",
      "空列表返回 []，不报错。"
    ],
    "edge": "如果元素是不可哈希的类型（比如列表），放进 set 会直接 TypeError。想想真实数据里会不会出现这种情况。",
    "expected": "['a', 'b', 'c']\n[]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "['a', 'b', 'c']",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果元素是不可哈希的类型（比如列表），放进 set 会直接 TypeError。想想真实数据里会不会出现这种情况。"
        }
      ],
      "mustCode": [
        "set",
        "append"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x05",
    "level": 2,
    "title": "解析带脏数据的分数串",
    "background": "从表单或日志里拿到的分数经常是 \"80, 95, bad, , 70\" 这种：有空字段、有非数字。直接 float() 会崩，所以要逐个字段判断。",
    "goal": "提取合法数字，打印合法列表和平均分；非法字段跳过而不是让程序崩。",
    "knowledge": [
      "k05"
    ],
    "requirements": [
      "按逗号切分，去掉每个字段两端空白",
      "空字段直接跳过，无法转换的字段也跳过",
      "只捕获 ValueError，不要用裸 except",
      "打印合法分数列表和保留两位小数的平均分"
    ],
    "input": "raw = \"80, 95, bad, , 70\"",
    "hints": [
      "split(\",\") 之后每个字段先 strip()。",
      "if not text: continue 处理空字段。",
      "float() 失败抛的是 ValueError，只捕获它。"
    ],
    "solution": "raw = \"80, 95, bad, , 70\"\nscores = []\nfor part in raw.split(\",\"):\n    text = part.strip()\n    if not text:\n        continue\n    try:\n        scores.append(float(text))\n    except ValueError:\n        continue\n\nprint(\"合法分数:\", scores)\nif scores:\n    print(\"平均分:\", round(sum(scores) / len(scores), 2))\nelse:\n    print(\"平均分: 无有效数据\")\n",
    "mustCode": [
      "try",
      "except",
      "ValueError"
    ],
    "minLines": 10,
    "steps": [
      "split(\",\") 把一串文本切成字段，strip() 处理 \" 95\" 这类带空格的脏字段。",
      "空字符串会直接跳过，因为 float(\"\") 会抛 ValueError，没必要走异常流程。",
      "float(text) 转换失败说明这个字段不是数字，捕获 ValueError 后 continue。",
      "只捕获 ValueError 而不是裸 except，才不会把拼写错误等真 bug 一起吞掉。",
      "最后 round(..., 2) 让输出稳定，方便比对和阅读。"
    ],
    "pitfalls": [
      "直接 float(part) 不 try，遇到 \"bad\" 整个程序崩。",
      "使用裸 except，把 KeyboardInterrupt 和真 bug 一起吞掉。",
      "不判断 scores 为空就除，空列表会 ZeroDivisionError。"
    ],
    "acceptance": [
      "输出含 [80.0, 95.0, 70.0] 和平均分 81.67。",
      "全部字段非法时输出「平均分: 无有效数据」，不崩。"
    ],
    "edge": "把 raw 改成 \"abc, xyz\"，看看你的代码给出的结果是否仍然是「无有效数据」。",
    "expected": "合法分数: [80.0, 95.0, 70.0]\n平均分: 81.67",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "平均分: 81.67",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "把 raw 改成 \"abc, xyz\"，看看你的代码给出的结果是否仍然是「无有效数据」。"
        }
      ],
      "mustCode": [
        "try",
        "except",
        "ValueError"
      ],
      "forbidCode": [],
      "minLines": 10,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x06",
    "level": 2,
    "title": "写入并读回一个 CSV 风格的文本文件",
    "background": "程序算完要落盘，下次还能读回来。这里用最朴素的「姓名,分数」每行一条，把写、读、算三步串起来，顺便练习 with 和 encoding。",
    "goal": "把三条记录写进 scores.txt，再读回来算平均分。",
    "knowledge": [
      "k05"
    ],
    "requirements": [
      "用 with open(..., \"w\", encoding=\"utf-8\") 写入，每行「姓名,分数」",
      "用 with open(..., \"r\", encoding=\"utf-8\") 读回，strip 去掉换行",
      "把分数转成数值后算平均分，保留两位小数"
    ],
    "input": "records = [(\"Mia\", 88), (\"Noah\", 92), (\"Ava\", 80)]",
    "hints": [
      "写入时别忘了每行结尾加 \"\\n\"。",
      "读取时 line.strip().split(\",\") 最省事。",
      "读出来的分数是字符串，要先 float 再求和。"
    ],
    "solution": "records = [(\"Mia\", 88), (\"Noah\", 92), (\"Ava\", 80)]\n\nwith open(\"scores.txt\", \"w\", encoding=\"utf-8\") as file:\n    for name, score in records:\n        file.write(f\"{name},{score}\\n\")\n\nscores = []\nwith open(\"scores.txt\", \"r\", encoding=\"utf-8\") as file:\n    for line in file:\n        name, score_text = line.strip().split(\",\")\n        scores.append(float(score_text))\n\nprint(\"读回:\", scores)\nprint(\"平均分:\", round(sum(scores) / len(scores), 2))\n",
    "mustCode": [
      "with open",
      "encoding"
    ],
    "minLines": 10,
    "steps": [
      "with 保证文件出块自动关闭，异常时也不会漏关句柄。",
      "写模式 \"w\" 会覆盖同名文件，学习阶段无所谓，但要知道这一点。",
      "读回来的每行带换行符，先 strip 再 split，否则最后一列会带 \"\\n\"。",
      "CSV 里的分数是文本，float 转换后才能参与计算。"
    ],
    "pitfalls": [
      "不写 encoding，在中文环境下可能读写编码不一致。",
      "读的时候忘了 strip，float(\"88\\n\") 也能过但会留下隐患，split 之后更明显。",
      "把 with 缩进写错，导致文件提前关闭。"
    ],
    "acceptance": [
      "输出读回 [88.0, 92.0, 80.0]，平均分 86.67。",
      "scores.txt 里确实是三行「姓名,分数」。"
    ],
    "edge": "把记录里的分数改成 \"88分\" 这种字符串，读回时 float 会失败，想想清洗应该放在哪一步。",
    "expected": "读回: [88.0, 92.0, 80.0]\n平均分: 86.67",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "读回: [88.0, 92.0, 80.0]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "把记录里的分数改成 \"88分\" 这种字符串，读回时 float 会失败，想想清洗应该放在哪一步。"
        }
      ],
      "mustCode": [
        "with open",
        "encoding"
      ],
      "forbidCode": [],
      "minLines": 10,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x07",
    "level": 3,
    "title": "修掉可变默认参数的坑",
    "background": "def add_item(item, items=[]) 这种写法看起来方便，实际会让多次调用共享同一个列表，结果越积越多。这是 Python 最经典的陷阱之一。",
    "goal": "修好 add_item：默认调用每次都给新列表，传入列表时仍能继续追加。",
    "knowledge": [
      "k03"
    ],
    "requirements": [
      "默认值改用 None，在函数内部再创建新列表",
      "调用者传入列表时，要就地追加并返回该列表",
      "打印三次调用结果：不传、不传、传入已有列表"
    ],
    "input": "无输入，调用三次即可",
    "hints": [
      "默认参数在函数定义时只求值一次，列表是可变对象，会被复用。",
      "if items is None: items = [] 是标准写法。",
      "判断用 is None，不要用 == 或 if not items（空列表也会被判为假）。"
    ],
    "solution": "def add_item(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\n\nprint(\"第一次:\", add_item(\"apple\"))\nprint(\"第二次:\", add_item(\"pear\"))\n\nshopping = [\"milk\"]\nprint(\"传入列表:\", add_item(\"bread\", shopping))\n",
    "mustCode": [
      "None",
      "is None"
    ],
    "minLines": 8,
    "steps": [
      "默认参数表达式在 def 执行时求值一次，[] 被创建一次后就跟着函数对象，所有不传参的调用共用它。",
      "改用 None 后，默认值本身不可变；真正的新列表在每次调用时创建。",
      "if items is None 用身份判断，既清楚又不会把空列表误判。",
      "传入已有列表时，函数就地追加并返回，调用方拿到的是同一个对象。"
    ],
    "pitfalls": [
      "写成 items = items or []：调用者传空列表时会被替换成新列表，原来的对象反而没被修改。",
      "用 == None 而不是 is None。",
      "只改函数头，忘了里面还要真正创建列表。"
    ],
    "acceptance": [
      "两次不传参的调用结果互不影响（[apple] 与 [pear]）。",
      "传入 [\"milk\"] 时返回 [\"milk\", \"bread\"]。"
    ],
    "edge": "如果调用者传入的是元组，append 会失败。这种接口要不要主动报错，还是允许任何序列？",
    "expected": "第一次: ['apple']\n第二次: ['pear']\n传入列表: ['milk', 'bread']",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "第二次: ['pear']",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果调用者传入的是元组，append 会失败。这种接口要不要主动报错，还是允许任何序列？"
        }
      ],
      "mustCode": [
        "None",
        "is None"
      ],
      "forbidCode": [],
      "minLines": 8,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x08",
    "level": 3,
    "title": "按班级生成统计报表",
    "background": "一堆「班级,分数」记录，需要按班级汇总人数、平均分、最高分，并且输出顺序稳定——否则每次跑出来的报表顺序都不同，没法对比。",
    "goal": "写 class_report(rows)，返回按班级名排序的统计结果并打印。",
    "knowledge": [
      "k02"
    ],
    "requirements": [
      "用字典按班级分组，setdefault 或等价写法",
      "按班级名排序输出，平均分保留一位小数",
      "空输入返回空列表，不能报错"
    ],
    "input": "rows = [(\"A\", 80), (\"B\", 90), (\"A\", 100), (\"B\", 70), (\"A\", 90)]",
    "hints": [
      "grouped.setdefault(班级, []).append(分数) 一行搞定分组。",
      "sorted(grouped) 保证输出顺序确定。",
      "空输入时直接返回 []，不要让 max 在空列表上报错。"
    ],
    "solution": "rows = [(\"A\", 80), (\"B\", 90), (\"A\", 100), (\"B\", 70), (\"A\", 90)]\n\ndef class_report(rows):\n    grouped = {}\n    for class_name, score in rows:\n        grouped.setdefault(class_name, []).append(score)\n\n    report = []\n    for class_name in sorted(grouped):\n        scores = grouped[class_name]\n        report.append({\n            \"class\": class_name,\n            \"count\": len(scores),\n            \"average\": round(sum(scores) / len(scores), 1),\n            \"max\": max(scores),\n        })\n    return report\n\nfor item in class_report(rows):\n    print(item)\nprint(\"空输入:\", class_report([]))\n",
    "mustCode": [
      "setdefault",
      "sorted"
    ],
    "minLines": 12,
    "steps": [
      "setdefault 一次完成「取列表 / 没有就建列表」，比 if key in d 更紧凑。",
      "sorted(grouped) 对字典迭代得到的是键，排序后输出顺序固定。",
      "每个班独立计算 len / sum / max，互不影响。",
      "空输入时 grouped 为空，循环不执行，直接返回 []，天然处理边界。"
    ],
    "pitfalls": [
      "直接遍历字典而不排序，输出顺序依赖插入顺序，换个输入就变。",
      "对空列表调用 max 或除以 0。",
      "把平均分四舍五入成整数，丢掉精度。"
    ],
    "acceptance": [
      "A 班输出 count=3、average=90.0、max=100；B 班 count=2、average=80.0、max=90。",
      "空输入返回 []。"
    ],
    "edge": "如果某条记录的分数是 None，分组后 sum 会报错。你会在分组前清洗，还是在统计时跳过？",
    "expected": "{'class': 'A', 'count': 3, 'average': 90.0, 'max': 100}\n{'class': 'B', 'count': 2, 'average': 80.0, 'max': 90}\n空输入: []",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "空输入: []",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果某条记录的分数是 None，分组后 sum 会报错。你会在分组前清洗，还是在统计时跳过？"
        }
      ],
      "mustCode": [
        "setdefault",
        "sorted"
      ],
      "forbidCode": [],
      "minLines": 12,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x09",
    "level": 3,
    "title": "生成可复用的文字报表",
    "background": "数据清洗 + 排序 + 拼字符串三件事叠在一起，最容易被写成「能跑但没法复用」的一大坨。这题要求函数只返回字符串，不自己打印。",
    "goal": "make_report(records) 返回整份报表文本；无有效数据时返回 No valid scores。",
    "knowledge": [
      "k04",
      "k05"
    ],
    "requirements": [
      "姓名去空白，成绩转数字，空值和非法值跳过",
      "按分数从高到低排，同分按姓名升序",
      "函数返回字符串，不在函数内打印",
      "无有效成绩时返回 \"No valid scores\""
    ],
    "input": "[(\"Mia\", \"88\"), (\"Noah\", \"bad\"), (\"Ava\", \"95\"), (\"Liam\", \"\"), (\"Zoe\", \"77\")]",
    "hints": [
      "先清洗成 (姓名, 分数) 列表，再排序。",
      "sort(key=lambda item: (-item[1], item[0])) 一次搞定「分数降序、姓名升序」。",
      "用 \"\\n\".join(lines) 组装文本，比反复 += 更清晰。"
    ],
    "solution": "records = [(\"Mia\", \"88\"), (\"Noah\", \"bad\"), (\"Ava\", \"95\"), (\"Liam\", \"\"), (\"Zoe\", \"77\")]\n\ndef make_report(records):\n    valid = []\n    for name, score_text in records:\n        name = name.strip()\n        score_text = score_text.strip()\n        if not name or not score_text:\n            continue\n        try:\n            score = float(score_text)\n        except ValueError:\n            continue\n        valid.append((name, score))\n\n    if not valid:\n        return \"No valid scores\"\n\n    valid.sort(key=lambda item: (-item[1], item[0]))\n    lines = [\"Name | Score\"]\n    for name, score in valid:\n        lines.append(f\"{name} | {score:g}\")\n    return \"\\n\".join(lines)\n\nprint(make_report(records))\nprint(make_report([]))\n",
    "mustCode": [
      "sort",
      "join",
      "lambda"
    ],
    "minLines": 18,
    "steps": [
      "第一段做数据清洗：去空白、跳空值、try 转数字，把脏数据挡在外面。",
      "valid 为空时提前返回固定文案，避免后面排序和拼接出问题。",
      "key=(-分数, 姓名) 同时表达两个排序规则：分数降序靠负号，姓名升序靠默认比较。",
      "用 :g 格式化分数，88.0 会显示成 88，避免报表里出现多余小数。",
      "函数返回字符串而不是打印，调用方可以写文件、发邮件或直接测试。"
    ],
    "pitfalls": [
      "在函数里 print，调用方拿不到结果，也没法写测试。",
      "只按分数排序，同分时顺序不稳定。",
      "对空字符串直接 float，异常没被捕获。",
      "用裸 except 吞掉所有错误，包括写错的变量名。"
    ],
    "acceptance": [
      "输出首行是 Ava | 95，且不含 bad 和 Liam 这两条无效记录。",
      "make_report([]) 返回 No valid scores。"
    ],
    "edge": "如果两条记录同名同分，排序结果稳定吗？再想想「同分按姓名升序」是否已经覆盖这种情况。",
    "expected": "Name | Score\nAva | 95\nMia | 88\nZoe | 77\nNo valid scores",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "Ava | 95",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果两条记录同名同分，排序结果稳定吗？再想想「同分按姓名升序」是否已经覆盖这种情况。"
        }
      ],
      "mustCode": [
        "sort",
        "join",
        "lambda"
      ],
      "forbidCode": [],
      "minLines": 18,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  }
];
  items.forEach(function (x) { x.set = 'graded'; });
  t.tasks = (t.tasks || []).concat(items);
})();
