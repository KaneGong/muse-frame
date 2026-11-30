# Muse Frame · Agent 拍摄与参考图

0.7.0 的对话插件支持两种请求。要做拍摄计划，可以在对话中编排 1 至 12 个镜头，再把 JSON 导入工作台。要准备参考图，可以让 Agent 针对照片和用途写提取提示词。照片、平台选择、生成确认和图库保存在 Muse Frame 桌面端完成。

## DSH 内置工作台 · 插件 0.8.0

在 DSH 的「插件 → 发现」中搜索 **Muse Frame**，选中 **0.8.0** 并安装、启用。可搜索到哪些条目由该 DSH 已添加的索引决定。若所用公共目录仍显示旧版，可以从「安装第三方插件」粘贴[公开插件安装包](https://github.com/KaneGong/muse-frame/releases/download/dsh-v0.8.0/muse-frame-shot-planner-0.8.0.tgz)的链接。也可使用下方 Muse Frame 项目索引。

启用后，打开 DSH 侧栏的 **Muse Frame**。侧栏折叠时在「更多」找这个入口。公开发行的插件安装包内含工作台。首次打开会校验并展开运行文件。从 Git 源码安装时，插件会自动从项目发行页获取同一份文件。工作台使用 DSH Desktop 自带的 Python 环境。下次启动可直接使用缓存。

从面板首页打开「绘图平台」，按个人账号接通 Lovart、LibTV 或火山方舟中的一个。在首页选择「提取服装参考图」「提取姿态参考图」或「提取环境参考图」，选照片，核对提示词、模型和用量，确认生成。选中结果后点「存为服装参考」「存为姿态参考」或「存为环境参考」。保存的内容在相应图库的「本机素材」里。图库在这台机器的 DSH 数据目录中，独立于已有 MF 桌面工作区。

**English.** In the 0.8.0 DSH plugin, open **Muse Frame** in the DSH sidebar or **More**. The published plugin archive includes the studio. First launch verifies and unpacks it. Git-source installations fetch the same verified release automatically. Connect a drawing platform, choose an extraction on Home, upload a photo, review the model and usage, then generate and save to the corresponding local gallery. The panel uses the Python runtime bundled with DSH Desktop.

## 第一次从 DSH 使用 0.7.0

安装 `muse-frame-shot-planner@0.7.0` 后，在 DSH **新会话**里即可请 `shot-planner` 写镜头计划或提取提示词。看到插件页显示「运行中」，说明这项对话技能已启用。上传照片、连接绘图平台与保存图片使用单独的 Muse Frame 本机工作台。

1. **打开工作台。** 已安装的用户从 Mac「应用程序」或 Windows 开始菜单启动 **Muse Frame**。它会打开默认浏览器。新用户先下载 [Muse Frame 0.7.0 桌面安装包](https://github.com/KaneGong/muse-frame/releases/tag/v0.7.0)，Apple 芯片 Mac 选 DMG，Windows x64 选 Setup.exe。启动器打开的页面就是操作台。关掉页面后可以再次启动 Muse Frame 打开它。[安装步骤](zh-CN/quick-start.md)
2. **接通一个绘图平台。** 在工作首页点「绘图平台」。使用 **Lovart** 或 **LibTV** 时，选择平台，点「平台授权」，在平台页面完成授权后返回，点「连接／刷新目录」。使用 **火山方舟** 时，在工作台的「方舟 API Key」框输入自己的密钥，点「应用 Key 并连接」。模型目录出现后，选择支持本次任务的模型。账号授权和密钥输入均在平台页面或本机工作台完成。
3. **生成并保存一张参考图。** 在工作首页点「提取服装参考图」「提取姿态参考图」或「提取环境参考图」，选择本地照片。可沿用内置提示词，也可换成 DSH 为这张照片写的提示词。核对参考图、模型和预计用量后确认生成，再从结果里选图，点「存为服装参考」「存为姿态参考」或「存为环境参考」。下次拍摄时从对应图库选用。

例如，对 Agent 说「我要把一个坐在楼梯上看书的人放进咖啡馆。请写姿态提取提示词，双手留空，保留重心，去掉楼梯」。把返回的提示词用于桌面首页的「提取姿态参考图」，选择一张人物照并核对生成条件。生成后点「存为姿态参考」，再给新拍摄选择咖啡馆环境。服装和环境参考图有各自的提取与保存入口。

## Codex

从项目插件源安装 0.7.0，然后在新对话调用 Muse Frame。

```sh
codex plugin marketplace add KaneGong/muse-frame --ref v0.7.0
codex plugin add muse-frame@muse-frame-studio
```

## DeepSeek Harness

在「插件」启用自定义插件索引，从「发现」添加下方索引，搜索 **Muse Frame**。0.8.0 提供 DSH 内置工作台，0.7.0 提供对话技能。此索引由项目维护。

```text
https://raw.githubusercontent.com/KaneGong/muse-frame/main/plugins/dsh-index.json
```

也可以在「安装第三方插件」填写以下独立插件包地址，或在命令行运行：

```sh
dsh plugin --profile web add https://github.com/KaneGong/muse-frame/releases/download/v0.7.0/muse-frame-shot-planner-0.7.0.tgz
```

也可在 DSH 桌面「安装第三方插件」输入 `muse-frame-shot-planner@0.7.0`，安装后选择「立即启用」。在 DSH Web 运行：

```sh
dsh plugin --profile web add muse-frame-shot-planner@0.7.0
```

0.7.0 的公开 npm 包已在新的 DSH Web 环境验证安装。两份社区目录分别处理这次更新。[npm 0.7.0](https://www.npmjs.com/package/muse-frame-shot-planner/v/0.7.0) · [Awesome DSH Plugin 更新](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20009) · [DSH 社区目录更新](https://github.com/majiayu000/dsh-plugin-registry/issues/162)

## 导入镜头计划

在对话中调整取景、光线和服装连贯性后，保存 Agent 给出的 JSON 文件或复制完整 JSON。打开桌面首页「导入 Agent 拍摄计划」，预览后点「建立独立拍摄」。在新拍摄中选择参考图，并核对生成数量及平台费用。其他可加载同一技能格式的 Agent 可读取 [shot-planner](../plugins/muse-frame/skills/shot-planner/SKILL.md)。

## English

Use the Codex marketplace commands above, or install the standalone archive in DeepSeek Harness. In DSH Desktop, open **Plugins → Discover**, enable custom plugin markets if needed, add the project index above, search for Muse Frame and enable version 0.7.0. The npm command above installs the verified [0.7.0 package](https://www.npmjs.com/package/muse-frame-shot-planner/v/0.7.0). The two community update requests are linked above.

**First use from DSH.** Enabling the plugin makes the `shot-planner` skill available in a new chat. To work with images, launch **Muse Frame** from Applications on Mac or the Windows Start menu. First-time users can download the [0.7.0 desktop installer](https://github.com/KaneGong/muse-frame/releases/tag/v0.7.0) for Apple silicon or Windows x64. The launcher opens the studio in your default browser. [Desktop setup](en/quick-start.md)

On the studio home screen, open **Generation platform** and choose one provider. For **Lovart** or **LibTV**, select **Authorize platform**, finish the provider login, then choose **Connect / refresh**. For **Volcengine Ark**, enter your API key in the studio and choose **Apply key and connect**. Select a compatible model from the catalog and review the generation before submitting. After it completes, choose a result and save it to the matching gallery.

Ask for a portrait shot list to review and import, or request a reference extraction prompt. For example, ask for an empty-handed pose drawing of a sitter while removing their book and the stairs. Open **Extract a pose reference** in Muse Frame, choose the photo, review the prompt and model, then confirm. Save the result to the pose gallery and select a new environment in your shoot. Outfit boards and empty environments follow the same process. The desktop handles image generation and gallery writes. ChatGPT public directory submission remains on hold.
