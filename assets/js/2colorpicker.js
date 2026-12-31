// Copyright (C) turkbitig.com. All Rights Reserved.

(() => {
  const STORAGE_KEY = 'tbColorPrefs';

  // layout (CSS pixels)
  const tabBarHeight = 22;
  const colorCellHeight = 9;
  const gridCols = 16;
  const gridRows = 6;
  const colors = generateColors();

  const gridHeight = gridRows * colorCellHeight; // 54px
  const totalCanvasHeight = tabBarHeight + gridHeight; // 76px

  // color variables
  let fontColor = '';
  let bgColor = '';
  let strokeColor = 'hsl(0, 0%, 0%)';
  let currentProperty = "fontColor";

  function loadColorPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        if (typeof saved.fontColor === 'string') fontColor = saved.fontColor;
        if (typeof saved.bgColor === 'string') bgColor = saved.bgColor;
        if (typeof saved.strokeColor === 'string' && saved.strokeColor) strokeColor = saved.strokeColor;
      }
    } catch (_) {
      // ignore storage errors
    }
  }

  function saveColorPrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ fontColor, bgColor, strokeColor }));
    } catch (_) {
      // ignore storage errors
    }
  }

  function clearColorPrefs() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // ignore storage errors
    }
  }

  // color array for the grid
  function generateColors() {
    const arr = [];
    for (let row = 0; row < gridRows; row++) {
      for (let col = 0; col < gridCols; col++) {
        let color;
        if (col === 0) {
          // Intermediate grays (15%-85%) so pure black/white stay unique to the special column
          const l = 15 + Math.round(70 * (row / (gridRows - 1)));
          color = `hsl(0, 0%, ${l}%)`;
        } else {
          const h = (col - 1) * (360 / (gridCols - 1));
          const s = 100;
          const l = 10 + Math.round(80 * (row / (gridRows - 1)));
          color = `hsl(${h}, ${s}%, ${l}%)`;
        }
        arr.push(color);
      }
    }
    return arr;
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  // tabs at the top
  function drawHorizontalTabs(ctx, displayWidth, numberOfTabs) {
    const tabWidth = displayWidth / numberOfTabs;
    const dark = isDarkTheme();
    const tabs = [
      { label: 'Yazı', property: 'fontColor' },
      { label: 'Arka', property: 'bgColor' },
      { label: 'Kıyı', property: 'strokeColor' }
    ];
    ctx.textBaseline = "middle";
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = "center";
    for (let i = 0; i < tabs.length; i++) {
      const x = i * tabWidth;
      const y = 0;
      const isActive = (currentProperty === tabs[i].property);
      if (dark) {
        ctx.fillStyle = isActive ? "#323944" : "#1b1f24";
      } else {
        ctx.fillStyle = isActive ? "#fff" : "#ddd";
      }
      ctx.fillRect(x, y, tabWidth, tabBarHeight);
      if (i === 1) {
        ctx.strokeStyle = dark ? "#555e6b" : "#333";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + tabBarHeight);
        ctx.moveTo(x + tabWidth, y);
        ctx.lineTo(x + tabWidth, y + tabBarHeight);
        ctx.stroke();
      }
      if (dark) {
        ctx.fillStyle = isActive ? "#f1f3f5" : "#aeb6c2";
      } else {
        ctx.fillStyle = "#000";
      }
      ctx.fillText(tabs[i].label, x + tabWidth / 2, y + tabBarHeight / 2);
    }
  }

  // color grid
  function drawColorGrid(ctx, offsetX, offsetY, specialColumnWidth, colorCellWidth, cellHeight) {
    const specialCellHeight = gridHeight / 3; // 18px each

    // black
    ctx.fillStyle = 'hsl(0, 0%, 0%)';
    ctx.fillRect(offsetX, offsetY, specialColumnWidth, specialCellHeight);

    // white
    ctx.fillStyle = 'hsl(0, 0%, 100%)';
    ctx.fillRect(offsetX, offsetY + specialCellHeight, specialColumnWidth, specialCellHeight);

    // transparent
    ctx.beginPath();
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 2;
    ctx.moveTo(offsetX, offsetY + 2 * specialCellHeight);
    ctx.lineTo(offsetX + specialColumnWidth, offsetY + 2 * specialCellHeight);
    ctx.stroke();

    ctx.fillStyle = '#ccc';
    ctx.fillRect(offsetX, offsetY + 2 * specialCellHeight, specialColumnWidth, specialCellHeight);

    ctx.fillStyle = '#fff';
    for (let y = 0; y < specialCellHeight; y += 6) {
      for (let x = 0; x < specialColumnWidth; x += 6) {
        if ((x + y) % 12 === 0) {
          ctx.fillRect(offsetX + x, offsetY + 2 * specialCellHeight + y, 6, 6);
        }
      }
    }

    // main color grid
    let idx = 0;
    for (let row = 0; row < gridRows; row++) {
      for (let col = 0; col < gridCols; col++) {
        ctx.fillStyle = colors[idx++];
        ctx.fillRect(
          offsetX + specialColumnWidth + col * colorCellWidth,
          offsetY + row * cellHeight,
          colorCellWidth + 0.5,
          cellHeight + 0.5
        );
      }
    }
  }

  // selected color
  function drawSelectionOnGrid(ctx, selectedColor, offsetX, offsetY, specialColumnWidth, colorCellWidth, cellHeight) {
    if (!selectedColor) return;
    ctx.save();
    ctx.lineWidth = 2;
    const specialCellHeight = gridHeight / 3;
    if (selectedColor === 'hsl(0, 0%, 0%)') {
      ctx.strokeStyle = "#FF0";
      ctx.strokeRect(offsetX + 1, offsetY + 1, specialColumnWidth - 2, specialCellHeight - 2);
    } else if (selectedColor === 'hsl(0, 0%, 100%)') {
      ctx.strokeStyle = "#000";
      ctx.strokeRect(offsetX + 1, offsetY + specialCellHeight + 1, specialColumnWidth - 2, specialCellHeight - 2);
    } else if (selectedColor === "transparent") {
      ctx.strokeStyle = "#000";
      ctx.strokeRect(offsetX + 1, offsetY + 2 * specialCellHeight + 1, specialColumnWidth - 2, specialCellHeight - 2);
    } else {
      const idx = colors.indexOf(selectedColor);
      if (idx !== -1) {
        const row = Math.floor(idx / gridCols);
        const col = idx % gridCols;
        ctx.strokeStyle = "#000";
        ctx.strokeRect(
          offsetX + specialColumnWidth + col * colorCellWidth + 0.5,
          offsetY + row * cellHeight + 0.5,
          colorCellWidth - 1,
          cellHeight - 1
        );
      }
    }
    ctx.restore();
  }

  // get/set current color
  function getCurrentColor() {
    if (currentProperty === "fontColor") return fontColor;
    if (currentProperty === "bgColor") return bgColor;
    if (currentProperty === "strokeColor") return strokeColor;
    return "";
  }

  function setCurrentColor(val) {
    if (currentProperty === "fontColor") fontColor = val;
    else if (currentProperty === "bgColor") bgColor = val;
    else if (currentProperty === "strokeColor") strokeColor = val;
  }

  // color picker with HiDPI support
  function setupPickerWithTabs(container, canvas, updatePreview) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let picking = false;
    let startedInTabs = false;
    let displayWidth = 0;
    const numberOfTabs = 3;

    function resizeCanvas() {
      displayWidth = container.clientWidth;
      if (displayWidth <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(displayWidth * dpr);
      canvas.height = Math.round(totalCanvasHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redrawFullCanvas();
    }

    function redrawFullCanvas() {
      if (displayWidth <= 0) return;
      ctx.clearRect(0, 0, displayWidth, totalCanvasHeight);
      const specialColumnWidth = 0.16 * displayWidth;
      const colorGridWidth = displayWidth - specialColumnWidth;
      const colorCellWidth = colorGridWidth / gridCols;
      drawHorizontalTabs(ctx, displayWidth, numberOfTabs);
      drawColorGrid(ctx, 0, tabBarHeight, specialColumnWidth, colorCellWidth, colorCellHeight);
      drawSelectionOnGrid(ctx, getCurrentColor(), 0, tabBarHeight, specialColumnWidth, colorCellWidth, colorCellHeight);
    }

    function pickColorAt(x, y) {
      if (displayWidth <= 0) return;
      const tabWidth = displayWidth / numberOfTabs;
      const specialColumnWidth = 0.16 * displayWidth;
      const colorGridWidth = displayWidth - specialColumnWidth;
      const colorCellWidth = colorGridWidth / gridCols;

      if (y < tabBarHeight) {
        const tabIndex = Math.floor(x / tabWidth);
        const tabs = [
          { property: "fontColor" },
          { property: "bgColor" },
          { property: "strokeColor" }
        ];
        if (tabIndex >= 0 && tabIndex < tabs.length) {
          currentProperty = tabs[tabIndex].property;
          redrawFullCanvas();
        }
        return;
      }

      if (y < tabBarHeight + gridHeight) {
        const gridX = x;
        const gridY = y - tabBarHeight;
        const specialCellHeight = gridHeight / 3;
        let color = "";
        if (gridX >= 0 && gridX < specialColumnWidth) {
          if (gridY >= 0 && gridY < specialCellHeight) color = 'hsl(0, 0%, 0%)';
          else if (gridY >= specialCellHeight && gridY < 2 * specialCellHeight) color = 'hsl(0, 0%, 100%)';
          else if (gridY >= 2 * specialCellHeight && gridY < 3 * specialCellHeight) color = "transparent";
        } else if (gridX >= specialColumnWidth && gridX < displayWidth) {
          const col = Math.floor((gridX - specialColumnWidth) / colorCellWidth);
          const row = Math.floor(gridY / colorCellHeight);
          if (col >= 0 && col < gridCols && row >= 0 && row < gridRows) {
            const idx = row * gridCols + col;
            color = colors[idx];
          }
        }
        if (color) {
          setCurrentColor(color);
          saveColorPrefs();
          redrawFullCanvas();
          updatePreview();
        }
      }
    }

    const stopPicking = () => {
      picking = false;
      startedInTabs = false;
    };

    canvas.addEventListener("mousedown", function (e) {
      picking = true;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      startedInTabs = (y < tabBarHeight);
      pickColorAt(x, y);
    });

    canvas.addEventListener("mousemove", function (e) {
      if (picking && !startedInTabs) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        let y = e.clientY - rect.top;
        if (y < tabBarHeight) y = tabBarHeight;
        pickColorAt(x, y);
      }
    });

    document.addEventListener("mouseup", stopPicking);

    canvas.addEventListener("touchstart", function (e) {
      if (!e.touches.length) return;
      picking = true;
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      startedInTabs = (y < tabBarHeight);
      pickColorAt(x, y);
      e.preventDefault();
    }, { passive: false });

    canvas.addEventListener("touchmove", function (e) {
      if (picking && !startedInTabs && e.touches.length) {
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        let y = touch.clientY - rect.top;
        if (y < tabBarHeight) y = tabBarHeight;
        pickColorAt(x, y);
        e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener("touchend", stopPicking);
    document.addEventListener("touchcancel", stopPicking);
    window.addEventListener("resize", resizeCanvas);

    if (typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(() => {
        redrawFullCanvas();
        updatePreview();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"]
      });
    }

    window.addEventListener('turkbitig:resetStyle', () => {
      fontColor = '';
      bgColor = '';
      strokeColor = 'hsl(0, 0%, 0%)';
      currentProperty = 'fontColor';
      clearColorPrefs();
      const ct = document.getElementById("gokturk");
      if (ct) {
        ct.style.color = '';
        ct.style.background = '';
        ct.style.webkitTextStrokeColor = '';
        ct.style.textStrokeColor = '';
      }
      redrawFullCanvas();
    });

    resizeCanvas();
  }

  function updatePreview() {
    const ct = document.getElementById("gokturk");
    if (!ct) return;
    if (fontColor) {
      ct.style.color = fontColor === "transparent" ? (isDarkTheme() ? "#e4e6eb" : "#000") : fontColor;
    }
    if (bgColor) {
      ct.style.background = bgColor === "transparent" ? "transparent" : bgColor;
    }
    ct.style.webkitTextStrokeColor = strokeColor;
    ct.style.textStrokeColor = strokeColor;
  }

  // initialize
  const colorPickerContainer = document.getElementById("colorPicker");
  if (!colorPickerContainer) return;

  loadColorPrefs();

  const canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = totalCanvasHeight + "px";
  colorPickerContainer.appendChild(canvas);

  setupPickerWithTabs(colorPickerContainer, canvas, updatePreview);
  updatePreview();
})();
