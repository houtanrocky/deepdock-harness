import { DEFAULT_LOOP_LIMIT, DEFAULT_TOOL_RESULT_DELAY_SECONDS, MAX_TOOL_RESULT_DELAY_SECONDS, PERMISSION_MODES, type PanelState } from '../contracts.ts';

interface PanelActions {
  connect: () => Promise<void>;
  enable: () => Promise<void>;
  stop: () => Promise<void>;
  reset: () => Promise<void>;
  diagnose: () => void;
  resume: () => Promise<void>;
  saveSettings: () => Promise<void>;
  savePermissions: () => Promise<void>;
  workspace: (value: string) => void;
}

const icons = {
  mark: '<g transform="scale(.75)" stroke="none"><path fill="#4c6fff" d="M3 16.7C3 11.1 7.3 7.5 12.8 7.5c4.7 0 7.9 2.3 9.1 6 1.4-.9 2.4-2.3 2.9-3.8-2.3-.1-4-1.3-4.5-3.4 2.5-.8 4.9-.1 6.3 1.7.7-1.9 2-3.1 4.1-3.5.6 3.9-1.3 7.2-4.6 8.9-.8 8.2-6 12.8-13.9 12.8C6.5 26.2 3 22.7 3 16.7Z"/><path fill="#2e4fd9" d="M13.2 20c2.9.2 5 1.7 5.8 4.1-3.3.6-6-.4-7.8-2.6Z"/><circle cx="10" cy="14" r="1.25" fill="#fff"/><path d="M5.8 19.2c1.3.7 2.7.9 4.2.6" fill="none" stroke="#dce4ff" stroke-width="1.15" stroke-linecap="round"/></g>',
  settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-2.5 1.4L15 21h-3l-.4-1.7a8 8 0 0 1-2.5-1.4l-1.7.7L6 16.2l1.4-1.1a8 8 0 0 1 0-2.8L6 11.2l1.4-2.4 1.7.7a8 8 0 0 1 2.5-1.4L12 6h3l.4 2.1a8 8 0 0 1 2.5 1.4l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.2 2.7Z" transform="translate(-1 -1)"/>',
  collapse: '<path d="m6 14 6-6 6 6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  link: '<path d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(2 0)"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
};
function icon(name: keyof typeof icons): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

