'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { labels, projectKeys, normalizeEditions } = require('../assets/editions.js');

const site = path.resolve(__dirname, '..');
const siteUrl = 'https://agent-themes.github.io/';
const catalog = JSON.parse(fs.readFileSync(path.join(site, 'data/catalog.json'), 'utf8'));
const entries = catalog.filter((item) => item.group === 'antigravity');
const editions = normalizeEditions(JSON.parse(fs.readFileSync(path.join(site, 'data/editions.json'), 'utf8')), catalog);
const args = process.argv.slice(2);
const options = args.filter((arg) => arg.startsWith('--'));
const targets = args.filter((arg) => !arg.startsWith('--'));
if (targets.length !== 1 || options.some((arg) => !['--check', '--complete'].includes(arg))) {
  throw new Error('用法：node scripts/sync-antigravity-readmes.cjs ../org/profile/README.md [--check] [--complete]');
}

const complete = options.includes('--complete');
const expectedKeys = entries.flatMap((entry) => projectKeys(entry.id));
if (complete && expectedKeys.some((key) => !editions.some((edition) => edition.key === key))) {
  throw new Error('双版本清单缺少项目，无法生成完整发布文档');
}
for (const project of editions) {
  for (const variant of project.variants) {
    if (complete && !variant.previews.length) throw new Error('缺少预览：' + variant.name);
    for (const { src } of variant.previews) {
      if (!fs.statSync(path.join(site, src)).isFile()) throw new Error('预览路径不是文件：' + src);
    }
  }
}

const escapeCell = (text) => String(text).replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char])
  .replace(/[\\|\[\]*_`]/g, '\\$&').replace(/[\r\n]+/g, ' ');

function versionLinks(entry, index) {
  const projects = editions.filter((project) => project.id === entry.id);
  if (!projects.length) return '—';
  return projects.map((project) => {
    const variant = project.variants[index];
    const title = projects.length > 1 ? escapeCell(project.title) + ' · ' : '';
    return title + `[v${project.version} 预览](${siteUrl}${variant.previewUrl}) · [ZIP](${variant.packageUrl})`;
  }).join('<br>');
}

const count = (group) => catalog.filter((entry) => entry.group === group).length;
const intro = [
  `图鉴共 ${catalog.length} 个入口。Antigravity ${entries.length} 个，Codex & ChatGPT ${count('codex-chatgpt')} 个。`,
];
if (editions.length) intro.push(
  '',
  `Antigravity 的 ${editions.length} 款主题共提供 ${2 * editions.length} 个独立安装包，Snowthaw 同一入口含两卷。适用于 [Antigravity 桌面 App 2.42.0+](https://antigravity.google/docs/themes/)。`,
  '性能重构版在入场后静止，聊天区采用静态壁纸。官方机制兼容版保留持续动效。两版都由社区制作，未经 Google 发布或认证，无法保证账号风险为零。',
  '新版预览是按安装包配置生成的界面示意，支持本地校验 ZIP 的 SHA-256。下载、[离线原画工具](https://github.com/agent-themes/themes/tree/main/antigravity/toolkit/local-art)和[测试记录](https://github.com/agent-themes/themes/tree/main/antigravity/verification/2.0.0)需要私库权限。'
);

const heading = `## [Antigravity](${siteUrl}#antigravity)`;
const end = `## [Codex & ChatGPT](${siteUrl}#codex-chatgpt)`;
const columns = ['分类', '原版入口', '原版平台', '原版归档', ...(editions.length ? Object.values(labels) : [])];
const row = (cells) => '| ' + cells.join(' | ') + ' |';
const section = [
  heading, '', ...intro, '',
  row(columns), row(columns.map(() => '---')),
  ...entries.map((entry) => {
    const archive = entry.archiveRelease || '';
    if (!/^https:\/\/github\.com\/agent-themes\/themes\/releases\/tag\/[a-zA-Z0-9._+-]+$/.test(archive)) {
      throw new Error('无效的原版归档：' + entry.id);
    }
    return row([
      escapeCell(entry.categoryLabel),
      `[${escapeCell(entry.name)}](${siteUrl}preview.html?id=${encodeURIComponent(entry.id)})`,
      escapeCell(entry.platformShort || entry.platform),
      `[历史归档](${archive})`,
      ...(editions.length ? [versionLinks(entry, 0), versionLinks(entry, 1)] : []),
    ]);
  }),
  '', '',
];

const files = [path.join(site, 'README.md'), path.resolve(targets[0])];
const updates = files.map((file) => {
  const previous = fs.readFileSync(file, 'utf8');
  const newline = previous.includes('\r\n') ? '\r\n' : '\n';
  const start = previous.indexOf(heading + newline);
  const stop = previous.indexOf(end + newline, start + heading.length);
  if (start === -1 || stop === -1) throw new Error('找不到 Antigravity 版块边界：' + file);
  return { file, previous, next: previous.slice(0, start) + section.join(newline) + previous.slice(stop) };
});
const changed = updates.filter(({ previous, next }) => previous !== next);
if (options.includes('--check')) {
  for (const { file } of changed) console.error('需要同步 ' + file);
  if (changed.length) process.exitCode = 1;
} else {
  for (const { file, next } of changed) fs.writeFileSync(file, next);
}
