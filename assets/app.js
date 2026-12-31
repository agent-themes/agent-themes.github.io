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
        '<text x="400" y="250" fill="#64748b" font-family="sans-serif" font-size="14" text-anchor="middle">可进入详情页查看私有仓库备份 Release</text>' +
        '</svg>'
    );

  const THEME_COPY = {
    all: {
      kicker: 'AGENT-THEMES · ONLINE GALLERY',
      title: '桌面主题分区在线预览总站',
      subtitle:
        '<strong>先选专区，再选分类与特性</strong> —— 切换 Antigravity 与 Codex / ChatGPT 专区时，背景视觉、分类维度与专属特性筛选会同步切换。全部 12 款作品均已在私有归档库 <code>agent-themes/themes</code> 的 Releases 中完成防删库全量备份。',
    },
    antigravity: {
      kicker: '✦ PARTITION 01 · GOOGLE ANTIGRAVITY',
      title: 'Antigravity 主题与插件专区',
      subtitle:
        '已切换至 <strong>Antigravity 轨道蓝星穹背景</strong> —— 本专区按属性划分为「桌面主题」「插件与增强引擎」「素材与壁纸归档」，支持按桌宠、开机动画、4K / 动态 SVG、原生插件 / MCP、无侵入 CDP 与工作流增强筛选。',
    },
    'codex-chatgpt': {
      kicker: '◈ PARTITION 02 · OPENAI CODEX & CHATGPT',
      title: 'Codex & ChatGPT 智能伙伴与主题专区',
      subtitle:
        '已切换至 <strong>Codex 翡翠晨光背景</strong> —— 本专区按属性划分为「智能伙伴」「桌面主题」「独立启动器」，支持按智能伙伴、视频 / WE 场景、冷启动动画、独立桌面浮层与平台筛选。',
    },
  };

  // Strictly separated categories & features per ecosystem
  const PARTITION_FILTERS = {
    antigravity: {
      categories: [
        { key: 'all', label: '全部分类' },
        { key: 'theme', label: '🎨 桌面主题' },
        { key: 'plugin', label: '🧩 插件与增强引擎' },
        { key: 'asset', label: '📦 素材与壁纸归档' },
      ],
      features: [
        { key: 'all', label: '全部特性' },
        { key: 'pet', label: '🐾 桌宠 / 动态角色' },
        { key: 'launch', label: '✨ 开机 / 启动动画' },
        { key: 'dynamicMedia', label: '🎬 4K / 动态 SVG / WebGL' },
        { key: 'nativePlugin', label: '🧩 原生插件 / MCP' },
        { key: 'cdp', label: '⚡ 无侵入 CDP' },
        { key: 'workflow', label: '🎛️ 额度 / 工作流增强' },
      ],
    },
    'codex-chatgpt': {
      categories: [
        { key: 'all', label: '全部分类' },
        { key: 'companion', label: '🐉 智能伙伴' },
        { key: 'theme', label: '💎 桌面主题' },
        { key: 'launcher', label: '🚀 独立启动器' },
      ],
      features: [
        { key: 'all', label: '全部特性' },
        { key: 'smartCompanion', label: '🐉 智能伙伴' },
        { key: 'videoWe', label: '🎬 视频 / WE 场景' },
        { key: 'launch', label: '✨ 冷启动动画' },
        { key: 'desktopOverlay', label: '🪟 独立桌面浮层' },
        { key: 'winStore', label: '🪟 Windows 商店版' },
        { key: 'macos', label: '🍎 macOS 支持' },
      ],
    },
  };

  const state = {
    items: [],
    group: 'all',
    category: 'all',
    feature: 'all',
    query: '',
  };

  const els = {
    heroKicker: document.getElementById('hero-kicker'),
    heroTitle: document.getElementById('hero-title'),
    heroSubtitle: document.getElementById('hero-subtitle'),
    gridAg: document.getElementById('grid-antigravity'),
    gridCx: document.getElementById('grid-codex-chatgpt'),
    secAg: document.getElementById('section-antigravity'),
    secCx: document.getElementById('section-codex-chatgpt'),
    divider: document.getElementById('section-divider'),
    empty: document.getElementById('empty-state'),
    step2: document.getElementById('step2-panel'),
    countAll: document.getElementById('count-all'),
    countAg: document.getElementById('count-ag'),
    countCx: document.getElementById('count-cx'),
    secCountAg: document.getElementById('section-count-ag'),
    secCountCx: document.getElementById('section-count-cx'),
    statTotal: document.getElementById('stat-total'),
    statAg: document.getElementById('stat-ag'),
    statCx: document.getElementById('stat-cx'),
    search: document.getElementById('search-input'),
    resetBtn: document.getElementById('reset-filters-btn'),
    groupTabs: document.querySelectorAll('.tab-btn[data-group]'),
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyThemeVisuals() {
    document.body.dataset.theme = state.group;
    const copy = THEME_COPY[state.group] || THEME_COPY.all;
    els.heroKicker.textContent = copy.kicker;
    els.heroTitle.textContent = copy.title;
    els.heroSubtitle.innerHTML = copy.subtitle;

    els.groupTabs.forEach((btn) => {
      const active = btn.dataset.group === state.group;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderStep2() {
    if (state.group === 'all') {
      els.step2.innerHTML = `
        <div class="step2-hint">
          <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
            <span class="step-tag">STEP 2 · 按专区解锁筛选</span>
            <span>Antigravity 与 Codex / ChatGPT 的组件形态不同（例如「智能伙伴」为 Codex 专区专属），请先选择专区查看对应分类与特性：</span>
          </div>
          <div class="step2-quick-jumps">
            <button class="cat-btn" type="button" data-jump="antigravity">✦ 进入 Antigravity 分类筛选 →</button>
            <button class="cat-btn" type="button" data-jump="codex-chatgpt">◈ 进入 Codex &amp; ChatGPT 分类筛选 →</button>
          </div>
        </div>
      `;
      els.step2.querySelectorAll('[data-jump]').forEach((btn) => {
        btn.addEventListener('click', () => switchPartition(btn.dataset.jump));
      });
      return;
    }

    const cfg = PARTITION_FILTERS[state.group];
    const pool = state.items.filter((x) => x.group === state.group);

    const catButtons = cfg.categories.map((c) => {
      const cnt = c.key === 'all' ? pool.length : pool.filter((x) => x.category === c.key).length;
      const active = state.category === c.key ? 'active' : '';
      return `<button class="cat-btn ${active}" type="button" data-cat="${c.key}">${escapeHtml(c.label)} <span class="tab-count">${cnt}</span></button>`;
    }).join('');

    const featureButtons = cfg.features.map((f) => {
      const active = state.feature === f.key ? 'active' : '';
      return `<button class="feature-btn ${active}" type="button" data-feat="${f.key}">${escapeHtml(f.label)}</button>`;
    }).join('');

    const stepLabel = state.group === 'antigravity' ? 'STEP 2 · ANTIGRAVITY 分类与特性' : 'STEP 2 · CODEX 分类与特性';

    els.step2.innerHTML = `
      <div class="step2-row">
        <span class="step-tag">${stepLabel}</span>
        <span class="step2-row-label">属性分类</span>
        <div class="filter-pills">${catButtons}</div>
      </div>
      <div class="step2-row">
        <span class="step2-row-label">专属特性</span>
        <div class="filter-pills">${featureButtons}</div>
      </div>
    `;

    els.step2.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        renderStep2();
        renderCards();
      });
    });

    els.step2.querySelectorAll('[data-feat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.feature = btn.dataset.feat;
        renderStep2();
        renderCards();
      });
    });
  }

  function createCard(item) {
    const isSvg = /\.svg(\?|$)/i.test(item.preview);
    const article = document.createElement('article');
    article.className = 'card';

    const tagsHtml = (item.tags || []).map((t) => {
      const cls = t.tone ? `tag ${escapeHtml(t.tone)}` : 'tag';
      return `<span class="${cls}">${escapeHtml(t.label)}</span>`;
    }).join('');

    const backupBtn = item.archiveRelease
      ? `<a class="btn btn-backup" href="${escapeHtml(item.archiveRelease)}" target="_blank" rel="noopener" title="私有仓库防删库全量备份（需成员登录）">🗄️ 备份</a>`
      : '';

    article.innerHTML = `
      <a class="cover-wrap" href="preview.html?id=${encodeURIComponent(item.id)}" aria-label="预览 ${escapeHtml(item.name)}">
        <img class="cover" src="${escapeHtml(item.preview)}" alt="${escapeHtml(item.caption || item.name)}" loading="lazy" />
        <span class="cover-badge cat-${escapeHtml(item.category || 'theme')}">${escapeHtml(item.categoryLabel || item.badge)}</span>
        ${isSvg ? '<span class="cover-badge svg">动态 SVG</span>' : ''}
      </a>
      <div class="card-body">
        <div class="tags">${tagsHtml}</div>
        <h3>${escapeHtml(item.name)}</h3>
        <div class="card-meta-line">
          <span class="author">@${escapeHtml(item.author)}</span>
          <span>·</span>
          <span>${escapeHtml(item.platformShort || item.clients.join(' / '))}</span>
        </div>
        <p>${escapeHtml(item.appearance)}</p>
        <div class="actions">
          <a class="btn btn-primary" href="preview.html?id=${encodeURIComponent(item.id)}">🌐 在线预览</a>
          <a class="btn btn-ghost" href="${escapeHtml(item.repository)}" target="_blank" rel="noopener">📦 原仓库</a>
          ${backupBtn}
        </div>
      </div>
    `;

    const img = article.querySelector('img.cover');
    img.addEventListener('error', () => {
      if (img.src !== FALLBACK_SVG) img.src = FALLBACK_SVG;
    });

    return article;
  }

  function matchesFilters(item) {
    if (state.group !== 'all') {
      if (state.category !== 'all' && item.category !== state.category) return false;
      if (state.feature !== 'all' && (!item.features || !item.features[state.feature])) return false;
    }
    const q = state.query.trim().toLowerCase();
    if (q) {
      const hay = [
        item.name,
        item.author,
        item.categoryLabel,
        item.platform,
        item.appearance,
        item.companion,
        (item.clients || []).join(' '),
        (item.tags || []).map((t) => t.label).join(' '),
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderCards() {
    const agItems = state.items.filter((x) => x.group === 'antigravity' && matchesFilters(x));
    const cxItems = state.items.filter((x) => x.group === 'codex-chatgpt' && matchesFilters(x));

    const showAg = (state.group === 'all' || state.group === 'antigravity') && agItems.length > 0;
    const showCx = (state.group === 'all' || state.group === 'codex-chatgpt') && cxItems.length > 0;

    els.gridAg.innerHTML = '';
    agItems.forEach((item) => els.gridAg.appendChild(createCard(item)));

    els.gridCx.innerHTML = '';
    cxItems.forEach((item) => els.gridCx.appendChild(createCard(item)));

    els.secAg.classList.toggle('hidden', !showAg);
    els.secCx.classList.toggle('hidden', !showCx);
    els.divider.style.display = showAg && showCx ? 'block' : 'none';

    els.secCountAg.textContent = `${agItems.length} 款作品`;
    els.secCountCx.textContent = `${cxItems.length} 款作品`;

    els.empty.classList.toggle('visible', !showAg && !showCx);
  }

  function switchPartition(group, updateHash = true) {
    state.group = group;
    state.category = 'all';
    state.feature = 'all';
    applyThemeVisuals();
    renderStep2();
    renderCards();
    if (updateHash) {
      const targetHash = group === 'all' ? '' : `#${group}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash || window.location.pathname);
      }
    }
  }

  function applyHash() {
    const h = window.location.hash.replace('#', '');
    if (h === 'antigravity' || h === 'section-antigravity') {
      state.group = 'antigravity';
    } else if (h === 'codex-chatgpt' || h === 'section-codex-chatgpt') {
      state.group = 'codex-chatgpt';
    } else {
      state.group = 'all';
    }
    state.category = 'all';
    state.feature = 'all';
  }

  els.groupTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchPartition(btn.dataset.group));
  });

  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    renderCards();
  });

  els.resetBtn.addEventListener('click', () => {
    state.category = 'all';
    state.feature = 'all';
    state.query = '';
    els.search.value = '';
    renderStep2();
    renderCards();
  });

  window.addEventListener('hashchange', () => {
    applyHash();
    applyThemeVisuals();
    renderStep2();
    renderCards();
  });

  fetch('data/catalog.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      state.items = data;
      const totalAg = data.filter((x) => x.group === 'antigravity').length;
      const totalCx = data.filter((x) => x.group === 'codex-chatgpt').length;
      els.statTotal.textContent = data.length;
      els.statAg.textContent = totalAg;
      els.statCx.textContent = totalCx;
      els.countAll.textContent = data.length;
      els.countAg.textContent = totalAg;
      els.countCx.textContent = totalCx;
      applyHash();
      applyThemeVisuals();
      renderStep2();
      renderCards();
    })
    .catch((err) => {
      els.empty.classList.add('visible');
      els.empty.innerHTML = `<div style="font-size:26px;">⚠️</div><div>目录加载失败：${escapeHtml(err.message)}</div>`;
    });
})();
