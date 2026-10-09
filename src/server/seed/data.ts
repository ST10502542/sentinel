export const COMPANY = "Northwind Dynamics";
export const DEVICE_COUNT = 143;
export const EVENT_COUNT = 12_482;
export const PRNG_SEED = 0x5e471e1;

export type DeviceKind = "server" | "workstation" | "laptop" | "network" | "printer";
export type SeedDevice = { hostname: string; kind: DeviceKind; ip: string; os: string | null };

export const NAMED_DEVICES: SeedDevice[] = [
  { hostname: "nw-dc-01", kind: "server", ip: "10.10.0.10", os: "Windows Server 2022" },
  { hostname: "nw-dc-02", kind: "server", ip: "10.10.0.11", os: "Windows Server 2022" },
  { hostname: "nw-fs-01", kind: "server", ip: "10.10.0.20", os: "Windows Server 2019" },
  { hostname: "nw-web-01", kind: "server", ip: "10.10.1.10", os: "Ubuntu 22.04 LTS" },
  { hostname: "nw-db-01", kind: "server", ip: "10.10.1.20", os: "Ubuntu 22.04 LTS" },
  { hostname: "nw-mail-01", kind: "server", ip: "10.10.1.30", os: "Ubuntu 20.04 LTS" },
  { hostname: "nw-fw-01", kind: "network", ip: "10.10.255.1", os: "pfSense 2.7" },
  { hostname: "nw-vpn-01", kind: "network", ip: "10.10.255.2", os: "OpenVPN Access Server 2.12" },
  { hostname: "nw-sw-core-01", kind: "network", ip: "10.10.255.3", os: null },
  { hostname: "nw-print-01", kind: "printer", ip: "10.20.5.10", os: null },
  { hostname: "nw-fin-ws-014", kind: "workstation", ip: "10.20.1.114", os: "Windows 11 23H2" },
  { hostname: "nw-hr-lt-007", kind: "laptop", ip: "10.20.2.107", os: "Windows 10 22H2" },
];

export const ENDPOINT_OS = ["Windows 11 23H2", "Windows 11 24H2", "Windows 10 22H2", "macOS 15", "Ubuntu 24.04 LTS"];

const SCAN_PORTS = [21, 22, 23, 25, 53, 80, 110, 135, 139, 143, 443, 445, 993, 995, 1433, 1521, 3306, 3389, 5432, 5900];

type Msg = { kind: string; message: string; count: number };
export type SeedIncident = {
  type: string;
  severity: "critical" | "high" | "medium";
  state: "open" | "investigating" | "resolved";
  title: string;
  hostname: string;
  ip: string;
  offsetMs: number;
  stepMs: number;
  events: Msg[];
};

const MIN = 60_000;
const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;
const e = (kind: string, count: number, message: string): Msg => ({ kind, message, count });

