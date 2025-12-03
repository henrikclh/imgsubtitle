// 图片字幕生成器核心逻辑

// 国际化资源
const i18n = {
    zh: {
        title: '图片字幕生成器',
        selectFile: '选择文件',
        noFileSelected: '未选择文件',
        subtitleHeight: '字幕高度(px):',
        fontSize: '字体大小(px):',
        fontColor: '字体颜色:',
        outlineColor: '轮廓颜色:',
        subtitleText: '字幕文本:',
        subtitleTextPlaceholder: '请输入字幕文本，每行一条字幕\n例如：\n别吵\n我在给自己写钓鱼网站呢\n对,这年头\n咱们猫咪都能自己写代码了',
        generateBtn: '生成字幕图片',
        saveBtn: '保存图片',
        preview: '预览',
        previewPlaceholder: '请先选择图片并输入字幕文本，然后点击"生成字幕图片"',
        generating: '正在生成...',
        developedBy: '由',
        developerName: '(張樂衡)',
        developedBy2: '開發',
        // 提示信息
        fileTooLarge: '文件大小不能超过10MB',
        invalidFileType: '请选择图片文件',
        imageLoadError: '图片加载失败，请重试',
        fileReadError: '文件读取失败，请重试',
        noImageSelected: '请先选择一张图片',
        noTextInput: '请输入字幕文本',
        invalidText: '请输入有效的字幕文本',
        generateError: '生成失败: ',
        noGeneratedImage: '请先生成字幕图片',
        saveError: '保存失败，请重试',
        saveSuccess: '图片已保存！',
        saveFailed: '保存失败: '
    },
    en: {
        title: 'Image Subtitle Generator',
        selectFile: 'Choose File',
        noFileSelected: 'No file selected',
        subtitleHeight: 'Subtitle Height(px):',
        fontSize: 'Font Size(px):',
        fontColor: 'Font Color:',
        outlineColor: 'Outline Color:',
        subtitleText: 'Subtitle Text:',
        subtitleTextPlaceholder: 'Enter subtitle text, one line per subtitle\nExample:\nHello\nThis is an example\nSubtitle text\nEach line is a subtitle',
        generateBtn: 'Generate Subtitle Image',
        saveBtn: 'Save Image',
        preview: 'Preview',
        previewPlaceholder: 'Please select an image and enter subtitle text, then click "Generate Subtitle Image"',
        generating: 'Generating...',
        developedBy: 'Developed by',
        developerName: '(Henrik Cheung)',
        developedBy2: '',
        // 提示信息
        fileTooLarge: 'File size cannot exceed 10MB',
        invalidFileType: 'Please select an image file',
        imageLoadError: 'Image loading failed, please try again',
        fileReadError: 'File reading failed, please try again',
        noImageSelected: 'Please select an image first',
        noTextInput: 'Please enter subtitle text',
        invalidText: 'Please enter valid subtitle text',
        generateError: 'Generation failed: ',
        noGeneratedImage: 'Please generate subtitle image first',
        saveError: 'Save failed, please try again',
        saveSuccess: 'Image saved!',
        saveFailed: 'Save failed: '
    }
};

// 当前语言状态
let currentLang = localStorage.getItem('language') || 'zh';

// 全局变量
let currentImage = null;
let generatedCanvas = null;

// DOM 元素 - 在DOM加载完成后初始化
let fileInput, fileName, subtitleHeight, fontSize, fontColor, outlineColor;
let subtitleText, generateBtn, saveBtn, previewCanvas, previewContainer;
let previewPlaceholder, loadingIndicator, langToggle, langText;

function initDOMElements() {
    fileInput = document.getElementById('fileInput');
    fileName = document.getElementById('fileName');
    subtitleHeight = document.getElementById('subtitleHeight');
    fontSize = document.getElementById('fontSize');
    fontColor = document.getElementById('fontColor');
    outlineColor = document.getElementById('outlineColor');
    subtitleText = document.getElementById('subtitleText');
    generateBtn = document.getElementById('generateBtn');
    saveBtn = document.getElementById('saveBtn');
    previewCanvas = document.getElementById('previewCanvas');
    previewContainer = document.getElementById('previewContainer');
    previewPlaceholder = previewContainer?.querySelector('.preview-placeholder');
    loadingIndicator = document.getElementById('loadingIndicator');
    langToggle = document.getElementById('langToggle');
    langText = document.getElementById('langText');
}

