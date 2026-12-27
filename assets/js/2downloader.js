// Copyright (C) turkbitig.com. All Rights Reserved.

// download as PNG
function downloadAsPng() {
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

    // Set font and other properties early for accurate measurement
    ctx.font = `${styles.fontSize} ${styles.fontFamily}`;
    ctx.direction = 'rtl';
    if ('letterSpacing' in ctx) {
        ctx.letterSpacing = `${letterSpacing}px`;
    }

    function measureTextWithSpacing(str) {
        if (!str) return 0;
        return ctx.measureText(str).width;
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
                    for (const char of word) {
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
    if ('letterSpacing' in ctx) {
        ctx.letterSpacing = `${letterSpacing}px`;
    }
    ctx.textAlign = 'right';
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
    lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        if (line) {
            if (strokeWidth > 0) {
                ctx.strokeText(line, rightX, y);
            }
            ctx.fillText(line, rightX, y);
        }
    });

    // generate PNG
    try {
        const dataUrl = canvas.toDataURL('image/png');
        if (!dataUrl || dataUrl === 'data:,') {
            console.error('Canvas data URL is empty');
            return;
        }
        const now = new Date().toLocaleTimeString('tr-TR', {
            timeZone: 'Europe/Istanbul',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const timeString = now.replace(/:/g, '-');
        const fileName = `turkbitig-${timeString}.png`;
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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
}

function copyGokturk() {
    const element = document.getElementById('gokturk');
    if (!element) return;
    const textToCopy = element.value;

    const clearSelection = () => {
        try {
            element.setSelectionRange(0, 0);
        } catch (_) {
            // ignore if element cannot set selection range
        }
        const sel = document.getSelection();
        if (sel) sel.removeAllRanges();
    };

    element.select();

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                setTimeout(clearSelection, 5000);
            })
            .catch(() => {
                try {
                    document.execCommand('copy');
                } catch (err) {
                    console.error('Failed to copy text: ', err);
                }
                setTimeout(clearSelection, 5000);
            });
    } else {
        try {
            document.execCommand('copy');
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
        setTimeout(clearSelection, 5000);
    }
}

