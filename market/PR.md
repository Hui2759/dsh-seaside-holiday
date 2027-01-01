# 皮肤市场投稿材料

目标仓库：`https://github.com/kingOfSoySauce/dsh-skin-market`
目标文件：`registry/skins/Hui2759__dsh-seaside-holiday.yml`（文件名与 `market/Hui2759__dsh-seaside-holiday.yml` 一致）

## PR 标题

```text
feat(registry): add 海滨假日
```

## PR 正文

```markdown
## 新皮肤

- 名称：海滨假日 / Seaside Holiday
- 仓库：https://github.com/Hui2759/dsh-seaside-holiday
- 包：`dsh-seaside-holiday@1.0.0`
- 类别：`skin`（内置可拖动桌宠、侧栏大头贴和首页假日明信片）
- 预览图：仓库内 `docs/screenshots/light.webp`、`docs/screenshots/dark.webp`（README 与 `screenshots.json` 均有引用）
- 许可：代码 MIT，美术素材来自作者提供的图片，单独见 `NOTICE.md`

## 说明

- 只新增 `registry/skins/Hui2759__dsh-seaside-holiday.yml`，没有改动 `data/catalog.json`、`data/catalog-copy.json` 或其他条目。
- 本机在 DSH 0.2.2-rc.5 官方 Desktop profile（经 `plugin_manager` 安装）的 Web GUI 中实机验证浅色/深色、桌宠点击/拖动/重置、设置开关与刷新持久化；`package.json` 的 `engines.dsh` 声明范围为 `>=0.2.2-rc.5 <0.3.0-0`。独立 Web profile 未单独重测。
- 这是主题投稿，不宣称 DSH 官方、安全团队或市场背书。
```

## 提交步骤（有 GitHub 权限时）

1. Fork `kingOfSoySauce/dsh-skin-market`。
2. 新建分支，例如 `skin/hui2759-seaside-holiday`。
3. 只把 `market/Hui2759__dsh-seaside-holiday.yml` 复制到 `registry/skins/Hui2759__dsh-seaside-holiday.yml`。
4. 在目标仓库根目录运行 `npm run registry:check`。
5. 提交并创建 PR，标题和正文使用上面的内容。CI 会从 `https://github.com/Hui2759/dsh-seaside-holiday` 读取 package、patch、预览图和兼容范围。

> 注意：创建 PR 前，需要先有公开仓库 `https://github.com/Hui2759/dsh-seaside-holiday`，并把本主题包内容上传到该仓库的默认分支。没有权限时，不要把本模板当成已经发布的条目。
