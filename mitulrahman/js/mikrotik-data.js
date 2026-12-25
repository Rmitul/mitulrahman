/**
 * mitul.net — Comprehensive MikroTik RouterOS v7 Step-by-Step CLI Database
 * Explains exact sequence ("kontar por konta korte hoy") for almost every MikroTik task.
 */

window.MIKROTIK_ROUTING_MENU = [
  { key: "1", id: "static", label: "Static & Default Route (স্ট্যাটিক ও ডিফল্ট রাউট)" },
  { key: "2", id: "ospf", label: "OSPFv2 Dynamic Routing (OSPF এরিয়া রাউটিং)" },
  { key: "3", id: "bgp", label: "BGP Peering (ISP / AS রাউটিং)" },
  { key: "4", id: "rip", label: "RIP Dynamic Routing (সিম্পল ডাইনামিক)" }
];

window.MIKROTIK_DATABASE = {
  "basic": {
    id: "basic",
    category: "basic",
    categoryTitle: "Basic & System Setup",
    badge: "STEP-BY-STEP START",
    title: "Complete Basic Router Setup (শুরু থেকে ইন্টারনেট চালু করার ক্রম)",
    winbox: "System → Identity | Interfaces | IP → Addresses | IP → DNS | IP → Routes | IP → Firewall → NAT",
    description: "নতুন MikroTik রাউটারে ইন্টারনেট চালু করতে ঠিক কোনটার পর কোনটা কনফিগার করতে হয় তার সম্পূর্ণ সিরিয়াল:",
    aliases: ["setup", "init", "first", "start", "internet", "basic-setup"],
    steps: [
      {
        step: "1",
        title: "রাউটারের নাম (Identity) সেট ও ইন্টারফেস রিনেম করুন",
        code: `# 1. Router name set korun
/system identity set name="MITUL-CORE-RTR"

# 2. WAN o LAN interface identify kore rename korun
/interface print
/interface set ether1 name=ether1-WAN comment="ISP Uplink"
/interface set ether2 name=ether2-LAN comment="Office LAN"`
      },
      {
        step: "2",
        title: "WAN এবং LAN ইন্টারফেসে IP Address বসান",
        code: `/ip address
# ISP theke dewa WAN IP (orthoba DHCP Client use korun)
add address=103.10.20.2/30 interface=ether1-WAN comment="WAN IP"

# LAN Gateway IP
add address=192.168.10.1/24 interface=ether2-LAN comment="LAN Gateway"`
      },
      {
        step: "3",
        title: "Default Gateway (Route) ও DNS সার্ভার দিন",
        code: `/ip route
add dst-address=0.0.0.0/0 gateway=103.10.20.1 comment="Primary ISP Gateway"

/ip dns
set servers=8.8.8.8,1.1.1.1 allow-remote-requests=yes`
      },
      {
        step: "4",
        title: "NAT (Masquerade) চালু করুন — না দিলে LAN-এ নেট যাবে না",
        code: `/ip firewall nat
add chain=srcnat out-interface=ether1-WAN action=masquerade comment="Internet Sharing NAT"`
      },
      {
        step: "5",
        title: "DHCP Server চালু করুন এবং ইন্টারনেট টেস্ট করুন",
        code: `/ip pool add name=LAN-POOL ranges=192.168.10.10-192.168.10.254
/ip dhcp-server add name=DHCP-LAN interface=ether2-LAN address-pool=LAN-POOL disabled=no
/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=192.168.10.1,8.8.8.8

# Test connectivity
/ping 8.8.8.8 count=4`
      }
    ],
    verification: [
      "/ip address print",
      "/ip route print",
      "/ip firewall nat print",
      "/ping google.com count=3"
    ]
  },

  "ip": {
    id: "ip",
    category: "basic",
    categoryTitle: "Basic & System Setup",
    badge: "IP & GATEWAY",
    title: "IP Address, DHCP Client & DNS Configuration",
    winbox: "IP → Addresses | IP → DHCP Client | IP → DNS",
    description: "স্ট্যাটিক WAN IP বা ISP DHCP Client দিয়ে আইপি, গেটওয়ে ও DNS সেট করার সঠিক ধাপ।",
    aliases: ["ip-address", "addr", "address", "gateway", "dhcp-client"],
    steps: [
      {
        step: "1",
        title: "ইন্টারফেস লিস্ট দেখে WAN/LAN IP বসান (Static পদ্ধতি)",
        code: `/interface print brief
/ip address
add address=192.168.100.2/24 interface=ether1 comment="WAN Uplink"
add address=192.168.50.1/24 interface=ether2 comment="LAN Gateway"`
      },
      {
        step: "2",
        title: "অথবা ISP থেকে অটো IP পেতে DHCP Client ব্যবহার করুন",
        code: `/ip dhcp-client
add interface=ether1 add-default-route=yes use-peer-dns=yes disabled=no comment="ISP Auto WAN"
/ip dhcp-client print`
      },
      {
        step: "3",
        title: "Static Route ও DNS কনফিগার করে চেক করুন",
        code: `/ip route add dst-address=0.0.0.0/0 gateway=192.168.100.1
/ip dns set servers=8.8.8.8,1.1.1.1 allow-remote-requests=yes
/ip dns cache print`
      }
    ],
    verification: [
      "/ip address print",
      "/ip route print",
      "/ip dns print",
      "/ping 1.1.1.1 count=4"
    ]
  },

  "user": {
    id: "user",
    category: "basic",
    categoryTitle: "Basic & System Setup",
    badge: "HARDENING",
    title: "User Security, Password & Unused Service Disable",
    winbox: "System → Users | IP → Services",
    description: "রাউটার হ্যাক হওয়া থেকে বাঁচাতে ডিফল্ট admin বন্ধ করে নিরাপদ ইউজার ও সার্ভিস পোর্ট সেট করার ধাপ।",
    aliases: ["security", "password", "admin", "services", "harden", "ssh"],
    steps: [
      {
        step: "1",
        title: "নতুন শক্তিশালী Admin ইউজার তৈরি করুন ও লগইন টেস্ট করুন",
        code: `/user
add name=mitul-admin group=full password="ChangeMe@Strong2026!" comment="Primary Admin"
add name=support-ro group=read password="ReadOnly@2026!" comment="Monitoring Only"`
      },
      {
        step: "2",
        title: "নতুন ইউজারে লগইন হয়ে ডিফল্ট admin disable করুন",
        code: `/user print
/user disable admin`
      },
      {
        step: "3",
        title: "অপ্রয়োজনীয় সার্ভিস বন্ধ করুন ও WinBox/SSH পোর্ট সীমিত করুন",
        code: `/ip service
disable telnet,ftp,www,api,api-ssl
set ssh port=2222 address=192.168.10.0/24
set winbox port=8291 address=192.168.10.0/24`
      },
      {
        step: "4",
        title: "MAC-WinBox / Bandwidth Server নিরাপদ করুন",
        code: `/tool mac-server set allowed-interface-list=LAN
/tool mac-server mac-winbox set allowed-interface-list=LAN
/ip neighbor discovery-settings set discover-interface-list=LAN`
      }
    ],
    verification: [
      "/user print",
      "/ip service print",
      "/tool mac-server print"
    ]
  },

  "nat": {
    id: "nat",
    category: "services",
    categoryTitle: "NAT, DHCP & Services",
    badge: "NAT / PORT FWD",
    title: "NAT (Masquerade, Port Forwarding & Hairpin NAT)",
    winbox: "IP → Firewall → NAT",
    description: "ইন্টারনেট শেয়ারিং (srcnat), বাইরে থেকে CCTV/Server এক্সেস (dstnat), এবং লোকাল Hairpin NAT সেটআপ।",
    aliases: ["masquerade", "port-forward", "dstnat", "srcnat", "hairpin"],
    steps: [
      {
        step: "1",
        title: "ইন্টারনেট শেয়ার করার জন্য Src-NAT / Masquerade বসান",
        code: `/ip firewall nat
add chain=srcnat out-interface=ether1-WAN action=masquerade comment="Main Internet NAT"

# Static Public IP thakle src-nat better:
# add chain=srcnat out-interface=ether1-WAN src-address=192.168.10.0/24 action=src-nat to-addresses=103.10.20.2`
      },
      {
        step: "2",
        title: "Port Forwarding (Dst-NAT) — যেমন Web Server বা CCTV DVR",
        code: `/ip firewall nat
add chain=dstnat in-interface=ether1-WAN protocol=tcp dst-port=8080 action=dst-nat to-addresses=192.168.10.50 to-ports=80 comment="Forward Web Server"
add chain=dstnat in-interface=ether1-WAN protocol=tcp dst-port=37777 action=dst-nat to-addresses=192.168.10.60 to-ports=37777 comment="Forward CCTV DVR"`
      },
      {
        step: "3",
        title: "Hairpin NAT (LAN থেকেই Public IP দিয়ে Local Server দেখতে)",
        code: `/ip firewall nat
add chain=srcnat src-address=192.168.10.0/24 dst-address=192.168.10.50 protocol=tcp dst-port=80 action=masquerade comment="Hairpin NAT"`
      }
    ],
    verification: [
      "/ip firewall nat print stats",
      "/ip firewall connection print where dst-address~\"192.168.10.50\""
    ]
  },

  "dhcp": {
    id: "dhcp",
    category: "services",
    categoryTitle: "NAT, DHCP & Services",
    badge: "DHCP SERVER",
    title: "DHCP Server, Pool & Static Lease Setup",
    winbox: "IP → Pool | IP → DHCP Server → Networks / Leases",
    description: "LAN ইউজারদের অটো IP দেওয়া এবং নির্দিষ্ট ডিভাইসে Static Lease বাঁধার ধাপ।",
    aliases: ["dhcp-server", "pool", "lease", "auto-ip"],
    steps: [
      {
        step: "1",
        title: "প্রথমে LAN ইন্টারফেসে IP Address থাকা নিশ্চিত করুন",
        code: `/ip address add address=192.168.20.1/24 interface=ether2-LAN comment="LAN Gateway"`
      },
      {
        step: "2",
        title: "IP Pool তৈরি করুন",
        code: `/ip pool
add name=OFFICE-POOL ranges=192.168.20.20-192.168.20.250`
      },
      {
        step: "3",
        title: "DHCP Network ও Gateway/DNS সেট করুন",
        code: `/ip dhcp-server network
add address=192.168.20.0/24 gateway=192.168.20.1 dns-server=192.168.20.1,8.8.8.8,1.1.1.1 comment="Office LAN DHCP"`
      },
      {
        step: "4",
        title: "DHCP Server চালু করুন এবং Static Lease (ঐচ্ছিক) দিন",
        code: `/ip dhcp-server
add name=OFFICE-DHCP interface=ether2-LAN address-pool=OFFICE-POOL lease-time=12h disabled=no

# Specific Printer/PC er jonno fixed IP:
/ip dhcp-server lease
add address=192.168.20.10 mac-address=AA:BB:CC:DD:EE:FF server=OFFICE-DHCP comment="Office Printer"`
      }
    ],
    verification: [
      "/ip dhcp-server print",
      "/ip dhcp-server lease print",
      "/ip pool used print"
    ]
  },

  "dns": {
    id: "dns",
    category: "services",
    categoryTitle: "NAT, DHCP & Services",
    badge: "DNS CACHE",
    title: "DNS Server, Static Entry & Force DNS Redirect",
    winbox: "IP → DNS | IP → Firewall → NAT",
    description: "ফাস্ট লোকাল DNS ক্যাশিং, কাস্টম ডোমেইন এন্ট্রি এবং LAN-এর সব DNS রিকোয়েস্ট ফোর্স রিডাইরেক্ট।",
    aliases: ["domain", "dns-cache", "static-dns", "dns-redirect"],
    steps: [
      {
        step: "1",
        title: "Upstream DNS সার্ভার ও ক্যাশ সেট করুন",
        code: `/ip dns
set servers=8.8.8.8,1.1.1.1 allow-remote-requests=yes cache-size=4096KiB`
      },
      {
        step: "2",
        title: "লোকাল Static DNS Record যোগ করুন (যেমন office.local)",
        code: `/ip dns static
add name=router.local address=192.168.10.1
add name=server.local address=192.168.10.50`
      },
      {
        step: "3",
        title: "LAN ইউজারের সব DNS (Port 53) রাউটারে রিডাইরেক্ট করুন",
        code: `/ip firewall nat
add chain=dstnat in-interface=ether2-LAN protocol=udp dst-port=53 action=redirect to-ports=53 comment="Force UDP DNS"
add chain=dstnat in-interface=ether2-LAN protocol=tcp dst-port=53 action=redirect to-ports=53 comment="Force TCP DNS"`
      },
      {
        step: "4",
        title: "WAN থেকে Open DNS Attack বন্ধ করুন",
        code: `/ip firewall filter
add chain=input in-interface=ether1-WAN protocol=udp dst-port=53 action=drop comment="Block External DNS UDP"
add chain=input in-interface=ether1-WAN protocol=tcp dst-port=53 action=drop comment="Block External DNS TCP"`
      }
    ],
    verification: [
      "/ip dns print",
      "/ip dns static print",
      ":put [:resolve google.com]"
    ]
  },

  "ntp": {
    id: "ntp",
    category: "services",
    categoryTitle: "NAT, DHCP & Services",
    badge: "TIME / NTP",
    title: "System Clock, Timezone & NTP Client",
    winbox: "System → Clock | System → NTP Client",
    description: "লগ, শিডিউল ও Firewall Time Rule ঠিকমতো কাজ করার জন্য বাংলাদেশের সময় (Asia/Dhaka) ও NTP সেটআপ।",
    aliases: ["clock", "time", "timezone", "date"],
    steps: [
      {
        step: "1",
        title: "Timezone সেট করুন (Asia/Dhaka)",
        code: `/system clock
set time-zone-name=Asia/Dhaka time-zone-autodetect=no`
      },
      {
        step: "2",
        title: "NTP Client চালু করুন (RouterOS v7)",
        code: `/system ntp client
set enabled=yes
/system ntp client servers
add address=0.bd.pool.ntp.org
add address=time.google.com`
      }
    ],
    verification: [
      "/system clock print",
      "/system ntp client print"
    ]
  },

  "pppoe-client": {
    id: "pppoe-client",
    category: "isp",
    categoryTitle: "ISP, PPPoE, Hotspot & Dual-WAN",
    badge: "PPPoE CLIENT",
    title: "ISP PPPoE Client Dial-Up Setup",
    winbox: "PPP → Interface → PPPoE Client | IP → Firewall → NAT",
    description: "ব্রডব্যান্ড ISP-এর Username/Password দিয়ে MikroTik রাউটারে ইন্টারনেট কানেক্ট করার ধাপ।",
    aliases: ["pppoe", "dialup", "isp-login", "broadband"],
    steps: [
      {
        step: "1",
        title: "WAN পোর্টে PPPoE Client তৈরি করুন",
        code: `/interface pppoe-client
add name=pppoe-ISP1 interface=ether1-WAN user="ISP_USERNAME" password="ISP_PASSWORD" add-default-route=yes use-peer-dns=yes disabled=no comment="ISP PPPoE"`
      },
      {
        step: "2",
        title: "NAT Masquerade আউট-ইন্টারফেস হবে pppoe-ISP1",
        code: `/ip firewall nat
add chain=srcnat out-interface=pppoe-ISP1 action=masquerade comment="PPPoE Internet NAT"`
      },
      {
        step: "3",
        title: "TCP MSS Clamp (বড় ওয়েবসাইট লোড হওয়ার সমস্যা সমাধান)",
        code: `/ip firewall mangle
add chain=forward out-interface=pppoe-ISP1 protocol=tcp tcp-flags=syn action=change-mss new-mss=clamp-to-pmtu comment="MSS Clamp PPPoE"`
      }
    ],
    verification: [
      "/interface pppoe-client monitor pppoe-ISP1 once",
      "/ip address print where interface=pppoe-ISP1",
      "/ping 8.8.8.8 count=4"
    ]
  },

  "pppoe-server": {
    id: "pppoe-server",
    category: "isp",
    categoryTitle: "ISP, PPPoE, Hotspot & Dual-WAN",
    badge: "ISP SERVER",
    title: "PPPoE Server Setup (ISP / Client Billing)",
    winbox: "IP → Pool | PPP → Profiles | PPP → PPPoE Servers | PPP → Secrets",
    description: "নিজের ক্লায়েন্টদের Username/Password ও স্পিড লিমিটসহ PPPoE সার্ভিস দেওয়ার সঠিক সিরিয়াল।",
    aliases: ["isp-server", "pppoe-srv", "billing", "secret", "secrets"],
    steps: [
      {
        step: "1",
        title: "ক্লায়েন্টদের জন্য IP Pool তৈরি করুন",
        code: `/ip pool
add name=PPPOE-POOL ranges=10.20.0.2-10.20.0.254`
      },
      {
        step: "2",
        title: "স্পিড অনুযায়ী PPP Profile তৈরি করুন (যেমন 10Mbps / 20Mbps)",
        code: `/ppp profile
add name=PKG-10M local-address=10.20.0.1 remote-address=PPPOE-POOL dns-server=8.8.8.8,1.1.1.1 rate-limit="10M/10M" only-one=yes
add name=PKG-20M local-address=10.20.0.1 remote-address=PPPOE-POOL dns-server=8.8.8.8,1.1.1.1 rate-limit="20M/20M" only-one=yes`
      },
      {
        step: "3",
        title: "LAN/VLAN ইন্টারফেসে PPPoE Server চালু করুন",
        code: `/interface pppoe-server server
add service-name="MITUL-ISP" interface=ether2-LAN default-profile=PKG-10M one-session-per-host=yes disabled=no`
      },
      {
        step: "4",
        title: "ক্লায়েন্ট Secret (User/Pass) যোগ করুন এবং NAT দিন",
        code: `/ppp secret
add name=client101 password="User@101" service=pppoe profile=PKG-10M comment="Home User 101"
add name=client102 password="User@102" service=pppoe profile=PKG-20M comment="Office User 102"

/ip firewall nat
add chain=srcnat src-address=10.20.0.0/24 out-interface=ether1-WAN action=masquerade comment="PPPoE Clients NAT"`
      }
    ],
    verification: [
      "/ppp active print",
      "/ppp secret print",
      "/interface pppoe-server server print"
    ]
  },

  "hotspot": {
    id: "hotspot",
    category: "isp",
    categoryTitle: "ISP, PPPoE, Hotspot & Dual-WAN",
    badge: "HOTSPOT",
    title: "Wi-Fi Hotspot Captive Portal Setup",
    winbox: "IP → Hotspot → Hotspot Setup | Profiles | Users",
    description: "ক্যাফে, হোটেল বা ক্যাম্পাস Wi-Fi-তে লগইন পেজসহ Hotspot চালু করার সম্পূর্ণ সিরিয়াল।",
    aliases: ["wifi", "captive", "portal", "voucher", "hotspot-setup"],
    steps: [
      {
        step: "1",
        title: "Hotspot ইন্টারফেসে IP Address ও Pool তৈরি করুন",
        code: `/ip address add address=10.5.50.1/24 interface=ether3-WIFI comment="Hotspot Gateway"
/ip pool add name=HS-POOL ranges=10.5.50.10-10.5.50.250`
      },
      {
        step: "2",
        title: "Hotspot User Profile (স্পিড লিমিট) ও Server Profile বানান",
        code: `/ip hotspot profile
add name=HS-PROF hotspot-address=10.5.50.1 dns-name=login.mitul.net login-by=http-chap,http-pap,cookie

/ip hotspot user profile
add name=GUEST-5M rate-limit="5M/5M" shared-users=1 keepalive-timeout=2m`
      },
      {
        step: "3",
        title: "Hotspot Server, DHCP ও Masquerade চালু করুন",
        code: `/ip dhcp-server add name=HS-DHCP interface=ether3-WIFI address-pool=HS-POOL disabled=no
/ip dhcp-server network add address=10.5.50.0/24 gateway=10.5.50.1 dns-server=10.5.50.1,8.8.8.8

/ip hotspot
add name=MITUL-HOTSPOT interface=ether3-WIFI address-pool=HS-POOL profile=HS-PROF disabled=no

/ip firewall nat
add chain=srcnat src-address=10.5.50.0/24 out-interface=ether1-WAN action=masquerade comment="Hotspot NAT"`
      },
      {
        step: "4",
        title: "লগইন ইউজার তৈরি করুন",
        code: `/ip hotspot user
add name=guest01 password=1234 profile=GUEST-5M limit-uptime=1h comment="1 Hour Guest"`
      }
    ],
    verification: [
      "/ip hotspot print",
      "/ip hotspot active print",
      "/ip hotspot user print"
    ]
  },

  "dual-wan": {
    id: "dual-wan",
    category: "isp",
    categoryTitle: "ISP, PPPoE, Hotspot & Dual-WAN",
    badge: "FAILOVER",
    title: "Dual-WAN Auto Failover (Recursive Routing)",
    winbox: "IP → Addresses | IP → Routes | IP → Firewall → NAT",
    description: "ISP-1 ডাউন হলে অটোমেটিকভাবে ISP-2 তে ইন্টারনেট সুইচ করার সবচেয়ে নির্ভরযোগ্য Recursive Failover সেটআপ।",
    aliases: ["failover", "backup-isp", "recursive", "wan2", "auto-failover"],
    steps: [
      {
        step: "1",
        title: "দুই ISP-এর WAN IP ও NAT Masquerade সেট করুন",
        code: `/ip address
add address=192.168.100.2/24 interface=ether1-ISP1 comment="Primary ISP"
add address=192.168.200.2/24 interface=ether2-ISP2 comment="Backup ISP"

/ip firewall nat
add chain=srcnat out-interface=ether1-ISP1 action=masquerade comment="NAT ISP1"
add chain=srcnat out-interface=ether2-ISP2 action=masquerade comment="NAT ISP2"`
      },
      {
        step: "2",
        title: "বাইরের Host IP (8.8.8.8 ও 1.1.1.1) দিয়ে Check Route তৈরি করুন",
        code: `/ip route
# Monitor target via ISP1 gateway
add dst-address=8.8.8.8/32 gateway=192.168.100.1 scope=10 comment="ISP1 Health Check"
# Monitor target via ISP2 gateway
add dst-address=1.1.1.1/32 gateway=192.168.200.1 scope=10 comment="ISP2 Health Check"`
      },
      {
        step: "3",
        title: "Recursive Default Route (Distance 1 Primary, Distance 2 Backup)",
        code: `/ip route
add dst-address=0.0.0.0/0 gateway=8.8.8.8 target-scope=11 check-gateway=ping distance=1 comment="Primary via ISP1"
add dst-address=0.0.0.0/0 gateway=1.1.1.1 target-scope=11 check-gateway=ping distance=2 comment="Backup via ISP2"`
      }
    ],
    verification: [
      "/ip route print where dst-address=0.0.0.0/0",
      "/ping 8.8.8.8 count=3 interface=ether1-ISP1"
    ]
  },

  "load-balance": {
    id: "load-balance",
    category: "isp",
    categoryTitle: "ISP, PPPoE, Hotspot & Dual-WAN",
    badge: "PCC LB",
    title: "Dual-WAN PCC Load Balancing (RouterOS v7)",
    winbox: "Routing → Tables | IP → Firewall → Mangle | IP → Routes",
    description: "দুই ISP-এর ব্যান্ডউইথ একসাথে ভাগ করে ব্যবহার করার PCC (Per Connection Classifier) স্টেপ-বাই-স্টেপ কনফিগ।",
    aliases: ["pcc", "lb", "loadbalance", "load-balancing", "merge-isp"],
    steps: [
      {
        step: "1",
        title: "RouterOS v7-এ দুটি আলাদা Routing Table তৈরি করুন",
        code: `/routing table
add name=to_ISP1 fib
add name=to_ISP2 fib`
      },
      {
        step: "2",
        title: "Mangle দিয়ে লোকাল ট্রাফিক বাইপাস ও ইনকামিং মার্ক করুন",
        code: `/ip firewall mangle
add chain=prerouting dst-address=192.168.100.0/24 action=accept in-interface=ether3-LAN
add chain=prerouting dst-address=192.168.200.0/24 action=accept in-interface=ether3-LAN
add chain=input in-interface=ether1-ISP1 action=mark-connection new-connection-mark=ISP1_conn
add chain=input in-interface=ether2-ISP2 action=mark-connection new-connection-mark=ISP2_conn
add chain=output connection-mark=ISP1_conn action=mark-routing new-routing-mark=to_ISP1
add chain=output connection-mark=ISP2_conn action=mark-routing new-routing-mark=to_ISP2`
      },
      {
        step: "3",
        title: "PCC Rule দিয়ে LAN ট্রাফিক 50/50 ভাগ করুন",
        code: `/ip firewall mangle
add chain=prerouting in-interface=ether3-LAN connection-mark=no-mark dst-address-type=!local per-connection-classifier=both-addresses:2/0 action=mark-connection new-connection-mark=ISP1_conn passthrough=yes
add chain=prerouting in-interface=ether3-LAN connection-mark=no-mark dst-address-type=!local per-connection-classifier=both-addresses:2/1 action=mark-connection new-connection-mark=ISP2_conn passthrough=yes
add chain=prerouting in-interface=ether3-LAN connection-mark=ISP1_conn action=mark-routing new-routing-mark=to_ISP1
add chain=prerouting in-interface=ether3-LAN connection-mark=ISP2_conn action=mark-routing new-routing-mark=to_ISP2`
      },
      {
        step: "4",
        title: "Routing Table ও NAT যোগ করুন",
        code: `/ip route
add dst-address=0.0.0.0/0 gateway=192.168.100.1 routing-table=to_ISP1 check-gateway=ping
add dst-address=0.0.0.0/0 gateway=192.168.200.1 routing-table=to_ISP2 check-gateway=ping
add dst-address=0.0.0.0/0 gateway=192.168.100.1 distance=1
add dst-address=0.0.0.0/0 gateway=192.168.200.1 distance=2

/ip firewall nat
add chain=srcnat out-interface=ether1-ISP1 action=masquerade
add chain=srcnat out-interface=ether2-ISP2 action=masquerade`
      }
    ],
    verification: [
      "/ip firewall mangle print stats",
      "/ip route print"
    ]
  },

  "bridge": {
    id: "bridge",
    category: "switching",
    categoryTitle: "Switching, Bridge & VLAN",
    badge: "BRIDGE",
    title: "LAN Bridge Creation & Port Grouping",
    winbox: "Bridge → Bridge | Bridge → Ports",
    description: "একাধিক LAN পোর্টকে একটি সুইচের মতো এক নেটওয়ার্কে যুক্ত করার সঠিক ধাপ।",
    aliases: ["lan-bridge", "ports", "switch", "rstp"],
    steps: [
      {
        step: "1",
        title: "নতুন Bridge তৈরি করুন",
        code: `/interface bridge
add name=bridge-LAN protocol-mode=rstp comment="Main LAN Bridge"`
      },
      {
        step: "2",
        title: "LAN পোর্টগুলো Bridge-এ যুক্ত করুন (WAN পোর্ট নয়!)",
        code: `/interface bridge port
add bridge=bridge-LAN interface=ether2 hw=yes
add bridge=bridge-LAN interface=ether3 hw=yes
add bridge=bridge-LAN interface=ether4 hw=yes`
      },
      {
        step: "3",
        title: "IP Address সবসময় Bridge-এ বসাবেন (পোর্টে নয়)",
        code: `/ip address
add address=192.168.10.1/24 interface=bridge-LAN comment="Bridge Gateway"`
      }
    ],
    verification: [
      "/interface bridge print",
      "/interface bridge port print",
      "/interface bridge host print"
    ]
  },

  "vlan": {
    id: "vlan",
    category: "switching",
    categoryTitle: "Switching, Bridge & VLAN",
    badge: "802.1Q VLAN",
    title: "MikroTik Bridge VLAN Filtering (Trunk & Access)",
    winbox: "Bridge → VLANs | Bridge → Ports | Interfaces → VLAN",
    description: "নিরাপদভাবে VLAN 10 (Admin), VLAN 20 (Staff), VLAN 30 (Guest) এবং Trunk/Access পোর্ট করার সঠিক ক্রম।",
    aliases: ["vlans", "trunk", "access", "802.1q", "inter-vlan", "bridge-vlan"],
    steps: [
      {
        step: "1",
        title: "Bridge তৈরি করে পোর্টগুলো যুক্ত করুন (Access পোর্টে pvid দিন)",
        code: `/interface bridge add name=BR-CORE vlan-filtering=no

/interface bridge port
add bridge=BR-CORE interface=ether2 comment="Trunk to Managed Switch"
add bridge=BR-CORE interface=ether3 pvid=10 comment="Access VLAN 10"
add bridge=BR-CORE interface=ether4 pvid=20 comment="Access VLAN 20"`
      },
      {
        step: "2",
        title: "VLAN Interface তৈরি করে Gateway IP বসান",
        code: `/interface vlan
add name=VLAN10-ADMIN interface=BR-CORE vlan-id=10
add name=VLAN20-STAFF interface=BR-CORE vlan-id=20

/ip address
add address=10.10.10.1/24 interface=VLAN10-ADMIN
add address=10.10.20.1/24 interface=VLAN20-STAFF`
      },
      {
        step: "3",
        title: "Bridge VLAN Table এ Tagged ও Untagged নির্ধারণ করুন",
        code: `/interface bridge vlan
add bridge=BR-CORE tagged=BR-CORE,ether2 untagged=ether3 vlan-ids=10
add bridge=BR-CORE tagged=BR-CORE,ether2 untagged=ether4 vlan-ids=20`
      },
      {
        step: "4",
        title: "সবার শেষে vlan-filtering=yes চালু করুন!",
        code: `/interface bridge set BR-CORE vlan-filtering=yes`
      }
    ],
    verification: [
      "/interface bridge vlan print",
      "/interface vlan print",
      "/interface bridge port print"
    ]
  },

  "routing": {
    id: "routing",
    category: "routing",
    categoryTitle: "Routing Protocols",
    badge: "INTERACTIVE",
    title: "MikroTik Routing Selection Menu",
    winbox: "IP → Routes | Routing → OSPF / BGP / RIP",
    description: "Static, OSPF, BGP বা RIP এর মধ্যে যেকোনো একটি নির্বাচন করুন।",
    aliases: ["route", "router"],
    steps: [],
    verification: []
  },

  "static": {
    id: "static",
    category: "routing",
    categoryTitle: "Routing Protocols",
    badge: "STATIC ROUTE",
    title: "Static & Default Routing (Distance & Check-Gateway)",
    winbox: "IP → Routes",
    description: "এক রাউটার থেকে অন্য নেটওয়ার্কে স্থায়ী রুট ও ব্যাকআপ ডিস্ট্যান্স সেট করার ধাপ।",
    aliases: ["satik", "static-route", "default-route"],
    steps: [
      {
        step: "1",
        title: "Default Route (ইন্টারনেটের জন্য 0.0.0.0/0)",
        code: `/ip route
add dst-address=0.0.0.0/0 gateway=192.168.100.1 distance=1 check-gateway=ping comment="Default Gateway"`
      },
      {
        step: "2",
        title: "Remote Branch নেটওয়ার্কের জন্য Static Route",
        code: `/ip route
add dst-address=10.50.0.0/24 gateway=10.0.0.2 distance=1 comment="Branch Office LAN"`
      },
      {
        step: "3",
        title: "Backup Route (বেশি Distance মান দিয়ে)",
        code: `/ip route
add dst-address=10.50.0.0/24 gateway=10.0.1.2 distance=2 comment="Backup Path to Branch"`
      }
    ],
    verification: [
      "/ip route print",
      "/tool traceroute 10.50.0.1"
    ]
  },

  "ospf": {
    id: "ospf",
    category: "routing",
    categoryTitle: "Routing Protocols",
    badge: "OSPFv2 v7",
    title: "OSPFv2 Dynamic Routing (RouterOS v7)",
    winbox: "Routing → OSPF → Instances / Areas / Interface Templates",
    description: "RouterOS v7-এ OSPF চালুর সঠিক ক্রম: Instance → Area → Interface Template।",
    aliases: ["ospfv2", "dynamic-ospf"],
    steps: [
      {
        step: "1",
        title: "OSPF Instance তৈরি করুন (Router-ID সহ)",
        code: `/routing ospf instance
add name=ospf-v2 version=2 router-id=1.1.1.1 redistribute=connected,static`
      },
      {
        step: "2",
        title: "Backbone Area (0.0.0.0) তৈরি করুন",
        code: `/routing ospf area
add name=backbone area-id=0.0.0.0 instance=ospf-v2`
      },
      {
        step: "3",
        title: "Interface Template দিয়ে নেটওয়ার্ক Advertise করুন",
        code: `/routing ospf interface-template
add area=backbone networks=10.0.0.0/30 type=ptp
add area=backbone networks=192.168.10.0/24 passive`
      }
    ],
    verification: [
      "/routing ospf neighbor print",
      "/ip route print where ospf"
    ]
  },

  "bgp": {
    id: "bgp",
    category: "routing",
    categoryTitle: "Routing Protocols",
    badge: "BGP PEERING",
    title: "BGP Peering Setup (ISP / AS Routing — RouterOS v7)",
    winbox: "Routing → BGP → Templates / Connections",
    description: "ISP-র সাথে নিজস্ব AS ও Public Prefix Advertise করার বেসিক BGP স্টেপ-বাই-স্টেপ কনফিগ।",
    aliases: ["bgp-peering", "asn", "isp-bgp"],
    steps: [
      {
        step: "1",
        title: "Advertise করার জন্য Firewall Address-List তৈরি করুন",
        code: `/ip firewall address-list
add list=BGP-PREFIXES address=103.10.20.0/24 comment="My Public /24"`
      },
      {
        step: "2",
        title: "BGP Template তৈরি করুন",
        code: `/routing bgp template
add name=ISP-TPL as=65001 router-id=103.10.20.2 output.network=BGP-PREFIXES`
      },
      {
        step: "3",
        title: "Upstream ISP Connection (Peer) যোগ করুন",
        code: `/routing bgp connection
add name=UPSTREAM-ISP1 template=ISP-TPL remote.address=103.10.20.1 remote.as=65000 local.role=ebgp`
      }
    ],
    verification: [
      "/routing bgp session print",
      "/ip route print where bgp"
    ]
  },

  "rip": {
    id: "rip",
    category: "routing",
    categoryTitle: "Routing Protocols",
    badge: "RIP",
    title: "RIP Dynamic Routing (RouterOS v7)",
    winbox: "Routing → RIP → Instances / Interface Templates",
    description: "ছোট ল্যাব বা সিম্পল নেটওয়ার্কে RIP চালু করার ধাপ।",
    aliases: ["ripv2"],
    steps: [
      {
        step: "1",
        title: "RIP Instance তৈরি করুন",
        code: `/routing rip instance
add name=rip-main redistribute=connected`
      },
      {
        step: "2",
        title: "Interface Template যুক্ত করুন",
        code: `/routing rip interface-template
add instance=rip-main interfaces=ether2-LAN,ether3-LINK mode=strict`
      }
    ],
    verification: [
      "/routing rip neighbor print",
      "/ip route print where rip"
    ]
  },

  "queue": {
    id: "queue",
    category: "qos",
    categoryTitle: "Bandwidth Management & QoS",
    badge: "SIMPLE QUEUE",
    title: "Simple Queue Bandwidth Limit (Speed Control)",
    winbox: "Queues → Simple Queues",
    description: "নির্দিষ্ট IP বা সাবনেটে Upload/Download স্পিড লিমিট ও Burst দেওয়ার ধাপ।",
    aliases: ["bandwidth", "limit", "speed", "simple-queue", "qos"],
    steps: [
      {
        step: "1",
        title: "মনে রাখুন: FastTrack চালু থাকলে Queue কাজ করে না!",
        code: `/ip firewall filter print where action=fasttrack-connection
# Thakle disable korun:
# /ip firewall filter disable [find action=fasttrack-connection]`
      },
      {
        step: "2",
        title: "একজন ইউজারের জন্য 10M/10M Simple Queue যোগ করুন",
        code: `/queue simple
add name="USER-PC1" target=192.168.10.25/32 max-limit=10M/10M comment="10 Mbps User"`
      },
      {
        step: "3",
        title: "Burst সহ Queue (পেজ ফাস্ট ওপেন হতে সাহায্য করে)",
        code: `/queue simple
add name="OFFICE-PC2" target=192.168.10.30/32 max-limit=10M/10M burst-limit=20M/20M burst-threshold=8M/8M burst-time=10s/10s priority=4/4`
      }
    ],
    verification: [
      "/queue simple print stats",
      "/queue simple monitor USER-PC1 once"
    ]
  },

  "pcq": {
    id: "pcq",
    category: "qos",
    categoryTitle: "Bandwidth Management & QoS",
    badge: "PCQ FAIR SHARE",
    title: "PCQ Equal Bandwidth Sharing (Queue Tree)",
    winbox: "Queues → Queue Types | IP → Firewall → Mangle | Queues → Queue Tree",
    description: "সব LAN ইউজারের মধ্যে সমানভাবে ইন্টারনেট ব্যান্ডউইথ ভাগ করার প্রোফেশনাল PCQ সেটআপ।",
    aliases: ["queue-tree", "equal-share", "fair-share"],
    steps: [
      {
        step: "1",
        title: "PCQ Upload ও Download Queue Type তৈরি করুন",
        code: `/queue type
add name=PCQ-DOWN kind=pcq pcq-classifier=dst-address pcq-rate=0
add name=PCQ-UP kind=pcq pcq-classifier=src-address pcq-rate=0`
      },
      {
        step: "2",
        title: "Mangle দিয়ে LAN ট্রাফিক মার্ক করুন",
        code: `/ip firewall mangle
add chain=prerouting src-address=192.168.10.0/24 action=mark-connection new-connection-mark=LAN_CONN passthrough=yes
add chain=prerouting connection-mark=LAN_CONN action=mark-packet new-packet-mark=LAN_PKT passthrough=no`
      },
      {
        step: "3",
        title: "Queue Tree তৈরি করুন (যেমন মোট 100M ISP লাইন)",
        code: `/queue tree
add name="TOTAL-DOWNLOAD" parent=ether2-LAN packet-mark=LAN_PKT queue=PCQ-DOWN max-limit=100M
add name="TOTAL-UPLOAD" parent=ether1-WAN packet-mark=LAN_PKT queue=PCQ-UP max-limit=100M`
      }
    ],
    verification: [
      "/queue type print where kind=pcq",
      "/queue tree print stats"
    ]
  },

  "firewall": {
    id: "firewall",
    category: "security",
    categoryTitle: "Firewall, Blocking & Security",
    badge: "STATEFUL FW",
    title: "Complete Stateful Firewall Rules (Input & Forward)",
    winbox: "IP → Firewall → Filter Rules",
    description: "রাউটার ও LAN নেটওয়ার্ককে বাইরের অ্যাটাক থেকে সুরক্ষিত রাখার বেস্ট-প্র্যাকটিস ফায়ারওয়াল রুলস।",
    aliases: ["fw", "filter", "protect", "acl"],
    steps: [
      {
        step: "1",
        title: "Input Chain (রাউটার নিজেকে সুরক্ষিত রাখুন)",
        code: `/ip firewall filter
add chain=input connection-state=established,related,untracked action=accept comment="Accept Established"
add chain=input connection-state=invalid action=drop comment="Drop Invalid"
add chain=input protocol=icmp limit=50/5s,2:packet action=accept comment="Allow Safe Ping"
add chain=input in-interface=ether2-LAN action=accept comment="Allow LAN to Router"
add chain=input in-interface=ether1-WAN action=drop comment="Drop All External Input"`
      },
      {
        step: "2",
        title: "Forward Chain (LAN থেকে ইন্টারনেট, বাইরের অননুমোদিত বন্ধ)",
        code: `/ip firewall filter
add chain=forward connection-state=established,related,untracked action=accept comment="Accept Forward Established"
add chain=forward connection-state=invalid action=drop comment="Drop Forward Invalid"
add chain=forward connection-state=new connection-nat-state=!dstnat in-interface=ether1-WAN action=drop comment="Drop Unsolicited WAN"`
      }
    ],
    verification: [
      "/ip firewall filter print stats",
      "/log print where topics~\"firewall\""
    ]
  },

  "block": {
    id: "block",
    category: "security",
    categoryTitle: "Firewall, Blocking & Security",
    badge: "SITE BLOCK",
    title: "Block Website / YouTube / Facebook (TLS Host & Address-List)",
    winbox: "IP → Firewall → Filter Rules / Address Lists",
    description: "অফিস টাইমে নির্দিষ্ট ওয়েবসাইট (যেমন Facebook/YouTube/TikTok) ব্লক করার সঠিক নিয়ম।",
    aliases: ["block-site", "facebook", "youtube", "tiktok", "website-block"],
    steps: [
      {
        step: "1",
        title: "HTTPS ওয়েবসাইট TLS Host দিয়ে ব্লক করুন",
        code: `/ip firewall filter
add chain=forward protocol=tcp dst-port=443 tls-host=*facebook.com* action=drop comment="Block Facebook"
add chain=forward protocol=tcp dst-port=443 tls-host=*tiktok.com* action=drop comment="Block TikTok"`
      },
      {
        step: "2",
        title: "নির্দিষ্ট ইউজারকে Allow রাখতে Address-List ব্যবহার করুন",
        code: `/ip firewall address-list
add list=VIP-ALLOW address=192.168.10.5 comment="Boss PC"

/ip firewall filter
add chain=forward src-address-list=!VIP-ALLOW protocol=tcp dst-port=443 tls-host=*youtube.com* action=drop comment="Block YouTube except VIP"`
      }
    ],
    verification: [
      "/ip firewall filter print stats where comment~\"Block\"",
      "/ip firewall address-list print"
    ]
  },

  "mac": {
    id: "mac",
    category: "security",
    categoryTitle: "Firewall, Blocking & Security",
    badge: "MAC / ARP",
    title: "MAC Filtering & IP-to-MAC Binding (Static ARP)",
    winbox: "IP → ARP | Interfaces → Ethernet | IP → Firewall",
    description: "অননুমোদিত ডিভাইসকে LAN-এ ঢুকতে না দিতে MAC ফিল্টার ও Static ARP বাইন্ডিং।",
    aliases: ["mac-filter", "arp", "bind", "static-arp"],
    steps: [
      {
        step: "1",
        title: "Firewall দিয়ে নির্দিষ্ট MAC ব্লক করুন",
        code: `/ip firewall filter
add chain=forward src-mac-address=AA:BB:CC:11:22:33 action=drop comment="Block Unauthorized MAC"`
      },
      {
        step: "2",
        title: "Strict IP-MAC Binding (Static ARP তৈরি করে reply-only দিন)",
        code: `/ip arp
add address=192.168.10.15 mac-address=11:22:33:44:55:66 interface=ether2-LAN comment="Approved Staff PC"

# Sob approved device add korar por:
/interface set ether2-LAN arp=reply-only`
      }
    ],
    verification: [
      "/ip arp print",
      "/interface print detail where name=ether2-LAN"
    ]
  },

  "wireguard": {
    id: "wireguard",
    category: "vpn",
    categoryTitle: "VPN & Remote Access",
    badge: "WIREGUARD",
    title: "WireGuard VPN Server Setup (RouterOS v7)",
    winbox: "WireGuard → Interfaces / Peers | IP → Firewall",
    description: "সবচেয়ে ফাস্ট ও মডার্ন VPN — বাইরে থেকে অফিস নেটওয়ার্ক এক্সেস বা Site-to-Site কানেকশন।",
    aliases: ["wg", "vpn", "remote-vpn"],
    steps: [
      {
        step: "1",
        title: "WireGuard Interface তৈরি করুন ও IP দিন",
        code: `/interface wireguard
add name=wg-office listen-port=13231 comment="Office WireGuard VPN"

/ip address
add address=10.99.0.1/24 interface=wg-office`
      },
      {
        step: "2",
        title: "Firewall-এ WireGuard UDP Port 13231 Allow করুন",
        code: `/ip firewall filter
add chain=input protocol=udp dst-port=13231 action=accept comment="Allow WireGuard VPN"
add chain=forward in-interface=wg-office action=accept comment="Allow VPN to LAN"`
      },
      {
        step: "3",
        title: "ক্লায়েন্ট ডিভাইসের Public Key দিয়ে Peer যোগ করুন",
        code: `/interface wireguard peers
add interface=wg-office public-key="CLIENT_PUBLIC_KEY_HERE" allowed-address=10.99.0.2/32 comment="Admin Laptop"`
      }
    ],
    verification: [
      "/interface wireguard print",
      "/interface wireguard peers print"
    ]
  },

  "l2tp": {
    id: "l2tp",
    category: "vpn",
    categoryTitle: "VPN & Remote Access",
    badge: "L2TP / IPSEC",
    title: "L2TP/IPsec Remote Access VPN Server",
    winbox: "PPP → Interface → L2TP Server | PPP → Profiles / Secrets",
    description: "Windows/Mac/Phone থেকে বিল্ট-ইন VPN দিয়ে সরাসরি অফিস MikroTik-এ কানেক্ট হওয়ার ধাপ।",
    aliases: ["ipsec", "l2tp-server", "remote-access"],
    steps: [
      {
        step: "1",
        title: "VPN Pool ও Profile তৈরি করুন",
        code: `/ip pool add name=VPN-POOL ranges=10.88.0.10-10.88.0.50
/ppp profile add name=L2TP-PROF local-address=10.88.0.1 remote-address=VPN-POOL dns-server=8.8.8.8`
      },
      {
        step: "2",
        title: "L2TP Server ও IPsec Secret চালু করুন",
        code: `/interface l2tp-server server
set enabled=yes default-profile=L2TP-PROF use-ipsec=yes ipsec-secret="MySuperSecretPSK2026!"`
      },
      {
        step: "3",
        title: "VPN User Secret ও Firewall Port Allow করুন",
        code: `/ppp secret
add name=vpnuser1 password="VpnUser@2026" service=l2tp profile=L2TP-PROF

/ip firewall filter
add chain=input protocol=udp dst-port=500,1701,4500 action=accept comment="Allow L2TP/IPsec"
add chain=input protocol=ipsec-esp action=accept comment="Allow IPsec ESP"`
      }
    ],
    verification: [
      "/interface l2tp-server server print",
      "/ppp active print"
    ]
  },

  "sstp": {
    id: "sstp",
    category: "vpn",
    categoryTitle: "VPN & Remote Access",
    badge: "SSTP SSL",
    title: "SSTP VPN Server (Port 443 SSL)",
    winbox: "PPP → Interface → SSTP Server | PPP → Secrets",
    description: "HTTPS পোর্ট 443 দিয়ে চলা নিরাপদ SSTP VPN যা অনেক রেস্ট্রিক্টেড নেটওয়ার্কেও কাজ করে।",
    aliases: ["ssl-vpn", "sstp-server"],
    steps: [
      {
        step: "1",
        title: "SSTP Server চালু করুন",
        code: `/interface sstp-server server
set enabled=yes port=443 default-profile=default-encryption`
      },
      {
        step: "2",
        title: "VPN User ও Firewall Port 443 Allow করুন",
        code: `/ppp secret
add name=sstpuser1 password="SstpUser@2026" service=sstp profile=default-encryption

/ip firewall filter
add chain=input protocol=tcp dst-port=443 action=accept comment="Allow SSTP VPN"`
      }
    ],
    verification: [
      "/interface sstp-server server print",
      "/ppp active print"
    ]
  },

  "backup": {
    id: "backup",
    category: "monitor",
    categoryTitle: "Monitoring, Backup & Diagnostics",
    badge: "BACKUP",
    title: "Backup, Export (.rsc), Restore & Auto Schedule",
    winbox: "Files | System → Scheduler",
    description: "রাউটারের কনফিগ হারানো থেকে বাঁচাতে Binary Backup, Readable Export এবং ডেইলি অটো ব্যাকআপ।",
    aliases: ["export", "restore", "scheduler", "rsc"],
    steps: [
      {
        step: "1",
        title: "Binary Backup ও Plaintext Export (.rsc) তৈরি করুন",
        code: `/system backup save name=mitul-backup password="Backup@Pass2026"
/export file=mitul-config-export show-sensitive`
      },
      {
        step: "2",
        title: "ফাইল লিস্ট চেক করুন ও প্রয়োজনে Restore করুন",
        code: `/file print
# Restore command:
# /system backup load name=mitul-backup.backup password="Backup@Pass2026"`
      },
      {
        step: "3",
        title: "প্রতিদিন রাত ২টায় অটো ব্যাকআপ শিডিউল করুন",
        code: `/system scheduler
add name="DAILY-BACKUP" start-time=02:00:00 interval=1d on-event="/export file=auto-daily"`
      }
    ],
    verification: [
      "/file print",
      "/system scheduler print"
    ]
  },

  "netwatch": {
    id: "netwatch",
    category: "monitor",
    categoryTitle: "Monitoring, Backup & Diagnostics",
    badge: "MONITORING",
    title: "Netwatch Host Monitoring & Down/Up Alert Script",
    winbox: "Tools → Netwatch | Log",
    description: "কোনো ISP, সার্ভার বা Switch ডাউন হলে সাথে সাথে লগে অ্যালার্ট বা অটো একশন নেওয়ার ধাপ।",
    aliases: ["monitor", "alert", "script", "watch"],
    steps: [
      {
        step: "1",
        title: "Netwatch এ টার্গেট IP মনিটর যোগ করুন",
        code: `/tool netwatch
add host=8.8.8.8 type=simple interval=30s timeout=2s comment="Monitor Internet" \\
  down-script=":log error \\\"ALERT: Internet is DOWN!\\\"" \\
  up-script=":log info \\\"OK: Internet is BACK UP!\\\""`
      },
      {
        step: "2",
        title: "স্ট্যাটাস ও লগ চেক করুন",
        code: `/tool netwatch print
/log print where message~"ALERT|OK"`
      }
    ],
    verification: [
      "/tool netwatch print detail",
      "/log print tail"
    ]
  },

  "tools": {
    id: "tools",
    category: "monitor",
    categoryTitle: "Monitoring, Backup & Diagnostics",
    badge: "DIAGNOSTICS",
    title: "Essential Troubleshooting Tools (Ping, Torch, Sniffer, Log)",
    winbox: "Tools → Torch | Ping | Traceroute | Bandwidth Test | Log",
    description: "MikroTik নেটওয়ার্কের স্লো, ড্রপ বা অজানা ট্রাফিক ধরার প্রতিদিনের দরকারি ডায়াগনস্টিক কমান্ড।",
    aliases: ["troubleshoot", "diag", "torch", "ping", "traceroute", "sniffer", "log", "btest"],
    steps: [
      {
        step: "1",
        title: "Connectivity ও Path চেক (Ping / Traceroute)",
        code: `/ping 8.8.8.8 count=5
/ping 8.8.8.8 size=1472 do-not-fragment count=3
/tool traceroute 8.8.8.8`
      },
      {
        step: "2",
        title: "লাইভ কে কত ব্যান্ডউইথ খাচ্ছে দেখুন (Torch)",
        code: `/tool torch interface=ether2-LAN src-address=0.0.0.0/0 dst-address=0.0.0.0/0 duration=15`
      },
      {
        step: "3",
        title: "CPU, Memory, Interface Error ও Log চেক করুন",
        code: `/system resource print
/interface monitor-traffic ether1-WAN,ether2-LAN once
/log print tail`
      }
    ],
    verification: [
      "/ip arp print",
      "/ip firewall connection print count-only",
      "/interface print stats"
    ]
  }
};
