import {
  clamp,
  clearCanvas,
  drawArrow,
  drawLabel,
  drawPolyline,
  createBounds,
  mapPoint
} from "./utils.js";

export function createVectorSimulation() {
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

      clearCanvas(ctx, canvas, "#061421");
      const w = canvas.width;
      const h = canvas.height;

      const lightAngle = (params.lightAngleDeg * Math.PI) / 180;
      const defaultVector = [Math.cos(lightAngle), Math.sin(lightAngle)];
      const userVector = Array.isArray(output.vector) && output.vector.length >= 2
        ? [Number(output.vector[0]), Number(output.vector[1])]
        : defaultVector;

      const vLen = Math.hypot(userVector[0], userVector[1]) || 1;
      const light = [userVector[0] / vLen, userVector[1] / vLen];
      const normal = [0, 1];
      const dot = light[0] * normal[0] + light[1] * normal[1];
      const brightness = clamp(params.ambient + Math.max(0, dot) * (1 - params.ambient), 0, 1);

      const leftCx = w * 0.29;
      const leftCy = h * 0.61;
      const radius = Math.min(w, h) * 0.19;

      ctx.strokeStyle = "#2b4d66";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(leftCx, leftCy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 187, 92, ${0.16 + brightness * 0.6})`;
      ctx.fillRect(leftCx - radius * 0.75, leftCy - radius * 1.34, radius * 1.5, radius * 0.72);

      drawArrow(ctx, leftCx, leftCy, leftCx, leftCy - radius, "#7fd7ff", 2.2);
      drawArrow(
        ctx,
        leftCx,
        leftCy,
        leftCx + light[0] * radius,
        leftCy - light[1] * radius,
        "#ffbb5c",
        2.6
      );

      drawLabel(ctx, "法线 n", leftCx + 10, leftCy - radius - 8, "#7fd7ff");
      drawLabel(ctx, "光线 l", leftCx + light[0] * radius + 10, leftCy - light[1] * radius + 4, "#ffd091");

      const chartBounds = createBounds(canvas, 54);
      chartBounds.left = w * 0.54;
      chartBounds.right = w - 54;
      chartBounds.top = h * 0.18;
      chartBounds.bottom = h * 0.85;
      chartBounds.width = chartBounds.right - chartBounds.left;
      chartBounds.height = chartBounds.bottom - chartBounds.top;

      ctx.strokeStyle = "#33546a";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(chartBounds.left, chartBounds.bottom);
      ctx.lineTo(chartBounds.right, chartBounds.bottom);
      ctx.moveTo(chartBounds.left, chartBounds.bottom);
      ctx.lineTo(chartBounds.left, chartBounds.top);
      ctx.stroke();

      const range = { xMin: -90, xMax: 90, yMin: 0, yMax: 1 };
      const baseline = [];
      for (let a = -90; a <= 90; a += 2) {
        const c = Math.max(0, Math.cos((a * Math.PI) / 180));
        baseline.push(mapPoint(a, c, chartBounds, range));
      }
      drawPolyline(ctx, baseline, "#35d3a3", 2.2);

      if (Array.isArray(output.plot)) {
        const userCurve = output.plot
          .filter((p) => Array.isArray(p) && p.length >= 2)
          .map((p) => mapPoint(Number(p[0]), Number(p[1]), chartBounds, range));
        drawPolyline(ctx, userCurve, "#ffbb5c", 2, [6, 5]);
      }

      const marker = mapPoint(params.lightAngleDeg, Math.max(0, dot), chartBounds, range);
      ctx.fillStyle = "#ffd071";
      ctx.beginPath();
      ctx.arc(marker[0], marker[1], 4, 0, Math.PI * 2);
      ctx.fill();

      drawLabel(ctx, "角度(deg)", chartBounds.right - 52, chartBounds.bottom + 18);
      drawLabel(ctx, "亮度", chartBounds.left - 24, chartBounds.top - 12);
      drawLabel(ctx, "绿线: max(0, cosθ)", chartBounds.left, chartBounds.top - 24);

      snapshot = {
        metrics: {
          dot: dot.toFixed(3),
          brightness: brightness.toFixed(3)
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
