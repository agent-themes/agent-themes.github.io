(function () {
  'use strict';
  const { loadCatalog, escapeHtml, bindFallback, fallback } = window.themeCatalog;
  const requestedId = new URLSearchParams(location.search).get('id');
  const id = requestedId === 'prism-codex' ? 'obsidian-prism' : requestedId;
  const root = document.getElementById('preview-content');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-caption');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  function externalLink(url, title, style = 'btn-ghost') {
    if (!url) return '';
    return `<a class="btn ${style}" href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(title)}</a>`;
  }

  function renderRelease(release, note, mac = false) {
    if (!release) return note ? `<p class="note-banner">${escapeHtml(note)}</p>` : '';
    const { version, packageUrl, url, original, name, digest } = release;
    return `
      <section class="release-panel" aria-labelledby="release-title">
        <div class="release-intro">
          <h2 id="release-title">${mac ? '<img src="assets/sunroom-mac.png" width="42" height="42" alt="晴空之室云朵图标" style="vertical-align: middle"> ' : '定制版 '}${escapeHtml(version)}</h2>
          ${note ? `<p>${escapeHtml(note)}</p>` : ''}
        </div>
        <div class="release-links">
          <div class="actions">
            ${externalLink(packageUrl, mac ? '下载 Mac 程序坞版' : '下载定制版', 'btn-primary')}
            ${externalLink(url, '查看 Release', 'btn-backup')}
            ${release.previous ? externalLink(release.previous.url, '历史版本 ' + release.previous.version) : ''}
            ${externalLink(original, '原版归档')}
          </div>
          <p>下载与归档需要私有仓库权限。未登录或无权限时，GitHub 可能显示 404。</p>
        </div>
        ${packageUrl ? `
          <details class="verify">
            <summary>校验下载文件 <span>${escapeHtml(name)}</span></summary>
            <p>请核对压缩包的 SHA-256 值。选择文件后，浏览器会在本机计算，文件不会上传。</p>
            <code id="package-digest">${digest}</code>
            <label id="verify-pick" hidden>选择已下载的压缩包
              <input type="file" id="verify-file" accept=".zip" />
            </label>
            <p id="verify-result" role="status"></p>
          </details>` : ''}
      </section>
    `;
  }

  function bindVerification(release) {
    const picker = document.getElementById('verify-file');
    if (!picker) return;
    const result = document.getElementById('verify-result');
    if (!window.crypto?.subtle) {
      result.textContent = '当前浏览器无法本地校验，请使用系统工具比对上方摘要。';
      return;
    }
    document.getElementById('verify-pick').hidden = false;
    picker.addEventListener('change', async () => {
      const file = picker.files[0];
      result.textContent = '';
      delete result.dataset.match;
      if (!file) return;
      // SubtleCrypto.digest needs one contiguous buffer. Keep memory bounded on phones.
      if (file.size > 128 * 1024 * 1024) {
        result.textContent = '文件超过 128 MiB，请使用系统工具比对上方摘要。';
        return;
      }
      picker.disabled = true;
      result.textContent = '正在本机校验…';
      try {
        const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
        const actual = Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
        const matches = actual === release.digest;
        result.dataset.match = String(matches);
        result.textContent = matches ? '校验通过，文件与此版本的摘要一致。' : '校验不通过。请检查版本并重新下载，暂勿安装。';
      } catch {
        result.textContent = '无法读取文件，请重新选择文件或用系统工具核对。';
      } finally {
        picker.disabled = false;
      }
    });
  }

  function bindGallery(primary, optional, cover) {
    const stage = document.getElementById('stage-img');
    const caption = document.getElementById('stage-caption');
    const counter = document.getElementById('stage-index');
    const raw = document.getElementById('stage-raw-link');
    const strip = document.getElementById('thumb-strip');
    const switches = document.querySelectorAll('[data-gallery]');
    const arrows = document.querySelectorAll('.stage-nav-btn');
    const open = document.getElementById('open-lightbox-btn');
    let gallery = primary;
    let thumbs;
    let current = 0;

    function syncLightbox() {
      lbImg.src = stage.src;
      lbImg.alt = stage.alt;
      lbCap.textContent = `${counter.textContent} · ${caption.textContent}`;
    }

    function update(index, focusThumb = false) {
      current = (index + gallery.length) % gallery.length;
      const item = gallery[current];
      stage.src = item.src;
      stage.alt = caption.textContent = item.caption;
      counter.textContent = `${current + 1} / ${gallery.length}`;
      raw.href = item.src;
      raw.hidden = item.src === fallback;
      raw.textContent = '打开原图 ↗';
      thumbs.forEach((btn, i) => {
        btn.classList.toggle('active', i === current);
        btn.setAttribute('aria-pressed', String(i === current));
        btn.tabIndex = i === current ? 0 : -1;
      });
      const thumb = thumbs[current];
      if (thumb.offsetLeft < strip.scrollLeft || thumb.offsetLeft + thumb.offsetWidth > strip.scrollLeft + strip.clientWidth) {
        strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
      }
      if (focusThumb) thumb.focus({ preventScroll: true });
      if (lightbox.open) syncLightbox();
    }

    function show() {
      if (lightbox.open) return;
      syncLightbox();
      lightbox.showModal();
    }

    bindFallback(stage, cover);
    stage.addEventListener('error', () => {
      raw.hidden = stage.getAttribute('src') === fallback;
      raw.href = stage.src;
      raw.textContent = '打开封面 ↗';
      stage.alt = caption.textContent = raw.hidden ? '预览图暂时无法加载' : '预览图暂时无法加载，当前显示封面';
      if (lightbox.open) syncLightbox();
    });
    stage.addEventListener('click', show);
    open.addEventListener('click', show);
    document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
    for (const [action, delta] of [['prev', -1], ['next', 1]]) {
      for (const prefix of ['stage', 'lightbox']) {
        document.getElementById(prefix + '-' + action).addEventListener('click', () => update(current + delta));
      }
    }
    function selectGallery(name) {
      gallery = name === 'optional' ? optional : primary;
      switches.forEach((btn) => {
        const selected = btn.dataset.gallery === name;
        btn.classList.toggle('active', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
      lbPrev.hidden = lbNext.hidden = strip.hidden = gallery.length < 2;
      arrows.forEach((arrow) => { arrow.hidden = strip.hidden; });
      strip.innerHTML = gallery.map((g, idx) => `
        <button class="thumb-btn" type="button" data-idx="${idx}" aria-label="第 ${idx + 1} 张，${escapeHtml(g.caption)}">
          <img src="${escapeHtml(g.thumb || g.src)}" alt="" decoding="async" loading="lazy" />
        </button>
      `).join('');
      thumbs = strip.querySelectorAll('.thumb-btn');
      thumbs.forEach((btn, i) => {
        bindFallback(btn.querySelector('img'), gallery[i].src || cover);
        btn.addEventListener('click', () => update(i));
      });
      update(0);
    }
    switches.forEach((btn) => btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') !== 'true') selectGallery(btn.dataset.gallery);
    }));
    document.addEventListener('keydown', (event) => {
      if (gallery.length < 2 || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
      if (!lightbox.open && event.target !== document.body && !event.target.closest('.stage-card')) return;
      const focusThumb = event.target.matches('.thumb-btn');
      if (event.key === 'ArrowLeft') update(current - 1, focusThumb);
      else if (event.key === 'ArrowRight') update(current + 1, focusThumb);
      else if (focusThumb && event.key === 'Home') update(0, true);
      else if (focusThumb && event.key === 'End') update(gallery.length - 1, true);
      else return;
      event.preventDefault();
    });
    selectGallery('original');
  }

  function renderTheme(item, peers) {
    const isCx = item.group === 'codex-chatgpt';
    document.body.dataset.theme = item.group;
    document.title = item.name + ' · agent-themes';
    document.getElementById('crumb-group').textContent = isCx ? '◈ Codex & ChatGPT 专区' : '✦ Antigravity 专区';
    document.getElementById('back-to-gallery').href = './#' + item.group;
    if (item.categoryLabel) {
      const category = document.getElementById('crumb-category');
      category.textContent = item.categoryLabel;
      category.style.display = 'inline-flex';
    }
    const gallery = item.gallery.length ? item.gallery
      : [{ src: item.preview || item.cover || fallback, caption: item.caption || item.name }];
    const index = peers.findIndex((p) => p.id === item.id);
    const prevPeer = peers[(index - 1 + peers.length) % peers.length];
    const nextPeer = peers[(index + 1) % peers.length];
    const revision = item.repository && /^[a-f\d]{7,40}$/i.test(item.revision || '') ? item.revision : '';
    const tags = (item.tags || []).map((tag) =>
      `<span class="tag ${escapeHtml(tag.tone)}">${escapeHtml(tag.label)}</span>`
    ).join('');

    root.innerHTML = `
      <header class="preview-header">
        <div class="tags">${tags}</div>
        <h1>${escapeHtml(item.name)}</h1>
        <div class="preview-subline">
          <span>${escapeHtml(item.platformShort || item.platform)}</span>
          <span>原作者 @${escapeHtml(item.author)}</span>
          <span>${escapeHtml((item.clients || []).join(' / '))}</span>
          ${revision ? `<a href="${escapeHtml(item.repository)}/commit/${revision}" target="_blank" rel="noopener">原版提交 <code>${revision.slice(0, 7)}</code></a>` : ''}
        </div>
        <div class="actions">
          ${externalLink(item.repository, '作者仓库', item.release ? 'btn-ghost' : 'btn-primary')}
          ${!item.release ? externalLink(item.archiveRelease, item.macRelease ? 'Windows 与伙伴' : '私有备份', 'btn-backup') : ''}
          ${externalLink(item.companionPackageUrl, '下载安装包', 'btn-primary')}
          ${externalLink(item.releasesUrl, '原仓库 Releases')}
          ${externalLink(item.evidence, '来源说明')}
        </div>
      </header>
      ${renderRelease(item.macRelease || item.release, item.note, Boolean(item.macRelease))}

      <section class="stage-card" aria-label="预览图片">
        ${item.optionalGallery.length ? `
          <div class="gallery-switch" role="group" aria-label="选择预览内容">
            <button type="button" class="cat-btn" data-gallery="original">原作预览</button>
            <button type="button" class="cat-btn" data-gallery="optional">可选壁纸演示</button>
          </div>` : ''}
        <div class="stage-viewport">
          <img class="stage-img" id="stage-img" alt="" />
          <button class="stage-nav-btn prev" id="stage-prev" type="button" aria-label="上一张">‹</button>
          <button class="stage-nav-btn next" id="stage-next" type="button" aria-label="下一张">›</button>
        </div>
        <div class="stage-caption-bar">
          <span id="stage-caption" aria-live="polite" aria-atomic="true"></span>
          <div class="stage-controls">
            <span id="stage-index"></span>
            <a class="btn btn-ghost" id="stage-raw-link" target="_blank" rel="noopener">打开原图 ↗</a>
            <button class="btn btn-ghost" id="open-lightbox-btn" type="button" aria-haspopup="dialog">全屏查看</button>
          </div>
        </div>
        <div class="thumb-strip" id="thumb-strip"></div>
      </section>

      <section class="cap-grid" aria-label="动态与媒体能力">
        <div class="info-card">
          <h2>${isCx ? '🐉 智能伙伴 / 桌宠' : '🐾 界面内伙伴'}</h2>
          <p>${escapeHtml(item.companion)}</p>
        </div>
        <div class="info-card">
          <h2>✨ 启动动画</h2>
          <p>${escapeHtml(item.launch)}</p>
        </div>
        <div class="info-card">
          <h2>🪟 独立浮层 / 注入</h2>
          <p>${escapeHtml(item.overlay)}</p>
        </div>
        <div class="info-card">
          <h2>🎬 视频与动态媒体</h2>
          <p>${escapeHtml(item.video)}</p>
        </div>
      </section>

      <section class="detail-grid" aria-label="详细说明">
        <div class="info-card">
          <h2>🎨 外观与交互</h2>
          <p>${escapeHtml(item.appearance)}</p>
        </div>
        <div class="info-card">
          <h2>💻 适配平台与环境</h2>
          <p>${escapeHtml(item.platform)}</p>
        </div>
        <div class="info-card">
          <h2>🛠️ 安装前阅读</h2>
          <p>${escapeHtml(item.installation)}</p>
        </div>
        <div class="info-card">
          <h2>⚖️ 署名与使用范围</h2>
          <p>${escapeHtml(item.rights)}</p>
        </div>
      </section>

      <nav class="pager" aria-label="同分区切换">
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(prevPeer.id)}">← 上一款：${escapeHtml(prevPeer.name)}</a>
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(nextPeer.id)}">下一款：${escapeHtml(nextPeer.name)} →</a>
      </nav>
    `;

    bindVerification(item.macRelease || item.release);
    bindGallery(gallery, item.optionalGallery, item.cover);
  }

  loadCatalog()
    .then((data) => {
      const item = id ? data.find((entry) => entry.id === id) : data[0];
      if (!item) throw new Error('未找到对应的主题条目');
      renderTheme(item, data.filter((entry) => entry.group === item.group));
    })
    .catch((err) => {
      document.getElementById('crumb-group').textContent = '无法打开预览';
      root.innerHTML = `
        <div class="empty-state visible" role="alert">
          <p>${escapeHtml(err.message)}</p>
          <a class="btn btn-primary" href="./">返回总览</a>
        </div>
      `;
    });
})();
