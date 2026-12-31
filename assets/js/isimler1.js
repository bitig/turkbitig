// Copyright (C) turkbitig.com. All Rights Reserved.

const textContainer = document.getElementById('isim');
const measureCanvas = document.createElement('canvas');
const measureCtx = measureCanvas.getContext('2d');

// adjust font size
function measureTextWidth(text, fontFamily, fontSize) {
  if (!measureCtx) return 0;
  measureCtx.font = `${fontSize}px ${fontFamily}`;
  return measureCtx.measureText(text).width;
}

function adjustFontSize() {
  const container = document.getElementById('isim');
  if (!container) return;

  const containerWidth = container.offsetWidth;
  if (containerWidth <= 0) return;

  const desiredWidth = containerWidth * 0.96;
  const text = (container.innerText || container.textContent || '').trim();
  if (!text) return;

  const computed = window.getComputedStyle(container);
  const fontFamily = computed.fontFamily;
  const currentFontSize = parseFloat(computed.fontSize) || 48;
  const currentWidth = measureTextWidth(text, fontFamily, currentFontSize);
  if (currentWidth === 0) return; // avoid division by zero

  const scale = desiredWidth / currentWidth;
  let newFontSize = currentFontSize * scale;
  // clamp the font size between 16px and 130px
  newFontSize = Math.max(16, Math.min(130, newFontSize));
  container.style.fontSize = newFontSize + 'px';
}

function bindFontButton(buttonId, fontFamily) {
  const btn = document.getElementById(buttonId);
  if (!btn || !textContainer) return;
  btn.addEventListener('click', function () {
    textContainer.style.fontFamily = fontFamily;
    adjustFontSize();
    if (document.fonts && document.fonts.load) {
      document.fonts.load(`48px "${fontFamily}"`).then(adjustFontSize).catch(() => {});
    }
  });
}

// select font
bindFontButton('kultigink', 'kultigink');
bindFontButton('gokturkkalembold', 'gokturkkalemk');
bindFontButton('cizgi', 'cizgi');
bindFontButton('tamga', 'tbldamga2');

// adjust font size on window resize and once web fonts finish loading
window.addEventListener('resize', adjustFontSize);
adjustFontSize();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(adjustFontSize);
}

// time hh-mm-ss
function getIstanbulFormattedTime() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const parts = formatter.formatToParts(now);
  let hh = '00', mm = '00', ss = '00';
  parts.forEach(({ type, value }) => {
    if (type === 'hour') hh = value;
    if (type === 'minute') mm = value;
    if (type === 'second') ss = value;
  });
  return `${hh}-${mm}-${ss}`;
}

function _isimIsTouchDevice() {
  return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
}

// download / share button
const downloadBtn = document.getElementById('downloadBtn');
if (downloadBtn) {
  downloadBtn.addEventListener('click', async function() {
    const element = document.getElementById('isim');
    if (!element) return;

    const text = (element.innerText || element.textContent || '').trim();
    if (!text) {
      alert('İndirilecek metin yok');
      return;
    }

    const computedStyle = window.getComputedStyle(element);
    const fontSize = parseFloat(computedStyle.fontSize) || 48;
    const font = `${computedStyle.fontSize} ${computedStyle.fontFamily}`;
    if (document.fonts && document.fonts.load) {
      try {
        await document.fonts.load(font);
      } catch (_) {
        // proceed with fallback font
      }
    }

    const bgColor = computedStyle.backgroundColor;

    // temporary canvas to measure text metrics
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;
    tempCtx.font = font;
    const metrics = tempCtx.measureText(text);

    const left = typeof metrics.actualBoundingBoxLeft === 'number' ? metrics.actualBoundingBoxLeft : 0;
    const right = typeof metrics.actualBoundingBoxRight === 'number' ? metrics.actualBoundingBoxRight : metrics.width;
    const ascent = typeof metrics.actualBoundingBoxAscent === 'number' ? metrics.actualBoundingBoxAscent : fontSize * 0.8;
    const descent = typeof metrics.actualBoundingBoxDescent === 'number' ? metrics.actualBoundingBoxDescent : fontSize * 0.2;

    const textWidth = Math.max(metrics.width, right + left);
    const textHeight = Math.max(fontSize, ascent + descent);

    const padding = 10;
    const cssWidth = Math.max(1, Math.ceil(textWidth + 2 * padding));
    const cssHeight = Math.max(1, Math.ceil(textHeight + 2 * padding));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(cssWidth * dpr);
    canvas.height = Math.ceil(cssHeight * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // background color
    ctx.fillStyle = (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') ? bgColor : '#fff';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // font and text properties
    ctx.font = font;
    ctx.fillStyle = computedStyle.color || '#000';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // position with padding
    const x = padding + left;
    const y = padding + ascent;

    ctx.fillText(text, x, y);

    const timeStr = getIstanbulFormattedTime();
    const fileName = `isim-${timeStr}-turkbitig.png`;

    try {
      const blob = await new Promise(resolve => {
        if (canvas.toBlob) {
          canvas.toBlob(resolve, 'image/png');
        } else {
          resolve(null);
        }
      });

      if (blob && _isimIsTouchDevice() && typeof File !== 'undefined' && navigator.canShare && navigator.share) {
        try {
          const file = new File([blob], fileName, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: document.title || 'Türk Bitig' });
            return;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      const link = document.createElement('a');
      link.download = fileName;
      if (blob) {
        const url = URL.createObjectURL(blob);
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      } else {
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error('Error generating PNG: ', err);
    }
  });
}

// copy text
function copyElementContent(btn) {
  const element = document.getElementById('isim');
  if (!element) return;

  const text = (element.innerText || element.textContent || '').trim();
  if (!text) return;

  const copyBtn = btn || document.querySelector('button[onclick*="copyElementContent"]');
  const showFeedback = () => {
    element.classList.add('copied-flash');
    clearTimeout(element._flashTimer);
    element._flashTimer = setTimeout(() => {
      element.classList.remove('copied-flash');
    }, 900);

    if (copyBtn) {
      if (!copyBtn.dataset.origText) copyBtn.dataset.origText = copyBtn.textContent;
      copyBtn.textContent = 'Kopyalandı ✓';
      clearTimeout(copyBtn._copyTimer);
      copyBtn._copyTimer = setTimeout(() => {
        copyBtn.textContent = copyBtn.dataset.origText;
      }, 1800);
    }
  };

  const selectAndFallbackCopy = () => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
    try {
      document.execCommand('copy');
      showFeedback();
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
    setTimeout(() => {
      const s = window.getSelection();
      if (s) s.removeAllRanges();
    }, 900);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(showFeedback)
      .catch(selectAndFallbackCopy);
  } else {
    selectAndFallbackCopy();
  }
}
