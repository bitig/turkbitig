// Copyright (C) turkbitig.com. All Rights Reserved.

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('tr', { granularity: 'grapheme' })
    : null;

function splitGraphemes(str) {
    if (!str) return [];
    if (segmenter) {
        return Array.from(segmenter.segment(str), s => s.segment);
    }
    return Array.from(str);
}

function _kbIsTouchDevice() {
    return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
}

function _kbShowCopyFeedback(btn) {
    if (!btn) return;
    if (!btn.dataset.origText) {
        btn.dataset.origText = btn.textContent;
    }
    btn.textContent = 'Kopyalandı ✓';
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
        btn.textContent = btn.dataset.origText;
    }, 1800);
}

function _kbDownloadBlob(blob, fileName, fallbackDataUrl) {
    const link = document.createElement('a');
    link.download = fileName;
    if (blob) {
        const url = URL.createObjectURL(blob);
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    } else if (fallbackDataUrl) {
        link.href = fallbackDataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

async function _kbExportCanvasPng(canvas, fileName) {
    const blob = await new Promise(resolve => {
        if (canvas.toBlob) {
            canvas.toBlob(resolve, 'image/png');
        } else {
            resolve(null);
        }
    });

    if (blob && _kbIsTouchDevice() && typeof File !== 'undefined' && navigator.canShare && navigator.share) {
        try {
            const file = new File([blob], fileName, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: 'Türk Bitig' });
                return;
            }
        } catch (err) {
            if (err && err.name === 'AbortError') return;
        }
    }

    if (blob) {
        _kbDownloadBlob(blob, fileName, null);
        return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    if (!dataUrl || dataUrl === 'data:,') {
        console.error('Canvas data URL is empty');
        return;
    }
    _kbDownloadBlob(null, fileName, dataUrl);
}

function changeLetterSpacing(action) {
    const element = document.getElementById('gokturk');
    if (!element) return;
    const styles = window.getComputedStyle(element);
    const currentSpacingPx = parseFloat(styles.letterSpacing) || 0;
    const fontSize = parseFloat(styles.fontSize) || 36;
    let spacingEm = currentSpacingPx / fontSize;

    const increment = 0.02; // in em
    if (action === 'increase') {
        spacingEm = Math.min(0.38, spacingEm + increment);
    } else if (action === 'decrease') {
        spacingEm = Math.max(-0.14, spacingEm - increment);
    }

    spacingEm = Math.round(spacingEm * 100) / 100;
    element.style.letterSpacing = `${spacingEm}em`;
}

function changeSize(action) {
    const element = document.getElementById('gokturk');
    if (!element) return;
    const currentSize = window.getComputedStyle(element).fontSize;
    const sizeNum = parseFloat(currentSize) || 36;
    let target = sizeNum;

    if (action === 'increase') {
        target = sizeNum * 1.08;
    } else if (action === 'decrease') {
        target = sizeNum * 0.92;
    }

    let newSize = Math.round(target / 2) * 2;

    if (action === 'increase' && newSize > 800) {
        newSize = 800;
    } else if (action === 'decrease' && newSize < 16) {
        newSize = 14;
    }

    element.style.fontSize = `${newSize}px`;
}

function changeFont(fontName) {
    const element = document.getElementById('gokturk');
    if (element) {
        element.style.fontFamily = fontName;
        if (fontName && document.fonts && document.fonts.load) {
            document.fonts.load(`48px "${fontName}"`).catch(() => {});
        }
    }
}

const fontRadioGroup = document.getElementById('fontRadioGroup');
if (fontRadioGroup) {
    fontRadioGroup.addEventListener('change', function(event) {
        if (event.target && event.target.value) {
            changeFont(event.target.value);
        }
    });
}

function changeColor(color) {
    const fontColorInput = document.getElementById('fontColor');
    const element = document.getElementById('gokturk');
    if (fontColorInput) fontColorInput.value = color;
    if (element) element.style.color = color;
}

function changeBgColor(color) {
    const bgColorInput = document.getElementById('bgColor');
    const element = document.getElementById('gokturk');
    if (bgColorInput) bgColorInput.value = color;
    if (element) element.style.backgroundColor = color;
}

function copyGokturk(btn) {
    const element = document.getElementById('gokturk');
    if (!element) return;
    const textToCopy = element.value;
    if (!textToCopy) return;

    const fallbackCopy = () => {
        element.select();
        try {
            document.execCommand('copy');
            _kbShowCopyFeedback(btn);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
        setTimeout(() => {
            try {
                element.setSelectionRange(0, 0);
            } catch (_) {
                // ignore
            }
            const sel = document.getSelection();
            if (sel) sel.removeAllRanges();
        }, 1200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                _kbShowCopyFeedback(btn);
            })
            .catch(fallbackCopy);
    } else {
        fallbackCopy();
    }
}

function changeStrokeSize(action) {
    const element = document.getElementById('gokturk');
    if (!element) return;
    const currentStrokeWidth = window.getComputedStyle(element).webkitTextStrokeWidth || '0px';
    let strokeNum = parseFloat(currentStrokeWidth) || 0;

    if (action === 'increase' && strokeNum < 99) {
        strokeNum += 1;
    } else if (action === 'decrease' && strokeNum > 0) {
        strokeNum -= 1;
    }

    element.style.webkitTextStrokeWidth = `${strokeNum}px`;
    element.style.textStrokeWidth = `${strokeNum}px`;
}

function changeStrokeColor(color) {
    const element = document.getElementById('gokturk');
    if (!element) return;
    element.style.webkitTextStrokeColor = color;
    element.style.textStrokeColor = color;
}

async function downloadAsPng() {
    const element = document.getElementById('gokturk');
    if (!element) return;

    let text = '';
    if (
        typeof element.selectionStart === 'number' &&
        typeof element.selectionEnd === 'number' &&
        element.selectionStart !== element.selectionEnd
    ) {
        text = element.value.slice(element.selectionStart, element.selectionEnd);
    }
    if (!text) {
        text = element.value || '';
    }
    if (text === '') text = ' ';

    const styles = window.getComputedStyle(element);
    if (document.fonts && document.fonts.load) {
        try {
            await document.fonts.load(`${styles.fontSize} ${styles.fontFamily}`);
        } catch (_) {
            // proceed with fallback font
        }
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Canvas context not supported');
        return;
    }

    // style properties
    const fontSize = parseFloat(styles.fontSize) || 36;
    const strokeWidth = parseFloat(styles.webkitTextStrokeWidth || '0') || 0;
    const letterSpacing = parseFloat(styles.letterSpacing) || 0;
    const paddingLeft = parseFloat(styles.paddingLeft) || 0;
    const paddingRight = parseFloat(styles.paddingRight) || 0;
    const paddingTop = parseFloat(styles.paddingTop) || 0;
    const paddingBottom = parseFloat(styles.paddingBottom) || 0;
    const borderLeftWidth = parseFloat(styles.borderLeftWidth) || 0;
    const borderRightWidth = parseFloat(styles.borderRightWidth) || 0;
    const availableWidth = Math.max(
        fontSize,
        element.offsetWidth - paddingLeft - paddingRight - borderLeftWidth - borderRightWidth
    );

    ctx.font = `${styles.fontSize} ${styles.fontFamily}`;

    function measureTextWithSpacing(str) {
        const graphemes = splitGraphemes(str);
        if (graphemes.length === 0) return 0;
        const widths = graphemes.map(g => ctx.measureText(g).width);
        return widths.reduce((sum, w) => sum + w, 0) + letterSpacing * (graphemes.length - 1);
    }

    // wrap lines
    const explicitLines = text.split('\n');
    const lines = [];
    for (const explicitLine of explicitLines) {
        const words = explicitLine.split(' ');
        let currentLine = '';
        for (const word of words) {
            if (word === '') {
                if (currentLine) currentLine += ' ';
                continue;
            }
            const testLine = currentLine + (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + word;
            if (measureTextWithSpacing(testLine) <= availableWidth) {
                currentLine = testLine;
            } else {
                if (currentLine) {
                    lines.push(currentLine);
                    currentLine = '';
                }
                if (measureTextWithSpacing(word) <= availableWidth) {
                    currentLine = word;
                } else {
                    let subWord = '';
                    for (const char of splitGraphemes(word)) {
                        const testSubWord = subWord + char;
                        if (subWord && measureTextWithSpacing(testSubWord) > availableWidth) {
                            lines.push(subWord);
                            subWord = char;
                        } else {
                            subWord = testSubWord;
                        }
                    }
                    currentLine = subWord;
                }
            }
        }
        lines.push(currentLine || '');
    }

    // dimensions
    let maxGlyphHeight = 0;
    for (const line of lines) {
        if (!line) continue;
        const m = ctx.measureText(line);
        const h = (m.actualBoundingBoxAscent || 0) + (m.actualBoundingBoxDescent || 0);
        if (h > maxGlyphHeight) maxGlyphHeight = h;
    }
    const lineHeight = (maxGlyphHeight || fontSize) * 1.2;
    const textHeight = lines.length * lineHeight;
    const lineWidths = lines.map(line => measureTextWithSpacing(line));
    const textWidth = Math.max(...lineWidths, 0);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssWidth = Math.max(1, Math.ceil(textWidth + strokeWidth * 2 + paddingLeft + paddingRight));
    const cssHeight = Math.max(1, Math.ceil(textHeight + strokeWidth * 2 + paddingTop + paddingBottom));
    canvas.width = Math.ceil(cssWidth * dpr);
    canvas.height = Math.ceil(cssHeight * dpr);
    ctx.scale(dpr, dpr);

    // background
    ctx.fillStyle = styles.backgroundColor || 'transparent';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // text properties
    ctx.font = `${styles.fontSize} ${styles.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = styles.color || 'black';
    if (strokeWidth > 0) {
        ctx.strokeStyle = styles.webkitTextStrokeColor || 'black';
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = 'round';
    }

    // render lines RTL grapheme by grapheme
    const startY = paddingTop + strokeWidth + lineHeight / 2;
    const rightX = cssWidth - paddingRight - strokeWidth;
    lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        if (line) {
            const graphemes = splitGraphemes(line);
            let x = rightX;
            graphemes.forEach((grapheme, i) => {
                const width = ctx.measureText(grapheme).width;
                x -= width;
                if (strokeWidth > 0) {
                    ctx.strokeText(grapheme, x, y);
                }
                ctx.fillText(grapheme, x, y);
                if (i < graphemes.length - 1) {
                    x -= letterSpacing;
                }
            });
        }
    });

    // generate PNG
    try {
        const now = new Date().toLocaleTimeString('tr-TR', {
            timeZone: 'Europe/Istanbul',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const timeString = now.replace(/:/g, '-');
        const fileName = `gokturkce-${timeString}-turkbitig.png`;
        await _kbExportCanvasPng(canvas, fileName);
    } catch (err) {
        console.error('Error generating PNG: ', err);
    }
}

const keyboard = document.getElementById('keyboard');
if (keyboard) {
    keyboard.addEventListener('click', function (event) {
        const btn = event.target.closest('button[data-key]');
        if (!btn) return;

        const key = btn.getAttribute('data-key');
        const output = document.getElementById('gokturk');
        if (!output || key === null) return;

        const start = output.selectionStart ?? output.value.length;
        const end = output.selectionEnd ?? output.value.length;

        if (key === 'backspace') {
            if (start === end && start > 0) {
                const textBefore = output.value.slice(0, start);
                const segments = splitGraphemes(textBefore);
                if (segments.length > 0) {
                    const lastSegment = segments[segments.length - 1];
                    const newStart = start - lastSegment.length;
                    output.value = output.value.slice(0, newStart) + output.value.slice(end);
                    output.selectionStart = output.selectionEnd = newStart;
                }
            } else {
                output.value = output.value.slice(0, start) + output.value.slice(end);
                output.selectionStart = output.selectionEnd = start;
            }
        } else if (key === 'delete') {
            output.value = '';
            output.selectionStart = output.selectionEnd = 0;
        } else {
            output.value = output.value.slice(0, start) + key + output.value.slice(end);
            output.selectionStart = output.selectionEnd = start + key.length;
        }
        output.focus();
    });
}

function copyDifferentValues(button) {
    if (!button) return;
    const latin = document.getElementById('latin');
    const gokturk = document.getElementById('gokturk');
    if (latin) latin.value = button.getAttribute('data-latin-text') || '';
    if (gokturk) gokturk.value = button.getAttribute('data-gokturk-text') || '';
}

function clearText() {
    const latin = document.getElementById('latin');
    const gokturk = document.getElementById('gokturk');
    if (latin) latin.value = '';
    if (gokturk) gokturk.value = '';
}
