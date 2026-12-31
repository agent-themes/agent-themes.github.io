(function () {
  const FALLBACK_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e1b4b"/>' +
        '</linearGradient></defs>' +
        '<rect width="800" height="450" fill="url(#g)"/>' +
        '<text x="400" y="215" fill="#94a3b8" font-family="sans-serif" font-size="22" text-anchor="middle">原仓库预览图暂不可达</text>' +
        '<text x="400" y="250" fill="#64748b" font-family="sans-serif" font-size="14" text-anchor="middle">可使用上方「私有全量备份」按钮访问备份 Release</text>' +
        '</svg>'
    );

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id');
  const id = requestedId === 'prism-codex' ? 'obsidian-prism' : requestedId;

  const root = document.getElementById('preview-content');
  const crumbGroup = document.getElementById('crumb-group');
  const crumbCategory = document.getElementById('crumb-category');
  const backBtn = document.getElementById('back-to-gallery');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');

  let gallery = [];
  let activeIndex = 0;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function bindFallback(img) {
    img.addEventListener('error', () => {
      if (img.src === FALLBACK_SVG) return;
      const cover = img.dataset.cover;
      img.src = cover && img.getAttribute('src') !== cover ? cover : FALLBACK_SVG;
    });
  }

  function updateStage(index) {
    if (!gallery.length) return;
    activeIndex = (index + gallery.length) % gallery.length;
    const item = gallery[activeIndex];
    const stageImg = document.getElementById('stage-img');
    const stageCaption = document.getElementById('stage-caption');
    const stageIndex = document.getElementById('stage-index');
    const rawLink = document.getElementById('stage-raw-link');

    stageImg.src = item.src;
    stageImg.alt = item.caption || '';
    stageCaption.textContent = item.caption || '';
    stageIndex.textContent = `${activeIndex + 1} / ${gallery.length}`;
    rawLink.href = item.src;

    document.querySelectorAll('.thumb-btn').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === activeIndex);
    });

    if (lightbox.classList.contains('open')) {
      lbImg.src = item.src;
      lbImg.alt = item.caption || '';
      lbCap.textContent = item.caption || '';
    }
  }

  function openLightbox() {
    if (!gallery.length) return;
    const item = gallery[activeIndex];
    lbImg.src = item.src;
    lbImg.alt = item.caption || '';
    lbCap.textContent = item.caption || '';
    lightbox.classList.add('open');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
      updateStage(activeIndex - 1);
    } else if (e.key === 'ArrowRight' && gallery.length > 1) {
      updateStage(activeIndex + 1);
    }
  });

  function renderTheme(item, peers) {
    const isCx = item.group === 'codex-chatgpt';
    document.body.dataset.theme = item.group;

    const groupLabel = isCx ? '◈ Codex & ChatGPT 专区' : '✦ Antigravity 专区';
    document.title = `${item.name} · agent-themes`;
    crumbGroup.textContent = groupLabel;
    crumbGroup.style.borderColor = isCx ? 'rgba(110, 231, 183, 0.5)' : 'rgba(125, 211, 252, 0.5)';
    backBtn.href = `./#${item.group}`;

    if (item.categoryLabel) {
      crumbCategory.textContent = item.categoryLabel;
      crumbCategory.style.display = 'inline-flex';
    }

    gallery = (item.gallery && item.gallery.length)
      ? item.gallery
      : [{ src: item.preview, caption: item.caption || item.name }];
    activeIndex = 0;

    const tagsHtml = (item.tags || []).map((t) => {
      const cls = t.tone ? `tag ${escapeHtml(t.tone)}` : 'tag';
      return `<span class="${cls}">${escapeHtml(t.label)}</span>`;
    }).join('');

    const thumbsHtml = gallery.map((g, idx) => `
      <button class="thumb-btn ${idx === 0 ? 'active' : ''}" type="button" data-idx="${idx}" aria-label="查看第 ${idx + 1} 张图">
        <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.caption || '')}" loading="lazy" />
      </button>
    `).join('');

    const noteHtml = item.note
      ? `<div class="note-banner">📌 ${escapeHtml(item.note)}</div>`
      : '';

    const peerIdx = peers.findIndex((p) => p.id === item.id);
    const prevPeer = peers[(peerIdx - 1 + peers.length) % peers.length];
    const nextPeer = peers[(peerIdx + 1) % peers.length];

    const releasesBtn = item.releasesUrl
      ? `<a class="btn btn-ghost" href="${escapeHtml(item.releasesUrl)}" target="_blank" rel="noopener">⬇️ 原仓库 Releases</a>`
      : '';

    const backupBtn = item.archiveRelease
      ? `<a class="btn btn-backup" href="${escapeHtml(item.archiveRelease)}" target="_blank" rel="noopener">私有备份</a>`
      : '';

    const shortRev = (item.revision || '').slice(0, 7);
    const commitUrl = item.revision ? `${item.repository}/commit/${item.revision}` : item.repository;

    root.innerHTML = `
      <header class="preview-header">
        <div class="tags">${tagsHtml}</div>
        <h1>${escapeHtml(item.name)}</h1>
        <div class="preview-subline">
          <span>分类：<strong>${escapeHtml(item.categoryLabel || item.badge)}</strong></span>
          <span>·</span>
          <span>作者：<a href="${escapeHtml(item.repository)}" target="_blank" rel="noopener" style="color:var(--accent-1);text-decoration:none;">@${escapeHtml(item.author)}</a></span>
          <span>·</span>
          <span>客户端：${escapeHtml((item.clients || []).join(' / '))}</span>
          ${shortRev ? `<span>·</span><span>核对提交：<a href="${escapeHtml(commitUrl)}" target="_blank" rel="noopener" style="color:var(--accent-1);text-decoration:none;"><code>${escapeHtml(shortRev)}</code></a></span>` : ''}
        </div>
        <div class="actions">
          <a class="btn btn-primary" href="${escapeHtml(item.repository)}" target="_blank" rel="noopener">作者仓库</a>
          ${backupBtn}
          ${releasesBtn}
          <a class="btn btn-ghost" href="${escapeHtml(item.evidence)}" target="_blank" rel="noopener">来源说明</a>
          <a class="btn btn-ghost" id="stage-raw-link" href="${escapeHtml(gallery[0].src)}" target="_blank" rel="noopener">↗ 打开原图</a>
        </div>
      </header>

      ${noteHtml}

      <section class="stage-card" aria-label="交互预览舞台">
        <div class="stage-viewport">
          <img class="stage-img" id="stage-img" data-cover="${escapeHtml(item.cover)}" src="${escapeHtml(gallery[0].src)}" alt="${escapeHtml(gallery[0].caption || item.name)}" />
          <button class="stage-nav-btn prev ${gallery.length < 2 ? 'hidden' : ''}" id="stage-prev" type="button" aria-label="上一张">‹</button>
          <button class="stage-nav-btn next ${gallery.length < 2 ? 'hidden' : ''}" id="stage-next" type="button" aria-label="下一张">›</button>
        </div>
        <div class="stage-caption-bar">
          <span id="stage-caption">${escapeHtml(gallery[0].caption || item.name)}</span>
          <div style="display:flex;align-items:center;gap:12px;">
            <span id="stage-index">1 / ${gallery.length}</span>
            <button class="btn btn-ghost" id="open-lightbox-btn" type="button" style="padding:4px 11px;font-size:12px;">⛶ 全屏查看</button>
          </div>
        </div>
        <div class="thumb-strip ${gallery.length < 2 ? 'hidden' : ''}" id="thumb-strip">${thumbsHtml}</div>
      </section>

      <section class="cap-grid" aria-label="动态与媒体能力">
        <div class="info-card">
          <h3>${isCx ? '🐉 智能伙伴 / 桌宠' : '🐾 界面内伙伴'}</h3>
          <p>${escapeHtml(item.companion)}</p>
        </div>
        <div class="info-card">
          <h3>✨ 启动动画</h3>
          <p>${escapeHtml(item.launch)}</p>
        </div>
        <div class="info-card">
          <h3>🪟 独立浮层 / 注入</h3>
          <p>${escapeHtml(item.overlay)}</p>
        </div>
        <div class="info-card">
          <h3>🎬 视频与动态媒体</h3>
          <p>${escapeHtml(item.video)}</p>
        </div>
      </section>

      <section class="detail-grid" aria-label="详细说明">
        <div class="info-card">
          <h3>🎨 外观与交互</h3>
          <p>${escapeHtml(item.appearance)}</p>
        </div>
        <div class="info-card">
          <h3>💻 适配平台与环境</h3>
          <p>${escapeHtml(item.platform)}</p>
        </div>
        <div class="info-card">
          <h3>🛠️ 安装前阅读</h3>
          <p>${escapeHtml(item.installation)}</p>
        </div>
        <div class="info-card">
          <h3>⚖️ 署名与使用范围</h3>
          <p>${escapeHtml(item.rights)}</p>
        </div>
      </section>

      <nav class="pager" aria-label="同分区切换">
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(prevPeer.id)}">← 上一款：${escapeHtml(prevPeer.name)}</a>
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(nextPeer.id)}">下一款：${escapeHtml(nextPeer.name)} →</a>
      </nav>
    `;

    const stageImg = document.getElementById('stage-img');
    bindFallback(stageImg);
    stageImg.addEventListener('click', openLightbox);
    document.getElementById('open-lightbox-btn').addEventListener('click', openLightbox);
    document.getElementById('stage-prev').addEventListener('click', () => updateStage(activeIndex - 1));
    document.getElementById('stage-next').addEventListener('click', () => updateStage(activeIndex + 1));
    document.querySelectorAll('.thumb-btn').forEach((btn) => {
      const tImg = btn.querySelector('img');
      if (tImg) bindFallback(tImg);
      btn.addEventListener('click', () => updateStage(Number(btn.dataset.idx)));
    });
  }

  fetch('data/catalog.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const item = data.find((x) => x.id === id) || data[0];
      if (!item) throw new Error('未找到对应的主题条目');
      const peers = data.filter((x) => x.group === item.group);
      renderTheme(item, peers);
    })
    .catch((err) => {
      root.innerHTML = `
        <div class="empty-state visible">
          <div style="font-size:28px;">⚠️</div>
          <div>无法加载主题预览：${escapeHtml(err.message)}</div>
          <a class="btn btn-primary" href="./">返回总览</a>
        </div>
      `;
    });
})();
