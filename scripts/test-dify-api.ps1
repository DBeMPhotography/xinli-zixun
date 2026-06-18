# Dify API 连接诊断脚本
# 用法: .\scripts\test-dify-api.ps1 -ApiUrl "http://localhost/v1/workflows/run" -ApiKey "app-xxxx"
param(
    [string]$ApiUrl = "",
    [string]$ApiKey = ""
)

$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Dify Workflow API 诊断工具" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 如果未提供参数，交互式输入
if (-not $ApiUrl) {
    $ApiUrl = Read-Host "请输入 Dify API 地址 (例: http://localhost/v1/workflows/run)"
}
if (-not $ApiKey) {
    $ApiKey = Read-Host "请输入 API Key"
}

Write-Host ""
Write-Host "--- 第 1 步：检查 Dify 服务连通性 ---" -ForegroundColor Yellow

# 从 API URL 中提取基础地址
$baseUrl = ""
if ($ApiUrl -match '^(https?://[^/]+)') {
    $baseUrl = $matches[1]
}

if ($baseUrl) {
    try {
        $result = Invoke-WebRequest -Uri $baseUrl -Method GET -TimeoutSec 10 -UseBasicParsing
        Write-Host "✅ Dify 服务可访问 (HTTP $($result.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "❌ 无法连接到 Dify 服务 ($baseUrl)" -ForegroundColor Red
        Write-Host "   错误: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "   请确认: 1) Docker 是否在运行 2) Dify 容器是否启动" -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "⚠ 无法从 API URL 中解析基础地址，跳过连通性检查" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "--- 第 2 步：测试文件上传 API ---" -ForegroundColor Yellow

$testImagePath = "$env:TEMP\dify_test_image.png"
$fileId = ""

# 生成一个 1x1 的最小 PNG 图片用于测试
$pngBytes = [Convert]::FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
[System.IO.File]::WriteAllBytes($testImagePath, $pngBytes)

try {
    $uploadResult = Invoke-WebRequest -Uri "$baseUrl/v1/files/upload" -Method POST `
        -Headers @{ "Authorization" = "Bearer $ApiKey" } `
        -Form @{
            file = Get-Item $testImagePath
            user = "diagnostic-test"
        } `
        -TimeoutSec 30 `
        -UseBasicParsing

    Write-Host "✅ 文件上传 API 正常 (HTTP $($uploadResult.StatusCode))" -ForegroundColor Green
    $uploadBody = $uploadResult.Content | ConvertFrom-Json
    $fileId = $uploadBody.id
    Write-Host "   文件 ID: $fileId" -ForegroundColor Green
} catch {
    Write-Host "❌ 文件上传 API 失败" -ForegroundColor Red
    Write-Host "   错误: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   请确认 Dify 服务运行正常且 API Key 正确" -ForegroundColor Yellow

    # 清理
    if (Test-Path $testImagePath) { Remove-Item $testImagePath -Force }
    exit 1
}

Write-Host ""
Write-Host "--- 第 3 步：测试 Workflow API（使用上传的文件） ---" -ForegroundColor Yellow

# 使用正确的 Dify 文件引用格式
$testBody = @{
    inputs = @{
        htp_image = @{
            type = "image"
            transfer_method = "local_file"
            upload_file_id = $fileId
        }
    }
    response_mode = "blocking"
    user = "diagnostic-test"
} | ConvertTo-Json -Depth 5