// 国际化函数
function updateLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);
    
    const texts = i18n[lang];
    
    // 更新所有带 data-i18n 属性的元素
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        // 如果是fileName且已选择文件，则跳过（保留文件名）
        // 因为选择文件后，我们移除了data-i18n属性，所以这个元素不会被选中
        if (el === fileName && currentImage) {
            return;
        }
        if (texts[key]) {
            el.textContent = texts[key];
        }
    });
    
    // 更新 placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (texts[key]) {
            el.placeholder = texts[key];
        }
    });
    
    // 更新语言切换按钮文本
    if (langText) {
        langText.textContent = lang === 'zh' ? 'EN' : '中';
    }
    
    // 更新开发者链接文本
    const devLink = document.getElementById('devLink');
    if (devLink) {
        devLink.textContent = lang === 'zh' ? 'Henrik Cheung' : 'Henrik Cheung';
    }
    
    // 更新html lang属性
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
}

// 获取翻译文本
function t(key) {
    return i18n[currentLang][key] || key;
}

// 初始化函数
function init() {
    // 初始化DOM元素
    initDOMElements();
    
    // 检查关键元素是否存在
    if (!fileInput || !fileName || !generateBtn || !saveBtn) {
        console.error('Required DOM elements not found');
        return;
    }
    
    // 初始化语言
    updateLanguage(currentLang);
    
    // 绑定事件
    fileInput.addEventListener('change', handleFileSelect);
    generateBtn.addEventListener('click', generateSubtitleImage);
    saveBtn.addEventListener('click', saveImage);
    
    if (langToggle) {
        langToggle.addEventListener('click', function() {
            const newLang = currentLang === 'zh' ? 'en' : 'zh';
            updateLanguage(newLang);
        });
    }
    
    // 初始化UI
    showPlaceholder();
}

// DOM加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    // DOM已经加载完成
    init();
}

function handleFileSelect(event) {
    try {
        const file = event.target.files[0];
        if (!file) {
            return;
        }

        console.log('File selected:', file.name, file.type, file.size);

        // 文件大小检查（10MB限制）
        if (file.size > 10 * 1024 * 1024) {
            alert(t('fileTooLarge'));
            fileInput.value = '';
            if (fileName) {
                fileName.textContent = t('noFileSelected');
            }
            return;
        }

        // 文件类型检查
        if (!file.type.startsWith('image/')) {
            alert(t('invalidFileType'));
            fileInput.value = '';
            if (fileName) {
                fileName.textContent = t('noFileSelected');
            }
            return;
        }

        // 更新文件名显示
        if (fileName) {
            fileName.textContent = file.name;
            // 移除data-i18n属性，防止被updateLanguage重置
            fileName.removeAttribute('data-i18n');
        }

        // 加载图片
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                currentImage = img;
                console.log('Image loaded successfully:', img.width, 'x', img.height);
                // 清空之前的生成结果
                generatedCanvas = null;
                if (saveBtn) {
                    saveBtn.disabled = true;
                }
                showPlaceholder();
            };
            img.onerror = function() {
                console.error('Image load error');
                alert(t('imageLoadError'));
                currentImage = null;
                if (fileName) {
                    fileName.textContent = t('noFileSelected');
                    fileName.setAttribute('data-i18n', 'noFileSelected');
                }
            };
            img.src = e.target.result;
        };
        reader.onerror = function() {
            console.error('FileReader error');
            alert(t('fileReadError'));
            if (fileName) {
                fileName.textContent = t('noFileSelected');
                fileName.setAttribute('data-i18n', 'noFileSelected');
            }
        };
        reader.readAsDataURL(file);
    } catch (error) {
        console.error('Error in handleFileSelect:', error);
        alert('Error: ' + error.message);
    }
}

// 生成字幕图片事件绑定在init函数中

