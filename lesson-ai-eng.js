window.CONTENT = window.CONTENT || {};
window.CONTENT["ai-eng"] = {
  "id": "ai-eng",
  "title": "AI 工程化",
  "subtitle": "让 AI 应用可测试、可运行、可观察",
  "why": "模型演示需要稳定的运行环境、配置和评估才能交给别人使用。工程化将调用、业务逻辑和运行记录分开。",
  "role": "在后端接口和 Agent 基础上，形成可复现的应用项目。",
  "prereq": "会使用 Python、Git，了解接口和 Agent 工作流。",
  "outcome": "能编写简单的配置、测试与运行指标汇总，并制定项目交付清单。",
  "knowledge": [
    {
      "id": "k01",
      "title": "配置与依赖",
      "concept": "配置描述运行参数，依赖清单记录运行所需的库。",
      "explain": "将模型名称、批量大小和超时等参数集中管理。不同环境可以使用不同配置。启动时检查参数范围，避免运行到一半才发现错误。项目依赖和 Python 版本应记录在说明中。",
      "scenario": "为本地演示设置默认批量大小。",
      "code": "defaults = {\"batch\": 8}\nconfig = {\"batch\": 4}\nsettings = {**defaults, **config}\nassert settings[\"batch\"] > 0\nprint(settings[\"batch\"])",
      "codeWalk": [
        "设置默认值",
        "设置覆盖值",
        "合并配置",
        "检查范围",
        "输出批量大小"
      ],
      "pitfalls": [
        "配置覆盖顺序错误会使自定义参数失效。"
      ],
      "confusions": [
        "配置控制运行行为，代码实现行为。"
      ],
      "checklist": [
        "能解释配置与依赖并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "合并字典时后面的同名键如何处理？",
          "options": [
            "覆盖前面的值",
            "自动求和",
            "必定报错",
            "忽略全部键"
          ],
          "answer": 0,
          "explain": "后出现的键值覆盖此前值。"
        }
      ]
    },
    {
      "id": "k02",
      "title": "运行指标",
      "concept": "延迟和成功率帮助观察应用运行情况。",
      "explain": "一次请求的耗时可用单调时钟测量。多次请求要观察分布，平均值可能掩盖慢请求。记录失败数量和错误类别，结合请求量理解变化。下面用固定样例计算平均耗时。",
      "scenario": "汇总三次模型调用的耗时。",
      "code": "times = [100, 150, 200]\ntotal = sum(times)\nmean = total / len(times)\nprint(mean)",
      "codeWalk": [
        "准备毫秒数据",
        "求总耗时",
        "计算平均值",
        "输出平均值"
      ],
      "pitfalls": [
        "没有请求时不能直接除以零。"
      ],
      "confusions": [
        "延迟表示单次耗时，吞吐量表示单位时间处理量。"
      ],
      "checklist": [
        "能解释运行指标并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "平均延迟能完全反映极慢请求吗？",
          "options": [
            "不能",
            "能",
            "只看请求数就能",
            "无需测量"
          ],
          "answer": 0,
          "explain": "平均值会隐藏分布尾部。"
        }
      ]
    },
    {
      "id": "k03",
      "title": "测试与交付",
      "concept": "交付应包含可运行说明、依赖和测试。",
      "explain": "先用固定输入测试业务逻辑，再测试组件之间的连接。模型输出可能变化，可以对格式和证据等稳定属性做检查。README 应写明安装、启动、示例输入和预期输出。交付前让程序在干净环境中运行一次。",
      "scenario": "验证一个指标计算函数的边界情况。",
      "code": "def rate(ok, total):\n    return ok / total if total else 0.0\nassert rate(2, 4) == 0.5\nassert rate(0, 0) == 0.0\nprint(\"Tests: OK\")",
      "codeWalk": [
        "定义成功率函数",
        "处理空输入",
        "检查正常输入",
        "检查边界",
        "输出通过标记"
      ],
      "pitfalls": [
        "测试通过只能说明已覆盖的情况符合预期。"
      ],
      "confusions": [
        "测试替身提供固定结果，真实集成测试检查实际连接。"
      ],
      "checklist": [
        "能解释测试与交付并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "交付说明至少应包含什么？",
          "options": [
            "安装与运行步骤",
            "仅项目名称",
            "仅截图",
            "只写作者"
          ],
          "answer": 0,
          "explain": "安装运行步骤使他人能够复现。"
        }
      ]
    }
  ],
  "tasks": [
    {
      "id": "t01",
      "title": "合并运行配置",
      "level": 1,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "合并默认配置与用户配置。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "默认 batch 为 8，用户设置为 4",
        "输出 Batch: 4"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Batch: 4",
      "accept": {
        "stdout": "Batch: 4",
        "mustCode": [
          "**user"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "先写默认字典",
        "用户配置放后面",
        "读取 batch"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "defaults = {\"batch\": 8}\nuser = {\"batch\": 4}\nconfig = {**defaults, **user}\nprint(f\"Batch: {config['batch']}\")"
    },
    {
      "id": "t02",
      "title": "汇总调用耗时",
      "level": 2,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "计算平均耗时。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "耗时为 100、150、200 毫秒",
        "输出 Mean: 150.0"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Mean: 150.0",
      "accept": {
        "stdout": "Mean: 150.0",
        "mustCode": [
          "sum",
          "len"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "对耗时求和",
        "除以数量",
        "保留一位小数"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "times = [100, 150, 200]\nmean = sum(times) / len(times)\nprint(f\"Mean: {mean:.1f}\")"
    }
  ]
};
