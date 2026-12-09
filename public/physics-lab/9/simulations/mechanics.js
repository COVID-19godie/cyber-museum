import {
  clamp,
  createBounds,
  mapPoint,
  clearCanvas,
  drawGrid,
  drawPolyline,
  drawPoints,
  drawArrow,
  drawLabel
} from "./utils.js";

function simulate(params) {
  const speed = params.speed;
  const angle = (params.angleDeg * Math.PI) / 180;
  const dt = params.dt;
  const gravity = params.gravity;
  const bounce = clamp(params.bounce, 0, 0.98);

  let x = 0;
  let y = 0;
  let vx = speed * Math.cos(angle);
  let vy = speed * Math.sin(angle);

  const points = [];
  let maxHeight = 0;
  let totalTime = 0;

  for (let i = 0; i < 900; i += 1) {
    if (y < 0 && vy < 0) {
      y = 0;
      vy = -vy * bounce;
      vx *= 0.99;
      if (Math.abs(vy) < 0.8) {
        break;
      }
    }

    points.push([x, y, vx, vy]);
    maxHeight = Math.max(maxHeight, y);
    vy -= gravity * dt;
    x += vx * dt;
    y += vy * dt;
    totalTime += dt;
    if (x > 88) {
      break;
    }
  }

  return { points, maxHeight, totalTime };
}

export function createMechanicsSimulation() {
  let canvas = null;
  let ctx = null;
  let snapshot = { metrics: {} };

  return {
    init(nextCanvas, params) {
      canvas = nextCanvas;
      ctx = nextCanvas.getContext("2d");
      this.run(params, {});
    },
    run(params, output = {}) {
      if (!canvas || !ctx) {
        return;
      }

      clearCanvas(ctx, canvas, "#07151f");
      const bounds = createBounds(canvas, 50);
      drawGrid(ctx, bounds, 28, 28);

      const baseline = simulate(params);
      const worldX = baseline.points.map((p) => p[0]);
      const worldY = baseline.points.map((p) => p[1]);
      const xMax = Math.max(40, ...worldX) + 6;
      const yMax = Math.max(12, ...worldY) + 3;
      const range = { xMin: 0, xMax, yMin: -0.8, yMax };

      const basePath = baseline.points.map((p) => mapPoint(p[0], p[1], bounds, range));
      drawPolyline(ctx, basePath, "#42d2a8", 2.6);
      drawPoints(ctx, basePath.filter((_, idx) => idx % 12 === 0), "#7ef2d3", 1.8);

      const arrowStep = Math.max(1, Math.floor(basePath.length / 8));
      for (let i = 0; i < basePath.length; i += arrowStep) {
        const [cx, cy] = basePath[i];
        const vx = baseline.points[i][2];
        const vy = baseline.points[i][3];
        drawArrow(ctx, cx, cy, cx + vx * 0.6, cy - vy * 0.6, "#8bd5ff", 1.3);
      }

      if (Array.isArray(output.plot)) {
        const customPath = output.plot
          .filter((p) => Array.isArray(p) && p.length >= 2)
          .map((p) => mapPoint(Number(p[0]), Number(p[1]), bounds, range));
        drawPolyline(ctx, customPath, "#ffbb5c", 2.2, [6, 6]);
      }

      if (Array.isArray(output.vector) && output.vector.length >= 2) {
        const anchor = basePath[0] ?? [bounds.left, bounds.bottom];
        drawArrow(
          ctx,
          anchor[0],
          anchor[1],
          anchor[0] + Number(output.vector[0]) * 18,
          anchor[1] - Number(output.vector[1]) * 18,
          "#ffd06f",
          2.2
        );
      }

      drawLabel(ctx, "x", bounds.right + 10, bounds.bottom + 2, "#8ca8b8");
      drawLabel(ctx, "y", bounds.left - 14, bounds.top - 8, "#8ca8b8");
      drawLabel(ctx, "绿色: 参考轨迹  橙色: 你的代码轨迹", bounds.left, bounds.top - 12, "#9db7ca");

      snapshot = {
        metrics: {
          "飞行时长(s)": baseline.totalTime.toFixed(2),
          "最大高度(m)": baseline.maxHeight.toFixed(2),
          "水平距离(m)": (baseline.points.at(-1)?.[0] ?? 0).toFixed(2)
        }
      };
    },
    reset() {
      snapshot = { metrics: {} };
    },
    destroy() {
      canvas = null;
      ctx = null;
      snapshot = { metrics: {} };
    },
    getSnapshot() {
      return snapshot;
    }
  };
}
