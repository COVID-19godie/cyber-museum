function toFinite(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function sanitizePoints(data) {
  if (!Array.isArray(data)) {
    return null;
  }
  const points = [];
  for (const row of data) {
    if (!Array.isArray(row) || row.length < 2) {
      continue;
    }
    const x = toFinite(row[0]);
    const y = toFinite(row[1]);
    if (x === null || y === null) {
      continue;
    }
    points.push([x, y]);
    if (points.length >= 2400) {
      break;
    }
  }
  return points.length > 0 ? points : null;
}

function sanitizeVector(v) {
  if (!Array.isArray(v) || v.length < 2) {
    return null;
  }
  const x = toFinite(v[0]);
  const y = toFinite(v[1]);
  if (x === null || y === null) {
    return null;
  }
  return [x, y];
}

function createEmptyState() {
  return {
    plot: null,
    vector: null,
    text: "",
    metrics: {}
  };
}

export function createRunnerApi(onUpdate) {
  let state = createEmptyState();

  function emit() {
    onUpdate({
      plot: state.plot,
      vector: state.vector,
      text: state.text,
      metrics: { ...state.metrics }
    });
  }

  return {
    reset() {
      state = createEmptyState();
      emit();
    },
    getState() {
      return {
        plot: state.plot,
        vector: state.vector,
        text: state.text,
        metrics: { ...state.metrics }
      };
    },
    invoke(method, args = []) {
      switch (method) {
        case "plot":
          state.plot = sanitizePoints(args[0]);
          break;
        case "drawVector":
          state.vector = sanitizeVector(args[0]);
          break;
        case "setText":
          state.text = String(args[0] ?? "");
          break;
        case "setMetric": {
          const name = String(args[0] ?? "");
          const value = String(args[1] ?? "");
          if (name) {
            state.metrics[name] = value;
          }
          break;
        }
        default:
          return;
      }
      emit();
    }
  };
}
