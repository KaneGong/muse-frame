# Muse Frame · Agent 拍摄与参考图

插件支持两种请求。要做拍摄计划，可以在对话中编排 1 至 12 个镜头，再把 JSON 导入工作台。要准备参考图，可以让 Agent 针对照片和用途写提取提示词。照片、平台选择、生成确认和图库保存在 Muse Frame 桌面端完成。

例如，对 Agent 说「我要把一个坐在楼梯上看书的人放进咖啡馆。请写姿态提取提示词，双手留空，保留重心，去掉楼梯」。把返回的提示词用于桌面首页的「提取姿态参考图」，选择一张人物照并核对生成条件。生成后点「存为姿态参考」，再给新拍摄选择咖啡馆环境。服装和环境参考图有各自的提取与保存入口。

## Codex

从项目插件源安装 0.7.0，然后在新对话调用 Muse Frame。

```sh
codex plugin marketplace add KaneGong/muse-frame --ref v0.7.0
codex plugin add muse-frame@muse-frame-studio
```

## DeepSeek Harness

在「插件 → 发现」启用自定义插件市场、添加下方项目索引，搜索 **Muse Frame**，选择 0.7.0 并安装、启用。此索引由项目维护。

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

0.7.0 的公开 npm 包已在新的 DSH Web 环境验证安装。两份社区目录分别处理这次更新。[npm 0.7.0](https://www.npmjs.com/package/muse-frame-shot-planner/v/0.7.0) · [Awesome DSH Plugin 更新](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20009) · [DSH 社区目录更新](https://github.com/majiayu000/dsh-plugin-registry/issues/160)

## 导入镜头计划

在对话中调整取景、光线和服装连贯性后，保存 Agent 给出的 JSON 文件或复制完整 JSON。打开桌面首页「导入 Agent 拍摄计划」，预览后点「建立独立拍摄」。在新拍摄中选择参考图，并核对生成数量及平台费用。其他可加载同一技能格式的 Agent 可读取 [shot-planner](../plugins/muse-frame/skills/shot-planner/SKILL.md)。

## English

Use the Codex marketplace commands above, or install the standalone archive in DeepSeek Harness. In DSH Desktop, open **Plugins → Discover**, enable custom plugin markets if needed, add the project index above, search for Muse Frame and enable version 0.7.0. The npm command above installs the verified [0.7.0 package](https://www.npmjs.com/package/muse-frame-shot-planner/v/0.7.0). The two community update requests are linked above.

Ask for a portrait shot list to review and import, or request a reference extraction prompt. For example, ask for an empty-handed pose drawing of a sitter while removing their book and the stairs. Open **Extract a pose reference** in Muse Frame, choose the photo, review the prompt and model, then confirm. Save the result to the pose gallery and select a new environment in your shoot. Outfit boards and empty environments follow the same process. The desktop handles image generation and gallery writes. ChatGPT public directory submission remains on hold.
