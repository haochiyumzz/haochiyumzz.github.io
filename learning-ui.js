(() => {
  const open = document.getElementById('focus-open');
  const exit = document.getElementById('focus-exit');
  if (!open || !exit) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'focus-dialog';
  dialog.setAttribute('aria-labelledby', 'focus-title');
  dialog.innerHTML = `
    <h2 id="focus-title">专注学习</h2>
    <p>选一个学习时段，完成后休息一下。</p>
    <div class="focus-clock"><span id="focus-time" role="timer">25:00</span></div>
    <div class="focus-controls">
      <button class="btn primary" type="button" id="timer-start">开始</button>
      <button class="btn" type="button" id="timer-reset">重置</button>
    </div>
    <div class="focus-controls">
      <button class="btn" type="button" id="timer-study">学习 25 分钟</button>
      <button class="btn" type="button" id="timer-rest">休息 5 分钟</button>
    </div>
    <p id="focus-status" aria-live="polite"></p>
    <div class="focus-controls">
      <button class="btn" type="button" id="focus-mode">隐藏侧栏</button>
      <button class="btn" type="button" id="focus-close">关闭</button>
    </div>`;
  document.body.appendChild(dialog);
  const get = id => dialog.querySelector('#' + id);
  const clock = dialog.querySelector('.focus-clock');
  let duration = 25 * 60, remaining = duration, deadline = null;
  function update() {
    if (deadline !== null) {
      remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (!remaining) {
        deadline = null;
        get('focus-status').textContent = '本轮结束，可以切换时段。';
      }
    }
    get('focus-time').textContent = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' +
      String(remaining % 60).padStart(2, '0');
    clock.style.setProperty('--elapsed', (100 * (duration - remaining) / duration) + '%');
    get('timer-start').textContent = deadline !== null ? '暂停' : remaining === 0 ? '重新开始' : remaining === duration ? '开始' : '继续';
  }
  function reset(seconds) {
    duration = seconds;
    remaining = seconds;
    deadline = null;
    get('focus-status').textContent = '';
    update();
  }
  function setFocus(enabled) {
    document.body.classList.toggle('learning-focus', enabled);
    exit.hidden = !enabled;
    get('focus-mode').textContent = enabled ? '显示侧栏' : '隐藏侧栏';
  }
  open.addEventListener('click', () => { update(); dialog.showModal(); });
  exit.addEventListener('click', () => setFocus(false));
  get('focus-close').addEventListener('click', () => dialog.close());
  get('focus-mode').addEventListener('click', () => {
    setFocus(!document.body.classList.contains('learning-focus'));
    dialog.close();
  });
  get('timer-start').addEventListener('click', () => {
    update();
    if (deadline !== null) deadline = null;
    else {
      if (!remaining) remaining = duration;
      deadline = Date.now() + remaining * 1000;
      get('focus-status').textContent = '计时中，关闭面板后仍会继续。';
    }
    update();
  });
  get('timer-reset').addEventListener('click', () => reset(duration));
  get('timer-study').addEventListener('click', () => reset(25 * 60));
  get('timer-rest').addEventListener('click', () => reset(5 * 60));
  setInterval(update, 250);
  update();
})();
