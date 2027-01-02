# 海滨假日 · Seaside Holiday

给 DeepSeek Harness Web UI 的晴日海岸正太主题：亮暗两套海边背景、Q 版正太小男孩大头贴，以及可拖动的内置桌宠。

作者：Hui2759 · 仓库：<https://github.com/Hui2759/dsh-seaside-holiday>

![海滨假日浅色模式](docs/screenshots/light.webp)
![海滨假日暗色模式](docs/screenshots/dark.webp)

## 内容

- **海边背景**：浅色模式是晴日海滩，深色模式是夜色泳池派对；两套背景各自有独立遮罩，保证界面可读。
- **大头贴**：侧栏品牌位换成主题大头图标，侧栏面板底部还有一只从面板里探出头来的 Q 版正太小男孩角色。
- **自带桌宠**：Q 版正太小男孩桌宠浮在主界面左下角，会轻微摇晃、单击打招呼、可拖动；位置会记住。主题设置里可关闭它，也可一键放回默认位置。
- **海边玻璃面板**：侧栏、主面板、输入框使用半透明海雾玻璃与珊瑚色主按钮；消息、代码块、滚动条、选中文本都换成海蓝／沙白配色。
- **适配亮暗主题**：跟随 DSH 的亮色／暗色切换，不覆盖系统语义色。
- **与岛屿布局协作**：在 `dsh-islands-ui` 的悬浮岛屿布局下正常显示（当前开发环境）；无岛屿布局有基础回退样式。

## 安装

> 已在本机 DSH `0.2.2-rc.5`（官方 Desktop profile，经 `plugin_manager` 安装）的 Web GUI 中实机验证；`package.json` 的 `engines.dsh` 声明为 `>=0.2.2-rc.5 <0.3.0-0`。独立 Web profile 未单独重测。

皮肤市场上架后可直接搜索 **海滨假日** 安装。手动安装：

- **Web**：`dsh plugin --profile web add 'github:Hui2759/dsh-seaside-holiday'`（需要固定版本时换成完整 commit）。
- **官方 Desktop**：打开「插件 → 添加插件」，填入 `github:Hui2759/dsh-seaside-holiday` 或皮肤市场给出的固定目标；不要执行 Web profile 的 `dsh plugin --profile desktop`。
- **本地目录**：在「添加插件」里填入本目录的绝对路径，或由 Agent 用 `plugin_manager` 安装本目录。

安装后启用 **海滨假日** 插件，重新打开 DSH。它不需要 skin-center，也不依赖 `dsh-skin-market` 的运行。

## 使用

启用插件即生效。可以在 **设置 → 海滨假日** 中：

- 关闭／开启主题桌宠
- 关闭／开启大头贴与主题头像
- 把被拖走的桌宠放回默认位置

桌宠：单击会换一句台词语，按住拖动可换位置；位置写在本机浏览器存储里。

## 素材与许可

- 主题代码：MIT，见 `LICENSE`。
- 角色和背景美术来自用户提供的三张插画，另行说明，见 `NOTICE.md`。AI 生成素材的商业分发权利需要自行确认；本包不对美术素材授予 MIT 许可。
- 设计参考了 DSH 皮肤市场中鲸鱼娘主题的常见表达（大立绘、侧栏 Q 版、内置装饰和桌宠），没有复制它们的代码或素材。

## 开发

不需要构建步骤：Host 端 `index.js` 只注册同源只读资源路由；浏览器端 `client.js` 是单文件模块，样式在 `lib/theme.css`，图片在 `assets/`。

`build_assets.py` 记录了如何从原始素材生成换色/裁切后的图片；运行前需确保原始素材目录存在。
