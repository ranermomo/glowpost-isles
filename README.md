# 微光邮屿 · GLOWPOST ISLES

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ranermomo/glowpost-isles/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ranermomo/glowpost-isles/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

一款原创的离线找不同游戏。暮色中的三座岛屿，24 处小小的变化：月湾邮局（7 处）、云上花房（8 处）、潮汐书屋（9 处）。

![月湾邮局：已发现三处差异，还剩四处](screenshots/1-lantern-post.jpg)

直接用桌面浏览器打开 **`game/index.html`**。游戏无需安装、构建、账户或服务器；脚本和样式均为相对路径，使用普通 `defer` 脚本以支持本地文件打开。没有 CDN、外部字体、图片、音频、遥测、fetch、模块导入或 Service Worker。CSP 禁止所有网络连接。

## 玩法

- 点击任一幅图中的不同之处，两边同时留下编号标记；右上角显示剩余数量。
- **Tab** 聚焦画面，**方向键 / WASD** 移动同步光标，**Shift + 方向键** 精调，**Enter / 空格** 标记。
- **Z** 打开双图同步放大镜。鼠标移动或方向键定位，两边放大同一处细节。
- **H** 借一束微光照亮一个区域，持续 7 秒，每关 3 次。提示不会直接完成差异。
- **P** 暂停，**R** 重玩当前关，**M** 开关原创音效，**?** 查看帮助，**1 / 2 / 3** 切换岛屿。
- 暮色挑战采用倒计时，误点扣 8 秒；悠游模式没有时间限制。时间用完后可保留发现并继续悠游。
- 全部找到后获得星级明信片，三岛完成后可重新启程。每座岛的进度自动保存在本机；浏览器禁止存储时仍可完整游玩。

所有游戏按钮也都可用 Tab 和 Enter 操作。点击已标记的差异不会扣时；系统的减少动态效果偏好会被尊重。音效默认关闭。

## 交付与档案

```text
main.ts                       Node 22 提交入口，标准库，无联网
vendor/makefun-game.ts         官方 starter 的原文件，逐字未改
game/index.html               离线游戏入口
game/style.css                完整游戏界面和动画
game/art/primitives.js         原创矢量绘制工具
game/art/scenes.js             三幅原创岛屿插画
game/levels.js                 24 处差异与难度设置
game/sound.js                  原创实时合成音效
game/game.js                   游玩、标记、提示、键盘与本地保存
screenshots/                  三张未经编辑的实机游戏截图
shots.json                    截图拍摄方法、尺寸、字节与游戏状态
verification.json             实际运行的验证结果
tools/verify.cjs               开发用端到端与差异几何检查
tools/capture.cjs              开发用真实截图重拍脚本
LICENSE                       MIT，含 SPDX 标识
.makefun/freshness.json        官方 init 生成的仓库新建证明
```

Node **22.18+** 直接运行，不安装依赖，不需要 TypeScript 编译：

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Windows PowerShell：

```powershell
$env:MAKEFUN_OUTPUT_DIR = "out"
node main.ts
```

输出 `out/game/`、`out/screenshots/`、`out/dossier.json`。在评测容器中不设变量，默认写 `/output`。`main.ts` 必须通过官方的 `buildDossier` 生成档案；本项目已按此执行。

三张截图都是 Chromium 中实际点击差异后的原始 JPEG 截图，没有编辑、拼接或额外加字。每张 1280 × 920、低于 256 KiB，分别仍有 4、5、5 处未找到。

## 验证

已使用 Node **22.24.0** 两次生成档案，结果逐字节一致；官方 helper 与下载的 starter 文件逐字节一致。档案 927,991 字节，低于 1.5 MiB 上限。

实际浏览器检查覆盖 24 次发现、双图标记、键盘发现、误点扣时、暂停、提示次数、同步放大镜、音效、刷新恢复、三岛通关、超时后的悠游续玩，以及 768 像素宽度下双图保持并排。加载本地静态资源后断网继续完成游玩，游戏过程中新增请求为 **0**，外部请求为 **0**，页面错误为 **0**。逐像素对比确认每处差异确实可见，且可点击范围覆盖变化。

本环境的受管理 Chromium 禁止导航至 `file://`；这里的实机检查通过仅监听回环地址的临时静态服务器进行。游戏代码专门使用普通本地脚本和相对资源路径，未依赖 HTTP 功能，但本环境无法实测双击本地文件这一浏览器入口。

开发检查脚本需要安装 Playwright、sharp 和 Chromium。它们不属于游戏或 `main.ts` 的依赖，不会复制到提交输出，也不会在玩家浏览器中加载。

## 原创与许可

游戏名称、三座岛屿的构图与全部矢量美术、故事文案、界面、差异设计及合成音效均为本次制作原创。没有使用商业游戏素材或外部插画，没有使用游戏引擎。字体使用浏览器系统字体。

原创代码与美术采用 MIT 许可。官方 `vendor/makefun-game.ts` 保留原样。

参赛准备和仓库锚点见 [SUBMISSION.md](SUBMISSION.md)。钱包私钥独立保存在仓库外，不在任何源码或交付压缩包中。
