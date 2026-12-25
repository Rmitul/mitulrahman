/**
 * mitul.net — Interactive MikroTik RouterOS CLI Terminal Engine
 * Shows step-by-step order ("kontar por konta korte hoy"), WinBox paths,
 * Copy per step, Copy Full Config, routing selector menu, and history navigation.
 */

class MikroTikTerminal {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    this.options = options;

    this.history = [];
    this.historyIndex = -1;
    this.currentMode = "NORMAL";
    this.promptText = options.defaultPrompt || "[admin@mitul.net] >";

    this.initDOM();
    this.attachEvents();
    this.printWelcome();
  }

  initDOM() {
    window.mikrotikTerm = this;
    this.container.innerHTML = `
      <div class="terminal-window mikrotik-window">
        <div class="terminal-header">
          <div class="terminal-controls">
            <span class="control-dot dot-close" title="Close"></span>
            <span class="control-dot dot-min" title="Minimize"></span>
            <span class="control-dot dot-max" style="background-color:#22d3ee;" title="RouterOS Ready"></span>
          </div>
          <div class="terminal-title">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3"/><path d="M12 2v4"/><path d="M12 18v4"/><path d="m4.93 4.93 2.83 2.83"/><path d="m16.24 16.24 2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="m4.93 19.07 2.83-2.83"/><path d="m16.24 7.76 2.83-2.83"/>
            </svg>
            <span>CLI MikroTik — RouterOS v7 Step-by-Step Engine</span>
          </div>
          <div class="terminal-actions">
            <button type="button" class="term-action-btn" id="mtHelpBtn" title="List all MikroTik guides" aria-label="List all MikroTik guides">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              <span>All Commands</span>
            </button>
            <button type="button" class="term-action-btn" id="mtClearBtn" title="Clear screen" aria-label="Clear MikroTik terminal">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div class="terminal-body" id="mtBody"></div>

        <div class="terminal-footer">
          <div class="terminal-input-row">
            <span class="terminal-prompt" id="mtPromptLabel">${this.promptText}</span>
            <input type="text" class="terminal-input" id="mtInput" autocomplete="off" spellcheck="false" placeholder="Type RouterOS task (e.g. basic, pppoe-client, hotspot, dual-wan, vlan, queue, wireguard)..." />
            <button type="button" class="term-send-btn" id="mtSendBtn" title="Run command" aria-label="Run MikroTik command">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              <span>Run</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.bodyEl = this.container.querySelector("#mtBody");
    this.inputEl = this.container.querySelector("#mtInput");
    this.promptEl = this.container.querySelector("#mtPromptLabel");
    this.clearBtn = this.container.querySelector("#mtClearBtn");
    this.helpBtn = this.container.querySelector("#mtHelpBtn");
    this.sendBtn = this.container.querySelector("#mtSendBtn");
  }

  attachEvents() {
    this.inputEl.addEventListener("keydown", (e) => this.handleKeyDown(e));
    this.clearBtn.addEventListener("click", () => this.clear());
    this.helpBtn.addEventListener("click", () => this.runCommand("help"));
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
        <div class="ascii-art" style="color:#38bdf8;">
  __  __ ___ _  ______   ___ _____ ___ _  __
 |  \\/  |_ _| |/ /  _ \\ / _ \\_   _|_ _| |/ /
 | |\\/| || || ' /| |_) | | | || |  | || ' /
 | |  | || || . \\|  _ <| |_| || |  | || . \\
 |_|  |_|___|_|\\_\\_| \\_\\\\___/ |_| |___|_|\\_\\
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
          <span style="color:#38bdf8;font-weight:700;">CLI MikroTik — RouterOS v7 Step-by-Step Guide Console</span>
          <span class="term-result-badge">29 Guides + Routing Menu</span>
        </div>
        <div style="color:#94a3b8;font-size:0.84rem;margin-bottom:0.7rem;">
          স্বাগতম! MikroTik রাউটারে কোনো কাজ করতে <b style="color:#e2e8f0;">কোনটার পর কোনটা কনফিগার করতে হয়</b> তা ধাপে ধাপে (Step 1 → 2 → 3) দেখতে নিচের বাটনে ক্লিক করুন বা নাম টাইপ করুন।
        </div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;">
          <span style="color:#64748b;font-size:0.76rem;">start:</span>
          <button type="button" class="tag-btn featured" onclick="window.mikrotikTerm.runCommand('basic')"><span>basic setup</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('pppoe-client')"><span>pppoe-client</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('pppoe-server')"><span>pppoe-server</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('hotspot')"><span>hotspot</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('dual-wan')"><span>dual-wan</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('load-balance')"><span>load-balance</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('vlan')"><span>vlan</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('queue')"><span>queue</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('firewall')"><span>firewall</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('wireguard')"><span>wireguard</span></button>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('help')"><span>help</span></button>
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
        this.appendLine(`<span class="prompt-tag">${this.escapeHtml(this.promptText)}</span>`);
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

    if (input === "help" || input === "?" || input === "list" || input === "all" || input === "menu") {
      this.showHelp();
      return;
    }

    if (input === "routing" || input === "route" || input === "router") {
      this.startRoutingPrompt();
      return;
    }

    const foundKey = this.findCommandKey(input);
    if (foundKey) {
      this.displayCommandData(window.MIKROTIK_DATABASE[foundKey]);
      return;
    }

    this.appendLine(`
      <div style="color:#f87171;margin:0.35rem 0;">
        bad command name: "<b>${this.escapeHtml(rawInput)}</b>"
      </div>
      <div style="color:#94a3b8;font-size:0.84rem;">
        সব কমান্ড দেখতে '<b>help</b>' লিখুন, অথবা '<b>basic</b>', '<b>pppoe-client</b>', '<b>hotspot</b>', '<b>dual-wan</b>', '<b>vlan</b>', '<b>queue</b>', '<b>firewall</b>', '<b>wireguard</b>' ট্রাই করুন।
      </div>
    `);
    this.scrollToBottom();
  }

  startRoutingPrompt() {
    this.currentMode = "ROUTING_PROMPT";
    this.promptText = "[admin@mitul.net] /routing>";
    this.promptEl.textContent = this.promptText;

    let optionsHtml = "";
    window.MIKROTIK_ROUTING_MENU.forEach((item) => {
      optionsHtml += `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.42rem 0.6rem;border-radius:7px;background:rgba(255,255,255,0.03);border:1px solid #1e293b;margin-bottom:0.35rem;">
          <div>
            <span style="color:#38bdf8;font-weight:700;">[${item.key}]</span>
            <span style="color:#f1f5f9;font-weight:500;margin-left:0.35rem;">${this.escapeHtml(item.label)}</span>
          </div>
          <button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('${item.key}')" style="padding:0.26rem 0.65rem;font-size:0.72rem;">
            <span>Select ${item.key}</span>
          </button>
        </div>
      `;
    });

    this.appendLine(`
      <div style="background:#0d131c;border:1px solid rgba(56,189,248,0.32);border-radius:10px;padding:1rem;margin:0.5rem 0;">
        <div style="color:#38bdf8;font-weight:700;font-size:0.95rem;margin-bottom:0.35rem;">
          MikroTik-এ কোন রাউটিং কনফিগার করতে চান?
        </div>
        <div style="color:#94a3b8;font-size:0.82rem;margin-bottom:0.75rem;">
          অপশন নম্বর (1-4) অথবা নাম টাইপ করুন কিংবা বাটনে ক্লিক করুন:
        </div>
        ${optionsHtml}
        <div style="color:#64748b;font-size:0.76rem;margin-top:0.5rem;">
          (বাতিল করতে 'cancel' বা 'exit' টাইপ করুন)
        </div>
      </div>
    `);
    this.scrollToBottom();
  }

  handleRoutingPromptChoice(input) {
    if (input === "cancel" || input === "exit" || input === "quit") {
      this.resetPromptMode();
      this.appendLine(`<div style="color:#94a3b8;">রাউটিং সিলেকশন বাতিল করা হয়েছে।</div>`);
      this.scrollToBottom();
      return;
    }

    let selectedId = null;
    const matchNum = window.MIKROTIK_ROUTING_MENU.find(m => m.key === input);
    if (matchNum) {
      selectedId = matchNum.id;
    } else {
      selectedId = this.findCommandKey(input);
    }

    if (selectedId && window.MIKROTIK_DATABASE[selectedId]) {
      this.resetPromptMode();
      this.appendLine(`
        <div style="color:#38bdf8;font-weight:700;margin:0.3rem 0;">
          ✓ নির্বাচিত: ${this.escapeHtml(window.MIKROTIK_DATABASE[selectedId].title)}
        </div>
      `);
      this.displayCommandData(window.MIKROTIK_DATABASE[selectedId]);
    } else {
      this.appendLine(`
        <div style="color:#f87171;margin:0.3rem 0;">
          অনুগ্রহ করে 1 থেকে 4 লিখুন অথবা 'cancel' লিখুন।
        </div>
      `);
      this.scrollToBottom();
    }
  }

  resetPromptMode() {
    this.currentMode = "NORMAL";
    this.promptText = this.options.defaultPrompt || "[admin@mitul.net] >";
    this.promptEl.textContent = this.promptText;
  }

  findCommandKey(query) {
    const db = window.MIKROTIK_DATABASE || {};
    if (db[query]) return query;
    for (const [key, data] of Object.entries(db)) {
      if (data.aliases && data.aliases.includes(query)) return key;
    }
    for (const [key, data] of Object.entries(db)) {
      if (key.includes(query) || data.title.toLowerCase().includes(query)) return key;
    }
    return null;
  }

  displayCommandData(data) {
    const fullConfigParts = [];
    let stepsHtml = "";

    data.steps.forEach((s, idx) => {
      fullConfigParts.push(`# === Step ${s.step}: ${s.title} ===\n${s.code}`);
      const arrow = idx < data.steps.length - 1
        ? `<div style="text-align:left;color:#38bdf8;font-size:0.74rem;padding:0.2rem 0 0 0.5rem;opacity:0.8;">↓ এরপর করুন (Next Step)</div>`
        : "";
      stepsHtml += `
        <div style="margin-top:0.78rem;">
          <div style="display:flex;align-items:center;gap:0.45rem;color:#e2e8f0;font-weight:600;font-size:0.85rem;margin-bottom:0.32rem;">
            <span style="display:inline-flex;align-items:center;justify-content:center;padding:0.12rem 0.45rem;border-radius:5px;background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.38);color:#38bdf8;font-size:0.72rem;">Step ${this.escapeHtml(s.step)}</span>
            <span>${this.escapeHtml(s.title)}</span>
          </div>
          <div class="term-code-block">
            <button type="button" class="term-copy-btn" onclick="window.mikrotikTerm.copyCode(this)">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              <span>Copy</span>
            </button>
            <pre>${this.formatRouterOS(s.code)}</pre>
          </div>
          ${arrow}
        </div>
      `;
    });

    const fullConfig = fullConfigParts.join("\n\n");
    const winboxHtml = data.winbox
      ? `<div style="margin-bottom:0.65rem;padding:0.45rem 0.7rem;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.22);border-radius:6px;font-size:0.76rem;color:#bae6fd;">
           <b style="color:#38bdf8;">WinBox Path:</b> ${this.escapeHtml(data.winbox)}
         </div>`
      : "";

    let verifHtml = "";
    if (data.verification && data.verification.length) {
      verifHtml = `
        <div style="margin-top:0.9rem;padding:0.68rem 0.85rem;background:rgba(34,197,94,0.08);border-left:3px solid #22c55e;border-radius:5px;">
          <div style="color:#4ade80;font-weight:600;font-size:0.8rem;margin-bottom:0.3rem;">
            ✓ Verification Commands (সঠিক হয়েছে কিনা চেক করুন):
          </div>
          <pre style="margin:0;color:#e2e8f0;font-size:0.8rem;font-family:var(--font-mono);white-space:pre-wrap;">${this.escapeHtml(data.verification.join("\n"))}</pre>
        </div>
      `;
    }

    const encodedFull = encodeURIComponent(fullConfig);
    const outputHtml = `
      <div class="term-result">
        <div class="term-result-header">
          <div class="term-result-title">${this.escapeHtml(data.title)}</div>
          <span class="term-result-badge">${this.escapeHtml(data.badge)}</span>
        </div>
        <div style="color:#cbd5e1;font-size:0.84rem;line-height:1.5;margin-bottom:0.55rem;">
          ${this.escapeHtml(data.description)}
        </div>
        ${winboxHtml}
        ${stepsHtml}
        ${verifHtml}
        <div style="margin-top:0.85rem;display:flex;align-items:center;justify-content:space-between;border-top:1px solid #1e293b;padding-top:0.65rem;flex-wrap:wrap;gap:0.5rem;">
          <span style="color:#64748b;font-size:0.75rem;">Category: ${this.escapeHtml(data.categoryTitle || data.category)}</span>
          <button type="button" class="tag-btn featured" data-full-config="${encodedFull}" onclick="window.mikrotikTerm.copyFullConfig(this)" style="padding:0.28rem 0.72rem;font-size:0.72rem;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>Copy All Steps</span>
          </button>
        </div>
      </div>
    `;

    this.appendLine(outputHtml);
    this.scrollToBottom();
  }

  showHelp() {
    const groups = [
      { title: "Basic & System", cmds: ["basic", "ip", "user"] },
      { title: "NAT, DHCP & Services", cmds: ["nat", "dhcp", "dns", "ntp"] },
      { title: "ISP / PPPoE / Dual-WAN", cmds: ["pppoe-client", "pppoe-server", "hotspot", "dual-wan", "load-balance"] },
      { title: "Bridge & VLAN", cmds: ["bridge", "vlan"] },
      { title: "Routing Protocols", cmds: ["routing", "static", "ospf", "bgp", "rip"] },
      { title: "Bandwidth & QoS", cmds: ["queue", "pcq"] },
      { title: "Firewall & Security", cmds: ["firewall", "block", "mac"] },
      { title: "VPN & Remote Access", cmds: ["wireguard", "l2tp", "sstp"] },
      { title: "Backup & Diagnostics", cmds: ["backup", "netwatch", "tools"] }
    ];

    const cardsHtml = groups.map(g => `
      <div style="background:#090d13;padding:0.72rem;border-radius:7px;border:1px solid #1e293b;">
        <div style="color:#38bdf8;font-weight:700;font-size:0.78rem;margin-bottom:0.42rem;">${this.escapeHtml(g.title)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.32rem;">
          ${g.cmds.map(c => `<button type="button" class="tag-btn" onclick="window.mikrotikTerm.runCommand('${c}')" style="padding:0.2rem 0.5rem;font-size:0.7rem;">${c}</button>`).join("")}
        </div>
      </div>
    `).join("");

    this.appendLine(`
      <div style="background:#0d131c;border:1px solid #222e40;border-radius:9px;padding:1rem;margin:0.5rem 0;">
        <div style="color:#38bdf8;font-weight:700;font-size:0.94rem;margin-bottom:0.7rem;">
          CLI MikroTik — সকল RouterOS কমান্ড গাইড (যেকোনোটি ক্লিক করুন)
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0.65rem;">
          ${cardsHtml}
        </div>
      </div>
    `);
    this.scrollToBottom();
  }

  appendEcho(cmdText) {
    const entry = document.createElement("div");
    entry.className = "term-history-cmd";
    entry.innerHTML = `<span class="prompt-tag">${this.escapeHtml(this.promptText)}</span> <span>${this.escapeHtml(cmdText)}</span>`;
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
    this.inputEl.focus({ preventScroll: true });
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
      const origHtml = btnElement.innerHTML;
      btnElement.innerHTML = `✓ Copied`;
      btnElement.style.color = "#38bdf8";
      btnElement.style.borderColor = "#38bdf8";
      setTimeout(() => {
        btnElement.innerHTML = origHtml;
        btnElement.style.color = "";
        btnElement.style.borderColor = "";
      }, 1400);
    });
  }

  copyFullConfig(btnElement) {
    const encoded = btnElement.getAttribute("data-full-config");
    if (!encoded) return;
    const text = decodeURIComponent(encoded);
    navigator.clipboard.writeText(text).then(() => {
      const origHtml = btnElement.innerHTML;
      btnElement.innerHTML = `✓ All Steps Copied`;
      setTimeout(() => {
        btnElement.innerHTML = origHtml;
      }, 1600);
    });
  }

  formatRouterOS(code) {
    return code.split("\n").map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith("#")) {
        return `<span class="term-comment">${this.escapeHtml(line)}</span>`;
      }
      if (trimmed.startsWith("/")) {
        return `<span style="color:#7dd3fc;font-weight:600;">${this.escapeHtml(line)}</span>`;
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

window.initMikroTikTerminal = function (containerId, options = {}) {
  window.mikrotikTerm = new MikroTikTerminal(containerId, options);
  return window.mikrotikTerm;
};
