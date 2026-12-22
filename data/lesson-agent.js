window.CONTENT = window.CONTENT || {};
window.CONTENT["agent"] = {
  "id": "agent",
  "title": "Agent 工作流与评估",
  "subtitle": "用状态、工具和停止条件构建可检查的智能体",
  "why": "单次生成难以完成需要多步操作的任务。Agent 将模型决策与工具执行连接起来，每一步都需要可观察的状态和结束条件。",
  "role": "承接 RAG 与 Python，进一步把检索作为工具加入任务流程。",
  "prereq": "会写 Python 函数，理解字典和异常处理，学过 LLM 与 RAG。",
  "outcome": "能实现有步数上限的工具调度，统计任务成功率并解释失败原因。",
  "knowledge": [
    {
      "id": "k01",
      "title": "状态与执行循环",
      "concept": "Agent 循环根据当前状态选择动作，记录结果并决定是否结束。",
      "explain": "把状态想成任务记录本，里面保存目标、已完成步骤和工具结果。模型可以提出动作，程序负责验证动作并执行。每次执行都更新状态。设置最大步数可以避免反复尝试。简单固定步骤通常适合直接使用工作流。",
      "scenario": "学习助手先检索课程，再整理回答，达到步数上限时返回未完成。",
      "code": "steps = [\"检索\", \"整理\", \"完成\"]\nfor i, action in enumerate(steps, 1):\n    print(i, action)\n    if action == \"完成\":\n        break",
      "codeWalk": [
        "准备动作序列",
        "记录步数和动作",
        "展示动作",
        "判断结束",
        "退出循环"
      ],
      "pitfalls": [
        "没有停止条件可能造成无限循环。"
      ],
      "confusions": [
        "工作流的步骤通常预先定义，Agent 可动态选择步骤。"
      ],
      "checklist": [
        "能解释状态与执行循环并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "为什么设置最大步数？",
          "options": [
            "限制反复执行",
            "保证答案正确",
            "代替评估",
            "消除所有错误"
          ],
          "answer": 0,
          "explain": "步数上限限制执行次数。"
        }
      ]
    },
    {
      "id": "k02",
      "title": "工具调度",
      "concept": "工具调度将指定动作映射到可调用函数。",
      "explain": "工具需要清晰的名称、参数与返回值。程序先检查工具名称是否存在，再验证参数类型。工具失败时将错误写入状态，由流程决定重试或结束。模型生成的动作需要经过程序检查。",
      "scenario": "计算助手根据工具名称选择加法函数。",
      "code": "def add(a, b):\n    return a + b\ntools = {\"add\": add}\naction = \"add\"\nprint(tools[action](2, 3))",
      "codeWalk": [
        "定义加法",
        "返回计算结果",
        "登记工具",
        "选择动作",
        "调用并打印"
      ],
      "pitfalls": [
        "直接索引未知工具会引发 KeyError，应先检查名称。"
      ],
      "confusions": [
        "工具描述用于选择，函数负责实际执行。"
      ],
      "checklist": [
        "能解释工具调度并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "收到未知工具名时应先做什么？",
          "options": [
            "检查工具表",
            "直接调用",
            "无限重试",
            "忽略结果"
          ],
          "answer": 0,
          "explain": "先验证工具是否存在。"
        }
      ]
    },
    {
      "id": "k03",
      "title": "任务评估",
      "concept": "使用固定任务集统计完成率、步数和失败类型。",
      "explain": "评估需要提前定义成功标准。例如答案与人工标注一致且步骤未超限。完成率是成功数除以总任务数。还应记录延迟和调用次数，比较不同方案时尽量使用同一组任务。少量样例的结果存在不确定性。",
      "scenario": "比较两个学习助手版本的任务完成率。",
      "code": "results = [True, False, True]\nsuccess = sum(results)\nprint(success / len(results))",
      "codeWalk": [
        "记录任务结果",
        "统计成功数量",
        "计算完成率"
      ],
      "pitfalls": [
        "空任务集不能直接做除法。"
      ],
      "confusions": [
        "完成率与平均调用次数衡量不同维度。"
      ],
      "checklist": [
        "能解释任务评估并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "10 个任务成功 8 个，完成率是多少？",
          "options": [
            "0.2",
            "0.8",
            "1.25",
            "8"
          ],
          "answer": 1,
          "explain": "8 除以 10 等于 0.8。"
        }
      ]
    }
  ],
  "tasks": [
    {
      "id": "t01",
      "title": "统计任务成功率",
      "level": 1,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "计算任务完成率。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "结果为 True、False、True、True",
        "输出 Success: 0.75"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Success: 0.75",
      "accept": {
        "stdout": "Success: 0.75",
        "mustCode": [
          "sum"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "布尔值可按 1 和 0 求和",
        "除以总数",
        "保留两位小数"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "results = [True, False, True, True]\nsuccess = sum(results)\nrate = success / len(results)\nprint(f\"Success: {rate:.2f}\")"
    },
    {
      "id": "t02",
      "title": "限制工具执行步数",
      "level": 2,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "最多执行三个动作。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "动作依次为 search、read、answer、repeat",
        "取前 3 个动作，以逗号连接",
        "输出 Steps: search,read,answer"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Steps: search,read,answer",
      "accept": {
        "stdout": "Steps: search,read,answer",
        "mustCode": [
          "[:3]",
          "join"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "用切片限制数量",
        "将动作连接成字符串",
        "加上输出前缀"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "actions = [\"search\", \"read\", \"answer\", \"repeat\"]\nlimited = actions[:3]\nprint(\"Steps: \" + \",\".join(limited))"
    }
  ]
};
