import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const playwrightModuleUrl = pathToFileURL('C:/Users/zmg/.codex/skills/develop-web-game/scripts/node_modules/playwright/index.js').href;
const playwrightModule = await import(playwrightModuleUrl);
const chromium = playwrightModule.chromium || playwrightModule.default?.chromium;

const BASE_URL = process.env.APP_URL || 'http://127.0.0.1:8123/index.html';
const OUTPUT_DIR = path.resolve(process.cwd(), 'output/web-game');
const DOWNLOAD_DIR = path.join(OUTPUT_DIR, 'downloads');

const SERIES_LABEL = '实验 Series Bulb Demo';
const RLC_LABEL = '实验 RLC AC Demo';

function normalizeState(state) {
    return JSON.stringify({
        experimentMode: state.experimentMode || 'standard',
        nextId: state.nextId,
        components: (state.components || []).map((component) => ({
            id: component.id,
            type: component.type,
            x: component.x,
            y: component.y,
            properties: component.properties || {}
        })),
        wires: (state.wires || []).map((wire) => ({
            id: wire.id,
            points: wire.points || []
        }))
    });
}

async function ensureDir(dir) {
    await fs.mkdir(dir, { recursive: true });
}

async function loadPreset(page, label) {
    page.once('dialog', (dialog) => dialog.accept());
    await page.click('#experiment-launcher .menu-trigger');
    await page.getByRole('button', { name: label }).click();
    await page.waitForTimeout(300);
}

async function clearScene(page) {
    page.once('dialog', (dialog) => dialog.accept());
    await page.click('#btn-clear');
    await page.waitForTimeout(250);
}

async function downloadFromClick(page, triggerSelector, targetName, menuSelector = null) {
    if (menuSelector) {
        await page.click(menuSelector);
    }
    const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.click(triggerSelector)
    ]);
    const filePath = path.join(DOWNLOAD_DIR, targetName);
    await download.saveAs(filePath);
    return filePath;
}

async function importFile(page, filePath) {
    await page.setInputFiles('#file-input', filePath);
    await page.waitForTimeout(700);
}

async function getState(page) {
    return page.evaluate(() => window.__appDebug.getState());
}

async function getImportStatus(page) {
    return page.evaluate(() => window.__appDebug.getImportStatus());
}

async function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

async function run() {
    await ensureDir(OUTPUT_DIR);
    await ensureDir(DOWNLOAD_DIR);

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        acceptDownloads: true,
        viewport: { width: 1440, height: 900 }
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
        if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
        }
    });
    page.on('pageerror', (error) => {
        consoleErrors.push(String(error));
    });

    try {
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => window.__appDebug && typeof window.__appDebug.getState === 'function');

        const metrics = await page.evaluate(() => {
            const toolbar = document.getElementById('toolbar');
            const notice = document.getElementById('mode-notice');
            const scope = document.getElementById('scopes-container');
            return {
                toolbarHeight: Math.round(toolbar.getBoundingClientRect().height),
                noticeTop: Math.round(notice.getBoundingClientRect().top),
                scopeTop: Math.round(scope.getBoundingClientRect().top)
            };
        });
        await assert(metrics.toolbarHeight <= 42, `Toolbar height regression: ${metrics.toolbarHeight}`);

        await loadPreset(page, SERIES_LABEL);
        const baselineState = await getState(page);
        await page.screenshot({ path: path.join(OUTPUT_DIR, 'ui-compact-series.png'), fullPage: true });

        const jsonPath = await downloadFromClick(page, '#btn-save-json', 'roundtrip-scene.json', '#toolbar .dropdown > .menu-trigger');
        await clearScene(page);
        await importFile(page, jsonPath);
        const jsonState = await getState(page);
        const jsonImportStatus = await getImportStatus(page);
        await assert(normalizeState(jsonState) === normalizeState(baselineState), 'JSON roundtrip state mismatch');
        await assert(jsonImportStatus.status === 'success' && jsonImportStatus.source === 'json', 'JSON import status mismatch');
        await page.screenshot({ path: path.join(OUTPUT_DIR, 'json-roundtrip-series.png'), fullPage: true });

        const sceneSvgPath = await downloadFromClick(page, '#btn-save-svg', 'roundtrip-scene.svg', '#toolbar .dropdown > .menu-trigger');
        await clearScene(page);
        await importFile(page, sceneSvgPath);
        const svgState = await getState(page);
        const svgImportStatus = await getImportStatus(page);
        await assert(normalizeState(svgState) === normalizeState(baselineState), 'Structured SVG roundtrip state mismatch');
        await assert(svgImportStatus.status === 'success' && svgImportStatus.source === 'svg', 'SVG import status mismatch');
        await page.screenshot({ path: path.join(OUTPUT_DIR, 'svg-roundtrip-series.png'), fullPage: true });

        await page.click('#btn-junior-mode');
        await loadPreset(page, RLC_LABEL);
        const juniorState = await getState(page);
        const juniorChecks = await page.evaluate(() => {
            const hiddenIds = ['btn-add-ac', 'btn-add-pot', 'btn-add-capacitor', 'btn-add-inductor', 'btn-add-diode', 'btn-add-motor'];
            const hidden = hiddenIds.every((id) => {
                const node = document.getElementById(id);
                return node && getComputedStyle(node).display === 'none';
            });
            const noticeText = document.getElementById('mode-notice')?.textContent || '';
            return {
                mode: window.__appDebug.getState().experimentMode,
                hidden,
                noticeText
            };
        });
        await assert(juniorState.experimentMode === 'junior_ideal', 'Junior mode was not persisted in state');
        await assert(juniorChecks.mode === 'junior_ideal', 'Junior mode UI state mismatch');
        await assert(juniorChecks.hidden, 'Junior mode did not hide unsupported add buttons');
        await assert(juniorChecks.noticeText.includes('当前场景含超出初中范围的元件'), 'Unsupported-components notice missing');
        await page.screenshot({ path: path.join(OUTPUT_DIR, 'junior-mode-compact-unsupported.png'), fullPage: true });

        const juniorJsonPath = await downloadFromClick(page, '#btn-save-json', 'junior-roundtrip-scene.json', '#toolbar .dropdown > .menu-trigger');
        await clearScene(page);
        await importFile(page, juniorJsonPath);
        const juniorJsonState = await getState(page);
        await assert(normalizeState(juniorJsonState) === normalizeState(juniorState), 'Junior JSON roundtrip state mismatch');

        if (consoleErrors.length) {
            throw new Error(`Console errors detected:\n${consoleErrors.join('\n')}`);
        }

        const summary = {
            baseUrl: BASE_URL,
            metrics,
            files: {
                jsonPath,
                sceneSvgPath,
                juniorJsonPath
            },
            screenshots: [
                'output/web-game/ui-compact-series.png',
                'output/web-game/json-roundtrip-series.png',
                'output/web-game/svg-roundtrip-series.png',
                'output/web-game/junior-mode-compact-unsupported.png'
            ]
        };
        console.log(JSON.stringify(summary, null, 2));
    } finally {
        await context.close();
        await browser.close();
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
