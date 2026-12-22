(() => {
  'use strict';
  const metaKey = 'labweb.sync.meta';
  const originalSet = Storage.prototype.setItem;
  const originalRemove = Storage.prototype.removeItem;
  const tracked = k => typeof k === 'string' && k.startsWith('ailab.');
  const snapshot = () => {
    const data = {};
    for (const k of Object.keys(localStorage).filter(tracked).sort()) data[k] = localStorage.getItem(k);
    return data;
  };
  const equal = (a,b) => JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());
  let meta = {revision:0, dirty:false}, active = false, busy = false, conflict = false, timer, status = '连接学习进度中';
  try { meta = JSON.parse(localStorage.getItem(metaKey)) || meta; } catch (_) {}
  const saveMeta = () => originalSet.call(localStorage, metaKey, JSON.stringify(meta));
  function report(s) {
    status = s;
    const b = document.getElementById('sync-open');
    if (b) { b.textContent = '同步 · ' + s; b.title = s; }
  }
  function schedule() {
    clearTimeout(timer);
    if (active && !conflict) timer = setTimeout(() => sync(false), 1000);
  }
  Storage.prototype.setItem = function(k,v) {
    const previous = this === localStorage && tracked(k) ? this.getItem(k) : null;
    const result = originalSet.call(this,k,v);
    if (this === localStorage && tracked(k) && previous !== String(v)) { meta.dirty = true; saveMeta(); schedule(); }
    return result;
  };
  Storage.prototype.removeItem = function(k) {
    const result = originalRemove.call(this,k);
    if (this === localStorage && tracked(k)) { meta.dirty = true; saveMeta(); schedule(); }
    return result;
  };
  function replace(data) {
    for (const k of Object.keys(snapshot())) originalRemove.call(localStorage,k);
    for (const [k,v] of Object.entries(data || {})) if (tracked(k) && typeof v === 'string') originalSet.call(localStorage,k,v);
  }
  async function readCloud() {
    const r = await fetch('/api/state', {cache:'no-store'});
    if (!r.ok) throw new Error('连接失败');
    return r.json();
  }
  async function writeCloud(data, revision) {
    const r = await fetch('/api/state', {method:'PUT', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({revision,data})});
    if (r.status === 409) { conflict = true; report('需处理冲突'); return null; }
    if (!r.ok) throw new Error('保存失败');
    return r.json();
  }
  function choose() {
    return new Promise(resolve => {
      const d = document.createElement('dialog');
      d.className = 'sync-dialog';
      d.innerHTML = '<h2>选择保留哪份学习记录</h2><p>本机和云端都有变更。建议先导出备份，再选择要使用的版本。</p>' +
        '<div class="sync-actions"><button data-choice="cloud">使用云端</button><button data-choice="local">使用本机</button>' +
        '<button data-choice="later">稍后处理</button></div>';
      document.body.appendChild(d);
      const done = value => { d.close(); d.remove(); resolve(value); };
      d.addEventListener('cancel', e => { e.preventDefault(); done('later'); });
      d.addEventListener('click', e => { const b = e.target.closest('[data-choice]'); if (b) done(b.dataset.choice); });
      d.showModal();
    });
  }
  async function sync(manual) {
    if (busy) return;
    busy = true;
    try {
      const cloud = await readCloud(), local = snapshot();
      const hasLocal = Object.keys(local).length > 0;
      if (equal(local,cloud.data)) {
        meta = {revision:cloud.revision,dirty:false}; conflict = false; saveMeta(); report('已同步');
      } else if (cloud.data === null) {
        const result = await writeCloud(local,cloud.revision);
        if (result) { meta = {revision:result.revision,dirty:!equal(local,snapshot())}; saveMeta(); conflict=false; report('已同步'); }
      } else if (!hasLocal && !meta.dirty) {
        replace(cloud.data); meta={revision:cloud.revision,dirty:false}; saveMeta(); conflict=false;
        report('已恢复云端');
        if (active) location.reload();
      } else if (cloud.revision === meta.revision && meta.dirty && !conflict) {
        const result = await writeCloud(local,cloud.revision);
        if (result) { meta={revision:result.revision,dirty:!equal(local,snapshot())}; saveMeta(); report('已同步'); }
      } else if (cloud.revision !== meta.revision && !meta.dirty && !conflict && meta.revision > 0) {
        if (active && !manual && /^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName || '')) {
          report('云端有更新'); return;
        }
        replace(cloud.data); meta={revision:cloud.revision,dirty:false}; saveMeta(); report('已恢复云端');
        if (active) location.reload();
      } else {
        conflict = true; report('需处理冲突');
        if (manual || !active) {
          const choice = await choose();
          if (choice === 'cloud') {
            replace(cloud.data); meta={revision:cloud.revision,dirty:false}; saveMeta(); conflict=false;
            if (active) location.reload(); else report('已恢复云端');
          } else if (choice === 'local') {
            const latest = snapshot(), result = await writeCloud(latest,cloud.revision);
            if (result) { meta={revision:result.revision,dirty:!equal(latest,snapshot())}; saveMeta(); conflict=false; report('已同步'); }
          }
        }
      }
    } catch (_) { report('离线，本机保存'); }
    finally { busy = false; if (meta.dirty && !conflict && status === '已同步') schedule(); }
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify({format:'ailab-backup-v1',data:snapshot()},null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='AI学习记录备份.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function importBackup(file) {
    try {
      const value=JSON.parse(await file.text()), data=value.data;
      if (value.format !== 'ailab-backup-v1' || !data || Array.isArray(data) || typeof data !== 'object' ||
          Object.entries(data).some(([k,v])=>!tracked(k)||typeof v!=='string')) throw new Error();
      if (!confirm('导入会替换本机学习记录。请先备份当前记录。继续吗？')) return;
      replace(data); meta.dirty=true; saveMeta(); conflict=false;
      await sync(true);
      location.reload();
    } catch (_) { alert('备份格式无法识别。'); }
  }
  function openPanel() {
    const d=document.createElement('dialog'); d.className='sync-dialog';
    d.innerHTML='<h2>个人学习记录</h2><p class="sync-message"></p><div class="sync-actions">' +
      '<button data-action="sync">立即同步</button><button data-action="export">导出备份</button>' +
      '<button data-action="import">导入备份</button><button data-action="close">关闭</button></div>' +
      '<input type="file" accept=".json,application/json" hidden>';
    d.querySelector('.sync-message').textContent=status+'。记录会在连接可用时同步。';
    document.body.appendChild(d); d.showModal();
    const close=()=>{d.close();d.remove();};
    d.addEventListener('cancel',()=>d.remove());
    d.addEventListener('click',async e=>{
      const a=e.target.closest('[data-action]'); if(!a)return;
      if(a.dataset.action==='close')close();
      if(a.dataset.action==='export')exportBackup();
      if(a.dataset.action==='import')d.querySelector('input').click();
      if(a.dataset.action==='sync'){await sync(true); d.querySelector('.sync-message').textContent=status; }
    });
    d.querySelector('input').addEventListener('change',e=>{if(e.target.files[0])importBackup(e.target.files[0]);});
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const b=document.getElementById('sync-open'); if(b)b.addEventListener('click',openPanel);
    report(status);
  });
  const ready = sync(false).finally(()=>{active=true;});
  window.addEventListener('online',()=>sync(false));
  window.addEventListener('focus',()=>{if(active)sync(false);});
  window.LAB_SYNC={ready};
})();
