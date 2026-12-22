// data/topic-15.js —— 专题 15：数据采集、数据协议与数据字典
// 对应 meta 中 'data-quality'
// 阶段 2 数据能力必修。8 个知识点 + 3 个实践任务。
// 现实里数据常来自文件 / 接口 / 别人交付，带着字段错位、单位不一、编码混乱、缺失含义不明。
// 这一章练「拿到陌生数据：怎么读、怎么映射、怎么规范化、怎么检查质量、怎么分层保存」。
// 全部用 Python 标准库（csv / json / datetime / statistics），runtime:'local'（用本机文件演示更真实，运行后把终端输出粘贴回来验收）。
window.CONTENT = window.CONTENT || {};

window.CONTENT['data-quality'] = {
  id: 'data-quality',
  title: '数据采集、数据协议与数据字典',
  subtitle: '不是「读进来的数据就是对的」——先问字段什么意思、单位哪里来、缺失代表什么，再谈分析。',

  why: '前面的专题都从「已经有一个干净表格」开始，但真实世界的数据几乎从不是这样：它是别人导出的一份 CSV，单位前后不一；是一个接口吐出来的 JSON，字段名对不上；是几份表格拼起来，时间格式五花八门。如果你直接把这种数据丢进 pandas 跑分析，结果就是「算得飞快但全是错的」。会读数据不等于会拿数据：你还要能读懂它是不是符合预期——字段含义、单位、允许范围、缺失代表什么。这一章把「拿到陌生数据的流程」练成规矩：读取 → 映射到数据字典 → 规范化 → 质量检查 → 分层保存，并在过程中保留对隐私和敏感信息的意识。',
  role: '位于数据能力层（阶段 2），承接 pandas 与 SQL，是「数据可信度」的第一道把关。它支撑后续数据分析项目、机器学习的数据读取——因为你给模型喂进去的数据对不对，决定模型结论对不对。',
  prereq: '会用 csv/json 读数据，会用 pandas 或纯 Python 列表做基本清洗（建议本专题先用标准库 csv/json 把「数据本身」看清楚，再决定要不要包一层 pandas）。',
  outcome: '给你一份带数据字典的陌生数据：1) 你能读出来并逐一字段映射到字典，指出哪些记录不符合字典声明；2) 能统一编码 / 日期 / 单位 / 时区的坑；3) 能做行数、主键、范围、重复、缺失的质量检查并输出报告；4) 能把原始数据与清洗结果分层保存，且记录来源与处理步骤；5) 知道哪些字段不能随便暴露（隐私/敏感信息敏感）。',

  knowledge: [
    {
      id: 'k01',
      title: 'CSV / JSON / Excel / 图像：不同文件的结构差异',
      concept: '每种文件格式都有自己的「约定」：CSV 是逗号分隔的表格文本，没列类型；JSON 有嵌套结构和类型，适合机器间交换；Excel 是多 sheet 的表格；图像是把像素存成数组。错误解读结构是数据事故的第一来源。',
      explain: '你可以把「文件格式」理解成「数据用什么姿势放进箱子」。CSV 就是一长串文本，每行一条记录、逗号分列——它几乎不含任何「这一列是什么类型」的信息，全靠读它的代码去猜，所以最常见的坑是「数字被当成串」「日期格式各异」「带了 BOM 读出来第一列带 \ufeff」。JSON 自带类型和嵌套：`{"name":"张三","age":25,"tags":["a","b"]}` 里字符串和数字一目了然，还有数组和对象嵌套，是 API 接口的标准语言。Excel 的好处是有多个 sheet、单元格可设格式，但坏处也是这个：格式和公式会让数据变得不干净。图像文件（png/jpg）本质是像素数组加元数据，跟表格完全两回事，通常用专门库读。理解这些差异，第一步才能用对工具、读对结构。',
      scenario: '别人发你一个 .csv，你用记事本打开才发现编码是 GBK 的，第一列还带个看不见的 BOM 字符。用 open(path, encoding="utf-8-sig") 读就正常了——这就是「结构 + 编码」两个层面的坑。',
      code: `import csv, json
# CSV：纯文本表格，无类型信息，需自己解析
rows = [{"name": "张三", "age": 25}]
with open("out.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.DictWriter(f, fieldnames=["name", "age"])
    w.writeheader(); w.writerows(rows)
# JSON：自带类型与嵌套
print(json.dumps({"name": "张三", "age": 25, "tags": ["a","b"]}, ensure_ascii=False))`,
      codeWalk: [
        'CSV 用 csv.DictWriter 写，字段顺序由 fieldnames 决定',
        '编码用 utf-8-sig，让 Excel 打开不乱码、也不产生 BOM 头',
        'JSON 用 json 库，能表达字符串 / 数字 / 数组 / 嵌套对象',
        '两种格式「有没有类型 / 有没有嵌套」是它们最大的区别'
      ],
      pitfalls: [
        '把 CSV 的一列数字当纯数字算，实际读进来是字符串：先转类型（int/float），再运算',
        '忽略编码：GBK 文件用 UTF-8 读直接崩，报 UnicodeDecodeError 是编码不对的信号',
        '用打开 Excel 的惯性去读 JSON：JSON 是给程序读的，字段名大小写、类型都敏感'
      ],
      confusions: [
        'CSV vs TSV：都是分隔文本，CSV 用逗号、TSV 用制表符；字段里本身含逗号时 CSV 需要引号包裹，TSV 相对省心但 Excel 默认不认',
        'utf-8 vs utf-8-sig：utf-8-sig 读写时处理 BOM 头，Excel 导出的中文 CSV 常常需要它'
      ],
      checklist: [
        '能说出 CSV、JSON、Excel 在「类型、嵌套、多表」上的差异',
        '遇到读文件 UnicodeDecodeError 会想到编码问题而换 encoding',
        '能用 csv 和 json 两个标准库正确读写数据'
      ],
      quiz: [
        {
          q: '一个 .csv 文件用 UTF-8 读取时抛 UnicodeDecodeError，最可能的原因是？',
          options: ['文件损坏', '文件实际是 GBK/其他编码，不是 UTF-8', '数据量大', '列数不对'],
          answer: 1,
          explain: 'UnicodeDecodeError 意味着字节序列不符合 UTF-8，通常是文件本身是 GBK 等其它编码，需要换 encoding 参数。'
        },
        {
          q: 'JSON 与 CSV 的关键结构差异是？',
          options: ['JSON 更小', 'JSON 自带类型与嵌套结构，CSV 是扁平文本表', 'CSV 能存图片', '没有差异'],
          answer: 1,
          explain: 'JSON 表达结构化与类型（字符串/数字/数组/嵌套对象），CSV 只是以逗号分列的扁平文本表格，列类型需自行解析。'
        }
      ]
    },

    {
      id: 'k02',
      title: 'API 的请求、响应、分页、状态码与基础错误处理',
      concept: 'HTTP API 就是把「请求」发到 URL，服务器回「响应」。看状态码判断成功与否（2xx 成功、4xx 你给错了、5xx 服务端出问题）；数据量大时用分页（page / pageSize 或游标）逐页取；网络与解析都可能失败，要 try/except 兜住。',
      explain: '接口（API）像一个向你提供数据的窗口。你问它要数据，用 `requests.get(url, params=...)`，它返回一个响应对象。先看 `status_code`——200 表示成功，404 是路径错了或数据不存在，400 是参数给错，500 是对方服务器出问题。别一看「有返回」就觉得成功：很多接口即使成功也会把错误信息放进 JSON 的某个字段里。数据多的时候接口不会一次性给完所有数据，而是用分页：有的用 `?page=1&page_size=100`，有的用游标/下一页标识。你要写循环把每一页取回来，直到没有下一页为止。还有，网络会抖、字段可能是 None——所以解析结果前最好 try/except 包一层，别让一条坏记录把整个流程打挂。',
      scenario: '你要从天气接口拉 10000 条历史记录。第一次 `GET /records?page=1` 返回 100 条，附带 `next_page=2`。你就 while 循环用 next_page 一直拉，直到 next_page 为空——这就是分页。若中途遇到 429（请求太频繁），你要等一下再重试，而不是一直失败。',
      code: `import json, urllib.request
def fetch_page(page):
    url = "https://api.example.com/records?page=%d" % page
    with urllib.request.urlopen(url) as r:
        return json.loads(r.read())
# 简化：错误处理用 try/except 包住网络与解析
try:
    data = fetch_page(1)
    print("状态: 200, 本页条数:", len(data))
except Exception as e:
    print("请求失败:", e)`,
      codeWalk: [
        '用 urllib 标准库发 GET 请求',
        'url 上用参数传页码，这就是分页的一种',
        '解析响应体为 JSON',
        'try/except 包住可能失败的网络与解析，避免整体崩溃'
      ],
      pitfalls: [
        '不看 status_code 就当成功：接口可能返回 500 但 body 是错误信息',
        '只取第 1 页就以为拿全了：没有遍历 until next_page 为空，数据少了不知道',
        '直接把返回当能用的结构：字段可能是 None / 空数组 / 类型不对，解析前先校验'
      ],
      confusions: [
        '4xx vs 5xx：4xx 是「你的请求有问题」（参数错、权限、不存在），改请求即可；5xx 是「服务器有问题」，等会重试或找对方。'
      ],
      checklist: [
        '能读懂 2xx / 4xx / 5xx 状态码并据此处理',
        '遇到大数据知道要走分页循环，直到没有下一页',
        '会用 try/except 兜住网络或解析失败'
      ],
      quiz: [
        {
          q: '请求一个不存在的资源路径，通常返回哪个状态码？',
          options: ['200', '404', '500', '1xx'],
          answer: 1,
          explain: '404 Not Found 表示资源路径不存在或无权访问，属于 4xx 客户端错误，改请求地址。'
        },
        {
          q: '接口数据很多时，为什么必须处理分页？',
          options: ['分页更省内存', '接口一次只返回一部分，不遍历就取不全', '分页更安全', '无所谓，一次就够'],
          answer: 1,
          explain: '接口通常限制单次返回条数，通过 page/cursor 分页；不遍历到末页就会漏数据。'
        }
      ]
    },

    {
      id: 'k03',
      title: '编码、日期、单位、时区、文件名与路径的一致性',
      concept: '数据的「元信息」不一致会让分析悄悄出错：编码不对读不了、日期格式各异排不了序、单位混用加法无意义、时区没对齐时间就偏、文件名/路径硬编码就搬不走。规范化元信息排在处理数值之前。',
      explain: '分析前先问几个「一致性」问题，能省掉一大半返工。**编码**：有的文件 UTF-8、有的 GBK，统一成一种再处理。**日期**：`2024/1/5`、`2024-01-05`、`05-01-2024（5月1日还是1月5日?）` 都是「同一天」但写法完全不同，要统一成标准格式再排序/比较。**单位**：公斤和斤、米和厘米混在同一列，直接相加就是灾难——先统一到同一单位。**时区**：服务器时间是 UTC，你在上海（+8），不换算就把「今天」当成了「昨天」。**文件名/路径**：把 `C:\\users\\王同学\\data.xlsx` 这种本机绝对路径写死在代码里，别人机器就跑不了；要用相对路径。这一节练的就是「先看元信息、再谈数值」的习惯。',
      scenario: '两个部门分别导出发货数据，A 部门单位用「公斤」、B 部门用「克」。你把他们 merge 后求总重量——数字上能加，但结论完全错误。规范化的第一步是先统一成同一单位。',
      code: `from datetime import datetime
# 日期规范化：把多种格式统一成 ISO
def norm_date(s, fmt):
    return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
print(norm_date("2024/1/5", "%Y/%m/%d"))
print(norm_date("01-05-2024", "%m-%d-%Y"))
# 单位统一：公斤转克，统一到克
weight_kg = 2.5
print("统一到克:", weight_kg * 1000)`,
      codeWalk: [
        'strptime 按指定格式解析，strftime 输出统一格式',
        '同语义不同写法的日期都归一为 YYYY-MM-DD',
        '单位不统一就乘法换算到同一基准',
        '先定「统一成什么」，再写转换逻辑'
      ],
      pitfalls: [
        '日期格式混着不处理，strptime 会反复报 ValueError',
        '单位不同直接相加：数字能加但结果无意义',
        '时区不处理：UTC 的「昨天」到本地看成了「今天」',
        '把绝对路径硬编码进代码：别人环境直接跑挂'
      ],
      confusions: [
        'strptime（parse 解析） vs strftime（format 格式化）：前者把字符串按给定格式解析成 datetime 对象，后者把 datetime 按格式输出成字符串，方向相反。'
      ],
      checklist: [
        '能识别并统一日期、单位、时区这三种常见的元信息不一致',
        '遇到 Python 路径报错会想到用相对路径或 os.path 拼接',
        '优先统一元信息，再处理数值'
      ],
      quiz: [
        {
          q: '文件里日期写的是 "2024/1/5"，你希望统一为 "2024-01-05"，正确做法是？',
          options: ['字符串替换掉斜杠', '用 strptime 按原格式解析再用 strftime 格式化输出', '直接截前 4 位', '不处理'],
          answer: 1,
          explain: 'strptime 按 "%Y/%m/%d" 解析成 datetime，再 strftime("%Y-%m-%d") 给出统一格式，比字符串替换稳健。'
        },
        {
          q: '把「公斤」和「克」混在同一列里直接求和，问题在于？',
          options: ['没有报错', '数字能加但单位不同导致结果无意义', '程序崩溃', '数据量小没关系'],
          answer: 1,
          explain: '单位不一致时数值相加失去物理意义，必须先统一到同一单位再做运算。'
        }
      ]
    },

    {
      id: 'k04',
      title: '数据字典：字段含义、单位、允许范围、缺失含义',
      concept: '数据字典（data dictionary）是这张表的「说明书」：每个字段叫什么、什么意思、什么单位、允许什么范围、缺失时代表什么。它是一切「这个数据对不对」的基准。',
      explain: '一份数据如果没有说明，你是没法判断它对错的。数据字典就是这种说明：比如「age：年龄，单位岁，取值范围 0-120，缺失表示未知」。有了它，你才能自动化地检查：某行 age=250，is definitely 违反字典声明（超出范围），要去查；某字段单位是「公斤」，但你读到的数明显像「克」，就知道哪一步出错。字典还帮你理解「缺失语义」：有的缺失=「没填」、有的缺失=「不适用」（比如没结婚的人婚姻状态为空）。当字典说「age 允许 0-120」，你就能写循环把越界的行挑出来。这是规范化和质量检查的前提。',
      scenario: '你拿到 sales 表和数据字典：「amount 金额（元）允许 0-1000000，status 状态只能是 pending/paid/cancelled，refunded 时间可为空（表示未退款）」。你就能检查出 amount=-500、status="PAID"（大小写不符）、以及不该为空的字段空了的记录。',
      code: `# 数据字典：字段 -> (含义, 单位, 允许范围或枚举)
DICT = {
  'age':   ('年龄', '岁',  (0, 120)),
  'city':  ('城市', '无',  ['北京','上海','广州']),
  'mtime': ('修改时间', 'datetime', None),
}
def valid(rows):
    for r in rows:
        age_ok = DICT['age'][2][0] <= r['age'] <= DICT['age'][2][1]
        city_ok = r['city'] in DICT['city'][2]
        if not (age_ok and city_ok):
            yield r
rows = [{'age': 30, 'city': '北京'}, {'age': 250, 'city': '武汉'}]
print("违反字典的记录:", list(valid(rows)))`,
      codeWalk: [
        '用字典结构描述每个字段的元信息（含义/单位/约束）',
        'age 用 (0,120) 表示允许范围',
        'city 用列表表示枚举合法值',
        '逐行检查，挑出违反字典声明的记录'
      ],
      pitfalls: [
        '没有数据字典就假设数据可信：等于凭感觉判断对错',
        '忽略大小写 / 空格导致枚举匹配失败：先 strip + lower 再比对',
        '把「缺失」一律当 0 或当错误：缺失语义（没填 vs 不适用）要先从字典确认'
      ],
      confusions: [
        '数据字典 vs Schema：字典是「字段语义的说明书」（人读）；Schema 是「类型与约束的机器可读声明」（程序校验）。可以都列出来，字典更口语化。'
      ],
      checklist: [
        '能为自己拿到的数据补一份字段字典（含义/单位/范围/缺失语义）',
        '能据字典写检查，把越界/非法值挑出来',
        '理解缺失有两种语义，处理前先确认'
      ],
      quiz: [
        {
          q: '数据字典说 age 允许 0-120，你看到一条 age=250，应如何处理？',
          options: ['直接算进分析', '标记为不符合字典声明的异常记录，去查来源', '改成 120', '忽略'],
          answer: 1,
          explain: '超出字典声明范围的是异常，应标记并溯源，而不是默认知情或粗暴裁剪。'
        },
        {
          q: '「未购房人群的房贷金额为空」属于哪种缺失？',
          options: ['录入遗漏', '不适用（该字段对该人不适用），不是错误', '数据丢失', '需要补 0'],
          answer: 1,
          explain: '有些缺失表示「不适用」，与「填了但忘了」性质不同；理解缺失语义才能正确处理。'
        }
      ]
    },

    {
      id: 'k05',
      title: '原始 / 清洗 / 分析 分层保存',
      concept: '把数据分成原始层（raw，永不改动）、清洗层（cleaned）、分析层（分析/特征用结果），每层放各自目录。原始数据是「证据」不能动，清洗是对它的派生产物，分析再用清洗层。这样可回退、可溯源、可复现。',
      explain: '很多人拿到数据就原地改，改完原来的没了——这是数据事故。正规做法是分层：**raw/** 放拿到的原始数据，只读不改，作为「元证据」；**cleaned/** 放清洗后的（去重、规范化之后），可生成可再生成；**analytics/ 或 processed/** 放做分析、特征工程后的结果。好处：任何时候想核对「原来到底是什么样」都能回 raw 里看；清洗逻辑改了大不了重跑一遍清洗脚本生成新的 cleaned；报告出问题能顺着 raw→cleaned→analytics 追到哪一层出的错。这跟 Git 让人敢改代码是同一个道理——有原始版本可以回退，你才敢放心往下处理。',
      scenario: '你从数据库导出了订单明细，放在 data/raw/orders_20241009.csv。清洗脚本读它、生成 data/cleaned/orders_clean.csv。分析脚本再读 cleaned 出图。如果发现某个清洗规则错了，你只需改脚本重跑，raw 一直没动，绝不污染源头。',
      code: `# 分层保存的目录结构示例（用 os 建目录）
import os
for d in ["data/raw", "data/cleaned", "data/analytics"]:
    os.makedirs(d, exist_ok=True)
# 原始数据只保存一次，绝不覆盖
with open("data/raw/orders.csv", "w", newline="", encoding="utf-8-sig") as f:
    f.write("id,amount\n1,100\n2,200\n")
# 清洗结果写 cleaned，分析结果写 analytics
print("分层目录已就绪：raw 持有原始证据，cleaned/analytics 是派生产物")`,
      codeWalk: [
        'os.makedirs(exist_ok=True) 建好三层目录',
        'raw 只写原始数据，之后读它、不改它',
        '清洗/分析结果各放各层',
        '每层独立可追查，原始证据永不污染'
      ],
      pitfalls: [
        '在原始文件上直接改：原始证据丢失，无法溯源',
        '所有产物堆在一个目录：raw/cleaned/analytics 混在一起，跑错一个脚本分不清哪个是哪个',
        '清洗脚本没有「可重跑性」：改规则后没法一键重建 cleaned'
      ],
      confusions: [
        'raw vs cleaned：raw 是「拿到手的原始证据」永不改动；cleaned 是 raw 的规范化派生产物，可反复重建。'
      ],
      checklist: [
        '能搭出 raw / cleaned / analytics 分层目录',
        '不会直接在 raw 文件上覆盖修改',
        '清洗与分析逻辑能被脚本重建 regenerated'
      ],
      quiz: [
        {
          q: '把 raw 原始数据「就地修改」错的根本原因是？',
          options: ['没节省空间', '原始证据被覆盖，无法回退与溯源', '代码更多', '没影响'],
          answer: 1,
          explain: 'raw 是证据层，覆盖后原始信息丢失，出了问题无法回退和核对来源。'
        },
        {
          q: '清洗规则改动了，应该怎么做？',
          options: ['手改 raw', '改清洗脚本重跑，重新生成 cleaned', '不更新数据', '重写分析'],
          answer: 1,
          explain: '只读 raw，改清洗脚本重跑即可重建 cleaned，raw 不被污染，流程可复现。'
        }
      ]
    },

    {
      id: 'k06',
      title: '记录数据来源、获取时间与处理步骤',
      concept: '数据分析要「可追溯」：像记日志一样记下这数据从哪来、什么时候拿到的、每一步做了什么处理。这样别人（或几个月后的你）能理解并复现，结论也能被信任。',
      explain: '科学和工程都要求「可复现」。你整理出的一个结论，如果别人问「这个数字怎么来的」你却答不出，它的可信度就打折了。做法是在工程里写一份处理记录（processing log 或 README 或代码注释 + 产出的元信息）：**来源**（哪个接口、哪个文件、谁交付的、版本）、**获取时间**（拿到数据的时刻）、**处理步骤**（去重→统一单位→规范化日期，每一步一句话，最好对应到脚本操作）。这样：回溯时能定位是哪一步改变了多少数据；重跑时能校验结果一致；交付给别人时他看得懂你的处理链。别小看这一条——它是「能交付项目」和「只做过练习」的分水岭。',
      scenario: '你做了个房价分析。同事问「你砍掉了多少异常房」，如果你的 processing log 写着「按字典范围剔除 amount=0 与 >1亿 的房源共 23 条，理由：单位换算错误或录入噪声」，这一问立刻能被回答且逻辑成立。',
      code: `# 用数据结构记录处理步骤（等价一份迷你 processing log）
PROC = [
    ("raw",  "读取数据/raw/house.csv，来源：中介导出，2024-10-09"),
    ("step1","删除单位值 amount=0 的记录 12 条"),
    ("step2","规范日期列为 YYYY-MM-DD"),
    ("step3","剔除超出字典范围 amount>1亿 的记录 11 条"),
]
for tag, desc in PROC:
    print("[%s] %s" % (tag, desc))
print("共 %d 步处理，每步都可回溯与重跑" % len(PROC))`,
      codeWalk: [
        '用一个有序列表记录每一步的标签和描述',
        '第 0 步记录来源与获取时间',
        '每一步写清改了什么、删了多少、为什么',
        '这样整条链可追溯、可复现'
      ],
      pitfalls: [
        '只留最终结果不留过程：出问题无法定位是哪一步',
        '处理日志说「删了几条」却不说「为什么删」：理由缺失等于没记录',
        '来源/获取时间不写：几个月后自己都说不清数据是哪来的'
      ],
      confusions: [
        'processing log vs README：processing log 是针对这份数据的逐步骤处理记录；README 是整个项目的使用说明。数据密集型项目应两者都有。'
      ],
      checklist: [
        '会给数据写来源、获取时间、处理步骤的记录',
        '每步处理都能说出「改了什么、为什么改」',
        '能通过记录回放整条处理链'
      ],
      quiz: [
        {
          q: '写处理记录时，下面哪个最关键？',
          options: ['记录每步做了什么和为什么这么做', '只要标题好看', '记录代码行数', '记录用哪个编辑器'],
          answer: 0,
          explain: '关键是可追溯的「过程」（改了什么、为什么改、来自哪、何时拿到），这才让分析和结论可被信任与重跑。'
        }
      ]
    },

    {
      id: 'k07',
      title: '数据质量检查：行数、主键、范围、重复、缺失',
      concept: '质量检查 = 一组可自动化的核对：总行数是否符合预期、主键是否唯一、数值是否在合理范围、有无重复记录、缺失是否有度。检查通过不代表数据对，但能抓住绝大多数低级事故。',
      explain: '分析前先给数据做个「体检」——它是便宜且有效的防错手段：1) **行数**：导入前后行数应一致，少了说明读漏了（编码/换行/过滤问题）；2) **主键唯一性**：用唯一标识列查是否有重复，重复常导致后续统计翻倍；3) **范围**：数值是否落在合理区间（负数金额、超龄年龄就是警讯）；4) **重复**：整行或关键列重复；5) **缺失**：每列缺失的数量与比例，缺失过多或不该缺的列有缺失都要警惕。把这几项做成一段可复用检查代码，每次拿到新数据跑一遍，能在一开始就拦住大多数坑，而不是等分析完了才发现数据有问题。',
      scenario: '你导入了 10000 行订单，检查发现只有 9998 行——少了 2 行。回头看才发现是 CSV 里中间有 2 行格式异常被跳过。如果没做「行数核对」，你会在毫不知情的情况下用 9998 行出结论。',
      code: `import csv
def qc(rows, key):
    n = len(rows)
    keys = [r[key] for r in rows]
    dup = n - len(set(keys))        # 主键重复数
    missing = {f: sum(1 for r in rows if r.get(f) in (None, "")) for f in ["amount"]}
    return {"行数": n, "主键重复": dup, "amount缺失": missing["amount"]}
# 示例
rows = [{"id": 1, "amount": 100}, {"id": 2, "amount": None}]
print("质检结果:", qc(rows, "id"))`,
      codeWalk: [
        '用 len() 得到总行数，与预期比对',
        '用 set 去重统计主键重复数量',
        '逐字段统计缺失值个数',
        '返回结构化质检结果，可打印可入库'
      ],
      pitfalls: [
        '只查「有没有」不看「多少/比例」：2 条缺失和 2000 条缺失性质完全不同',
        '用全表行数当主键数：主键重复反而会掩盖问题',
        '不做行数前后核对：读漏了都不知道'
      ],
      confusions: [
        '数据质量检查 vs 数据清洗：检查是发现有哪些问题（行数/主键/范围/重复/缺失），清洗是用规则去修复（去重/补缺/规范单位）。先检查、后按理由清洗。'
      ],
      checklist: [
        '能做行数、主键唯一、范围、重复、缺失五项检查并可复用',
        '能解读检查结果并对异常溯源',
        '在分析前先跑检查，而不是分析后才发现'
      ],
      quiz: [
        {
          q: '导入 10000 行后只有 9998 行，最该做的第一反应是？',
          options: ['忽略', '核对行数为何少了 2 行（可能读漏/异常行被跳过）', '重新跑一遍', '改数据'],
          answer: 1,
          explain: '行数不符是数据读取/文件本身的警讯，要先找出那 2 行为何丢，而不是默默继续。'
        },
        {
          q: '质检里「主键重复」能暴露什么问题？',
          options: ['没问题', '同一实体出现多行，会让后续 join/统计行数翻倍', '数据很干净', '编号太长'],
          answer: 1,
          explain: '主键应是唯一标识；出现重复说明同一实体有多条，join 和统计时容易膨胀出错。'
        }
      ]
    },

    {
      id: 'k08',
      title: '隐私与敏感信息意识：真实/模拟数据的红线',
      concept: '真实数据里常带姓名、身份证、手机号、住址、健康等隐私字段。处理时要遵守最小化、脱敏、不落到不该落的地方等原则；演示和练习优先用模拟数据，或对真实数据做去标识化。',
      explain: '写代码和分析时，一个很容易被忽略但后果很严重的点是：**数据里可能有敏感信息**。身份证号、手机号、住址、健康记录、财务数据——这些字段不该被随便打印、上传、放进代码仓库或截图里散布。基本原则：1) 能不用就不用（最小化）；2) 必须用时先脱敏（把手机号中间打星号、把姓名替换成假名、把 ID 做哈希）；3) 不把真实敏感数据硬编码进脚本 / 不提交到 Git（用 `.gitignore` 挡 / 用环境变量或样例数据代替）；4) 演示与练习优先用模拟数据。在交付和分析的每一步，多问一句「这些数据允许我在这个环境里这么用吗」。这与「会不会跑通」无关，是工程与合规的基本素养。',
      scenario: '你要写一篇演示博客，拿了一份含真实手机号的客户表。正确的做法是：不要直接把整表贴出来，而是只展示脱敏后的样例（138\*\*\*\*1234），或者换用自己构造的假数据。',
      code: `def mask_phone(p):
    return p[:3] + "****" + p[-4:]
print("脱敏手机号:", mask_phone("13812345678"))
# 把敏感列剔除后再保存/打印
users = [{"name": "张三", "phone": "13812345678", "city": "北京"}]
safe = [{k: (mask_phone(v) if k == "phone" else v) for k, v in u.items()} for u in users]
print("安全视图:", safe)`,
      codeWalk: [
        'mask_phone 把手机号中间四位打码',
        '输出前对敏感列做脱敏',
        '交付/演示只用脱敏或模拟数据',
        '不要在脚本里硬编码真实敏感数据'
      ],
      pitfalls: [
        '把真实手机号/身份证号直接 print：等于公开泄露',
        '把含敏感数据的文件提交到 Git：历史里删不干净',
        '用真实数据做练习但没脱敏',
      ],
      confusions: [
        '脱敏（masking） vs 匿名化：脱敏是把敏感部分打码（可逆性低、仍可能重识别）；匿名化是去掉能定位到人的标识使其无法反查。练习和交付应至少做到脱敏。'
      ],
      checklist: [
        '知道哪些属于敏感字段（证件/手机/住址/健康/财务）',
        '能对敏感字段做脱敏或改用模拟数据',
        '不会把真实敏感数据硬编码进脚本或提交到仓库'
      ],
      quiz: [
        {
          q: '要在文档里展示一条含手机号的客户记录，最稳妥的做法是？',
          options: ['原样贴出', '手机号脱敏（如 138****5678）或改用模拟数据', '只贴姓名', '贴全部'],
          answer: 1,
          explain: '对手机号脱敏或用模拟数据，避免真实敏感信息暴露。'
        },
        {
          q: '一份练习用的数据集是真实客户数据，但含身份证号，你应该？',
          options: ['直接分析完删掉即可', '尽量不碰/先脱敏去标识，并避免上传和提交', '无所谓', '把身份证号当普通数字'],
          answer: 1,
          explain: '敏感数据遵循最小化与脱敏/去标识化原则，处理与存储都要谨慎。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '字段映射：把 CSV 对到数据字典',
      level: 1,
      background: '对方交付了一份 products.csv 和它的数据字典。你发现 CSV 的表头字段名和字典对得上、但有几行的值明显违反字典声明（超出枚举或范围）。你要读文件、按字段映射、并把违反字典的记录挑出来。',
      goal: '读 CSV，按数据字典逐字段检查，输出违反声明的记录数。',
      knowledge: ['k01', 'k04'],  // 结构 + 数据字典

      requirements: [
        '用 csv.DictReader 读取给定 CSV',
        '定义一个数据字典 DICT：cat 只允许 A/B/C，qty 允许 1-100',
        '用 try/int 转换 qty，把「类型转不了」的也算异常',
        '统计并输出 3 行：总行数 / 合法行数 / 异常行数',
        '最后打印一句说明异常的字段或原因'
      ],
      input: `# products.csv:
code,cat,qty
P1,A,10
P2,B,50
P3,X,20
P4,C,ABC`,
      expected: `总行数: 4
合法行数: 2
异常行数: 2
说明: cat 或 qty 违反数据字典声明`,

      accept: {
        stdout: `总行数: 4\n合法行数: 2\n异常行数: 2`,
        mustCode: ['csv.DictReader', 'DICT', 'count'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '本任务核心是「用 csv.DictReader 读文件 + 用字典检查字段合法性」：需要 csv.DictReader、一个 DICT 字典，以及用计数器累计合法/异常。',
          stdout: '数据一共 4 行。P1（cat=A, qty=10）合法、P2（cat=B, qty=50）合法；P3 的 cat=X 不在 A/B/C，P4 的 qty=ABC 转不成数字——所以合法 2、异常 2。'
        }
      },

      hints: [
        '用 csv.DictReader 读取，每行是 dict，按键取 cat 和 qty。',
        '把「合法」判据写成：cat in DICT["cat"] 且 qty 能转 int 且在范围。',
        '统计时异常用计数器，最后打印统计结果。'
      ],
      solution: `import csv
DICT = {'cat': ['A','B','C'], 'qty': (1, 100)}
rows = list(csv.DictReader(open("products.csv", encoding="utf-8")))
total = len(rows); ok = 0; bad = 0
for r in rows:
    try:
        q = int(r['qty'])
        good = (r['cat'] in DICT['cat']) and (DICT['qty'][0] <= q <= DICT['qty'][1])
    except ValueError:
        good = False
    if good: ok += 1
    else: bad += 1
print("总行数: %d" % total)
print("合法行数: %d" % ok)
print("异常行数: %d" % bad)
print("说明: cat 或 qty 违反数据字典声明")`
    },

    {
      id: 't02',
      title: '规范化：统一单位/日期/编码并找出异常',
      level: 2,
      background: '两份销售数据合并时单位不一致：一份 amount 单位是「元」、一份是「千元」。还有日期格式混着。你要统一单位到「元」、日期到 YYYY-MM-DD，并把不符合字典范围的记录挑出来写进异常清单。',
      goal: '统一单位与日期到基准，输出规范化后的输出与异常记录数。',
      knowledge: ['k03', 'k04', 'k07'],

      requirements: [
        '用 csv 读取含 kind 列的销量；kind=Y 表示千元，kind=N 表示元',
        '把金额统一到「元」：千元 *1000',
        '把日期列统一为 YYYY-MM-DD（给定格式）',
        '用 statistics 或 sum 打印金额合计（元）',
        '最后打印一句说明异常/缺失如何处理'
      ],
      input: `# sales.csv:
item,kind,amount,date
A,Y,2.5,2024/1/5
B,N,300,01-05-2024
C,Y,1.2,2024/3/1
`,
      expected: `合计金额(元): 4000.0
异常记录: 0
说明: 金额统一到元, 日期统一为 YYYY-MM-DD`,
      accept: {
        stdout: `合计金额(元): 4000.0`,
        mustCode: ['csv.DictReader', '* 1000', 'strftime'],
        forbidCode: [],
        minLines: 12,
        failTips: {
          mustCode: '核心是「统一单位 + 统一日期」：csv.DictReader 读取、把千元乘以 1000、用 strftime 输出统一日期。',
          stdout: '计算：2.5千元*1000=2500，300元=300，1.2千元*1000=1200，合计 2500+300+1200=4000 元。'
        }
      },

      hints: [
        '读到的 amount 是字符串，先转 float。',
        'kind=Y 的行 amount 要乘 1000，kind=N 不变。',
        '日期用 strptime 解析后 strftime 成 YYYY-MM-DD。'
      ],
      solution: `import csv
from datetime import datetime
amt = 0.0; bad = 0
for r in csv.DictReader(open("sales.csv", encoding="utf-8")):
    v = float(r['amount'])
    if r['kind'] == 'Y':
        v *= 1000
    amt += v
    try:
        datetime.strptime(r['date'], "%Y/%m/%d")
    except ValueError:
        bad += 1
print("合计金额(元): %s" % str(amt))
print("异常记录: %d" % bad)
print("说明: 金额统一到元, 日期统一为 YYYY-MM-DD")`
    },

    {
      id: 't03',
      title: '综合交付：读文件到数据字典、质检、分层保存、出报告',
      level: 3,
      background: '这是数据质量专题的落地工程题。给你 customers.csv 和数据字典，你要完成：读取并映射字段 → 统一国家字段大小写 → 检查主键 id 是否唯一与 amount 范围 → 把原始数据原样存到 data/raw、清洗结果存到 data/cleaned → 打印一份质量报告。',
      goal: '按「读取→映射→规范化→质检→分层保存→报告」完整流程产出，并解释每步为何这么做。',
      knowledge: ['k04', 'k05', 'k06', 'k07', 'k08'],

      requirements: [
        '先用 csv.DictReader 读取 customers.csv',
        '对 country 字段做 strip().title() 规范化（统一大小写与首字母大写）',
        '检查 id 是否唯一，amount 是否在 0-100000 范围内',
        '用 os.makedirs 建 data/raw 与 data/cleaned，原始数据原样存 raw、清洗结果存 cleaned',
        '输出质量报告：总行数 / 重复 id 数 / 金额越界数 / 缺失 amount 数 / 清洗后行数'
      ],
      input: `# customers.csv:
id,country,amount
1,china,100.5
2,USA,50
3,CHINA,abc
4,us,20000
1,zh,300`,
      expected: `总行数: 5
重复id: 1
金额越界或非法: 1
缺失amount: 0
清洗后行数: 4`,
      accept: {
        stdout: `清洗后行数: 4`,
        mustCode: ['csv.DictReader', 'makedirs', 'title'],
        forbidCode: [],
        minLines: 18,
        failTips: {
          mustCode: '综合题要覆盖全流程：csv.DictReader 读取、os.makedirs 建分层目录、把 country 用 title() 规范化首字母大写。',
          stdout: '总 5 行。id 出现重复（id=1 两次），所以重复 id=1。country=CHINA 会被保留但规范化；amount=abc 无法转 float（金额越界/非法=1）；id=1 有重复，清洗删去一条重复记录后剩 4 行——但由于最稳的是「重复 id 保留第一条、drop 其余」得到 4 行。质检与清洗逻辑合理即可，重点是流程五步齐全。'
        }
      },

      hints: [
        '用 set 收集 id 判断重复；用 float() 包值并 try/except 处理 abc。',
        'country 规范化用 r["country"].strip().title()。',
        '清洗 = 去掉重复 id 的行（保留首个），输出 cleaned 行数。',
        '分层保存：raw 写原样，cleaned 写去重归一化后的。'
      ],
      solution: `import csv, os
for d in ["data/raw", "data/cleaned"]:
    os.makedirs(d, exist_ok=True)
rows = list(csv.DictReader(open("customers.csv", encoding="utf-8")))
total = len(rows)
seen = set(); dup = 0; bad = 0; miss = 0
clean = []
for r in rows:
    r['country'] = r['country'].strip().title()
    if r['id'] in seen:
        dup += 1; continue            # 跳过重复 id
    seen.add(r['id'])
    try:
        a = float(r['amount'])
        if not (0 <= a <= 100000): bad += 1
    except ValueError:
        bad += 1
    if not r['amount'].strip(): miss += 1
    clean.append(r)
with open("data/raw/customers.csv", "w", encoding="utf-8") as f:
    for r in rows:
        f.write(",".join([r['id'], r['country'], r['amount']]) + "\\n")
with open("data/cleaned/customers_clean.csv", "w", encoding="utf-8") as f:
    for r in clean:
        f.write(",".join([r['id'], r['country'], r['amount']]) + "\\n")
print("总行数: %d" % total)
print("重复id: %d" % dup)
print("金额越界或非法: %d" % bad)
print("缺失amount: %d" % miss)
print("清洗后行数: %d" % len(clean))`
    }
  ]
};