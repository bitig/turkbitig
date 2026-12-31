// Copyright (C) turkbitig.com. All Rights Reserved.

const _tbSegmenter = typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('tr', { granularity: 'grapheme' })
    : null;

function _tbSplitGraphemes(str) {
    if (!str) return [];
    if (_tbSegmenter) {
        return Array.from(_tbSegmenter.segment(str), s => s.segment);
    }
    return Array.from(str);
}

function _tbIsTouchDevice() {
    return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
}

function _tbShowCopyFeedback(btn) {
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

function _tbDownloadBlob(blob, fileName, fallbackDataUrl) {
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

async function _tbExportCanvasPng(canvas, fileName) {
    const blob = await new Promise(resolve => {
        if (canvas.toBlob) {
            canvas.toBlob(resolve, 'image/png');
        } else {
            resolve(null);
        }
    });

    if (blob && _tbIsTouchDevice() && typeof File !== 'undefined' && navigator.canShare && navigator.share) {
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
        _tbDownloadBlob(blob, fileName, null);
        return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    if (!dataUrl || dataUrl === 'data:,') {
        console.error('Canvas data URL is empty');
        return;
    }
    _tbDownloadBlob(null, fileName, dataUrl);
}

// download or share as PNG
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
    const fontSize = parseFloat(styles.fontSize) || 60;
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
    const backgroundColor = styles.backgroundColor || 'transparent';
    const fontColor = styles.color || 'black';
    const strokeColor = styles.webkitTextStrokeColor || 'black';

    const supportsNativeSpacing = 'letterSpacing' in ctx;
    const useManualSpacing = !supportsNativeSpacing && letterSpacing !== 0;

    // Set font and other properties early for accurate measurement
    ctx.font = `${styles.fontSize} ${styles.fontFamily}`;
    ctx.direction = 'rtl';
    if (supportsNativeSpacing) {
        ctx.letterSpacing = `${letterSpacing}px`;
    }

    function measureTextWithSpacing(str) {
        if (!str) return 0;
        if (!useManualSpacing) {
            return ctx.measureText(str).width;
        }
        const graphemes = _tbSplitGraphemes(str);
        if (graphemes.length === 0) return 0;
        let total = 0;
        for (const g of graphemes) total += ctx.measureText(g).width;
        return total + letterSpacing * (graphemes.length - 1);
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
                    for (const char of _tbSplitGraphemes(word)) {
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

    // apply background color
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // text properties
    ctx.font = `${styles.fontSize} ${styles.fontFamily}`;
    ctx.direction = 'rtl';
    if (supportsNativeSpacing) {
        ctx.letterSpacing = `${letterSpacing}px`;
    }
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fontColor;
    if (strokeWidth > 0) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = 'round';
    }

    // render lines
    const startY = paddingTop + strokeWidth + lineHeight / 2;
    const rightX = cssWidth - paddingRight - strokeWidth;
    if (useManualSpacing) {
        ctx.textAlign = 'left';
        lines.forEach((line, index) => {
            const y = startY + index * lineHeight;
            if (!line) return;
            const graphemes = _tbSplitGraphemes(line);
            let x = rightX;
            graphemes.forEach((grapheme, i) => {
                const width = ctx.measureText(grapheme).width;
                x -= width;
                if (strokeWidth > 0) ctx.strokeText(grapheme, x, y);
                ctx.fillText(grapheme, x, y);
                if (i < graphemes.length - 1) x -= letterSpacing;
            });
        });
    } else {
        ctx.textAlign = 'right';
        lines.forEach((line, index) => {
            const y = startY + index * lineHeight;
            if (line) {
                if (strokeWidth > 0) {
                    ctx.strokeText(line, rightX, y);
                }
                ctx.fillText(line, rightX, y);
            }
        });
    }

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
        const fileName = `turkbitig-${timeString}.png`;
        await _tbExportCanvasPng(canvas, fileName);
    } catch (err) {
        console.error('Error generating PNG: ', err);
    }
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
    window.dispatchEvent(new CustomEvent('turkbitig:resetStyle'));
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
            _tbShowCopyFeedback(btn);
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
                _tbShowCopyFeedback(btn);
            })
            .catch(fallbackCopy);
    } else {
        fallbackCopy();
    }
}
