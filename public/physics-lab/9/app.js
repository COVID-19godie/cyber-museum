import { chapters } from "./content.js";
import { createRunnerApi } from "./runner/api.js";
import { createMechanicsSimulation } from "./simulations/mechanics.js";
import { createVectorSimulation } from "./simulations/vector.js";
import { createElectricSimulation } from "./simulations/electric.js";
import { createAiSimulation } from "./simulations/ai.js";
import { createStatsSimulation } from "./simulations/stats.js";
import { createRobotSimulation } from "./simulations/robot.js";

const STORAGE_KEY = "physics_h5_state_v1";
const RUN_TIMEOUT_MS = 2000;

const simulationFactories = {
  mechanics: createMechanicsSimulation,
  vector: createVectorSimulation,
  electric: createElectricSimulation,
  ai: createAiSimulation,
  stats: createStatsSimulation,
  robot: createRobotSimulation
};

const elements = {
  chapterNav: document.getElementById("chapter-nav"),
  chapterTitle: document.getElementById("chapter-title"),
  chapterSummary: document.getElementById("chapter-summary"),
  storyIntro: document.getElementById("story-intro"),
  whyMatters: document.getElementById("why-matters"),
  codeBridge: document.getElementById("code-bridge"),
  conceptList: document.getElementById("concept-list"),
  observeList: document.getElementById("observe-list"),
  taskPrompt: document.getElementById("task-prompt"),
  progressText: document.getElementById("progress-text"),
  currentLabel: document.getElementById("current-label"),
  progressBar: document.getElementById("progress-bar"),
  canvas: document.getElementById("lab-canvas"),
  statusText: document.getElementById("status-text"),
  metricRow: document.getElementById("metric-row"),
  paramControls: document.getElementById("param-controls"),
  codeEditor: document.getElementById("code-editor"),
  runBtn: document.getElementById("run-btn"),
  resetBtn: document.getElementById("reset-btn"),
  errorBox: document.getElementById("error-box"),
  runnerFrame: document.getElementById("runner-frame")
};

let currentChapter = null;
let currentSimulation = null;
let statusOverride = "";
let runCounter = 0;
let activeRunId = null;
const pendingRuns = new Map();

const runnerApi = createRunnerApi(() => {
  drawCurrentSimulation();
  renderStatus();
  renderMetrics();
});

const state = loadState();
ensureStateShape(state);

let runnerReadyResolved = false;
let resolveRunnerReady;
const runnerReady = new Promise((resolve) => {
  resolveRunnerReady = resolve;
});

function markRunnerReady() {
  if (!runnerReadyResolved) {
    runnerReadyResolved = true;
    resolveRunnerReady();
  }
}

