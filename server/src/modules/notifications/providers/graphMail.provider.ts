import type { GraphMailConfig } from "../config/mail.config.js";
import {
  MailDeliveryError,
  type MailSendRequest,
  type MailSendResult,
  type MailTransportProvider,
} from "./mailProvider.interface.js";

interface CachedGraphToken {
  accessToken: string;
  expiresAtMs: number;
  cacheKey: string;
}

let cachedToken: CachedGraphToken | null = null;

const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000; // ต่ออายุล่วงหน้า 5 นาที
const HTTP_TIMEOUT_MS = 15_000;

/**
 * ส่งอีเมลเข้า Outlook ผ่าน Microsoft Graph API (OAuth 2.0 Client Credentials Flow)
 * ใช้สิทธิ์ Application Permission: Mail.Send บนกล่องอีเมลกลางของระบบ
 */
export class GraphMailProvider implements MailTransportProvider {
  public readonly providerName = "GRAPH" as const;

  constructor(private readonly config: GraphMailConfig) {}

  private validateConfig(): void {
    const missing: string[] = [];
    if (!this.config.tenantId) missing.push("AZURE_TENANT_ID");
    if (!this.config.clientId) missing.push("AZURE_CLIENT_ID");
    if (!this.config.clientSecret) missing.push("AZURE_CLIENT_SECRET");
    if (!this.config.senderAddress) missing.push("MAIL_SENDER_ADDRESS");

    if (missing.length > 0) {
      throw new MailDeliveryError(
        `Microsoft Graph configuration missing: ${missing.join(", ")}`,
        { isRetryable: false }
      );
    }
  }

  private async acquireAccessToken(): Promise<string> {
    const cacheKey = `${this.config.tenantId}:${this.config.clientId}`;
    const now = Date.now();

    if (
      cachedToken &&
      cachedToken.cacheKey === cacheKey &&
      cachedToken.expiresAtMs - TOKEN_REFRESH_BUFFER_MS > now
    ) {
      return cachedToken.accessToken;
    }

    const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(
      this.config.tenantId
    )}/oauth2/v2.0/token`;

    const body = new URLSearchParams({
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      scope: "https://graph.microsoft.com/.default",
      grant_type: "client_credentials",
    });

    let response: Response;
    try {
      response = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
        signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
      });
    } catch (error) {
      throw new MailDeliveryError(
        `Failed to connect to Microsoft Entra ID token endpoint: ${
          error instanceof Error ? error.message : String(error)
        }`,
        { isRetryable: true }
      );
    }

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      const isRetryable = response.status === 429 || response.status >= 500;
      throw new MailDeliveryError(
        `Entra ID OAuth2 token error (HTTP ${response.status}): ${errText.slice(0, 300)}`,
        {
          isRetryable,
          statusCode: response.status,
        }
      );
    }

    const json = (await response.json()) as {
      access_token?: string;
      expires_in?: number;
    };

    if (!json.access_token) {
      throw new MailDeliveryError(
        "Entra ID token response did not include access_token",
        { isRetryable: false }
      );
    }

    const expiresInSeconds = Number(json.expires_in || 3599);
    cachedToken = {
      accessToken: json.access_token,
      expiresAtMs: now + expiresInSeconds * 1000,
      cacheKey,
    };

    return json.access_token;
  }

  public async send(request: MailSendRequest): Promise<MailSendResult> {
    this.validateConfig();
    const accessToken = await this.acquireAccessToken();

    const graphUrl = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(
      this.config.senderAddress
    )}/sendMail`;

    const payload = {
      message: {
        subject: request.subject,
        from: {
          emailAddress: {
            name: this.config.senderName,
            address: this.config.senderAddress,
          },
        },
        body: {
          contentType: "HTML",
          content: request.html,
        },
        toRecipients: [
          {
            emailAddress: {
              ...(request.recipientName ? { name: request.recipientName } : {}),
              address: request.to,
            },
          },
        ],
      },
      saveToSentItems: this.config.saveToSentItems,
    };

    let response: Response;
    try {
      response = await fetch(graphUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
      });
    } catch (error) {
      throw new MailDeliveryError(
        `Network error calling Microsoft Graph sendMail: ${
          error instanceof Error ? error.message : String(error)
        }`,
        { isRetryable: true }
      );
    }

    // กรณี Token ถูกเพิกถอนก่อนหมดเวลา ให้ล้าง Cache แล้วโยนให้ระบบลองใหม่ได้
    if (response.status === 401) {
      cachedToken = null;
    }

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      const retryAfterHeader = response.headers.get("retry-after");
      const retryAfterSeconds = retryAfterHeader
        ? Number(retryAfterHeader)
        : undefined;
      const isRetryable =
        response.status === 401 ||
        response.status === 429 ||
        response.status >= 500;

      throw new MailDeliveryError(
        `Microsoft Graph sendMail failed (HTTP ${response.status}): ${errBody.slice(0, 400)}`,
        {
          isRetryable,
          statusCode: response.status,
          retryAfterSeconds: Number.isFinite(retryAfterSeconds)
            ? retryAfterSeconds
            : undefined,
        }
      );
    }

    const requestId =
      response.headers.get("request-id") ||
      response.headers.get("client-request-id") ||
      null;

    return {
      provider: "GRAPH",
      providerMessageId: requestId,
    };
  }
}
