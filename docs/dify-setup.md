# Dify 配置步骤指南

## 前提
- Dify 已通过 `scripts/deploy-dify.ps1` 部署并运行
- 已注册 Dify 管理员账号
- 已获取 Moonshot AI (Kimi) 的 API Key

---

## Step 1: 配置模型供应商

1. 登录 Dify (http://localhost)
2. 右上角头像 → 设置 → 模型供应商
3. 找到 "Moonshot AI"，点击 "配置"
4. 填入 API Key（从 Moonshot 官网获取）
5. 保存

> **注意**：由于 Agent 1 需要理解图片内容，必须使用支持视觉（Vision）的模型。在 Kimi 中，请选择支持图片输入的模型版本（如 `moonshot-v1-8k-vision` 或更新版本）。Agent 2~5 处理的是文本，可使用任意文本模型。

---

## Step 2: 创建知识库

1. 左侧菜单 → 知识库 → 创建知识库
2. 名称：`房树人 HTP 分析资料`
3. 上传你的电子资料（支持 PDF、Word、TXT）
4. 索引方式：选择 "高质量"（使用 Embedding 模型自动切片）
5. 等待索引完成

> **提示**：Dify 对上传图片的大小和格式有限制。建议图片不超过 2MB，格式为 JPG 或 PNG。如图片过大，可在前端或上传前压缩。

---

## Step 3: 创建 Workflow 应用

1. 左侧菜单 → 工作室 → 创建空白应用
2. 应用名称：`房树人分析助手`
3. 应用类型：选择 "工作流编排 (Workflow)"
4. 进入编排界面

---

## Step 4: 搭建五阶段 Workflow

### 4.1 整体结构

在画布中依次添加以下节点，并按顺序连接：

```
[开始] → [Agent 1: 视觉描述] → [Agent 2: 特征提取]
  → [Agent 3: 分项分析] → [Agent 4: 综合报告]
  → [Agent 5: 审核] → [结束]
```

### 4.2 各节点配置

#### 开始节点
- 变量名：`htp_image` ⚠️ **必须与前端 `inputs` 中的字段名完全一致**
- 类型：**`单文件 (File)`** — 前端通过 Dify 文件上传 API (`POST /v1/files/upload`) 上传图片后，传递文件 ID 引用
- 支持的文件类型：勾选 `图片 (Image)` — JPG、PNG、GIF、WEBP、SVG

> **为什么是 File 而不是 Text？**
>
> 如果选 Text，模型收到的是 Base64 文本字符串，视觉模型无法"看到"图片。选 File 类型后 Dify 会将图片以正确的格式传递给 LLM 节点，视觉模型才能识别画面内容。
>
> **前端的工作流程：**
> 1. 前端调用 `POST /v1/files/upload`（multipart/form-data），上传原始图片文件
> 2. 获取返回的 `file_id`
> 3. 调用 `POST /v1/workflows/run`，在 `inputs.htp_image` 中传入：
>    ```json
>    {
>      "type": "image",
>      "transfer_method": "local_file",
>      "upload_file_id": "<步骤2获取的file_id>"
>    }
>    ```

#### Agent 1: 视觉描述
- 节点类型：LLM
- 模型：选择 Kimi (moonshot-v1-8k 或更高)
- 提示词：从 `prompts/agent-01-visual-description.txt` 复制粘贴
- 输入变量：`htp_image`（图片）
- 输出变量：`visual_description`

**通用 LLM 节点配置建议（适用于 Agent 1~5）：**
- **系统提示词**：留空或写 "你是一个专业的分析助手"
- **用户提示词**：将从 `prompts/` 目录复制的提示词内容粘贴到这里
- **温度 (Temperature)**：Agent 1~2 建议 0.3~0.5（保证结构化输出稳定）；Agent 3~5 建议 0.5~0.7（允许一定的分析灵活性）
- **最大 Token**：建议 4096（房树人分析文本较长，避免截断）
- **超时**：建议 120 秒（图片分析耗时较长）

> **重要**：将提示词粘贴到 Dify 后，需要将提示词中引用的上游变量替换为 Dify 变量语法。例如：
> - Agent 2 的提示词中提到的 "视觉描述" 需要替换为 `{{#agent1节点ID#visual_description}}`
> - 具体语法请参考 Dify 官方文档，通常格式为 `{{#节点名称#输出变量名}}`

#### Agent 2: 特征提取
- 节点类型：LLM
- 模型：Kimi
- 提示词：从 `prompts/agent-02-feature-extraction.txt` 复制粘贴
- 输入变量：`visual_description`（引用上一步输出）
- 输出变量：`feature_list`

#### Agent 3: 分项分析
- 节点类型：LLM
- 模型：Kimi
- 提示词：从 `prompts/agent-03-item-analysis.txt` 复制粘贴
- **前置节点**：在 Agent 3 之前，添加一个 "知识检索" 节点：
  - 知识库：选择 "房树人 HTP 分析资料"
  - 检索模式：相似度检索
  - 查询内容：引用 `feature_list`（`{{#agent2节点ID#feature_list}}`）
  - Top-K：建议 5
- 输入变量：
  - `feature_list`（引用 Agent 2 输出）
  - `knowledge_context`（引用知识检索节点输出）
- 输出变量：`item_analysis`

#### Agent 4: 综合报告
- 节点类型：LLM
- 模型：Kimi
- 提示词：从 `prompts/agent-04-comprehensive-report.txt` 复制粘贴
- 输入变量：`item_analysis`
- 输出变量：`report`

#### Agent 5: 审核
- 节点类型：LLM
- 模型：Kimi
- 提示词：从 `prompts/agent-05-review.txt` 复制粘贴
- 输入变量：
  - `feature_list`
  - `report`
- 输出变量：`final_report`

#### 结束节点
- 输出变量名：`final_report` ⚠️ **变量名必须与前端 `app.js` 中 `extractReportFromOutputs` 函数预期的字段名匹配**
- 变量值：选择 Agent 5（审核）的输出变量（即 Agent 5 的 `final_report`）
- 以 Markdown 格式返回给前端

> ⚠️ **常见配置错误**：如果结束节点没有添加输出变量，或者变量名不匹配（如配置了 `output` 而前端期望 `final_report`），前端将提示"未能获取到分析报告"。
>
> **验证方法**：
> 1. 在 Dify Workflow 编辑器中，点击"结束"节点
> 2. 确认"输出变量"区域至少有一个变量
> 3. 变量名建议使用 `final_report`（前端优先查找此字段）
> 4. 运行 `.\scripts\test-dify-api.ps1 -ApiUrl "你的API地址" -ApiKey "你的Key"` 诊断脚本，查看实际 outputs 字段名

---

## Step 5: 发布 API

1. 点击右上角 "发布" → "运行"
2. 进入应用概览页
3. 点击 "API 访问"
4. 生成 API Key（复制保存，前端需要用到）
5. 复制 API Endpoint URL

---

## Step 6: 配置前端

1. 打开 `frontend/index.html`
2. 在 "Dify API 地址" 输入框中填入 Step 5 复制的 API Endpoint URL
3. 在 "API Key" 输入框中填入 Step 5 生成的 API Key
4. 保存后，用浏览器打开 `frontend/index.html` 即可使用

> 提示：如果直接双击打开遇到 CORS 问题，推荐使用 VS Code Live Server 或 `npx serve frontend` 启动。

---

## Step 7: 验证 Dify 配置

### 7.1 使用诊断脚本（推荐）
```powershell
.\scripts\test-dify-api.ps1 -ApiUrl "http://localhost/v1/workflows/run" -ApiKey "app-xxxx"
```
该脚本会自动检查：
- Dify 服务是否在线
- API Key 是否有效
- Workflow 执行状态
- **outputs 字段名是否正确**（是否包含 `final_report`）
- **是否包含 `<think>` 思考标签**

### 7.2 在 Dify 中手动测试
1. 在 Dify 的 "探索" 或 "运行" 页面，直接上传一张房树人测试图片
2. 观察 Workflow 执行过程和最终输出
3. 检查输出格式是否符合预期（Markdown 报告）

### 7.3 前端调试面板
打开 `frontend/index.html`，点击页面底部的 "🔧 调试面板"，可以看到：
- 图片传输信息（文件名、大小、Base64 长度）
- API 请求体结构
- 所有 SSE 事件的类型
- `workflow_finished` 中的 outputs 字段列表
- 报告提取和 `<think>` 过滤过程

---

## 故障排查

| 问题 | 可能原因 | 解决 |
|------|----------|------|
| **前端提示"未能获取到分析报告"** | ① 结束节点未配置输出变量 ② 输出变量名与前端不匹配 ③ 开始节点输入变量名不匹配 ④ 开始节点类型不是"File" | **优先运行诊断脚本**：`powershell .\scripts\test-dify-api.ps1`。检查：① 结束节点是否添加了输出变量 ② 变量名是否为 `final_report` ③ 开始节点变量名是否为 `htp_image`，类型是否为"单文件(File)"
| 模型输出包含冗长思考过程 | Kimi K2 等模型会在 `<think>` 标签中输出推理过程 | 前端已内置 `<think>` 标签过滤（`app.js` 中的 `stripThinkTags` 函数）。也可在提示词中加"禁止输出思考过程，直接输出最终结果" |
| 模型返回超时 | 图片太大或模型响应慢 | 缩小图片尺寸（建议不超过 2MB），或在节点设置中增加超时时间 |
| 知识库检索为空 | 资料未索引完成或查询不匹配 | 检查知识库索引状态，尝试调整检索 Top-K 值 |
| 输出格式混乱 | 提示词中的格式约束不够强 | 在提示词中增加 "必须严格按照以下格式输出" 等强制指令 |
| Workflow 中断 | 某节点输出为空或异常 | 检查上游节点的输出变量是否正确传递。在 Dify 中，点击 Workflow 运行后各节点下方的 "查看日志" 或眼睛图标，查看每个节点的实际输入输出。 |
| **前端图片未正确传递到后端** | ① 文件上传 API 失败 ② inputs 字段名不匹配 ③ 开始节点类型不是 File | 打开前端调试面板（点击"🔧 调试面板"），查看：① "文件上传成功"日志中是否有 `fileId` ② "启动 Workflow"日志中 `inputsKeys` 是否为 `["htp_image"]` ③ `transferMethod` 是否为 `local_file` |

---

## 附录：端到端验证清单

### 准备工作
- [ ] Dify 已部署并运行
- [ ] Kimi API Key 已配置
- [ ] 知识库已创建并索引完成
- [ ] Workflow 已搭建并发布 API
- [ ] 前端 `api-url` 和 `api-key` 已填入

### 测试用例 1：正常流程
1. 准备一张清晰的房树人图片（可用 `tests/sample-htp/` 中的样例）。
2. 在前端上传图片，点击"开始分析"。
3. 验证：
   - [ ] 进度条正常推进，显示 Agent 1~5 的进度
   - [ ] 最终报告以 Markdown 格式正确渲染
   - [ ] 报告包含：整体印象、房子分析、树分析、人物分析、综合分析、建议
   - [ ] 报告末尾包含免责声明

### 测试用例 2：错误处理
1. 上传一张非图片文件（如 PDF）。
2. 验证：
   - [ ] 前端拦截并提示"仅支持 JPG、PNG 格式的图片"
   - [ ] 分析按钮保持禁用状态

### 测试用例 3：大文件处理
1. 上传一张超过 10MB 的图片。
2. 验证：
   - [ ] 前端拦截并提示"图片大小不能超过 10MB"

### 测试用例 4：API 异常
1. 填入错误的 API Key。
2. 上传图片并分析。
3. 验证：
   - [ ] 前端显示 API 请求失败的错误信息

### 输出质量检查（人工判断）
- [ ] Agent 1 输出：是否只描述画面，不做心理解读？
- [ ] Agent 2 输出：是否以表格形式提取了关键特征？
- [ ] Agent 3 输出：是否使用了"可能""通常"等谨慎措辞？
- [ ] Agent 4 输出：报告结构是否完整？综合分析是否有深度？
- [ ] Agent 5 输出：是否发现了一致性/完整性问题（如有）？
