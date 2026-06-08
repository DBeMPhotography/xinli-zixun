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

---

## Step 2: 创建知识库

1. 左侧菜单 → 知识库 → 创建知识库
2. 名称：`房树人 HTP 分析资料`
3. 上传你的电子资料（支持 PDF、Word、TXT）
4. 索引方式：选择 "高质量"（使用 Embedding 模型自动切片）
5. 等待索引完成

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
- 变量名：`htp_image`
- 类型：`图片 (Image)`
- 允许用户上传图片

#### Agent 1: 视觉描述
- 节点类型：LLM
- 模型：选择 Kimi (moonshot-v1-8k 或更高)
- 提示词：从 `prompts/agent-01-visual-description.txt` 复制粘贴
- 输入变量：`htp_image`（图片）
- 输出变量：`visual_description`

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
- 输入变量：
  - `feature_list`（引用上一步输出）
  - 知识库检索：关联 "房树人 HTP 分析资料" 知识库，检索查询使用 `feature_list` 内容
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
- 输出变量：`final_report`
- 以 Markdown 格式返回给前端

---

## Step 5: 发布 API

1. 点击右上角 "发布" → "运行"
2. 进入应用概览页
3. 点击 "API 访问"
4. 生成 API Key（复制保存，前端需要用到）
5. 复制 API Endpoint URL

---

## Step 6: 测试 Workflow

1. 在 Dify 的 "探索" 或 "运行" 页面，直接上传一张房树人测试图片
2. 观察 Workflow 执行过程和最终输出
3. 检查输出格式是否符合预期（Markdown 报告）

---

## 故障排查

| 问题 | 可能原因 | 解决 |
|------|----------|------|
| 模型返回超时 | 图片太大或模型响应慢 | 缩小图片尺寸（建议不超过 2MB），或在节点设置中增加超时时间 |
| 知识库检索为空 | 资料未索引完成或查询不匹配 | 检查知识库索引状态，尝试调整检索 Top-K 值 |
| 输出格式混乱 | 提示词中的格式约束不够强 | 在提示词中增加 "必须严格按照以下格式输出" 等强制指令 |
| Workflow 中断 | 某节点输出为空或异常 | 检查上游节点的输出变量是否正确传递 |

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
