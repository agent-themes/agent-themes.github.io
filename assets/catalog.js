(function () {
  'use strict';

  const releaseRoot = 'https://github.com/agent-themes/themes/releases/';
  const fallback =
    'data:image/svg+xml;utf8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">' +
      '<rect width="800" height="450" fill="#101828"/>' +
      '<text x="400" y="231" fill="#bac6d8" text-anchor="middle" font-family="sans-serif" font-size="23">预览图暂时无法加载</text></svg>'
    );

  function escapeHtml(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeUrl(value, image = false) {
    if (typeof value !== 'string' || !value) return '';
    try {
      const url = new URL(value, document.baseURI);
      if (url.username || url.password) return '';
      if (image && url.origin === location.origin && url.pathname.startsWith(new URL('assets/', document.baseURI).pathname)) {
        return value;
      }
      if (url.protocol !== 'https:') return '';
      const hosts = image ? ['raw.githubusercontent.com', 'agent-themes.github.io'] : ['github.com', 'antigravity.google'];
      return hosts.includes(url.host) ? url.href : '';
    } catch {
      return '';
    }
  }

  function companionPackage(item) {
    if (item.category !== 'companion' || typeof item.companionPackageUrl !== 'string' ||
        !/^[a-z0-9-]+$/.test(item.id || '')) return '';
    try {
      const url = new URL(item.companionPackageUrl);
      const prefix = '/assets/companions/' + item.id + '/';
      const name = url.pathname.slice(prefix.length);
      if (url.origin !== 'https://agent-themes.github.io' || url.username || url.password ||
          url.search || url.hash || !url.pathname.startsWith(prefix) ||
          !/^[a-zA-Z0-9._-]+\.zip$/.test(name)) return '';
      return url.href;
    } catch {
      return '';
    }
  }

  function releaseTag(value) {
    if (typeof value !== 'string' || !value.startsWith(releaseRoot + 'tag/')) return '';
    const tag = value.slice((releaseRoot + 'tag/').length);
    return /^[\w-][\w.+-]*$/.test(tag) ? tag : '';
  }

  // Only offer a direct download for the named asset in the displayed private Release.
  function customRelease(item) {
    const tag = releaseTag(item.archiveRelease);
    const version = String(item.releaseVersion || '').trim();
    if (!tag || !version) return null;
    const name = item.packageName;
    const digest = String(item.sha256 || '').toLowerCase();
    const base = releaseRoot + 'download/' + tag + '/';
    const download = safeUrl(item.packageUrl);
    let asset = '';
    if (download.startsWith(base) && !/[?#]/.test(download)) {
      try {
        asset = decodeURIComponent(download.slice(base.length));
      } catch {
        // A malformed encoded filename must not prevent other cards from loading.
      }
    }
    const verifiedMetadata = typeof name === 'string' && !/[\\/\x00-\x1f]/.test(name) &&
      /\.zip$/i.test(name) && /^[a-f0-9]{64}$/.test(digest) && asset === name;
    const priorTag = releaseTag(item.previousRelease);
    const priorVersion = priorTag.startsWith(item.id + '-desktop-v')
      ? priorTag.slice((item.id + '-desktop-v').length) : '';
    const legacyPrevious = priorTag && /^\d+\.\d+\.\d+$/.test(priorVersion)
      ? [{ url: item.previousRelease, version: 'v' + priorVersion }] : [];
    const history = Array.isArray(item.historicalReleases) ? item.historicalReleases : legacyPrevious;
    const previous = history.filter((entry) => {
      const historyTag = releaseTag(entry?.url);
      return historyTag && historyTag !== tag && typeof entry.version === 'string' && entry.version.trim();
    });
    const checksum = safeUrl(item.checksumUrl);
    const checksumUrl = verifiedMetadata && (checksum === download + '.sha256' || checksum === base + 'SHA256SUMS.txt')
      ? checksum : '';
    return {
      previous,
      version: /^v?\d/i.test(version) ? 'v' + version.replace(/^v/i, '') : version,
      url: item.archiveRelease,
      original: releaseTag(item.originalArchiveRelease) && item.originalArchiveRelease !== item.archiveRelease
        ? item.originalArchiveRelease : '',
      packageUrl: verifiedMetadata ? download : '',
      size: Number.isSafeInteger(item.packageSize) && item.packageSize > 0 ? item.packageSize : 0,
      requirements: typeof item.downloadRequirements === 'string' ? item.downloadRequirements : '',
      checksumUrl, digest, name,
    };
  }

  function bindFallback(img, alternate) {
    img.addEventListener('error', () => {
      if (img.getAttribute('src') === fallback) return;
      img.src = alternate && img.getAttribute('src') !== alternate ? alternate : fallback;
    });
  }

  async function loadCatalog() {
    const [response, editionsResponse] = await Promise.all([
      fetch('data/catalog.json', { cache: 'no-cache' }),
      fetch('data/editions.json', { cache: 'no-cache' }).catch(() => null),
    ]);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const items = await response.json();
    if (!Array.isArray(items) || !items.length) throw new Error('图鉴数据为空');
    let editions = [];
    if (editionsResponse?.ok) {
      try {
        editions = window.themeEditions.normalizeEditions(await editionsResponse.json(), items);
      } catch (err) {
        console.warn('双版本清单无法读取，保留原版入口。', err.message);
      }
    }
    return items.map((entry) => {
      const item = { ...entry };
      item.repository = safeUrl(item.repository);
      item.releasesUrl = safeUrl(item.releasesUrl);
      item.companionPackageUrl = companionPackage(item);
      item.evidence = safeUrl(item.evidence);
      if (!releaseTag(item.archiveRelease)) item.archiveRelease = '';
      item.release = customRelease(item);
      item.macRelease = item.id === 'sunroom' && entry.macRelease
        ? customRelease({ ...entry.macRelease, id: item.id }) : null;
      item.nativePaletteRelease = ['white-dragon', 'pearl-eclipse'].includes(item.id) && entry.nativePaletteRelease
        ? customRelease({ ...entry.nativePaletteRelease, id: item.id }) : null;
      item.editions = editions.filter((edition) => edition.id === item.id);
      item.preview = safeUrl(item.preview, true);
      item.cover = safeUrl(item.cover, true) || item.preview;
      for (const key of ['gallery', 'optionalGallery', 'workGallery']) {
        item[key] = (Array.isArray(item[key]) ? item[key] : [])
          .map((g) => ({
            src: safeUrl(g?.src, true), thumb: safeUrl(g?.thumb, true), caption: g?.caption || item.name
          }))
          .filter((g) => g.src);
      }
      return item;
    });
  }

  window.themeCatalog = { loadCatalog, escapeHtml, bindFallback, fallback };
})();