export const INCIDENTS: SeedIncident[] = [
  {
    type: "brute_force", severity: "critical", state: "open", title: "Multiple failed administrator logins",
    hostname: "nw-dc-01", ip: "203.0.113.45", offsetMs: 35 * MIN, stepMs: 30_000,
    events: [
      e("auth_failure", 24, "Failed login for 'administrator' from 203.0.113.45 (bad password)"),
      e("account_lockout", 1, "Account 'administrator' locked after repeated failures"),
    ],
  },
  {
    type: "malware", severity: "critical", state: "investigating", title: "Ransomware behaviour detected",
    hostname: "nw-fin-ws-014", ip: "198.51.100.23", offsetMs: 2 * HOUR + 10 * MIN, stepMs: 2 * MIN,
    events: [
      e("av_alert", 1, "Antivirus flagged a ransomware signature in a user-writable folder"),
      e("process_alert", 3, "Process renamed a large batch of files (mass file renames)"),
      e("net_conn", 2, "Outbound connection to 198.51.100.23:443"),
    ],
  },
  {
    type: "suspicious_ip", severity: "high", state: "open", title: "Suspicious IP connection detected",
    hostname: "nw-web-01", ip: "198.51.100.77", offsetMs: 50 * MIN, stepMs: MIN,
    events: [
      e("net_conn", 4, "Inbound connection from 198.51.100.77 to port 22"),
      e("watchlist_match", 1, "Source 198.51.100.77 matched the threat watchlist"),
    ],
  },
  {
    type: "privilege_escalation", severity: "high", state: "investigating", title: "Privilege escalation attempt",
    hostname: "nw-hr-lt-007", ip: "10.20.2.107", offsetMs: 3 * HOUR, stepMs: 5 * MIN,
    events: [
      e("process_alert", 2, "Process attempted to elevate privileges"),
      e("group_change", 1, "User added to local Administrators group"),
    ],
  },
  {
    type: "port_scan", severity: "high", state: "open", title: "Port scan from external host",
    hostname: "nw-fw-01", ip: "203.0.113.200", offsetMs: 5 * HOUR, stepMs: 3_000,
    // 40 events: one per port, ports cycled twice.
    events: [...SCAN_PORTS, ...SCAN_PORTS].map((p) => e("firewall_block", 1, `Blocked TCP SYN from 203.0.113.200 to port ${p}`)),
  },
  {
    type: "data_exfiltration", severity: "high", state: "open", title: "Unusual outbound data transfer",
    hostname: "nw-fs-01", ip: "192.0.2.150", offsetMs: 7 * HOUR, stepMs: 4 * MIN,
    events: [e("net_transfer", 5, "Large upload to 192.0.2.150")],
  },
  {
    type: "outdated_software", severity: "medium", state: "open", title: "Outdated software detected",
    hostname: "nw-mail-01", ip: "10.10.1.30", offsetMs: DAY, stepMs: 10 * MIN,
    events: [e("vuln_scan", 1, "OpenSSL 1.1.1 is end-of-life"), e("vuln_scan", 1, "Postfix is outdated")],
  },
  {
    type: "config_change", severity: "medium", state: "open", title: "Firewall rule changed outside change window",
    hostname: "nw-fw-01", ip: "10.20.1.42", offsetMs: DAY + 4 * HOUR, stepMs: MIN,
    events: [
      e("config_change", 1, "Rule added allowing TCP 3389 inbound"),
      e("config_change", 1, "Change made from 10.20.1.42"),
    ],
  },
  {
    type: "outdated_software", severity: "medium", state: "investigating", title: "Outdated software detected",
    hostname: "nw-print-01", ip: "10.20.5.10", offsetMs: 2 * DAY, stepMs: MIN,
    events: [e("vuln_scan", 1, "Printer firmware is out of date")],
  },
  {
    type: "malware", severity: "critical", state: "resolved", title: "Malware quarantined on laptop",
    hostname: "nw-ep-003", ip: "203.0.113.9", offsetMs: 4 * DAY, stepMs: 2 * MIN,
    events: [e("av_alert", 2, "Antivirus quarantined a malicious file"), e("net_conn", 1, "Outbound connection to 203.0.113.9 blocked")],
  },
  {
    type: "suspicious_ip", severity: "high", state: "resolved", title: "Suspicious IP connection detected",
    hostname: "nw-vpn-01", ip: "192.0.2.66", offsetMs: 6 * DAY, stepMs: MIN,
    events: [e("net_conn", 3, "Inbound connection from 192.0.2.66")],
  },
  {
    type: "outdated_software", severity: "medium", state: "resolved", title: "Outdated software detected",
    hostname: "nw-ep-020", ip: "10.20.10.20", offsetMs: 9 * DAY, stepMs: 10 * MIN,
    events: [e("vuln_scan", 2, "Outdated software version found")],
  },
];

export const USERS = ["j.chen", "a.patel", "m.garcia", "s.okafor", "l.novak"];
export const DOMAINS = ["updates.example.com", "intranet.northwind.test", "mail.northwind.test", "cdn.example.net"];