elements.runnerFrame.addEventListener("load", () => {
  setTimeout(markRunnerReady, 800);
});

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  const fallback = {
    currentChapter: chapters[0].id,
    completedChapterIds: [],
    paramsByChapter: {},
    codeByChapter: {}
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensureStateShape(target) {
  for (const chapter of chapters) {
    if (!target.paramsByChapter[chapter.id]) {
      target.paramsByChapter[chapter.id] = cloneData(chapter.defaultParams);
    }
    if (!target.codeByChapter[chapter.id]) {
      target.codeByChapter[chapter.id] = chapter.defaultCode;
    }
  }
  target.completedChapterIds = Array.isArray(target.completedChapterIds) ? target.completedChapterIds : [];
  if (!chapters.some((c) => c.id === target.currentChapter)) {
    target.currentChapter = chapters[0].id;
  }
}

function getChapterById(id) {
  return chapters.find((chapter) => chapter.id === id) || chapters[0];
}

function updateProgress() {
  const done = state.completedChapterIds.length;
  const total = chapters.length;
  const ratio = (done / total) * 100;
  elements.progressText.textContent = `${done} / ${total} 章实验已完成`;
  elements.progressBar.style.width = `${ratio}%`;
}

function renderNav() {
  const doneSet = new Set(state.completedChapterIds);
  elements.chapterNav.innerHTML = "";
  chapters.forEach((chapter, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chapter-btn";
    if (currentChapter && chapter.id === currentChapter.id) {
      button.classList.add("active");
    }

    const done = doneSet.has(chapter.id) ? `<span class="done">✔</span>` : "";
    button.innerHTML = `<strong>${chapter.title}</strong>${done}<small>${chapter.summary}</small>`;
    button.addEventListener("click", () => selectChapter(chapter.id, true));
    elements.chapterNav.appendChild(button);
  });
}

function renderStory(chapter) {
  elements.chapterTitle.textContent = chapter.title;
  elements.chapterSummary.textContent = chapter.summary;
  elements.storyIntro.textContent = chapter.storyIntro;
  elements.whyMatters.textContent = chapter.whyItMatters;
  elements.codeBridge.textContent = chapter.codeBridge;
  elements.taskPrompt.textContent = chapter.taskPrompt;
  elements.currentLabel.textContent = `当前：${chapter.title}`;

  elements.conceptList.innerHTML = "";
  for (const item of chapter.conceptPoints) {
    const li = document.createElement("li");
    li.textContent = item;
    elements.conceptList.appendChild(li);
  }

  elements.observeList.innerHTML = "";
  for (const item of chapter.observeTips) {
    const li = document.createElement("li");
    li.textContent = item;
    elements.observeList.appendChild(li);
  }
}

function formatValue(value, step, unit) {
  const decimals = String(step).includes(".") ? String(step).split(".")[1].length : 0;
  return `${Number(value).toFixed(decimals)}${unit}`;
}

function renderParamControls(chapter) {
  const currentParams = state.paramsByChapter[chapter.id];
  elements.paramControls.innerHTML = "";

  for (const spec of chapter.paramSchema) {
    const wrapper = document.createElement("section");
    wrapper.className = "param-item";

    const title = document.createElement("header");
    const name = document.createElement("strong");
    name.textContent = spec.label;
    const output = document.createElement("output");
    output.textContent = formatValue(currentParams[spec.key], spec.step, spec.unit);
    title.append(name, output);

    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = String(spec.min);
    slider.max = String(spec.max);
    slider.step = String(spec.step);
    slider.value = String(currentParams[spec.key]);
    slider.addEventListener("input", () => {
      const next = Number(slider.value);
      currentParams[spec.key] = next;
      output.textContent = formatValue(next, spec.step, spec.unit);
      saveState();
      drawCurrentSimulation();
      renderMetrics();
    });

    wrapper.append(title, slider);
    elements.paramControls.appendChild(wrapper);
  }
}

function resizeCanvas() {
  const rect = elements.canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(320, Math.floor(rect.width * dpr));
  const height = Math.max(220, Math.floor(rect.height * dpr));
  if (elements.canvas.width !== width || elements.canvas.height !== height) {
    elements.canvas.width = width;
    elements.canvas.height = height;
  }
}

function mountSimulation(chapter) {
  if (currentSimulation) {
    currentSimulation.destroy();
    currentSimulation = null;
  }
  const factory = simulationFactories[chapter.id];
  currentSimulation = factory();
  currentSimulation.init(elements.canvas, state.paramsByChapter[chapter.id]);
}

function drawCurrentSimulation() {
  if (!currentSimulation || !currentChapter) {
    return;
  }
  const params = state.paramsByChapter[currentChapter.id];
  currentSimulation.run(params, runnerApi.getState());
}

function renderMetrics() {
  const summary = currentSimulation ? currentSimulation.getSnapshot() : { metrics: {} };
  const merged = {
    ...(summary.metrics || {}),
    ...(runnerApi.getState().metrics || {})
  };

  elements.metricRow.innerHTML = "";
  const keys = Object.keys(merged);
  if (keys.length === 0) {
    return;
  }

  for (const key of keys) {
    const chip = document.createElement("span");
    chip.className = "metric-chip";
    chip.textContent = `${key}: ${merged[key]}`;
    elements.metricRow.appendChild(chip);
  }
}

function renderStatus() {
  if (!currentChapter) {
    return;
  }
  const apiState = runnerApi.getState();
  const text = apiState.text || statusOverride || currentChapter.statusHint || currentChapter.taskPrompt;
  elements.statusText.textContent = text;
}

function clearError() {
  elements.errorBox.hidden = true;
  elements.errorBox.textContent = "";
}

function showError(error) {
  const lineInfo = error.line ? `第 ${error.line} 行` : "未知行";
  const colInfo = error.column ? `，列 ${error.column}` : "";
  elements.errorBox.hidden = false;
  elements.errorBox.textContent = `运行失败: ${error.message}\n位置: ${lineInfo}${colInfo}\n建议: 检查变量名和数组索引。`;
}

function setRunning(isRunning) {
  elements.runBtn.disabled = isRunning;
  elements.resetBtn.disabled = isRunning;
  elements.runBtn.textContent = isRunning ? "运行中..." : "运行代码";
}

function markComplete(chapterId) {
  if (!state.completedChapterIds.includes(chapterId)) {
    state.completedChapterIds.push(chapterId);
    saveState();
  }
}

async function handleRunCode() {
  if (!currentChapter) {
    return;
  }
  const code = elements.codeEditor.value;
  state.codeByChapter[currentChapter.id] = code;
  saveState();
  clearError();
  setRunning(true);
  statusOverride = "";

  runnerApi.reset();
  drawCurrentSimulation();

  const result = await runUserCode({
    chapterId: currentChapter.id,
    code,
    params: cloneData(state.paramsByChapter[currentChapter.id]),
    api: runnerApi
  });

  if (result.ok) {
    markComplete(currentChapter.id);
    statusOverride = "运行成功。现在可以对照图像和指标，解释你看到的物理现象。";
    renderNav();
    updateProgress();
  } else {
    statusOverride = "运行失败，请看下方错误信息。";
    showError(result.error || { message: "未知错误", line: null, column: null });
  }

  setRunning(false);
  renderStatus();
  renderMetrics();
}

function handleResetCode() {
  if (!currentChapter) {
    return;
  }
  elements.codeEditor.value = currentChapter.defaultCode;
  state.codeByChapter[currentChapter.id] = currentChapter.defaultCode;
  saveState();
  clearError();
  runnerApi.reset();
  statusOverride = "已恢复默认代码。";
  drawCurrentSimulation();
  renderStatus();
}

function selectChapter(chapterId, updateHash) {
  const chapter = getChapterById(chapterId);
  currentChapter = chapter;
  state.currentChapter = chapter.id;
  saveState();

  statusOverride = "";
  clearError();
  runnerApi.reset();

  renderStory(chapter);
  renderParamControls(chapter);
  elements.codeEditor.value = state.codeByChapter[chapter.id];

  resizeCanvas();
  mountSimulation(chapter);
  drawCurrentSimulation();
  renderMetrics();
  renderStatus();
  renderNav();
  updateProgress();

  if (updateHash && location.hash.slice(1) !== chapter.id) {
    location.hash = chapter.id;
  }
}

async function runUserCode({ chapterId, code, params, api }) {
  void api;
  await runnerReady;

  const runId = `run-${Date.now()}-${++runCounter}`;
  activeRunId = runId;
  const frameWindow = elements.runnerFrame.contentWindow;

  if (!frameWindow) {
    return {
      ok: false,
      error: { message: "沙箱未初始化", line: null, column: null }
    };
  }

  return new Promise((resolve) => {
    pendingRuns.set(runId, resolve);

    frameWindow.postMessage(
      {
        type: "RUN",
        runId,
        chapterId,
        code,
        params
      },
      "*"
    );

    setTimeout(() => {
      if (pendingRuns.has(runId)) {
        pendingRuns.delete(runId);
        resolve({
          ok: false,
          error: {
            message: "主页面等待超时，请简化代码后再试。",
            line: null,
            column: null
          }
        });
      }
    }, RUN_TIMEOUT_MS);
  });
}

function bindEvents() {
  elements.runBtn.addEventListener("click", handleRunCode);
  elements.resetBtn.addEventListener("click", handleResetCode);
  elements.codeEditor.addEventListener("input", () => {
    if (!currentChapter) {
      return;
    }
    state.codeByChapter[currentChapter.id] = elements.codeEditor.value;
    saveState();
  });

  window.addEventListener("resize", () => {
    resizeCanvas();
    drawCurrentSimulation();
    renderMetrics();
  });

  window.addEventListener("hashchange", () => {
    const chapterId = location.hash.slice(1);
    if (chapterId && chapterId !== currentChapter?.id && chapters.some((c) => c.id === chapterId)) {
      selectChapter(chapterId, false);
    }
  });

  window.addEventListener("message", (event) => {
    if (event.source !== elements.runnerFrame.contentWindow) {
      return;
    }
    const message = event.data || {};
    if (message.source !== "sandbox") {
      return;
    }

    if (message.type === "READY") {
      markRunnerReady();
      return;
    }

    if (message.type === "API_CALL" && message.runId === activeRunId) {
      runnerApi.invoke(message.method, message.args || []);
      return;
    }

    if (message.type === "RUN_RESULT") {
      const resolver = pendingRuns.get(message.runId);
      if (resolver) {
        pendingRuns.delete(message.runId);
        resolver(message.result);
      }
      if (message.runId === activeRunId) {
        activeRunId = null;
      }
    }
  });
}

function init() {
  bindEvents();
  updateProgress();
  renderNav();

  const fromHash = location.hash.slice(1);
  const initialId = chapters.some((c) => c.id === fromHash) ? fromHash : state.currentChapter;
  selectChapter(initialId, false);
}

window.runUserCode = runUserCode;
init();
