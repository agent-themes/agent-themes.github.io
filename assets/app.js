(function () {
  const state = {
    items: [],
    group: 'all',
    feature: 'all',
    query: '',
  };

  const els = {
    gridAg: document.getElementById('grid-antigravity'),
    gridCx: document.getElementById('grid-codex-chatgpt'),
    secAg: document.getElementById('section-antigravity'),
    secCx: document.getElementById('section-codex-chatgpt'),
    divider: document.getElementById('section-divider'),
    empty: document.getElementById('empty-state'),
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
    featureBtns: document.querySelectorAll('.feature-btn[data-feature]'),
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createCard(item) {
    const isCx = item.group === 'codex-chatgpt';
    const isSvg = /\.svg(\?|$)/i.test(item.preview);
    const article = document.createElement('article');
    article.className = `card ${isCx ? 'cx' : 'ag'}`;

    const tagsHtml = (item.tags || []).map((t) => {
      const cls = t.tone ? `tag ${escapeHtml(t.tone)}` : 'tag';
      return `<span class="${cls}">${escapeHtml(t.label)}</span>`;
    }).join('');

    const releasesBtn = item.releasesUrl
      ? `<a class="btn btn-ghost" href="${escapeHtml(item.releasesUrl)}" target="_blank" rel="noopener">⬇️ Releases</a>`
      : '';

    article.innerHTML = `
      <a class="cover-wrap" href="preview.html?id=${encodeURIComponent(item.id)}" aria-label="预览 ${escapeHtml(item.name)}">
        <img class="cover ${isSvg ? 'svg-contain' : ''}" src="${escapeHtml(item.preview)}" alt="${escapeHtml(item.caption || item.name)}" loading="lazy" />
        <span class="cover-badge ${isCx ? 'cx' : 'ag'}">${escapeHtml(item.badge || (isCx ? 'Codex / ChatGPT' : 'Antigravity'))}</span>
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
          ${releasesBtn}
        </div>
      </div>
    `;
    return article;
  }

  function matchesFilter(item) {
    if (state.feature !== 'all') {
      if (!item.features || !item.features[state.feature]) return false;
    }
    const q = state.query.trim().toLowerCase();
    if (q) {
      const haystack = [
        item.name,
        item.author,
        item.platform,
        item.appearance,
        item.companion,
        item.clients.join(' '),
        (item.tags || []).map((t) => t.label).join(' '),
      ].join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  }

  function render() {
    const agItems = state.items.filter((x) => x.group === 'antigravity' && matchesFilter(x));
    const cxItems = state.items.filter((x) => x.group === 'codex-chatgpt' && matchesFilter(x));

    const showAg = (state.group === 'all' || state.group === 'antigravity') && agItems.length > 0;
    const showCx = (state.group === 'all' || state.group === 'codex-chatgpt') && cxItems.length > 0;

    els.gridAg.innerHTML = '';
    agItems.forEach((item) => els.gridAg.appendChild(createCard(item)));

    els.gridCx.innerHTML = '';
    cxItems.forEach((item) => els.gridCx.appendChild(createCard(item)));

    els.secAg.classList.toggle('hidden', !showAg);
    els.secCx.classList.toggle('hidden', !showCx);
    els.divider.style.display = (showAg && showCx) ? 'block' : 'none';

    els.secCountAg.textContent = `${agItems.length} 款作品`;
    els.secCountCx.textContent = `${cxItems.length} 款作品`;

    els.empty.classList.toggle('visible', !showAg && !showCx);
  }

  function syncTabUi() {
    els.groupTabs.forEach((btn) => {
      const active = btn.dataset.group === state.group;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    els.featureBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.feature === state.feature);
    });
  }

  function applyHash() {
    const h = window.location.hash.replace('#', '');
    if (h === 'antigravity' || h === 'section-antigravity') {
      state.group = 'antigravity';
    } else if (h === 'codex-chatgpt' || h === 'section-codex-chatgpt') {
      state.group = 'codex-chatgpt';
    }
    syncTabUi();
  }

  els.groupTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.group = btn.dataset.group;
      syncTabUi();
      render();
    });
  });

  els.featureBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.feature = btn.dataset.feature;
      syncTabUi();
      render();
    });
  });

  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    render();
  });

  els.resetBtn.addEventListener('click', () => {
    state.group = 'all';
    state.feature = 'all';
    state.query = '';
    els.search.value = '';
    syncTabUi();
    render();
  });

  window.addEventListener('hashchange', () => {
    applyHash();
    render();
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
      render();
    })
    .catch((err) => {
      els.empty.classList.add('visible');
      els.empty.innerHTML = `<div style="font-size:26px;">⚠️</div><div>目录加载失败：${escapeHtml(err.message)}</div>`;
    });
})();
