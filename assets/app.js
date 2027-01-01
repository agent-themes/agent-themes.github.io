(function () {
  'use strict';
  const { loadCatalog, escapeHtml, bindFallback, fallback } = window.themeCatalog;
  const { labels } = window.themeEditions;
  const THEME_COPY = {
    all: { kicker: 'AGENT THEMES  /  COLLECTION', title: '桌面主题与智能伙伴', subtitle: '浏览两个专区，点击封面查看大图、安装说明与版本来源。' },
    antigravity: { kicker: 'AGENT THEMES  /  01', title: 'Antigravity' },
    'codex-chatgpt': { kicker: 'AGENT THEMES  /  02', title: 'Codex & ChatGPT' },
  };

  // Strictly separated categories & features per ecosystem
  const PARTITION_FILTERS = {
    antigravity: {
      categories: [
        { key: 'all', label: '全部分类' },
        { key: 'theme', label: '桌面主题' },
        { key: 'asset', label: '素材与壁纸归档' },
      ],
      features: [
        { key: 'all', label: '全部特性' },
        { key: 'pet', label: '🐾 桌宠 / 动态角色' },
        { key: 'launch', label: '开机 / 启动动画' },
        { key: 'dynamicMedia', label: '4K / 动态 SVG / WebGL' },
        { key: 'nativePlugin', label: '原生插件 / MCP' },
        { key: 'cdp', label: '无侵入 CDP' },
        { key: 'workflow', label: '额度 / 工作流增强' },
      ],
    },
    'codex-chatgpt': {
      categories: [
        { key: 'all', label: '全部分类' },
        { key: 'theme', label: '桌面主题' },
        { key: 'companion', label: '智能伙伴' },
        { key: 'launcher', label: 'ChatGPT 启动器' },
      ],
      features: [
        { key: 'all', label: '全部特性' },
        { key: 'smartCompanion', label: '智能伙伴' },
        { key: 'videoWe', label: '视频 / WE 场景' },
        { key: 'launch', label: '冷启动动画' },
        { key: 'desktopOverlay', label: '独立桌面浮层' },
        { key: 'winStore', label: 'Windows 商店版' },
        { key: 'workTheme', label: 'Codex 工作对话适配' },
        { key: 'macos', label: 'macOS 支持' },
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

  function applyThemeVisuals() {
    document.body.dataset.theme = state.group;
    const copy = THEME_COPY[state.group] || THEME_COPY.all;
    els.heroKicker.textContent = copy.kicker;
    els.heroTitle.textContent = copy.title;
    els.heroSubtitle.textContent = copy.subtitle || document.getElementById('desc-' + state.group).textContent;
    document.getElementById('theme-sections').setAttribute('aria-labelledby', 'tab-' + state.group);

    els.groupTabs.forEach((btn) => {
      const active = btn.dataset.group === state.group;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
  }

  function renderStep2() {
    if (state.group === 'all') {
      els.step2.innerHTML = '';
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
        <div class="filter-pills" role="group" aria-label="分类">${catButtons}</div>
      </div>
      <div class="step2-row">
        <span class="step2-row-label">${state.group === 'antigravity' ? '原版特性' : '专属特性'}</span>
        <div class="filter-pills" role="group" aria-label="特性">${featureButtons}</div>
      </div>
    `;

    els.step2.querySelectorAll('button').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
      btn.addEventListener('click', () => {
        if (btn.dataset.cat) state.category = btn.dataset.cat;
        else state.feature = btn.dataset.feat;
        btn.parentNode.querySelectorAll('button').forEach((other) => {
          other.classList.toggle('active', other === btn);
          other.setAttribute('aria-pressed', String(other === btn));
        });
        renderCards();
      });
    });
  }

  function renderEditions(projects) {
    if (!projects.length) return '';
    return `<div class="edition-card-list">
      ${projects.map((project) => `
        <section class="edition-card" aria-label="${escapeHtml(project.title)}">
          <h4>${projects.length > 1 ? escapeHtml(project.title) : '社区双版本'} <span>v${escapeHtml(project.version)}</span></h4>
          ${project.variants.map((variant) => `
            <div class="edition-card-row">
              <a class="btn btn-ghost" href="${escapeHtml(variant.previewUrl)}"
                aria-label="${escapeHtml(project.title)} · 预览${labels[variant.edition]}">${labels[variant.edition]}预览</a>
              <a class="btn btn-backup" href="${escapeHtml(variant.packageUrl)}" target="_blank" rel="noopener"
                aria-label="${escapeHtml(project.title)} · 私有下载${labels[variant.edition]}">下载 ZIP</a>
            </div>
          `).join('')}
        </section>
      `).join('')}
      <p>下载 ZIP 需要私有仓库权限。</p>
    </div>`;
  }

  function createCard(item) {
    const isSvg = /\.svg(\?|$)/i.test(item.preview);
    const article = document.createElement('article');
    article.className = 'card';

    const tagsHtml = (item.tags || []).map((t) => {
      const cls = t.tone ? `tag ${escapeHtml(t.tone)}` : 'tag';
      return `<span class="${cls}">${escapeHtml(t.label)}</span>`;
    }).join('');

    const version = item.release || item.macRelease;
    const archiveLabel = item.editions.length ? '私有原版归档' : '私有备份';
    const backupLabel = version ? '私有 Release' : archiveLabel;
    const backupBtn = item.archiveRelease
      ? `<a class="btn btn-backup" href="${escapeHtml(item.archiveRelease)}" target="_blank" rel="noopener" title="需要私有仓库访问权限">${backupLabel}</a>`
      : '';
    const downloadLabel = item.release?.requirements ? '下载 Windows 版' : '私有下载';
    const download = version?.packageUrl
      ? `<a class="btn btn-backup" href="${escapeHtml(version.packageUrl)}" target="_blank" rel="noopener" title="需要私有仓库访问权限" aria-label="${downloadLabel} ${escapeHtml(item.name)} ${escapeHtml(version.version)}">${downloadLabel}</a>`
      : backupBtn;
    const upstream = item.repository
      ? `<a class="btn btn-ghost" href="${escapeHtml(item.repository)}" target="_blank" rel="noopener">原仓库</a>`
      : '';

    article.innerHTML = `
      <a class="cover-wrap" href="preview.html?id=${encodeURIComponent(item.id)}" aria-label="预览 ${escapeHtml(item.name)}">
        <img class="cover" decoding="async" src="${escapeHtml(item.cover || fallback)}" alt="${escapeHtml(item.caption || item.name)}" loading="lazy" />
        <span class="cover-badge cat-${escapeHtml(item.category || 'theme')}">${escapeHtml(item.categoryLabel || item.badge)}</span>
        ${isSvg ? '<span class="cover-badge svg">动态 SVG</span>' : ''}
      </a>
      <div class="card-body">
        <div class="tags">${item.editions.length ? '<span class="ag-source-label">原版</span>' : ''}${version ? `<a class="tag emerald release-tag" href="${escapeHtml(version.url)}" target="_blank" rel="noopener" title="查看私有 Release">定制版 ${escapeHtml(version.version)} ↗</a>` : ''}${tagsHtml}</div>
        <h3>${escapeHtml(item.name)}</h3>
        <div class="card-meta-line">
          <span class="author">@${escapeHtml(item.author)}</span>
          <span>·</span>
          <span>${escapeHtml(item.platformShort || (item.clients || []).join(' / '))}</span>
        </div>
        <p>${escapeHtml(item.appearance)}</p>
        ${renderEditions(item.editions)}
        <div class="actions">
          <a class="btn btn-primary" href="preview.html?id=${encodeURIComponent(item.id)}">${item.editions.length ? '原版预览' : '在线预览'}</a>
          ${upstream}
          ${download}
          ${item.macRelease?.packageUrl ? `<a class="btn btn-backup" href="${escapeHtml(item.macRelease.packageUrl)}" target="_blank" rel="noopener" title="需要私有仓库访问权限">下载 macOS 程序坞版</a>` : ''}
        </div>
      </div>
    `;

    bindFallback(article.querySelector('img.cover'), item.preview);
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
        item.release?.version,
        item.release ? '定制版' : '',
        item.packageName,
        ...item.editions.flatMap((project) => [
          project.title, project.key, 'v' + project.version,
          ...project.variants.map((variant) => labels[variant.edition] + ' ' + variant.name),
        ]),
        item.categoryLabel,
        item.platform,
        item.appearance,
        item.optionalGallery.length ? item.note : '',
        item.interfaceSchedule,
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

    els.gridAg.replaceChildren(...(showAg ? agItems.map(createCard) : []));
    els.gridCx.replaceChildren(...(showCx ? cxItems.map(createCard) : []));

    els.secAg.classList.toggle('hidden', !showAg);
    els.secCx.classList.toggle('hidden', !showCx);
    els.divider.style.display = showAg && showCx ? 'block' : 'none';

    els.secCountAg.textContent = `${agItems.length} 个入口`;
    els.secCountCx.textContent = `${cxItems.length} 个入口`;

    els.empty.classList.toggle('visible', !showAg && !showCx);
    const visibleCount = (showAg ? agItems.length : 0) + (showCx ? cxItems.length : 0);
    document.getElementById('result-count').textContent = `共找到 ${visibleCount} 个入口`;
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

  els.groupTabs.forEach((btn, index, tabs) => {
    btn.addEventListener('click', () => switchPartition(btn.dataset.group));
    btn.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
      switchPartition(next.dataset.group);
      next.focus();
    });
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
    els.search.focus();
    renderStep2();
    renderCards();
  });

  window.addEventListener('hashchange', () => {
    applyHash();
    applyThemeVisuals();
    renderStep2();
    renderCards();
  });

  loadCatalog()
    .then((data) => {
      state.items = data;
      state.query = els.search.value;
      const totalAg = data.filter((x) => x.group === 'antigravity').length;
      const totalCx = data.filter((x) => x.group === 'codex-chatgpt').length;
      document.getElementById('stat-archives').textContent = data.filter((item) => item.archiveRelease).length;
      for (const [group, config] of Object.entries(PARTITION_FILTERS)) {
        const units = { theme: '款', companion: '位', asset: '套', launcher: '款' };
        const counts = config.categories.slice(1).map((cat) => {
          const count = data.filter((item) => item.group === group && item.category === cat.key).length;
          return count ? `${count} ${units[cat.key] || '个'}${cat.label}` : '';
        });
        const projects = data.filter((entry) => entry.group === group).flatMap((entry) => entry.editions);
        const description = group === 'antigravity' && projects.length
          ? `${totalAg} 个原版入口 · ${projects.length} 款社区重构主题 · ${projects.reduce((n, entry) => n + entry.variants.length, 0)} 个安装包`
          : counts.filter(Boolean).join(' · ');
        document.getElementById('desc-' + group).textContent = description;
      }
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
