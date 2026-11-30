# Muse Frame 0.7.0

从首页选择一种参考图，上传一张人物照片，核对提示词和模型后确认生成。

- **服装**提取同一套穿搭的七镜头展示板，保留服装款式、长度、材质和原有配饰。
- **姿态**提取白底、空手的素体线稿，保留姿势和必要支撑，清理手持物、楼梯及扶手等背景。
- **环境**移除人物和随身物品，依照原有家具、光线和透视补全遮挡区域。

在结果下方点「存为…参考」，即可在其他拍摄中从对应图库选用。Agent 插件可起草三类提取提示词，也可继续编排可导入的镜头计划。图像生成与保存由使用者在桌面工作台确认。

## English

Upload one portrait from Home. Choose **Extract an outfit reference**, **Extract a pose reference**, or **Extract an environment reference**. Review the prompt and model, then confirm. Save an outfit board, an empty-handed mannequin drawing or an empty scene to its matching local gallery for reuse across shoots.

The agent plugin drafts reference extraction prompts and importable shot lists. The desktop studio handles the photo, provider submission and local gallery. [Plugin installation and examples](https://github.com/KaneGong/muse-frame/blob/v0.7.0/docs/agent-plugins.md)

Apple Silicon Macs require macOS 12 or later. The Mac app is ad-hoc signed and unnotarized. Windows x64 Setup is unsigned. Source, file manifest and SHA-256 checksums accompany the installers.
