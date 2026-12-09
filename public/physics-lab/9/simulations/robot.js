import {
  clearCanvas,
  createBounds,
  mapPoint,
  drawGrid,
  drawPolyline,
  drawPoints,
  drawLabel,
  seededRandom,
  randomNormal
} from "./utils.js";

function generateRobotSeries(params) {
  const n = Math.max(40, Math.round(params.samples));
  const noise = Math.max(0, params.noise);
  const window = Math.max(1, Math.round(params.window));
  const rng = seededRandom(2026);

  const trueSeries = [];
  const noisySeries = [];
  const filteredSeries = [];
  const history = [];

  for (let i = 0; i < n; i += 1) {
    const t = (i / (n - 1)) * Math.PI * 4;
    const x = (i / (n - 1)) * 100;
    const y = Math.sin(t) * 10;
    const noisy = y + randomNormal(rng) * noise;
    history.push(noisy);
    if (history.length > window) {
      history.shift();
    }
    const filtered = history.reduce((a, b) => a + b, 0) / history.length;
    trueSeries.push([x, y]);
    noisySeries.push([x, noisy]);
    filteredSeries.push([x, filtered]);
  }

  let errNoisy = 0;
  let errFiltered = 0;
  for (let i = 0; i < n; i += 1) {
    errNoisy += (noisySeries[i][1] - trueSeries[i][1]) ** 2;
    errFiltered += (filteredSeries[i][1] - trueSeries[i][1]) ** 2;
  }

  return {
    trueSeries,
    noisySeries,
    filteredSeries,
    rmseNoisy: Math.sqrt(errNoisy / n),
    rmseFiltered: Math.sqrt(errFiltered / n)
  };
}

export function createRobotSimulation() {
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

      const series = generateRobotSeries(params);
      const range = {
        xMin: 0,
        xMax: 100,
        yMin: -22,
        yMax: 22
      };

      const truePath = series.trueSeries.map((p) => mapPoint(p[0], p[1], bounds, range));
      const noisyPath = series.noisySeries.map((p) => mapPoint(p[0], p[1], bounds, range));
      const filteredPath = series.filteredSeries.map((p) => mapPoint(p[0], p[1], bounds, range));

      drawPolyline(ctx, truePath, "#3ed2ac", 2.3);
      drawPoints(ctx, noisyPath.filter((_, idx) => idx % 2 === 0), "#8aa5bb88", 1.8);
      drawPolyline(ctx, filteredPath, "#8bd5ff", 2.2);

      if (Array.isArray(output.plot)) {
        const custom = output.plot
          .filter((p) => Array.isArray(p) && p.length >= 2)
          .map((p) => mapPoint(Number(p[0]), Number(p[1]), bounds, range));
        drawPolyline(ctx, custom, "#ffbb5c", 2.3, [7, 6]);
      }

      drawLabel(ctx, "x", bounds.right - 10, bounds.bottom + 16);
      drawLabel(ctx, "y", bounds.left - 14, bounds.top - 10);
      drawLabel(ctx, "绿线: 真实  蓝线: 滤波  灰点: 带噪测量", bounds.left, bounds.top - 24);

      snapshot = {
        metrics: {
          "噪声RMSE": series.rmseNoisy.toFixed(3),
          "滤波RMSE": series.rmseFiltered.toFixed(3)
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
