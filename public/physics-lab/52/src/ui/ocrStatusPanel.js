let panel = null;
let timer = null;

function ensurePanel() {
    if (panel) return panel;
    panel = document.getElementById('ocr-status-panel');
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'ocr-status-panel';
    panel.style.cssText = 'position:fixed;right:20px;top:70px;width:320px;max-width:calc(100vw - 40px);background:rgba(255,255,255,0.96);border:1px solid #d9d9d9;border-radius:12px;box-shadow:0 12px 28px rgba(0,0,0,0.14);padding:12px 14px;z-index:3000;font-size:13px;line-height:1.5;display:none;color:#222;';
    panel.innerHTML = '<div id="ocr-status-title" style="font-size:14px;font-weight:700;margin-bottom:6px;">导入状态</div><div id="ocr-status-message"></div><div id="ocr-status-warnings" style="margin-top:8px;color:#666;white-space:pre-wrap;"></div>';
    document.body.appendChild(panel);
    return panel;
}

export function setOcrStatus(title, message, warnings = [], sticky = false) {
    const node = ensurePanel();
    if (timer) {
        clearTimeout(timer);
        timer = null;
    }
    node.style.display = 'block';
    node.querySelector('#ocr-status-title').textContent = title || '导入状态';
    node.querySelector('#ocr-status-message').textContent = message || '';
    node.querySelector('#ocr-status-warnings').textContent = (warnings || []).join('\n');
    if (!sticky) {
        timer = setTimeout(() => {
            node.style.display = 'none';
        }, 2400);
    }
}

export function hideOcrStatus(delay = 0) {
    const node = panel || document.getElementById('ocr-status-panel');
    if (!node) return;
    if (timer) {
        clearTimeout(timer);
        timer = null;
    }
    if (delay <= 0) {
        node.style.display = 'none';
        return;
    }
    timer = setTimeout(() => {
        node.style.display = 'none';
    }, delay);
}
