[10:46:00] --- 第一步：上传文件 ---

[10:46:00] 上传文件到 Dify
{
  "uploadUrl": "http://localhost/v1/files/upload",
  "fileName": "屏幕截图 2026-06-09 100138.png",
  "fileSize": "363.7 KB",
  "fileType": "image/png"
}

[10:46:00] 文件上传成功
{
  "fileId": "5e5322ef-17e1-4b84-8f6c-eed5186eaea7",
  "fileName": "屏幕截图 2026-06-09 100138.png",
  "fileSize": 372392,
  "mimeType": "image/png"
}

[10:46:00] ✅ 图片传输验证通过
{
  "step": "文件已上传到 Dify 服务器",
  "fileId": "5e5322ef-17e1-4b84-8f6c-eed5186eaea7",
  "originalFileName": "屏幕截图 2026-06-09 100138.png",
  "originalFileSize": "363.7 KB"
}

[10:46:00] --- 第二步：执行 Workflow ---

[10:46:00] 启动 Workflow
{
  "apiUrl": "http://localhost/v1/workflows/run",
  "inputsKeys": [
    "htp_image"
  ],
  "fileId": "5e5322ef-17e1-4b84-8f6c-eed5186eaea7",
  "transferMethod": "local_file"
}

[10:46:00] Workflow HTTP 响应
{
  "status": 200,
  "statusText": "OK"
}

[10:46:00] 开始读取 SSE 流...

[10:46:00] SSE #1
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

[10:46:00] SSE #2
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

[10:46:00] SSE #3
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

[10:46:00] 节点完成
{
  "title": "用户输入",
  "outputsKeys": [
    "htp_image"
  ]
}

[10:46:00] SSE #4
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

[10:47:07] SSE #5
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

[10:47:07] 节点完成
{
  "title": "LLM",
  "outputsKeys": [
    "text",
    "reasoning_content",
    "usage",
    "finish_reason"
  ]
}

[10:47:08] SSE #6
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

[10:48:03] SSE #7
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

[10:48:03] 节点完成
{
  "title": "LLM 2",
  "outputsKeys": [
    "text",
    "reasoning_content",
    "usage",
    "finish_reason"
  ]
}

[10:48:03] SSE #8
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

[10:51:55] SSE #9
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

[10:51:55] 节点完成
{
  "title": "LLM 3",
  "outputsKeys": []
}

[10:51:55] SSE #10
{
  "event": "workflow_finished",
  "dataKeys": [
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
}

[10:51:55] ===== workflow_finished =====

[10:51:55] data 字段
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

[10:51:55] Workflow 状态
failed

[10:51:55] Dify outputs 字段列表
[]

[10:51:55] ⚠ 未能从 outputs 提取报告

[10:51:55] outputs 内容
{}

[10:51:56] SSE 流结束

[10:51:56] ========== 分析完成 ==========

[10:51:56] 总 SSE 事件数
10

[10:51:56] 事件类型
[
  "workflow_started",
  "node_started",
  "node_finished",
  "workflow_finished"
]

[10:51:56] 报告长度
❌ 未提取到


        