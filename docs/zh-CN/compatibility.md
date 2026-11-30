# Muse Frame 0.7.0 兼容性

| 使用方式 | 状态 |
| --- | --- |
| Mac 安装包 | Apple 芯片 arm64。需要 macOS 12 或更高版本。App 采用临时签名，尚未经过 Apple 公证。暂未提供 Intel Mac 安装包。 |
| Windows 安装包 | x64，安装到当前用户。安装程序和启动器均未签名。[Windows Server 2025 x64 自动检查](https://github.com/KaneGong/muse-frame/actions/workflows/checks.yml?query=branch%3Arelease%2Freference-extraction-0.7.0)覆盖安装、启动、图片读取与迁移。尚未人工核对桌面首次启动提示和系统文件夹选择窗口。 |
| 浏览器工作区 | 安装版启动器打开系统默认浏览器，本机服务通过回环地址供单用户使用。布局和图库交互可能随浏览器而异。 |
| 源码 WebUI | 使用与安装包运行环境一致的 Python 3.14。见[源码启动说明](quick-start.md#本地-webui-源码版)。 |

- **语言。** 简体中文和英文共用工作区。用户填写的内容保持原文，部分平台诊断、内置提示词和图库文字采用来源语言。
- **平台。** Lovart、LibTV 和方舟需要自己的账号及可用额度。可用模型和参数由平台目录决定。平台连接、提交前核对和付费出图是不同操作。模型可用性、身份一致性与成片表现可能变化。
- **本地资料。** 升级前保留备份。工作台复制支持的工作区数据，账号凭据保留在原资料目录。提交状态不确定时，先查看任务历史再决定是否重新提交。
- **在线图库。** 可用性和下载速度取决于源站。使用时请遵循[素材说明](../../ASSET_LICENSES.md)及各来源条款。

[快速开始](quick-start.md) · [发布说明](../../RELEASE_NOTES.md) · [0.4.0-beta.2 Mac 版](https://github.com/KaneGong/muse-frame/releases/tag/v0.4.0-beta.2)
