// 房树人 AI 分析工具 - 前端逻辑
// ============================================================

// ====== 调试开关（上线前改为 false） ======
const DEBUG = true;

// ====== DOM 元素 ======
const uploadArea   = document.getElementById('uploadArea');
const fileInput    = document.getElementById('fileInput');
const previewImg   = document.getElementById('previewImg');
const analyzeBtn   = document.getElementById('analyzeBtn');
const progressArea = document.getElementById('progressArea');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const errorMsg     = document.getElementById('errorMsg');
const reportArea   = document.getElementById('reportArea');
const reportContent= document.getElementById('reportContent');
const debugPanel   = document.getElementById('debugPanel');
const debugLog     = document.getElementById('debugLog');
const apiUrlInput  = document.getElementById('api-url');
const apiKeyInput  = document.getElementById('api-key');

let currentFile   = null;
let currentBase64 = null;

// ====== 调试日志 ======
function debug(label, data) {
    if (!DEBUG) return;
    const time = new Date().toLocaleTimeString();
    let msg = `[${time}] ${label}`;
    if (data !== undefined) {
        try {
            let str = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
            if (str.length > 500) {
                str = str.substring(0, 500) + `... [总长度: ${str.length} 字符]`;
            }
            msg += '\n' + str;
        } catch (e) {
            msg += ' [无法序列化]';
        }
    }
    debugLog.textContent += msg + '\n\n';
    debugLog.scrollTop = debugLog.scrollHeight;
    console.log(msg);
}

// ====== 过滤 <think> 标签 ======
function stripThinkTags(text) {
    if (!text) return '';
    let cleaned = text.replace(/<think[\s\S]*?<\/think>/gi, '');
    cleaned = cleaned.replace(/<thinking[\s\S]*?<\/thinking>/gi, '');
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
    return cleaned.trim();
}

// ====== 从 JSON/文本中提取报告 ======
function extractReportFromText(raw) {
    if (!raw) return '';
    try {
        const parsed = JSON.parse(raw);
        debug('解析到JSON输出，字段:', Object.keys(parsed));
        const texts = [];
        function findStrings(obj, depth) {
            if (depth > 5) return;
            if (typeof obj === 'string' && obj.length > 50) {
                texts.push(obj);
            } else if (Array.isArray(obj)) {
                obj.forEach(item => findStrings(item, depth + 1));
            } else if (obj && typeof obj === 'object') {
                Object.values(obj).forEach(v => findStrings(v, depth + 1));
            }
        }
        findStrings(parsed, 0);
        if (texts.length > 0) {
            texts.sort((a, b) => b.length - a.length);
            debug('从JSON中提取到文本，长度:', texts[0].length);
            return texts[0];
        }
    } catch (e) {}
    return raw;
}

// ====== 从 Dify outputs 中提取报告 ======
function extractReportFromOutputs(outputs) {
    if (!outputs || typeof outputs !== 'object') {
        debug('outputs 为空或类型错误', typeof outputs);
        return null;
    }
    const keys = Object.keys(outputs);
    debug('Dify outputs 字段列表', keys);

    const priorityFields = ['final_report', 'report', 'text', 'answer', 'result', 'output'];
    for (const field of priorityFields) {
        if (outputs[field] && typeof outputs[field] === 'string' && outputs[field].length > 50) {
            debug('从字段提取报告', field + ' (长度: ' + outputs[field].length + ')');
            return outputs[field];
        }
    }

    let best = null;
    for (const key of keys) {
        const val = outputs[key];
        if (typeof val === 'string' && val.length > 50) {
            if (!best || val.length > best.length) {
                best = val;
                debug('候选报告字段', key + ' (长度: ' + val.length + ')');
            }
        }
    }
    if (best) { debug('最终选择字段（最长字符串）'); return best; }

    for (const key of keys) {
        const val = outputs[key];
        if (typeof val === 'object' && val !== null) {
            debug('发现嵌套对象', key);
            const nested = extractReportFromOutputs(val);
            if (nested) return nested;
        }
    }
    return null;
}

