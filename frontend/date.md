[10:20:07] --- 第一步：上传文件 ---

[10:20:07] 上传文件到 Dify
{
  "uploadUrl": "http://localhost/v1/files/upload",
  "fileName": "屏幕截图 2026-06-09 160631.png",
  "fileSize": "42.8 KB",
  "fileType": "image/png"
}

[10:20:07] 文件上传成功
{
  "fileId": "44d1115e-51b3-4101-a008-3ca9d09c3ccc",
  "fileName": "屏幕截图 2026-06-09 160631.png",
  "fileSize": 43793,
  "mimeType": "image/png"
}

[10:20:07] ✅ 图片传输验证通过
{
  "step": "文件已上传到 Dify 服务器",
  "fileId": "44d1115e-51b3-4101-a008-3ca9d09c3ccc",
  "originalFileName": "屏幕截图 2026-06-09 160631.png",
  "originalFileSize": "42.8 KB"
}

[10:20:07] --- 第二步：执行 Workflow ---

[10:20:07] 启动 Workflow
{
  "apiUrl": "http://localhost/v1/workflows/run",
  "inputsKeys": [
    "htp_image"
  ],
  "fileId": "44d1115e-51b3-4101-a008-3ca9d09c3ccc",
  "transferMethod": "local_file"
}

[10:20:07] Workflow HTTP 响应
{
  "status": 200,
  "statusText": "OK"
}

[10:20:07] 开始读取 SSE 流...

[10:20:08] SSE #1
{
  "event": "workflow_started",
  "dataKeys": [
    "id",
    "workflow_id",
    "inputs",
    "created_at",
    "reason"
  ]
}

[10:20:08] SSE #2
{
  "event": "node_started",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "created_at",
    "extras",
    "iteration_id",
    "loop_id",
    "agent_strategy"
  ]
}

[10:20:08] SSE #3
{
  "event": "node_finished",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "process_data",
    "process_data_truncated",
    "outputs",
    "outputs_truncated",
    "status",
    "error",
    "elapsed_time",
    "execution_metadata",
    "created_at",
    "finished_at",
    "files",
    "iteration_id",
    "loop_id"
  ]
}

[10:20:08] 节点完成
{
  "title": "用户输入",
  "outputsKeys": [
    "htp_image"
  ]
}

[10:20:08] SSE #4
{
  "event": "node_started",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "created_at",
    "extras",
    "iteration_id",
    "loop_id",
    "agent_strategy"
  ]
}

[10:21:53] SSE #5
{
  "event": "node_finished",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "process_data",
    "process_data_truncated",
    "outputs",
    "outputs_truncated",
    "status",
    "error",
    "elapsed_time",
    "execution_metadata",
    "created_at",
    "finished_at",
    "files",
    "iteration_id",
    "loop_id"
  ]
}

[10:21:53] 节点完成
{
  "title": "LLM",
  "outputsKeys": [
    "text",
    "reasoning_content",
    "usage",
    "finish_reason"
  ]
}

[10:21:53] SSE #6
{
  "event": "node_started",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "created_at",
    "extras",
    "iteration_id",
    "loop_id",
    "agent_strategy"
  ]
}

[10:22:31] SSE #7
{
  "event": "node_finished",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "process_data",
    "process_data_truncated",
    "outputs",
    "outputs_truncated",
    "status",
    "error",
    "elapsed_time",
    "execution_metadata",
    "created_at",
    "finished_at",
    "files",
    "iteration_id",
    "loop_id"
  ]
}

[10:22:31] 节点完成
{
  "title": "LLM 2",
  "outputsKeys": [
    "text",
    "reasoning_content",
    "usage",
    "finish_reason"
  ]
}

[10:22:31] SSE #8
{
  "event": "node_started",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "created_at",
    "extras",
    "iteration_id",
    "loop_id",
    "agent_strategy"
  ]
}

[10:24:58] SSE #9
{
  "event": "node_finished",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "process_data",
    "process_data_truncated",
    "outputs",
    "outputs_truncated",
    "status",
    "error",
    "elapsed_time",
    "execution_metadata",
    "created_at",
    "finished_at",
    "files",
    "iteration_id",
    "loop_id"
  ]
}

[10:24:58] 节点完成
{
  "title": "LLM 3",
  "outputsKeys": [
    "text",
    "reasoning_content",
    "usage",
    "finish_reason"
  ]
}

[10:24:58] SSE #10
{
  "event": "node_started",
  "dataKeys": [
    "id",
    "node_id",
    "node_type",
    "title",
    "index",
    "predecessor_node_id",
    "inputs",
    "inputs_truncated",
    "created_at",
    "extras",
    "iteration_id",
    "loop_id",
    "agent_strategy"
  ]
}

[10:27:19] 节点完成
{
  "title": "LLM 4",
  "outputsKeys": [
    "text",
    "reasoning_content",
    "usage",
    "finish_reason"
  ]
}

[10:29:23] ===== workflow_finished =====

[10:29:23] data 字段
[
  "id",
  "workflow_id",
  "status",
  "outputs",
  "error",
  "elapsed_time",
  "total_tokens",
  "total_steps",
  "created_by",
  "created_at",
  "finished_at",
  "exceptions_count",
  "files"
]

[10:29:23] Workflow 状态
succeeded

[10:29:23] Dify outputs 字段列表
[
  "final_report"
]

[10:29:23] 从字段提取报告
final_report (长度: 3796)

[10:29:23] 报告提取成功
{
  "rawLength": 3796,
  "cleanedLength": 494,
  "thinkTagRemoved": true
}

[10:29:24] SSE 流结束

[10:29:24] ========== 分析完成 ==========

[10:29:24] 总 SSE 事件数
2127

[10:29:24] 事件类型
[
  "workflow_started",
  "node_started",
  "node_finished",
  "text_chunk",
  "workflow_finished"
]

[10:29:24] 报告长度
494 字符

[10:29:24] 渲染报告 (前300字符)
## 核心印象
- 材料完整性异常，三元素同步缺失
- 评估进程中断，暂无有效投射素材
- 需优先区分技术故障与临床回避

## 三元素速查

| 元素 | 关键特征 | 心理提示 |
|------|----------|----------|
| 房 | 图像未提供，特征缺失 | 家庭系统无法评估 |
| 树 | 图像未提供，特征缺失 | 成长能量无法评估 |
| 人 | 图像未提供，特征缺失 | 自我表征无法评估 |

## 关键矛盾（访谈切入点）
1. **采集异常 vs 主动回避**：记录显示图像信息缺失 → 需访谈确认是传输故障还是来访者留白
2. **评估需求 vs 材料空白**


        