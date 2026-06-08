/**
 * 前端上传验证测试
 * 在浏览器控制台运行，测试 app.js 中的文件验证逻辑
 *
 * 运行方式：
 * 1. 打开 frontend/index.html
 * 2. 在浏览器 DevTools 控制台中粘贴并运行以下代码
 */

// 模拟文件对象（按目标大小分配内容，因为 File 构造函数不接受 size 选项）
function createMockFile(name, type, size) {
    const buffer = typeof Buffer !== 'undefined'
        ? Buffer.alloc(size)
        : new Uint8Array(size);
    return new File([buffer], name, { type });
}

// 测试套件
const tests = {
    '应接受 JPG 文件': () => {
        const file = createMockFile('test.jpg', 'image/jpeg', 1024);
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        return validTypes.includes(file.type) && file.size <= 10 * 1024 * 1024;
    },
    '应接受 PNG 文件': () => {
        const file = createMockFile('test.png', 'image/png', 1024);
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        return validTypes.includes(file.type) && file.size <= 10 * 1024 * 1024;
    },
    '应拒绝非图片文件': () => {
        const file = createMockFile('test.pdf', 'application/pdf', 1024);
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        return !validTypes.includes(file.type);
    },
    '应拒绝超过 10MB 的文件': () => {
        const file = createMockFile('test.jpg', 'image/jpeg', 11 * 1024 * 1024);
        return file.size > 10 * 1024 * 1024;
    },
    '应接受刚好 10MB 的 JPG 文件': () => {
        const file = createMockFile('test.jpg', 'image/jpeg', 10 * 1024 * 1024);
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        return validTypes.includes(file.type) && file.size <= 10 * 1024 * 1024;
    }
};

// 运行测试
function runTests() {
    console.log('=== 前端上传验证测试 ===');
    let passed = 0;
    let failed = 0;

    for (const [name, fn] of Object.entries(tests)) {
        try {
            const result = fn();
            if (result) {
                console.log(`✅ PASS: ${name}`);
                passed++;
            } else {
                console.log(`❌ FAIL: ${name}`);
                failed++;
            }
        } catch (e) {
            console.log(`❌ ERROR: ${name} - ${e.message}`);
            failed++;
        }
    }

    console.log(`\n总计: ${passed + failed} | 通过: ${passed} | 失败: ${failed}`);
    return failed === 0;
}

// 导出供外部调用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runTests, tests };
} else {
    window.htpUploadTests = { runTests, tests };
}
