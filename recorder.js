const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');

const options = {
    url: { type: 'string', short: 'u' },
    output: { type: 'string', short: 'o' },
    help: { type: 'boolean', short: 'h' }
};

let values;
try {
    const parsed = parseArgs({ options });
    values = parsed.values;
} catch (e) {
    console.error(`❌ Error parsing arguments: ${e.message}`);
    process.exit(1);
}

if (values.help) {
    console.log(`
🎬 Puppeteer Recorder

Usage: node recorder.js [options]

Options:
  -u, --url <url>        Starting URL to record (default: local test.html)
  -o, --output <file>    Output JSON file (default: record.json)
  -h, --help             Show this help message
`);
    process.exit(0);
}

const RECORD_FILE = values.output ? path.resolve(values.output) : path.join(__dirname, 'record.json');
const START_URL = values.url || "https://indonesia.go.id/";
const actions = [];

(async () => {
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized']
    });

    const page = await browser.newPage();

    await page.exposeFunction('recordAction', (actionData) => {
        actions.push({
            ...actionData,
            timestamp: Date.now()
        });
    });

    await page.exposeFunction('stopRecording', () => {
        fs.writeFileSync(RECORD_FILE, JSON.stringify(actions, null, 2));
        process.exit();
    });

    // Inject recording script into every page navigation
    await page.evaluateOnNewDocument(() => {
        let isRecording = true;

        const initUI = () => {
            // --- CSS Styles ---
            const style = document.createElement('style');
            style.textContent = `
                #recorder-ui {
                    position: fixed; top: 10px; right: 10px; z-index: 10000;
                    background: #333; color: white; padding: 10px; border-radius: 8px;
                    font-family: sans-serif; display: flex; align-items: center; gap: 10px;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.3); border: 1px solid #555;
                }
                #recorder-ui button {
                    padding: 5px 15px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;
                }
                .btn-pause { background: #ff4757; color: white; }
                .btn-play { background: #2ed573; color: white; }
                .btn-stop { background: #3498db; color: white; }
                
                #recorder-highlighter {
                    position: fixed; pointer-events: none; z-index: 9999;
                    border: 2px solid #2ed573; background: rgba(46, 213, 115, 0.1);
                    transition: all 0.05s linear; display: none;
                }
                #recorder-label {
                    position: absolute; bottom: 100%; left: -2px; background: #2ed573;
                    color: black; font-size: 11px; padding: 3px 6px; white-space: nowrap;
                    border-radius: 4px 4px 0 0; font-family: monospace; font-weight: bold;
                }
            `;
            document.head.appendChild(style);

            // --- UI Elements ---
            const ui = document.createElement('div');
            ui.id = 'recorder-ui';
            ui.innerHTML = `
                <span id="recorder-status">🔴 Recording</span>
                <button id="recorder-toggle" class="btn-pause">Pause</button>
                <button id="recorder-stop" class="btn-stop">Save & Stop</button>
            `;

            const highlighter = document.createElement('div');
            highlighter.id = 'recorder-highlighter';
            highlighter.innerHTML = `<span id="recorder-label"></span>`;

            document.body.appendChild(ui);
            document.body.appendChild(highlighter);
            setupEvents(highlighter);
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initUI);
        } else {
            initUI();
        }

        function setupEvents(highlighter) {
            const toggleBtn = document.getElementById('recorder-toggle');
            const stopBtn = document.getElementById('recorder-stop');
            const statusText = document.getElementById('recorder-status');

            toggleBtn.addEventListener('click', () => {
                isRecording = !isRecording;
                if (isRecording) {
                    toggleBtn.textContent = 'Pause';
                    toggleBtn.className = 'btn-pause';
                    statusText.textContent = '🔴 Recording';
                } else {
                    toggleBtn.textContent = 'Play';
                    toggleBtn.className = 'btn-play';
                    statusText.textContent = '⚪ Paused';
                    if (highlighter) highlighter.style.display = 'none';
                }
            });

            stopBtn.addEventListener('click', () => {
                statusText.textContent = '💾 Saving...';
                window.stopRecording();
            });
        }

        function getUniqueSelector(element) {
            if (!(element instanceof Element) || element.id?.startsWith('recorder-')) return null;

            if (element.id) return `#${element.id}`;

            let path = [];
            let current = element;
            while (current && current.nodeType === Node.ELEMENT_NODE) {
                if (current.id?.startsWith('recorder-')) break;
                let selector = current.nodeName.toLowerCase();
                if (current.className && typeof current.className === 'string') {
                    const cleanClasses = current.className.trim().split(/\s+/).filter(c => c && !c.includes('recorder')).join('.');
                    if (cleanClasses) selector += '.' + cleanClasses;
                }

                let siblingIndex = 1;
                let sibling = current.previousElementSibling;
                while (sibling) {
                    if (sibling.nodeName === current.nodeName) siblingIndex++;
                    sibling = sibling.previousElementSibling;
                }

                let hasSiblings = false;
                if (current.parentElement) {
                    hasSiblings = Array.from(current.parentElement.children).filter(c => c.nodeName === current.nodeName).length > 1;
                }

                if (hasSiblings) selector += `:nth-of-type(${siblingIndex})`;

                path.unshift(selector);
                if (current.id) break;
                current = current.parentElement;
            }
            return path.join(' > ');
        }

        function getElementMeta(el) {
            if (!el) return {};
            return {
                tagName: el.tagName ? el.tagName.toLowerCase() : '',
                id: el.id || undefined,
                className: typeof el.className === 'string' ? el.className : undefined,
                innerText: el.innerText ? el.innerText.trim().substring(0, 50) : undefined,
                placeholder: el.placeholder || undefined,
                name: el.name || undefined,
                type: el.type || undefined,
                value: el.value || undefined
            };
        }

        function generateDescription(action, meta, value = '') {
            let identifier = meta.innerText || meta.placeholder || meta.name || meta.id || meta.tagName;
            if (action === 'navigate') return `Navigated to page: ${value}`;
            if (action === 'click') return `Clicked on ${meta.tagName} '${identifier}'`;
            if (action === 'input') return `Typed '${value}' into ${meta.tagName} '${identifier}'`;
            return `Performed ${action} on ${meta.tagName}`;
        }

        // --- Interaction Listeners ---
        window.addEventListener('click', (e) => {
            if (!isRecording || e.target.closest('#recorder-ui')) return;
            const selector = getUniqueSelector(e.target);
            if (selector) {
                const meta = getElementMeta(e.target);
                window.recordAction({
                    action: 'click',
                    description: generateDescription('click', meta),
                    selector: selector,
                    elementDetails: meta,
                    url: window.location.href
                });
            }
        }, true);

        window.addEventListener('change', (e) => {
            if (!isRecording || e.target.closest('#recorder-ui')) return;
            const selector = getUniqueSelector(e.target);
            if (selector && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
                const meta = getElementMeta(e.target);
                const value = e.target.value;
                window.recordAction({
                    action: 'input',
                    description: generateDescription('input', meta, value),
                    selector: selector,
                    value: value,
                    elementDetails: meta,
                    url: window.location.href
                });
            }
        }, true);

        // --- Highlighting Logic ---
        window.addEventListener('mousemove', (e) => {
            if (!isRecording) return;

            const target = e.target;
            const highlighter = document.getElementById('recorder-highlighter');
            if (!highlighter) return;

            if (!target || target.closest('#recorder-ui')) {
                highlighter.style.display = 'none';
                return;
            }

            const selector = getUniqueSelector(target);
            if (!selector) {
                highlighter.style.display = 'none';
                return;
            }

            const rect = target.getBoundingClientRect();
            highlighter.style.display = 'block';
            highlighter.style.width = rect.width + 'px';
            highlighter.style.height = rect.height + 'px';
            highlighter.style.top = rect.top + 'px';
            highlighter.style.left = rect.left + 'px';

            document.getElementById('recorder-label').textContent = selector;
        }, true);

        const recordNav = () => {
            window.recordAction({
                action: 'navigate',
                description: generateDescription('navigate', {}, window.location.href),
                url: window.location.href
            });
        };
        if (document.readyState === 'complete') {
            recordNav();
        } else {
            window.addEventListener('load', recordNav);
        }
    });

    // Wait for browser to close manually (fallback)
    browser.on('disconnected', () => {
        if (!actions.length) return;
        try {
            fs.writeFileSync(RECORD_FILE, JSON.stringify(actions, null, 2));
        } catch (e) { }
        process.exit();
    });

    // Start with the user specified URL
    await page.goto(START_URL);
})();
