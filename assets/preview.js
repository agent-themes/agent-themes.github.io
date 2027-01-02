(function () {
  'use strict';
  const { loadCatalog, escapeHtml, bindFallback, fallback } = window.themeCatalog;
  const { labels } = window.themeEditions;
  const params = new URLSearchParams(location.search);
  const requestedId = params.get('id');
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

  function renderVerification({ name, digest, size }) {
    const sizeText = size ? ` · ${new Intl.NumberFormat('zh-CN').format(size)} 字节` : '';
    return `
      <details class="verify">
        <summary>校验下载文件 <span>${escapeHtml(name)}${sizeText}</span></summary>
        <p>请核对压缩包的 SHA-256 值。选择文件后，浏览器会在本机计算，文件不会上传。</p>
        <code class="package-digest">${digest}</code>
        <label class="verify-pick" hidden>选择已下载的压缩包
          <input type="file" class="verify-file" accept=".zip" />
        </label>
        <p class="verify-result" role="status"></p>
      </details>`;
  }

  function renderEditionNav(item, project, variant, requested) {
    if (!item.editions.length && !requested) return '';
    const current = (active) => active ? ' aria-current="page"' : '';
    return `
      <nav class="edition-navigation" aria-label="主题版本">
        ${requested && !variant ? '<p role="status">未找到所选版本，当前显示原版预览。</p>' : ''}
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(item.id)}"${current(!variant)}>原版预览</a>
        ${item.editions.map((entry) => `
          <div class="edition-nav-group" role="group" aria-label="${escapeHtml(entry.title)}">
            <span>${escapeHtml(entry.title)} · v${escapeHtml(entry.version)}</span>
            ${entry.variants.map((option) => `
              <a class="btn btn-ghost" href="${escapeHtml(option.previewUrl)}"
                aria-label="${escapeHtml(entry.title)} · ${labels[option.edition]}"${current(project === entry && variant === option)}>${labels[option.edition]}</a>
            `).join('')}
          </div>`).join('')}
      </nav>`;
  }

  function renderEdition(project, variant, item) {
    return `
      <section class="release-panel edition-release" aria-labelledby="release-title">
        <div class="release-intro">
          <h2 id="release-title">${escapeHtml(project.title)} · ${labels[variant.edition]} v${escapeHtml(project.version)}</h2>
          <p>${escapeHtml(variant.summary)}</p>
          <p>基线版本 · ${escapeHtml(project.source)}</p>
        </div>
        <div class="release-links">
          <div class="actions">
            ${externalLink(variant.packageUrl, '下载' + labels[variant.edition] + ' ZIP', 'btn-primary')}
            ${externalLink(project.url, '查看同一 Release', 'btn-backup')}
            ${externalLink(item.archiveRelease, '原版归档')}
          </div>
          <p>社区插件 · 预览为配置渲染示意。下载需私库权限，未登录可能显示 404。</p>
        </div>
        ${renderVerification(variant)}
      </section>`;
  }

  async function showMeasurements(project, variant) {
    const block = document.getElementById('scene-measurements');
    if (!block) return;
    try {
      const response = await fetch('data/measurements.json', { cache: 'no-cache' });
      if (!response.ok) return;
      const measurements = await response.json();
      const entry = measurements.samples?.[project.key];
      const aligned = project.variants.every((v) => entry?.sha256?.includes(v.digest));
      if (!aligned || measurements.version !== project.version || typeof entry.preset !== 'string') return;
      const numeric = (a) => Array.isArray(a) && a.length === 2 && a.every((x) => Number.isFinite(x) && x >= 0);
      const span = (values, digits) => values.map((x) => x.toFixed(digits)).join('–');
      const table = [];
      const labelsByType = { reference: '原版壁纸', performance: '静息', compatible: '流光' };
      for (const type of ['reference', 'performance', 'compatible']) {
        const row = entry[type];
        if (!row && type === 'reference') continue;
        if (!numeric(row?.cpu) || !numeric(row.commit)) return;
        const selected = type === variant.edition ? ' class="selected-measurement"' : '';
        table.push(`<tr${selected}><th scope="row">${labelsByType[type]}</th><td>${span(row.cpu, 2)}</td><td>${span(row.commit, 1)}</td></tr>`);
      }
      block.innerHTML = `
        <h2>首页壁纸实测 · ${escapeHtml(entry.preset)}</h2>
        <p>Windows 独立无头 Chrome · 960 × 540 · 单张首页壁纸。等待 13 秒后采样约 5 秒，表格列出两轮的范围。</p>
        <table><thead><tr><th scope="col">版本</th><th scope="col">CPU 时间<br>毫秒／秒</th><th scope="col">私有提交量<br>MiB</th></tr></thead>
          <tbody>${table.join('')}</tbody></table>
        <p>包含测试浏览器的渲染进程基础开销。私有提交量不等于实际驻留内存。没有测量 GPU 或登录后的 Antigravity 应用。${entry.reference ? '原版列只测同一入口下的原始 SVG。' : '这一款缺少可直接对比的原始壁纸。'}</p>`;
      block.hidden = false;
    } catch {
      // An unavailable optional comparison must not prevent access to the ZIP or original project.
    }
  }

  function renderEditionInfo(project, variant, item) {
    const base = 'https://github.com/agent-themes/themes/tree/main/antigravity/';
    const local = ['astra-sunroom', 'hakimi-theme', 'hakimi-star-orbit', 'gemini-chan-cosmic-playground', 'solstice-showcase', 'solstice-train'].includes(project.key);
    const sibling = project.variants.find((other) => other !== variant);
    const names = variant.edition === 'performance' ? ['静息', '流光'] : ['流光', '静息'];
    return `
      <section class="detail-grid edition-info" aria-label="安装与版本说明">
        <article class="info-card">
          <h2>${names[0]}与${names[1]}</h2>
          <p><strong>${names[0]}</strong>　${escapeHtml(variant.summary)}</p>
          <p><strong>${names[1]}</strong>　${escapeHtml(sibling.summary)}</p>
          <div class="actions">
            <a class="btn btn-ghost" href="${escapeHtml(sibling.previewUrl)}">对比${labels[sibling.edition]}</a>
            ${externalLink(sibling.packageUrl, '下载' + labels[sibling.edition] + ' ZIP')}
          </div>
        </article>
        <article class="info-card" id="scene-measurements" hidden></article>
        <article class="info-card">
          <h2>保留的画面与限制</h2>
          <p>${escapeHtml(project.notes)}</p>
          <p>${escapeHtml(project.limits)}</p>
          <div class="actions">${externalLink(item.evidence, '原始出处')}${externalLink(item.releasesUrl, '上游发布')}</div>
          ${local ? `<p>已持有原图并有权使用的用户可在本机恢复部分原画。恢复后的动画和资源开销可能不同。</p>
          <div class="actions">${externalLink(base + 'toolkit/local-art/', '本地原画工具')}</div>` : ''}
        </article>
        <article class="info-card">
          <h2>安装和切换</h2>
          <p>适用于 Antigravity 桌面 App 2.42.0 及以上。核对 ZIP 摘要后解压，把含 plugin.json 的插件文件夹放入用户目录下的 <code>.gemini/config/plugins/</code>。遇到同名目录请先备份，避免覆盖。</p>
          <p>先记下原有明暗预设。在 Plugins → Installed 中启用插件并点 Apply，或到设置 → 外观 → 预设中选择带「${names[0]}」的名称。两版可以并存。</p>
          <p>卸载时先切回原预设，停用对应版本，再把该版目录移出插件路径。回滚时放回之前保存的目录。</p>
          <div class="actions">${externalLink('https://antigravity.google/docs/themes/', 'Google 主题文档')}${externalLink(base + item.id + '/', '分包指南与历史')}</div>
        </article>
        <article class="info-card">
          <h2>验证范围与署名</h2>
          <p>预览取自安装包中的实际配置和壁纸，在模拟桌面布局中渲染。对话为虚构数据。已在 Windows 用 Google agy 1.6.7 做包校验、隔离安装和卸载。登录后界面、macOS 和 Linux 客户端未验证。</p>
          <p>社区重构由 OriginJinMu 制作。原作者为 @${escapeHtml(item.author)}。两版都用原生主题插件机制，未经 Google 发布或认证，无法保证账号风险为零。</p>
          <div class="actions">${externalLink(base + 'verification/' + project.version + '/', '测试记录')}${externalLink('https://github.com/agent-themes/agent-themes.github.io/blob/main/LICENSING.md', '授权与署名')}</div>
        </article>
      </section>`;
  }

  function renderRelease(release, note, mac = false, nativePalette = false) {
    if (!release) return note ? `<p class="note-banner">${escapeHtml(note)}</p>` : '';
    const { version, packageUrl, url, original } = release;
    const titleId = nativePalette ? 'native-palette-release-title' : mac ? 'mac-release-title' : 'release-title';
    let downloadLabel = '下载定制版';
    if (nativePalette) downloadLabel = '下载 Windows / macOS 原生配色';
    else if (mac) downloadLabel = '下载 macOS 程序坞版';
    else if (release.requirements) downloadLabel = '下载 Windows 版';
    return `
      <section class="release-panel" aria-labelledby="${titleId}">
        <div class="release-intro">
          <h2 id="${titleId}">${mac ? '<img src="assets/sunroom-mac.png" width="42" height="42" alt="晴空之室云朵图标" style="vertical-align: middle"> ' : '定制版 '}${escapeHtml(version)}</h2>
          ${note ? `<p>${escapeHtml(note)}</p>` : ''}
        </div>
        <div class="release-links">
          ${release.requirements ? `<p class="release-requirements">${escapeHtml(release.requirements)}</p>` : ''}
          <div class="actions">
            ${externalLink(packageUrl, downloadLabel, 'btn-primary')}
            ${externalLink(release.checksumUrl, '下载校验文件')}
            ${externalLink(url, '查看 Release', 'btn-backup')}
            ${release.previous.map(({ url, version }) => externalLink(url, '历史版本 ' + version)).join('')}
            ${externalLink(original, '原版归档')}
          </div>
          <p>下载与归档需要私有仓库权限。未登录或无权限时，GitHub 可能显示 404。</p>
        </div>
        ${packageUrl ? renderVerification(release) : ''}
      </section>
    `;
  }

  function bindVerification(release, scope) {
    const picker = scope?.querySelector('.verify-file');
    if (!picker) return;
    const result = scope.querySelector('.verify-result');
    if (!window.crypto?.subtle) {
      result.textContent = '当前浏览器无法本地校验，请使用系统工具比对上方摘要。';
      return;
    }
    scope.querySelector('.verify-pick').hidden = false;
    picker.addEventListener('change', async () => {
      const file = picker.files[0];
      result.textContent = '';
      delete result.dataset.match;
      if (!file) return;
      if (release.size && file.size !== release.size) {
        result.dataset.match = 'false';
        result.textContent = '文件大小与该版本不符。请检查版本并重新下载，暂勿安装。';
        return;
      }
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

  function bindGallery(galleries, cover) {
    const stage = document.getElementById('stage-img');
    const caption = document.getElementById('stage-caption');
    const counter = document.getElementById('stage-index');
    const raw = document.getElementById('stage-raw-link');
    const strip = document.getElementById('thumb-strip');
    const switches = document.querySelectorAll('[data-gallery]');
    const arrows = document.querySelectorAll('.stage-nav-btn');
    const open = document.getElementById('open-lightbox-btn');
    let gallery = galleries.original;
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
      gallery = galleries[name];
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
    selectGallery(galleries.work.length ? 'work' : 'original');
  }

  function renderTheme(item, peers) {
    const isCx = item.group === 'codex-chatgpt';
    document.body.dataset.theme = item.group;
    const archiveLabel = item.editions.length ? '私有原版归档' : '私有备份';
    const requested = !isCx && (params.has('theme') || params.has('edition'));
    const project = requested ? item.editions.find((entry) => entry.key === params.get('theme')) : null;
    const variant = project?.variants.find((option) => option.edition === params.get('edition'));
    document.title = (variant ? project.title + ' · ' + labels[variant.edition] : item.name) + ' · agent-themes';
    document.getElementById('crumb-group').textContent = isCx ? '◈ Codex & ChatGPT 专区' : '✦ Antigravity 专区';
    document.getElementById('back-to-gallery').href = './#' + item.group;
    if (item.categoryLabel) {
      const category = document.getElementById('crumb-category');
      category.textContent = item.categoryLabel;
      category.style.display = 'inline-flex';
    }
    const originalGallery = item.gallery.length ? item.gallery
      : [{ src: item.preview || item.cover || fallback, caption: item.caption || item.name }];
    const gallery = variant ? variant.previews : originalGallery;
    const galleryLabel = variant ? labels[variant.edition] + '预览' : item.editions.length ? '原版图集' : '预览图片';
    const index = peers.findIndex((p) => p.id === item.id);
    const prevPeer = peers[(index - 1 + peers.length) % peers.length];
    const nextPeer = peers[(index + 1) % peers.length];
    const revision = item.repository && /^[a-f\d]{7,40}$/i.test(item.revision || '') ? item.revision : '';
    const tags = (item.tags || []).map((tag) =>
      `<span class="tag ${escapeHtml(tag.tone)}">${escapeHtml(tag.label)}</span>`
    ).join('');

    root.innerHTML = `
      <header class="preview-header">
        ${variant ? '' : `<div class="tags">${tags}</div>`}
        <h1>${escapeHtml(variant ? project.title : item.name)}</h1>
        <div class="preview-subline">
          ${variant ? `<span>${labels[variant.edition]}</span>` : `<span>${escapeHtml(item.platformShort || item.platform)}</span>`}
          <span>原作者 @${escapeHtml(item.author)}</span>
          ${variant ? '<span>社区重构 @OriginJinMu</span>' : ''}
          ${variant ? '' : `<span>${escapeHtml((item.clients || []).join(' / '))}</span>`}
          ${revision ? `<a href="${escapeHtml(item.repository)}/commit/${revision}" target="_blank" rel="noopener">原版提交 <code>${revision.slice(0, 7)}</code></a>` : ''}
        </div>
        <div class="actions">
          ${variant ? externalLink(variant.packageUrl, '下载' + (variant.edition === 'performance' ? '静息' : '流光') + ' ZIP', 'btn-primary') : ''}
          ${variant ? '<a class="btn btn-ghost" href="#release-title">版本与校验</a>' : ''}
          ${externalLink(item.repository, '作者仓库', variant || item.release ? 'btn-ghost' : 'btn-primary')}
          ${!item.release && !variant ? externalLink(item.archiveRelease, archiveLabel, 'btn-backup') : ''}
          ${externalLink(item.companionPackageUrl, '下载安装包', 'btn-primary')}
          ${variant ? '' : externalLink(item.releasesUrl, '原仓库 Releases')}
          ${variant ? '' : externalLink(item.evidence, '来源说明')}
        </div>
      </header>
      ${renderEditionNav(item, project, variant, requested)}
      ${variant ? '' : renderRelease(item.release, item.note)}
      ${variant || !item.macRelease ? '' : renderRelease(item.macRelease, item.macReleaseNote, true)}
      ${variant || !item.nativePaletteRelease ? '' : renderRelease(item.nativePaletteRelease, item.nativePaletteReleaseNote, false, true)}

      ${gallery.length ? `<section class="stage-card" aria-label="${galleryLabel}">
        ${!variant && (item.optionalGallery.length || item.workGallery.length) ? `
          <div class="gallery-switch" role="group" aria-label="选择预览内容">
            ${item.workGallery.length ? `<button type="button" class="cat-btn" data-gallery="work">${item.id === 'sunroom' ? '侧边聊天与工作对话' : 'Codex 工作对话'}</button>` : ''}
            <button type="button" class="cat-btn" data-gallery="original">${item.id === 'sunroom' ? '历史与原作预览' : '原作预览'}</button>
            ${item.optionalGallery.length ? '<button type="button" class="cat-btn" data-gallery="optional">可选壁纸演示</button>' : ''}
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
      </section>` : '<p class="note-banner">该版本暂未附预览图片。</p>'}

      ${variant ? renderEdition(project, variant, item) : ''}
      ${variant ? renderEditionInfo(project, variant, item) : `<section class="cap-grid" aria-label="${item.editions.length ? '原版动态与媒体能力' : '动态与媒体能力'}">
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

      <section class="detail-grid" aria-label="${item.editions.length ? '原版详情与使用范围' : '详细说明'}">
        <div class="info-card">
          <h2>🎨 外观与交互</h2>
          <p>${escapeHtml(item.appearance)}</p>
        </div>
        ${item.interfaceSchedule ? `<div class="info-card">
          <h2>界面明暗联动</h2>
          <p>${escapeHtml(item.interfaceSchedule)}</p>
        </div>` : ''}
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
      </section>`}

      <nav class="pager" aria-label="同分区切换">
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(prevPeer.id)}">← 上一款：${escapeHtml(prevPeer.name)}</a>
        <a class="btn btn-ghost" href="preview.html?id=${encodeURIComponent(nextPeer.id)}">下一款：${escapeHtml(nextPeer.name)} →</a>
      </nav>
    `;

    if (variant) showMeasurements(project, variant);
    bindVerification(variant || item.release, root.querySelector('[aria-labelledby="release-title"]'));
    bindVerification(item.macRelease, root.querySelector('[aria-labelledby="mac-release-title"]'));
    bindVerification(item.nativePaletteRelease, root.querySelector('[aria-labelledby="native-palette-release-title"]'));
    if (gallery.length) {
      bindGallery({
        original: gallery,
        optional: variant ? [] : item.optionalGallery,
        work: variant ? [] : item.workGallery,
      }, variant ? '' : item.cover);
    }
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
