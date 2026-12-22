// data/extra-linux-git.js —— 分级练习（简单 / 中等 / 困难各 3 题）
// 每题都带参考答案、分步讲解、常见错误和验收标准；题目按专题知识点挂接。
window.CONTENT = window.CONTENT || {};
(function () {
  var t = window.CONTENT["linux-git"];
  if (!t) { return; }
  var items = [
  {
    "id": "x01",
    "level": 1,
    "title": "进目录、看文件：pwd / cd / ls 在做什么",
    "background": "终端里 90% 的「找不到文件」，都是因为当前目录不对。这条链路只有三步：确认自己在哪（pwd）、切过去（cd）、看看有什么（ls）。浏览器里没有 shell，这里用 Python 的等价操作把结果和命令一起打出来。",
    "goal": "建出 project/notes.txt，打印三条等价命令和目录内容。",
    "knowledge": [
      "k01",
      "k02"
    ],
    "requirements": [
      "创建 project 目录和 notes.txt",
      "打印 pwd / cd project / ls 三条等价命令",
      "打印 project 里的文件名列表（排序后）"
    ],
    "input": "无输入",
    "hints": [
      "os.makedirs(..., exist_ok=True) 等价于 mkdir -p。",
      "os.listdir 返回的是名字列表，排序后输出更稳定。",
      "写文件用 with open(..., \"w\", encoding=\"utf-8\")。"
    ],
    "solution": "import os\n\nos.makedirs(\"project\", exist_ok=True)\nwith open(os.path.join(\"project\", \"notes.txt\"), \"w\", encoding=\"utf-8\") as f:\n    f.write(\"hello\\n\")\n\nprint(\"$ pwd\")\nprint(\"$ cd project\")\nprint(\"$ ls\")\nprint(\"内容:\", sorted(os.listdir(\"project\")))\n",
    "mustCode": [
      "makedirs",
      "listdir"
    ],
    "minLines": 6,
    "steps": [
      "pwd 打印当前目录，是排查路径问题的第一步。",
      "cd project 切换目录，之后的相对路径都相对它解析。",
      "ls 列出目录内容，确认文件真的在这里。",
      "Python 里对应 makedirs / listdir，语义一致，可以互相印证。"
    ],
    "pitfalls": [
      "不确认当前目录就执行 rm 或覆盖操作，最容易伤到别的文件。",
      "相对路径写错一层，命令就报 No such file or directory。"
    ],
    "acceptance": [
      "输出里有三条命令提示和内容列表 ['notes.txt']。"
    ],
    "edge": "如果 project 已经存在，mkdir 会报错，加 -p 才安全——这就是 exist_ok 的意义。",
    "expected": "$ pwd\n$ cd project\n$ ls\n内容: ['notes.txt']",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "内容: ['notes.txt']",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果 project 已经存在，mkdir 会报错，加 -p 才安全——这就是 exist_ok 的意义。"
        }
      ],
      "mustCode": [
        "makedirs",
        "listdir"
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
    "title": "用一条命令建出项目骨架",
    "background": "新项目开工第一件事是目录结构。手敲三次 mkdir 容易漏，用 mkdir -p 一行能建出多层目录，已存在也不报错。",
    "goal": "建出 my_project/{data,src,outputs}，打印等价命令和目录列表。",
    "knowledge": [
      "k02"
    ],
    "requirements": [
      "用 os.makedirs 建三层目录，带 exist_ok=True",
      "打印等价 mkdir -p 命令",
      "打印排序后的目录列表"
    ],
    "input": "无输入",
    "hints": [
      "循环三个子目录名即可。",
      "打印的命令里用大括号展开形式更贴近真实写法。"
    ],
    "solution": "import os\n\nroot = \"my_project\"\nfor d in [\"data\", \"src\", \"outputs\"]:\n    os.makedirs(os.path.join(root, d), exist_ok=True)\n\nprint(\"等价命令: mkdir -p my_project/{data,src,outputs}\")\nprint(\"目录:\", sorted(os.listdir(root)))\n",
    "mustCode": [
      "makedirs",
      "exist_ok"
    ],
    "minLines": 5,
    "steps": [
      "mkdir -p 的 -p 有两个作用：自动建父目录、已存在不报错。",
      "os.makedirs(path, exist_ok=True) 与之一一对应。",
      "排序后输出，避免不同系统返回顺序不同导致比对失败。"
    ],
    "pitfalls": [
      "漏掉 exist_ok，第二次运行直接 FileExistsError。",
      "把目录名写成中文空格混排，复制到终端会出错。"
    ],
    "acceptance": [
      "目录列表为 data / outputs / src 三个。"
    ],
    "edge": "如果要建到三层嵌套（src/utils/io），一条 mkdir -p 也能搞定，试试看。",
    "expected": "等价命令: mkdir -p my_project/{data,src,outputs}\n目录: ['data', 'outputs', 'src']",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "目录: ['data', 'outputs', 'src']",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果要建到三层嵌套（src/utils/io），一条 mkdir -p 也能搞定，试试看。"
        }
      ],
      "mustCode": [
        "makedirs",
        "exist_ok"
      ],
      "forbidCode": [],
      "minLines": 5,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x03",
    "level": 1,
    "title": "写一个脚本并运行它",
    "background": "把代码写进文件再执行，是比交互式敲一行更可靠的工作方式：可重复、可版本管理、可交给别人跑。",
    "goal": "写出 hello.py，打印运行命令，并真正执行它。",
    "knowledge": [
      "k02",
      "k04"
    ],
    "requirements": [
      "用 with open 写入 hello.py",
      "打印运行命令 python hello.py",
      "用 exec 执行文件内容，看到输出"
    ],
    "input": "无输入",
    "hints": [
      "文件内容是一行 print。",
      "exec(compile(源码, 文件名, \"exec\")) 可以执行字符串代码。"
    ],
    "solution": "with open(\"hello.py\", \"w\", encoding=\"utf-8\") as f:\n    f.write('print(\"Hello, Python\")\\n')\n\nprint(\"已写入 hello.py\")\nprint(\"运行命令: python hello.py\")\nexec(compile(open(\"hello.py\", encoding=\"utf-8\").read(), \"hello.py\", \"exec\"))\n",
    "mustCode": [
      "open(",
      "python hello.py"
    ],
    "minLines": 4,
    "steps": [
      "写文件用 \"w\" 模式，注意这会覆盖同名文件。",
      "终端里执行脚本是 python hello.py，Python 解释器按顺序执行文件内容。",
      "exec 在浏览器里模拟「运行这个文件」，效果等价于终端执行。"
    ],
    "pitfalls": [
      "用 >> 追加却以为是覆盖，或者反过来。",
      "文件路径写相对路径，但当前目录不是脚本所在目录。"
    ],
    "acceptance": [
      "输出 Hello, Python，并打印运行命令。"
    ],
    "edge": "如果是 Windows 且装了多个 Python，可能需要 py hello.py 或指定解释器路径。",
    "expected": "已写入 hello.py\n运行命令: python hello.py\nHello, Python",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "Hello, Python",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果是 Windows 且装了多个 Python，可能需要 py hello.py 或指定解释器路径。"
        }
      ],
      "mustCode": [
        "open(",
        "python hello.py"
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
    "title": "相对路径到底相对谁",
    "background": "脚本里写 open(\"data/scores.txt\") 能不能读到，取决于「运行时的工作目录」，而不是 .py 文件所在目录。这是新手最常误解的一点。",
    "goal": "切到 my_project 后，用相对路径读到 data/scores.txt。",
    "knowledge": [
      "k01"
    ],
    "requirements": [
      "先建 my_project/data/scores.txt",
      "os.chdir 进入 my_project",
      "用 Path(\"data\") / \"scores.txt\" 读取并打印行数"
    ],
    "input": "scores.txt 内容为两行「姓名,分数」",
    "hints": [
      "Path(a) / b 比手拼字符串安全。",
      "chdir 改变的是整个进程的当前目录。"
    ],
    "solution": "import os\nfrom pathlib import Path\n\nos.makedirs(\"my_project/data\", exist_ok=True)\nPath(\"my_project/data/scores.txt\").write_text(\"Mia,88\\nNoah,92\\n\", encoding=\"utf-8\")\n\nos.chdir(\"my_project\")\npath = Path(\"data\") / \"scores.txt\"\nwith path.open(\"r\", encoding=\"utf-8\") as file:\n    text = file.read()\n\nprint(\"相对路径:\", path.as_posix())\nprint(\"读到行数:\", len(text.strip().splitlines()))\n",
    "mustCode": [
      "chdir",
      "Path("
    ],
    "minLines": 8,
    "steps": [
      "相对路径从当前工作目录开始解析，不是从脚本文件位置开始。",
      "os.chdir 切换工作目录后，\"data/scores.txt\" 才会指向 my_project 下的文件。",
      "pathlib 的 / 运算符拼接路径，跨平台不用管分隔符。",
      "读文件后统计行数，能立刻确认有没有读错文件。"
    ],
    "pitfalls": [
      "以为相对路径总相对 .py 文件，用 IDE 运行和在终端运行结果不一样。",
      "手拼 \"data\\\\scores.txt\"，换系统就错。"
    ],
    "acceptance": [
      "输出相对路径 data/scores.txt，行数 2。"
    ],
    "edge": "如果脚本要被别人从任意目录调用，应该用 __file__ 定位项目根目录，而不是依赖当前目录。",
    "expected": "相对路径: data/scores.txt\n读到行数: 2",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "读到行数: 2",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果脚本要被别人从任意目录调用，应该用 __file__ 定位项目根目录，而不是依赖当前目录。"
        }
      ],
      "mustCode": [
        "chdir",
        "Path("
      ],
      "forbidCode": [],
      "minLines": 8,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x05",
    "level": 2,
    "title": "Git 四步：init / status / add / commit",
    "background": "Git 的核心是三个区：工作区改文件、暂存区挑要提交的改动、仓库保存版本。很多人卡在「git add 之后以为已经提交」。",
    "goal": "按正确顺序打印四步命令，并说清 add 与 commit 的区别。",
    "knowledge": [
      "k05",
      "k06"
    ],
    "requirements": [
      "依次打印 git init、git status、git add hello.py、git status、git commit -m ...",
      "打印一行说明 add 和 commit 的区别"
    ],
    "input": "无输入",
    "hints": [
      "命令顺序有依赖：先 init 才能 add。",
      "commit 的 -m 后面接提交信息，用双引号包住。"
    ],
    "solution": "steps = [\n    \"git init\",\n    \"git status\",\n    \"git add hello.py\",\n    \"git status\",\n    'git commit -m \"Add hello script\"',\n]\n\nprint(\"命令序列:\")\nfor i, cmd in enumerate(steps, 1):\n    print(f\"{i}. {cmd}\")\n\nprint(\"关键区别: git add 只是把改动放进暂存区，git commit 才写入版本历史\")\n",
    "mustCode": [
      "git add",
      "git commit"
    ],
    "minLines": 6,
    "steps": [
      "git init 在当前目录创建 .git，之后才有版本控制。",
      "git status 是最常用的命令，随时告诉你哪些文件被改了、有没有暂存。",
      "git add 把改动放进暂存区，这一步只是「挑选」，还没保存版本。",
      "git commit 把暂存区的内容写成一次提交，历史里才真正多一个版本。"
    ],
    "pitfalls": [
      "git add 之后以为已经提交。",
      "忘记写 -m，进入编辑器不会退出。"
    ],
    "acceptance": [
      "输出命令序列，且包含 add 与 commit 区别那一行。"
    ],
    "edge": "如果只想提交部分改动，git add -p 可以逐块挑选，比整个文件提交更精细。",
    "expected": "命令序列:\n1. git init\n2. git status\n3. git add hello.py\n4. git status\n5. git commit -m \"Add hello script\"\n关键区别: git add 只是把改动放进暂存区，git commit 才写入版本历史",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "关键区别: git add 只是把改动放进暂存区，git commit 才写入版本历史",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果只想提交部分改动，git add -p 可以逐块挑选，比整个文件提交更精细。"
        }
      ],
      "mustCode": [
        "git add",
        "git commit"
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
    "title": "看清改动，再决定要不要丢弃",
    "background": "git restore 会直接丢掉未提交的修改。动手之前必须先 git diff 看清楚改了什么——这是不可逆操作。",
    "goal": "打印查看差异、恢复工作区、取消暂存三步，并说明各自后果。",
    "knowledge": [
      "k06"
    ],
    "requirements": [
      "打印 git diff 与示例改动",
      "打印 git restore 与其后果",
      "打印 git restore --staged 与「改动仍保留」的区别"
    ],
    "input": "无输入",
    "hints": [
      "git diff 看工作区 vs 暂存区。",
      "--staged 只影响暂存区，不动文件内容。"
    ],
    "solution": "print(\"$ git diff\")\nprint(\"+ print('new line')  # 工作区里尚未暂存的改动\")\nprint(\"$ git restore hello.py\")\nprint(\"恢复完成: 工作区回到最近一次提交的内容，未提交的改动被丢弃\")\nprint(\"$ git restore --staged hello.py\")\nprint(\"取消暂存: 改动仍保留在工作区，只是不再被标记为待提交\")\n",
    "mustCode": [
      "git diff",
      "git restore"
    ],
    "minLines": 4,
    "steps": [
      "git diff 显示工作区相对暂存区的差异，是丢弃前的最后一道检查。",
      "git restore 文件名 会把工作区文件恢复到已提交状态，未提交改动丢失。",
      "git restore --staged 只把文件撤出暂存区，文件内容的改动仍在。",
      "两者顺序通常是：先取消暂存，再决定是否恢复内容。"
    ],
    "pitfalls": [
      "不看 diff 直接 restore，丢掉半天的工作。",
      "把 --staged 当成恢复内容。"
    ],
    "acceptance": [
      "三行说明都在，且区分清「丢内容」和「只取消暂存」。"
    ],
    "edge": "如果真的误丢改动，还有救吗？提交过就能找回，从未提交就基本没有。",
    "expected": "$ git diff\n+ print('new line')  # 工作区里尚未暂存的改动\n$ git restore hello.py\n恢复完成: 工作区回到最近一次提交的内容，未提交的改动被丢弃\n$ git restore --staged hello.py\n取消暂存: 改动仍保留在工作区，只是不再被标记为待提交",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "恢复完成",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果真的误丢改动，还有救吗？提交过就能找回，从未提交就基本没有。"
        }
      ],
      "mustCode": [
        "git diff",
        "git restore"
      ],
      "forbidCode": [],
      "minLines": 4,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x07",
    "level": 3,
    "title": ".gitignore 写给未来的自己",
    "background": "虚拟环境、缓存、密钥文件都不该进仓库。但 .gitignore 只对「未跟踪」的文件生效，已经提交过的文件加规则也不会自动消失。",
    "goal": "写出 .gitignore 内容，并说明已提交文件该怎么处理。",
    "knowledge": [
      "k08"
    ],
    "requirements": [
      "把 venv/、__pycache__/、*.py[cod]、.env 写入 .gitignore",
      "打印文件内容",
      "说明已提交文件要用 git rm --cached 处理"
    ],
    "input": "无输入",
    "hints": [
      "写文件用 utf-8，一行一条规则。",
      "打印时去掉末尾空行更整齐。"
    ],
    "solution": "lines = [\"venv/\", \"__pycache__/\", \"*.py[cod]\", \".env\"]\nwith open(\".gitignore\", \"w\", encoding=\"utf-8\") as f:\n    f.write(\"\\n\".join(lines) + \"\\n\")\n\nprint(\"写入 .gitignore:\")\nprint(open(\".gitignore\", encoding=\"utf-8\").read().strip())\nprint(\"已提交过的文件: 先 git rm --cached .env 再提交，忽略规则才会对它生效\")\n",
    "mustCode": [
      ".gitignore",
      "rm --cached"
    ],
    "minLines": 5,
    "steps": [
      "venv/ 和 __pycache__/ 是本地环境产物，别人重新装就有，不该进仓库。",
      "*.py[cod] 覆盖 .pyc/.pyo 这类编译缓存。",
      ".env 存的是密钥，泄露等于把密码公开。",
      "已经提交过的文件不受新规则影响，必须 git rm --cached 从索引里移除。",
      "即便移除了，历史提交里仍有密钥——真正泄露过就必须换密钥。"
    ],
    "pitfalls": [
      "以为加了 .gitignore 就万事大吉。",
      "把 .env 提交后又只删文件，历史里还留着。"
    ],
    "acceptance": [
      ".gitignore 内容四行正确，且说明 rm --cached 这一步。"
    ],
    "edge": "如果团队里有人已经提交了 venv，你加规则也没用。这时要不要全组一起清理历史？",
    "expected": "写入 .gitignore:\nvenv/\n__pycache__/\n*.py[cod]\n.env\n已提交过的文件: 先 git rm --cached .env 再提交，忽略规则才会对它生效",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "git rm --cached",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果团队里有人已经提交了 venv，你加规则也没用。这时要不要全组一起清理历史？"
        }
      ],
      "mustCode": [
        ".gitignore",
        "rm --cached"
      ],
      "forbidCode": [],
      "minLines": 5,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x08",
    "level": 3,
    "title": "撤销前先留一份补丁",
    "background": "暂存了一堆改动又不想提交，直接 restore 就没了。稳妥做法是先把差异导出成 patch 文件，再撤销——后悔了还能打回来。",
    "goal": "打印「导补丁 → 取消暂存 → 恢复工作区」的正确顺序，并说明为什么。",
    "knowledge": [
      "k06"
    ],
    "requirements": [
      "依次打印四条命令",
      "说明顺序的原因：先备份再撤销",
      "点出 git diff --cached 与 git status 各自的用途"
    ],
    "input": "无输入",
    "hints": [
      "--cached 表示看暂存区，配合重定向写文件。",
      "顺序错了就先丢数据，补丁也没了。"
    ],
    "solution": "steps = [\n    \"git diff --cached > report_changes.patch\",\n    \"git restore --staged report.py\",\n    \"git restore report.py\",\n    \"git status\",\n]\nfor cmd in steps:\n    print(\"$\", cmd)\n\nprint(\"顺序要点: 先导出补丁，再取消暂存，最后恢复工作区\")\nprint(\"git diff --cached: 查看已暂存的改动；git status: 确认当前状态是否干净\")\n",
    "mustCode": [
      "patch",
      "git restore"
    ],
    "minLines": 6,
    "steps": [
      "--cached 表示比较「暂存区 vs 上次提交」，正是你要撤销的那部分改动。",
      "重定向 > 把差异写进 patch 文件，等于留了一份可恢复的备份。",
      "取消暂存让文件回到「未暂存」状态，内容还没丢。",
      "最后 restore 才真正丢弃工作区改动，所以必须在备份之后。",
      "收尾 git status 确认状态干净，避免漏掉别的文件。"
    ],
    "pitfalls": [
      "顺序颠倒，先 restore 再想备份，已经晚了。",
      "把 patch 文件也提交进仓库，污染历史。"
    ],
    "acceptance": [
      "四条命令顺序正确，且说明「先导出补丁」。"
    ],
    "edge": "patch 文件怎么用回来？git apply report_changes.patch 可以重新应用。",
    "expected": "$ git diff --cached > report_changes.patch\n$ git restore --staged report.py\n$ git restore report.py\n$ git status\n顺序要点: 先导出补丁，再取消暂存，最后恢复工作区\ngit diff --cached: 查看已暂存的改动；git status: 确认当前状态是否干净",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "先导出补丁",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "patch 文件怎么用回来？git apply report_changes.patch 可以重新应用。"
        }
      ],
      "mustCode": [
        "patch",
        "git restore"
      ],
      "forbidCode": [],
      "minLines": 6,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  },
  {
    "id": "x09",
    "level": 3,
    "title": "合并冲突：看清标记再动手",
    "background": "两个人改了同一行，Git 不会替你选，它把两边都写进文件并打上冲突标记。解决冲突就是「人工决策 + 清理标记 + 重新提交」。",
    "goal": "打印冲突标记示例，并给出四步解决流程。",
    "knowledge": [
      "k07"
    ],
    "requirements": [
      "打印 <<<<<<< / ======= / >>>>>>> 三段标记和两侧内容",
      "给出四步：定内容、删标记、git add、git commit",
      "点明只删标记不核对内容的风险"
    ],
    "input": "无输入",
    "hints": [
      "标记里的 HEAD 指当前分支，另一侧是待合并分支。",
      "解决完必须 git add 才算标记为已解决。"
    ],
    "solution": "print(\"<<<<<<< HEAD\")\nprint(\"timeout = 10\")\nprint(\"=======\")\nprint(\"timeout = 30\")\nprint(\">>>>>>> feature\")\nprint(\"1. 手动决定最终内容，例如 timeout = 30\")\nprint(\"2. 删除三行冲突标记\")\nprint(\"3. git add config.txt\")\nprint('4. git commit -m \"Resolve config merge conflict\"')\n",
    "mustCode": [
      "<<<<<<<",
      "git add"
    ],
    "minLines": 8,
    "steps": [
      "冲突标记把「当前分支内容」和「待合并内容」都保留下来，等人决定。",
      "第一步是想清楚最终要哪个值（或两者结合），不是机械删标记。",
      "标记必须全部删除，否则文件里会留下非法文本。",
      "git add 告诉 Git 这个文件已解决，git commit 才真正完成合并。"
    ],
    "pitfalls": [
      "只删标记不核对内容，配置可能变成错的。",
      "解决后忘记 git add，合并一直挂起。"
    ],
    "acceptance": [
      "冲突标记与四步流程都打印出来，且点明风险。"
    ],
    "edge": "如果这个文件其实不该被跟踪（比如本地配置），也许应该加进 .gitignore 而不是每次解决冲突。",
    "expected": "<<<<<<< HEAD\ntimeout = 10\n=======\ntimeout = 30\n>>>>>>> feature\n1. 手动决定最终内容，例如 timeout = 30\n2. 删除三行冲突标记\n3. git add config.txt\n4. git commit -m \"Resolve config merge conflict\"",
    "accept": {
      "checks": [
        {
          "type": "lines",
          "min": 1,
          "contains": "删除三行冲突标记",
          "focus": "对着预期输出逐行比，关键结论那行要一字不差（中文标点也算）。"
        },
        {
          "type": "edge",
          "name": "边界自查",
          "note": "如果这个文件其实不该被跟踪（比如本地配置），也许应该加进 .gitignore 而不是每次解决冲突。"
        }
      ],
      "mustCode": [
        "<<<<<<<",
        "git add"
      ],
      "forbidCode": [],
      "minLines": 8,
      "failTips": {
        "stdout": "输出里必须出现关键结论那一行，注意数字精度、分隔符和中文标点。"
      }
    }
  }
];
  items.forEach(function (x) { x.set = 'graded'; });
  t.tasks = (t.tasks || []).concat(items);
})();
