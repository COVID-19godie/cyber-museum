import {
  clamp,
  clearCanvas,
  createBounds,
  mapPoint,
  drawGrid,
  drawPolyline,
  drawPoints,
  drawLabel
} from "./utils.js";

function generateCurve(params, count = 140) {
  const r2Low = Math.min(params.r2Min, params.r2Max);
  const r2High = Math.max(params.r2Min, params.r2Max);
  const curve = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / Math.max(count - 1, 1);
    const r2 = r2Low + (r2High - r2Low) * t;
    const v = params.vin * (r2 / (params.r1 + r2));
    curve.push([r2, v]);
  }
  return { curve, r2Low, r2High };
}

export function createElectricSimulation() {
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

      const { curve, r2Low, r2High } = generateCurve(params);
      const range = {
        xMin: r2Low,
        xMax: r2High,
        yMin: 0,
        yMax: Math.max(params.vin, 1)
      };

      const mapped = curve.map((p) => mapPoint(p[0], p[1], bounds, range));
      drawPolyline(ctx, mapped, "#35d3a3", 2.6);

      const r2Now = clamp(params.r2, r2Low, r2High);
      const vNow = params.vin * (r2Now / (params.r1 + r2Now));
      const nowPoint = mapPoint(r2Now, vNow, bounds, range);
      drawPoints(ctx, [nowPoint], "#ffbb5c", 4.4);

      if (Array.isArray(output.plot)) {
        const custom = output.plot
          .filter((p) => Array.isArray(p) && p.length >= 2)
          .map((p) => mapPoint(Number(p[0]), Number(p[1]), bounds, range));
        drawPolyline(ctx, custom, "#ffbb5c", 2.2, [7, 6]);
      }

      ctx.fillStyle = "#9db7ca";
      ctx.font = "12px sans-serif";
      ctx.fillText(`R2 = ${Math.round(r2Now)} Ω`, nowPoint[0] + 8, nowPoint[1] - 8);
      drawLabel(ctx, "R2 (Ω)", bounds.right - 36, bounds.bottom + 16);
      drawLabel(ctx, "Vout (V)", bounds.left - 24, bounds.top - 10);
      drawLabel(ctx, "绿线: 参考分压曲线  橙线: 你的采样", bounds.left, bounds.top - 24);

      const current = params.vin / Math.max(params.r1 + r2Now, 1e-6);
      snapshot = {
        metrics: {
          "当前Vout(V)": vNow.toFixed(3),
          "总电流(A)": current.toFixed(4)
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
