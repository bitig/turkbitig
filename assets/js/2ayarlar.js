// Copyright (C) turkbitig.com. All Rights Reserved.

document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = 'tbEditorPrefs';
    const textarea = document.getElementById('gokturk');
    const fontPicker = document.getElementById('fontPicker');
    const radios = document.getElementsByName('textProp');
    const newStyleRadio = document.getElementById('newStyle');
    const oldStyleRadio = document.getElementById('oldStyle');

    if (!textarea || !fontPicker) return;

    const computedStyle = window.getComputedStyle(textarea);
    const defaults = {
        fontSize: parseFloat(computedStyle.fontSize) || 60,
        textStroke: 0.0,
        letterSpacing: 0,
        fontIndex: 0
    };

    function loadFontAsync(fontName) {
        if (fontName && document.fonts && document.fonts.load) {
            document.fonts.load(`48px "${fontName}"`).catch(() => {});
        }
    }

    function savePrefs() {
        try {
            const prefs = {
                fontFamily: fontPicker.value,
                fontSize: parseFloat(textarea.style.fontSize) || defaults.fontSize,
                letterSpacing: parseFloat(textarea.style.letterSpacing) || 0,
                textStroke: parseFloat(textarea.style.webkitTextStrokeWidth) || 0,
                style: oldStyleRadio && oldStyleRadio.checked ? 'old' : 'new'
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
        } catch (_) {
            // ignore storage errors
        }
    }

    function applyDefaults() {
        textarea.style.fontSize = defaults.fontSize + 'px';
        textarea.style.letterSpacing = defaults.letterSpacing + 'em';
        textarea.style.webkitTextStrokeWidth = defaults.textStroke + 'em';
        if (fontPicker.options.length > defaults.fontIndex) {
            fontPicker.selectedIndex = defaults.fontIndex;
            textarea.style.fontFamily = fontPicker.options[defaults.fontIndex].value;
            loadFontAsync(fontPicker.value);
        }
        if (newStyleRadio && !newStyleRadio.checked) {
            newStyleRadio.checked = true;
            newStyleRadio.dispatchEvent(new Event('change'));
        }
    }

    function restorePrefs() {
        applyDefaults();
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const prefs = JSON.parse(raw);
            if (!prefs || typeof prefs !== 'object') return;

            if (typeof prefs.fontSize === 'number' && prefs.fontSize >= 12 && prefs.fontSize <= 500) {
                textarea.style.fontSize = prefs.fontSize + 'px';
            }
            if (typeof prefs.letterSpacing === 'number' && prefs.letterSpacing >= -0.14 && prefs.letterSpacing <= 0.6) {
                textarea.style.letterSpacing = prefs.letterSpacing + 'em';
            }
            if (typeof prefs.textStroke === 'number' && prefs.textStroke >= 0 && prefs.textStroke <= 0.1) {
                textarea.style.webkitTextStrokeWidth = prefs.textStroke + 'em';
            }
            if (typeof prefs.fontFamily === 'string') {
                for (let i = 0; i < fontPicker.options.length; i++) {
                    if (fontPicker.options[i].value === prefs.fontFamily) {
                        fontPicker.selectedIndex = i;
                        textarea.style.fontFamily = prefs.fontFamily;
                        loadFontAsync(prefs.fontFamily);
                        break;
                    }
                }
            }
            if (prefs.style === 'old' && oldStyleRadio) {
                oldStyleRadio.checked = true;
                oldStyleRadio.dispatchEvent(new Event('change'));
            } else if (prefs.style === 'new' && newStyleRadio) {
                newStyleRadio.checked = true;
                newStyleRadio.dispatchEvent(new Event('change'));
            }
        } catch (_) {
            // ignore storage errors
        }
    }

    restorePrefs();

    if (newStyleRadio) newStyleRadio.addEventListener('change', savePrefs);
    if (oldStyleRadio) oldStyleRadio.addEventListener('change', savePrefs);

    let radioTimer;
    function pingRadioActivity() {
        clearTimeout(radioTimer);
        radioTimer = setTimeout(() => {
            const defaultRadio = document.querySelector('input[name="textProp"][value="fontSize"]');
            if (defaultRadio) defaultRadio.checked = true;
        }, 10000);
    }

    for (const radio of radios) {
        radio.addEventListener('change', pingRadioActivity);
    }

    function getActiveProperty() {
        for (const radio of radios) {
            if (radio.checked) return radio.value;
        }
        return 'fontSize';
    }

    function modifyProperty(direction) {
        pingRadioActivity();

        const prop = getActiveProperty();

        if (prop === 'fontSize') {
            let current = parseFloat(textarea.style.fontSize) || defaults.fontSize;
            let next = direction === 'up' ? Math.ceil(current * 1.05) : Math.floor(current / 1.05);
            next = Math.max(12, Math.min(next, 500));
            textarea.style.fontSize = next + 'px';
        } else if (prop === 'letterSpacing') {
            let currentStyle = textarea.style.letterSpacing;
            let currentEm = currentStyle.includes('em') ? parseFloat(currentStyle) : 0;
            if (Number.isNaN(currentEm)) currentEm = 0;

            let step = 0.02;
            let nextEm = direction === 'up' ? currentEm + step : currentEm - step;
            nextEm = Math.round(Math.max(-0.14, Math.min(nextEm, 0.6)) * 100) / 100;
            textarea.style.letterSpacing = nextEm + 'em';
        } else if (prop === 'textStroke') {
            let currentStyle = textarea.style.webkitTextStrokeWidth;
            let currentEm = currentStyle.includes('em') ? parseFloat(currentStyle) : 0;
            if (Number.isNaN(currentEm)) currentEm = 0;

            let step = 0.01;
            let nextEm = direction === 'up' ? currentEm + step : currentEm - step;
            nextEm = Math.round(Math.max(0, Math.min(nextEm, 0.1)) * 100) / 100;
            textarea.style.webkitTextStrokeWidth = nextEm + 'em';
        }
        savePrefs();
    }

    function modifyFont(direction) {
        let maxIndex = fontPicker.options.length - 1;
        if (maxIndex < 0) return;

        let currentIndex = fontPicker.selectedIndex;
        if (direction === 'up') {
            fontPicker.selectedIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
        } else if (direction === 'down') {
            fontPicker.selectedIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        }

        textarea.style.fontFamily = fontPicker.value;
        loadFontAsync(fontPicker.value);
        savePrefs();
    }

    fontPicker.addEventListener('change', (e) => {
        textarea.style.fontFamily = e.target.value;
        loadFontAsync(e.target.value);
        savePrefs();
    });

    window.addEventListener('turkbitig:resetStyle', () => {
        applyDefaults();
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (_) {
            // ignore
        }
        const defaultRadio = document.querySelector('input[name="textProp"][value="fontSize"]');
        if (defaultRadio) defaultRadio.checked = true;
    });

    function setupHoldAction(btnId, actionFn) {
        const btn = document.getElementById(btnId);
        if (!btn) return;

        let intervalId = null;
        let timeoutId = null;

        const endHold = () => {
            if (timeoutId !== null) {
                clearTimeout(timeoutId);
                timeoutId = null;
            }
            if (intervalId !== null) {
                clearInterval(intervalId);
                intervalId = null;
            }
        };

        const startHold = (e) => {
            if (e.type === 'mousedown' && e.button !== 0) return;
            if (e.type === 'touchstart' && e.cancelable) {
                e.preventDefault();
            }
            endHold();
            actionFn();
            timeoutId = setTimeout(() => {
                intervalId = setInterval(actionFn, 100);
            }, 400);
        };

        btn.addEventListener('mousedown', startHold);
        btn.addEventListener('mouseup', endHold);
        btn.addEventListener('mouseleave', endHold);

        btn.addEventListener('touchstart', startHold, { passive: false });
        btn.addEventListener('touchend', endHold);
        btn.addEventListener('touchcancel', endHold);

        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                actionFn();
            }
        });

        window.addEventListener('blur', endHold);
    }

    setupHoldAction('btnPlus', () => modifyProperty('up'));
    setupHoldAction('btnMinus', () => modifyProperty('down'));
    setupHoldAction('btnUp', () => modifyFont('up'));
    setupHoldAction('btnDown', () => modifyFont('down'));
});