export function mountPanel(document: Document, actions: PanelActions): HTMLElement {
  const existing = document.getElementById('dshpro-panel');
  if (existing) return existing;
  const panel = document.createElement('section');
  panel.id = 'dshpro-panel';
  panel.className = 'dshpro-panel';
  panel.setAttribute('aria-label', 'DeepDock Harness');
  panel.innerHTML = `
    <header class="dshpro-head">
      <span class="dshpro-brand-icon">${icon('mark')}</span>
      <div class="dshpro-brand"><span class="dshpro-title">DeepDock Harness</span><span class="dshpro-header-status" id="dshpro-header-status">Bridge offline</span></div>
      <span class="dshpro-dot" id="dshpro-dot" aria-hidden="true"></span>
      <button class="dshpro-icon-btn" id="dshpro-settings-toggle" aria-label="Settings" aria-expanded="false" aria-controls="dshpro-settings">${icon('settings')}</button>
      <button class="dshpro-icon-btn" id="dshpro-toggle" aria-label="Collapse panel" aria-expanded="true" aria-controls="dshpro-tabs dshpro-body dshpro-footer">${icon('collapse')}</button>
    </header>
    <nav class="dshpro-tabs" id="dshpro-tabs" role="tablist" aria-label="DeepDock views">
      <button type="button" role="tab" id="dshpro-tab-agent" aria-controls="dshpro-agent-view" aria-selected="true">Agent</button>
      <button type="button" role="tab" id="dshpro-tab-settings" aria-controls="dshpro-settings" aria-selected="false" tabindex="-1">Settings</button>
      <button type="button" role="tab" id="dshpro-tab-help" aria-controls="dshpro-help" aria-selected="false" tabindex="-1">Help</button>
    </nav>
    <div class="dshpro-body" id="dshpro-body">
      <div id="dshpro-agent-view" role="tabpanel" aria-labelledby="dshpro-tab-agent">
        <section class="dshpro-setup-card" id="dshpro-setup" aria-label="Bridge setup">
          <h2 id="dshpro-setup-title">Pair your bridge to get started</h2>
          <p class="dshpro-hint">Open the DeepDock desktop app. Click <strong>Start bridge</strong>, then <strong>Copy token</strong>.</p>
          <p class="dshpro-hint">Paste it here in <strong>Settings &gt; Bridge token</strong>, then save and test the connection.</p>
          <button class="dshpro-btn primary" id="dshpro-setup-token">Open Settings &gt; Bridge token ${icon('arrow')}</button>
        </section>
        <div class="dshpro-status-card">
          <div class="dshpro-status-top"><span class="dshpro-eyebrow">AGENT STATUS</span><span class="dshpro-badge" id="dshpro-connection">OFFLINE</span></div>
          <div class="dshpro-phase" id="dshpro-phase" role="status" aria-live="polite">Disabled</div>
          <p class="dshpro-hint" id="dshpro-status-description">Connect your bridge to bring local tools into this chat.</p>
          <div class="dshpro-budget"><span>Iteration budget</span><span id="dshpro-loops">0 / ${DEFAULT_LOOP_LIMIT}</span></div>
          <progress id="dshpro-progress" max="${DEFAULT_LOOP_LIMIT}" value="${DEFAULT_LOOP_LIMIT}" aria-label="Iterations remaining"></progress>
        </div>
        <div class="dshpro-actions">
          <button class="dshpro-btn primary" id="dshpro-enable">${icon('play')}<span>Enable agent</span></button>
          <button class="dshpro-btn danger" id="dshpro-stop" disabled>${icon('stop')}<span>Stop</span></button>
        </div>
        <button class="dshpro-btn dshpro-resume" id="dshpro-resume" hidden>Resume unfinished task ${icon('arrow')}</button>
        <button type="button" class="dshpro-preview" id="dshpro-preview" style="display:none" aria-label="Cancel outgoing message"></button>
        <div class="dshpro-confirm-box" id="dshpro-confirm" role="alertdialog" aria-labelledby="dshpro-confirm-title" aria-describedby="dshpro-confirm-text" style="display:none">
          <div class="dshpro-confirm-title" id="dshpro-confirm-title">Your approval is needed</div>
          <pre id="dshpro-confirm-text"></pre>
          <div class="dshpro-actions"><button class="dshpro-btn primary" id="dshpro-confirm-yes">Allow once</button><button class="dshpro-btn" id="dshpro-confirm-no">Deny</button></div>
        </div>
        <div class="dshpro-config">
          <div class="dshpro-field"><label class="dshpro-label" for="dshpro-workspace">${icon('folder')}Workspace</label>
            <select class="dshpro-select" id="dshpro-workspace"><option value="">Connect to load workspaces</option></select><p class="dshpro-field-hint">Send /init in chat to create project instructions in AGENTS.md.</p></div>
          <div class="dshpro-field"><label class="dshpro-label" for="dshpro-permissions">${icon('shield')}Permissions</label>
            <select class="dshpro-select" id="dshpro-permissions" aria-describedby="dshpro-permissions-description">
              ${Object.entries(PERMISSION_MODES).map(([value, mode]) => `<option value="${value}">${mode.label}</option>`).join('')}
            </select><p class="dshpro-field-hint" id="dshpro-permissions-description"></p></div>
        </div>
        <section class="dshpro-history" aria-label="Agent activity history">
          <div class="dshpro-section-head"><h2>Conversation</h2><button class="dshpro-text-btn" id="dshpro-history-size" aria-pressed="false">Expand history</button></div>
          <p class="dshpro-current-action" id="dshpro-current-action" role="status" aria-live="polite" hidden></p>
          <details class="dshpro-file-changes" id="dshpro-file-changes" hidden></details>
          <div class="dshpro-timeline" id="dshpro-timeline" role="region" aria-label="Conversation history" tabindex="0"></div>
        </section>
        <div class="dshpro-activity">
          <div class="dshpro-section-head"><h2>Troubleshooting</h2><button class="dshpro-text-btn" id="dshpro-reset" title="Reset the iteration budget; keep saved history">Reset budget</button></div>
          <details class="dshpro-debug" id="dshpro-debug"><summary>Diagnostics log</summary><div class="dshpro-log" id="dshpro-log" tabindex="0"></div></details>
          <details class="dshpro-parser-error" id="dshpro-parser-error" hidden><summary>Last rejected response</summary><pre></pre></details>
        </div>
      </div>
      <div class="dshpro-settings" id="dshpro-settings" role="tabpanel" aria-labelledby="dshpro-tab-settings" hidden>
        <div class="dshpro-settings-heading"><h2>Bridge settings</h2><p class="dshpro-hint">Copy the token from the DeepDock desktop app, paste it below, then save and test the connection.</p></div>
        <p class="dshpro-feedback" id="dshpro-connection-feedback" role="status" hidden></p>
        <div class="dshpro-field"><label class="dshpro-label" for="dshpro-token">Bridge token</label><input class="dshpro-input" id="dshpro-token" type="password" placeholder="Paste the token from the DeepDock app" autocomplete="off" spellcheck="false" aria-describedby="dshpro-token-hint" /><p class="dshpro-field-hint" id="dshpro-token-hint">Copy token in the desktop app, then paste here. Never paste your token into the chat. Saved tokens stay hidden.</p></div>
        <div class="dshpro-field"><label class="dshpro-label" for="dshpro-baseurl">Bridge address</label><input class="dshpro-input" id="dshpro-baseurl" type="url" value="http://127.0.0.1:8765" spellcheck="false" autocomplete="off" /><p class="dshpro-field-hint">Local HTTP bridge on this device.</p></div>
        <div class="dshpro-field"><label class="dshpro-label" for="dshpro-looplimit">Iteration limit</label><input class="dshpro-input" id="dshpro-looplimit" type="number" min="1" max="1000" /><p class="dshpro-field-hint">1–1000 rounds per task. Default: ${DEFAULT_LOOP_LIMIT}.</p></div>
        <div class="dshpro-field"><label class="dshpro-label" for="dshpro-result-delay">Tool result delay (seconds)</label><input class="dshpro-input" id="dshpro-result-delay" type="number" min="0" max="${MAX_TOOL_RESULT_DELAY_SECONDS}" step="0.1" aria-describedby="dshpro-result-delay-hint" /><p class="dshpro-field-hint" id="dshpro-result-delay-hint">Extra wait before sending tool results, followed by the 2-second cancel preview. 0–${MAX_TOOL_RESULT_DELAY_SECONDS} seconds. Default: ${DEFAULT_TOOL_RESULT_DELAY_SECONDS}.</p></div>
        <details class="dshpro-advanced"><summary>Advanced selectors</summary><label class="dshpro-label" for="dshpro-sel">Custom selectors (JSON)</label><textarea class="dshpro-input" id="dshpro-sel" rows="3" placeholder='{"input":"textarea#chat-input"}' spellcheck="false"></textarea><p class="dshpro-field-hint">Override selectors when the DeepSeek layout changes.</p></details>
        <button class="dshpro-btn primary dshpro-save" id="dshpro-save">Save settings</button>
        <p class="dshpro-field-hint" id="dshpro-settings-feedback" role="status" aria-live="polite"></p>
      </div>
      <div id="dshpro-help" role="tabpanel" aria-labelledby="dshpro-tab-help" hidden>
        <div class="dshpro-settings-heading"><h2>Connect DeepDock in four steps</h2><p class="dshpro-hint">The desktop app runs the bridge. This extension connects it to DeepSeek.</p></div>
        <ol class="dshpro-help-steps">
          <li><strong>Open the desktop app.</strong> Launch DeepDock Harness Bridge from the Windows Start menu and click Start bridge.</li>
          <li><strong>Copy your token.</strong> Click Copy token in the desktop app.</li>
          <li><strong>Paste in Settings &gt; Bridge token.</strong> Click Save settings, then Test connection.</li>
          <li><strong>Enable agent.</strong> Choose your workspace and permissions, then send your task in DeepSeek.</li>
        </ol>
        <button class="dshpro-btn primary" id="dshpro-help-token">Open Settings &gt; Bridge token ${icon('arrow')}</button>
        <h2 class="dshpro-help-heading">Start, stop, and the tray</h2><p class="dshpro-hint">The bridge starts when you click Start bridge in the desktop app. Closing its window keeps the app in the Windows tray. Right-click the tray icon to start, stop, or exit. Exit stops the bridge too. DeepDock does not start with Windows.</p>
        <h2 class="dshpro-help-heading">Connection trouble?</h2><p class="dshpro-hint">Start the bridge, copy the token again, and check that Settings &gt; Bridge address matches the address in the desktop app. Refresh DeepSeek after updating the extension. Stop or finish active tasks before stopping the bridge. If it is frozen, use Force stop bridge in the desktop app.</p>
        <h2 class="dshpro-help-heading">Using the source scripts?</h2><p class="dshpro-hint">Run scripts/pair.ps1 to start your local bridge and copy its token, then follow the same Settings &gt; Bridge token steps. scripts/stop-deepdock.cmd stops configured local and installed bridges.</p>
      </div>
    </div>
    <footer class="dshpro-footer" id="dshpro-footer"><button class="dshpro-text-btn" id="dshpro-test">${icon('link')}<span>Test connection</span></button><span id="dshpro-tool-count">Local bridge</span><button class="dshpro-text-btn" id="dshpro-diag">Diagnostics</button></footer>`;
  document.body.appendChild(panel);
  const element = <T extends HTMLElement>(id: string) => document.getElementById(`dshpro-${id}`) as T;
  const views = ['agent', 'settings', 'help'] as const;
  const openTokenSettings = () => {
    showPanelView(document, 'settings');
    element('token').focus();
  };
  element('history-size').onclick = () => {
    const wide = panel.classList.toggle('dshpro-wide');
    element('history-size').textContent = wide ? 'Compact history' : 'Expand history';
    element('history-size').setAttribute('aria-pressed', String(wide));
  };
  element('toggle').onclick = () => {
    const collapsed = panel.classList.toggle('dshpro-min');
    element('body').hidden = collapsed;
    element('tabs').hidden = collapsed;
    element('footer').hidden = collapsed;
    element('toggle').setAttribute('aria-expanded', String(!collapsed));
    element('toggle').setAttribute('aria-label', collapsed ? 'Expand panel' : 'Collapse panel');
  };
  element('settings-toggle').onclick = () => {
    if (element('settings').hidden || panel.classList.contains('dshpro-min')) openTokenSettings();
    else showAgentView(document);
  };
  for (const [index, view] of views.entries()) {
    element(`tab-${view}`).onclick = () => showPanelView(document, view);
    element(`tab-${view}`).onkeydown = (event) => {
      const next = event.key === 'ArrowRight' ? (index + 1) % views.length : event.key === 'ArrowLeft' ? (index + views.length - 1) % views.length : event.key === 'Home' ? 0 : event.key === 'End' ? views.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault(); showPanelView(document, views[next]!); element(`tab-${views[next]}`).focus();
    };
  }
  for (const id of ['setup-token', 'help-token']) element(id).onclick = openTokenSettings;
  for (const [id, action] of Object.entries({ enable: actions.enable, stop: actions.stop, reset: actions.reset, resume: actions.resume, save: actions.saveSettings })) {
    element(id).onclick = () => { void action(); };
  }
  const test = element<HTMLButtonElement>('test');
  test.onclick = async () => {
    const label = test.querySelector('span')!;
    test.disabled = true;
    test.setAttribute('aria-busy', 'true');
    label.textContent = 'Testing…';
    try {
      await actions.connect();
      if (panel.dataset.connected === 'true') {
        showAgentView(document);
        element('tab-agent').focus();
      } else {
        openTokenSettings();
      }
    } finally {
      test.removeAttribute('aria-busy');
      label.textContent = 'Test connection';
      test.disabled = panel.dataset.running === 'true';
    }
  };
  element('diag').onclick = () => {
    showAgentView(document);
    actions.diagnose();
    const details = element<HTMLDetailsElement>('debug');
    details.open = true;
    details.querySelector('summary')?.focus();
  };
  element<HTMLSelectElement>('permissions').onchange = () => { void actions.savePermissions(); };
  element<HTMLSelectElement>('workspace').onchange = () => actions.workspace(element<HTMLSelectElement>('workspace').value);
  return panel;
}

