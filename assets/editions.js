(function () {
  'use strict';

  const releaseRoot = 'https://github.com/agent-themes/themes/releases/';
  const labels = Object.freeze({
    performance: '性能重构版',
    compatible: '官方机制兼容版',
  });
  const kinds = Object.keys(labels);
  const projectKeys = (id) => id === 'snowthaw-art-archive'
    ? ['solstice-showcase', 'solstice-train'] : [id];

  function previewUrl(id, key, edition) {
    return 'preview.html?' + new URLSearchParams({ id, theme: key, edition });
  }

  function nonempty(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  function normalizeEditions(raw, items) {
    if (!Array.isArray(raw)) throw new Error('双版本清单必须是数组');
    const allowed = new Set(items.filter((item) => item.group === 'antigravity').map((item) => item.id));
    const seen = new Set();
    return raw.map((entry) => {
      if (!entry || typeof entry !== 'object') throw new Error('双版本清单中有无效条目');
      const { id, key, title, version, tag, source, notes, limits, variants } = entry;
      const invalid = () => new Error('双版本元数据无效：' + (nonempty(key) ? key : '缺少项目标识'));
      if (!allowed.has(id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
          !projectKeys(id).includes(key) || seen.has(key) ||
          typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version) ||
          tag !== id + '-dual-v' + version || ![title, source, notes, limits].every(nonempty) ||
          !Array.isArray(variants) || variants.length !== kinds.length) throw invalid();
      const editions = kinds.map((edition) => {
        const matches = variants.filter((variant) => variant?.edition === edition);
        if (matches.length !== 1) throw invalid();
        const { summary, name, sha256, size, previews } = matches[0];
        const prefix = 'assets/antigravity/' + key + '/';
        if (name !== key + '-v' + version + '-' + edition + '.zip' || !nonempty(summary) ||
            typeof sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(sha256) ||
            !Number.isSafeInteger(size) || size < 1 || !Array.isArray(previews)) throw invalid();
        const images = previews.map((image) => {
          if (!image || typeof image.src !== 'string' || !image.src.startsWith(prefix) ||
              !/^(?:[a-zA-Z0-9_-][a-zA-Z0-9._-]*\/)*[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.webp$/.test(image.src.slice(prefix.length)) ||
              !nonempty(image.caption)) throw invalid();
          return { src: image.src, caption: image.caption };
        });
        return {
          edition, summary, name, size, digest: sha256, previews: images,
          previewUrl: previewUrl(id, key, edition),
          packageUrl: releaseRoot + 'download/' + tag + '/' + name,
        };
      });
      seen.add(key);
      return { id, key, title, version, source, notes, limits, url: releaseRoot + 'tag/' + tag, variants: editions };
    });
  }

  const api = { labels, projectKeys, normalizeEditions };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.themeEditions = api;
})();
