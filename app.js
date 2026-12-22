/* AI 技术成长实验室 —— 路由 / 渲染 / 进度 / 验收引擎
 * 依赖：data/meta.js（window.META）、data/topic-XX.js（window.CONTENT）
 * 不依赖任何框架、不 fetch、不做构建；file:// 双击即可运行。
 */
(function () {
  'use strict';

  var META = window.META || { stages: [], topics: {} };
  var CONTENT = window.CONTENT || {};

  var KEY_PROGRESS = 'ailab.progress.v1';   // 进度（SPEC §5）
  var KEY_WRONG = 'ailab.wrong.v1';         // 错题本
  var KEY_DRAFT = 'ailab.draft.v1';         // 未提交的代码草稿
  var KEY_DIAG = 'ailab.diag.v1';           // 入门诊断结果 + 跳过标记（评审点 2/9）

  // Pyodide 的可选 CDN；按顺序尝试，全部失败才降级为手动模式
  var PY_SOURCES = [
    'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
    'https://fastly.jsdelivr.net/pyodide/v0.26.4/full/',
    'https://gcore.jsdelivr.net/pyodide/v0.26.4/full/'
  ];
  var PY_TIMEOUT = 12000;

  var STEPS = ['概念', '场景', '代码', '坑与易混', '自测'];
  var LEVEL_TEXT = { 1: 'L1 · 基础', 2: 'L2 · 组合', 3: 'L3 · 简单应用' };
  var LETTER = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* ================= 0. 工具 ================= */

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var ICONS = {
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
    play: '<path d="M7 4l12 8-12 8z"/>',
    warn: '<path d="M12 3l9 16H3l9-16z"/><path d="M12 9v5"/><path d="M12 17h.01"/>',
    lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    book: '<path d="M4 5a2 2 0 012-2h12v18H6a2 2 0 01-2-2z"/><path d="M8 7h8"/>',
    arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6L4 20h16L14 9V3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };

  function icon(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  }

  function pbar(rate, cls) {
    var pct = Math.max(0, Math.min(100, Math.round((rate || 0) * 100)));
    return '<div class="bar ' + (cls || '') + '" role="progressbar" aria-valuenow="' + pct +
      '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>';
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function fmtDate(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function ago(ts) {
    var s = (Date.now() - ts) / 1000;
    if (s < 90) return '刚刚';
    if (s < 3600) return Math.floor(s / 60) + ' 分钟前';
    if (s < 86400) return Math.floor(s / 3600) + ' 小时前';
    if (s < 86400 * 7) return Math.floor(s / 86400) + ' 天前';
    return fmtDate(ts);
  }

  function paragraphs(text) {
    return String(text || '').split('\n').filter(Boolean).map(function (p) {
      return '<p>' + esc(p) + '</p>';
    }).join('');
  }

  var toastTimer = null;
  function toast(msg) {
    var t = el('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  /* ================= 1. 存储 ================= */

  var PROGRESS = {}, WRONG = {}, DRAFTS = {}, DIAG = {}, storeOK = true;

  function readJSON(key) {
    var raw = null;
    try { raw = window.localStorage.getItem(key); }
    catch (e) { storeOK = false; return null; }
    if (raw === null) return null;
    try {
      var v = JSON.parse(raw);
      return v && typeof v === 'object' ? v : null;
    } catch (e) { return null; }
  }

  function writeJSON(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      storeOK = false;
      renderStoreState();
      return false;
    }
  }

  function probeStore() {
    try {
      window.localStorage.setItem('__ailab_probe__', '1');
      window.localStorage.removeItem('__ailab_probe__');
      return true;
    } catch (e) { return false; }
  }

  function initState() {
    PROGRESS = readJSON(KEY_PROGRESS) || {};
    WRONG = readJSON(KEY_WRONG) || {};
    DRAFTS = readJSON(KEY_DRAFT) || {};
    if (!probeStore()) storeOK = false;
  }

  function renderStoreState() {
    var e = el('store-state');
    if (!e) return;
    if (storeOK) {
      e.textContent = '进度保存在本机浏览器';
      e.className = '';
    } else {
      e.textContent = '本地存储不可用，进度不会保存';
      e.className = 'warn';
    }
  }

  /* ================= 2. 进度模型（SPEC §5） ================= */

  function topicBag(id) {
    if (!PROGRESS[id] || typeof PROGRESS[id] !== 'object') PROGRESS[id] = {};
    return PROGRESS[id];
  }

  function kStatus(id, kid) {
    var b = PROGRESS[id];
    return (b && b[kid]) || 'unlearned';
  }

  function taskStatus(id, tid) {
    var b = PROGRESS[id];
    return (b && b[tid]) || 'todo';
  }

  // 已掌握 / 已完成不允许被回退
  function setKnowledge(id, kid, status) {
    var b = topicBag(id);
    if (b[kid] === 'mastered' && status !== 'mastered') return false;
    if (b[kid] === status) {
      b.lastAt = Date.now();
      writeJSON(KEY_PROGRESS, PROGRESS);
      return true;
    }
    b[kid] = status;
    b.lastAt = Date.now();
    writeJSON(KEY_PROGRESS, PROGRESS);
    return true;
  }

  function setTask(id, tid, status) {
    var b = topicBag(id);
    if (b[tid] === 'done' && status !== 'done') return false;
    if (b[tid] === status) {
      b.lastAt = Date.now();
      writeJSON(KEY_PROGRESS, PROGRESS);
      return true;
    }
    b[tid] = status;
    b.lastAt = Date.now();
    writeJSON(KEY_PROGRESS, PROGRESS);
    return true;
  }

  function allTopicIds() {
    var ids = [];
    META.stages.forEach(function (s) { ids = ids.concat(s.topics || []); });
    return ids;
  }

  function stageOf(id) {
    var m = META.topics[id];
    if (!m) return null;
    for (var i = 0; i < META.stages.length; i++) {
      if (META.stages[i].id === m.stage) return META.stages[i];
    }
    return null;
  }

  function topicStats(id) {
    var m = META.topics[id];
    var c = CONTENT[id];
    if (!m || !m.ready || !c) {
      return { kDone: 0, kTotal: 0, tDone: 0, tTotal: 0, rate: 0, ready: false };
    }
    var ks = c.knowledge || [], ts = c.tasks || [];
    var kDone = ks.filter(function (k) { return kStatus(id, k.id) === 'mastered'; }).length;
    var tDone = ts.filter(function (t) { return taskStatus(id, t.id) === 'done'; }).length;
    var total = ks.length + ts.length;
    return {
      kDone: kDone, kTotal: ks.length,
      tDone: tDone, tTotal: ts.length,
      rate: total ? (kDone + tDone) / total : 0,
      ready: true
    };
  }

  function stageStats(sid) {
    var st = META.stages.filter(function (s) { return s.id === sid; })[0];
    if (!st) return { rate: 0, count: 0 };
    var sum = 0;
    (st.topics || []).forEach(function (tid) { sum += topicStats(tid).rate; });
    return { rate: st.topics.length ? sum / st.topics.length : 0, count: st.topics.length };
  }

  function overallRate() {
    var ids = allTopicIds().filter(function (id) { return META.topics[id] && META.topics[id].ready; });
    if (!ids.length) return 0;
    var sum = 0;
    ids.forEach(function (id) { sum += topicStats(id).rate; });
    return sum / ids.length;
  }

  function currentTopic() {
    var ready = allTopicIds().filter(function (id) { return META.topics[id] && META.topics[id].ready; });
    var recent = ready.filter(function (id) {
      return PROGRESS[id] && PROGRESS[id].lastAt && topicStats(id).rate < 1;
    }).sort(function (a, b) { return PROGRESS[b].lastAt - PROGRESS[a].lastAt; });
    if (recent.length) return recent[0];
    for (var i = 0; i < ready.length; i++) {
      if (topicStats(ready[i]).rate < 1) return ready[i];
    }
    return null;
  }

  function nextAction(id) {
    var c = CONTENT[id];
    if (!c) return null;
    var ks = c.knowledge || [], ts = c.tasks || [];
    for (var i = 0; i < ks.length; i++) {
      if (kStatus(id, ks[i].id) !== 'mastered') {
        return { type: 'k', id: ks[i].id, title: ks[i].title, href: '#/topic/' + id + '/k/' + ks[i].id };
      }
    }
    for (var j = 0; j < ts.length; j++) {
      if (taskStatus(id, ts[j].id) !== 'done') {
        return { type: 't', id: ts[j].id, title: ts[j].title, href: '#/topic/' + id + '/t/' + ts[j].id };
      }
    }
    return null;
  }

  /* ================= 3. 错题本 ================= */

  function wrongKey(tid, kid, qi) { return tid + '|' + kid + '|' + qi; }

  function addWrong(tid, kid, qi, picked) {
    WRONG[wrongKey(tid, kid, qi)] = { topic: tid, kid: kid, qi: qi, picked: picked, at: Date.now() };
    writeJSON(KEY_WRONG, WRONG);
  }

  function removeWrong(tid, kid, qi) {
    var k = wrongKey(tid, kid, qi);
    if (WRONG[k]) {
      delete WRONG[k];
      writeJSON(KEY_WRONG, WRONG);
    }
  }

  function wrongEntries(tid) {
    return Object.keys(WRONG)
      .map(function (k) { return WRONG[k]; })
      .filter(function (w) { return w && w.topic === tid; })
      .sort(function (a, b) { return b.at - a.at; });
  }

  function findQuestion(tid, kid, qi) {
    var c = CONTENT[tid];
    if (!c) return null;
    var k = (c.knowledge || []).filter(function (x) { return x.id === kid; })[0];
    if (!k || !k.quiz || !k.quiz[qi]) return null;
    return { k: k, q: k.quiz[qi] };
  }

  /* ================= 4. 组件 ================= */

  var copyStore = {}, copySeq = 0;

  function codeBlock(code, lang) {
    var id = 'cb' + (++copySeq);
    copyStore[id] = String(code);
    var body = String(code).split('\n').map(function (line) {
      return '<span class="cl">' + (line.length ? esc(line) : '') + '</span>';
    }).join('');
    return '<div class="codewrap">' +
      '<div class="codebar"><span class="lang">' + esc(lang || 'python') + '</span>' +
      '<button type="button" class="mini" data-act="copy" data-cb="' + id + '">' + icon('copy') + '复制</button></div>' +
      '<pre class="code-pre"><code>' + body + '</code></pre></div>';
  }

  function crumb(items) {
    return '<nav class="crumb">' + items.map(function (it, i) {
      var sep = i ? '<span class="sep">/</span>' : '';
      return sep + (it.href ? '<a href="' + it.href + '">' + esc(it.text) + '</a>' : '<span>' + esc(it.text) + '</span>');
    }).join('') + '</nav>';
  }

  function kTag(st) {
    if (st === 'mastered') return '<span class="tag ok">已掌握</span>';
    if (st === 'learning') return '<span class="tag info">学习中</span>';
    return '<span class="tag wait">未学</span>';
  }

  function tTag(st) {
    if (st === 'done') return '<span class="tag ok">已完成</span>';
    if (st === 'doing') return '<span class="tag info">进行中</span>';
    return '<span class="tag wait">未开始</span>';
  }

  var GRADED_TEXT = { 1: 'L1 · 简单', 2: 'L2 · 中等', 3: 'L3 · 困难' };

  function lvlTag(level, graded) {
    var lv = level || 1;
    var text = graded ? (GRADED_TEXT[lv] || ('L' + lv)) : (LEVEL_TEXT[lv] || ('L' + lv));
    return '<span class="lvl lvl-' + lv + '">' + text + '</span>';
  }

  /* ================= 5. 侧栏 ================= */

  var activeTopic = '';

  function renderSidebar() {
    var host = el('side-stages');
    if (!host) return;
    var html = '';
    META.stages.forEach(function (st) {
      var ss = stageStats(st.id);
      html += '<div class="stage">';
      html += '<div class="stage-head"><span>阶段 ' + st.id + '</span><span class="stage-rate">' + Math.round(ss.rate * 100) + '%</span></div>';
      html += '<div class="stage-title">' + esc(st.title) + '</div>';
      (st.topics || []).forEach(function (tid) {
        var m = META.topics[tid] || {};
        html += '<a class="side-topic' + (tid === activeTopic ? ' active' : '') + '" href="#/topic/' + tid + '">' +
          '<span class="dot ' + (m.ready ? 'on' : 'off') + '"></span>' +
          '<span class="st-title">' + esc(m.title || tid) + '</span>' +
          (m.ready ? '' : '<span class="tag-wait">待建设</span>') +
          '</a>';
      });
      html += '</div>';
    });
    host.innerHTML = html;
    var home = el('nav-home');
    if (home) {
      if (activeTopic) home.classList.remove('active');
      else home.classList.add('active');
    }
  }

  /* ================= 6. 挂载 ================= */

  function mount(html, topicId, title, keepScroll) {
    var main = el('main');
    var top = main ? main.scrollTop : 0;
    activeTopic = topicId || '';
    var view = el('view');
    view.innerHTML = html;
    view.classList.remove('fade-in');
    void view.offsetWidth;
    view.classList.add('fade-in');
    renderSidebar();
    renderStoreState();
    if (main) main.scrollTop = keepScroll ? top : 0;
    document.title = title ? (title + ' · AI 技术成长实验室') : 'AI 技术成长实验室';
    var tt = el('topbar-title');
    if (tt) tt.textContent = title || 'AI 技术成长实验室';
  }

  function renderCrash(err) {
    var msg = err && err.message ? err.message : String(err);
    var stack = err && err.stack ? String(err.stack) : '';
    mount('<div class="card"><h2>页面渲染出错</h2>' +
      '<p class="muted" style="margin-top:8px">' + esc(msg) + '</p>' +
      (stack ? '<pre class="data-pre" style="margin-top:12px">' + esc(stack) + '</pre>' : '') +
      '<p class="muted" style="margin-top:12px">如果这是数据文件写错导致的，检查 data/ 下对应专题文件的括号与逗号。</p>' +
      '<div style="margin-top:14px"><a class="btn" href="#/">回到仪表盘</a></div></div>', '', '出错了');
  }

  function notFound(tid) {
    mount('<div class="card"><h2>找不到这个页面</h2>' +
      '<p class="muted" style="margin-top:8px">路由里没有' + (tid ? '「' + esc(tid) + '」' : '这个地址') + '对应的专题。</p>' +
      '<div style="margin-top:14px"><a class="btn" href="#/">回到仪表盘</a></div></div>', '', '未找到');
  }

  /* ================= 7. 仪表盘 ================= */

  function renderDashboard() {
    var ids = allTopicIds();
    var totals = { ready: 0, all: ids.length, kDone: 0, kTotal: 0, tDone: 0, tTotal: 0, touched: 0 };
    ids.forEach(function (id) {
      if (META.topics[id] && META.topics[id].ready) totals.ready++;
      if (PROGRESS[id] && PROGRESS[id].lastAt) totals.touched++;
      var s = topicStats(id);
      totals.kDone += s.kDone; totals.kTotal += s.kTotal;
      totals.tDone += s.tDone; totals.tTotal += s.tTotal;
    });

    var overall = overallRate();
    var cur = currentTopic();
    var h = [];

    h.push('<div class="hero">');
    h.push('<div class="lab-eyebrow"><span></span> 学习工作台 <i> / </i> LEARNING STUDIO</div>');
    h.push('<h1>AI 技术成长实验室</h1>');
    h.push('<p class="lead">从 Python 数据处理到机器学习与 AI 应用，结合场景练习、代码和自测，按自己的节奏学习。</p>');
    h.push('<div class="hero-progress">');
    h.push('<div class="hp-head"><span>已上线专题平均进度</span><b>' + Math.round(overall * 100) + '%</b></div>');
    h.push(pbar(overall));
    h.push('<div class="hp-note">已上线 ' + totals.ready + ' 个专题，另有 ' + (totals.all - totals.ready) + ' 个待建设。</div>');
    h.push('</div></div>');

    h.push('<div class="stats">');
    h.push('<div class="stat"><div class="stat-num">' + totals.ready + '<span class="of">/' + totals.all + '</span></div><div class="stat-label">已上线专题</div></div>');
    h.push('<div class="stat"><div class="stat-num">' + totals.kDone + '<span class="of">/' + totals.kTotal + '</span></div><div class="stat-label">已掌握知识点</div></div>');
    h.push('<div class="stat"><div class="stat-num">' + totals.tDone + '<span class="of">/' + totals.tTotal + '</span></div><div class="stat-label">已通过任务</div></div>');
    h.push('<div class="stat"><div class="stat-num">' + totals.touched + '</div><div class="stat-label">有学习记录的专题</div></div>');
    h.push('</div>');

    h.push('<div class="section-head"><h2>继续学习</h2></div>');
    if (cur) {
      var cm = META.topics[cur];
      var cs = topicStats(cur);
      var na = nextAction(cur);
      h.push('<div class="card now-card">');
      h.push('<div><h3>' + esc(cm.title) + '</h3>');
      h.push('<div class="now-meta">' + (na
        ? ('下一步：' + (na.type === 'k' ? '知识点「' : '任务「') + esc(na.title) + '」')
        : '知识和任务都完成了，去做一遍专题检测收尾') +
        ' · 完成率 ' + Math.round(cs.rate * 100) + '%</div>');
      h.push('</div><div class="now-actions">');
      if (na) h.push('<a class="btn primary" href="' + na.href + '">' + icon('arrow') + '继续</a>');
      h.push('<a class="btn" href="#/topic/' + cur + '">专题首页</a>');
      h.push('</div></div>');
    } else {
      h.push('<div class="empty">已上线的专题全部完成了。剩下 ' + (totals.all - totals.ready) + ' 个专题按批次建设，入口都在下面的路线图里，点进去能看到建设计划和原因。</div>');
    }

    h.push('<div class="section-head"><h2>阶段进度</h2><span class="hint">阶段完成率 = 该阶段所有专题的平均</span></div>');
    h.push('<div class="card">');
    META.stages.forEach(function (st) {
      var ss = stageStats(st.id);
      h.push('<div class="stage-row">');
      h.push('<div class="sr-head"><div class="sr-title"><span class="idx">0' + st.id + '</span>' + esc(st.title) + '</div>' +
        '<div class="sr-rate">' + Math.round(ss.rate * 100) + '%</div></div>');
      h.push(pbar(ss.rate));
      h.push('<div class="sr-sub">' + esc(st.desc || '') + '（' + st.topics.length + ' 个专题）</div>');
      h.push('</div>');
    });
    h.push('</div>');

    var recents = ids.filter(function (id) { return PROGRESS[id] && PROGRESS[id].lastAt; })
      .sort(function (a, b) { return PROGRESS[b].lastAt - PROGRESS[a].lastAt; })
      .slice(0, 5);
    h.push('<div class="section-head"><h2>最近学习</h2></div>');
    if (recents.length) {
      h.push('<div class="card"><div class="recent-list">');
      recents.forEach(function (id) {
        var s = topicStats(id);
        h.push('<div class="recent-item"><a class="ri-name" href="#/topic/' + id + '">' + esc(META.topics[id].title) + '</a>' +
          '<span class="dim" style="font-size:12px">' + Math.round(s.rate * 100) + '%</span>' +
          '<span class="ri-time" title="' + esc(fmtDate(PROGRESS[id].lastAt)) + '">' + esc(ago(PROGRESS[id].lastAt)) + '</span></div>');
      });
      h.push('</div></div>');
    } else {
      h.push('<div class="empty">还没有学习记录。从「Python 核心强化」开始，任意打开一个知识点就会记在这里。</div>');
    }

    h.push('<div class="section-head"><h2>路线导航</h2><span class="hint">未建设的专题标记为「待建设」</span></div>');
    h.push('<div class="road">');
    ids.forEach(function (id) {
      var m = META.topics[id] || {};
      var s = topicStats(id);
      if (m.ready) {
        h.push('<a class="road-item" href="#/topic/' + id + '"><div class="ri-top"><span>' + esc(m.title) + '</span>' +
          '<span class="tag ok">' + Math.round(s.rate * 100) + '%</span></div>' +
          '<div class="ri-sub">' + esc(m.desc || '') + '</div></a>');
      } else {
        h.push('<a class="road-item pending" href="#/topic/' + id + '"><div class="ri-top"><span>' + esc(m.title) + '</span>' +
          '<span class="tag warn">待建设</span></div>' +
          '<div class="ri-sub">' + esc(m.desc || '') + '</div></a>');
      }
    });
    h.push('</div>');

    mount(h.join(''), '', '仪表盘');
  }

  /* ================= 8. 专题页 ================= */

  function renderTopic(tid) {
    var m = META.topics[tid];
    if (!m) return notFound(tid);
    if (!m.ready) return renderPending(tid);
    var c = CONTENT[tid];
    if (!c) return renderMissingContent(tid);

    var st = stageOf(tid) || { id: m.stage, title: '' };
    var s = topicStats(tid);
    var na = nextAction(tid);
    var h = [];

    h.push(crumb([
      { text: '仪表盘', href: '#/' },
      { text: '阶段 ' + st.id + ' · ' + st.title, href: '#/' },
      { text: m.title }
    ]));

    h.push('<div class="topic-head">');
    h.push('<div class="topic-kicker">阶段 ' + st.id + ' · ' + esc(st.title) + '</div>');
    h.push('<h1>' + esc(c.title) + '</h1>');
    h.push('<p class="lead">' + esc(c.subtitle || m.desc || '') + '</p>');
    h.push('<div class="topic-meta">' +
      '<span>' + icon('book') + ' ' + (c.knowledge || []).length + ' 个知识点</span>' +
      '<span>' + icon('flask') + ' ' + ((c.tasks || []).filter(function (t) { return t.set !== 'graded'; }).length) + ' 个实践任务' +
        (((c.tasks || []).filter(function (t) { return t.set === 'graded'; }).length) ?
          ' + ' + (c.tasks || []).filter(function (t) { return t.set === 'graded'; }).length + ' 道分级练习' : '') + '</span>' +
      '<span>' + icon('clock') + ' 预计 ' + (m.minutes || 90) + ' 分钟</span></div>');
    h.push('<div class="topic-actions">');
    if (na) {
      h.push('<a class="btn primary" href="' + na.href + '">' + icon('arrow') + '继续：' + esc(na.title) + '</a>');
    } else {
      h.push('<a class="btn ok" href="#/topic/' + tid + '/quiz">' + icon('check') + '全部完成，去做检测</a>');
    }
    h.push('<a class="btn" href="#/topic/' + tid + '/quiz">专题检测与错题本</a>');
    h.push('<button type="button" class="btn ghost" data-act="reset-topic" data-tid="' + tid + '">重置本专题进度</button>');
    h.push('</div>');
    h.push('<div class="topic-progress"><div class="tp-row"><span>专题完成率</span><b>' +
      Math.round(s.rate * 100) + '%（' + (s.kDone + s.tDone) + '/' + (s.kTotal + s.tTotal) + '）</b></div>' + pbar(s.rate) + '</div>');
    h.push('</div>');


    var review = (window.LAB_REVIEW || {})[tid];
    if (review) {
      h.push('<div class="card" style="margin-bottom:18px">');
      h.push('<h2>快速巩固</h2><p class="dim">先闭卷回答，再针对薄弱点进入知识点。熟悉的内容可以直接自测。</p>');
      h.push('<div class="concept-box"><div class="label">掌握标准</div><div class="text">' + esc(review.goal) + '</div></div>');
      h.push('<h3>重点与易错点</h3><ul class="checklist">' + review.traps.map(function (x) {
        return '<li>' + icon('warn') + '<span>' + esc(x) + '</span></li>';
      }).join('') + '</ul>');
      h.push('<div class="scene-box"><div class="label">先独立作答</div>' + esc(review.question) + '</div>');
      h.push('<details class="reveal-body"><summary>查看解析</summary><p>' + esc(review.answer) + '</p></details>');
      h.push('<details style="margin-top:14px"><summary>逐项核对知识点</summary>');
      h.push('<p class="dim">能讲清定义、独立写示例、解释易错情况后，再做原有检测与实践。</p>');
      (c.knowledge || []).forEach(function (k) {
        h.push('<details style="margin:10px 0"><summary>' + esc(k.title) + '</summary>');
        h.push('<p>' + esc(k.concept) + '</p>');
        h.push('<ul class="checklist">' + (k.checklist || []).map(function (x) {
          return '<li>' + icon('check') + '<span>' + esc(x) + '</span></li>';
        }).join('') + '</ul>');
        h.push('<a class="btn" href="#/topic/' + tid + '/k/' + k.id + '">学习与检测</a></details>');
      });
      h.push('</details><p class="dim">建议复习节奏：当天独立练习，次日回忆，第 3 天和第 7 天重做错题。</p></div>');
    }
    h.push('<div class="overview">');
    h.push('<div class="ov-card"><h4>为什么学</h4><p>' + esc(c.why) + '</p></div>');
    h.push('<div class="ov-card"><h4>在路线里的位置</h4><p>' + esc(c.role) + '</p></div>');
    h.push('<div class="ov-card"><h4>前置要求</h4><p>' + esc(c.prereq) + '</p></div>');
    h.push('<div class="ov-card"><h4>学完能做到</h4><p>' + esc(c.outcome) + '</p></div>');
    h.push('</div>');

    h.push('<div class="section-head"><h2>知识点</h2><span class="hint">按顺序学，每个都要做完自测才算掌握</span></div>');
    h.push('<div class="list">');
    (c.knowledge || []).forEach(function (k, i) {
      h.push('<a class="list-row" href="#/topic/' + tid + '/k/' + k.id + '">' +
        '<span class="row-idx">' + pad2(i + 1) + '</span>' +
        '<span class="row-body"><span class="row-title">' + esc(k.title) + '</span>' +
        '<span class="row-sub">' + esc(k.concept) + '</span></span>' +
        '<span class="row-side">' + kTag(kStatus(tid, k.id)) + '<span class="row-arrow">›</span></span></a>');
    });
    h.push('</div>');

    function taskRow(topicId, t, i) {
      return '<a class="list-row" href="#/topic/' + topicId + '/t/' + t.id + '">' +
        '<span class="row-idx">' + pad2(i + 1) + '</span>' +
        '<span class="row-body"><span class="row-title">' + esc(t.title) + '</span>' +
        '<span class="row-sub">' + esc(t.goal) + '</span></span>' +
        '<span class="row-side">' + lvlTag(t.level, t.set === 'graded') + tTag(taskStatus(topicId, t.id)) + '<span class="row-arrow">›</span></span></a>';
    }

    h.push('<div class="section-head"><h2>实践任务</h2><span class="hint">代码通过验收才算完成</span></div>');
    h.push('<div class="list">');
    (c.tasks || []).filter(function (t) { return t.set !== 'graded'; }).forEach(function (t, i) {
      h.push(taskRow(tid, t, i));
    });
    h.push('</div>');

    var graded = (c.tasks || []).filter(function (t) { return t.set === 'graded'; });
    if (graded.length) {
      h.push('<div class="section-head"><h2>分级练习</h2><span class="hint">' + graded.length +
        ' 题 · 简单 / 中等 / 困难各 3 题，每题附参考答案、讲解、常见错误与验收标准</span></div>');
      h.push('<div class="list">');
      graded.forEach(function (t, i) { h.push(taskRow(tid, t, i)); });
      h.push('</div>');
    }

    mount(h.join(''), tid, c.title);
  }

  function renderMissingContent(tid) {
    var m = META.topics[tid];
    mount(crumb([{ text: '仪表盘', href: '#/' }, { text: m.title }]) +
      '<div class="card"><span class="tag warn">内容未加载</span>' +
      '<h1 style="margin-top:12px;font-size:22px">' + esc(m.title) + '</h1>' +
      '<p class="muted" style="margin-top:8px">这个专题在 meta.js 里标了 <code>ready: true</code>，但 <code>window.CONTENT["' +
      esc(tid) + '"]</code> 不存在。</p>' +
      '<p class="muted" style="margin-top:6px">检查两件事：1）<code>index.html</code> 里是否引入了 <code>' +
      esc(m.file || 'data/topic-XX.js') + '</code>；2）该文件里写入的专题 id 是不是 <code>' + esc(tid) + '</code>。</p>' +
      '<div style="margin-top:14px"><a class="btn" href="#/">回到仪表盘</a></div></div>', tid, m.title);
  }

  function renderPending(tid) {
    var m = META.topics[tid] || { title: tid, stage: 1 };
    var st = stageOf(tid) || { id: m.stage || 1, title: '' };
    var ids = allTopicIds();
    var idx = ids.indexOf(tid);
    var prevReady = null;
    for (var i = idx - 1; i >= 0; i--) {
      if (META.topics[ids[i]] && META.topics[ids[i]].ready) { prevReady = ids[i]; break; }
    }
    if (!prevReady) {
      for (var j = idx + 1; j < ids.length; j++) {
        if (META.topics[ids[j]] && META.topics[ids[j]].ready) { prevReady = ids[j]; break; }
      }
    }

    var h = [];
    h.push(crumb([
      { text: '仪表盘', href: '#/' },
      { text: '阶段 ' + st.id + ' · ' + st.title, href: '#/' },
      { text: m.title }
    ]));
    h.push('<div class="pending-head"><span class="tag warn">待建设</span><h1>' + esc(m.title) + '</h1></div>');
    h.push('<p class="lead" style="margin-top:8px">' + esc(m.desc || '') + '</p>');

    h.push('<div class="pending-grid">');
    h.push('<div class="card"><h3>为什么还没建</h3><p>' + esc(m.hold || '内容还没排到建设批次。') + '</p></div>');
    h.push('<div class="card"><h3>已规划的内容（上线后按这个展开）</h3><ol>' +
      (m.plan || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></div>');
    h.push('</div>');

    h.push('<div class="card" style="margin-top:14px"><h3 style="font-size:13px;color:var(--muted);margin-bottom:8px">这个入口什么时候会通</h3>' +
      '<p class="muted" style="font-size:13.5px;line-height:1.75">内容按会话分批建设。这个专题上线需要三步：写好 <code>data/topic-XX.js</code>、在 <code>index.html</code> 里加一行 script、把 <code>meta.js</code> 里的 <code>ready</code> 改成 <code>true</code>。做完这三步，现在这个页面会自动变成正式专题页，不需要改任何代码。</p>' +
      '<div class="now-actions" style="margin-top:14px">' +
      (prevReady ? '<a class="btn primary" href="#/topic/' + prevReady + '">' + icon('arrow') + '先去学：' + esc(META.topics[prevReady].title) + '</a>' : '') +
      '<a class="btn" href="#/">回到仪表盘看路线</a>' +
      '</div></div>');

    h.push('<div class="pending-note">这不是死链接，是「已预留但内容未写」的入口。每一条都写清了未建设的具体原因，避免出现「点了没反应」的情况。本页的所有按钮都能用：返回仪表盘、跳到阶段里最近的一个已上线专题。</div>');

    mount(h.join(''), tid, m.title);
  }

  /* ================= 9. 知识点页 ================= */

  var kState = null;

  function findK(c, kid) {
    if (!c) return null;
    return (c.knowledge || []).filter(function (k) { return k.id === kid; })[0] || null;
  }

  function renderKnowledge(tid, kid) {
    var m = META.topics[tid];
    if (!m) return notFound(tid);
    if (!m.ready) return renderPending(tid);
    var c = CONTENT[tid];
    if (!c) return renderMissingContent(tid);
    var k = findK(c, kid);
    if (!k) return notFound(tid + '/k/' + kid);

    kState = { tid: tid, kid: kid, step: 1, answers: {} };
    paintKnowledge(false);
  }

  function paintKnowledge(keepScroll) {
    var st = kState;
    if (!st) return;
    var c = CONTENT[st.tid];
    var m = META.topics[st.tid];
    var k = findK(c, st.kid);
    if (!k) return;

    var idx = (c.knowledge || []).indexOf(k);
    var total = (c.knowledge || []).length;
    var status = kStatus(st.tid, st.kid);
    var h = [];

    h.push(crumb([
      { text: '仪表盘', href: '#/' },
      { text: m.title, href: '#/topic/' + st.tid },
      { text: '知识点 ' + (idx + 1) + '/' + total }
    ]));

    h.push('<div class="k-head"><h1>' + esc(k.title) + '</h1>' +
      '<div class="k-sub">知识点 ' + pad2(idx + 1) + ' · ' + esc(m.title) + '　' + (status === 'mastered' ? '已掌握' : status === 'learning' ? '学习中' : '未学') + '</div></div>');

    h.push('<div class="steps">');
    STEPS.forEach(function (name, i) {
      h.push('<button type="button" class="step-btn' + (st.step === i + 1 ? ' on' : '') + '" data-act="step" data-step="' + (i + 1) + '">' +
        '<i>' + (i + 1) + '</i>' + name + '</button>');
    });
    h.push('</div>');

    h.push('<div class="card">');
    if (st.step === 1) {
      h.push('<div class="concept-box"><div class="label">一句话定义</div><div class="text">' + esc(k.concept) + '</div></div>');
      h.push('<div style="height:18px"></div>');
      h.push('<div class="explain">' + paragraphs(k.explain) + '</div>');
      if (window.LAB_APPLICATION) h.push(window.LAB_APPLICATION.render(k, st.tid));
    } else if (st.step === 2) {
      h.push('<div class="scene-box"><div class="label">真实场景</div>' + esc(k.scenario) + '</div>');
    } else if (st.step === 3) {
      h.push(codeBlock(k.code, 'python'));
      h.push(walkList(k.codeWalk));
    } else if (st.step === 4) {
      h.push('<h3 style="font-size:14px;margin-bottom:2px">常见错误</h3>');
      h.push('<div>' + (k.pitfalls || []).map(function (p) {
        return '<div class="pit">' + icon('warn') + '<div>' + esc(p) + '</div></div>';
      }).join('') + '</div>');
      h.push('<h3 style="font-size:14px;margin:18px 0 2px">容易混淆</h3>');
      h.push('<div>' + (k.confusions || []).map(function (p) {
        return '<div class="pit mix">' + icon('book') + '<div>' + esc(p) + '</div></div>';
      }).join('') + '</div>');
    } else {
      h.push('<h3 style="font-size:14px;margin-bottom:8px">自测清单</h3>');
      h.push('<ul class="checklist">' + (k.checklist || []).map(function (x) {
        return '<li>' + icon('check') + '<span>' + esc(x) + '</span></li>';
      }).join('') + '</ul>');
      h.push('<div style="height:20px"></div>');
      h.push('<h3 style="font-size:14px;margin-bottom:4px">检测题 <span class="dim" style="font-weight:400;font-size:12px">全部答对才算掌握</span></h3>');
      h.push(quizBlock(st.tid, k, st.answers, 'k'));
    }
    h.push('</div>');

    h.push('<div class="topic-actions" style="margin-top:16px">');
    h.push('<button type="button" class="btn" data-act="step" data-step="' + Math.max(1, st.step - 1) + '"' + (st.step === 1 ? ' disabled' : '') + '>上一步</button>');
    if (st.step < 5) {
      h.push('<button type="button" class="btn primary" data-act="step" data-step="' + (st.step + 1) + '">下一步：' + STEPS[st.step] + ' ' + icon('arrow') + '</button>');
    } else {
      var nk = nextAfterKnowledge(st.tid, st.kid);
      h.push('<a class="btn primary" href="' + nk.href + '">' + icon('arrow') + esc(nk.text) + '</a>');
    }
    h.push('<a class="btn ghost" href="#/topic/' + st.tid + '">返回专题</a>');
    h.push('</div>');

    mount(h.join(''), st.tid, k.title + ' · ' + m.title, keepScroll);
  }

  function walkList(list) {
    if (!list || !list.length) return '';
    return '<ol class="walk">' + list.map(function (w, i) {
      return '<li><span class="wl-num">' + (i + 1) + '</span><span class="wl-text">' + esc(w) + '</span></li>';
    }).join('') + '</ol>';
  }

  /* ================= 10. 题目渲染 ================= */

  function quizBlock(tid, k, answers, scope) {
    var qs = k.quiz || [];
    if (!qs.length) return '<div class="empty">这个知识点没有配检测题。</div>';
    var allAnswered = qs.every(function (q, i) { return answers[k.id + '#' + i] !== undefined; });
    var h = [];
    h.push('<div id="quiz-body">');
    h.push(qs.map(function (q, i) {
      var key = k.id + '#' + i;
      var picked = answers[key];
      var answered = picked !== undefined;
      var opts = q.options.map(function (opt, oi) {
        var cls = 'opt';
        if (answered) {
          if (oi === q.answer) cls += ' correct';
          else if (oi === picked) cls += ' wrong';
          else cls += ' dim';
        }
        return '<button type="button" class="' + cls + '" data-act="answer" data-scope="' + scope +
          '" data-key="' + esc(key) + '" data-idx="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + (LETTER[oi] || '?') + '</span>' +
          '<span class="opt-text">' + esc(opt) + '</span></button>';
      }).join('');
      var fb = '';
      if (answered) {
        var good = picked === q.answer;
        fb = '<div class="fb ' + (good ? 'ok' : 'bad') + '">' + icon(good ? 'check' : 'x') +
          '<span>' + (good ? '回答正确。' : '回答错误（正确答案 ' + LETTER[q.answer] + '）。') + esc(q.explain) + '</span></div>';
      }
      return '<div class="quiz-item"><div class="q-text">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
        '<div class="opts">' + opts + '</div>' + fb + '</div>';
    }).join(''));
    if (allAnswered) {
      h.push('<div style="margin-top:12px"><button type="button" class="btn ghost" data-act="retry-k" data-kid="' + esc(k.id) + '">重做本节检测</button></div>');
    }
    h.push('</div>');
    return h.join('');
  }

  function quizGroup(tid, k, items, answers, scope) {
    if (!items.length) return '';
    var h = [];
    h.push('<div class="quiz-item" style="border-top:0;padding-top:0">');
    h.push('<div class="k-group-head"><span>' + esc(k.title) + '</span><span class="gline"></span>' +
      '<a href="#/topic/' + tid + '/k/' + k.id + '" style="font-size:12px">回看知识点</a></div>');
    h.push('</div>');
    h.push(items.map(function (it) {
      var q = it.q, key = k.id + '#' + it.i;
      var picked = answers[key];
      var answered = picked !== undefined;
      var opts = q.options.map(function (opt, oi) {
        var cls = 'opt';
        if (answered) {
          if (oi === q.answer) cls += ' correct';
          else if (oi === picked) cls += ' wrong';
          else cls += ' dim';
        }
        return '<button type="button" class="' + cls + '" data-act="answer" data-scope="' + scope +
          '" data-key="' + esc(key) + '" data-idx="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + (LETTER[oi] || '?') + '</span>' +
          '<span class="opt-text">' + esc(opt) + '</span></button>';
      }).join('');
      var fb = '';
      if (answered) {
        var good = picked === q.answer;
        fb = '<div class="fb ' + (good ? 'ok' : 'bad') + '">' + icon(good ? 'check' : 'x') +
          '<span>' + (good ? '回答正确。' : '回答错误（正确答案 ' + LETTER[q.answer] + '）。') + esc(q.explain) + '</span></div>';
      }
      return '<div class="quiz-item"><div class="q-text">' + (it.i + 1) + '. ' + esc(q.q) + '</div>' +
        '<div class="opts">' + opts + '</div>' + fb + '</div>';
    }).join(''));
    return h.join('');
  }

  function onAnswer(node) {
    var scope = node.getAttribute('data-scope');
    var key = node.getAttribute('data-key');
    var idx = parseInt(node.getAttribute('data-idx'), 10);
    var parts = String(key).split('#');
    var kid = parts[0], qi = parseInt(parts[1], 10);

    if (scope === 'k') {
      var st = kState;
      if (!st) return;
      var c = CONTENT[st.tid];
      var k = findK(c, kid);
      if (!k || !k.quiz[qi]) return;
      st.answers[key] = idx;
      var q = k.quiz[qi];
      if (idx === q.answer) removeWrong(st.tid, kid, qi);
      else addWrong(st.tid, kid, qi, idx);

      var allRight = k.quiz.every(function (qq, i) { return st.answers[kid + '#' + i] === qq.answer; });
      if (allRight) {
        var was = kStatus(st.tid, kid);
        setKnowledge(st.tid, kid, 'mastered');
        if (was !== 'mastered') toast('已掌握：' + k.title);
      } else if (kStatus(st.tid, kid) !== 'mastered') {
        setKnowledge(st.tid, kid, 'learning');
      }
      paintKnowledge(true);
      return;
    }

    if (scope === 'quiz') {
      var qs = qState;
      if (!qs) return;
      var qc = CONTENT[qs.tid];
      var qk = findK(qc, kid);
      if (!qk || !qk.quiz[qi]) return;
      qs.answers[key] = idx;
      var qq = qk.quiz[qi];
      if (idx === qq.answer) removeWrong(qs.tid, kid, qi);
      else addWrong(qs.tid, kid, qi, idx);

      var allOk = qk.quiz.every(function (x, i) { return qs.answers[kid + '#' + i] === x.answer; });
      if (allOk && kStatus(qs.tid, kid) !== 'mastered') {
        setKnowledge(qs.tid, kid, 'mastered');
        toast('已掌握：' + qk.title);
      }
      paintQuiz(true);
    }
  }

  /* ================= 11. 检测页 ================= */

  var qState = null;

  function renderQuiz(tid) {
    var m = META.topics[tid];
    if (!m) return notFound(tid);
    if (!m.ready) return renderPending(tid);
    var c = CONTENT[tid];
    if (!c) return renderMissingContent(tid);
    qState = { tid: tid, mode: 'all', answers: {} };
    paintQuiz(false);
  }

  function paintQuiz(keepScroll) {
    var st = qState;
    if (!st) return;
    var c = CONTENT[st.tid];
    var m = META.topics[st.tid];
    var groups = (c.knowledge || []).map(function (k) {
      return {
        k: k,
        items: (k.quiz || []).map(function (q, i) { return { q: q, i: i }; })
      };
    }).filter(function (g) { return g.items.length; });

    var allCount = 0;
    groups.forEach(function (g) { allCount += g.items.length; });

    var shown = groups.map(function (g) {
      if (st.mode !== 'wrong') return g;
      return {
        k: g.k,
        items: g.items.filter(function (it) { return WRONG[wrongKey(st.tid, g.k.id, it.i)]; })
      };
    }).filter(function (g) { return g.items.length; });

    var shownCount = 0, answered = 0, correct = 0;
    shown.forEach(function (g) {
      shownCount += g.items.length;
      g.items.forEach(function (it) {
        var v = st.answers[g.k.id + '#' + it.i];
        if (v !== undefined) {
          answered++;
          if (v === it.q.answer) correct++;
        }
      });
    });

    var wrongs = wrongEntries(st.tid);
    var h = [];

    h.push(crumb([
      { text: '仪表盘', href: '#/' },
      { text: m.title, href: '#/topic/' + st.tid },
      { text: '检测与错题本' }
    ]));
    h.push('<h1 style="font-size:23px">检测与错题本</h1>');
    h.push('<p class="lead" style="margin-top:8px">' + esc(m.title) + ' 共 ' + allCount + ' 道题。每题只有一次机会，答错会自动进错题本；某个知识点的题全部答对，该知识点立即标记为「已掌握」。</p>');

    h.push('<div class="quiz-summary">' +
      '<span>本轮题量 <b>' + shownCount + '</b></span>' +
      '<span>已答 <b>' + answered + '</b></span>' +
      '<span>答对 <b style="color:var(--ok)">' + correct + '</b></span>' +
      '<span>错题本 <b style="color:' + (wrongs.length ? 'var(--warn)' : 'var(--fg-strong)') + '">' + wrongs.length + '</b></span>' +
      '</div>');

    if (st.mode === 'wrong') {
      h.push('<div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
        '<span class="tag warn">正在重做错题</span>' +
        '<span class="muted" style="font-size:13px">只展示错题本里的 ' + shownCount + ' 道题，答对后会自动移出错题本。</span>' +
        '<span style="flex:1"></span>' +
        '<button type="button" class="btn ghost" data-act="quiz-all">回到全部题目</button></div>');
    } else if (!shownCount) {
      h.push('<div class="empty">这个专题还没有检测题。</div>');
    }

    if (shownCount) {
      h.push('<div class="card">');
      shown.forEach(function (g) { h.push(quizGroup(st.tid, g.k, g.items, st.answers, 'quiz')); });
      h.push('</div>');
    }

    h.push('<div class="section-head"><h2>错题本</h2><span class="hint">答错自动收录，答对自动移除</span></div>');
    h.push('<div class="card">');
    if (!wrongs.length) {
      h.push('<div class="empty">错题本是空的。答错的知识点会自动收进来，考前直接重做这一份就行。</div>');
    } else {
      wrongs.forEach(function (w) {
        var found = findQuestion(st.tid, w.kid, w.qi);
        if (!found) return;
        h.push('<div class="wrong-item"><span class="row-idx">' + pad2(w.qi + 1) + '</span>' +
          '<div class="wi-body"><div class="wi-q">' + esc(found.q.q) + '</div>' +
          '<div class="wi-meta">' + esc(found.k.title) + ' · 你选了 <span class="no">' +
          LETTER[w.picked] + '</span>，正确答案 <span class="yes">' + LETTER[found.q.answer] + '</span> · ' +
          esc(ago(w.at)) + '</div></div>' +
          '<a class="btn-mini" href="#/topic/' + st.tid + '/k/' + w.kid + '">回看</a></div>');
      });
      h.push('<div class="topic-actions" style="margin-top:14px">');
      h.push('<button type="button" class="btn primary" data-act="retry-wrong">' + icon('play') + '重做错题（' + wrongs.length + ' 题）</button>');
      h.push('<button type="button" class="btn ghost" data-act="reset-wrong" data-tid="' + st.tid + '">清空本专题错题本</button>');
      h.push('</div>');
    }
    h.push('</div>');

    h.push('<div class="topic-actions" style="margin-top:18px"><a class="btn" href="#/topic/' + st.tid + '">返回专题</a></div>');

    mount(h.join(''), st.tid, '检测 · ' + m.title, keepScroll);
  }

  /* ================= 12. 任务页 ================= */

  var tState = null;

  function findTask(c, id) {
    if (!c) return null;
    return (c.tasks || []).filter(function (t) { return t.id === id; })[0] || null;
  }

  function renderTask(tid, taskId) {
    var m = META.topics[tid];
    if (!m) return notFound(tid);
    if (!m.ready) return renderPending(tid);
    var c = CONTENT[tid];
    if (!c) return renderMissingContent(tid);
    var task = findTask(c, taskId);
    if (!task) return notFound(tid + '/t/' + taskId);

    var draftKey = tid + '/' + taskId;
    var draft = DRAFTS[draftKey];
    if (typeof draft !== 'string') draft = '';

    tState = {
      tid: tid,
      task: task,
      hintsShown: 0,
      running: false,
      lastResult: null,
      manualText: '',
      mode: task.runtime === 'local' ? 'local' : ((forceManual || pyState === 'unavailable') ? 'manual' : 'auto')
    };

    var status = taskStatus(tid, taskId);
    var h = [];

    h.push(crumb([
      { text: '仪表盘', href: '#/' },
      { text: m.title, href: '#/topic/' + tid },
      { text: '实践任务' }
    ]));

    h.push('<div class="task-head"><div class="task-title-row">' + lvlTag(task.level, task.set === 'graded') +
      (task.set === 'graded' ? '<span class="tag info">分级练习</span>' : '') + '<h1>' + esc(task.title) + '</h1>' +
      '<span id="task-state" class="tag ' + (status === 'done' ? 'ok' : status === 'doing' ? 'info' : '') + '">' +
      (status === 'done' ? '已完成' : status === 'doing' ? '进行中' : '未开始') + '</span></div>');
    h.push('<p class="lead" style="margin-top:8px">' + esc(task.background) + '</p></div>');

    h.push('<div class="task-grid">');

    // ---- 左侧：说明 ----
    h.push('<section class="card brief">');
    h.push('<h3>目标</h3><p>' + esc(task.goal) + '</p>');
    h.push('<h3>关联知识点</h3><div class="chips">' +
      (task.knowledge || []).map(function (kid) {
        var k = findK(c, kid);
        return '<a class="chip" href="#/topic/' + tid + '/k/' + kid + '">' + esc(k ? k.title : kid) + '</a>';
      }).join('') + '</div>');
    h.push('<h3>要求</h3><ol>' + (task.requirements || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol>');
    h.push('<h3>输入数据</h3><pre class="data-pre">' + esc(task.input) + '</pre>');
    h.push('<h3>预期输出</h3><pre class="data-pre">' + esc(task.expected) + '</pre>');
    h.push('<h3>提示（分级，卡住了再看）</h3><div class="hints" id="hints">' + hintsHtml(task, 0) + '</div>');

    var det = task.detail || (task.steps ? task : null);
    if (det) {
      if (det.acceptance && det.acceptance.length) {
        h.push('<h3>验收标准</h3><ul class="detail-list">' +
          det.acceptance.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
      }
      if (det.steps && det.steps.length) {
        h.push('<details class="detail-box"><summary>讲解：为什么这么做（建议先自己做完再展开）</summary>' +
          '<ol class="detail-list">' + det.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></details>');
      }
      if (det.pitfalls && det.pitfalls.length) {
        h.push('<details class="detail-box"><summary>常见错误</summary>' +
          '<ul class="detail-list">' + det.pitfalls.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>');
      }
    }
    if (det && det.edge) {
      h.push('<p class="edge-note">边界自查：' + esc(det.edge) + '</p>');
    }
    if (status === 'done') {
      h.push('<h3>参考答案（已通过）</h3>');
      h.push(codeBlock(task.solution, 'python'));
    } else if (task.set === 'graded') {
      h.push('<details class="detail-box reveal-box"><summary>参考答案（先自己写，实在卡住再展开；展开不算完成）</summary>' +
        '<div class="reveal-body">' + codeBlock(task.solution, 'python') + '</div></details>');
    }
    h.push('</section>');

    // ---- 右侧：编辑器 + 验收 ----
    h.push('<section class="card editor-card">');
    h.push('<div class="editor-bar">');
    h.push('<span class="eb-title">task.py</span>');
    h.push('<span class="eb-lines" id="line-count">0 行</span>');
    h.push('<span class="spacer"></span>');
    h.push('<button type="button" class="mini" data-act="copy-editor">' + icon('copy') + '复制代码</button>');
    h.push('<button type="button" class="mini" data-act="clear-editor">清空</button>');
    h.push(task.runtime === 'local'
      ? '<button type="button" class="btn primary" data-act="judge-manual" id="run-btn">' + icon('check') + '用粘贴的输出验收</button>'
      : '<button type="button" class="btn primary" data-act="run" id="run-btn">' + icon('play') + '运行并验收</button>');
    h.push('</div>');
    h.push('<textarea id="code-editor" spellcheck="false" autocomplete="off" placeholder="在这里写 Python 代码…（Ctrl+Enter 也可以运行）"></textarea>');
    h.push('<div class="console" id="console"></div>');
    h.push('</section>');

    h.push('</div>');

    mount(h.join(''), tid, task.title + ' · ' + m.title);

    var ta = el('code-editor');
    ta.value = draft;
    bindEditor(ta, draftKey);
    updateLineCount();
    paintConsole();
  }

  function hintsHtml(task, shown) {
    var hints = task.hints || [];
    var h = [];
    for (var i = 0; i < Math.min(shown, hints.length); i++) {
      h.push('<div class="hint-item"><div class="hn">提示 ' + (i + 1) + ' / ' + hints.length + '</div>' + esc(hints[i]) + '</div>');
    }
    if (shown < hints.length) {
      h.push('<div class="hint-locked"><span>还有 ' + (hints.length - shown) + ' 条提示未展开</span>' +
        '<button type="button" class="btn-mini" data-act="hint" data-step="' + shown + '">展开提示 ' + (shown + 1) + '</button></div>');
    } else {
      h.push('<div class="hint-locked"><span>提示已全部展开。还不能通过，就回看关联知识点的示例代码。</span></div>');
    }
    return h.join('');
  }

  function bindEditor(ta, draftKey) {
    var timer = null;
    ta.addEventListener('input', function () {
      updateLineCount();
      clearTimeout(timer);
      timer = setTimeout(function () {
        DRAFTS[draftKey] = ta.value;
        writeJSON(KEY_DRAFT, DRAFTS);
      }, 500);
    });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = ta.selectionStart, t = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(t);
        ta.selectionStart = ta.selectionEnd = s + 4;
        updateLineCount();
        return;
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        doRun();
      }
    });
  }

  function updateLineCount() {
    var ta = el('code-editor'), e = el('line-count');
    if (!ta || !e) return;
    var n = countCodeLines(ta.value);
    e.textContent = n + ' 行有效代码';
  }

  function paintConsole() {
    var host = el('console');
    var st = tState;
    if (!host || !st) return;
    var html = '';

    if (st.running) {
      html = '<div class="run-status"><span class="spinner"></span><span>' + esc(st.statusText || '正在运行…') + '</span>' +
        (st.showSkip ? '<button type="button" class="btn-mini" data-act="skip-manual">跳过，改用手动模式</button>' : '') +
        '</div>';
    } else if (st.lastResult) {
      html = renderChecks(st.lastResult.checks, st.lastResult.res, st.lastResult.passed);
      if (st.mode === 'local') html += localHtml(st);
      else if (st.mode === 'manual' || pyState === 'unavailable') html += manualHtml(st);
    } else if (st.mode === 'local') {
      html = localHtml(st);
    } else if (st.mode === 'manual' || pyState === 'unavailable' || forceManual) {
      html = manualHtml(st);
    } else {
      html = '<div class="console-empty"><div class="ce-title">还没有运行结果</div>' +
        '<div>写完代码点「运行并验收」。' +
        (pyState === 'ready'
          ? '当前在线运行（Pyodide ' + esc(pyVersion) + '）。'
          : '首次运行会从 CDN 加载 Python 运行时，需要联网；断网时会自动切到手动模式。') +
        '</div></div>';
    }
    host.innerHTML = html;
  }

  function localHtml(st) {
    var need = st.task.install || 'pip install torch';
    var env = st.task.env || 'torch';
    return '<div class="manual">' +
      '<div class="manual-head">' + icon('warn') +
      '<div><b>本地运行模式：未在浏览器内执行</b>' +
      '<p>Pyodide 里没有 ' + esc(env) + '，这道题只能在你本机跑。先装依赖，再运行代码，把终端输出粘贴回来验收——比对规则和在线模式完全一致。</p></div></div>' +
      '<ol class="manual-steps">' +
      '<li>本机终端执行 <code>' + esc(need) + '</code></li>' +
      '<li>点「复制代码」，粘贴进 <code>task.py</code>，运行 <code>python task.py</code></li>' +
      '<li>把终端输出整段粘贴到下面，点「用粘贴的输出验收」</li>' +
      '</ol>' +
      '<div class="manual-actions">' +
      '<button type="button" class="btn" data-act="copy-editor">' + icon('copy') + '复制代码</button>' +
      '</div>' +
      '<textarea id="manual-out" class="manual-out" spellcheck="false" placeholder="把本机终端里的输出粘贴到这里…">' + esc(st.manualText || '') + '</textarea>' +
      '<button type="button" class="btn primary" data-act="judge-manual">用这份输出验收</button>' +
      '</div>';
  }

  function manualHtml(st) {
    var extra = pyNote ? ('（' + pyNote + '）') : '（可能是断网，或 CDN 被拦截）';
    return '<div class="manual">' +
      '<div class="manual-head">' + icon('warn') +
      '<div><b>当前为手动模式，未联网</b>' +
      '<p>Python 运行时没有加载成功' + esc(extra) + '。把代码复制到本机运行，再把输出粘贴回来——验收用的是同一套规则，不会放水。</p></div></div>' +
      '<ol class="manual-steps">' +
      '<li>点「复制代码」，粘贴进一个 <code>.py</code> 文件（代码里用到 numpy 的话先 <code>pip install numpy</code>）</li>' +
      '<li>在本机终端运行 <code>python 文件名.py</code></li>' +
      '<li>把终端输出的全部内容粘贴到下面的框里，然后点「用这份输出验收」</li>' +
      '</ol>' +
      '<div class="manual-actions">' +
      '<button type="button" class="btn" data-act="copy-editor">' + icon('copy') + '复制代码</button>' +
      (pyState === 'ready' ? '<button type="button" class="btn ghost" data-act="back-online">改回在线运行</button>' : '') +
      (pyState === 'unavailable' ? '<button type="button" class="btn ghost" data-act="retry-py">重试加载运行时</button>' : '') +
      '</div>' +
      '<textarea id="manual-out" class="manual-out" spellcheck="false" placeholder="把程序输出粘贴到这里…">' + esc(st.manualText || '') + '</textarea>' +
      '<button type="button" class="btn primary" data-act="judge-manual">用这份输出验收</button>' +
      '</div>';
  }

  function renderChecks(checks, res, passed) {
    var failed = checks.filter(function (c) { return !c.pass && !c.soft; });
    var hints = checks.filter(function (c) { return !c.pass && c.soft; });
    var h = [];
    h.push('<div class="console-inner">');

    h.push('<div class="verdict ' + (passed ? 'pass' : 'fail') + '"><div class="verdict-head">' +
      (passed ? icon('check') + '验收通过' : icon('x') + '未通过：' + failed.length + ' / ' + checks.length + ' 项检查没过') +
      '</div><div class="verdict-sub">' +
      (passed
        ? '任务已标记为完成，进度写入 localStorage。下面是对照用的参考答案，写法不同没关系，能通过同样的检查就行。' +
          (hints.length ? ' 另有 ' + hints.length + ' 条参考建议，可看可不看，不强求。' : '')
        : '先只看第一条未通过的检查，改完再运行一次。全部通过才算完成，不会因为「差不多」放行。') +
      '</div></div>');

    checks.forEach(function (c) {
      var state = c.pass ? 'pass' : (c.soft ? 'hint' : 'fail');
      h.push('<div class="check ' + state + '">');
      h.push('<div class="check-head">' + icon(c.pass ? 'check' : 'x') + '<span class="cname">' + esc(c.name) + '</span>' +
        (c.soft ? '<span class="tag hint">参考</span>' : '') + '</div>');
      h.push('<div class="check-detail">' + esc(c.pass ? c.okText : c.failText) + '</div>');
      if (!c.pass && !c.soft) {
        h.push('<div class="check-why"><b>为什么</b>：' + esc(c.why) + '</div>');
        h.push('<div class="check-focus"><b>思考方向</b>：' + esc(c.focus) + '</div>');
        if (c.expected !== undefined) {
          h.push('<div class="check-cmp">');
          h.push('<div class="cmp-box want"><div class="cmp-label">' + (c.type === 'number' ? '目标值' : '预期') + '</div><pre>' + esc(c.expected) + '</pre></div>');
          h.push('<div class="cmp-box got' + (c.actual ? '' : ' empty') + '"><div class="cmp-label">你的值</div><pre>' +
            (c.actual ? esc(typeof c.actual === 'string' ? trim(c.actual, 1200) : c.actual) : '（空）') + '</pre></div>');
          h.push('</div>');
        }
      } else if (c.soft && !c.pass) {
        h.push('<div class="check-why" style="opacity:.7"><b>建议</b>：' + esc(c.why) + '</div>');
      }
      h.push('</div>');
    });

    if (res && res.error) {
      h.push('<div class="err-box"><div class="eh">运行报错（代码没跑完）</div><pre>' + esc(trim(res.error, 3000)) + '</pre></div>');
    }

    if (res && res.stdout) {
      h.push('<details class="stdout-box"><summary>查看程序实际输出（' +
        String(res.stdout).split('\n').length + ' 行）</summary><pre>' + esc(trim(res.stdout, 6000)) + '</pre></details>');
    }

    if (passed && tState) {
      var na = nextAfterTask(tState.tid, tState.task.id);
      h.push('<div class="success-actions">' +
        '<a class="btn primary" href="' + na.href + '">' + icon('arrow') + esc(na.text) + '</a>' +
        '<a class="btn" href="#/topic/' + tState.tid + '">返回专题</a>' +
        '<button type="button" class="btn ghost" data-act="reset-task-result">重新验收' + '</button>' +
        '</div>');
      h.push('<h3 style="font-size:12px;color:var(--dim);margin:18px 0 2px;letter-spacing:.5px">参考答案</h3>');
      h.push(codeBlock(tState.task.solution, 'python'));
    }

    h.push('</div>');
    return h.join('');
  }

  function trim(s, n) {
    s = String(s || '');
    return s.length > n ? (s.slice(0, n) + '\n…（已截断）') : s;
  }

  function nextAfterTask(tid, taskId) {
    var c = CONTENT[tid];
    var ts = (c && c.tasks) || [];
    for (var i = 0; i < ts.length; i++) {
      if (ts[i].id === taskId) {
        if (i + 1 < ts.length) {
          return { href: '#/topic/' + tid + '/t/' + ts[i + 1].id, text: '下一个任务：' + ts[i + 1].title };
        }
        break;
      }
    }
    return { href: '#/topic/' + tid + '/quiz', text: '做一遍专题检测' };
  }

  function nextAfterKnowledge(tid, kid) {
    var c = CONTENT[tid];
    var ks = (c && c.knowledge) || [], ts = (c && c.tasks) || [];
    for (var i = 0; i < ks.length; i++) {
      if (ks[i].id === kid && i + 1 < ks.length) {
        return { href: '#/topic/' + tid + '/k/' + ks[i + 1].id, text: '下一个知识点：' + ks[i + 1].title };
      }
    }
    if (ts.length) {
      return { href: '#/topic/' + tid + '/t/' + ts[0].id, text: '开始任务：' + ts[0].title };
    }
    return { href: '#/topic/' + tid, text: '回到专题' };
  }

  /* ================= 13. Python 运行时 ================= */

  var pyState = 'idle';   // idle | loading | ready | unavailable
  var pyodide = null;
  var pyVersion = '';
  var pyAttempt = null;
  var pyNote = '';
  var forceManual = false;

  function loadScript(src, timeout) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        reject(new Error('加载超时'));
      }, timeout);
      s.src = src;
      s.async = true;
      s.onload = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      s.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error('脚本加载失败'));
      };
      document.head.appendChild(s);
    });
  }

  function loadFromSources(i) {
    if (i >= PY_SOURCES.length) return Promise.reject(new Error('所有 CDN 都不可达'));
    var base = PY_SOURCES[i];
    if (tState && tState.running) {
      tState.statusText = '正在连接 Python 运行时：' + base.replace('https://', '').replace(/\/$/, '') + ' …';
      paintConsole();
    }
    return loadScript(base + 'pyodide.js', PY_TIMEOUT).then(function () {
      if (typeof window.loadPyodide !== 'function') throw new Error('pyodide.js 没有定义 loadPyodide');
      return window.loadPyodide({ indexURL: base });
    }).then(function (py) {
      pyodide = py;
      pyVersion = py.version || '';
      return py;
    }).catch(function () {
      return loadFromSources(i + 1);
    });
  }

  function ensurePyodide() {
    if (pyState === 'ready') return Promise.resolve(true);
    if (pyState === 'unavailable') return Promise.resolve(false);
    if (pyState === 'loading') return pyAttempt;
    pyState = 'loading';
    pyAttempt = loadFromSources(0).then(function () {
      pyState = 'ready';
      pyNote = '';
      return true;
    }, function (err) {
      pyState = 'unavailable';
      pyNote = (err && err.message) ? err.message : String(err);
      return false;
    });
    return pyAttempt;
  }

  function runPython(code) {
    return new Promise(function (resolve) {
      if (!pyodide) {
        resolve({ ok: false, stdout: '', error: 'Python 运行时未就绪' });
        return;
      }
      if (/(^|[^\w.])input\s*\(/.test(code)) {
        resolve({
          ok: false, stdout: '',
          error: '运行环境里没有键盘，不能用 input()。任务给的输入数据请直接写在代码里。'
        });
        return;
      }
      var out = '';
      var errOut = '';
      try {
        pyodide.setStdout({ batched: function (s) { out += s + '\n'; } });
        pyodide.setStderr({ batched: function (s) { errOut += s + '\n'; } });
      } catch (e) { /* 老版本没有 setStdout，忽略 */ }

      var finish = function (error) {
        try {
          pyodide.setStdout({});
          pyodide.setStderr({});
        } catch (e) { /* ignore */ }
        resolve({ ok: !error, stdout: out, error: error || '' });
      };

      Promise.resolve()
        .then(function () { return pyodide.loadPackagesFromImports(code); })
        .catch(function () { /* 加载包失败就继续跑，让真正的 ImportError 暴露出来 */ })
        .then(function () { return pyodide.runPythonAsync(code); })
        .then(function () { finish(''); })
        .catch(function (e) {
          var msg = (e && e.message) ? e.message : String(e);
          finish(msg);
        });
    });
  }

  /* ================= 14. 验收引擎（SPEC §4） ================= */

  // 去掉注释（# 行注释与三引号字符串）：判断 mustCode 时注释不算数
  function stripComments(code) {
    var s = String(code || '');
    var out = '', i = 0, n = s.length;
    while (i < n) {
      var ch = s.charAt(i);
      if (ch === '#') {
        while (i < n && s.charAt(i) !== '\n') i++;
        continue;
      }
      if (ch === '"' || ch === "'") {
        var q = ch;
        if (s.charAt(i + 1) === q && s.charAt(i + 2) === q) {
          var end = s.indexOf(q + q + q, i + 3);
          if (end === -1) { out += s.slice(i); break; }
          out += s.slice(i, end + 3);
          i = end + 3;
          continue;
        }
        out += ch;
        i++;
        while (i < n) {
          if (s.charAt(i) === '\\') { out += s.slice(i, i + 2); i += 2; continue; }
          out += s.charAt(i);
          if (s.charAt(i) === q) { i++; break; }
          i++;
        }
        continue;
      }
      out += ch;
      i++;
    }
    return out;
  }

  function countCodeLines(code) {
    return String(code || '').split('\n').filter(function (line) {
      var t = line.trim();
      return t.length > 0 && t.charAt(0) !== '#';
    }).length;
  }

  // 规范化：全角转半角、去行尾空白、去空行、合并连续空格
  function normalize(text) {
    var s = String(text === undefined || text === null ? '' : text);
    s = s.replace(/\r\n?/g, '\n');
    s = s.replace(/[\u3000\uFF01-\uFF5E]/g, function (ch) {
      if (ch === '\u3000') return ' ';
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    });
    s = s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
    var lines = s.split('\n').map(function (line) {
      return line.replace(/[ \t]+/g, ' ').trim();
    }).filter(function (line) { return line.length > 0; });
    return lines.join('\n');
  }

  // 从 "key: 12.345" / "12.345" / "均值 12.3" 这类文本里提取第一个数字（支持小数/负数/科学计数），
  // 配合前后缀锚定，返回 { index, value } 或 null。
  function extractNumber(text, opts) {
    opts = opts || {};
    var s = String(text === undefined || text === null ? '' : text);
    // 若给了 before 前缀，则从前缀之后开始找，避免匹配到无关的数字（如行数、序号）
    if (opts.before) {
      var bi = s.indexOf(opts.before);
      if (bi === -1) return null;
      s = s.slice(bi + opts.before.length);
    }
    var m = s.match(opts.regex || /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
    if (!m) return null;
    return { value: parseFloat(m[0]), match: m[0] };
  }

  // 结构化判分常量的默认容差（相对 / 绝对混合：先比绝对，再比相对）
  function withinTolerance(actual, expected, tolerance) {
    if (tolerance === undefined || tolerance === null) return Math.abs(actual - expected) < 1e-6;
    // tolerance 可以是数字（绝对差）或 [绝对, 相对] 数组
    var abs = Array.isArray(tolerance) ? tolerance[0] : tolerance;
    var rel = Array.isArray(tolerance) ? tolerance[1] : 0;
    if (!isFinite(abs)) abs = 1e-6;
    var d = Math.abs(actual - expected);
    if (d <= abs) return true;
    if (expected !== 0 && d <= Math.abs(rel * expected)) return true;
    return false;
  }

  // 新增的结构化判分（accept.checks）。保持向后兼容：任何一条失败都计为未通过，但失败不「一次否决」——
  // 与 stdout 一起综合判断，见 passed 计算处。
  function judgeStructured(code, stdout, accept) {
    var src = stripComments(code);
    var list = accept.checks || [];
    var result = [];
    list.forEach(function (c) {
      var check = {
        name: c.name || '结构化检查',
        pass: false,
        soft: !!c.soft,
        type: c.type
      };
      try {
        switch (c.type) {
          case 'number': {
            var want = extractNumber(stdout, { before: c.before });
            if (!want) {
              check.failText = '没能从输出里找到数值' + (c.before ? '（需要包含「' + c.before + '」）' : '');
              check.why = '程序真实 stdout 里没有可解析的数值，无法做容差比对。确认你确实 print 出了那个量。';
              check.focus = c.focus || '把你算出的关键数值用 print 输出来，并带上能对上的前缀。';
              break;
            }
            var exp = c.expected;
            var ok = withinTolerance(want.value, exp, c.tolerance);
            check.pass = ok;
            check.okText = '数值 ' + (c.before || '') + want.value + ' 在允许误差内（目标 ' + exp + '）';
            check.failText = '数值 ' + (c.before || '') + want.value + ' 偏离目标 ' + exp + ' 超过容差';
            check.why = '这一项用「数值容差」比对，而不是逐字匹配：只要误差在容差内就算对，允许浮点舍入差异。';
            check.focus = c.focus || '查看计算过程：是不是除错了、用错了均值/方差口径，或 print 了错误的值。';
            check.expected = String(exp);
            check.actual = want.match;
            break;
          }
          case 'lines': {
            var text = String(stdout || '');
            var norm = normalize(text);
            var n = norm ? norm.split('\n').length : 0;
            var minOk = c.min === undefined || n >= c.min;
            var maxOk = c.max === undefined || n <= c.max;
            var containsOk = !c.contains || norm.indexOf(normalize(c.contains)) !== -1;
            check.pass = minOk && maxOk && containsOk;
            check.okText = '输出 ' + n + ' 行，结构符合要求';
            check.failText = '输出结构不符：' +
              (c.min !== undefined && !minOk ? '行数 ' + n + ' 少于 ' + c.min + '；' : '') +
              (c.max !== undefined && !maxOk ? '行数 ' + n + ' 多于 ' + c.max + '；' : '') +
              (c.contains && !containsOk ? '缺少内容「' + c.contains + '」；' : '') ||
              '输出结构不符合要求';
            check.why = '这一项检查输出的「结构」（行数 / 必须出现的关键内容），而不要求整段逐字一致。';
            check.focus = c.focus || '对照你 print 出的东西，确认行数对、关键的字段都在。';
            check.expected = c.contains || (c.min !== undefined ? c.min + ' 行以上' : '');
            check.actual = norm;
            break;
          }
          case 'edge': {
            check.pass = true; // 边界自查不强判，只提醒
            check.soft = true;
            check.okText = '（提示）' + (c.note || '已提示边界情况：请自查空输入 / 缺失 / 异常值 / 除零等。');
            check.why = '这一项不判分，仅提醒你注意真实数据里的边界情况——检查代码有没有正确处理它们。';
            check.focus = '';
            break;
          }
          default:
            check.pass = true;
            check.okText = '（跳过未知检查类型 ' + c.type + '）';
        }
      } catch (e) {
        check.pass = false;
        check.failText = '检查执行报错：' + e.message;
        check.why = '内部错误，请重新运行或反馈该任务。';
      }
      result.push(check);
    });
    return result;
  }

  function judge(code, stdout, accept) {
    accept = accept || {};
    var src = stripComments(code);
    var tips = accept.failTips || {};
    var checks = [];

    var need = accept.mustCode || [];
    var missing = need.filter(function (k) { return src.indexOf(k) === -1; });
    checks.push({
      name: '关键用法',
      soft: true,                       // 评审：关键词不应成为唯一/硬性判分标准，降级为参考提示
      pass: missing.length === 0,
      okText: need.length ? ('用到了 ' + need.join('、')) : '本任务没有强制 API 要求',
      failText: '建议用到 ' + missing.map(function (m) { return '「' + m + '」'; }).join('、') + '（提示性，不阻止通过）',
      why: '这一项提示你任务要考察的写法。注释里的文字不算数。它现在只是参考建议——如果你的实现等价且能通过其余检查，也能通过。',
      focus: tips.mustCode || '回看任务要求和对应知识点的示例代码，确认这一步应该调用哪个函数。'
    });

    var forbid = accept.forbidCode || [];
    var found = forbid.filter(function (k) { return src.indexOf(k) !== -1; });
    checks.push({
      name: '避免写法',
      soft: true,                       // 评审：禁用 for 等不应绝对禁止，只要实现合理
      pass: found.length === 0,
      okText: forbid.length ? ('没有出现 ' + forbid.join('、')) : '本任务没有禁用项',
      failText: '出现 ' + found.map(function (m) { return '「' + m + '」'; }).join('、') + '（提示性，不阻止通过）',
      why: '这些写法通常会让练习失去意义。但如果你有合理理由仍保持同结果，不阻止通过。',
      focus: tips.forbidCode || '想想是否有更贴合任务意图的写法；若你的写法结果正确且可读，可保留。'
    });

    var minLines = accept.minLines || 0;
    var lines = countCodeLines(code);
    checks.push({
      name: '代码长度',
      soft: true,                       // 评审：最小行数不应硬性判分
      pass: lines >= minLines,
      okText: '有效代码 ' + lines + ' 行（建议至少 ' + minLines + ' 行）',
      failText: '有效代码 ' + lines + ' 行（低于建议的 ' + minLines + ' 行，提示性）',
      why: '行数下限防止把逻辑压成一行。它现在是参考——只要结果正确、可读，行数少也能通过。',
      focus: tips.minLines || '把逻辑拆成独立步骤，一个步骤一行，更易读也更好查错。'
    });

    var want = normalize(accept.stdout || '');
    var got = normalize(stdout || '');
    var outOK = want === '' || got.indexOf(want) !== -1;
    checks.push({
      name: '输出内容',
      pass: outOK,
      okText: '输出与预期一致',
      failText: got ? '输出与预期不符' : '程序没有任何输出',
      why: '验收比对的是程序真实 stdout：去掉行尾空白、空行，合并连续空格，全角转半角之后，必须包含预期文本。',
      focus: tips.stdout || '逐行对照预期输出：数字精度、分隔符、行顺序、中文标点都要一致。',
      expected: want,
      actual: got
    });

    // 新增：结构化判分（数值容差 / 输出结构 / 边界自查）。向后兼容——未配置 checks 时为空。
    var structured = judgeStructured(code, stdout, accept, stdout);
    checks = checks.concat(structured);

    return checks;
  }

  // 隐藏测试：accept.hidden 是一组「换数据 + 断言」用例，用来抓「写死答案 / 只对样例有效」。
  // 每个用例把一段断言脚本追加到用户代码末尾，换一批新的输入数据再运行一次，验证用户实现的
  // 逻辑是否真正泛化。断言用 Python assert——失败会抛异常（运行报错 → 该用例未通过）；
  // 也可配 expectedNumber + before + tolerance 再校验 stdout 里的关键数值是否跟随输入变化。
  // 返回 Promise<checks[]>；每个用例对应一条检查项，语义上都是硬性项（除非用例标 soft）。
  function runHiddenTests(code, hidden) {
    if (!hidden || !hidden.length) return Promise.resolve([]);
    var acc = [];
    var seq = hidden.reduce(function (p, h, hi) {
      return p.then(function () {
        if (!h || h.skip) return Promise.resolve();
        var script = (h.prepend ? h.prepend + '\n' : '') + code + (h.after ? '\n' + h.after : '');
        return runPython(script).then(function (res) {
          var c = {
            name: '隐藏测试 · ' + (h.name || ('用例 ' + (hi + 1))),
            pass: false,
            soft: !!h.soft
          };
          if (res && res.error) {
            c.failText = '新输入下运行报错：' + String(res.error).split('\n').slice(-2).join(' ').slice(0, 380);
            c.why = '隐藏测试换了一批新的输入数据再跑你的代码，并在你代码末尾追加了一段按新数据做的断言，这段断言失败了。最常见的两种原因：你的实现只对样例数据成立（例如写死了数值、硬编码了答案、漏掉了通用分支），或附录里的 assert 用到了你代码里没定义的变量/函数。去把实现从「对着这份样例」改成「对任意合理输入都成立」。';
            c.focus = (h.focus || '') || '检查你的实现是不是把结果或数据写死了；边界情况和不同输入要用同一套逻辑计算，不要依赖这份样例的特定数值。';
            acc.push(c);
            return;
          }
          if (typeof h.expectedNumber !== 'undefined') {
            var want = res ? extractNumber(res.stdout, { before: h.before }) : null;
            if (!want || !withinTolerance(want.value, h.expectedNumber, h.tolerance)) {
              c.failText = '新输入下输出的数值' + (want ? (' ' + want.value) : '（找不到可解析数值）') + ' 与期望 ' + h.expectedNumber + ' 不符';
              c.why = '换了一批数据后，你输出里的这个关键数值没有跟随输入正确变化，很可能把结果写死成了常量，而不是真的用新数据算出来的。';
              c.focus = (h.focus || '') || '确认这个数值是用真实输入计算出来的，而不是写死的常量；换不同输入时输出应当跟着变。';
              acc.push(c);
              return;
            }
          }
          if (h.expectContains) {
            var got = res ? normalize(res.stdout) : '';
            if (got.indexOf(normalize(h.expectContains)) === -1) {
              c.failText = '新输入下输出里缺少「' + h.expectContains + '」';
              c.why = '换了一批数据后，预期出现在输出里的关键内容没有出现，说明逻辑没有正确运用新输入。';
              c.focus = (h.focus || '') || '对照新输入重新走一遍你的代码，确认输出随输入正确更新。';
              acc.push(c);
              return;
            }
          }
          c.pass = true;
          c.okText = '换数据后仍通过：' + (h.name || ('用例 ' + (hi + 1)));
          acc.push(c);
        });
      });
    }, Promise.resolve());
    return seq.then(function () { return acc; });
  }

  // 手动模式（本机运行 / 未联网加载 pyodide）下跑不了隐藏测试，
  // 因此无法自动验证「换数据」。把它们降级成提示性检查并在界面说明原因，
  // 不硬性阻塞——避免在无法执行 Python 时误判学习者。
  function hiddenAsManualHint(hidden) {
    if (!hidden || !hidden.length) return [];
    return hidden.map(function (h, hi) {
      return {
        name: '隐藏测试 · ' + (h.name || ('用例 ' + (hi + 1))),
        pass: true,
        soft: true,
        okText: '（未自动验证）换数据用例：' + (h.name || ('用例 ' + (hi + 1))),
        why: '当前是手动模式，没有 Python 运行时，无法自动换数据复跑你的代码。建议在你本机用新输入手动验证一次（例如把样例里的数据改掉再跑，看结果是否仍正确），确认实现没有写死。'
      };
    });
  }

  // 是否通过：只要求「硬性检查」（soft !== true）全部通过；soft 提示项不计入门槛。
  // 这体现了评审原则：数值容差/结构/输出为准，不靠关键词、禁用词、行数一票否决。
  function checksEveryHard(checks) {
    var hard = checks.filter(function (c) { return !c.soft; });
    if (!hard.length) return true;
    return hard.every(function (c) { return c.pass; });
  }

  /* ================= 15. 运行流程 ================= */

  function doRun() {
    var st = tState;
    if (!st || st.running) return;

    var ta = el('code-editor');
    var code = ta ? ta.value : '';
    DRAFTS[st.tid + '/' + st.task.id] = code;
    writeJSON(KEY_DRAFT, DRAFTS);

    if (!code.trim()) {
      st.lastResult = {
        checks: [{
          name: '代码检查', pass: false, okText: '',
          failText: '编辑器是空的',
          why: '没有代码就没有可运行的程序，验收不会通过。',
          focus: '先把任务「输入数据」里的内容原样写进代码，再一步步完成计算和输出。'
        }],
        res: { stdout: '', error: '' },
        passed: false
      };
      paintConsole();
      return;
    }

    setTask(st.tid, st.task.id, 'doing');
    refreshTaskTag();

    if (st.mode === 'local' || st.task.runtime === 'local') {
      st.mode = 'local';
      st.lastResult = null;
      paintConsole();
      toast('本题需要本地环境：' + (st.task.install || 'pip install torch'));
      return;
    }

    if (forceManual || pyState === 'unavailable' || st.mode === 'manual' && pyState !== 'ready') {
      st.mode = 'manual';
      st.lastResult = null;
      paintConsole();
      return;
    }

    st.running = true;
    st.lastResult = null;
    st.showSkip = pyState !== 'ready';
    st.statusText = pyState === 'ready' ? '正在运行代码…' : '正在加载 Python 运行时（首次约 10–30 秒）…';
    paintConsole();

    var after = function () { return tState === st; };

    var ready = pyState === 'ready' ? Promise.resolve(true) : ensurePyodide();
    ready.then(function (ok) {
      if (!after()) return;
      if (!ok) {
        st.running = false;
        st.showSkip = false;
        st.mode = 'manual';
        st.statusText = '';
        paintConsole();
        toast('连不上 Python 运行时，已切换到手动模式');
        return;
      }
      // 加载期间用户已经点了「跳过，用手动模式」：不要抢回控制权
      if (st.mode === 'manual' || forceManual) {
        st.running = false;
        st.showSkip = false;
        st.statusText = '';
        paintConsole();
        toast('运行时已就绪，可以点「改回在线运行」');
        return;
      }
      st.statusText = '正在运行代码…';
      paintConsole();
      var hidden = (st.task.accept && st.task.accept.hidden) || [];
      return runPython(code).then(function (res) {
        if (!after()) return;
        st.running = true;   // 隐藏测试期间仍占用，防止重复点运行
        var baseChecks = judge(code, res.stdout, st.task.accept);
        return runHiddenTests(code, hidden).then(function (hiddenChecks) {
          if (!after()) return;
          st.running = false;
          st.showSkip = false;
          var checks = baseChecks.concat(hiddenChecks);
          var passed = checksEveryHard(checks);
          st.lastResult = { checks: checks, res: res, passed: passed };
          if (passed) {
            setTask(st.tid, st.task.id, 'done');
            refreshTaskTag();
            renderSidebar();
            toast('验收通过：' + st.task.title);
          }
          paintConsole();
        });
      }).catch(function (e) {
        if (!after()) return;
        st.running = false;
        st.lastResult = {
          checks: judge(code, '', st.task.accept),
          res: { stdout: '', error: (e && e.message) ? e.message : String(e) },
          passed: false
        };
        paintConsole();
      });
    }).catch(function (e) {
      if (!after()) return;
      st.running = false;
      st.lastResult = {
        checks: judge(code, '', st.task.accept),
        res: { stdout: '', error: (e && e.message) ? e.message : String(e) },
        passed: false
      };
      paintConsole();
    });
  }

  function judgeManual() {
    var st = tState;
    if (!st) return;
    var box = el('manual-out');
    st.manualText = box ? box.value : '';
    var ta = el('code-editor');
    var code = ta ? ta.value : '';
    DRAFTS[st.tid + '/' + st.task.id] = code;
    writeJSON(KEY_DRAFT, DRAFTS);

    if (!st.manualText.trim()) {
      toast('先把你本机运行的输出粘贴进来');
      if (box) box.focus();
      return;
    }
    var hidden = (st.task.accept && st.task.accept.hidden) || [];
    var checks = judge(code, st.manualText, st.task.accept).concat(hiddenAsManualHint(hidden));
    var passed = checksEveryHard(checks);
    st.lastResult = { checks: checks, res: { stdout: st.manualText, error: '' }, passed: passed };
    if (passed) {
      setTask(st.tid, st.task.id, 'done');
      refreshTaskTag();
      renderSidebar();
      toast('验收通过（手动模式）：' + st.task.title);
    }
    paintConsole();
  }

  function refreshTaskTag() {
    var e = el('task-state');
    if (!e || !tState) return;
    var s = taskStatus(tState.tid, tState.task.id);
    e.className = 'tag ' + (s === 'done' ? 'ok' : s === 'doing' ? 'info' : '');
    e.textContent = s === 'done' ? '已完成' : s === 'doing' ? '进行中' : '未开始';
  }

  /* ================= 16. 复制 ================= */

  function flashBtn(btn, text) {
    if (!btn) return;
    var old = btn.innerHTML;
    btn.innerHTML = text || '已复制';
    btn.disabled = true;
    setTimeout(function () {
      btn.innerHTML = old;
      btn.disabled = false;
    }, 1200);
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { ta.setSelectionRange(0, ta.value.length); } catch (e) { /* ignore */ }
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (ok) done();
    else toast('自动复制失败，请手动选中代码复制');
  }

  function copyText(text, btn) {
    if (text === undefined || text === null) return;
    var done = function () { flashBtn(btn); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  /* ================= 17. 事件 ================= */

  function handleAction(act, node) {
    switch (act) {
      case 'copy': {
        var id = node.getAttribute('data-cb');
        copyText(copyStore[id], node);
        break;
      }
      case 'copy-editor': {
        var ta = el('code-editor');
        copyText(ta ? ta.value : '', node);
        break;
      }
      case 'step': {
        if (!kState) return;
        var n = parseInt(node.getAttribute('data-step'), 10);
        if (!n || n < 1 || n > STEPS.length) return;
        kState.step = n;
        paintKnowledge(true);
        break;
      }
      case 'answer': {
        onAnswer(node);
        break;
      }
      case 'run': {
        doRun();
        break;
      }
      case 'skip-manual': {
        forceManual = true;
        if (tState) {
          tState.running = false;
          tState.mode = 'manual';
          paintConsole();
        }
        toast('已切换到手动模式');
        break;
      }
      case 'back-online': {
        forceManual = false;
        if (tState) {
          tState.mode = 'auto';
          tState.lastResult = null;
          paintConsole();
        }
        break;
      }
      case 'retry-py': {
        pyState = 'idle';
        pyNote = '';
        pyAttempt = null;
        forceManual = false;
        if (tState) {
          tState.mode = 'auto';
          tState.lastResult = null;
        }
        toast('重新尝试加载 Python 运行时…');
        doRun();
        break;
      }
      case 'judge-manual': {
        judgeManual();
        break;
      }
      case 'hint': {
        if (!tState) return;
        var step = parseInt(node.getAttribute('data-step'), 10);
        tState.hintsShown = Math.min((tState.task.hints || []).length, (isNaN(step) ? 0 : step) + 1);
        var box = el('hints');
        if (box) box.innerHTML = hintsHtml(tState.task, tState.hintsShown);
        break;
      }
      case 'clear-editor': {
        var ed = el('code-editor');
        if (!ed) return;
        if (!ed.value.trim() || window.confirm('清空编辑器里的代码？草稿也会一起清掉。')) {
          ed.value = '';
          updateLineCount();
          if (tState) {
            DRAFTS[tState.tid + '/' + tState.task.id] = '';
            writeJSON(KEY_DRAFT, DRAFTS);
            tState.lastResult = null;
            paintConsole();
          }
        }
        break;
      }
      case 'reset-task-result': {
        if (!tState) return;
        tState.lastResult = null;
        paintConsole();
        break;
      }
      case 'retry-k': {
        if (!kState) return;
        var kid = node.getAttribute('data-kid');
        Object.keys(kState.answers).forEach(function (key) {
          if (key.indexOf(kid + '#') === 0) delete kState.answers[key];
        });
        paintKnowledge(true);
        break;
      }
      case 'retry-wrong': {
        if (!qState) return;
        qState.mode = 'wrong';
        qState.answers = {};
        paintQuiz(true);
        break;
      }
      case 'quiz-all': {
        if (!qState) return;
        qState.mode = 'all';
        qState.answers = {};
        paintQuiz(true);
        break;
      }
      case 'reset-wrong': {
        var tid = node.getAttribute('data-tid');
        if (!window.confirm('清空这个专题的错题本？知识点掌握状态不受影响。')) return;
        Object.keys(WRONG).forEach(function (k) {
          if (WRONG[k] && WRONG[k].topic === tid) delete WRONG[k];
        });
        writeJSON(KEY_WRONG, WRONG);
        paintQuiz(true);
        toast('错题本已清空');
        break;
      }
      case 'reset-topic': {
        var rtid = node.getAttribute('data-tid');
        if (!window.confirm('把「' + (META.topics[rtid] ? META.topics[rtid].title : rtid) + '」的进度全部重置？知识点掌握和任务完成都会清空。')) return;
        delete PROGRESS[rtid];
        writeJSON(KEY_PROGRESS, PROGRESS);
        toast('已重置');
        renderTopic(rtid);
        break;
      }
      default:
        break;
    }
  }

  document.addEventListener('click', function (e) {
    var node = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!node) return;
    handleAction(node.getAttribute('data-act'), node);
  });

  function toggleSidebar() {
    document.body.classList.toggle('sidebar-open');
  }
  function closeSidebar() {
    document.body.classList.remove('sidebar-open');
  }

  /* ================= 18. 路由 ================= */

  function route() {
    var hash = window.location.hash || '';
    if (hash.charAt(0) === '#') hash = hash.slice(1);
    if (!hash || hash === '/') {
      renderDashboard();
      return;
    }
    var parts = hash.split('/').filter(Boolean);
    if (parts[0] === 'topic' && parts[1]) {
      var tid = decodeURIComponent(parts[1]);
      if (parts[2] === 'k' && parts[3]) { renderKnowledge(tid, decodeURIComponent(parts[3])); return; }
      if (parts[2] === 't' && parts[3]) { renderTask(tid, decodeURIComponent(parts[3])); return; }
      if (parts[2] === 'quiz') { renderQuiz(tid); return; }
      renderTopic(tid);
      return;
    }
    renderDashboard();
  }

  window.addEventListener('hashchange', function () {
    closeSidebar();
    try { route(); }
    catch (err) { renderCrash(err); }
  });

  /* ================= 19. 启动 ================= */

  function boot() {
    initState();
    renderStoreState();

    var mb = el('menu-btn');
    if (mb) mb.addEventListener('click', toggleSidebar);
    var sc = el('scrim');
    if (sc) sc.addEventListener('click', closeSidebar);

    if (!META.stages.length) {
      mount('<div class="card"><h2>数据没有加载</h2><p class="muted" style="margin-top:8px">' +
        'window.META 不存在，说明 data/meta.js 没被引入或里面写错了。检查 index.html 底部的 script 标签。</p></div>', '', '数据缺失');
      return;
    }

    try { route(); }
    catch (err) { renderCrash(err); }
  }

  function startWhenReady() {
    Promise.resolve(window.LAB_SYNC && window.LAB_SYNC.ready).then(boot, boot);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startWhenReady);
  else startWhenReady();

  // 调试/自测钩子：不参与界面，只暴露验收引擎，方便在控制台核对规则
  window.__AILAB = {
    judge: judge,
    runHiddenTests: runHiddenTests,
    checksEveryHard: checksEveryHard,
    normalize: normalize,
    stripComments: stripComments,
    countCodeLines: countCodeLines,
    stats: topicStats,
    progress: function () { return PROGRESS; },
    pyState: function () { return pyState; },
    route: route
  };
})();
