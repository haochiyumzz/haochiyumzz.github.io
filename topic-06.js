// data/topic-06.js —— 专题 6：Linux / Git / 计算机基础
// 8 个知识点 + 6 个任务。示例代码是终端命令（在 bash 里可直接执行）；
// 任务产物是本机可执行的脚本/配置文件，因为浏览器里没有 shell 与 git。
window.CONTENT = window.CONTENT || {};

window.CONTENT['linux-git'] = {
  id: 'linux-git',
  title: 'Linux 与 Git',
  subtitle: '服务器上的生存技能：路径、文件、管道、虚拟环境、提交、分支、远程协作。',

  why: '实验室给你的不是 Windows 桌面，是一台只有命令行的服务器；模型跑在那边，数据在那边，报错也在那边。不会 cd 和 ls，你连自己的代码在哪都找不到。Git 则是另一条命：改崩了能回滚、换机器能拉回来、和别人协作不互相覆盖。这两个东西不写进简历，但每天都要用，不会就是做不下去。',
  role: '阶段 2 的第一块地基。它不产生模型，但决定你能不能把代码放到 GPU 机器上跑、能不能和同伴协作、能不能在凌晨两点回滚一次失败的改动。后面 PyTorch、CNN、检测项目里的所有代码，都靠这套工具管理。',
  prereq: '会基本的 Python 文件读写；知道「目录」「文件」是什么；能在图形界面上复制粘贴文件。不需要任何 Linux 经验。',
  outcome: '能在陌生服务器上找到自己的代码、建目录、看清日志里的报错、建虚拟环境装依赖、把项目提交到 Git 并推上远程；改坏了能回滚，协作时能开分支、解冲突、说清楚每个提交做了什么。',

  knowledge: [
    {
      id: 'k01',
      title: '终端与文件系统：路径的三种写法',
      concept: '文件系统是一棵从 / 开始的树；绝对路径从 / 出发，相对路径从当前目录出发，~ 代表家目录，. 是当前目录，.. 是上一级。',
      explain: '终端里最要命的问题不是命令不会，而是「不知道自己在哪」。提示符里的 ~/wood-fiber 就是你现在的位置，pwd 会把它打出来。绝对路径像身份证号，从根目录 / 一路写全，在哪执行都一样；相对路径像「出门左转」，只在你当前位置成立——同一个 data/raw.csv，在项目根目录能用，cd 到 src 里就找不到了。~ 是家目录的简写（服务器上通常是 /home/你的用户名），. 是当前目录（常出现在 ./run.sh 里，意思是「执行当前目录下的这个脚本」），.. 是上一级（cd .. 退一层）。三个符号混了，就会出现「文件明明在，却说找不到」。',
      scenario: '你在 /home/you 下，同事让你看 data/raw.csv。你直接 cat data/raw.csv 会报 No such file——因为真实路径是 ~/wood-fiber/data/raw.csv。先用 pwd 确认位置，再用绝对路径或先 cd 到项目根目录，是排查这类问题的标准动作。',

      code: `# 在终端执行（bash）
pwd
ls -la
cd ~/wood-fiber
cd src
cd ..
cd /etc`,
      codeWalk: [
        '第 1 行：注释，说明下面是终端命令，不是 Python。',
        '第 2 行：pwd 打印当前所在目录的绝对路径，迷路时第一个敲的命令。',
        '第 3 行：ls -la 列出当前目录全部内容（-l 详情、-a 含隐藏文件），能看到 . 和 .. 这两个特殊条目。',
        '第 4 行：cd ~/wood-fiber 用 ~ 跳到项目目录，~ 由 shell 展开成 /home/你的用户名。',
        '第 5 行：cd src 是相对路径，指「当前目录下的 src」；换个位置执行就会失败。',
        '第 6 行：cd .. 回到上一级，等价于 cd 加父目录名。',
        '第 7 行：cd /etc 是绝对路径，从根目录开始，和你现在在哪无关。'
      ],

      pitfalls: [
        '在错误的目录执行命令：No such file or directory 九成是路径问题，先 pwd 再 ls 看清位置。',
        '把 Windows 路径写进 Linux：C:\\data\\raw.csv 在服务器上不存在，要写成 /home/you/data/raw.csv。',
        '把 ~ 当成普通字符：只有 shell 会展开它，Python 的 open("~/a.txt") 不会，要用 os.path.expanduser。'
      ],
      confusions: [
        '绝对路径与相对路径：前者以 / 开头、在哪都成立，后者依赖当前目录，脚本里写死相对路径最容易踩坑。',
        '. 与 ..：一个是当前目录，一个是上级目录，rm -rf . 和 rm -rf .. 的后果天差地别。'
      ],
      checklist: [
        '能用 pwd / ls -la 确认自己在哪、目录里有什么。',
        '能分别写出一个绝对路径和一个相对路径并解释区别。',
        '知道 ~ . .. 各代表什么，以及 Python 里 ~ 不会自动展开。'
      ],
      quiz: [
        {
          q: '执行 cd .. 的作用是？',
          options: ['回到根目录', '回到上一级目录', '回到家目录', '刷新当前目录'],
          answer: 1,
          explain: '.. 表示上级目录；回家目录是 cd ~ 或直接 cd，回根目录是 cd /。'
        },
        {
          q: '在 /home/you/wood-fiber/src 下执行 cat data/raw.csv 报找不到文件，最可能的原因？',
          options: [
            '文件被删了',
            '相对路径是相对于 src 的，data 在项目根目录而不是 src 里',
            'cat 命令不支持 csv',
            '没有权限'
          ],
          answer: 1,
          explain: '相对路径从当前目录算起。要么 cd .. 回项目根目录，要么写 ../data/raw.csv。'
        }
      ]
    },

    {
      id: 'k02',
      title: '文件操作：mkdir / cp / mv / rm / find',
      concept: 'mkdir 建目录、cp 复制、mv 移动或改名、rm 删除、find 按条件查找；rm -rf 不做二次确认，删了就是删了。',
      explain: '这四个命令覆盖了日常文件管理的全部动作。mkdir -p 的 -p 表示「父目录不在就一起建、已存在也不报错」，写脚本时几乎总带着它。cp 复制文件或目录（复制目录要 -r），mv 既能移位置也能改名——所以「重命名」在 Linux 里就是 mv。rm 删文件、rm -r 删目录、rm -rf 强制递归删除，它不问确认、不进回收站、没有撤销。真正危险的是变量拼错：rm -rf $TARGET/ 如果 TARGET 是空字符串，就变成删除当前目录，这个事故每年都有人踩。习惯是：执行前先 echo $TARGET 确认，或者用 rm -ri 先交互式跑一遍。find 则用来在成百上千个文件里定位目标，按名字、大小、修改时间都行。',
      scenario: '数据目录里堆了 200 个 CSV，要找那个超过 10MB 的坏文件：find . -name "*.csv" -size +10M。找到了先 mv 到备份目录观察两天，而不是直接 rm。',

      code: `# 在终端执行（bash）
mkdir -p src data tests
cp data/raw.csv data/raw.bak.csv
mv data/raw.bak.csv archive/
rm archive/raw.bak.csv
find . -name "*.csv" -size +10M
rm -rf build/   # 不可恢复，执行前先 pwd`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：mkdir -p 一次建三层目录，父目录不存在会自动补，已存在也不报错。',
        '第 3 行：cp 复制文件；如果复制的是目录要加 -r，否则报 omitting directory。',
        '第 4 行：mv 把文件移到 archive/ 下；mv 同时承担「重命名」的职责。',
        '第 5 行：rm 删除单个文件；这一步没有确认提示。',
        '第 6 行：find 从当前目录递归找 .csv 且大于 10MB 的文件，-size +10M 中的 M 是兆字节。',
        '第 7 行：rm -rf 强制递归删除目录，不提示、不进回收站——所以先 pwd 看清位置再敲回车。'
      ],

      pitfalls: [
        'rm -rf $DIR/ 里 $DIR 为空：命令变成删除当前目录，且无法恢复。执行前先 echo 确认变量值。',
        'cp 复制目录忘记 -r：只报一行 omitting directory，看起来像成功其实什么都没复制。',
        '用 mv 覆盖已有文件：默认不提示直接覆盖，重要文件先 cp 备份或加 -i。'
      ],
      confusions: [
        'cp 与 mv：前者保留原文件，后者原位置消失；两者都能改名。',
        'rm -r 与 rm -rf：前者对每个文件询问确认，后者完全不问；脚本里用 -f，手动操作建议先不加。'
      ],
      checklist: [
        '能用一条 mkdir -p 建出多层目录结构。',
        '能说清 rm -rf 为什么危险，并养成先 pwd/echo 的习惯。',
        '能用 find 按名字和大小定位文件。'
      ],
      quiz: [
        {
          q: 'rm -rf $TARGET/ 最危险的情况是？',
          options: [
            'TARGET 指向一个很大的文件',
            'TARGET 是空字符串，命令变成删除当前目录',
            '目录里有中文文件名',
            '当前用户是 root'
          ],
          answer: 1,
          explain: '变量为空时路径塌缩成 rm -rf /，删的是当前目录全部内容，而且不可恢复。'
        },
        {
          q: '想把 a/ 整个目录复制成 b/，正确写法是？',
          options: ['cp a b', 'cp -r a b', 'mv a b', 'mkdir b && cat a b'],
          answer: 1,
          explain: '复制目录必须加 -r 递归；mv 是移动，原目录会消失。'
        }
      ]
    },

    {
      id: 'k03',
      title: '查看与管道：cat / head / grep / wc 和 |',
      concept: 'cat 看小文件、head/tail 看首尾、grep 按内容筛行、wc 计数；管道把前一个命令的输出直接喂给下一个命令。',
      explain: '在服务器上排查问题，九成时间花在「看日志」上。cat 适合小文件，大文件会刷屏；head -n 50 看开头（通常是表头或启动信息），tail -n 50 看结尾（报错一般在最后），tail -f 实时跟踪正在写的日志。grep 是筛行的刀：grep "ERROR" app.log 只留下含 ERROR 的行，加 -i 忽略大小写、-n 显示行号、-c 直接数行数。wc -l 数行数，常和 grep 组合。管道 | 是整个 Unix 哲学的核心：把上一条命令的输出接到下一条的输入，像乐高一样拼——grep ERROR app.log | wc -l 就是「筛出错误行再数一数」，一行命令完成两件事，不需要写脚本。',
      scenario: '训练跑挂了，日志 200MB 打不开。正确姿势：tail -n 100 train.log 看最后报错，grep -n "Traceback" train.log | tail -n 5 找到异常位置，再用 head/tail 看上下文。',

      code: `# 在终端执行（bash）
head -n 3 data/raw.csv
grep -n "ERROR" logs/app.log | head -n 5
grep "ERROR" logs/app.log | wc -l
cut -d, -f3 data/raw.csv | sort | uniq -c
tail -n 50 logs/app.log`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：head -n 3 只看前 3 行，用来确认表头和分隔符，避免把大文件刷满屏幕。',
        '第 3 行：grep -n 带上行号筛出 ERROR 行，再用 head 只取前 5 条——管道把两个命令串起来。',
        '第 4 行：grep 筛行、wc -l 统计行数，直接得到一个数字：错误一共多少条。',
        '第 5 行：cut 按逗号取第 3 列，sort 排序、uniq -c 统计每种值出现次数，四段管道完成一次分组计数。',
        '第 6 行：tail -n 50 看最后 50 行，报错通常在这里；把 -n 换成 -f 可以实时跟踪。'
      ],

      pitfalls: [
        '在几百 MB 的日志上直接 cat：终端卡死，Ctrl+C 才能停。先 head 或 grep。',
        'grep 忘了加引号：grep ERROR 有空格或特殊字符时会语法错误，模式统一用双引号包起来。',
        'uniq 前没 sort：uniq 只合并相邻的重复行，不排序就统计不准。'
      ],
      confusions: [
        'grep -c 与 wc -l：前者数「匹配的行数」，后者数「管道里所有行数」，组合时别数错对象。',
        'tail -f 与 tail -n：前者持续跟踪新内容（要 Ctrl+C 退出），后者只看最后 N 行然后结束。'
      ],
      checklist: [
        '能用 head/tail 查看大文件的首尾而不刷屏。',
        '能用 grep 筛行并用 -n 显示行号定位问题。',
        '能写出至少两条带管道的组合命令。'
      ],
      quiz: [
        {
          q: '想统计日志里 ERROR 出现了多少行，最直接的写法是？',
          options: ['cat app.log | head', 'grep "ERROR" app.log | wc -l', 'tail -f app.log', 'ls app.log'],
          answer: 1,
          explain: 'grep 筛出错误行，管道交给 wc -l 计数，一条命令得到结果。'
        },
        {
          q: 'uniq 之前为什么通常要先 sort？',
          options: [
            'sort 会去重',
            'uniq 只合并相邻的重复行，不排序会漏掉分散的重复',
            '不 sort 会报错',
            '为了输出好看'
          ],
          answer: 1,
          explain: 'uniq 是「相邻去重」，必须先 sort 把相同的行排到一起，统计才准确。'
        }
      ]
    },

    {
      id: 'k04',
      title: 'Python 虚拟环境：venv 与 requirements.txt',
      concept: 'venv 给每个项目建一套独立的 Python 与依赖目录；pip 装包进这套目录；requirements.txt 记录版本，让别人能复现。',
      explain: '为什么不直接 pip install 到系统里？因为项目会互相打架：A 项目要 pandas 1.5，B 项目要 pandas 2.2，全局只能装一个版本，先装谁后装谁都能把另一个弄崩。venv 在项目目录下建一个 .venv/ 文件夹，里面有独立的解释器和 site-packages，激活后 pip 装的东西只进这里，删掉文件夹就等于彻底卸载。标准流程是：python -m venv .venv → 激活（Linux 是 source .venv/bin/activate，Windows 是 .venv\\Scripts\\activate）→ pip install → pip freeze > requirements.txt。别人拿到你的项目，先 python -m venv .venv 再 pip install -r requirements.txt，环境就一模一样。注意 .venv/ 绝不能进 Git，它包含绝对路径和几十 MB 的二进制。',
      scenario: '同一台服务器上跑两个项目：一个要 torch 2.0 配 CUDA 11.8，另一个要 torch 2.3 配 CUDA 12.1。不隔离根本没法共存，建两个 venv 就解决了。',

      code: `# 在终端执行（bash）
python -m venv .venv
source .venv/bin/activate
pip install pandas==2.2.0
pip freeze > requirements.txt
python -c "import pandas; print(pandas.__version__)"`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：在项目目录下建 .venv，里面是一套独立的 Python 解释器和空的白名单。',
        '第 3 行：激活环境（Windows 用 .venv\\Scripts\\activate），提示符前会出现 (.venv) 前缀。',
        '第 4 行：pip 装包只进当前环境，写死版本号能避免明天自动升级把代码搞崩。',
        '第 5 行：pip freeze 把当前环境的包和版本导出，别人用 pip install -r requirements.txt 就能复现。',
        '第 6 行：用 python -c 跑一行代码验证，输出 2.2.0 说明这个环境里确实是这个版本。'
      ],

      pitfalls: [
        '忘了激活环境：pip 装进了系统 Python，项目里 import 不到，或者污染了别的项目。',
        '把 .venv/ 提交进 Git：几十 MB 的二进制、里面还写死了你本机的绝对路径，别人拉下来也用不了。',
        'requirements.txt 不写版本：今天能跑、下周装出来的就是另一个版本，复现直接失败。'
      ],
      confusions: [
        'venv 与 conda：前者 Python 自带、只管 Python 包；后者还能管非 Python 依赖（CUDA、编译器），重一些。',
        'pip freeze 与 pip list：前者输出「包==版本」可直接写进 requirements，后者是给人看的表格。'
      ],
      checklist: [
        '能独立建 venv、激活、装包、验证。',
        '能导出 requirements.txt 并解释 == 与 >= 的差别。',
        '知道 .venv/ 为什么不能进版本库。'
      ],
      quiz: [
        {
          q: '为什么每个项目要单独建虚拟环境？',
          options: [
            '为了省磁盘空间',
            '不同项目依赖的包版本可能冲突，隔离后互不影响',
            'venv 能让代码跑得更快',
            '不建 venv 就无法使用 pip'
          ],
          answer: 1,
          explain: '全局只能有一份 site-packages，版本冲突时必然有一个项目跑不起来；venv 让每个项目各用各的。'
        },
        {
          q: '别人拿到你的项目后，复现环境的正确顺序是？',
          options: [
            'pip install -r requirements.txt',
            'python -m venv .venv → 激活 → pip install -r requirements.txt',
            '直接 python main.py',
            'pip freeze > requirements.txt'
          ],
          answer: 1,
          explain: '先建并激活环境，再按 requirements 安装；直接装进系统又会污染全局。'
        }
      ]
    },

    {
      id: 'k05',
      title: 'Git 三个区：工作区 / 暂存区 / 仓库',
      concept: '工作区是你正在改的文件，暂存区（index）是「下次提交要包含的改动」，仓库是已提交的历史；git add 把改动从工作区搬到暂存区，git commit 把暂存区固化成一次历史。',
      explain: '很多人觉得暂存区多余：直接提交不就行了？它解决的是「一次提交只讲一件事」。你改了三个文件，其中两个是修 bug、一个是顺手改的格式，没有暂存区就只能全提交或者全不提交。有了它，git add bug 相关的两个文件、commit 一次，再把格式改动的文件单独提交——历史干净，回滚也精准。另外，git diff 看的是「工作区 vs 暂存区」，git diff --staged 看的是「暂存区 vs 上次提交」，搞清这两个方向，你才知道自己到底要提交什么。',
      scenario: '修 bug 时顺手把函数名改短了。用 git add -p 只暂存修 bug 那几行，先提交一个 fix；格式改动单独提交成 style。以后有人问「这个函数名什么时候改的」，历史里一目了然。',

      code: `# 在终端执行（bash）
git status
git add src/analysis.py
git diff --staged
git commit -m "feat: 增加清洗函数"`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：git status 最重要的命令，告诉你哪些文件改了、哪些已暂存、当前在哪个分支。',
        '第 3 行：git add 把指定文件的当前改动放进暂存区，这一步之后它才可能进下一次提交。',
        '第 4 行：git diff --staged 检查暂存区里到底有什么——提交前的最后一次复查。',
        '第 5 行：commit 把暂存区的内容固化成一次历史，-m 后面是这次改动的说明。'
      ],

      pitfalls: [
        'git add . 一把梭：把临时文件、密钥、大文件全加进去，提交历史再也洗不干净。',
        '提交前不看 git diff --staged：误把调试用的 print 或本地路径提交上去。',
        '以为 commit 之后就同步到远程了：commit 只在本地，还要 push。'
      ],
      confusions: [
        'git add 与 git commit：前者挑选「哪些改动进这次提交」，后者把这些改动写成一条历史。',
        'git diff 与 git diff --staged：前者看还没暂存的改动，后者看已经暂存、即将提交的改动。'
      ],
      checklist: [
        '能画出三个区的关系，并说出 add 和 commit 各跨越哪一步。',
        '能解释暂存区存在的意义（一次提交只讲一件事）。',
        '提交前会先看 git status 和 git diff --staged。'
      ],
      quiz: [
        {
          q: 'git add 把改动放进了哪里？',
          options: ['远程仓库', '暂存区（索引）', '工作区', '回收站'],
          answer: 1,
          explain: 'add 是把工作区的改动登记到暂存区，commit 才把它写进本地仓库，push 才到远程。'
        },
        {
          q: '暂存区存在的核心价值是？',
          options: [
            '备份文件',
            '让你挑选哪些改动进这一次提交，保持历史干净',
            '加速 git 运行',
            '自动解决冲突'
          ],
          answer: 1,
          explain: '暂存区是「打包台」：你可以只放这次要提交的改动，把无关修改留到下一次。'
        }
      ]
    },

    {
      id: 'k06',
      title: '提交与历史：add / commit / log / diff',
      concept: '提交是「一次有说明的存档」；message 要写清「做了什么、为什么」，log 看历史，show 看某次提交的具体改动。',
      explain: 'Git 的价值一半在回滚，一半在「读懂历史」。三个月后你回来看某次改动，commit message 只写「update」的话，等于没有历史。好的 message 有个简单规范：第一行是祈使句摘要（feat: 增加 IQR 清洗 / fix: 修正缺失值填充顺序），不超过 50 个字符；空一行再写正文，解释「为什么改」而不是「改了什么」（改了什么 diff 里都有）。前缀用 feat/fix/docs/refactor/test/chore 能让人一眼分类。git log --oneline 快速浏览，git show HEAD 看最近一次提交的完整 diff 和说明，git blame 查某一行是谁、哪次改的。这些命令在排查「这行代码什么时候变成这样」时是救命工具。',
      scenario: '线上模型今天突然崩了。git log --oneline -20 看到昨天有个提交叫「chore: 升级依赖」，git show 一看 pandas 被升到了 3.0，问题定位完成——这就是好历史的价值。',

      code: `# 在终端执行（bash）
git diff
git add -p
git commit -m "fix: 修正缺失值填充顺序"
git log --oneline -5
git show HEAD --stat`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：git diff 看工作区里还没暂存的改动，提交前先确认自己改了什么。',
        '第 3 行：git add -p 逐块挑选要暂存的改动，适合「一次提交只讲一件事」。',
        '第 4 行：commit 带上类型前缀和简短说明，这行字就是三个月后你能找到它的唯一线索。',
        '第 5 行：log --oneline -5 用一行一条的方式看最近 5 次提交，快速回顾。',
        '第 6 行：show HEAD --stat 看最近一次提交改了哪些文件、加删了多少行。'
      ],

      pitfalls: [
        'message 写「update」「fix bug」：三个月后完全不知道改了什么，等于丢失历史。',
        '一次提交混着三件事：回滚时无法只撤销其中一件，只能整次回退。',
        '用 git commit -m 提交了没 add 的文件：commit 只包含暂存区，工作区的改动仍在。'
      ],
      confusions: [
        'git log 与 git show：前者是历史列表，后者是某一次提交的具体内容。',
        'git commit 与 git commit -am：后者会自动把「已跟踪文件的修改」加进暂存区，但不会包含新文件。'
      ],
      checklist: [
        '能写出符合规范的 commit message（类型 + 摘要，必要时加正文）。',
        '能用 log --oneline 和 show 定位某次改动。',
        '知道「一次提交只做一件事」为什么重要。'
      ],
      quiz: [
        {
          q: '下面哪个 commit message 最合格？',
          options: ['update', 'fix', 'fix: 修正缺失值填充顺序导致的行数错位', '改了点东西'],
          answer: 2,
          explain: '类型前缀 + 具体做了什么 + 影响，让人一眼知道这次提交解决什么问题。'
        },
        {
          q: '想查看最近一次提交改了哪些文件，用哪个命令？',
          options: ['git status', 'git diff', 'git show HEAD --stat', 'git branch'],
          answer: 2,
          explain: 'git show HEAD 展示最近一次提交的元信息和 diff，加 --stat 只看文件级统计。'
        }
      ]
    },

    {
      id: 'k07',
      title: '分支与合并：branch / checkout / merge',
      concept: '分支是一条独立的提交线；checkout -b 新建并切换，merge 把另一条线合回来；两人改了同一文件的同一区域就会冲突。',
      explain: '分支的本质是一个可以移动的指针，成本几乎为零，所以 Git 鼓励「一个功能一个分支」。主线（main）始终保持能跑，你在 feature/xxx 上折腾，跑通了再合回来；搞砸了直接删分支，主线毫发无伤。合并时 Git 会尝试自动合并不同文件的改动；但如果两个人改了同一个文件的同一片区域，它不知道该听谁的，就停下来让你手动决定——这就是冲突。冲突不是错误，是「需要人来判断」的信号：打开文件，看到 <<<<<<< ======= >>>>>>> 三段，留下你要的版本、删掉标记，git add 标记为已解决，再 commit 完成合并。真正麻烦的是长期不合并的分支，改动越积越多，冲突越难解。',
      scenario: '你要试一个新的清洗算法，不确定效果。开 feature/iqr-clean 分支改，验证有效就 merge 回 main；无效就 git branch -d 删掉，main 上什么都没发生。',

      code: `# 在终端执行（bash）
git checkout -b feature/iqr-clean
git add src/clean.py && git commit -m "feat: 用 IQR 剔除异常值"
git checkout main
git merge feature/iqr-clean
git branch -d feature/iqr-clean`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：checkout -b 新建分支并立刻切过去，之后所有提交只影响这条线。',
        '第 3 行：add 加 commit 在这一支上留下一次提交；&& 表示前一条成功才执行后一条。',
        '第 4 行：切回主线，此时工作区变成主线的样子，你刚才的改动还在分支里。',
        '第 5 行：merge 把分支的提交合进主线；没有冲突就自动生成一个合并结果。',
        '第 6 行：-d 删除已合并的分支（未合并要用 -D 强删，删之前想清楚）。'
      ],

      pitfalls: [
        '在 main 上直接改代码：一试就崩的改动会立刻污染主线，回滚成本高。',
        '长期不合并：分支活了两周，主线改了 200 个文件，合并时冲突多到不想解。',
        '冲突时随便删标记：把 <<<<<<< 和 >>>>>>> 一起提交上去，代码直接语法错误。'
      ],
      confusions: [
        'merge 与 rebase：前者保留分叉历史、产生合并提交；后者把提交「搬」到主线末端、历史是直线，但会改写哈希。',
        'git branch 与 git checkout：前者管理分支列表，后者切换当前分支（新版也可用 git switch）。'
      ],
      checklist: [
        '能新建分支、在上面提交、合并回主线、删除分支。',
        '能解释冲突是怎么产生的，以及三步解决法（改文件 → add → commit）。',
        '知道为什么功能开发不该直接在 main 上做。'
      ],
      quiz: [
        {
          q: '两人改了同一个文件的同一行，merge 时会发生什么？',
          options: ['自动保留后提交的那个', '产生冲突，需要手动决定保留哪版', '报错退出，分支被删', '随机选一个'],
          answer: 1,
          explain: 'Git 无法判断谁的改动应该胜出，会标记冲突让你手动解决。'
        },
        {
          q: 'git checkout -b feature/x 的作用是？',
          options: ['删除分支', '新建分支并切换过去', '把分支推到远程', '合并分支'],
          answer: 1,
          explain: '-b 表示新建；不带 -b 的 checkout 只是切换已有分支。'
        }
      ]
    },

    {
      id: 'k08',
      title: '远程与协作：remote / push / pull / .gitignore',
      concept: 'remote 是远程仓库地址，push 把本地提交送上去，pull 把别人的提交拉下来；.gitignore 决定哪些文件永远不进版本库。',
      explain: '本地仓库只存在你这台机器上，硬盘坏了就没了——remote 就是那个备份 + 协作中心。git push 把本地提交推上去，git pull 把别人的提交拉下来（等价于 fetch + merge）。第一次推要 -u 绑定上游分支，之后直接 git push 就行。协作中最容易出问题的不是命令，而是「什么该进版本库」：源码、配置模板、requirements.txt 该进；数据文件（几十 MB、可重新导出）、虚拟环境（含绝对路径、几十 MB 二进制）、密钥（.env、id_rsa）、缓存（__pycache__）、日志、模型权重都不该进。这些靠 .gitignore 控制，规则按路径匹配，写在项目根目录。已经误提交过的文件要先 git rm --cached 再从 .gitignore 排除，光加规则不会自动移除。',
      scenario: '新项目第一次推远程：git remote add origin ... → git push -u origin main。同事拉下来跑不起来，一看是数据没带——正好，数据本来就该各自导出，README 里写清导出命令即可。',

      code: `# 在终端执行（bash）
git remote add origin git@github.com:you/wood-fiber.git
git push -u origin main
git pull --rebase origin main
cat .gitignore
git status --ignored`,
      codeWalk: [
        '第 1 行：注释，说明这是终端命令。',
        '第 2 行：给本地仓库起一个远程别名 origin，指向 GitHub 上的地址（SSH 形式）。',
        '第 3 行：首次推送用 -u 绑定上游，以后在这个分支上直接 git push 即可。',
        '第 4 行：拉取远程更新并变基到本地提交之后，保持历史是一条直线。',
        '第 5 行：查看忽略规则，确认哪些路径被排除在版本库之外。',
        '第 6 行：--ignored 列出被忽略的文件，用来验证 .gitignore 是否真的生效。'
      ],

      pitfalls: [
        '把 .env / 密钥提交上去：一旦推到远程，历史里永久留存，删文件也没用，只能改密钥。',
        '把数据和模型权重提交进 Git：仓库从几 MB 涨到几 GB，clone 一次要半小时。',
        '先提交了再补 .gitignore：规则对已跟踪的文件无效，必须先 git rm --cached 再提交。'
      ],
      confusions: [
        'push 与 pull：一个把本地提交送到远程，一个把远程提交取回本地，方向相反。',
        '.gitignore 与 .gitkeep：前者排除文件，后者用于「保留一个空目录」——Git 不跟踪空目录。'
      ],
      checklist: [
        '能配置 remote、首次推送、日常 pull。',
        '能写出覆盖数据、环境、缓存、密钥的 .gitignore。',
        '知道已跟踪的文件要先 rm --cached 才会被忽略。'
      ],
      quiz: [
        {
          q: '下面哪个文件绝对不该提交进 Git？',
          options: ['requirements.txt', 'README.md', '.venv/ 目录', 'src/main.py'],
          answer: 2,
          explain: '虚拟环境包含绝对路径和大量二进制，换机器就失效，应该由 requirements.txt 重建。'
        },
        {
          q: '文件已经被提交过，之后加进 .gitignore 还生效吗？',
          options: ['立即生效', '不生效，需要先 git rm --cached 停止跟踪', '需要重新 clone', '会报错'],
          answer: 1,
          explain: '.gitignore 只对未跟踪的文件生效；已跟踪的必须先从索引里移除。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '建出标准项目目录',
      level: 1,
      background: '新项目开工第一件事：目录结构。src 放源码、data 放数据、tests 放测试，一开始定好，后面才不会所有文件堆在根目录。浏览器里没有 shell，所以这里用 Python 的 os.makedirs 做等价操作，顺便把该敲的命令打印出来。',
      goal: '用 os.makedirs 建出 wood-fiber/{src,data,tests}，打印目录列表、校验结果和等价的 mkdir 命令。',
      knowledge: ['k01', 'k02'],

      requirements: [
        '用 os.makedirs(..., exist_ok=True) 建三层目录（exist_ok 等价于 mkdir -p 的「已存在不报错」）',
        '打印排序后的目录列表，以及 src 是否存在的布尔值',
        '最后一行打印等价的 shell 命令，格式固定'
      ],
      input: '无输入，目录建在当前工作目录下',
      expected: `目录: ['data', 'src', 'tests']
src 存在: True
等价命令: mkdir -p wood-fiber/{src,data,tests}`,

      accept: {
        stdout: `目录: ['data', 'src', 'tests']
src 存在: True
等价命令: mkdir -p wood-fiber/{src,data,tests}`,
        mustCode: ['os.makedirs', 'exist_ok', 'mkdir -p'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '必须真的用 os.makedirs 建目录并带 exist_ok；只 print 一行 mkdir 命令不算建了。',
          stdout: '目录列表要排序后输出（data / src / tests 按字母序）；布尔值必须是 Python 的 True 而不是 true。'
        }
      },

      hints: [
        '路径拼接用 os.path.join(root, name)，别手动拼斜杠——Windows 和 Linux 的分隔符不一样。',
        'exist_ok=True 是重点：没有它，目录已存在时会直接抛 FileExistsError。',
        '打印列表用 sorted(os.listdir(root))，布尔值用 os.path.isdir(...)。'
      ],
      solution: `import os
root = "wood-fiber"
for d in ["src", "data", "tests"]:
    os.makedirs(os.path.join(root, d), exist_ok=True)
print("目录:", sorted(os.listdir(root)))
print("src 存在:", os.path.isdir(os.path.join(root, "src")))
print("等价命令: mkdir -p wood-fiber/{src,data,tests}")`
    },

    {
      id: 't02',
      title: '虚拟环境搭建脚本',
      level: 1,
      background: '新同事要接手你的项目，第一步是配环境。你把整套命令写成脚本存进仓库，他 clone 下来执行一次就能跑。浏览器里装不了包，所以这题的产物是一段可直接执行的环境脚本。',
      goal: '生成 setup_env.sh，包含建环境、激活、装包、验证四步，并打印脚本内容与行数。',
      knowledge: ['k04'],

      requirements: [
        '脚本必须依次包含：python -m venv .venv、激活、pip 安装、python -c 验证四步',
        '把脚本写到 setup_env.sh 并原样打印出来，最后打印脚本行数',
        '命令要能在 Linux/macOS 上直接执行（激活用 source .venv/bin/activate）'
      ],
      input: '无输入，需要安装的包用 requests',
      expected: `python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install requests==2.32.3
python -c "import requests; print(requests.__version__)"
pip freeze > requirements.txt
脚本行数: 6`,

      accept: {
        stdout: `python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install requests==2.32.3
python -c "import requests; print(requests.__version__)"
pip freeze > requirements.txt
脚本行数: 6`,
        mustCode: ['venv', 'pip install', 'requirements.txt', 'python -c'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '四步缺一不可：venv 建环境、pip install 装包、python -c 验证、pip freeze 导出到 requirements.txt。',
          stdout: '脚本要原样打印（每行一条命令），最后一行才是「脚本行数: 6」；行数用 len(script.splitlines()) 算。'
        }
      },

      hints: [
        '先建一个多行字符串，把命令一行一条写好，这比拼接字符串好维护。',
        '打印脚本直接 print(script)，它会原样输出多行。',
        '行数用 script.strip().splitlines() 更稳，能避开首尾空行。'
      ],
      solution: `script = """python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install requests==2.32.3
python -c "import requests; print(requests.__version__)"
pip freeze > requirements.txt"""
open("setup_env.sh", "w", encoding="utf-8").write(script)
print(script)
print("脚本行数:", len(script.strip().splitlines()))`
    },

    {
      id: 't03',
      title: 'requirements.txt 逐行解释',
      level: 2,
      background: '项目要交给别的组复现。光有包名不够，得写清版本约束，并在旁边注明每条为什么这么写——半年后你自己也需要这份解释。',
      goal: '写一个 3 行的 requirements.txt，读回来逐行打印并附上说明。',
      knowledge: ['k04', 'k08'],

      requirements: [
        '写入 requirements.txt 三行：pandas==2.2.0、numpy>=1.26,<3、matplotlib==3.8.4',
        '读回来逐行打印，格式为「序号: 内容  # 说明」',
        '每行都要有说明，解释为什么用这种约束方式'
      ],
      input: '无输入，内容直接写在代码里',
      expected: `1: pandas==2.2.0  # 固定精确版本，保证项目可复现
2: numpy>=1.26,<3  # 允许小版本升级，但不跨大版本
3: matplotlib==3.8.4  # 画图库，版本会影响图表外观
行数: 3`,

      accept: {
        stdout: `1: pandas==2.2.0  # 固定精确版本，保证项目可复现
2: numpy>=1.26,<3  # 允许小版本升级，但不跨大版本
3: matplotlib==3.8.4  # 画图库，版本会影响图表外观
行数: 3`,
        mustCode: ['requirements.txt', '==', '>='],
        forbidCode: [],
        minLines: 7,
        failTips: {
          mustCode: '必须真的写文件再读回来，并且三种版本写法都要出现：==、>=、<。',
          stdout: '格式是「序号: 内容  # 说明」，序号从 1 开始；最后一行是总行数，别把说明行也算进去。'
        }
      },

      hints: [
        '先列出三行内容，用 "\\n".join(lines) + "\\n" 写进文件，末尾换行是好习惯。',
        '读回来用 open(...).read().splitlines()，得到干净的行列表。',
        '序号和内容用 enumerate(text, 1)，说明文字另外存一个列表，用 zip 配对。'
      ],
      solution: `lines = ["pandas==2.2.0", "numpy>=1.26,<3", "matplotlib==3.8.4"]
notes = ["固定精确版本，保证项目可复现", "允许小版本升级，但不跨大版本", "画图库，版本会影响图表外观"]
open("requirements.txt", "w", encoding="utf-8").write("\\n".join(lines) + "\\n")
text = open("requirements.txt", encoding="utf-8").read().splitlines()
for (i, line), note in zip(enumerate(text, 1), notes):
    print(f"{i}: {line}  # {note}")
print("行数:", len(text))`
    },

    {
      id: 't04',
      title: '初始化仓库与第一次提交',
      level: 2,
      background: '项目目录建好了，要变成 Git 仓库。第一次提交最容易犯的错是 git add .，把 .venv 和几十 MB 数据一起塞进去——之后仓库再也瘦不下来。',
      goal: '生成带 .gitignore 的初始化流程：写忽略规则，再给出 init/add/commit/log 的命令脚本。',
      knowledge: ['k05', 'k06', 'k08'],

      requirements: [
        '先用 Python 真的写出 .gitignore，包含 __pycache__/、.venv/、*.pyc 三条规则',
        '然后打印一段可直接执行的初始化脚本：git init、git add、git commit、git log',
        'commit message 必须是规范格式（类型前缀 + 说明），最后打印 .gitignore 的行数'
      ],
      input: '无输入，规则内容直接写在代码里',
      expected: `git init
git add .gitignore
git commit -m "chore: 初始化仓库与忽略规则"
git log --oneline
已写 .gitignore 行数: 3`,

      accept: {
        stdout: `git init
git add .gitignore
git commit -m "chore: 初始化仓库与忽略规则"
git log --oneline
已写 .gitignore 行数: 3`,
        mustCode: ['git init', 'git add', 'git commit', 'chore:'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: 'git init / add / commit 三步都要出现，message 要用「类型: 说明」的格式（这里用 chore）。',
          stdout: '只把 .gitignore 加进暂存区（不是 git add .）：这一题就是要你养成「只加该提交的文件」的习惯；脚本按顺序打印四行，最后一行是 .gitignore 的行数（3 条规则）。'
        }
      },

      hints: [
        '先写 .gitignore 文件（用 open(...).write），再打印命令脚本——顺序反了就等于先提交再补规则。',
        '命令脚本用三引号字符串，一行一条。',
        '行数用 len(rules.strip().splitlines())，注意别把首尾空行算进去。'
      ],
      solution: `rules = """__pycache__/
.venv/
*.pyc"""
open(".gitignore", "w", encoding="utf-8").write(rules + "\\n")
script = """git init
git add .gitignore
git commit -m "chore: 初始化仓库与忽略规则"
git log --oneline"""
print(script)
print("已写 .gitignore 行数:", len(rules.strip().splitlines()))`
    },

    {
      id: 't05',
      title: '分支开发与合并',
      level: 2,
      background: '新清洗算法不确定效果，不能直接改主线。标准做法：开分支 → 改 → 提交 → 合回 main → 删分支。这题把整套命令写成一个可执行脚本。',
      goal: '生成 feature 分支的开发脚本：建分支、提交、切回主线、合并、删分支。',
      knowledge: ['k07'],

      requirements: [
        '脚本按顺序包含：git checkout -b、git commit、git checkout main、git merge、git branch -d',
        '分支名用 feature/iqr-clean，commit message 要有 feat: 前缀',
        '打印脚本内容，并统计脚本里 git commit 出现了几次'
      ],
      input: '无输入，命令内容直接写在代码里',
      expected: `git checkout -b feature/iqr-clean
git add src/clean.py
git commit -m "feat: 用 IQR 剔除长度异常值"
git checkout main
git merge feature/iqr-clean
git branch -d feature/iqr-clean
提交次数: 1`,

      accept: {
        stdout: `git checkout -b feature/iqr-clean
git add src/clean.py
git commit -m "feat: 用 IQR 剔除长度异常值"
git checkout main
git merge feature/iqr-clean
git branch -d feature/iqr-clean
提交次数: 1`,
        mustCode: ['checkout -b', 'merge', 'branch -d', 'feat:'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '分支流程五步：checkout -b 建、commit 提、checkout main 切回、merge 合、branch -d 删。少一步流程就不完整。',
          stdout: '顺序必须是「先建分支提交，再切回 main 才能 merge」；合并前切回主线是新手最常漏的一步。'
        }
      },

      hints: [
        '把命令按执行顺序写进三引号字符串，顺序就是脚本的正确性。',
        'merge 之前必须先 checkout main，否则等于把 main 合进分支，方向反了。',
        '统计次数用 script.count("git commit")，注意别把注释里出现的也算进去。'
      ],
      solution: `script = """git checkout -b feature/iqr-clean
git add src/clean.py
git commit -m "feat: 用 IQR 剔除长度异常值"
git checkout main
git merge feature/iqr-clean
git branch -d feature/iqr-clean"""
print(script)
print("提交次数:", script.count("git commit"))`
    },

    {
      id: 't06',
      title: '.gitignore：什么绝不能进仓库',
      level: 2,
      background: '有人的仓库 2GB，clone 一次半小时：数据、模型权重、虚拟环境全在里面。这题要你写出正确的忽略规则，并说清楚每条的判断依据。',
      goal: '写出覆盖四类产物的 .gitignore，并打印规则数、校验结果和判断理由。',
      knowledge: ['k08', 'k05'],

      requirements: [
        '写出至少四条规则：data/、.venv/、__pycache__/、*.log',
        '真的写入 .gitignore 并读回来统计规则数、校验 data/ 是否在规则里',
        '打印一条说明，解释 data/ 和 .venv/ 为什么不该进版本库'
      ],
      input: '无输入，规则内容直接写在代码里',
      expected: `规则数: 4
data/ 被忽略: True
理由: data/ 是可重新导出的原始数据（几十 MB），.venv/ 是本机环境（含绝对路径，换机器必坏）`,

      accept: {
        stdout: `规则数: 4
data/ 被忽略: True
理由: data/ 是可重新导出的原始数据（几十 MB），.venv/ 是本机环境（含绝对路径，换机器必坏）`,
        mustCode: ['.gitignore', 'data/', '.venv/', '__pycache__'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '四条规则都要写进 .gitignore 文件：data/、.venv/、__pycache__/、*.log；只 print 理由不算。',
          stdout: '规则数是文件读完后的行数（4）；理由那句要原样输出，它是给团队看的判断依据。'
        }
      },

      hints: [
        '先把规则放进列表，用 "\\n".join(rules) 写文件，再读回来。',
        '校验用 "data/" in 读回来的行列表，返回布尔值。',
        '理由那句话要写清「可重新导出」和「含绝对路径」这两个真正的原因，而不是「文件太大」。'
      ],
      solution: `rules = ["data/", ".venv/", "__pycache__/", "*.log"]
open(".gitignore", "w", encoding="utf-8").write("\\n".join(rules) + "\\n")
text = open(".gitignore", encoding="utf-8").read().splitlines()
print("规则数:", len(text))
print("data/ 被忽略:", "data/" in text)
print("理由: data/ 是可重新导出的原始数据（几十 MB），.venv/ 是本机环境（含绝对路径，换机器必坏）")`
    }
  ]
};

// 本文件对应专题「Linux 与 Git」（stage 2 · data/topic-06.js）：8 个知识点、6 个任务。
// 知识点示例是终端命令（bash 可直接执行）；任务因浏览器无 shell/git，产物为可执行脚本与配置文件。
