import {
  clearCanvas,
  createBounds,
  mapPoint,
  drawGrid,
  drawPolyline,
  drawPoints,
  drawLabel
} from "./utils.js";

function loss(x) {
  return 0.2 * (x - 2) ** 4 + 0.8 * (x - 2) ** 2 + 0.5;
}

function grad(x) {
  return 0.8 * (x - 2) ** 3 + 1.6 * (x - 2);
}

function gradientPath(params) {
  let x = params.startX;
  const steps = Math.max(1, Math.round(params.steps));
  const points = [[x, loss(x)]];
  for (let i = 0; i < steps; i += 1) {
    x -= params.eta * grad(x);
    points.push([x, loss(x)]);
  }
  return points;
}

export function createAiSimulation() {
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

      clearCanvas(ctx, canvas, "#071521");
      const bounds = createBounds(canvas, 52);
      drawGrid(ctx, bounds, 30, 30);

      const range = {
        xMin: -4.5,
        xMax: 8.2,
        yMin: 0,
        yMax: 20
      };

      const curve = [];
      for (let i = 0; i <= 320; i += 1) {
        const x = range.xMin + ((range.xMax - range.xMin) * i) / 320;
        curve.push(mapPoint(x, loss(x), bounds, range));
      }
      drawPolyline(ctx, curve, "#34d3a4", 2.3);

      const path = gradientPath(params);
      const mappedPath = path.map((p) => mapPoint(p[0], p[1], bounds, range));
      drawPolyline(ctx, mappedPath, "#8bd5ff", 1.8);
      drawPoints(ctx, mappedPath, "#8bd5ff", 2.7);

      if (Array.isArray(output.plot)) {
        const custom = output.plot
          .filter((p) => Array.isArray(p) && p.length >= 2)
          .map((p) => mapPoint(Number(p[0]), Number(p[1]), bounds, range));
        drawPolyline(ctx, custom, "#ffbb5c", 2.3, [6, 6]);
        drawPoints(ctx, custom, "#ffbb5c", 2.2);
      }

      drawLabel(ctx, "参数 x", bounds.right - 34, bounds.bottom + 16);
      drawLabel(ctx, "Loss", bounds.left - 26, bounds.top - 10);
      drawLabel(ctx, "青色: 参考梯度下降  橙色: 你的更新轨迹", bounds.left, bounds.top - 24);

      const last = path[path.length - 1];
      snapshot = {
        metrics: {
          "最终x": last[0].toFixed(3),
          "最终Loss": last[1].toFixed(3),
          "迭代次数": path.length - 1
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
