# 房树人（HTP）AI 辅助分析工具

辅助心理咨询师分析"房树人"投射测验图片的 AI 工具。

## 快速开始

### 1. 部署 Dify 后端
```powershell
.\scripts\deploy-dify.ps1
```
等待服务启动后访问 http://localhost 完成初始化设置。

### 2. 配置 Kimi 2.6 API
在 Dify 设置中添加 Moonshot AI (Kimi) 的 API Key。

### 3. 上传知识库资料
将房树人分析相关的电子资料上传到 Dify 知识库。

### 4. 搭建 Workflow
按照 `docs/dify-setup.md` 的步骤，在 Dify 中搭建五阶段 Agent 工作流。

### 5. 运行前端
直接双击打开 `frontend/index.html`，或部署到任意静态服务器。
> 提示：推荐使用 VS Code Live Server 或 `npx serve frontend` 启动，避免 `file://` 协议的 CORS 限制。

## 项目结构
- `frontend/` — 极简前端网页
- `prompts/` — 各 Agent 的提示词文件
- `scripts/` — 部署脚本
- `docs/` — 配置文档
- `tests/` — 测试用例与样例图片

## 技术栈
- Dify (Docker) — AI 编排与 RAG
- Kimi 2.6 (Moonshot AI) — 大语言模型
- HTML5 + JavaScript — 前端

## 版本说明
- 当前适配 Dify 最新主分支（持续更新中）
- 如遇到 UI 差异，请参考 Dify 官方文档: https://docs.dify.ai
