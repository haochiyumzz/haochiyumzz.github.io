window.CONTENT = window.CONTENT || {};
window.CONTENT["llm-rag"] = {
  "id": "llm-rag",
  "title": "LLM 与 RAG",
  "subtitle": "从文档检索到带依据的回答",
  "why": "模型的参数知识可能过时。检索增强生成先找相关资料，再把资料交给模型回答。检索不到时应明确说明依据不足。",
  "role": "承接 Python、向量与模型评估，为 Agent 的知识检索工具打基础。",
  "prereq": "掌握 Python 字典、列表和基础向量运算。",
  "outcome": "能实现一个离线检索示例，计算召回率，并说明生成答案需要哪些证据。",
  "knowledge": [
    {
      "id": "k01",
      "title": "文档切分",
      "concept": "将长文档切成便于检索的片段。",
      "explain": "一本书很难作为一个检索单元。按段落或标题切分可以减少无关内容。片段过短会丢失上下文，过长会稀释主题。重叠可以保留边界信息，同时增加重复内容。实际项目应保留文档编号和位置。",
      "scenario": "课程手册分段后，为每段保存章节名。",
      "code": "text = \"abcdefghi\"\nsize, overlap = 4, 1\nchunks = [text[i:i+size] for i in range(0, len(text), size-overlap)]\nprint(chunks)",
      "codeWalk": [
        "准备文本",
        "设置长度与重叠，长度必须大于重叠",
        "按步长截取片段",
        "输出片段"
      ],
      "pitfalls": [
        "重叠等于长度会导致步长为零。"
      ],
      "confusions": [
        "字符数与模型 token 数不同。"
      ],
      "checklist": [
        "能解释文档切分并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "片段过长可能导致什么？",
          "options": [
            "主题被稀释",
            "必定提高准确率",
            "无需索引",
            "不再需要评估"
          ],
          "answer": 0,
          "explain": "较长片段可能混入大量无关内容。"
        }
      ]
    },
    {
      "id": "k02",
      "title": "检索排序",
      "concept": "根据查询与片段的相关程度排序。",
      "explain": "向量检索通常比较查询向量和文档向量。余弦相似度使用方向夹角衡量接近程度。下面用小向量演示计算，真实语义向量通常来自嵌入模型。零向量没有定义良好的余弦相似度，应单独处理。",
      "scenario": "将学生问题与课程段落向量比较，取前两项。",
      "code": "from math import sqrt\ndef cosine(a, b):\n    den = sqrt(sum(x*x for x in a) * sum(y*y for y in b))\n    return sum(x*y for x,y in zip(a,b))/den if den else 0.0\nprint(cosine([1,0], [1,1]))",
      "codeWalk": [
        "导入平方根",
        "定义相似度函数",
        "计算模长乘积",
        "处理零模长并计算点积比值",
        "输出结果"
      ],
      "pitfalls": [
        "向量维度不一致时 zip 会静默截断，实际使用应校验维度。"
      ],
      "confusions": [
        "相似度高不保证文档事实正确。"
      ],
      "checklist": [
        "能解释检索排序并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "余弦主要比较什么？",
          "options": [
            "方向",
            "文件名",
            "段落数",
            "运行时间"
          ],
          "answer": 0,
          "explain": "余弦使用归一化点积比较方向。"
        }
      ]
    },
    {
      "id": "k03",
      "title": "检索评估",
      "concept": "Recall@k 衡量前 k 个结果覆盖了多少相关文档。",
      "explain": "评估时先准备问题和人工标注的相关文档。将检索结果与标注集合求交，除以相关文档总数。若标注为空，应单独记录并明确处理规则。生成质量还需检查答案是否受到证据支持。",
      "scenario": "比较两种检索方案在同一组问题上的召回率。",
      "code": "relevant = {\"a\", \"c\"}\nretrieved = [\"a\", \"b\"]\nhits = len(relevant.intersection(retrieved))\nprint(hits / len(relevant))",
      "codeWalk": [
        "设置相关文档",
        "设置检索结果",
        "计算交集",
        "计算召回率"
      ],
      "pitfalls": [
        "把检索结果数量当作分母会得到不同指标。"
      ],
      "confusions": [
        "召回率与精确率的分母不同。"
      ],
      "checklist": [
        "能解释检索评估并复现示例",
        "能说明示例的边界情况"
      ],
      "quiz": [
        {
          "q": "相关文档有 4 个，找回 3 个，召回率是多少？",
          "options": [
            "0.25",
            "0.75",
            "1",
            "3"
          ],
          "answer": 1,
          "explain": "3 除以 4 等于 0.75。"
        }
      ]
    }
  ],
  "tasks": [
    {
      "id": "t01",
      "title": "计算召回率",
      "level": 1,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "计算一次检索的 Recall@k。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "相关集合为 a、c、d",
        "前四项为 a、b、c、e",
        "输出 Recall: 0.667（保留三位小数）"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Recall: 0.667",
      "accept": {
        "stdout": "Recall: 0.667",
        "mustCode": [
          "intersection"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "用集合去重",
        "求交集大小",
        "除以相关文档数并格式化"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "relevant = {\"a\", \"c\", \"d\"}\nresults = [\"a\", \"b\", \"c\", \"e\"]\nhits = len(relevant.intersection(results))\nprint(f\"Recall: {hits / len(relevant):.3f}\")"
    },
    {
      "id": "t02",
      "title": "按分数选片段",
      "level": 2,
      "background": "你在开发一个学习助手，需要用可复现的小程序验证方案。",
      "goal": "按得分降序选两个片段。",
      "knowledge": [
        "k01",
        "k02",
        "k03"
      ],
      "requirements": [
        "数据为 [(a,0.2),(b,0.9),(c,0.7)]，编号用字符串",
        "按分数降序输出前两项编号",
        "输出 Top: b,c"
      ],
      "input": "使用题目给定的内置数据，无需联网。",
      "expected": "Top: b,c",
      "accept": {
        "stdout": "Top: b,c",
        "mustCode": [
          "sorted"
        ],
        "forbidCode": [],
        "minLines": 3
      },
      "hints": [
        "用 sorted",
        "key 取第二项",
        "reverse=True 后切片"
      ],
      "starter": "# 在这里编写 Python 代码\n",
      "solution": "scores = [(\"a\",0.2), (\"b\",0.9), (\"c\",0.7)]\nranked = sorted(scores, key=lambda x: x[1], reverse=True)\nids = [item[0] for item in ranked[:2]]\nprint(\"Top: \" + \",\".join(ids))"
    }
  ]
};