function generateSubtitleImage() {
    // 验证输入
    if (!currentImage) {
        alert(t('noImageSelected'));
        return;
    }

    const text = subtitleText.value.trim();
    if (!text) {
        alert(t('noTextInput'));
        return;
    }

    // 显示加载状态
    showLoading();

    // 使用 setTimeout 确保 UI 更新
    setTimeout(() => {
        try {
            // 获取参数
            const subHeight = parseInt(subtitleHeight.value) || 40;
            const fontSz = parseInt(fontSize.value) || 20;
            const fColor = fontColor.value;
            const oColor = outlineColor.value;

            // 解析文本，按行分割
            const lines = text.split('\n').filter(line => line.trim() !== '');
            
            if (lines.length === 0) {
                alert(t('invalidText'));
                hideLoading();
                return;
            }

            // 创建 Canvas
            const imgWidth = currentImage.width;
            const imgHeight = currentImage.height;
            
            // 计算字幕区域高度（所有字幕行都在原图下方，统一切割下移效果）
            const canvasWidth = imgWidth;
            const canvasHeight = imgHeight + lines.length * subHeight;

            // 设置 Canvas 尺寸
            previewCanvas.width = canvasWidth;
            previewCanvas.height = canvasHeight;
            
            const ctx = previewCanvas.getContext('2d');

            // 先绘制完整的原始图片
            ctx.drawImage(currentImage, 0, 0);

            // 设置字体样式（字体放大一倍，非粗体）
            const actualFontSize = fontSz * 2;
            ctx.font = `${actualFontSize}px "Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", sans-serif`;
            ctx.textAlign = 'center'; // 文字居中显示
            ctx.textBaseline = 'middle';

            // 字幕阴影遮罩颜色（半透明黑色，透明度降低）
            const backgroundColor = 'rgba(0, 0, 0, 0.4)';

            // 遍历每一行字幕（统一处理：所有行都从原图底部第一行位置切割并下移）
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                // 统一切割下移逻辑：所有行都从原图底部第一行位置切割
                const sourceY = imgHeight - subHeight; // 所有行都从原图底部第一行位置切割
                const destY = imgHeight + i * subHeight; // 下移到原图下方第i行位置
                
                // 从原图提取图片行并复制到目标位置
                if (sourceY >= 0 && sourceY + subHeight <= imgHeight) {
                    // 使用 drawImage 的9参数版本进行裁剪和复制
                    // 从原图的 sourceY 位置提取一行（高度为 subHeight），复制到目标位置
                    ctx.drawImage(
                        currentImage,
                        0, sourceY,          // 源图片的起始位置（x, y）
                        imgWidth, subHeight, // 源图片的裁剪尺寸（宽, 高）
                        0, destY,            // 目标位置（x, y）
                        imgWidth, subHeight  // 目标尺寸（宽, 高）
                    );
                } else {
                    // 如果超出范围，只绘制背景遮罩
                    ctx.fillStyle = backgroundColor;
                    ctx.fillRect(0, destY, canvasWidth, subHeight);
                }

                // 在图片行上绘制阴影遮罩（整行）
                ctx.fillStyle = backgroundColor;
                ctx.fillRect(0, destY, canvasWidth, subHeight);

                // 计算文字垂直位置（在遮罩行内居中）
                const textY = destY + subHeight / 2;

                // 绘制文字（先描边后填充，居中显示）
                ctx.strokeStyle = oColor;
                ctx.lineWidth = 3;
                ctx.lineJoin = 'round';
                ctx.miterLimit = 2;
                
                // 绘制文字轮廓（居中）
                ctx.strokeText(line, canvasWidth / 2, textY);
                
                // 绘制文字填充（居中）
                ctx.fillStyle = fColor;
                ctx.fillText(line, canvasWidth / 2, textY);
            }

            // 保存生成的 Canvas
            generatedCanvas = previewCanvas;

            // 显示预览
            hideLoading();
            showPreview();

            // 启用保存按钮
            saveBtn.disabled = false;

        } catch (error) {
            console.error('生成字幕图片时出错:', error);
            alert(t('generateError') + error.message);
            hideLoading();
        }
    }, 50);
}

// 保存图片事件绑定在init函数中

function saveImage() {
    if (!generatedCanvas) {
        alert(t('noGeneratedImage'));
        return;
    }

    try {
        // 转换为 Blob
        generatedCanvas.toBlob(function(blob) {
            if (!blob) {
                alert(t('saveError'));
                return;
            }

            // 创建下载链接
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // 生成文件名（使用时间戳）
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
            link.download = `subtitle-image-${timestamp}.png`;
            
            // 触发下载
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // 释放 URL 对象
            setTimeout(() => URL.revokeObjectURL(url), 100);
            
            // 提示用户
            alert(t('saveSuccess'));
        }, 'image/png');
    } catch (error) {
        console.error('保存图片时出错:', error);
        alert(t('saveFailed') + error.message);
    }
}

// UI 辅助函数
function showPlaceholder() {
    previewPlaceholder.hidden = false;
    previewCanvas.hidden = true;
    loadingIndicator.hidden = true;
}

function showPreview() {
    previewPlaceholder.hidden = true;
    previewCanvas.hidden = false;
    loadingIndicator.hidden = true;
}

function showLoading() {
    previewPlaceholder.hidden = true;
    previewCanvas.hidden = true;
    loadingIndicator.hidden = false;
}

function hideLoading() {
    loadingIndicator.hidden = true;
}

// 初始化已在init函数中完成

