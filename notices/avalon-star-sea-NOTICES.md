# Credits & third-party notices / 素材声明与第三方说明

## 1. 《星之内海》CG 视频素材声明

**本主题使用的《星之内海》CG 画面剪辑自 B 站 UP 主 @晴天喵EX 的作品，已获得原作者明确授权用于本开源非商业主题展示。**

**未获得原作者授权时请勿将剪辑版视频用去其他商业用途。**

随仓库分发的最终衍生视频为：

- `themes/avalon-intro.webm` — 最终 18.05s 开场（剪辑、暖白柔光叠加、VP9 转码）
- `themes/avalon-loop.webm` — 30s 2D 星之内海循环（中心裁切、循环衔接、VP9 转码）

The redacted Antigravity client preview screenshot
(`docs/screenshots/antigravity-client-preview.png`) and the owner-edited,
redacted client showcase (`docs/showcase/avalon-star-sea-preview.mp4`) are
documentation captures of those same visuals and are covered by the same
credit and non-commercial usage limits. The showcase is a screen recording of
the real Antigravity client after theme injection, for demonstration only;
the conversation list and centered nickname are mosaicked for privacy. It
includes a short identifying excerpt of the recommended BGM described in
section 3. Actual appearance and interaction depend on the installed
Antigravity client version and window. / 预览截图与展示视频来自实际 Antigravity 客户端
注入主题后的录屏剪辑，仅用于说明展示；左侧对话列表和中央昵称已打马赛克。实际效果以
安装的 Antigravity 客户端为准。

These two WebM files are included so users can install the theme and enjoy the
same cinematic opening/loop as the author, except for the separately-licensed
official BGM. The footage is third-party material: it is **not MIT-licensed**,
and the MIT license at the repository root does not apply to it. Credit for the
original generated footage belongs to **@晴天喵EX**. The authorization is for
this open-source, non-commercial fan theme display; **do not use the edited
videos for any other commercial purpose without the original creator's
authorization**. If you fork or redistribute this theme, keep this credit and
these usage limits intact.

本声明不作为授权书原件，也不包含授权沟通截图或私聊记录；那些材料仅由作者
本地留存。视频画面版权归原作者及相关权利人所有。

## 2. Original work under MIT / MIT 原创部分

Original code, scripts, runtime CSS/JS, theme palette and the procedural SVG
artwork are © 2026 **Phantasm-7th** and licensed under the [MIT License](LICENSE):

- native theme preset and `themes/avalon-scene.svg`
- `runtime/` standalone player, Antigravity injector/reskin, config
- `scripts/` FFmpeg/OpenCV finishing helpers
- `README.md`, `AGENTS.md`, this notice, launchers and other repository text

原创代码、脚本、运行时样式、主题配色与程序化 SVG 美术采用根目录
[LICENSE](LICENSE) 的 MIT 许可。该许可不覆盖上面的第三方视频画面，也不覆盖
下面的第三方音乐。

## 3. Recommended BGM — no standalone audio distributed / 建议搭配的音乐（不分发独立音频）

**作者所配／建议搭配的 BGM：芳賀敬太的官方 OST《星の生まれる刻》**
（收录于 *Fate/Grand Order Original Soundtrack V*）。

This repository does **not** contain a standalone BGM audio file, the full
soundtrack, NCM container, extracted cover art, lyrics or an installable music
track. The optional local path expected by the player is `themes/avalon-bgm.mp3`,
which is git-ignored. No music rights are granted by this project. A user who
already lawfully owns a local copy may supply it for their own installation;
AI installers should read [AGENTS.md](AGENTS.md) for the opt-in workflow. When
that file is absent, the visuals still play muted and the BGM control shows
“未安装”.

**Demo-video exception / 展示视频中的短摘录：** the owner-supplied showcase MP4
(`docs/showcase/avalon-star-sea-preview.mp4`) contains a short excerpt of the
official recording, edited in only so viewers can recognize the recommended
BGM. It is not a full BGM file, is not a license to use the music, and must not
be extracted, redistributed as audio or used commercially. The open-source code
and runtime do not depend on this excerpt and never load it as BGM.

本仓库**不包含可安装或可独立播放的完整 BGM 音频文件、NCM、封面或歌词**；播放器
识别的可选本地路径为 `themes/avalon-bgm.mp3`（已被 `.gitignore` 排除）。该项目
不授予任何音乐权利；只有已合法拥有本地副本的使用者才可自行添加，缺少该文件时
完整开场与循环仍正常静音播放、控件显示“未安装”。给 AI 安装助手的流程见
[AGENTS.md](AGENTS.md)。**唯一例外**是作者提供的展示视频 `docs/showcase/avalon-star-sea-preview.mp4`
里剪入的一小段 BGM 摘录，仅用于让人听出主题所搭配的曲目；它不是完整版 BGM，
不得当音频素材提取、二次分发或商用，运行时也从不读取该视频作为音轨。

## 4. Trademarks / 商标

Antigravity is a trademark of Google LLC. Other product, creator and soundtrack
names belong to their respective owners. This is an unofficial, non-commercial
fan project and is not affiliated with or endorsed by Google, Type-Moon, Aniplex,
Lasengle, **@晴天喵EX**, or the soundtrack rights holders.
