# Programmatic Drawing Guide

This guide explains how to draw detailed, high-quality images on the canvas programmatically using JavaScript. This is the **preferred method** for agents as it avoids the fragility of simulated mouse drags.

## Why Programmatic Drawing?

- **Speed**: Draws complex scenes instantly.
- **Precision**: Exact coordinates and shapes (no shaky lines).
- **Reliability**: Guarantees the drawing looks exactly as planned.

## How to Interact

The application uses a standard HTML5 `<canvas>` element. You can inject JavaScript via your browser tool (e.g., `execute_browser_javascript`) to manipulate this canvas directly.

### 1. The Drawing Template

Use this JavaScript template for all drawing tasks. You only need to modify the `// --- DRAWING LOGIC ---` section.

```javascript
(function drawScene() {
  // 1. Find the Canvas
  const canvas = document.querySelector("canvas");
  if (!canvas) {
    console.error("❌ Canvas not found!");
    return "Canvas not found";
  }

  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  // 2. Clear & Set Background (IMPORTANT: Always start with a background)
  // Use hex codes for colors.
  ctx.fillStyle = "#87CEEB"; // Example: Light Blue Sky
  ctx.fillRect(0, 0, w, h);

  // 3. Helper Functions (Optional, makes code cleaner)
  function drawRect(color, xPct, yPct, wPct, hPct) {
    ctx.fillStyle = color;
    ctx.fillRect(w * xPct, h * yPct, w * wPct, h * hPct);
  }

  function drawCircle(color, xPct, yPct, radiusPct) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(w * xPct, h * yPct, w * radiusPct, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- DRAWING LOGIC STARTS HERE ---

  // Example: Drawing a "House"

  // Base (White House)
  drawRect("#FFFFFF", 0.3, 0.4, 0.4, 0.4); // x=30%, y=40%, w=40%, h=40%

  // Roof (Red Triangle)
  ctx.fillStyle = "#FF0000";
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h * 0.4); // Left corner
  ctx.lineTo(w * 0.5, h * 0.2); // Peak
  ctx.lineTo(w * 0.75, h * 0.4); // Right corner
  ctx.fill();

  // Door (Brown)
  drawRect("#8B4513", 0.45, 0.6, 0.1, 0.2);

  // Window (Yellow)
  drawRect("#FFD700", 0.35, 0.5, 0.08, 0.08);

  // --- DRAWING LOGIC ENDS HERE ---

  console.log("✅ Programmatic drawing complete.");
  return "Drawing complete";
})();
```

## Best Practices

1.  **Use Relative Coordinates**:
    - Always use percentages of `canvas.width` (`w`) and `canvas.height` (`h`).
    - Example: `w * 0.5` is the horizontal center.
    - This ensures the drawing scales correctly regardless of screen resolution.

2.  **Order of Layers**:
    - Draw from **Back to Front**.
    - Order: Background -> Large Objects -> Details -> Highlights.

3.  **Color Palette**:
    - Use specific Hex Codes (e.g., `#FF0000` for Red).
    - Don't rely on existing UI state selection; setting `ctx.fillStyle` overrides everything else effortlessly.

4.  **Complexity**:
    - Aim for **at least 5-10 distinct drawing calls** to satisfy the "Complexity" requirement of the AI Judge.
    - Add simple details: Clouds in the sky, grass at the bottom, a sun in the corner.

## Example: Drawing a "Sunny Day"

**Plan**:

1.  Blue Sky Background.
2.  Green Grass at bottom.
3.  Yellow Sun in top-right.
4.  White Clouds.

**Code**:

```javascript
(function drawSunnyDay() {
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  // 1. Sky
  ctx.fillStyle = "#87CEEB";
  ctx.fillRect(0, 0, w, h);

  // 2. Grass
  ctx.fillStyle = "#228B22";
  ctx.fillRect(0, h * 0.7, w, h * 0.3); // Bottom 30%

  // 3. Sun
  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.arc(w * 0.9, h * 0.1, w * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // 4. Cloud 1
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(w * 0.2, h * 0.2, w * 0.05, 0, Math.PI * 2);
  ctx.arc(w * 0.25, h * 0.18, w * 0.06, 0, Math.PI * 2); // Overlapping puffy part
  ctx.arc(w * 0.3, h * 0.2, w * 0.05, 0, Math.PI * 2);
  ctx.fill();
})();
```
