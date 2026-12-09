export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function createBounds(canvas, padding = 46) {
  const left = padding;
  const right = canvas.width - padding;
  const top = padding;
  const bottom = canvas.height - padding;
  return {
    left,
    right,
    top,
    bottom,
    width: right - left,
    height: bottom - top
  };
}

export function mapPoint(x, y, bounds, range) {
  const tx = (x - range.xMin) / Math.max(range.xMax - range.xMin, 1e-6);
  const ty = (y - range.yMin) / Math.max(range.yMax - range.yMin, 1e-6);
  return [
    bounds.left + tx * bounds.width,
    bounds.bottom - ty * bounds.height
  ];
}

export function clearCanvas(ctx, canvas, color = "#071521") {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

export function drawGrid(ctx, bounds, xStep = 10, yStep = 10, color = "#ffffff13") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = bounds.left; x <= bounds.right; x += xStep) {
    ctx.moveTo(x, bounds.top);
    ctx.lineTo(x, bounds.bottom);
  }
  for (let y = bounds.top; y <= bounds.bottom; y += yStep) {
    ctx.moveTo(bounds.left, y);
    ctx.lineTo(bounds.right, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPolyline(ctx, points, color = "#34d3a4", width = 2, dash = []) {
  if (!Array.isArray(points) || points.length < 2) {
    return;
  }
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPoints(ctx, points, color = "#ffbb5c", radius = 2) {
  if (!Array.isArray(points) || points.length === 0) {
    return;
  }
  ctx.save();
  ctx.fillStyle = color;
  for (const [x, y] of points) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawArrow(ctx, x1, y1, x2, y2, color = "#ffbb5c", width = 2.4) {
  const headLen = 10;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - Math.PI / 6),
    y2 - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + Math.PI / 6),
    y2 - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLabel(ctx, text, x, y, color = "#9db7ca") {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = "12px sans-serif";
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function seededRandom(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export function randomNormal(rng) {
  const u1 = Math.max(rng(), 1e-7);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}
