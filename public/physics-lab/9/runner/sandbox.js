(function () {
  const TIMEOUT_MS = 1200;

  const workerScript = `
function parseErrorPosition(stack) {
  if (!stack) return { line: null, column: null };
  const patterns = [/<anonymous>:(\\d+):(\\d+)/, /Function:(\\d+):(\\d+)/];
  for (const re of patterns) {
    const m = String(stack).match(re);
    if (m) {
      return { line: Number(m[1]), column: Number(m[2]) };
    }
  }
  return { line: null, column: null };
}

function createRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

self.onmessage = async function (event) {
  const payload = event.data || {};
  const code = String(payload.code || "");
  const params = payload.params || {};

  const api = {
    plot: (data) => postMessage({ type: "API_CALL", method: "plot", args: [data] }),
    drawVector: (v) => postMessage({ type: "API_CALL", method: "drawVector", args: [v] }),
    setText: (msg) => postMessage({ type: "API_CALL", method: "setText", args: [String(msg)] }),
    setMetric: (name, value) => postMessage({ type: "API_CALL", method: "setMetric", args: [String(name), value] }),
    random: (seed) => createRandom(Number.isFinite(seed) ? seed : 1234567)
  };

  try {
    const userFunction = new Function(
      "params",
      "api",
      '"use strict";const window=undefined,document=undefined,globalThis=undefined,self=undefined,Function=undefined,eval=undefined;\\n' + code
    );
    const result = userFunction(params, api);
    if (result && typeof result.then === "function") {
      await result;
    }
    postMessage({ type: "DONE" });
  } catch (error) {
    const pos = parseErrorPosition(error && error.stack);
    const line = Number.isFinite(pos.line) ? Math.max(1, pos.line - 1) : null;
    const column = Number.isFinite(pos.column) ? pos.column : null;
    postMessage({
      type: "ERROR",
      error: {
        message: error && error.message ? String(error.message) : "代码执行失败",
        line,
        column
      }
    });
  }
};
`;

  function runInWorker(message) {
    const runId = String(message.runId || "");
    const blob = new Blob([workerScript], { type: "text/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    let settled = false;

    function finish(result) {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      window.parent.postMessage(
        {
          source: "sandbox",
          type: "RUN_RESULT",
          runId,
          result
        },
        "*"
      );
    }

    const timer = setTimeout(() => {
      finish({
        ok: false,
        error: {
          message: "运行超时，请检查是否存在死循环。",
          line: null,
          column: null
        }
      });
    }, TIMEOUT_MS);

    worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === "API_CALL") {
        window.parent.postMessage(
          {
            source: "sandbox",
            type: "API_CALL",
            runId,
            method: data.method,
            args: data.args || []
          },
          "*"
        );
        return;
      }

      if (data.type === "DONE") {
        finish({ ok: true });
        return;
      }

      if (data.type === "ERROR") {
        finish({
          ok: false,
          error: data.error || { message: "执行失败", line: null, column: null }
        });
      }
    };

    worker.postMessage({
      chapterId: message.chapterId || "",
      code: message.code || "",
      params: message.params || {}
    });
  }

  window.addEventListener("message", (event) => {
    const message = event.data || {};
    if (message.type !== "RUN") {
      return;
    }
    runInWorker(message);
  });

  window.parent.postMessage(
    {
      source: "sandbox",
      type: "READY"
    },
    "*"
  );
})();
