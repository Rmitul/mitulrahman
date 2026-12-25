/**
 * mitul.net — Interactive CLI Terminal Engine
 * Supports interactive multi-step prompts (e.g. typing 'routing'),
 * direct command execution, history navigation (Up/Down), clipboard copy, and guide navigation.
 */

class NetTerminal {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.options = options;

    this.history = [];
    this.historyIndex = -1;
    this.currentMode = "NORMAL";
    this.promptText = options.defaultPrompt || "mitul.net#";

    this.initDOM();
    this.attachEvents();
    this.printWelcome();
  }

  initDOM() {
    window.netTerminal = this;
    this.container.innerHTML = `
      <div class="terminal-window">
        <div class="terminal-header">
          <div class="terminal-controls">
            <span class="control-dot dot-close" title="Close"></span>
            <span class="control-dot dot-min" title="Minimize"></span>
            <span class="control-dot dot-max" title="Maximize"></span>
          </div>
          <div class="terminal-title">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
              <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
              <line x1="6" y1="6" x2="6.01" y2="6"></line>
              <line x1="6" y1="18" x2="6.01" y2="18"></line>
            </svg>
            <span>mitul.net — Interactive CLI Engine</span>
          </div>
          <div class="terminal-actions">
            <button type="button" class="term-action-btn" id="termClearBtn" title="Clear screen" aria-label="Clear terminal">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              <span>Clear</span>
            </button>
            <a href="commands.html" class="term-action-btn" style="color: #38bdf8; border-color: rgba(56,189,248,0.4);" title="Open Commands Guide">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              <span>Guide Page</span>
            </a>
          </div>
        </div>

        <div class="terminal-body" id="termBody"></div>

        <div class="terminal-footer">
          <div class="terminal-input-row">
            <span class="terminal-prompt" id="termPromptLabel">${this.promptText}</span>
            <input type="text" class="terminal-input" id="termInput" autocomplete="off" spellcheck="false" placeholder="Type command (e.g. routing, vlan, satik, rip, ospf, dns) or 'help'..." />
            <button type="button" class="term-send-btn" id="termSendBtn" title="Run command" aria-label="Run command">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              <span>Run</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.bodyEl = this.container.querySelector("#termBody");
    this.inputEl = this.container.querySelector("#termInput");
    this.promptEl = this.container.querySelector("#termPromptLabel");
    this.clearBtn = this.container.querySelector("#termClearBtn");
    this.sendBtn = this.container.querySelector("#termSendBtn");
  }

  attachEvents() {
    this.inputEl.addEventListener("keydown", (e) => this.handleKeyDown(e));
    this.clearBtn.addEventListener("click", () => this.clear());
    if (this.sendBtn) {
      this.sendBtn.addEventListener("click", () => {
        const val = this.inputEl.value.trim();
        if (val) {
          this.history.push(val);
          this.historyIndex = this.history.length;
          this.executeInput(val);
          this.inputEl.value = "";
        }
        this.inputEl.focus();
      });
    }

    this.container.addEventListener("click", (e) => {
      if (!e.target.closest("button") && !e.target.closest("a")) {
        this.inputEl.focus();
      }
    });
  }

  printWelcome() {
    const welcomeHtml = `
      <div class="term-welcome">
        <div class="ascii-art">
  __  __ ___ _____ _   _ _       _   _ _____ _____
 |  \\/  |_ _|_   _| | | | |     | \\ | | ____|_   _|
 | |\\/| || |  | | | | | | |     |  \\| |  _|   | |
 | |  | || |  | | | |_| | |___ _| |\\  | |___  | |
 |_|  |_|___| |_|  \\___/|_____(_)_| \\_|_____| |_|
        </div>
        <div style="color: #38bdf8; font-weight: 700; margin-bottom: 0.35rem;">
          mitul.net — Cisco IOS &amp; Networking Configuration Console
        </div>
        <div style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 0.65rem;">
          স্বাগতম! এখানে সরাসরি কমান্ডের নাম লিখে অথবা নিচের বাটনে ক্লিক করে কনফিগারেশন দেখতে পারবেন।
        </div>
        <div style="display: flex; gap: 0.42rem; flex-wrap: wrap; align-items: center;">
          <span style="color: #64748b; font-size: 0.78rem;">quick:</span>
          <button type="button" class="tag-btn featured" onclick="window.netTerminal.runCommand('routing')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/></svg><span>routing</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('vlan')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg><span>vlan</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('inter-vlan')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg><span>inter-vlan</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('satik')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg><span>satik</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('ospf')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><line x1="12" y1="7.5" x2="6.5" y2="16.8"/><line x1="12" y1="7.5" x2="17.5" y2="16.8"/><line x1="7.5" y1="19" x2="16.5" y2="19"/></svg><span>ospf</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('dns')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span>dns</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('dhcp')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg><span>dhcp</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('acl')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>acl</span></button>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('help')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span>help</span></button>
        </div>
      </div>
    `;
    this.bodyEl.innerHTML = welcomeHtml;
    this.scrollToBottom();
  }

  handleKeyDown(e) {
    if (e.key === "Enter") {
      const val = this.inputEl.value.trim();
      if (val) {
        this.history.push(val);
        this.historyIndex = this.history.length;
        this.executeInput(val);
      } else {
        this.appendLine(`<span class="prompt-tag">${this.promptText}</span> `);
      }
      this.inputEl.value = "";
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (this.historyIndex > 0) {
        this.historyIndex--;
        this.inputEl.value = this.history[this.historyIndex];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (this.historyIndex < this.history.length - 1) {
        this.historyIndex++;
        this.inputEl.value = this.history[this.historyIndex];
      } else {
        this.historyIndex = this.history.length;
        this.inputEl.value = "";
      }
    }
  }

  runCommand(cmdStr) {
    this.inputEl.value = cmdStr;
    this.history.push(cmdStr);
    this.historyIndex = this.history.length;
    this.executeInput(cmdStr);
    this.inputEl.value = "";
    this.inputEl.focus({ preventScroll: true });
  }

  executeInput(rawInput) {
    const input = rawInput.toLowerCase().trim();
    this.appendEcho(rawInput);

    if (this.currentMode === "ROUTING_PROMPT") {
      this.handleRoutingPromptChoice(input);
      return;
    }

    if (input === "clear" || input === "cls") {
      this.clear();
      return;
    }

    if (input === "help" || input === "?") {
      this.showHelp();
      return;
    }

    if (input === "guide" || input === "page" || input === "cheatsheet") {
      this.appendLine(`
        <div style="color: #38bdf8; padding: 0.4rem 0;">
          Commands Guide পেজে রিডাইরেক্ট করা হচ্ছে...
          <a href="commands.html" style="color: #f8fafc; text-decoration: underline; font-weight: 600;">
            এখনই প্রবেশ করুন
          </a>
        </div>
      `);
      setTimeout(() => { window.location.href = "commands.html"; }, 700);
      return;
    }

    if (input === "routing" || input === "touting" || input === "route" || input === "router") {
      this.startRoutingPrompt();
      return;
    }

    const foundKey = this.findCommandKey(input);
    if (foundKey) {
      this.displayCommandData(window.COMMANDS_DATABASE[foundKey]);
      return;
    }

    this.appendLine(`
      <div style="color: #f87171; margin: 0.35rem 0;">
        % Invalid input detected: "<b>${this.escapeHtml(rawInput)}</b>"
      </div>
      <div style="color: #94a3b8; font-size: 0.85rem;">
        উপলব্ধ কমান্ড দেখতে '<b>help</b>' টাইপ করুন, অথবা '<b>routing</b>', '<b>vlan</b>', '<b>satik</b>', '<b>ospf</b>' ট্রাই করুন।
      </div>
    `);
    this.scrollToBottom();
  }

  startRoutingPrompt() {
    this.currentMode = "ROUTING_PROMPT";
    this.promptText = "mitul.net(routing)#";
    this.promptEl.textContent = this.promptText;

    let optionsHtml = "";
    window.ROUTING_MENU.forEach((item) => {
      optionsHtml += `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.38rem 0.55rem; border-radius: 6px; background: rgba(255,255,255,0.03); border: 1px solid #1e293b; margin-bottom: 0.35rem;">
          <div>
            <span style="color: #38bdf8; font-weight: 700;">[${item.key}]</span>
            <span style="color: #f1f5f9; font-weight: 500; margin-left: 0.3rem;">${this.escapeHtml(item.label)}</span>
          </div>
          <button type="button" class="tag-btn" onclick="window.netTerminal.runCommand('${item.key}')" style="padding: 0.28rem 0.68rem; font-size: 0.72rem;">
            <span>Select ${item.key}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      `;
    });

    const boxHtml = `
      <div style="background: #0d131c; border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 8px; padding: 1rem; margin: 0.5rem 0;">
        <div style="color: #38bdf8; font-weight: 700; font-size: 0.95rem; margin-bottom: 0.35rem;">
          আপনি কোন রাউটিং দেখতে চান? (Select Routing Protocol)
        </div>
        <div style="color: #94a3b8; font-size: 0.82rem; margin-bottom: 0.75rem;">
          নিচের অপশন নম্বর (1-5) অথবা প্রোটোকলের নাম টাইপ করুন, কিংবা বাটনে ক্লিক করুন:
        </div>
        ${optionsHtml}
        <div style="color: #64748b; font-size: 0.78rem; margin-top: 0.5rem;">
          (ক্যান্সেল করতে 'cancel' বা 'exit' টাইপ করুন)
        </div>
      </div>
    `;

    this.appendLine(boxHtml);
    this.scrollToBottom();
  }

  handleRoutingPromptChoice(input) {
    if (input === "cancel" || input === "exit" || input === "quit") {
      this.resetPromptMode();
      this.appendLine(`<div style="color: #94a3b8;">রাউটিং সিলেকশন বাতিল করা হয়েছে।</div>`);
      this.scrollToBottom();
      return;
    }

    let selectedId = null;
    const matchedByNum = window.ROUTING_MENU.find(m => m.key === input);
    if (matchedByNum) {
      selectedId = matchedByNum.id;
    } else {
      selectedId = this.findCommandKey(input);
    }

    if (selectedId && window.COMMANDS_DATABASE[selectedId]) {
      this.resetPromptMode();
      this.appendLine(`
        <div style="color: #38bdf8; font-weight: 700; margin: 0.3rem 0;">
          ✓ নির্বাচিত: ${this.escapeHtml(window.COMMANDS_DATABASE[selectedId].title)}
        </div>
      `);
      this.displayCommandData(window.COMMANDS_DATABASE[selectedId]);
    } else {
      this.appendLine(`
        <div style="color: #f87171; margin: 0.3rem 0;">
          অনুগ্রহ করে 1 থেকে 5 এর মধ্যে সংখ্যা লিখুন অথবা 'cancel' লিখুন।
        </div>
      `);
      this.scrollToBottom();
    }
  }

  resetPromptMode() {
    this.currentMode = "NORMAL";
    this.promptText = this.options.defaultPrompt || "mitul.net#";
    this.promptEl.textContent = this.promptText;
  }

  findCommandKey(query) {
    for (const [key, data] of Object.entries(window.COMMANDS_DATABASE)) {
      if (key === query) return key;
      if (data.aliases && data.aliases.includes(query)) return key;
    }
    for (const [key, data] of Object.entries(window.COMMANDS_DATABASE)) {
      if (data.title.toLowerCase().includes(query)) return key;
    }
    return null;
  }

  displayCommandData(data) {
    let stepsHtml = "";
    data.steps.forEach(s => {
      stepsHtml += `
        <div style="margin-top: 0.8rem;">
          <div style="color: #e2e8f0; font-weight: 600; font-size: 0.86rem; margin-bottom: 0.3rem;">
            <span style="color: #38bdf8;">Step ${s.step}:</span> ${this.escapeHtml(s.title)}
          </div>
          <div class="term-code-block">
            <button type="button" class="term-copy-btn" onclick="window.netTerminal.copyCode(this)">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              <span>Copy</span>
            </button>
            <pre>${this.formatCiscoCode(s.code)}</pre>
          </div>
        </div>
      `;
    });

    let verifHtml = "";
    if (data.verification && data.verification.length) {
      verifHtml = `
        <div style="margin-top: 0.9rem; padding: 0.65rem 0.85rem; background: rgba(56, 189, 248, 0.08); border-left: 3px solid #38bdf8; border-radius: 4px;">
          <div style="color: #38bdf8; font-weight: 600; font-size: 0.82rem; margin-bottom: 0.35rem;">
            ✓ Verification Commands:
          </div>
          <pre style="margin: 0; color: #e2e8f0; font-size: 0.82rem; font-family: var(--font-mono);">${this.escapeHtml(data.verification.join("\n"))}</pre>
        </div>
      `;
    }

    const outputHtml = `
      <div class="term-result">
        <div class="term-result-header">
          <div class="term-result-title">${this.escapeHtml(data.title)}</div>
          <span class="term-result-badge">${this.escapeHtml(data.badge)}</span>
        </div>
        <div style="color: #cbd5e1; font-size: 0.86rem; line-height: 1.5; margin-bottom: 0.45rem;">
          ${this.escapeHtml(data.description)}
        </div>
        ${stepsHtml}
        ${verifHtml}
        <div style="margin-top: 0.85rem; display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #1e293b; padding-top: 0.6rem; flex-wrap: wrap; gap: 0.5rem;">
          <span style="color: #64748b; font-size: 0.76rem;">Category: ${this.escapeHtml(data.categoryTitle || data.category)}</span>
          <a href="commands.html#${data.id}" class="term-view-guide-btn">
            চিট শিট পেজে বিস্তারিত দেখুন →
          </a>
        </div>
      </div>
    `;

    this.appendLine(outputHtml);
    this.scrollToBottom();
  }

  showHelp() {
    const helpHtml = `
      <div style="background: #0d131c; border: 1px solid #222e40; border-radius: 8px; padding: 1rem; margin: 0.5rem 0;">
        <div style="color: #38bdf8; font-weight: 700; font-size: 0.95rem; margin-bottom: 0.7rem;">
          mitul.net — উপলব্ধ কমান্ড তালিকা (Available Commands)
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.75rem;">
          <div style="background: #090d13; padding: 0.75rem; border-radius: 6px; border: 1px solid #1e293b;">
            <div style="color: #38bdf8; font-weight: 600; font-size: 0.84rem; margin-bottom: 0.4rem;">VLAN &amp; Inter-VLAN</div>
            <div style="font-size: 0.8rem; color: #cbd5e1; line-height: 1.7;">
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('vlan')">vlan</b> — বেসিক VLAN ও ট্রাঙ্ক<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('inter-vlan')">inter-vlan</b> — Router on a Stick
            </div>
          </div>

          <div style="background: #090d13; padding: 0.75rem; border-radius: 6px; border: 1px solid #1e293b;">
            <div style="color: #38bdf8; font-weight: 600; font-size: 0.84rem; margin-bottom: 0.4rem;">Routing Protocols</div>
            <div style="font-size: 0.8rem; color: #cbd5e1; line-height: 1.7;">
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('routing')">routing</b> — সিলেকশন মেনু<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('satik')">satik / static</b> — স্ট্যাটিক রাউট<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('rip')">rip</b> — RIPv2<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('ospf')">ospf</b> — OSPF এরিয়া<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('eigrp')">eigrp</b> — EIGRP AS<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('daynamik')">daynamik</b> — ডায়নামিক রাউটিং
            </div>
          </div>

          <div style="background: #090d13; padding: 0.75rem; border-radius: 6px; border: 1px solid #1e293b;">
            <div style="color: #38bdf8; font-weight: 600; font-size: 0.84rem; margin-bottom: 0.4rem;">Services &amp; Security</div>
            <div style="font-size: 0.8rem; color: #cbd5e1; line-height: 1.7;">
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('dns')">dns</b> — ডোমেইন নেম সার্ভার<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('dhcp')">dhcp</b> — রাউটার DHCP পুল<br/>
              • <b style="color: #fff; cursor: pointer;" onclick="window.netTerminal.runCommand('acl')">acl</b> — স্ট্যান্ডার্ড ও এক্সটেন্ডেড ACL
            </div>
          </div>
        </div>

        <div style="margin-top: 0.75rem; padding-top: 0.55rem; border-top: 1px solid #1e293b; font-size: 0.78rem; color: #94a3b8;">
          অন্যান্য: <b>clear</b>, <b>guide</b>, <b>help</b>
        </div>
      </div>
    `;

    this.appendLine(helpHtml);
    this.scrollToBottom();
  }

  appendEcho(cmdText) {
    const entry = document.createElement("div");
    entry.className = "term-history-cmd";
    entry.innerHTML = `<span class="prompt-tag">${this.promptText}</span> <span>${this.escapeHtml(cmdText)}</span>`;
    this.bodyEl.appendChild(entry);
  }

  appendLine(htmlContent) {
    const entry = document.createElement("div");
    entry.className = "term-output-entry";
    entry.innerHTML = htmlContent;
    this.bodyEl.appendChild(entry);
  }

  clear() {
    this.bodyEl.innerHTML = "";
    this.resetPromptMode();
    this.printWelcome();
    this.inputEl.focus();
  }

  scrollToBottom() {
    requestAnimationFrame(() => {
      try {
        this.bodyEl.scrollTo({
          top: this.bodyEl.scrollHeight,
          behavior: "smooth"
        });
      } catch (_) {
        this.bodyEl.scrollTop = this.bodyEl.scrollHeight;
      }
    });
  }

  copyCode(btnElement) {
    const pre = btnElement.parentElement.querySelector("pre");
    if (!pre) return;
    navigator.clipboard.writeText(pre.innerText).then(() => {
      const origText = btnElement.innerHTML;
      btnElement.innerHTML = `✓ Copied`;
      btnElement.style.color = "#38bdf8";
      btnElement.style.borderColor = "#38bdf8";
      setTimeout(() => {
        btnElement.innerHTML = origText;
        btnElement.style.color = "";
        btnElement.style.borderColor = "";
      }, 1400);
    });
  }

  formatCiscoCode(code) {
    return code.split("\n").map(line => {
      if (line.trim().startsWith("!")) {
        return `<span class="term-comment">${this.escapeHtml(line)}</span>`;
      }
      return this.escapeHtml(line);
    }).join("\n");
  }

  escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

window.initNetTerminal = function (containerId, options = {}) {
  window.netTerminal = new NetTerminal(containerId, options);
  return window.netTerminal;
};
