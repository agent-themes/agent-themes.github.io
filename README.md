# agent-themes · 桌面主题分区在线预览总站

> **🌐 在线预览入口：[`https://agent-themes.github.io/`](https://agent-themes.github.io/)**

本仓库通过 **GitHub Pages** 托管 [`agent-themes`](https://github.com/agent-themes) 组织的统一在线预览站点，按 **Antigravity** 与 **Codex / ChatGPT** 两大客户端专区独立展示所有收录作品，并提供交互式多图 / 动态 SVG 预览舞台、特性筛选、关键词搜索与详情说明。

> 说明：本站点仅引用各原作者公开仓库的说明、图片与外链，**不分发第三方安装包或媒体文件**。安装前请务必查阅原项目的版本要求与许可说明。

---

## Antigravity 主题专区（8 款）

| 作品 | 作者 | 在线预览 | 原仓库 |
| :--- | :--- | :---: | :---: |
| **Antigravity 哈基米主题 · Hakimi Theme** | hillarybeasley8876-dot | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=hakimi-theme) | [GitHub](https://github.com/hillarybeasley8876-dot/antigravity-hakimi-theme) |
| **Antigravity 哈基米星轨开机动画增强版** | koubiiii | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=hakimi-star-orbit) | [GitHub](https://github.com/koubiiii/antigravity-skin-pack-) |
| **Obsidian Prism · 黑曜棱镜** | RMvdesi | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=obsidian-prism) | [GitHub](https://github.com/RMvdesi/obsidian-prism) |
| **Snowthaw Art Archive · 主题皮肤与动态壁纸** | Snowthaw1027 | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=snowthaw-art-archive) | [GitHub](https://github.com/Snowthaw1027/Snowthaw-Art-Archive) |
| **Ad Astra // LONE TRAIL (孤星)** | Apollyonin | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=ad-astra) | [GitHub](https://github.com/Apollyonin/astra-theme-antigravity) |
| **Gemini-chan Cosmic Playground** | Kaffey83 | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=gemini-chan-cosmic-playground) | [GitHub](https://github.com/Kaffey83/gemini-chan-cosmic-playground) |
| **星之内海·阿瓦隆 · Avalon Star Sea** | Phantasm-7th | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=avalon-star-sea) | [GitHub](https://github.com/Phantasm-7th/avalon-star-sea) |
| **Antigravity UI** | laxino23 | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=antigravity-ui) | [GitHub](https://github.com/laxino23/Antigravity-UI) |

## Codex & ChatGPT 主题专区（4 款）

| 作品 | 作者 | 在线预览 | 原仓库 |
| :--- | :--- | :---: | :---: |
| **晴空之室 · Sunroom** | sunmy0619 | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=sunroom) | [GitHub](https://github.com/sunmy0619/codex-sunroom-theme) |
| **白龙 · WhiteDragon** | xiaoyangshuya | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=white-dragon) | [GitHub](https://github.com/xiaoyangshuya/WhiteDragon) |
| **ChatGPT Pearl · Eclipse** | Eclipse-Astra | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=pearl-eclipse) | [GitHub](https://github.com/Eclipse-Astra/ChatGPT-Pearl-Eclipse) |
| **CODE X — BAILI / NOX7** | qianqian466846954-creator | [🌐 在线预览](https://agent-themes.github.io/preview.html?id=nox7) | [GitHub](https://github.com/qianqian466846954-creator/NOX7-launcher) |

---

## 目录结构

```text
agent-themes.github.io/
├── .nojekyll               禁用 Jekyll 处理
├── index.html              分区画廊首页（Antigravity / Codex & ChatGPT 独立展示）
├── preview.html            单主题多图 / 动态 SVG 交互预览与详情页
├── assets/
│   ├── styles.css          深色星空毛玻璃样式
│   ├── app.js              分区切换、特性筛选与搜索逻辑
│   └── preview.js          预览舞台、缩略图切换与灯箱逻辑
└── data/
    └── catalog.json        同步自 agent-themes/themes/catalog.json 的扩展站点索引
```
