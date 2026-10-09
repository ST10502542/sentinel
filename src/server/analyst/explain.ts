// Deterministic rule-based analyst: pure, no I/O, no clock, no timestamps in text (keeps the Local AI number check simple).
import type { IncidentDetail } from "@/server/services/incidents";

export type Explanation = { summary: string; whyItMatters: string; steps: string[] };

type Ctx = { host: string; ip: string; n: number };
type Template = { summary: (c: Ctx) => string; why: string; steps: (c: Ctx) => string[]; count?: (kind: string) => boolean };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const TEMPLATES: Record<string, Template> = {
  brute_force: {
    count: (k) => k === "auth_failure",
    summary: (c) => `${plural(c.n, "failed administrator login attempt")} from ${c.ip} against ${c.host}, followed by an account lockout.`,
    why: "Repeated failed logins on an administrator account usually mean someone is guessing passwords. If one guess succeeds, the attacker controls the server and everything that trusts it.",
    steps: (c) => [
      `Reset the administrator password and keep the account locked until it is changed.`,
      `Block ${c.ip} at the firewall.`,
      `Review ${c.host} for any successful logins from ${c.ip} around the same time.`,
      `Enforce multi-factor authentication on administrator accounts.`,
    ],
  },
  malware: {
    summary: (c) => `Antivirus and process monitoring on ${c.host} flagged malicious activity linked to ${c.ip} (${plural(c.n, "related event")}).`,
    why: "Malware such as ransomware can encrypt or steal business data and spread to other machines on the network within minutes.",
    steps: (c) => [
      `Disconnect ${c.host} from the network to stop the malware spreading.`,
      `Block ${c.ip} at the firewall.`,
      `Run a full antivirus scan on ${c.host} and quarantine anything found.`,
      `Restore affected files from a clean backup and reset the passwords used on ${c.host}.`,
    ],
  },
  suspicious_ip: {
    summary: (c) => `${c.host} received ${plural(c.n, "connection event")} involving ${c.ip}, an address with a poor reputation.`,
    why: "Traffic from known-bad addresses is often the first step of probing or an intrusion attempt against an exposed service.",
    steps: (c) => [
      `Block ${c.ip} at the firewall.`,
      `Check the logs on ${c.host} for anything this address reached or changed.`,
      `Confirm the service it contacted needs to be exposed, and restrict it if not.`,
    ],
  },
  privilege_escalation: {
    summary: (c) => `A process on ${c.host} (${c.ip}) tried to gain higher privileges, and a user was added to the local Administrators group (${plural(c.n, "related event")}).`,
    why: "Gaining administrator rights lets an attacker disable security tools, read any data and move to other systems.",
    steps: (c) => [
      `Check who made the change and remove the user from the Administrators group if it was not approved.`,
      `Isolate ${c.host} from the network until it has been reviewed.`,
      `Reset the credentials of the affected user.`,
      `Review other devices for the same behaviour.`,
    ],
  },
  port_scan: {
    count: (k) => k === "firewall_block",
    summary: (c) => `${c.ip} tried ${plural(c.n, "connection")} to many ports on ${c.host}; the firewall rejected them.`,
    why: "Port scanning is how attackers map which services are open before choosing what to attack. The firewall stopped these attempts, but the source is looking for a way in.",
    steps: (c) => [
      `Block ${c.ip} at the firewall for a longer period.`,
      `Check that only the ports you intend are open on ${c.host}.`,
      `Watch for follow-up connections from ${c.ip} or nearby addresses.`,
    ],
  },
  data_exfiltration: {
    summary: (c) => `${c.host} sent unusually large uploads to ${c.ip} (${plural(c.n, "transfer event")}).`,
    why: "Large uploads to an unfamiliar destination can mean sensitive files are being stolen, which risks data breach and legal exposure.",
    steps: (c) => [
      `Block outbound traffic from ${c.host} to ${c.ip}.`,
      `Find out which files and accounts were involved in the transfer.`,
      `Check whether the transfer was authorised, for example a backup or a sanctioned cloud service.`,
      `If it was not, treat it as a data breach and escalate to management.`,
    ],
  },
  outdated_software: {
    summary: (c) => `${c.host} (${c.ip}) is running software that is out of date or no longer supported (${plural(c.n, "scan finding")}).`,
    why: "Old software often has known vulnerabilities that attackers can exploit with publicly available tools.",
    steps: (c) => [
      `Update the outdated software on ${c.host} to the latest supported version.`,
      `If no update exists, plan a replacement and restrict access to ${c.host} meanwhile.`,
      `Re-run the vulnerability scan to confirm the finding is cleared.`,
    ],
  },
  config_change: {
    summary: (c) => `A configuration change was made on ${c.host} from ${c.ip} outside the approved change window (${plural(c.n, "change event")}).`,
    why: "Unplanned firewall or system changes can open a path for attackers, or show that an account is being misused.",
    steps: (c) => [
      `Ask the owner of ${c.ip} whether they made the change.`,
      `If it was not approved, roll back the change on ${c.host}.`,
      `Review who has permission to change configuration on ${c.host}.`,
    ],
  },
};

export const RESOLVED_PREFIX = "This incident has been resolved.";
export const INVESTIGATING_SUFFIX = "It is currently under investigation.";

const GENERIC_WHY: Record<string, string> = {
  critical: "This is rated critical, so it may already be causing serious damage and needs attention first.",
  high: "This is rated high, so it could lead to a compromise if it is not dealt with soon.",
  medium: "This is rated medium, so it is a weakness or warning to fix in normal working time.",
};

const RESOLVED_STEPS = (host: string) => [
  `Confirm no new related events have appeared on ${host}.`,
  `Record the root cause and the fix.`,
  `Share what was learned with the team so it is easier to spot next time.`,
];

export function explainIncident(d: IncidentDetail): Explanation {
  const t = TEMPLATES[d.type];
  const n = t?.count ? d.events.filter((e) => t.count!(e.kind)).length : d.events.length;
  const c: Ctx = { host: d.device.hostname, ip: d.ip, n };

  let summary = t ? t.summary(c) : `A ${d.severity} severity incident (${d.type.replace(/[^a-z0-9]+/gi, " ").trim() || "unclassified"}) was recorded on ${c.host} involving ${c.ip} (${plural(d.events.length, "related event")}).`;
  const whyItMatters = t ? t.why : (GENERIC_WHY[d.severity] ?? GENERIC_WHY.medium);
  let steps = t
    ? t.steps(c)
    : [`Review the event history for ${c.host} to understand what happened.`, `Check whether ${c.ip} is expected on your network.`, `Escalate to a security specialist if it cannot be explained.`];

  if (d.state === "resolved") {
    summary = `${RESOLVED_PREFIX} ${summary}`;
    steps = RESOLVED_STEPS(c.host);
  } else if (d.state === "investigating") {
    summary += ` ${INVESTIGATING_SUFFIX}`;
  }
  return { summary, whyItMatters, steps };
}