// ====== 文件选择处理 ======
uploadArea.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
    }
});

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
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
        showError('仅支持 JPG、PNG 格式的图片');
        return;
    }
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

        // 显示图片信息
        const imageInfo = document.getElementById('imageInfo');
        if (imageInfo) {
            imageInfo.textContent =
                `✅ ${file.name} | ${(file.size / 1024).toFixed(1)} KB | ` +
                `${(currentBase64.length / 1024).toFixed(1)} KB (Base64)`;
            imageInfo.classList.add('visible');
        }

        debug('图片加载完成', {
            fileName: file.name,
            fileType: file.type,
            fileSizeKB: (file.size / 1024).toFixed(1),
            base64Length: currentBase64.length
        });
    };
    reader.readAsDataURL(file);
    analyzeBtn.disabled = false;
    hideError();
}

// ====== 从 workflow URL 提取 Dify 基础地址 ======
function getDifyBaseUrl(workflowUrl) {
    // 例: http://localhost/v1/workflows/run → http://localhost
    const match = workflowUrl.match(/^(https?:\/\/[^\/]+)/);
    return match ? match[1] : workflowUrl;
}

// ====== 第一步：上传文件到 Dify ======
async function uploadFileToDify(baseUrl, apiKey, file) {
    const formData = new FormData();
    formData.append('file', file, file.name);  // file 字段名必须是 "file"
    formData.append('user', 'htp-analyzer-frontend');

    const uploadUrl = baseUrl + '/v1/files/upload';

    debug('上传文件到 Dify', {
        uploadUrl: uploadUrl,
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(1) + ' KB',
        fileType: file.type
    });

    updateProgress(8, '正在上传图片到服务器...');

    const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`
            // 注意：multipart/form-data 不能手动设置 Content-Type！
        },
        body: formData
    });

    if (!response.ok) {
        const errText = await response.text();
        debug('文件上传失败', { status: response.status, body: errText });
        throw new Error(
            `图片上传失败 (HTTP ${response.status})\n` +
            `请确认 Dify 服务是否正常运行。\n` +
            `详情: ${errText.substring(0, 200)}`
        );
    }

    const result = await response.json();
    debug('文件上传成功', {
        fileId: result.id,
        fileName: result.name,
        fileSize: result.size,
        mimeType: result.mime_type
    });

    return result.id;
}

// ====== 第二步：调用 Workflow API ======
async function runWorkflow(apiUrl, apiKey, fileId) {
    // ⚠️ 变量名 htp_image 必须与 Dify 开始节点的变量名完全一致
    // ⚠️ 类型 image 必须与 Dify 开始节点的文件类型匹配
    const requestBody = {
        inputs: {
            htp_image: {
                type: 'image',
                transfer_method: 'local_file',
                upload_file_id: fileId
            }
        },
        response_mode: 'streaming',
        user: 'htp-analyzer-frontend'
    };

    debug('启动 Workflow', {
        apiUrl: apiUrl,
        inputsKeys: Object.keys(requestBody.inputs),
        fileId: fileId,
        transferMethod: 'local_file'
    });

    updateProgress(15, 'Agent 1/5: 视觉描述分析中...');

    const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(requestBody)
    });

    debug('Workflow HTTP 响应', { status: response.status, statusText: response.statusText });

    if (!response.ok) {
        const errText = await response.text();
        debug('Workflow API 错误', errText);
        throw new Error(
            `Workflow 请求失败 (HTTP ${response.status})\n` +
            `可能原因：\n` +
            `1. 开始节点变量名是否与前端一致（当前: htp_image）\n` +
            `2. 开始节点变量类型是否选为"单文件"(File)\n` +
            `3. Workflow 是否已发布\n` +
            `详情: ${errText.substring(0, 200)}`
        );
    }

    return response;
}

// ====== 分析按钮 ======
analyzeBtn.addEventListener('click', async () => {
    if (!currentFile) return;

    const workflowUrl = apiUrlInput.value.trim();
    const apiKey = apiKeyInput.value.trim();

    if (!workflowUrl || !apiKey) {
        showError('请填写 Dify API 地址和 API Key');
        return;
    }

    debug('========== 开始分析 ==========');
    debug('Workflow URL', workflowUrl);
    debug('API Key', apiKey.substring(0, 8) + '...' + apiKey.substring(apiKey.length - 4));

    analyzeBtn.disabled = true;
    progressArea.style.display = 'block';
    reportArea.style.display = 'none';
    hideError();
    debugLog.textContent = '';

    try {
        const baseUrl = getDifyBaseUrl(workflowUrl);

        // ══════════════════════════════════════════
        // 第一步：上传图片文件到 Dify
        // ══════════════════════════════════════════
        debug('--- 第一步：上传文件 ---');
        const fileId = await uploadFileToDify(baseUrl, apiKey, currentFile);

        // 验证：图片已经成功上传到 Dify
        debug('✅ 图片传输验证通过', {
            step: '文件已上传到 Dify 服务器',
            fileId: fileId,
            originalFileName: currentFile.name,
            originalFileSize: (currentFile.size / 1024).toFixed(1) + ' KB'
        });

        // ══════════════════════════════════════════
        // 第二步：调用 Workflow 开始分析
        // ══════════════════════════════════════════
        debug('--- 第二步：执行 Workflow ---');
        const response = await runWorkflow(workflowUrl, apiKey, fileId);

        await handleStream(response);

    } catch (err) {
        debug('异常捕获', err.message);
        showError(err.message || '分析过程中发生错误，请重试');
        analyzeBtn.disabled = false;
    }
});

// ====== 流式响应处理 ======
async function handleStream(response) {
    try {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullReport = '';
        let eventCount = 0;
        let receivedEvents = [];

        const progressStages = [
            { pct: 30, text: 'Agent 2/5: 特征提取中...' },
            { pct: 50, text: 'Agent 3/5: 分项心理分析中...' },
            { pct: 70, text: 'Agent 4/5: 综合报告生成中...' },
            { pct: 85, text: 'Agent 5/5: 审核中...' }
        ];
        let stageIndex = 0;

        debug('开始读取 SSE 流...');

        while (true) {
            const { done, value } = await reader.read();
            if (done) { debug('SSE 流结束'); break; }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop();

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || !trimmed.startsWith('data:')) continue;

                const jsonStr = trimmed.slice(5).trim();
                if (jsonStr === '[DONE]') { debug('收到 [DONE]'); continue; }

                try {
                    const data = JSON.parse(jsonStr);
                    eventCount++;
                    const evt = data.event || 'unknown';
                    receivedEvents.push(evt);

                    if (eventCount <= 10) {
                        debug('SSE #' + eventCount, {
                            event: evt,
                            dataKeys: data.data ? Object.keys(data.data) : []
                        });
                    }

                    if (stageIndex < progressStages.length) {
                        updateProgress(progressStages[stageIndex].pct, progressStages[stageIndex].text);
                        stageIndex++;
                    }

                    // workflow_finished → 提取报告
                    if (data.event === 'workflow_finished') {
                        debug('===== workflow_finished =====');

                        if (data.data) {
                            debug('data 字段', Object.keys(data.data));
                            if (data.data.status) {
                                debug('Workflow 状态', data.data.status);
                            }
                            // 打印错误信息（关键排查依据）
                            if (data.data.error) {
                                debug('❌ Workflow 错误详情', data.data.error);
                            }
                            if (data.data.exceptions_count > 0) {
                                debug('⚠ 异常计数', data.data.exceptions_count);
                            }

                            if (data.data.outputs) {
                                const raw = extractReportFromOutputs(data.data.outputs);
                                if (raw) {
                                    fullReport = stripThinkTags(raw);
                                    debug('报告提取成功', {
                                        rawLength: raw.length,
                                        cleanedLength: fullReport.length,
                                        thinkTagRemoved: fullReport.length < raw.length
                                    });
                                } else {
                                    debug('⚠ 未能从 outputs 提取报告');
                                    debug('outputs 内容', data.data.outputs);
                                }
                            } else {
                                debug('⚠ data 中没有 outputs！');
                                debug('data 完整内容', data.data);
                            }
                        }

                        if (!fullReport && data.outputs) {
                            const raw = extractReportFromOutputs(data.outputs);
                            if (raw) fullReport = stripThinkTags(raw);
                        }
                    }

                    if (data.event === 'node_finished' && data.data) {
                        const nodeInfo = {
                            title: data.data.title,
                            nodeType: data.data.node_type,
                            status: data.data.status || 'unknown',
                            outputsKeys: data.data.outputs ? Object.keys(data.data.outputs) : [],
                            inputsTruncated: data.data.inputs_truncated || false
                        };
                        // 节点失败时打印错误
                        if (data.data.status === 'failed' || data.data.error) {
                            nodeInfo.error = data.data.error;
                            debug('❌ 节点执行失败', nodeInfo);
                        } else if (eventCount <= 20) {
                            debug('节点完成', nodeInfo);
                        }
                        // 检查是否有输入截断（大文件可能被截断）
                        if (data.data.inputs_truncated) {
                            debug('⚠ 输入被截断', {
                                title: data.data.title,
                                inputsTruncated: data.data.inputs_truncated
                            });
                        }
                    }

                } catch (e) {
                    if (DEBUG && eventCount <= 5) {
                        debug('SSE 解析失败', { line: trimmed.substring(0, 100), error: e.message });
                    }
                }
            }
        }

        // 处理剩余缓冲区
        if (buffer.trim() && buffer.trim().startsWith('data:') && buffer.trim() !== 'data:[DONE]') {
            try {
                const data = JSON.parse(buffer.trim().slice(5).trim());
                if (data.event === 'workflow_finished' && data.data && data.data.outputs) {
                    const raw = extractReportFromOutputs(data.data.outputs);
                    if (raw) fullReport = stripThinkTags(raw);
                }
            } catch (e) {}
        }

        debug('========== 分析完成 ==========');
        debug('总 SSE 事件数', eventCount);
        debug('事件类型', [...new Set(receivedEvents)]);
        debug('报告长度', fullReport ? fullReport.length + ' 字符' : '❌ 未提取到');

        updateProgress(100, '分析完成！');

        if (fullReport && fullReport.length > 50) {
            renderReport(fullReport);
        } else {
            let errMsg = '未能获取到分析报告。\n\n可能的原因：\n';
            errMsg += '1. Dify Workflow 结束节点未配置输出变量\n';
            errMsg += '2. 输出变量名与前端预期不匹配（期望: final_report）\n';
            errMsg += '3. Workflow 中某个节点执行失败\n\n';
            errMsg += '排查步骤：\n';
            errMsg += '① 在 Dify 中手动运行 Workflow，确认能正常输出\n';
            errMsg += '② 检查结束节点的输出变量是否已配置\n';
            errMsg += '③ 查看上方调试面板中的 outputs 字段列表\n';
            errMsg += '④ 运行诊断脚本: .\\scripts\\test-dify-api.ps1';
            if (DEBUG) {
                errMsg += '\n\n💡 调试面板中有完整的 SSE 事件流，请展开查看。';
            }
            showError(errMsg);
        }

        analyzeBtn.disabled = false;

    } catch (streamErr) {
        debug('流处理异常', streamErr.message);
        showError('读取分析结果时出错: ' + streamErr.message);
        analyzeBtn.disabled = false;
    }
}

// ====== 渲染报告 ======
function renderReport(markdownText) {
    debug('渲染报告 (前300字符)', markdownText.substring(0, 300));

    let html;
    try {
        if (typeof marked.parse === 'function') {
            html = marked.parse(markdownText);
        } else if (typeof marked === 'function') {
            html = marked(markdownText);
        } else {
            html = '<pre>' + escapeHtml(markdownText) + '</pre>';
        }
    } catch (e) {
        debug('Markdown 渲染失败', e.message);
        html = '<pre>' + escapeHtml(markdownText) + '</pre>';
    }

    if (typeof DOMPurify !== 'undefined') {
        html = DOMPurify.sanitize(html);
    }

    // 设置报告时间
    const reportMeta = document.getElementById('reportMeta');
    if (reportMeta) {
        reportMeta.textContent = '生成时间: ' + new Date().toLocaleString();
    }

    reportContent.innerHTML = html;
    reportArea.style.display = 'block';
    reportArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ====== 工具函数 ======
function updateProgress(percent, text) {
    progressFill.style.width = percent + '%';
    progressText.textContent = text;
}

function showError(msg) {
    errorMsg.innerHTML = msg.replace(/\n/g, '<br>');
    errorMsg.style.display = 'block';
}

function hideError() {
    errorMsg.style.display = 'none';
}
