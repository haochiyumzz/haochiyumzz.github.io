window.CONTENT = window.CONTENT || {};
window.CONTENT["backend"] = {
  "id": "backend",
  "title": "AI 后端接口基础",
  "subtitle": "把模型调用封装成可验证的服务接口",
  "why": "AI 应用需要接收请求、校验输入并返回结果。接口层将业务逻辑与传输细节分开，便于测试和维护。",
  "role": "连接 Python 基础与 Agent 工程实践。",
  "prereq": "会用 Python 函数、字典和 JSON。",
  "outcome": "能设计简单请求响应结构，处理缺失字段并编写接口逻辑测试。",
  "knowledge": [
    {
      "id": "k01",
      "title": "请求与响应",
      "concept": "HTTP 接口接收请求并返回状态码和响应内容。",
      "explain": "客户端发送请求，服务端解析参数并执行逻辑。常见 JSON 接口用对象传递数据。成功通常返回 200，输入不符合要求可返回 400。实际服务可以使用 FastAPI 等框架。先把处理逻辑写成普通函数便于测试。",
      "scenario": "聊天接口接收包含 question 的对象。",
      "code": "def handle(payload):\n    question = payload.get(\"question\", \"\")\n    if not isinstance(question, str) or not question.strip():\n        return 400, {\"error\": \"empty question\"}\n    return 200, {\"answer\": question.strip()}\nprint(handle({\"question\": \" hi \"}))",
      "codeWalk": [
        "定义处理函数",
        "读取字段",
        "检查类型和内容",
        "返回错误",
        "返回结果",
        "调用示例"
      ],
      "pitfalls": [
        "缺失字段直接索引可能产生异常。"
      ],
      "confusions": [
        "状态码描述请求处理结果，JSON 承载数据。"
      ],
      "checklist": [
        "能解释请求与响应并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "输入格式错误常用哪个状态码？",
          "options": [
            "200",
            "400",
            "201",
            "302"
          ],
          "answer": 1,
          "explain": "400 表示请求有误。"
        }
      ]
    },
    {
      "id": "k02",
      "title": "JSON 序列化",
      "concept": "序列化把数据对象转换成 JSON 文本。",
      "explain": "Python 字典可以用 json.dumps 转成文本。接收端用 json.loads 解析。JSON 的对象键是字符串，也支持数组、数字和布尔值等。中文输出可用 ensure_ascii=False 保持可读。",
      "scenario": "将回答对象编码为 JSON。",
      "code": "import json\nresult = {\"answer\": \"你好\"}\ntext = json.dumps(result, ensure_ascii=False)\nprint(text)",
      "codeWalk": [
        "导入模块",
        "构造对象",
        "编码中文 JSON",
        "输出文本"
      ],
      "pitfalls": [
        "自定义对象通常需要先转换成 JSON 支持的类型。"
      ],
      "confusions": [
        "loads 解析文本，dumps 生成文本。"
      ],
      "checklist": [
        "能解释JSON 序列化并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "解析 JSON 字符串用哪个函数？",
          "options": [
            "dumps",
            "loads",
            "print",
            "str"
          ],
          "answer": 1,
          "explain": "loads 读取 JSON 字符串。"
        }
      ]
    },
    {
      "id": "k03",
      "title": "测试处理逻辑",
      "concept": "单元测试用固定输入检查函数的实际结果。",
      "explain": "将请求处理逻辑独立出来后，可以直接传入字典测试。至少覆盖正常输入、缺失字段和空字符串。断言失败时测试会报告错误。真实模型调用可用固定替身验证接口逻辑。",
      "scenario": "检查空问题是否返回 400。",
      "code": "def validate(q):\n    return 200 if isinstance(q, str) and q.strip() else 400\nassert validate(\"hello\") == 200\nassert validate(\"\") == 400\nprint(\"Tests: OK\")",
      "codeWalk": [
        "定义验证函数",
        "判断非空字符串",
        "检查正常情况",
        "检查空值",
        "输出结果"
      ],
      "pitfalls": [
        "只测试正常情况会遗漏边界问题。"
      ],
      "confusions": [
        "单元测试检查局部逻辑，集成测试检查组件协作。"
      ],
      "checklist": [
        "能解释测试处理逻辑并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "哪项适合作为边界测试？",
          "options": [
            "空字符串",
            "只改注释",
            "文件名长度",
            "界面颜色"
          ],
          "answer": 0,
          "explain": "空字符串可验证输入校验。"
        }
      ]
    }
  ],
  "tasks": [
    {
      "id": "t01",
      "title": "校验问题字段",
      "level": 1,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "判断请求是否包含非空问题。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "输入为 question 字段值为两个空格",
        "输出 Status: 400"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Status: 400",
      "accept": {
        "stdout": "Status: 400",
        "mustCode": [
          "strip"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "读取字段",
        "去除首尾空白",
        "选择状态码"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "payload = {\"question\": \"  \"}\nq = payload.get(\"question\", \"\")\nstatus = 200 if isinstance(q, str) and q.strip() else 400\nprint(f\"Status: {status}\")"
    },
    {
      "id": "t02",
      "title": "生成 JSON 响应",
      "level": 2,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "序列化包含 answer 的对象。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "answer 值为 你好",
        "输出 JSON 文本后另起一行输出 Done"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Done",
      "accept": {
        "stdout": "Done",
        "mustCode": [
          "json.dumps"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "准备字典",
        "调用 dumps",
        "打印完成标记"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "import json\nresult = {\"answer\": \"你好\"}\nprint(json.dumps(result, ensure_ascii=False))\nprint(\"Done\")"
    }
  ]
};
