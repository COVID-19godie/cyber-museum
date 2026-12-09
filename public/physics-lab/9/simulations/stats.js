import {
  clearCanvas,
  createBounds,
  mapPoint,
  drawGrid,
  drawPolyline,
  drawPoints,
  drawLabel
} from "./utils.js";

function annealSeries(params) {
  const steps = Math.max(2, Math.round(params.steps));
  const T = [];
  const P = [];
  for (let i = 0; i < steps; i += 1) {
    const temp = params.t0 * params.alpha ** i;
    T.push([i, temp]);
    P.push([i, Math.exp(-params.deltaE / Math.max(temp, 1e-6))]);
  }
  return { T, P };
}

export function createStatsSimulation() {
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
      drawGrid(ctx, bounds, 28, 28);

      const { T, P } = annealSeries(params);
      const steps = T.length - 1;
      const rangeTemp = {
        xMin: 0,
        xMax: Math.max(steps, 1),
        yMin: 0,
        yMax: Math.max(params.t0, 1)
      };
      const rangeProb = {
        xMin: 0,
        xMax: Math.max(steps, 1),
        yMin: 0,
        yMax: 1
      };

      const mappedT = T.map((p) => mapPoint(p[0], p[1], bounds, rangeTemp));
      const mappedP = P.map((p) => mapPoint(p[0], p[1], bounds, rangeProb));
      drawPolyline(ctx, mappedT, "#34d3a4", 2.5);
      drawPolyline(ctx, mappedP, "#8bd5ff", 2);

      if (Array.isArray(output.plot)) {
        const custom = output.plot
          .filter((p) => Array.isArray(p) && p.length >= 2)
          .map((p) => mapPoint(Number(p[0]), Number(p[1]), bounds, rangeTemp));
        drawPolyline(ctx, custom, "#ffbb5c", 2.2, [7, 6]);
      }

      drawPoints(ctx, [mappedT[mappedT.length - 1]], "#34d3a4", 4);
      drawPoints(ctx, [mappedP[mappedP.length - 1]], "#8bd5ff", 4);

      drawLabel(ctx, "step", bounds.right - 22, bounds.bottom + 16);
      drawLabel(ctx, "T", bounds.left - 14, bounds.top - 10);
      drawLabel(ctx, "P(接受差解)", bounds.right - 80, bounds.top - 10, "#8bd5ff");
      drawLabel(ctx, "绿线: 温度  蓝线: 接受概率", bounds.left, bounds.top - 24);

      snapshot = {
        metrics: {
          "末温度": T[T.length - 1][1].toFixed(4),
          "末接受概率": P[P.length - 1][1].toFixed(4)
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
