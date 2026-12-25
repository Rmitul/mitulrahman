# mitul.net — Mitul Rahman | Computer Networking & IT Support Portfolio

A unified **Black & Sky Blue** portfolio, interactive CLI engine, command reference handbook, and networking lab with persistent **Dark** and **Light** themes.

## Design System
- **Brand:** `mitul.net`
- **Palette:** Black & Sky Blue (flat, crisp surfaces with minimal gradients)
- **Themes:** Dark (default) and Light (sky-blue canvas with black typography and controls), controlled by the header theme toggle button via `css/theme.css` and `js/theme.js` (`localStorage` key: `mitul-theme`).

## Folder Structure

Keep all HTML, CSS, and JS files together so relative links work seamlessly:

```text
/
├── index.html                                         # Main portfolio (Hero, Skills, 5 Topology Cards, Sticky CLI Assistant Button, Contact)
├── cli.html                                           # Fullscreen interactive CLI terminal
├── commands.html                                      # Searchable & filterable Cisco CLI command guide
├── network-projects.html                              # Interactive 5-project switcher with SVG topology & CLI inspector
├── project-01-enterprise-vlan-ospf.html               # Project 01: Enterprise Multi-Router & VLAN Lab Topology
├── project-02-mikrotik-dual-wan-qos.html              # Project 02: MikroTik Dual-WAN Failover & QoS Queue Lab
├── project-03-ospf-acl-campus-backbone.html           # Project 03: Multi-Area OSPF & ACL Campus Backbone
├── project-04-linux-dhcp-dns-dmz.html                 # Project 04: Linux DHCP, DNS & Firewall DMZ Lab
├── project-05-wireshark-powershell-diagnostics.html   # Project 05: Wireshark & PowerShell Packet Diagnostics
├── css/
│   ├── theme.css                                      # Shared design tokens, Dark/Light themes, header/toggle/cards
│   └── style.css                                      # CLI terminal & Commands Guide styles
├── js/
│   ├── theme.js                                       # Theme persistence & toggle handler
│   ├── terminal.js                                    # Interactive CLI terminal engine
│   └── commands-data.js                               # Command reference database
└── README.md
```

## EmailJS Contact Form Setup

The contact form in `index.html` uses `@emailjs/browser`:
- **Service ID:** `service_xnol7s7`
- **Template ID:** `template_hgplucf`
- **Public Key:** `cXoNW7DGfYR-NQnV4`

Ensure your EmailJS template includes `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`, and `{{to_email}}`.

## Running Locally or Hosting

- **Local Preview:** Open `index.html` in a browser or serve with a static server (e.g., VS Code Live Server).
- **Deployment:** Upload the full folder to GitHub Pages, Netlify, Vercel, or any static host.
