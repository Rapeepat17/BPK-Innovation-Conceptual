export interface MailSendRequest {
  to: string;
  recipientName?: string;
  subject: string;
  html: string;
  text?: string;
}

export interface MailSendResult {
  provider: "GRAPH" | "SMTP";
  providerMessageId: string | null;
}

export class MailDeliveryError extends Error {
  public readonly isRetryable: boolean;
  public readonly statusCode?: number;
  public readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    options?: {
      isRetryable?: boolean;
      statusCode?: number;
      retryAfterSeconds?: number;
    }
  ) {
    super(message);
    this.name = "MailDeliveryError";
    this.isRetryable = options?.isRetryable ?? true;
    this.statusCode = options?.statusCode;
    this.retryAfterSeconds = options?.retryAfterSeconds;
  }
}

export interface MailTransportProvider {
  readonly providerName: "GRAPH" | "SMTP";
  send(request: MailSendRequest): Promise<MailSendResult>;
}
