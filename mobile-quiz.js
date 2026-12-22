(function () {
  'use strict';
  const topics = Object.values(window.CONTENT || {}).filter(t =>
    Array.isArray(t.knowledge) && t.knowledge.some(k => Array.isArray(k.quiz) && k.quiz.length));
  if (!topics.length) return;
  const bank = topics.flatMap(t => t.knowledge.flatMap(k => (k.quiz || [])
    .filter(q => typeof q.q === 'string' && Array.isArray(q.options) &&
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)
    .map((q, i) => ({...q, topic: t.id, title: t.title, concept: k.title,
      key: t.id + '/' + k.id + '/' + i}))));
  const key = 'ailab.mobilequiz.v1';
  let records = {};
  try { records = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(records)); } catch (_) {} };
  const make = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const launch = make('button', '手机学习 · 随身刷题', 'mq-launch');
  launch.type = 'button';
  document.body.append(launch);
  const dialog = make('dialog', undefined, 'mq-dialog');
  document.body.append(dialog);
  let queue = [], index = 0, hits = 0, mode = 'all';
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function button(text, fn, cls) {
    const b = make('button', text, cls || 'mq-button');
    b.type = 'button'; b.onclick = fn; return b;
  }
  function frame() {
    dialog.replaceChildren();
    const head = make('div', undefined, 'mq-head');
    head.append(make('strong', '手机学习 · 随身练习'), button('关闭', () => dialog.close()));
    dialog.append(head);
  }
  function menu() {
    frame();
    dialog.append(make('p', '每组最多 10 题，点选后立即查看解析。'));
    const label = make('label', '选择专题');
    const select = make('select');
    const add = (v, s) => { const o = make('option', s); o.value = v; select.append(o); };
    add('all', '全部专题'); add('wrong', '我的错题');
    topics.forEach(t => add(t.id, t.title));
    select.value = mode; label.append(select); dialog.append(label);
    dialog.append(button('开始练习', () => {
      mode = select.value;
      const pool = bank.filter(q => mode === 'all' || (mode === 'wrong' ? records[q.key] === false : q.topic === mode));
      if (!pool.length) { notice.textContent = '这个分类暂时没有题目。'; return; }
      queue = shuffle(pool).slice(0, 10); index = 0; hits = 0; question();
    }, 'mq-primary'));
    const notice = make('p', '', 'mq-note'); dialog.append(notice);
  }
  function question() {
    frame();
    const q = queue[index];
    const progress = make('div', undefined, 'mq-progress'); progress.setAttribute('role', 'progressbar'); progress.setAttribute('aria-valuenow', String(Math.round(100 * (index + 1) / queue.length))); progress.append(make('i')); progress.firstChild.style.width = (100 * (index + 1) / queue.length) + '%'; dialog.append(progress);
    dialog.append(make('p', (index + 1) + ' / ' + queue.length + ' · ' + q.title + ' · ' + q.concept, 'mq-note'));
    dialog.append(make('h2', q.q));
    const options = make('div', undefined, 'mq-options');
    const feedback = make('div', undefined, 'mq-feedback');
    let answered = false;
    q.options.forEach((opt, i) => {
      options.append(button(String.fromCharCode(65 + i) + '. ' + opt, () => {
        if (answered) return;
        answered = true;
        const correct = i === q.answer;
        if (correct) hits++;
        records[q.key] = correct; save();
        Array.from(options.children).forEach((b, j) => {
          b.disabled = true;
          if (j === q.answer) b.classList.add('mq-correct');
          else if (j === i) b.classList.add('mq-wrong');
        });
        feedback.append(make('strong', correct ? '回答正确' : '正确答案 ' + String.fromCharCode(65 + q.answer)));
        feedback.append(make('p', q.explain || '请回到该知识点复习。'));
        feedback.append(button(index + 1 < queue.length ? '下一题' : '查看结果', () => {
          index++;
          if (index < queue.length) question();
          else { frame(); dialog.append(make('h2', '本组答对 ' + hits + ' / ' + queue.length), button('返回练习菜单', menu, 'mq-primary')); }
        }, 'mq-primary'));
      }));
    });
    dialog.append(options, feedback);
  }
  launch.onclick = () => { menu(); dialog.showModal(); };
})();