try {
    $response = Invoke-WebRequest -Uri $ApiUrl -Method POST `
        -Headers @{
            "Content-Type" = "application/json"
            "Authorization" = "Bearer $ApiKey"
        } `
        -Body $testBody `
        -TimeoutSec 120 `
        -UseBasicParsing

    Write-Host "✅ Workflow API 调用成功 (HTTP $($response.StatusCode))" -ForegroundColor Green

    # 解析响应
    $responseBody = $response.Content | ConvertFrom-Json

    Write-Host ""
    Write-Host "--- 第 4 步：检查 Workflow 执行结果 ---" -ForegroundColor Yellow

    # 检查 workflow_run_id
    if ($responseBody.workflow_run_id) {
        Write-Host "✅ Workflow 已启动，ID: $($responseBody.workflow_run_id)" -ForegroundColor Green
    }

    # 检查 data.outputs
    if ($responseBody.data) {
        Write-Host ""
        Write-Host "📤 输出数据结构:" -ForegroundColor Cyan

        if ($responseBody.data.outputs) {
            $outputs = $responseBody.data.outputs
            Write-Host "  outputs 字段数: $($outputs.PSObject.Properties.Count)" -ForegroundColor White

            foreach ($prop in $outputs.PSObject.Properties) {
                $val = $prop.Value
                if ($val -is [string]) {
                    $len = $val.Length
                    $preview = if ($len -gt 200) { $val.Substring(0, 200) + "..." } else { $val }
                    Write-Host "  字段: $($prop.Name) (类型: string, 长度: $len)" -ForegroundColor Green
                    Write-Host "    内容预览: $preview" -ForegroundColor Gray
                } else {
                    Write-Host "  字段: $($prop.Name) (类型: $($val.GetType().Name))" -ForegroundColor Yellow
                }
            }

            # 检查是否包含 <think> 标签
            foreach ($prop in $outputs.PSObject.Properties) {
                if ($prop.Value -is [string] -and $prop.Value -match '<think') {
                    Write-Host ""
                    Write-Host "⚠ 检测到 <think> 标签！" -ForegroundColor Yellow
                    Write-Host "  字段 '$($prop.Name)' 包含模型思考过程" -ForegroundColor Yellow
                    Write-Host "  前端已内置 <think> 标签过滤，无需额外处理" -ForegroundColor White
                    break
                }
            }
        } else {
            Write-Host "❌ data 中没有 outputs 字段！" -ForegroundColor Red
            Write-Host "  data 中的字段: $($responseBody.data.PSObject.Properties.Name -join ', ')" -ForegroundColor Red
            Write-Host ""
            Write-Host "  ⚠ 这是导致前端'未能获取到分析报告'错误的直接原因！" -ForegroundColor Red
            Write-Host ""
            Write-Host "  解决方案：" -ForegroundColor White
            Write-Host "  1. 在 Dify Workflow 编辑器中，点击'结束'节点" -ForegroundColor White
            Write-Host "  2. 添加输出变量，变量名填写: final_report" -ForegroundColor White
            Write-Host "  3. 变量值选择: Agent 5（审核）的输出变量" -ForegroundColor White
            Write-Host "  4. 保存并重新发布 Workflow" -ForegroundColor White
        }

        # 检查 status
        if ($responseBody.data.status) {
            Write-Host ""
            Write-Host "📊 Workflow 状态: $($responseBody.data.status)" -ForegroundColor Cyan
            if ($responseBody.data.status -eq 'failed') {
                Write-Host "❌ Workflow 执行失败！" -ForegroundColor Red
                if ($responseBody.data.error) {
                    Write-Host "  错误信息: $($responseBody.data.error)" -ForegroundColor Red
                }
            } elseif ($responseBody.data.status -eq 'succeeded') {
                Write-Host "✅ Workflow 执行成功" -ForegroundColor Green
            }
        }
    } else {
        Write-Host "❌ 响应中没有 data 字段" -ForegroundColor Red
        Write-Host "完整响应: $($response.Content)" -ForegroundColor Gray
    }

} catch {
    Write-Host "❌ Workflow API 调用失败" -ForegroundColor Red

    if ($_.Exception.Response) {
        $statusCode = [int]$_.Exception.Response.StatusCode
        Write-Host "  HTTP 状态码: $statusCode" -ForegroundColor Red

        if ($statusCode -eq 401 -or $statusCode -eq 403) {
            Write-Host "  ⚠ 认证失败！请检查 API Key 是否正确" -ForegroundColor Red
            Write-Host "  在 Dify 中: 应用概览 → API 访问 → 复制 API Key" -ForegroundColor White
        } elseif ($statusCode -eq 404) {
            Write-Host "  ⚠ API 地址不存在！请检查 URL 是否正确" -ForegroundColor Red
            Write-Host "  正确格式: http://localhost/v1/workflows/run" -ForegroundColor White
        } elseif ($statusCode -eq 400) {
            Write-Host "  ⚠ 请求格式错误，可能原因：" -ForegroundColor Red
            Write-Host "  1. 开始节点变量名不是 htp_image（前端使用的变量名）" -ForegroundColor Red
            Write-Host "  2. 开始节点变量类型不是"单文件(File)"" -ForegroundColor Red
            Write-Host "  3. file_id 无效或过期" -ForegroundColor Red
            Write-Host "  请在 Dify Workflow 中确认：" -ForegroundColor White
            Write-Host "  - 开始节点：变量名 = htp_image，类型 = 单文件(File)" -ForegroundColor White
        } else {
            Write-Host "  错误详情: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "  连接错误: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  诊断完成" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 下一步排查建议:" -ForegroundColor White
Write-Host "  1. 在 Dify 中手动运行 Workflow，确认能正常输出" -ForegroundColor White
Write-Host "  2. 检查'结束'节点的输出变量配置" -ForegroundColor White
Write-Host "  3. 检查'开始'节点的输入变量：变量名=htp_image，类型=单文件(File)" -ForegroundColor White
Write-Host "  4. 如果模型输出包含 <think> 标签，前端已自动过滤" -ForegroundColor White
Write-Host "  5. 打开前端调试面板，查看完整的 SSE 事件流" -ForegroundColor White

# 清理测试图片
if (Test-Path $testImagePath) {
    Remove-Item $testImagePath -Force
}
