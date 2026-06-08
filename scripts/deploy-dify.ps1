# Dify 部署脚本 (Windows)
$ErrorActionPreference = "Stop"

$DifyDir = "$PSScriptRoot\..\dify"

Write-Host "=== 房树人 AI 分析工具 - Dify 部署脚本 ===" -ForegroundColor Cyan

# 检查 Docker
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Error "Docker 未安装，请先安装 Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
}

# 克隆 Dify（如未克隆）
if (-not (Test-Path $DifyDir)) {
    Write-Host "正在克隆 Dify 仓库..." -ForegroundColor Yellow
    git clone https://github.com/langgenius/dify.git $DifyDir
} else {
    Write-Host "Dify 仓库已存在，跳过克隆" -ForegroundColor Green
}

# 启动 Dify
Write-Host "正在启动 Dify (docker compose up -d)..." -ForegroundColor Yellow
Set-Location "$DifyDir\docker"
docker compose up -d

Write-Host "=== Dify 部署完成 ===" -ForegroundColor Green
Write-Host "请等待约 1-2 分钟让服务启动完全" -ForegroundColor Yellow
Write-Host "访问地址: http://localhost" -ForegroundColor Cyan
Write-Host ""
Write-Host "首次使用需要先注册账号，然后：" -ForegroundColor White
Write-Host "1. 设置 → 模型供应商 → 添加 Kimi (Moonshot AI)" -ForegroundColor White
Write-Host "2. 知识库 → 创建知识库 → 上传房树人资料" -ForegroundColor White
Write-Host "3. 工作室 → 创建空白应用 → 选择 Chatflow/Workflow" -ForegroundColor White
