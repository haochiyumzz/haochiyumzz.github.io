// data/topic-13.js —— 专题 13：SQL 与数据库基础
// 对应 meta 中 'sql'
// 7 个知识点 + 6 个实践任务。数据库是「数据常先存在数据库里」的真相。
// 浏览器里没有 SQLite 运行时，因此本题所有任务都用 runtime:'local'（本机 Python 内置 sqlite3 运行 + 粘贴输出）。
// 学习者在编辑器里写的 SQL 会用 mustCode 检查是否正确用到 SELECT / JOIN / GROUP BY 等关键词。
window.CONTENT = window.CONTENT || {};

window.CONTENT['sql'] = {
  id: 'sql',
  title: 'SQL 与数据库基础',
  subtitle: '数据常先存在数据库里，pandas 不该是读取一切的默认工具。学会把表查出来、聚合好、连接对。',

  why: '真实项目里，数据几乎从不会以「一个干净的 Excel」送到你手上——它们住在几十个相关的表里，要先按条件查、按维度聚、把散落的表连起来，才能变成能分析的结构。你当然可以把数据库导成 CSV 再喂给 pandas，但那样你不了解这堆表怎么来的、行数为什么会多、空值为什么长这样，等于放弃了对「数据是否正确」的第一道把关。会用 SQL，你才能在源头就验证数据是否可信，而不是把脏数据糊进 DataFrame 里。这一章练的是「查得对、聚得准、连得对」，并且每一步都要能解释为什么。',
  role: '位于数据能力层（阶段 2），承接 Python 与 NumPy，是 pandas 的「上游」。给 pandas 提供已经过滤、聚合、连接好的结果；后续数据分析项目与机器学习的数据读取都建立在这上面。',
  prereq: '会读基础 Python（了解列表、字典、循环即可）。不需要装额外库——用本机 Python 自带的 sqlite3。',
  outcome: '给你一套相关表：1) 你能用 SELECT / WHERE / ORDER BY / LIMIT 按条件取出正确子集；2) 会用 COUNT / SUM / AVG / GROUP BY / HAVING 做分组聚合；3) 会用 INNER / LEFT JOIN 把表连起来，并能预判 JOIN 前后行数变化、发现重复带来的行数膨胀；4) 会正确处理 NULL；5) 能解释每条查询「为什么要这么写」。',

  knowledge: [
    {
      id: 'k01',
      title: '表、行、列、主键、外键：数据库的最小心智模型',
      concept: '一张表 = 一组同结构记录：字段（列）定义「一件事有哪些属性」，行是每条具体记录；主键是唯一标识一行的一列或几列；外键指向另一张表的主键，用来表示「这一行归属那个实体」。',
      explain: '可以把数据库想象成「很多张相互引用的电子表格」。表头那行叫字段（列），每一行是一条实体（比如一位客户、一单订单）。主键（PRIMARY KEY）是最重要的约束：它保证这张表里每一行都有一个独一无二的标识，你靠它精确地指到某一行的。外键（FOREIGN KEY）是一列指向别的表主键的引用——比如 orders 表里有一列 cid 指向 customers 的主键，意思是「这单订单属于 cid 指向的那位客户」。理解这三者的关系，你才看得懂为什么数据不放在一张大表里：客户信息和订单信息更新频率不同，拆开才不会互相重复、互相污染。主键重复是后面「行数膨胀」问题的主要来源之一。',
      scenario: '你拿到一个 order 表，它里面有 customer_id 但没存客户姓名。客户姓名放在另一个 customer 表，用 customer_id 作为主键。你想看「北京客户都买了什么」，就必须先把两张表通过 customer_id 连起来——这就是 JOIN 的由来。',
      code: `CREATE TABLE customers(
  cid INTEGER PRIMARY KEY,
  name TEXT,
  city TEXT
);
CREATE TABLE orders(
  oid INTEGER PRIMARY KEY,
  cid INTEGER REFERENCES customers(cid),
  item TEXT,
  qty INTEGER
);`,
      codeWalk: [
        '第 1-5 行：建 customers 表，cid 是主键，每行唯一标识一位客户',
        '第 6 行：开始建 orders（订单）表',
        '第 8 行：oid 是订单的主键',
        '第 9 行：cid 这一列指向 customers 的主键——这就是外键，表示「这单属于谁」',
        '第 10-11 行：订单自身的业务字段'
      ],
      pitfalls: [
        '把主键当成随便的序号：主键必须唯一、示空。用业务值（如身份证号）做主键风险高——人会改名、号会变；用自增 id 更稳。',
        '看到重复的客户记录不觉得是问题：两个表里同一个客户出现两行，JOIN 时行数会翻倍（膨胀），后面专门有一题练这个。',
        '分不清主键和外键：主键在「本表内唯一标识」，外键是「指向别的表主键的一列」。同一个人可以在多张表里当主键或者被外键引用。'
      ],
      confusions: [
        '主键 vs 唯一索引：主键既是唯一又是「本表的身份」，一张表只能有一个主键、不能为 NULL；唯一约束只保证值不重复、可以为 NULL。',
        '外键 vs 简单的一列：只要一列名对得上就能 join，但不建外键约束也可以 join。外键是「约束/文档」，join 是「操作」——建了外键更不容易写错。'
      ],
      checklist: [
        '能在一张表里指出哪列是主键、为什么它能主键。',
        '能说出 orders.cid 是外键、它指向哪张表的哪个字段、描述什么关系。',
        '能判断「两张表为什么不该合成一张大表」。'
      ],
      quiz: [
        {
          q: '某订单表 orders 里有一列 customer_id 指向客户表的主键。customer_id 是 orders 的什么？',
          options: ['orders 的主键', '指向客户表的外键', '一个索引', '任意普通列'],
          answer: 1,
          explain: '它指向另一张表 customers 的主键，用来表示「这单属于哪位客户」，所以是外键。orders 自己的主键是 oid。'
        },
        {
          q: '主键（PRIMARY KEY）最关键的性质是？',
          options: ['值永远为正', '同一张表里每行的主键值唯一且不能为 NULL', '只能有一个字段', '自动隐藏不能查'],
          answer: 1,
          explain: '主键唯一标识每一行，且不允许 NULL。'
        }
      ]
    },

    {
      id: 'k02',
      title: 'SELECT / WHERE / ORDER BY / LIMIT：把一张表切成你要的子集',
      concept: 'SELECT 指定「要哪些列」，WHERE 指定「要哪些行」的过滤条件，ORDER BY 排序，LIMIT 限制返回多少行。SQL 先筛行再选列（逻辑顺序），返回的是一张新的结果表，不改动原表。',
      explain: 'SQL 查询像是「从整张表里捞一段出来」：SELECT 后面的列名决定宽（哪些字段），WHERE 的条件决定高（哪些行），ORDER BY 给你排序，LIMIT 切掉多余行。想一下逻辑执行顺序：先定表 → 按 WHERE 逐行过滤 → 再按 ORDER BY 排序 → 最后 LIMIT 截取。新手最容易搞混的是 `LIMIT` 和 `WHERE`：WHERE 决定「留谁」，LIMIT 决定「留几个」，先 WHERE 再 LIMIT。另一个常被忽略的点：只有加了 ORDER BY，LIMIT 的结果才是确定的——否则数据库返回的顺序不保证，你在不同时间可能拿到不同的前几条。',
      scenario: '你要给运营发「消费额最高的 3 个订单」，不是 SELECT * 全表再在 Python 里排——直接在库里 `ORDER BY price DESC LIMIT 3`，数据库替你排好用最少的网络量返回，数据还没离开库就筛好了。',
      code: `-- 找出单价最高的 2 个订单（价相同则按 oid 升序，保证顺序确定）
SELECT oid, item, price
FROM orders
WHERE qty >= 1
ORDER BY price DESC, oid
LIMIT 2;`,
      codeWalk: [
        '第 1 行：注释，不做运算',
        '第 2 行：SELECT 只挑 oid/item/price 三列，其余不返回',
        '第 3 行：FROM orders 指出从哪张表取',
        '第 4 行：WHERE qty >= 1 过滤行（这一步决定「留谁」）',
        '第 5 行：ORDER BY price DESC 按单价从高到低，price 相同再看 oid 保证稳定',
        '第 6 行：LIMIT 2 只取前 2 条'
      ],
      pitfalls: [
        '忘了 LIMIT / WHERE 时顺序不确定：排序只写一列、且该列有并列时，返回顺序不保证稳定。加上第二个排序列（如 oid）作为 tie-breaker。',
        '把 WHERE 和 HAVING 弄混：WHERE 过滤的是原表的行，不能引用聚合结果（如 COUNT）；聚合后的过滤要用 HAVING（下一知识点）。',
        'SELECT * 到处用：一次取全部字段，网络和内存都浪费。只选你真正需要的列。'
      ],
      confusions: [
        'WHERE 在 GROUP BY 之前、HAVING 在之后：WHERE 过滤的是参与分组的行，HAVING 过滤的是分组之后的结果。',
        '执行顺序 vs 书写顺序：SQL 通常写成 SELECT→FROM→WHERE→ORDER BY→LIMIT，数据库先 FROM 再 WHERE 再 SELECT 再 ORDER 再 LIMIT 地执行。'
      ],
      checklist: [
        '能写出拿到「满足条件的行 + 只选若干列 + 排序 + 限量」的完整查询。',
        '知道排序并列时为什么要加第二个排序列。',
        '知道 LIMIT 离开 ORDER BY 时结果不稳定。'
      ],
      quiz: [
        {
          q: '要在「总金额最低的 1 个订单」里取一条，下面哪句是对的？',
          options: ['SELECT ... LIMIT 1', 'SELECT ... ORDER BY price ASC LIMIT 1', 'SELECT ... WHERE LIMIT 1', 'SELECT ... HAVING LIMIT 1'],
          answer: 1,
          explain: '要先 ORDER BY price ASC（升序=最低在前）再 LIMIT 1。没有排序就 LIMIT，结果不确定。'
        },
        {
          q: 'WHERE 和 LIMIT 的关系是？',
          options: ['先 LIMIT 再 WHERE', '先 WHERE 过滤留谁，再 LIMIT 决定留几个', '两者等价', 'WHERE 只能用于数字'],
          answer: 1,
          explain: 'WHERE 决定「留哪些行」，LIMIT 决定「从中取几条」，顺序是先 WHERE 后 LIMIT。'
        }
      ]
    },

    {
      id: 'k03',
      title: 'COUNT / SUM / AVG / GROUP BY / HAVING：把行压成统计值',
      concept: 'GROUP BY 按指定列的取值把行分成若干组，再对每组套聚合函数（COUNT 数行数、SUM 求和、AVG 取平均）；HAVING 对这些「分组之后」的统计结果再过滤。没 GROUP BY 的聚合把整张表当一组。',
      explain: '聚合是把「很多行」折叠成「少而精的统计」。想一个场景：你有一年份的订单，想知道每个月卖了多少钱。GROUP BY 月份把 12 个月各分一组，SUM(金额) 把每一组里的钱加起来。几个关键点：1) 若 SELECT 里出现了其它列，应出现在 GROUP BY 里，否则结果随机；2) WHERE 在分组之前过滤行，HAVING 在分组之后过滤组——「月份消费额超过 1 万的月」这类条件必须写进 HAVING，因为它引用 SUM(金额)，WHERE 里没有这个可用；3) COUNT(*) 数行数，COUNT(col) 数 col 非空的个数，两者易混。聚合的价值是：分析要的是「按组汇总」，不是几千行原始记录。',
      scenario: '运营问「哪些城市的客户数量超过 2 个」。你不想先把全部客户拉出来在 pandas 里数——直接在库里 `GROUP BY city HAVING COUNT(*) > 2`，几毫秒拿回答案，数据量大也不卡。',
      code: `-- 每个城市订单里买了 >=2 次的客户计数，只留下订单数 >= 2 的客户
SELECT city, COUNT(*) AS n
FROM customers c JOIN orders o ON c.cid = o.cid
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY n DESC;`,
      codeWalk: [
        '第 1 行：注释',
        '第 2 行：SELECT 只返回 city 和该组的订单数 COUNT(*)（别名 n）',
        '第 3 行：先 JOIN 出「客户+订单」的宽表',
        '第 4 行：按 city 分组，每组是一叠行',
        '第 5 行：HAVING 过滤聚合结果：只留订单数 >= 2 的城市',
        '第 6 行：按 n 降序'
      ],
      pitfalls: [
        'COUNT(*) vs COUNT(col)：COUNT(*) 数所有行，COUNT(col) 数 col 非 NULL 的行。你想数「几条订单」用 COUNT(*)，想数「几个有手机号的客户」用 COUNT(phone)。',
        'SELECT 里出现非聚合、非 GROUP BY 的列：数据库直接报错或返回随机值，永远只让「被 GROUP BY 的列 + 聚合函数」出现在 SELECT。',
        '把 WHERE 该写的条件写进 HAVING：在分组前该过滤的行（如 qty>0）放 WHERE 更高效、结果也可能不一样。'
      ],
      confusions: [
        'WHERE vs HAVING：WHERE 在分组前行过滤（可引用原表列），HAVING 在分组后组过滤（可引用聚合如 COUNT/SUM/AVG）。',
        'AVG 与 SUM/COUNT：AVG(x) = SUM(x) / COUNT 非空；要自己算均值记住分母是「非 NULL 个数」，不是全部行。'
      ],
      checklist: [
        '能写 GROUP BY 后跟一个或多个聚合函数的分组统计。',
        '能在 WHERE 与 HAVING 间判断该用哪个过滤行或组。',
        '能说清 COUNT(*) 与 COUNT(col) 的区别。'
      ],
      quiz: [
        {
          q: '「只保留订单总数 >= 3 的客户」中，这个过滤条件写在哪？',
          options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
          answer: 1,
          explain: '它引用聚合结果 COUNT(*)，只有在 GROUP BY 之后才可用，所以要放 HAVING（WHERE 引用不了聚合）。'
        },
        {
          q: 'SELECT city, COUNT(*) FROM t GROUP BY city 中，COUNT(*) 数的是什么？',
          options: ['整张表的所有行', '每个 city 组内的行数', 'city 的总数', 'NULL 的数量'],
          answer: 1,
          explain: 'GROUP BY city 把行按城市分组，COUNT(*) 数的是每个组（每个城市）里的行数。'
        }
      ]
    },

    {
      id: 'k04',
      title: 'INNER JOIN / LEFT JOIN：把相关表连起来（重点：行数）',
      concept: 'JOIN 按 match 条件把两张表的行拼在一起。INNER JOIN 只保留两边都匹配上的行；LEFT JOIN 保留左表全部行，右表没匹配的填 NULL。JOIN 是数据「算错但不报错」的重灾区：主键重复会让行数膨胀。',
      explain: '关系型数据库的力量来自「把散在几处的信息连起来」——customer 表存姓名，orders 表存订单，你要知道「每个订单对应谁的姓名」，就把它们 JOIN。JOIN 的内存图景是：对左表每一行，去右表里找凡是在 match 列上相等的行，拼成新行。INNER JOIN 要求两表都命中，命中不了的行直接消失；LEFT JOIN 不管你命中不命中都保留左表那一行，右表没命中就填 NULL。由此推出最关键的一条：如果右表有重复的 match 值（比如同一位客户出现两次），左表那行会被拼成多行——行数膨胀，但不会报错。这是 JOIN 唯一也会出错然后悄悄给你错结果的地方，务必用「join 前后行数 + 主键是否唯一」来验证。',
      scenario: '客户表里 Alice 意外出现两行（重复导入），orders 里 Alice 有 2 单。你直接 `INNER JOIN`，会得到 4 行（2×2）而不是 2 行——没有任何报错，你只会在最终统计里看到数字明显不对。这就是为什么必须能预判行数：JOIN 前先数左表唯一主键数，JOIN 后核对。',
      code: `-- INNER JOIN：只留两边都对上的订单
SELECT c.name, o.item
FROM orders o
INNER JOIN customers c ON c.cid = o.cid
ORDER BY o.oid;

-- LEFT JOIN：保留所有订单，没客户的订单 c.name 为 NULL
SELECT c.name, o.item
FROM orders o
LEFT JOIN customers c ON c.cid = o.cid;`,
      codeWalk: [
        '第 2 行：SELECT 只要 name 和 item',
        '第 3-4 行：INNER JOIN，只返回两边 cid 都对上的行',
        '第 7-9 行：同样是 JOIN，但换成 LEFT JOIN——orders 里没有客户的订单也会保留',
        '第 10 行：这种孤儿订单的 c.name 会是 NULL'
      ],
      pitfalls: [
        'JOIN 后行数变多就以为写错：先想清楚右表 key 是否唯一。若左表一行对应右表多行，行数变多是「对的」（自然结果），要区分「右表多条匹配」与「意外重复」。',
        '忘记 ON 条件用「=」而写错：JOIN 一定带上明确的 ON 条件，不要只 SELECT 不加条件（那是笛卡尔积，行数爆炸）。',
        '把 INNER JOIN 当默认：需要保留左表的所有行（缺右表也不丢）时用 LEFT JOIN；只取两边都有的用 INNER。'
      ],
      confusions: [
        'INNER vs LEFT：INNER 只留两边匹配；LEFT 无条件保留左表、右表缺就 NULL。左表的「孤儿行」是否要保留决定了用哪个。',
        'JOIN 多列 vs 笛卡尔积：JOIN ... ON a AND b 用多个条件；不写 ON 的交叉连接会让每对都拼一次（行数 = 左×右），几乎总是错的。'
      ],
      checklist: [
        '能说出 INNER 与 LEFT JOIN 核心区别（丢不丢左表的行）。',
        '能在 JOIN 前后核对行数，识别主键重复导致的行数膨胀。',
        '能写带明确 ON 条件的 JOIN，而不是笛卡尔积。'
      ],
      quiz: [
        {
          q: 'orders 有 100 行，customers 有 40 行，直接 SELECT ... FROM orders, customers（不带 WHERE 条件）会得到多少行？',
          options: ['100', '40', '100×40 = 4000', '报错'],
          answer: 2,
          explain: '不带条件的交叉连接是笛卡尔积，每张订单和每位客户都拼一次，行数 = 100 × 40 = 4000。这几乎总是错的。'
        },
        {
          q: '你想要「所有订单」，即使它没有对应客户也要保留。该用？',
          options: ['INNER JOIN', 'LEFT JOIN（orders 在左）', 'RIGHT JOIN（当时的数据库语义）', '不带 JOIN 的 SELECT'],
          answer: 1,
          explain: 'LEFT JOIN 以左表 orders 为准，无客户的订单会保留、客户字段为 NULL。'
        }
      ]
    },

    {
      id: 'k05',
      title: 'NULL 的判断、缺失值与去重 DISTINCT',
      concept: 'NULL 表示「未知 / 无值」，不等于 0 也不等于空串；判断用 IS NULL / IS NOT NULL，不能用 = NULL。DISTINCT 去掉 SELECT 结果里的重复组合。NULL 在聚合（COUNT/SUM/AVG）里的行为各有不同。',
      explain: '数据库里的 NULL 不是「0」，也不是「空字符串」，而是「这个值不存在/未知」，像一格的留白。这造成三个常被踩的坑：1) 比较用 `= NULL` 永远是 unknown、查不出来，必须写 `IS NULL` 或 `IS NOT NULL`；2) 聚合函数的吞 NULL 规则不同——`COUNT(*)` 数所有行，`COUNT(col)` 数 col 非 null 的行，`SUM`/`AVG` 自动忽略 NULL（只有全 NULL 才返回 NULL），所以「均值」容易比想象的高，因为表里常混着 NULL；3) DISTINCT 会把多行「完全相同的组合」合并成一行，常用于去重，但要小心它把 NULL 和另一个 NULL 当成相同合并。理解 NULL 的规则，你才能解释「为什么 COUNT 数出来比我以为的少」「为什么均值偏高」。',
      scenario: '订单表里有几行 cid 是 NULL（客户信息没录好）。你想知道有多少单是孤儿单：`SELECT oid FROM orders WHERE cid IS NULL`——如果你误写成 `WHERE cid = NULL`，一条都查不出来，你会以为没有孤儿单，其实是查询写错了。',
      code: `-- 找出没有客户的孤儿订单
SELECT oid, item
FROM orders
WHERE cid IS NULL;

-- 数一数订单表里客户号非空的订单数
SELECT COUNT(cid) AS with_customer,
       COUNT(*)   AS total
FROM orders;`,
      codeWalk: [
        '第 1-4 行：用 IS NULL 找出 cid 缺失的订单（NULL 不能用 = 比较）',
        '第 6 行：COUNT(cid) 数 cid 非 NULL 的行数',
        '第 8 行：COUNT(*) 数全部行数，两列对比就能看出有几个孤儿单',
        '第 9 行：SELECT 同时返回两个统计，一行两个数'
      ],
      pitfalls: [
        '用 = NULL 判断：永远匹配不到，应改用 IS NULL / IS NOT NULL。',
        '以为 NULL 与 0 或空串等价：它们不是一个东西——0 是数值，空字符串是有值，NULL 是没有值。',
        'COUNT(col) 与 AVG 吞掉 NULL：COUNT(cid) 不算 NULL 行，AVG 忽略 NULL。要含 NULL 参与需 COALESCE 处理。'
      ],
      confusions: [
        'NULL vs 0 vs 空串：NULL=未知/无值，0=数值零，空字符串=有值的空字符串。三者完全不同。',
        'DISTINCT 去重 vs 去「某一列」重复：DISTINCT 去整行组合的重复；「保留每组一条」用 GROUP BY 或窗口函数，别混。'
      ],
      checklist: [
        '能正确写出 IS NULL / IS NOT NULL 判断。',
        '能说清 COUNT(*) 与 COUNT(col) 在含 NULL 时的区别。',
        '能用 DISTINCT 去重并意识到 DISTINCT 把 NULL 当相同的坑。'
      ],
      quiz: [
        {
          q: '想找出 phone 字段为空的客户，正确写法是？',
          options: ['WHERE phone = NULL', 'WHERE phone IS NULL', 'WHERE phone = ""', 'WHERE phone <> NULL'],
          answer: 1,
          explain: 'NULL 不能用 = 或 <> 比较，必须用 IS NULL / IS NOT NULL。'
        },
        {
          q: 'orders 有 100 行，其中 20 行的 cid 是 NULL。SELECT COUNT(cid), COUNT(*) FROM orders 的结果是？',
          options: ['(100, 100)', '(80, 100)', '(100, 80)', '(80, 80)'],
          answer: 1,
          explain: 'COUNT(cid) 只数 cid 非 NULL 的行 = 80；COUNT(*) 数全部行 = 100。'
        }
      ]
    },

    {
      id: 'k06',
      title: '子查询 / CTE、日期处理与索引直觉',
      concept: '子查询就是把一个 SELECT 当另一个查询的输入（WHERE 里或 FROM 里）；CTE（WITH ... AS）把中间结果先起个名更好读；日期有专门的函数；索引是数据库给某列建的「目录」，用来加速「按这列查」但不该乱建。',
      explain: '复杂问题常分两步想：先得到一组「候选 id」/「中间表」，再用它继续查。子查询有两种摆法：放在 WHERE 里当条件来源，比如 `WHERE oid IN (SELECT oid FROM ...)`；或放在 FROM 里当一张临时表，外面再查。CTE 更清爽——`WITH 名 AS (SELECT ...) SELECT ... FROM 名`，把中间的步骤命名为让长查询可读可维护。日期是又一个隐藏大坑：日期可能以 TEXT 类型（如 2026-01-01）或别的类型存，比较、截取年/月、算间隔都要用对应的日期函数（如 strftime / date()）。关于索引：给高频查询的过滤列（如 WHERE 的那列）建索引，查询会明显变快，但每次写入也要维护索引、占用空间，所以只给真正频繁查询的列建，别给每一列都建。',
      scenario: '需求：找出「购买超过 2 个商品的客户」。先写个子查询在 orders 里按 cid 分组筛出 cid，再用它去 customers 表取名。用 CTE 把中间那步起名叫 high_customers，读起来一目了然，别人也好维护。',
      code: `WITH spend AS (
  SELECT cid, SUM(qty * price) AS total
  FROM orders GROUP BY cid
)
SELECT c.name, s.total
FROM customers c
JOIN spend s ON s.cid = c.cid
ORDER BY s.total DESC
LIMIT 3;`,
      codeWalk: [
        '第 1-3 行：CTE，把「每个客户总消费」算成一张临时表 spend',
        '第 4 行：主查询从这张命名好的临时表接出来',
        '第 5 行：到 customers 取姓名',
        '第 6 行：按 cid 连接 spend（每个 cid 只有一行，所以不会膨胀）',
        '第 8 行：按总额降序取前 3 名'
      ],
      pitfalls: [
        '把该当中间表的逻辑塞进一个超长 WHERE：难读难改。改用 FROM 子查询或 CTE。',
        '日期按字符串硬算：202601 小于 202602 碰巧合，但格式稍一不同就错。统一用日期函数。',
        '给所有列都建索引：写入变慢、空间变多。索引只配高频查询的过滤/连接列。'
      ],
      confusions: [
        '子查询（WHERE IN ...）vs JOIN：需要「根据另一组值过滤本表」用子查询/IN；需要「带出别的表的列一起返回」用 JOIN。',
        'CTE 与子查询：CTE 是给较长的中间结果命名；子查询是内联的一个 SELECT。功能上常可互换，可读性不同。'
      ],
      checklist: [
        '能写一个 WHERE 里带 IN 子查询的查询。',
        '能用 WITH ... AS 把中间结果命名成 CTE，并让主查询更可读。',
        '知道日期字段较常用日期函数处理，索引只建在高频查询列上。'
      ],
      quiz: [
        {
          q: 'CTE（WITH x AS (...)）的主要作用是？',
          options: ['让查询更快', '把中间结果起个名字，长查询更可读可维护', '自动建索引', '替代所有 JOIN'],
          answer: 1,
          explain: 'CTE 把中间结果命名，改善可读性和复用，不改变查询正确性，也不一定更快。'
        },
        {
          q: '频繁 `WHERE status = "active"` 的表，为性能最该？',
          options: ['给 status 建索引', '给所有列建索引', '删除表重建', '把状态存成数字'],
          answer: 0,
          explain: '给高频过滤列建索引能加速该列查询；给所有列建会拖慢写入、浪费空间。'
        }
      ]
    },

    {
      id: 'k07',
      title: 'SQL 结果与 pandas 衔接，及先预览再写操作',
      concept: 'SQL 做筛选/聚合/连接，「物美价廉」拿到结果后，再交给 pandas/可视化做后续分析；而任何会改动数据库的写操作（UPDATE/DELETE/INSERT）都先用 SELECT 预览再执行，防止误删误改。',
      explain: '这条贯穿整条数据路线：库里做「重而准」的切聚合连接，回到 Python 里做「灵活」的统计、可视化和建模。用 pandas 的 read_sql_query 直接「一条 SELECT 变成 DataFrame」，比先导出 CSV 再读更接近真实工作流，也少一步出错。另一个工程习惯是「动数据前三思」：UPDATE / DELETE 是不可逆的，先在同样条件跑一道 SELECT 数一数「会改/会删」多少行、长什么样，确认无误再提交事务；很多事故就是 DELETE 忘加 WHERE 删掉全表。所以在库里「先查后改」、用事务包裹写操作、改前备份，是能救命的最小习惯。',
      scenario: '你要分析北京客户的消费结构。先在库里 `SELECT ... WHERE city = ? GROUP BY item` 拿到聚合好的行，再 pd.read_sql_query 读成 DataFrame 画柱状图——数据库不背大量原始行到内存。而下班前同事要你把一个价格字段批量改高，你会先 SELECT 预览将要改到的行数和现值，确认再 UPDATE。',
      code: `-- 动手改数据前，先 SELECT 预览将要影响的记录
SELECT oid, item, price FROM orders WHERE price < 100;
-- 确认无误后再执行写操作（真实环境里写进事务）
UPDATE orders SET price = price * 1.1 WHERE price < 100;`,
      codeWalk: [
        '第 1 行：注释，说明本查询只是预览',
        '第 2 行：SELECT 出所有会受影响的订单',
        '第 4 行：注释提示这是写操作',
        '第 5 行：UPDATE 用和预览完全一样的 WHERE，保证「改的就是刚刚看的那些」'
      ],
      pitfalls: [
        'DELETE / UPDATE 忘写 WHERE：一条语句删掉/改掉整张表。要么先 SELECT 预览，要么开事务回滚。',
        '在 pandas 里重复做该在 SQL 里做的事：先从库里把该聚合的连接做掉，减少搬运和出错。',
        '相信 SQL 返回的行数不会变：JOIN 膨胀、NULL 被吞都会悄悄改变数字，服从前面几课的把关习惯。'
      ],
      confusions: [
        'SELECT 在库里做 vs 在 pandas 做：能用 SQL 一步搞定的（过滤/聚合/连接）就在库里做，pandas 负责需要灵活算法的后续分析。',
        '预览 SELECT vs 写操作 UPDATE/DELETE/INSERT：SELECT 不改变数据；写操作不可逆，必须预览 + 事务。'
      ],
      checklist: [
        '能说清「过滤/聚合/连接放 SQL，灵活分析放 pandas」的分工。',
        '能在执行写操作前先跑同样的 SELECT 预览影响范围。',
        '知道为什么要用事务包裹写操作。'
      ],
      quiz: [
        {
          q: '要执行 DELETE FROM orders 前，最稳妥的第一步是？',
          options: ['直接删', '先 SELECT 同样的 WHERE 预览会删多少行', '换成 UPDATE', '建索引'],
          answer: 1,
          explain: '先跑同样的 SELECT，确认范围和行数，再执行 DELETE。'
        },
        {
          q: '一条 SELECT 的结果要在 pandas 里进一步分析，通常会？',
          options: ['用 pd.read_sql_query 直接读成 DataFrame', '拍照手打', '在库里 UPDATE 成看的样式', '先导出 CSV 再手动编辑'],
          answer: 0,
          explain: 'read_sql_query 直接把查询结果变成 DataFrame，最贴近真实工作流。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '按条件查询订单并排序限量',
      level: 1,
      runtime: 'local',
      install: '使用 Python 内置 sqlite3，无需额外安装。在文件同目录终端运行：python task.py',
      env: 'sqlite3',
      background: '运营要最畅销的几个订单做节日曝光。数据在本地 orders 表里，你要只挑出「数量 >= 2」的订单，按时限取前 2 条，还能让顺序确定。',
      goal: '用 SELECT + WHERE + ORDER BY + LIMIT 从 orders 表取出满足条件的订单，并在本机跑出与预期一致的输出。',
      knowledge: ['k02'],

      requirements: [
        '用编辑器里提供的脚本模板，只把 QUERY 里的 SQL 填好',
        '查询必须用到 WHERE、ORDER BY、LIMIT',
        'ORDER BY 要带 qty 降序、并用 oid 作为并列时的稳定排序列',
        '在本机运行 python task.py，把输出粘贴到「用粘贴的输出验收」'
      ],
      input: `-- 建表与数据（模板脚本里已含，你只需改 QUERY）
CREATE TABLE orders(oid INTEGER PRIMARY KEY, item TEXT, qty INTEGER, price REAL);
INSERT INTO orders VALUES (101,'键盘',2,299),(102,'鼠标',1,99),(103,'键盘',1,299),(104,'显示器',1,1299),(105,'鼠标',3,99),(106,'显示器',1,1299);
-- 目标：数量 >= 1，按 qty 降序、qty 相同按 oid 升序，取前 2 行的 (oid, item, qty)`,
      expected: `105 鼠标 3
101 键盘 2`,

      accept: {
        stdout: `105 鼠标 3
101 键盘 2`,
        mustCode: ['SELECT', 'WHERE', 'ORDER BY', 'LIMIT'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '本任务考「选择-过滤-排序-限量」：你的 QUERY 里必须同时有 SELECT（选列）、WHERE（过滤行）、ORDER BY（排序）、LIMIT（限量）。缺哪一个都说明没走完整四步。',
          stdout: '预期只有两行：105 鼠标 3 和 101 键盘 2（数量最大的 105 在前）。如果你拿到别的值，检查 WHERE 是不是漏了、ORDER BY 是不是写反了、LIMIT 是不是取多了。'
        }
      },

      hints: [
        'SELECT 只挑 oid、item、qty 三列，WHERE 挑 qty >= 1。',
        'ORDER BY qty DESC 决定排序方向；qty 并列（都是 1 的那些）看不出顺序，加 , oid 保证稳定。',
        '模板脚本用 qty=3 的 105 最大所以第一条是它；再 LIMIT 2 截断。写：SELECT oid, item, qty FROM orders WHERE qty >= 1 ORDER BY qty DESC, oid LIMIT 2;'
      ],
      solution: `QUERY = """
SELECT oid, item, qty
FROM orders
WHERE qty >= 1
ORDER BY qty DESC, oid
LIMIT 2;
"""

import sqlite3
conn = sqlite3.connect(':memory:')
cur = conn.cursor()
cur.executescript('''
CREATE TABLE orders(oid INTEGER PRIMARY KEY, item TEXT, qty INTEGER, price REAL);
INSERT INTO orders VALUES (101,'键盘',2,299),(102,'鼠标',1,99),(103,'键盘',1,299),(104,'显示器',1,1299),(105,'鼠标',3,99),(106,'显示器',1,1299);
''')
for row in cur.execute(QUERY).fetchall():
    print(' '.join(str(x) for x in row))`
    },

    {
      id: 't02',
      title: '按城市分组统计消费',
      level: 1,
      runtime: 'local',
      install: '使用 Python 内置 sqlite3，无需额外安装。同目录终端运行：python task.py',
      env: 'sqlite3',
      background: '销售要一份「每个城市有几单」的汇总。订单分散在好多行里，你要用 GROUP BY 压成一行一个城市，并且只保留下单数 >= 2 的城市。',
      goal: '用 GROUP BY + COUNT + HAVING 按城市汇总订单数，过滤下单数达标的城市，并正确排序。',
      knowledge: ['k03'],

      requirements: [
        '必须用到 GROUP BY、COUNT、HAVING、ORDER BY',
        '先按城市分组统计订单数',
        '只保留订单数 >= 2 的城市',
        '输出两行，每行「城市 订单数」，订单数降序'
      ],
      input: `-- 建表与数据
CREATE TABLE orders(oid INTEGER PRIMARY KEY, city TEXT, item TEXT, qty INTEGER, price REAL);
INSERT INTO orders VALUES (101,'上海','键盘',2,299),(102,'北京','鼠标',1,99),(103,'北京','键盘',1,299),(104,'上海','显示器',1,1299),(105,'广州','鼠标',3,99),(106,'上海','显示器',1,1299);
-- 目标：每个城市订单数，只保留 >= 2 的，按订单数降序`,
      expected: `上海 3
北京 2`,

      accept: {
        stdout: `上海 3
北京 2`,
        mustCode: ['GROUP BY', 'COUNT', 'HAVING', 'ORDER BY'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '本题考「分组聚合 + 组过滤」：QUERY 必须有 GROUP BY（按城市分组）、COUNT（数订单数）、HAVING（过滤达标城市）、ORDER BY（排序）。漏了 HAVING 说明你没做「只留订单数 >= 2」这一步。',
          stdout: '上海有 3 单、北京有 2 单、广州只有 1 单。只输出 >= 2 的两行：上海 3、北京 2。如果你把广州也输出来，HAVING 条件写错了。'
        }
      },

      hints: [
        'GROUP BY city 把订单按城市分堆，每堆交给 COUNT(*) 数行数。',
        '「只留订单数 >= 2」引用的是聚合结果 COUNT，所以写在 HAVING 而不是 WHERE。',
        'SELECT city, COUNT(*) AS n ... GROUP BY city HAVING COUNT(*) >= 2 ORDER BY n DESC;'
      ],
      solution: `QUERY = """
SELECT city, COUNT(*) AS n
FROM orders
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY n DESC;
"""

import sqlite3
conn = sqlite3.connect(':memory:')
cur = conn.cursor()
cur.executescript('''
CREATE TABLE orders(oid INTEGER PRIMARY KEY, city TEXT, item TEXT, qty INTEGER, price REAL);
INSERT INTO orders VALUES (101,'上海','键盘',2,299),(102,'北京','鼠标',1,99),(103,'北京','键盘',1,299),(104,'上海','显示器',1,1299),(105,'广州','鼠标',3,99),(106,'上海','显示器',1,1299);
''')
for row in cur.execute(QUERY).fetchall():
    print(' '.join(str(x) for x in row))`
    },

    {
      id: 't03',
      title: '两表连接取客户名',
      level: 2,
      runtime: 'local',
      install: '使用 Python 内置 sqlite3，无需额外安装。同目录终端运行：python task.py',
      env: 'sqlite3',
      background: 'orders 表里只有 cid，运营想知道每个订单对应哪位客户、在哪个城市。你得把 customers 和 orders 用主外键连起来。',
      goal: '用 INNER JOIN 把客户表与订单表连接，按订单顺序输出「客户名 城市 商品」。',
      knowledge: ['k04', 'k01'],

      requirements: [
        '必须使用 JOIN 与明确的 ON 条件',
        '按 oid 升序输出完整结果',
        '输出格式：每行「客户名 城市 商品」',
        '写一行注释，说明为什么用 INNER JOIN'
      ],
      input: `-- 建表与数据
CREATE TABLE customers(cid INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, item TEXT, qty INTEGER);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
INSERT INTO orders (oid,cid,item,qty) VALUES (101,1,'键盘',2),(102,2,'鼠标',1),(103,3,'键盘',1),(104,1,'显示器',1);
-- 目标：每个订单对应谁买的、城市是什么`,
      expected: `Alice 北京 键盘
Bob 上海 鼠标
Carol 广州 键盘
Alice 北京 显示器`,

      accept: {
        stdout: `Alice 北京 键盘
Bob 上海 鼠标
Carol 广州 键盘
Alice 北京 显示器`,
        mustCode: ['JOIN', 'ON'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '本题考连接：QUERY 必须出现 JOIN 关键字，并且带 ON 条件（如 ON c.cid = o.cid）。没有 ON 的写法是交叉连接，行数会是 3×4=12 而不是 4。',
          stdout: 'Alice 有 101 和 104 两单（第一行和最后一行）；Bob 是 102，Carol 是 103。若你得到 12 行说明漏了 ON 条件。'
        }
      },

      hints: [
        'orders o JOIN customers c ON o.cid = c.cid —— o 和 c 是表别名。',
        'SELECT c.name, c.city, o.item。',
        'JOIN ... ON o.cid = c.cid 即可；顺序用 ORDER BY o.oid。'
      ],
      solution: `QUERY = """
-- 用 INNER JOIN：我们只关心有明确客户的订单，客户不匹配的订单不参与
SELECT c.name, c.city, o.item
FROM orders o
JOIN customers c ON c.cid = o.cid
ORDER BY o.oid;
"""

import sqlite3
conn = sqlite3.connect(':memory:')
cur = conn.cursor()
cur.executescript('''
CREATE TABLE customers(cid INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, item TEXT, qty INTEGER);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
INSERT INTO orders (oid,cid,item,qty) VALUES (101,1,'键盘',2),(102,2,'鼠标',1),(103,3,'键盘',1),(104,1,'显示器',1);
''')
for row in cur.execute(QUERY).fetchall():
    print(' '.join(str(x) for x in row))`
    },

    {
      id: 't04',
      title: 'JOIN 陷阱：主键重复导致行数膨胀',
      level: 2,
      runtime: 'local',
      install: '使用 Python 内置 sqlite3，无需额外安装。同目录终端运行：python task.py',
      env: 'sqlite3',
      background: '客户表里 Alice 被错误导入了两行（cid 和 name 一样）。直接 JOIN 会悄悄多出好多行、统计全乱，但没有任何报错。你要一种不会膨胀的写法，并说明为什么。',
      goal: '用 DISTINCT 客户表再聚合的写法，输出「每个客户的订单数」，且避免因重复客户行导致的行数膨胀。',
      knowledge: ['k04', 'k05'],

      requirements: [
        '必须用到 DISTINCT、JOIN、GROUP BY、COUNT',
        '结果不受 customers 表 Alice 重复两行的影响（正确去重后的订单数）',
        '在 QUERY 里加一行注释，说明为什么直接 JOIN 会膨胀、这里是怎样避免的',
        '输出三行「客户名 订单数」'
      ],
      input: `-- 客户表：Alice 被重复导入两次（业务上只有一位 Alice）
CREATE TABLE customers(cid INTEGER, name TEXT, city TEXT);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, item TEXT, qty INTEGER);
INSERT INTO orders (oid,cid,item,qty) VALUES (101,1,'键盘',2),(102,2,'鼠标',1),(103,1,'显示器',1),(104,3,'键盘',1);
-- 目标：每个客户的正确订单数（Alice=2，Bob=1，Carol=1）`,
      expected: `Alice 2
Bob 1
Carol 1`,

      accept: {
        stdout: `Alice 2
Bob 1
Carol 1`,
        mustCode: ['DISTINCT', 'JOIN', 'GROUP BY', 'COUNT'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '本题专考「JOIN 膨胀」：你不能直接 JOIN 后 GROUP，因为 Alice 两行会把她的订单数算成 4。QUERY 里必须出现 DISTINCT（或先对 customers 去重）、JOIN、GROUP BY、COUNT。缺 DISTINCT 说明你没处理重复主键。',
          stdout: 'Alice 实际只有 101 和 103 两单，正确是 2；Bob=1、Carol=1。若你输出 Alice 4，说明直接 JOIN 到重复客户行导致膨胀了。'
        }
      },

      hints: [
        '先想：Alice 在 customers 有两行，orders 里她有 2 单，直接 JOIN 会变 2×2=4 行。',
        '办法：先对 customers 用 DISTINCT cid, name 去重后再 JOIN；或对每单先按 cid 聚合好再 JOIN 去重后的客户。',
        '一条简单写法：SELECT DISTINCT c.name, oc.n FROM customers c JOIN (SELECT cid, COUNT(*) n FROM orders GROUP BY cid) oc ON oc.cid = c.cid ORDER BY oc.n DESC;——DISTINCT 兜住重复行。'
      ],
      solution: `QUERY = """
-- 直接 JOIN 会让 Alice 的 2 单被 customers 里的 2 行各自拼一次 => 4 行膨胀。
-- 先对 customers DISTINCT，再用它 JOIN 已按 cid 聚合好的订单数。
SELECT DISTINCT c.name, oc.n
FROM customers c
JOIN (SELECT cid, COUNT(*) AS n FROM orders GROUP BY cid) oc
  ON oc.cid = c.cid
ORDER BY oc.n DESC;
"""

import sqlite3
conn = sqlite3.connect(':memory:')
cur = conn.cursor()
cur.executescript('''
CREATE TABLE customers(cid INTEGER, name TEXT, city TEXT);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, item TEXT, qty INTEGER);
INSERT INTO orders (oid,cid,item,qty) VALUES (101,1,'键盘',2),(102,2,'鼠标',1),(103,1,'显示器',1),(104,3,'键盘',1);
''')
for row in cur.execute(QUERY).fetchall():
    print(' '.join(str(x) for x in row))`
    },

    {
      id: 't05',
      title: '用 LEFT JOIN 找出孤儿订单',
      level: 2,
      runtime: 'local',
      install: '使用 Python 内置 sqlite3，无需额外安装。同目录终端运行：python task.py',
      env: 'sqlite3',
      background: '有几条订单的 cid 是 NULL（客户信息丢失）。这种「孤儿单」用 INNER JOIN 会被悄悄丢掉，你得用 LEFT JOIN 把它们找出来。',
      goal: '用 LEFT JOIN 保留所有订单，并用 IS NULL 筛出没有对应客户的订单，输出其序号与商品。',
      knowledge: ['k04', 'k05'],

      requirements: [
        '必须使用 LEFT JOIN 和 IS NULL',
        '找出 cid 为 NULL（无对应客户）的订单',
        '在 QUERY 加一行注释，说明为什么 INNER JOIN 找不到这些孤儿单',
        '输出两行「订单号 商品」'
      ],
      input: `-- 建表与数据：103、104 两条订单没有对应客户（cid 为 NULL）
CREATE TABLE customers(cid INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, item TEXT, qty INTEGER);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
INSERT INTO orders (oid,cid,item,qty) VALUES (101,1,'键盘',2),(102,2,'鼠标',1),(103,null,'键盘',1),(104,null,'显示器',1);
-- 目标：找出没有客户的孤儿订单`,
      expected: `103 键盘
104 显示器`,

      accept: {
        stdout: `103 键盘
104 显示器`,
        mustCode: ['LEFT JOIN', 'IS NULL'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '本题考「保留不匹配行 + 判空」：QUERY 必须用 LEFT JOIN（以 orders 为左表保留所有订单）和 IS NULL（筛出无客户的那几单）。用 INNER JOIN 或 WHERE cid = NULL 都查不出孤儿单。',
          stdout: '订单 103、104 的 cid 是 NULL，LEFT JOIN 后它们保留但客户字段为 NULL，所以这两行被筛出。'
        }
      },

      hints: [
        'FROM orders o LEFT JOIN customers c ON c.cid = o.cid —— 以 orders 为主，孤儿单也保留。',
        '筛 NULL：WHERE c.cid IS NULL（客户 id 为空的那几行）。',
        'SELECT o.oid, o.item，按 oid 升序。'
      ],
      solution: `QUERY = """
-- INNER JOIN 会把没有客户的订单直接丢掉，所以找不到孤儿单。
-- LEFT JOIN 以 orders 为主保留所有行，再用 IS NULL 筛出客户为空的那几条。
SELECT o.oid, o.item
FROM orders o
LEFT JOIN customers c ON c.cid = o.cid
WHERE c.cid IS NULL;
"""

import sqlite3
conn = sqlite3.connect(':memory:')
cur = conn.cursor()
cur.executescript('''
CREATE TABLE customers(cid INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, item TEXT, qty INTEGER);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
INSERT INTO orders (oid,cid,item,qty) VALUES (101,1,'键盘',2),(102,2,'鼠标',1),(103,null,'键盘',1),(104,null,'显示器',1);
''')
for row in cur.execute(QUERY).fetchall():
    print(' '.join(str(x) for x in row))`
    },

    {
      id: 't06',
      title: '综合：三表连接生成分析表并解释行数',
      level: 3,
      runtime: 'local',
      install: '使用 Python 内置 sqlite3，无需额外安装。同目录终端运行：python task.py',
      env: 'sqlite3',
      background: '现在把三张表（客户、商品、订单）连起来做一份「每个客户的总消费」，并且只保留下单至少 2 次的客户。这是把 select/join/group/having 全串起来的综合交付。',
      goal: '用三次 JOIN（orders 连 customers、orders 连 products）求每个客户总消费，HAVING 过滤下单>=2 的客户，输出「客户 总金额 单数」。',
      knowledge: ['k04', 'k03', 'k06'],

      requirements: [
        '必须用于 SUM、COUNT、JOIN、GROUP BY、HAVING',
        '先想清楚：三表连接后中间表有几行（应为 orders 的行数 6），注释里写出这个预期并说明为什么不会膨胀',
        '输出两行「客户 总金额 单数」，总金额降序',
        '在本机运行后把输出粘贴验收'
      ],
      input: `-- 三表：客户、商品、订单
CREATE TABLE customers(cid INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE products(pid INTEGER PRIMARY KEY, pname TEXT, price REAL);
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, pid INTEGER, qty INTEGER);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
INSERT INTO products (pid,pname,price) VALUES (1,'键盘',299),(2,'鼠标',99),(3,'显示器',1299);
INSERT INTO orders (oid,cid,pid,qty) VALUES (101,1,1,2),(102,2,2,1),(103,1,3,1),(104,2,1,1),(105,3,2,3),(106,1,2,1);
-- 目标：每个客户总消费（qty*price 之和），只留下单 >= 2 次的`,
      expected: `Alice 1996.0 3
Bob 398.0 2`,

      accept: {
        stdout: `Alice 1996.0 3
Bob 398.0 2`,
        mustCode: ['SUM', 'COUNT', 'JOIN', 'GROUP BY', 'HAVING'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '综合题必须全用上：SUM(qty*price) 求和、COUNT(o.oid) 数单数、JOIN 连接商品与客户、GROUP BY 分组、HAVING 过滤下单>=2。缺 JOIN 无法拿到商品价格，缺 HAVING 会把 Carol(1单) 也输出来。',
          stdout: 'Alice 消费=键盘2x299 + 显示器1x1299 + 鼠标1x99 = 1996.0 共3单；Bob=鼠标99+键盘299=398.0 共2单。Carol 只有1单被 HAVING 过滤，不输出。'
        }
      },

      hints: [
        '每张订单 o 先 JOIN 商品 p ON p.pid=o.pid 得到单价，再 JOIN 客户 c ON c.cid=o.cid 得到姓名。',
        'SUM(o.qty * p.price) 算总消费，COUNT(o.oid) 算单数，GROUP BY c.cid。',
        'HAVING COUNT(o.oid) >= 2 只留下单>=2的；ORDER BY 总消费 DESC。中间表应为 6 行（订单数），因为三表主键都唯一，不会膨胀。'
      ],
      solution: `QUERY = """
-- 中间表预期 6 行：orders 有 6 条，pid/cid 都是唯一 key，三次 JOIN 每个订单只匹配一次，不膨胀。
SELECT c.name,
       SUM(o.qty * p.price) AS total,
       COUNT(o.oid) AS n
FROM orders o
JOIN products p ON p.pid = o.pid
JOIN customers c ON c.cid = o.cid
GROUP BY c.cid
HAVING COUNT(o.oid) >= 2
ORDER BY total DESC;
"""

import sqlite3
conn = sqlite3.connect(':memory:')
cur = conn.cursor()
cur.executescript('''
CREATE TABLE customers(cid INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE products(pid INTEGER PRIMARY KEY, pname TEXT, price REAL);
CREATE TABLE orders(oid INTEGER PRIMARY KEY, cid INTEGER, pid INTEGER, qty INTEGER);
INSERT INTO customers (cid,name,city) VALUES (1,'Alice','北京'),(2,'Bob','上海'),(3,'Carol','广州');
INSERT INTO products (pid,pname,price) VALUES (1,'键盘',299),(2,'鼠标',99),(3,'显示器',1299);
INSERT INTO orders (oid,cid,pid,qty) VALUES (101,1,1,2),(102,2,2,1),(103,1,3,1),(104,2,1,1),(105,3,2,3),(106,1,2,1);
''')
for row in cur.execute(QUERY).fetchall():
    print(' '.join(str(x) for x in row))`
    }
  ]
};