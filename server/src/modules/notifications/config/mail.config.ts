import type { MailProviderMode } from "../types/notification.types.js";

export interface GraphMailConfig {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  senderAddress: string;
  senderName: string;
  saveToSentItems: boolean;
}

export interface SmtpMailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export interface MailSystemConfig {
  providerMode: MailProviderMode;
  appBaseUrl: string;
  maxRetryAttempts: number;
  retryPollSeconds: number;
  blockedDomains: string[];
  graph: GraphMailConfig;
  smtp: SmtpMailConfig;
}

function normalizeProviderMode(raw: string | undefined): MailProviderMode {
  const cleaned = (raw ?? "smtp").trim().toLowerCase();
  if (cleaned === "graph") return "graph";
  if (cleaned === "disabled" || cleaned === "none" || cleaned === "off") {
    return "disabled";
  }
  return "smtp";
}

function parseBlockedDomains(raw: string | undefined): string[] {
  const fallback = ["bpk.local", "example.com", "invalid.local"];
  if (!raw || !raw.trim()) return fallback;
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((d) => d.trim().toLowerCase())
        .filter((d) => d.length > 0)
    )
  );
}

export function loadMailConfig(): MailSystemConfig {
  const providerMode = normalizeProviderMode(process.env.MAIL_PROVIDER);
  const rawBaseUrl = (process.env.APP_BASE_URL || "http://localhost:5173").trim();
  const appBaseUrl = rawBaseUrl.replace(/\/+$/, "");

  const maxRetryAttempts = Math.max(
    1,
    Math.min(10, Number(process.env.MAIL_MAX_RETRY_ATTEMPTS || 3))
  );
  const retryPollSeconds = Math.max(
    30,
    Number(process.env.MAIL_RETRY_POLL_SECONDS || 120)
  );

  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
  const senderName = (
    process.env.MAIL_SENDER_NAME || "BPK&DBK Innovation Conceptual"
  ).trim();

  return {
    providerMode,
    appBaseUrl,
    maxRetryAttempts,
    retryPollSeconds,
    blockedDomains: parseBlockedDomains(process.env.MAIL_BLOCKED_DOMAINS),
    graph: {
      tenantId: (process.env.AZURE_TENANT_ID || "").trim(),
      clientId: (process.env.AZURE_CLIENT_ID || "").trim(),
      clientSecret: (process.env.AZURE_CLIENT_SECRET || "").trim(),
      senderAddress: (process.env.MAIL_SENDER_ADDRESS || "").trim(),
      senderName,
      saveToSentItems:
        (process.env.MAIL_SAVE_TO_SENT_ITEMS || "false").trim().toLowerCase() ===
        "true",
    },
    smtp: {
      host: (process.env.SMTP_HOST || "smtp.gmail.com").trim(),
      port: smtpPort,
      secure: smtpPort === 465,
      user: smtpUser,
      pass: smtpPass,
      from: (
        process.env.SMTP_FROM ||
        (smtpUser ? `${senderName} <${smtpUser}>` : "")
      ).trim(),
    },
  };
}

export function validateActiveMailConfig(config = loadMailConfig()): {
  isConfigured: boolean;
  providerLabel: string;
  missingKeys: string[];
} {
  if (config.providerMode === "disabled") {
    return {
      isConfigured: false,
      providerLabel: "DISABLED",
      missingKeys: [],
    };
  }

  if (config.providerMode === "graph") {
    const missing: string[] = [];
    if (!config.graph.tenantId) missing.push("AZURE_TENANT_ID");
    if (!config.graph.clientId) missing.push("AZURE_CLIENT_ID");
    if (!config.graph.clientSecret) missing.push("AZURE_CLIENT_SECRET");
    if (!config.graph.senderAddress) missing.push("MAIL_SENDER_ADDRESS");
    return {
      isConfigured: missing.length === 0,
      providerLabel: "GRAPH",
      missingKeys: missing,
    };
  }

  const missing: string[] = [];
  if (!config.smtp.host) missing.push("SMTP_HOST");
  if (!config.smtp.user) missing.push("SMTP_USER");
  if (!config.smtp.pass) missing.push("SMTP_PASS");
  return {
    isConfigured: missing.length === 0,
    providerLabel: "SMTP",
    missingKeys: missing,
  };
}
