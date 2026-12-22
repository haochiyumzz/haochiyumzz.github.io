(() => {
  // Warm hues in degrees, assigned consistently to each topic.
  const hues = {
    'python-core': 26, numpy: 36, pandas: 17, matplotlib: 348,
    'data-project': 30, 'linux-git': 12, math: 42, ml: 21,
    pytorch: 8, 'cnn-resnet': 352, opencv: 14, 'debug-test': 33,
    sql: 23, stats: 39, 'data-quality': 10, deliverable: 28,
    detection: 16, segmentation: 345, tracking: 24, transformer: 355,
    vlm: 338, industrial: 32, 'ai-eng': 18, deploy: 40,
    'llm-rag': 350, agent: 13, backend: 29, aigc: 342
  };
  function apply() {
    const match = location.hash.match(/^#\/topic\/([^/?]+)/);
    const id = match ? match[1] : '';
    const hue = Object.prototype.hasOwnProperty.call(hues, id) ? hues[id] : 32;
    document.documentElement.style.setProperty('--h', String(hue));
    document.body.dataset.warmTopic = id || 'dashboard';
  }
  addEventListener('hashchange', apply);
  apply();
})();
