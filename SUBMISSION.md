# make.fun 参赛准备

比赛：`best-spot-the-difference-game-20261216-0400`  
游戏标题：`微光邮屿 · GLOWPOST ISLES`  
截止：2026-12-17 12:00 北京时间（04:00 UTC）

本仓库在本次制作会话中先通过官方 kit 的 init 初始化，随后才写游戏代码。未改写历史。

```text
makefun anchor 80e5001328852f871ac5d98069413cbf21ee7f17 round 34869887
```

根提交只含官方生成的 `.makefun/freshness.json`，其后为官方 init 生成的 MIT LICENSE 提交，再其后为原创游戏提交。

初始化所用钱包公钥：`DsHYRgP1i3RUk2XpjqxKGWKmu89xWjeiaXdRMaoyuA35`。私钥文件保存在仓库外 `/workspace/private/makefun-wallet.json`，权限 0600。它不在仓库、源码包、游戏、截图或档案中。应单独备份此文件，参赛签名和领奖需要它。

## 当前状态

游戏、截图、确定性的档案入口及新建仓库锚点已完成，浏览器功能检查与 Node 22 检查已通过。**尚未上传参赛，尚未创建或连接 make.fun 账户。**

用户已明确授权导出本次制作记录并用于参赛。官方 kit 此前没有找到可读取的本地会话记录，Codex 云端日志接口也曾返回 401；尚未成功生成 `transcripts.tar.gz`。GitHub 的 `origin` 供源码发布与云任务匹配使用，不能生成或补回过去的制作记录。未伪造会话、用量或转录档案。

应先用 kit 导出真实会话，在本地检查待上传记录与所需脱敏，再将钱包连接到用户的 make.fun 账号，检查后提交。不应将此成品称为“已参赛”，直到收到网站的提交回执。源码还包含 GitHub 仓库入口所需的 README 徽章和 `.makefun/owner.json` 公钥归属文件；私钥始终位于仓库外。

## 后续命令模板

`KIT` 为官方 kit 解压后的目录，`WALLET` 为仓库外的钱包文件，`TRANSCRIPTS` 为官方 kit 导出的真实制作记录。先按官方 `RULES.txt` 与 `makefun.mjs help bundle` 完整准备 run record、会话与所需的 gap 声明，不可用手写摘要冒充记录。

```sh
node "$KIT/cli/makefun.mjs" login --keypair "$WALLET" --origin https://make.fun
node "$KIT/cli/makefun.mjs" check --kit "$KIT" --repo . --transcripts "$TRANSCRIPTS"
node "$KIT/cli/makefun.mjs" submit \
  --competition best-spot-the-difference-game-20261216-0400 \
  --source . --commit "$(git rev-parse HEAD)" \
  --title "微光邮屿 · GLOWPOST ISLES" \
  --bundle "$TRANSCRIPTS" --keypair "$WALLET"
```

本地功能检查不是网站成绩。只有网站会执行转录档案门槛检查、最终有效性评测和 AI 排名。
