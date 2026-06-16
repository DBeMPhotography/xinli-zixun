// 房树人 AI 分析工具 - 前端逻辑

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewImg = document.getElementById('previewImg');
const analyzeBtn = document.getElementById('analyzeBtn');
const progressArea = document.getElementById('progressArea');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const errorMsg = document.getElementById('errorMsg');
const reportArea = document.getElementById('reportArea');
const reportContent = document.getElementById('reportContent');
const apiUrlInput = document.getElementById('api-url');
const apiKeyInput = document.getElementById('api-key');

let currentFile = null;
let currentBase64 = null;

// 点击上传区域触发文件选择
uploadArea.addEventListener('click', () => fileInput.click());

// 文件选择
fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
    }
});

// 拖放上传
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});
uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const file = e.dataTransfer.files[0];
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            showError('仅支持 JPG、PNG 格式的图片');
            return;
        }
        handleFile(file);
    }
});

function handleFile(file) {
    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
        showError('仅支持 JPG、PNG 格式的图片');
        return;
    }
    // 验证文件大小（最大 10MB）
    if (file.size > 10 * 1024 * 1024) {
        showError('图片大小不能超过 10MB');
        return;
    }

    currentFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        previewImg.style.display = 'block';
        currentBase64 = e.target.result;
    };
    reader.readAsDataURL(file);
    analyzeBtn.disabled = false;
    hideError();
}

analyzeBtn.addEventListener('click', async () => {
    if (!currentFile) return;

    const apiUrl = apiUrlInput.value.trim();
    const apiKey = apiKeyInput.value.trim();

    if (!apiUrl || !apiKey) {
        showError('请填写 Dify API 地址和 API Key');
        return;
    }

    // UI 状态切换
    analyzeBtn.disabled = true;
    progressArea.style.display = 'block';
    reportArea.style.display = 'none';
    hideError();
    updateProgress(0, '准备分析...');
    updateProgress(10, '正在上传图片...');

    try {
        // 将图片转为 Base64
        const base64Image = currentBase64 || await fileToBase64(currentFile);

        updateProgress(20, 'Agent 1/5: 视觉描述分析中...');

        // 调用 Dify Workflow API
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                inputs: {
                    pic: base64Image
                },
                response_mode: 'streaming', // 流式输出，可实时获取进度
                user: 'htp-analyzer-frontend'
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`API 请求失败: ${response.status} ${errText}`);
        }

        // 处理流式响应
        await handleStream(response);

    } catch (err) {
        showError(err.message || '分析过程中发生错误，请重试');
        analyzeBtn.disabled = false;
    }
});

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            // 返回完整的 data URL，包含前缀
            resolve(reader.result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

async function handleStream(response) {
    try {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullReport = '';

        // 模拟进度（因为 Dify 流式输出不一定返回中间 Agent 进度）
        const progressStages = [
            { pct: 30, text: 'Agent 2/5: 特征提取中...' },
            { pct: 50, text: 'Agent 3/5: 分项心理分析中...' },
            { pct: 70, text: 'Agent 4/5: 综合报告生成中...' },
            { pct: 85, text: 'Agent 5/5: 审核中...' }
        ];
        let stageIndex = 0;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); // 保留最后一行（可能不完整）

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || !trimmed.startsWith('data:')) continue;

                const jsonStr = trimmed.slice(5).trim();
                if (jsonStr === '[DONE]') continue;

                try {
                    const data = JSON.parse(jsonStr);

                    // 更新进度（基于时间或事件模拟）
                    if (stageIndex < progressStages.length) {
                        updateProgress(
                            progressStages[stageIndex].pct,
                            progressStages[stageIndex].text
                        );
                        stageIndex++;
                    }

                    // 提取最终报告内容（兼容多种字段名）
                    if (data.event === 'workflow_finished' && data.data && data.data.outputs) {
                        const outs = data.data.outputs;
                        console.log('[DEBUG] workflow_finished outputs:', outs);
                        // 优先尝试常见字段名
                        fullReport = outs.final_report || outs.report || outs.text || outs.answer || outs.result || '';
                        // 如果还是空，遍历 outputs 找第一个字符串值
                        if (!fullReport) {
                            for (const key of Object.keys(outs)) {
                                const val = outs[key];
                                if (typeof val === 'string' && val.length > 50) {
                                    fullReport = val;
                                    console.log('[DEBUG] 从字段', key, '提取到报告');
                                    break;
                                }
                            }
                        }
                    }

                } catch (e) {
                    // 忽略解析失败的行
                }
            }
        }

        // 处理剩余缓冲区
        if (buffer.trim()) {
            const trimmed = buffer.trim();
            if (trimmed.startsWith('data:')) {
                const jsonStr = trimmed.slice(5).trim();
                try {
                    const data = JSON.parse(jsonStr);
                    if (data.event === 'workflow_finished' && data.data && data.data.outputs) {
                        const outs = data.data.outputs;
                        console.log('[DEBUG] workflow_finished outputs (buffer):', outs);
                        fullReport = outs.final_report || outs.report || outs.text || outs.answer || outs.result || '';
                        if (!fullReport) {
                            for (const key of Object.keys(outs)) {
                                const val = outs[key];
                                if (typeof val === 'string' && val.length > 50) {
                                    fullReport = val;
                                    console.log('[DEBUG] 从字段', key, '提取到报告');
                                    break;
                                }
                            }
                        }
                    }
                } catch (e) {}
            }
        }

        updateProgress(100, '分析完成！');

        if (fullReport) {
            const rawHtml = marked.parse(fullReport);
            reportContent.innerHTML = DOMPurify.sanitize(rawHtml);
            reportArea.style.display = 'block';
        } else {
            showError('未能获取到分析报告，请检查 Dify Workflow 输出配置');
        }

        analyzeBtn.disabled = false;
    } catch (streamErr) {
        showError('读取分析结果时出错: ' + streamErr.message);
        analyzeBtn.disabled = false;
    }
}

function updateProgress(percent, text) {
    progressFill.style.width = percent + '%';
    progressText.textContent = text;
}

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
}

function hideError() {
    errorMsg.style.display = 'none';
}
