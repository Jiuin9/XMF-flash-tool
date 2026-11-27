(() => {
  'use strict';

  const MAX_HASH_BYTES = 256 * 1024 * 1024;
  const picker = document.querySelector('#file-picker');
  const list = document.querySelector('#file-list');
  const count = document.querySelector('#file-count');
  const dropzone = document.querySelector('#dropzone');
  const hashButton = document.querySelector('#hash-all');
  const clearButton = document.querySelector('#clear-files');
  const toast = document.querySelector('#toast');
  let files = [];
  let toastTimer;

  const formatBytes = (size) => {
    if (size < 1024) return `${size} B`;
    const units = ['KiB', 'MiB', 'GiB', 'TiB'];
    let value = size / 1024;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit += 1;
    }
    return `${value.toFixed(1)} ${units[unit]}`;
  };

  function announce(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
  }

  function addFiles(incoming) {
    const known = new Set(files.map((file) => `${file.name}\0${file.size}\0${file.lastModified}`));
    for (const file of incoming) {
      const key = `${file.name}\0${file.size}\0${file.lastModified}`;
      if (!known.has(key)) {
        files.push({ file, sha256: null, error: null });
        known.add(key);
      }
    }
    render();
  }

  function render() {
    list.replaceChildren();
    count.textContent = `${files.length} 个文件`;
    hashButton.disabled = files.length === 0;
    clearButton.disabled = files.length === 0;

    if (!files.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = '尚未选择文件';
      list.append(empty);
      return;
    }

    files.forEach((entry, index) => {
      const row = document.createElement('article');
      row.className = 'file-row';
      const details = document.createElement('div');
      details.className = 'file-details';
      const name = document.createElement('strong');
      name.className = 'file-name';
      name.textContent = entry.file.name;
      const meta = document.createElement('span');
      meta.className = 'file-meta';
      meta.textContent = `${formatBytes(entry.file.size)} · ${new Date(entry.file.lastModified).toLocaleDateString()}`;
      details.append(name, meta);

      const hash = document.createElement('div');
      hash.className = 'hash-value';
      if (entry.sha256) hash.textContent = `SHA-256  ${entry.sha256}`;
      else if (entry.error) hash.textContent = entry.error;
      else if (entry.file.size > MAX_HASH_BYTES) hash.textContent = '文件过大，跳过网页哈希';
      else hash.textContent = '尚未计算 SHA-256';

      const remove = document.createElement('button');
      remove.className = 'remove-button';
      remove.type = 'button';
      remove.textContent = '移除';
      remove.setAttribute('aria-label', `移除 ${entry.file.name}`);
      remove.addEventListener('click', () => {
        files.splice(index, 1);
        render();
      });

      const content = document.createElement('div');
      content.className = 'file-content';
      content.append(details, hash);
      row.append(content, remove);
      list.append(row);
    });
  }

  async function hashEntry(entry) {
    if (entry.file.size > MAX_HASH_BYTES) return;
    try {
      const buffer = await entry.file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buffer);
      entry.sha256 = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      entry.error = null;
    } catch (error) {
      entry.error = '无法计算哈希（需要安全上下文或受支持的浏览器）';
    }
  }

  picker.addEventListener('change', (event) => {
    addFiles(event.target.files);
    picker.value = '';
  });

  for (const eventName of ['dragenter', 'dragover']) {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.add('dragover');
    });
  }
  for (const eventName of ['dragleave', 'drop']) {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.remove('dragover');
    });
  }
  dropzone.addEventListener('drop', (event) => addFiles(event.dataTransfer.files));
  dropzone.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      picker.click();
    }
  });

  hashButton.addEventListener('click', async () => {
    hashButton.disabled = true;
    hashButton.textContent = '正在计算…';
    for (const entry of files) {
      if (!entry.sha256 && !entry.error && entry.file.size <= MAX_HASH_BYTES) {
        await hashEntry(entry);
        render();
      }
    }
    hashButton.textContent = '计算 SHA-256';
    hashButton.disabled = files.length === 0;
    announce('哈希计算完成；超大文件已跳过。');
  });

  clearButton.addEventListener('click', () => {
    files = [];
    render();
    announce('文件列表已清空。');
  });

  document.querySelector('#download-report').addEventListener('click', () => {
    const report = {
      app: 'XMF Flash Web browser prototype',
      generatedAt: new Date().toISOString(),
      notice: 'This report is for local file preparation only. It does not perform device operations or validate firmware compatibility.',
      platform: document.querySelector('#platform').value || null,
      deviceModel: document.querySelector('#model').value.trim() || null,
      files: files.map(({ file, sha256 }) => ({
        name: file.name,
        sizeBytes: file.size,
        lastModified: new Date(file.lastModified).toISOString(),
        sha256
      }))
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'xmf-firmware-check.json';
    link.click();
    URL.revokeObjectURL(url);
    announce('检查报告已生成并下载到本地。');
  });

  render();
})();
