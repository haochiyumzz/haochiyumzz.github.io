// data/extra-debug-test.js —— 分级练习（简单 / 中等 / 困难各 3 题）
// 每题都带参考答案、分步讲解、常见错误和验收标准；题目按专题知识点挂接。
window.CONTENT = window.CONTENT || {};
(function () {
  var t = window.CONTENT["debug-test"];
  if (!t) { return; }
  var items = [
  {
    "id": "x01",
    "level": 1,
    "title": "修掉类型错误：字符串不能直接加 1",
    "background": "input() 拿到的永远是字符串，\"18\" + 1 会直接 TypeError。真实程序里要么立刻转类型，要么明确报错，不能靠运气。",
    "goal": "写 next_age(text)：能转整数就返回 +1，不能转就返回提示文案。",
    "knowledge": [
      "k01",
      "k07"
    ],
    "requirements": [
      "用 int() 转换，失败时捕获 ValueError",
      "成功返回 age + 1，失败返回「请输入整数」",
      "打印 \"18\" 和 \"abc\" 两次调用的结果"
    ],
    "input": "next_age(\"18\") 与 next_age(\"abc\")",
    "hints": [
      "int(\"18\") 得到 18，int(\"abc\") 抛 ValueError。",
      "只捕获 ValueError，别用裸 except。",
      "打印前缀固定为「18 岁下一年:」和「非法输入:」。"
    ],
    "solution": "def next_age(text):\n    try:\n        age = int(text)\n    except ValueError:\n        return \"请输入整数\"\n    return age + 1\n\nprint(\"18 岁下一年:\", next_age(\"18\"))\nprint(\"非法输入:\", next_age(\"abc\"))\n",
    "mustCode": [
      "int(",
      "except ValueError"
    ],
    "minLines": 7,
    "steps": [
      "input 和文件读到的内容都是字符串，参与数值运算前必须转换。",
      "int() 对 \"abc\" 抛 ValueError，这是可以预期的输入错误，应该捕获。",
      "返回值分开处理：正常路径给数字，异常路径给可读提示。",
      "只捕获 ValueError，别的错误（比如函数里写错变量名）仍然应该暴露。"
    ],
    "pitfalls": [
      "写成 \"18\" + 1 或 \"18\" + \"1\"，前者报错，后者得到 \"181\"。",
      "用裸 except 把所有错误都变成提示，真 bug 被藏起来。"
    ],
    "acceptance": [
      "输出 19 和「请输入整数」两条。",
      "没有使用裸 except。"
    ],
    "edge": "如果输入是 \"18.5\"，int 会失败。要不要接受小数？这属于需求边界。",
    "expected": "18 岁下一年: 19\n非法输入: 请输入整数",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "18 岁下一年: 19",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果输入是 \"18.5\"，int 会失败。要不要接受小数？这属于需求边界。"
        }
      ],
      "mustCode": [
        "int(",
        "except ValueError"
      ],
      "forbidCode": [],
      "minLines": 7,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x02",
    "level": 1,
    "title": "KeyError：用 get 给缺失键兜底",
    "background": "字典直接取不存在的键会抛 KeyError。配置项、可选字段这类「有就用、没有就给默认」的场景，应该用 get。",
    "goal": "让缺 email 的用户返回 unknown，有 email 的原样返回。",
    "knowledge": [
      "k01"
    ],
    "requirements": [
      "用 dict.get(key, default) 取 email",
      "分别打印缺失和存在两种情况"
    ],
    "input": "user = {\"name\": \"Mia\"}\nuser2 = {\"name\": \"Noah\", \"email\": \"noah@example.com\"}",
    "hints": [
      "get 的第二个参数是默认值。",
      "不要写 user[\"email\"] 再判断 None，顺序反了。"
    ],
    "solution": "user = {\"name\": \"Mia\", }\nuser2 = {\"name\": \"Noah\", \"email\": \"noah@example.com\"}\n\nprint(\"邮箱:\", user.get(\"email\", \"unknown\"))\nprint(\"邮箱:\", user2.get(\"email\", \"unknown\"))\n",
    "mustCode": [
      "get",
      "unknown"
    ],
    "minLines": 3,
    "steps": [
      "user[\"email\"] 在键不存在时直接抛 KeyError，后面的判断根本执行不到。",
      "get 在键缺失时返回默认值，不会抛异常。",
      "键存在时 get 返回真实值，行为与下标访问一致。"
    ],
    "pitfalls": [
      "先下标访问再判断 None，程序已经先崩了。",
      "默认值写成可变对象（如 []），又踩可变默认值的坑。"
    ],
    "acceptance": [
      "第一行输出 unknown，第二行输出真实邮箱。"
    ],
    "edge": "如果 email 存在但值是空字符串，get 会返回空字符串而不是 unknown。这是期望行为吗？",
    "expected": "邮箱: unknown\n邮箱: noah@example.com",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "邮箱: unknown",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果 email 存在但值是空字符串，get 会返回空字符串而不是 unknown。这是期望行为吗？"
        }
      ],
      "mustCode": [
        "get",
        "unknown"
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
    "title": "用 assert 检验函数结果",
    "background": "print 只能让你「看见」结果，assert 才能让程序「判定」结果。写测试的第一步，就是把人工检查换成断言。",
    "goal": "写 square(x)，用断言检查正数和负数两种输入。",
    "knowledge": [
      "k03"
    ],
    "requirements": [
      "square 返回 x 的平方",
      "对 4 和 -3 各写一条 assert",
      "全部通过后打印「两处断言都通过」"
    ],
    "input": "无输入",
    "hints": [
      "平方用 x * x 或 x ** 2。",
      "负数平方应该是正数，用来验证符号处理。"
    ],
    "solution": "def square(x):\n    return x * x\n\nassert square(4) == 16\nassert square(-3) == 9\nprint(\"两处断言都通过\")\n",
    "mustCode": [
      "assert"
    ],
    "minLines": 4,
    "steps": [
      "assert 后面跟一个布尔表达式，为 False 时抛 AssertionError。",
      "测正数和负数，能发现「只对正数正确」的实现。",
      "打印最后一行只是给人看的确认，真正的判定是两条断言。"
    ],
    "pitfalls": [
      "只 print 结果不写断言，等于没测。",
      "只测一种输入，漏掉符号问题。"
    ],
    "acceptance": [
      "两条断言存在且通过，最后一行输出「两处断言都通过」。"
    ],
    "edge": "如果 square 返回 x ** 2 但类型是字符串会怎样？断言能抓住，但错误信息不够直观。",
    "expected": "两处断言都通过",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "两处断言都通过",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果 square 返回 x ** 2 但类型是字符串会怎样？断言能抓住，但错误信息不够直观。"
        }
      ],
      "mustCode": [
        "assert"
      ],
      "forbidCode": [],
      "minLines": 4,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x04",
    "level": 2,
    "title": "给 average 写三个测试",
    "background": "一个函数至少要有三类测试：正常输入、单元素、空输入。只测正常情况，等于没测边界。",
    "goal": "实现 average，并用三条断言覆盖多元素、单元素、空列表。",
    "knowledge": [
      "k04"
    ],
    "requirements": [
      "空列表返回 None，非空返回平均值",
      "三条断言分别覆盖三类输入",
      "全部通过后打印「3 个测试通过」"
    ],
    "input": "average([2, 4])、average([5])、average([])",
    "hints": [
      "空列表要先返回 None，避免除零。",
      "断言空列表用 is None，不要用 == 。"
    ],
    "solution": "def average(values):\n    if not values:\n        return None\n    return sum(values) / len(values)\n\nassert average([2, 4]) == 3\nassert average([5]) == 5\nassert average([]) is None\nprint(\"3 个测试通过\")\n",
    "mustCode": [
      "assert",
      "is None"
    ],
    "minLines": 7,
    "steps": [
      "多元素测的是算法本身：sum / len。",
      "单元素是容易被忽略的边界，能暴露初始化错误。",
      "空列表测的是「有没有提前返回」，直接关系到会不会崩。",
      "is None 是身份比较，比 == None 更规范。"
    ],
    "pitfalls": [
      "只测正常输入。",
      "把空列表的期望写成 0，掩盖了需求。"
    ],
    "acceptance": [
      "三条断言都在，全部通过并打印第 4 行。"
    ],
    "edge": "如果输入是 [0, 0]，平均是 0，和空列表返回的 None 如何区分？调用方需要清楚这个约定。",
    "expected": "3 个测试通过",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "3 个测试通过",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果输入是 [0, 0]，平均是 0，和空列表返回的 None 如何区分？调用方需要清楚这个约定。"
        }
      ],
      "mustCode": [
        "assert",
        "is None"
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
    "title": "把裸 except 收窄成 ValueError",
    "background": "except: 会捕获一切，包括 KeyboardInterrupt 和拼错的变量名。宽泛异常让 bug 变成「静默返回默认值」，最难排查。",
    "goal": "改 to_int：只有转换失败才返回 None，其他错误要暴露出来。",
    "knowledge": [
      "k07"
    ],
    "requirements": [
      "只用 except ValueError",
      "成功返回整数，失败返回 None",
      "打印 12、\"bad\"、\"3.5\" 三种输入的结果"
    ],
    "input": "to_int(\"12\")、to_int(\"bad\")、to_int(\"3.5\")",
    "hints": [
      "int(\"3.5\") 也会抛 ValueError，这正好说明阈值。",
      "别用 except Exception，它同样过宽。"
    ],
    "solution": "def to_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None\n\nprint(\"12 ->\", to_int(\"12\"))\nprint(\"bad ->\", to_int(\"bad\"))\nprint(\"3.5 ->\", to_int(\"3.5\"))\n",
    "mustCode": [
      "except ValueError"
    ],
    "minLines": 6,
    "steps": [
      "int 转换失败的唯一常见原因就是格式不对，抛的是 ValueError。",
      "指定异常类型后，其他异常（TypeError、NameError）会继续向上冒泡，方便定位。",
      "\"3.5\" 不是合法整数格式，同样返回 None——这正是我们要的行为。"
    ],
    "pitfalls": [
      "保留裸 except，把内存错误、键盘中断都吞掉。",
      "用 except Exception 兜底，仍然过宽。"
    ],
    "acceptance": [
      "输出 12、None、None 三行。",
      "代码里没有裸 except。"
    ],
    "edge": "如果业务希望 \"3.5\" 被截断成 3，那 int(float(text)) 更合适——需求不同，实现就不同。",
    "expected": "12 -> 12\nbad -> None\n3.5 -> None",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "bad -> None",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果业务希望 \"3.5\" 被截断成 3，那 int(float(text)) 更合适——需求不同，实现就不同。"
        }
      ],
      "mustCode": [
        "except ValueError"
      ],
      "forbidCode": [],
      "minLines": 6,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x06",
    "level": 2,
    "title": "给 clamp 写四类测试",
    "background": "限制取值范围的 clamp 函数看似简单，但上界、下界、范围内、非法参数四种情况都必须覆盖，否则很容易在边界上出错。",
    "goal": "实现 clamp(value, low, high)，并测四种情况。",
    "knowledge": [
      "k03",
      "k04"
    ],
    "requirements": [
      "low > high 时抛 ValueError",
      "范围内、低于下界、高于上界三种输入都要测",
      "非法范围用 try/except 断言，没抛异常要主动失败"
    ],
    "input": "clamp 的多次调用",
    "hints": [
      "return max(low, min(value, high)) 两行就能实现核心逻辑。",
      "用 else 分支 raise AssertionError 表示「本该抛异常却没抛」。"
    ],
    "solution": "def clamp(value, low, high):\n    if low > high:\n        raise ValueError(\"low must be <= high\")\n    return max(low, min(value, high))\n\nassert clamp(5, 0, 10) == 5\nassert clamp(-2, 0, 10) == 0\nassert clamp(12, 0, 10) == 10\nprint(\"范围内 / 下界 / 上界 三种情况通过\")\n\ntry:\n    clamp(5, 10, 0)\nexcept ValueError:\n    print(\"非法范围抛出了 ValueError\")\nelse:\n    raise AssertionError(\"Expected ValueError\")\n",
    "mustCode": [
      "ValueError",
      "assert"
    ],
    "minLines": 12,
    "steps": [
      "min(value, high) 先把值压到上界以下，max(low, ...) 再抬到下界以上，两步搞定夹逼。",
      "low > high 是参数本身矛盾，属于调用方错误，用 ValueError 最合适。",
      "try/except/else 三件套：没抛异常就走 else，主动失败，避免「假通过」。",
      "边界值 0 和 10 必须测，因为 <= 和 < 的差别只在这些点上暴露。"
    ],
    "pitfalls": [
      "不校验 low <= high，结果返回一个含糊值。",
      "只测范围内，上下界不测。"
    ],
    "acceptance": [
      "三种正常情况通过，非法范围抛出 ValueError 并打印。"
    ],
    "edge": "如果 value 是 None，min 会 TypeError。要不要在函数开头显式校验？",
    "expected": "范围内 / 下界 / 上界 三种情况通过\n非法范围抛出了 ValueError",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "非法范围抛出了 ValueError",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果 value 是 None，min 会 TypeError。要不要在函数开头显式校验？"
        }
      ],
      "mustCode": [
        "ValueError",
        "assert"
      ],
      "forbidCode": [],
      "minLines": 12,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x07",
    "level": 3,
    "title": "读 traceback：修掉 off-by-one",
    "background": "IndexError 的报错会告诉你「索引几越界」。看到 range(len(x) + 1) 这种写法，基本就是差一错误。修的时候别用 try 把它包起来，那是掩盖。",
    "goal": "修复 total(values) 的索引越界，并说明原因。",
    "knowledge": [
      "k01",
      "k02"
    ],
    "requirements": [
      "改成遍历元素或 range(len(values))",
      "不能靠 try/except 吞掉 IndexError",
      "打印空列表和三元素列表的结果"
    ],
    "input": "values = [1, 2, 3]",
    "hints": [
      "range(len(values)) 才是合法索引范围。",
      "更推荐 for value in values 直接遍历元素。"
    ],
    "solution": "def total(values):\n    result = 0\n    for value in values:\n        result += value\n    return result\n\nprint(\"空列表:\", total([]))\nprint(\"三元素:\", total([1, 2, 3]))\n",
    "mustCode": [
      "total"
    ],
    "minLines": 6,
    "steps": [
      "长度为 3 的列表合法索引是 0、1、2；range(4) 会产生 3，越界。",
      "直接遍历元素，根本不需要下标，也就不会越界。",
      "空列表时循环不执行，result 保持 0，这是合理结果。",
      "用 try/except 吞掉 IndexError 只是让错误消失，求和的逻辑仍然是错的。"
    ],
    "pitfalls": [
      "加 +1 却不知道为什么要加。",
      "用 try 包住整个循环，掩盖逻辑错误。"
    ],
    "acceptance": [
      "输出空列表 0、三元素 6，且没有用 IndexError 兜底。"
    ],
    "edge": "如果值是字符串数字，result += \"3\" 会变成字符串拼接。类型检查要在哪一层做？",
    "expected": "空列表: 0\n三元素: 6",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "三元素: 6",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果值是字符串数字，result += \"3\" 会变成字符串拼接。类型检查要在哪一层做？"
        }
      ],
      "mustCode": [
        "total"
      ],
      "forbidCode": [],
      "minLines": 6,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x08",
    "level": 3,
    "title": "连续空格导致 split 出错",
    "background": "text.split(\" \") 按单个空格切，连续空格会切出空字符串；空字符串长度为 0，统计结果就多了一项。正确做法是用不带参数的 split()。",
    "goal": "修复 word_lengths，让连续空格和首尾空格都不影响结果。",
    "knowledge": [
      "k06"
    ],
    "requirements": [
      "用 split() 而不是 split(\" \")",
      "三种输入都要打印：正常、连续空格、空字符串"
    ],
    "input": "\"hello world\"、\"  hello   world  \"、\"\"",
    "hints": [
      "不带参数的 split() 按任意空白切分，并自动忽略首尾。",
      "空字符串 split 后是 []，长度自然为 0。"
    ],
    "solution": "def word_lengths(text):\n    words = text.split()\n    return [len(word) for word in words]\n\nprint(word_lengths(\"hello world\"))\nprint(word_lengths(\"  hello   world  \"))\nprint(word_lengths(\"\"))\n",
    "mustCode": [
      "split()"
    ],
    "minLines": 4,
    "steps": [
      "split(\" \") 按字面空格切，\"a  b\" 会切出 [\"a\", \"\", \"b\"]。",
      "split() 不传参数时按任意连续空白切分，并丢弃首尾空白。",
      "空字符串调用 split() 返回 []，列表推导结果也是 []，不需要特判。"
    ],
    "pitfalls": [
      "继续用 split(\" \") 再用 if word 过滤，多绕一步。",
      "忘了测空字符串。"
    ],
    "acceptance": [
      "输出 [5, 5]、[5, 5]、[] 三行。"
    ],
    "edge": "如果文本里有全角空格（中文输入法常见），split() 会不会切？动手验证一下。",
    "expected": "[5, 5]\n[5, 5]\n[]",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "[5, 5]",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果文本里有全角空格（中文输入法常见），split() 会不会切？动手验证一下。"
        }
      ],
      "mustCode": [
        "split()"
      ],
      "forbidCode": [],
      "minLines": 4,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x09",
    "level": 3,
    "title": "拆成两个函数，各自可测",
    "background": "一个函数既算单条又算汇总，出错时根本分不清是哪一步。拆开之后，单条计算可以单独测，汇总只负责循环累加。",
    "goal": "实现 line_total 与 order_total，并覆盖正常、空、非法三类测试。",
    "knowledge": [
      "k04",
      "k06"
    ],
    "requirements": [
      "line_total 校验数量为整数且非负、价格非负",
      "order_total 用 sum 汇总，空列表返回 0",
      "三条断言覆盖正常总额、空订单、负数数量抛 ValueError",
      "打印订单总额和「负数数量被拦下: True」"
    ],
    "input": "orders = [{\"item\": \"Book\", \"quantity\": 2, \"price\": 12.5}, {\"item\": \"Pen\", \"quantity\": 3, \"price\": 1.5}]",
    "hints": [
      "isinstance(True, int) 是 True，所以 bool 要单独排除。",
      "sum(生成器) 比手写循环更简洁。"
    ],
    "solution": "def line_total(order):\n    quantity = order[\"quantity\"]\n    price = order[\"price\"]\n    if not isinstance(quantity, int) or isinstance(quantity, bool):\n        raise TypeError(\"quantity must be an integer\")\n    if quantity < 0:\n        raise ValueError(\"quantity must be non-negative\")\n    if price < 0:\n        raise ValueError(\"price must be non-negative\")\n    return quantity * price\n\ndef order_total(orders):\n    return sum(line_total(order) for order in orders)\n\norders = [\n    {\"item\": \"Book\", \"quantity\": 2, \"price\": 12.5},\n    {\"item\": \"Pen\", \"quantity\": 3, \"price\": 1.5},\n]\n\nassert line_total(orders[0]) == 25.0\nassert order_total(orders) == 29.5\nassert order_total([]) == 0\nprint(\"订单总额:\", order_total(orders))\n\ntry:\n    line_total({\"item\": \"Book\", \"quantity\": -1, \"price\": 12.5})\nexcept ValueError:\n    print(\"负数数量被拦下: True\")\n",
    "mustCode": [
      "isinstance",
      "raise"
    ],
    "minLines": 15,
    "steps": [
      "line_total 只负责一条订单，输入校验放在这里，职责最清楚。",
      "bool 是 int 的子类，True 会被当成 1，所以要显式排除。",
      "order_total 用生成器表达式加 sum，空列表自然得到 0。",
      "负数金额属于业务约束，用 ValueError 表达比直接算负数更清楚。"
    ],
    "pitfalls": [
      "不校验类型，quantity=\"2\" 会算出字符串重复。",
      "只测总额，出错时无法定位是单条还是汇总。"
    ],
    "acceptance": [
      "订单总额 29.5，负数数量被拦下。",
      "三条断言都在且通过。"
    ],
    "edge": "如果价格是 Decimal 而不是 float，25.0 的相等断言还成立吗？浮点比较要用容差。",
    "expected": "订单总额: 29.5\n负数数量被拦下: True",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "订单总额: 29.5",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果价格是 Decimal 而不是 float，25.0 的相等断言还成立吗？浮点比较要用容差。"
        }
      ],
      "mustCode": [
        "isinstance",
        "raise"
      ],
      "forbidCode": [],
      "minLines": 15,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  }
];
  items.forEach(function (x) { x.set = 'graded'; });
  t.tasks = (t.tasks || []).concat(items);
})();