export function showAgentView(document: Document): void {
  showPanelView(document, 'agent');
}

export function showPanelView(document: Document, view: 'agent' | 'settings' | 'help'): void {
  const panel = document.getElementById('dshpro-panel');
  if (!panel) return;
  const previousView = panel.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
  const nextView = document.getElementById(view === 'agent' ? 'dshpro-agent-view' : `dshpro-${view}`)!;
  const focusWasInView = previousView?.contains(document.activeElement);
  if (previousView && previousView !== nextView) previousView.hidden = true;
  nextView.hidden = false;
  document.getElementById('dshpro-settings-toggle')!.setAttribute('aria-expanded', String(view === 'settings'));
  for (const name of ['agent', 'settings', 'help']) {
    const tab = document.getElementById(`dshpro-tab-${name}`)!;
    tab.setAttribute('aria-selected', String(name === view)); tab.tabIndex = name === view ? 0 : -1;
  }
  const toggle = document.getElementById('dshpro-toggle');
  if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click();
  if (previousView !== nextView) {
    document.getElementById('dshpro-body')!.scrollTop = 0;
    if (focusWasInView) document.getElementById(`dshpro-tab-${view}`)?.focus();
  }
}

export function renderPanelState(document: Document, state: PanelState, toolCount: number): void {
  const panel = document.getElementById('dshpro-panel');
  if (!panel) return;
  const button = (id: string) => document.getElementById(`dshpro-${id}`) as HTMLButtonElement;
  const active = Boolean(state.run);
  panel.dataset.running = String(active);
  panel.dataset.connected = String(state.connected);
  panel.dataset.enabled = String(state.enabled);
  button('stop').disabled = !active;
  button('enable').disabled = active;
  button('enable').setAttribute('aria-pressed', String(state.enabled));
  button('enable').querySelector('span')!.textContent = state.enabled ? 'Disable agent' : 'Enable agent';
  button('enable').querySelector('svg')!.innerHTML = icons[state.enabled ? 'stop' : 'play'];
  button('test').disabled = active || button('test').hasAttribute('aria-busy');
  button('reset').disabled = active;
  button('save').disabled = active;
  const headerStatus = document.getElementById('dshpro-header-status')!;
  const status = active ? state.status : state.connected ? 'Bridge connected' : 'Bridge offline';
  headerStatus.textContent = status;
  headerStatus.title = status;
  document.getElementById('dshpro-setup')!.hidden = state.connected;
  document.getElementById('dshpro-setup-title')!.textContent = state.token ? 'Reconnect your bridge' : 'Pair your bridge to get started';
  document.getElementById('dshpro-connection')!.textContent = state.connected ? 'CONNECTED' : 'OFFLINE';
  document.getElementById('dshpro-tool-count')!.textContent = state.connected ? `${toolCount} tools available` : 'Local bridge';
  const progress = document.getElementById('dshpro-progress') as HTMLProgressElement;
  progress.max = state.loopLimit;
  progress.value = Math.max(0, state.loopsLeft);
  document.getElementById('dshpro-status-description')!.textContent = state.status.startsWith('Paused')
    ? 'Review the conversation history or open Diagnostics for details.'
    : active ? 'Working in this conversation. You can stop at any time.'
    : state.enabled ? 'Send a task in DeepSeek. Your agent will take it from here.'
    : state.connected ? 'Your workspace is connected. Enable the agent to get started.'
    : 'Start the desktop bridge. Copy token, then open Settings > Bridge token.';
}
