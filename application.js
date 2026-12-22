(() => {
  const uses = {
    'python-core':['数据处理脚本、自动整理表格和 AI 项目的预处理。','修改示例输入，预测变量或输出，再运行核对。'],
    numpy:['图像像素运算、模型输入转换和批量数值计算。','改变数组形状或一个维度，先预测运算结果，再验证。'],
    pandas:['清洗业务数据、合并训练数据和生成分析报表。','给示例加入一条缺失或重复记录，预测结果行数。'],
    matplotlib:['展示实验曲线、模型误差和数据分布。','替换一组数据，预测图形变化并说明原因。'],
    'data-project':['为课程研究或实习交付数据分析报告。','改变一条记录，判断统计结论是否需要调整。'],
    'linux-git':['在开发环境运行项目、记录实验版本和团队协作。','设想修改一个文件，写下下一步操作及预期状态。'],
    'debug-test':['定位训练脚本问题、验证数据处理函数和维护项目。','给示例增加一个边界输入，先预测测试结果。'],
    stats:['设计实验、解读模型评估与比较方案效果。','改变样本量或观测值，预测统计结论会怎样变化。'],
    'data-quality':['检查数据来源、统一单位和准备可靠的训练集。','给样例加入一个异常字段，判断如何记录和处理。'],
    sql:['从业务数据库提取训练样本、统计指标并连接数据表。','增加一条重复键或空值记录，预测查询输出。'],
    math:['理解模型损失、梯度更新和向量计算。','改一个数值或参数，手算结果并用代码核对。'],
    ml:['建立预测基线、选择评价指标和分析模型误差。','改变一个样本或阈值，预测指标变化。'],
    pytorch:['训练与验证神经网络，检查张量维度和梯度。','改变一个张量维度或训练设置，预测输出形状或行为。'],
    'cnn-resnet':['图像分类、视觉特征提取和迁移学习。','改变步长或输入尺寸，先计算特征图形状。'],
    opencv:['图像读取、预处理和轮廓测量。','改变阈值或核大小，预测图像处理结果。'],
    deliverable:['让同学或同事复现模型结果并接手项目。','假设换一台电脑运行，列出需要准备的环境与输入。'],
    'llm-rag':['构建带资料依据的学习助手和文档问答。','改变查询或相关文档集合，预测检索指标。'],
    agent:['设计分步骤的任务助手、工具调用和完成率评估。','加入一次工具失败，判断下一步与停止条件。'],
    backend:['把模型能力包装成可调用的应用接口。','给请求增加空字段，判断应返回什么结果。'],
    'ai-eng':['管理模型应用配置、运行指标、测试和交付。','改变一次调用耗时或失败情况，计算指标变化。']
  };
  const escape = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  function render(k, tid) {
    const use = uses[tid] || ['在相关项目中应用这一知识点。','改变示例输入并核对结果。'];
    const q = (k.quiz || [])[0];
    const key = 'ailab.application.' + tid + '.' + k.id;
    let saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch (_) {}
    let h = '<section class="application-card" data-application="' + escape(key) + '">' +
      '<div class="application-label">知识应用</div><h2>这个知识点以后用在哪？</h2>' +
      '<p><b>应用方向</b> · ' + escape(use[0]) + '</p>' +
      '<div class="application-scenario"><b>具体场景</b><p>' + escape(k.scenario || k.concept) + '</p></div>' +
      '<p><b>动手想一想</b> · ' + escape(use[1]) + '</p>';
    if (q && Array.isArray(q.options) && Number.isInteger(q.answer)) {
      h += '<div class="application-quiz" data-answer="' + q.answer + '" data-explain="' + escape(q.explain || '') + '">' +
        '<p><b>先选一个答案</b> · ' + escape(q.q) + '</p><div class="application-options">' +
        q.options.map((o,i) => '<button type="button" data-app-choice="' + i + '">' +
          String.fromCharCode(65+i) + '. ' + escape(o) + '</button>').join('') +
        '</div><p class="application-feedback" aria-live="polite"></p></div>';
    }
    if (k.code) {
      h += '<details class="application-code"><summary>展开示例代码</summary><pre><code>' +
        escape(k.code) + '</code></pre></details>';
    }
    h += '<label class="application-note">写下你的预测或应用想法（保存在本机）' +
      '<textarea rows="3" placeholder="我会在……使用它，因为……">' + escape(saved) + '</textarea></label>' +
      '<button type="button" class="application-save">保存想法</button><span class="application-saved" aria-live="polite"></span></section>';
    return h;
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-app-choice], .application-save');
    if (!button) return;
    const card = button.closest('[data-application]');
    if (!card) return;
    if (button.hasAttribute('data-app-choice')) {
      const quiz = button.closest('.application-quiz');
      const correct = button.dataset.appChoice === quiz.dataset.answer;
      quiz.querySelectorAll('button').forEach(b => {
        b.classList.toggle('chosen', b === button);
        b.setAttribute('aria-pressed', String(b === button));
      });
      quiz.querySelector('.application-feedback').textContent = (correct ? '回答正确。' : '再想一想，可以重新选择。') +
        (correct ? ' ' + quiz.dataset.explain : '');
    } else {
      const status = card.querySelector('.application-saved');
      try {
        localStorage.setItem(card.dataset.application, card.querySelector('textarea').value);
        status.textContent = '已保存';
      } catch (_) { status.textContent = '浏览器无法保存，请复制你的想法。'; }
    }
  });
  window.LAB_APPLICATION = { render, uses };
})();
