import nodemailer from "nodemailer";
import type { SmtpMailConfig } from "../config/mail.config.js";
import {
  MailDeliveryError,
  type MailSendRequest,
  type MailSendResult,
  type MailTransportProvider,
} from "./mailProvider.interface.js";

/**
 * ส่งอีเมลผ่าน SMTP (ใช้สำหรับทดสอบ Local Dev หรือ Mail Relay ภายในโรงพยาบาล)
 */
export class SmtpMailProvider implements MailTransportProvider {
  public readonly providerName = "SMTP" as const;

  constructor(private readonly config: SmtpMailConfig) {}

  public async send(request: MailSendRequest): Promise<MailSendResult> {
    if (!this.config.host || !this.config.user || !this.config.pass) {
      throw new MailDeliveryError(
        "Missing SMTP_HOST, SMTP_USER, or SMTP_PASS in environment variables",
        { isRetryable: false }
      );
    }

    const transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      auth: {
        user: this.config.user,
        pass: this.config.pass,
      },
    });

    try {
      const info = await transporter.sendMail({
        from: this.config.from || this.config.user,
        to: request.recipientName
          ? `"${request.recipientName.replace(/"/g, "")}" <${request.to}>`
          : request.to,
        subject: request.subject,
        text: request.text,
        html: request.html,
      });

      return {
        provider: "SMTP",
        providerMessageId: info.messageId || null,
      };
    } catch (error) {
      const errObj = error as {
        message?: string;
        responseCode?: number;
        code?: string;
      };
      const code = errObj.responseCode;
      // SMTP 5xx (เช่น 535 Bad Credentials, 550 User unknown) ไม่ควร Retry ซ้ำ
      const isPermanentSmtpError =
        errObj.code === "EAUTH" ||
        (typeof code === "number" && code >= 500 && code < 600);

      throw new MailDeliveryError(
        errObj.message || "SMTP delivery failed",
        {
          isRetryable: !isPermanentSmtpError,
          statusCode: code,
        }
      );
    }
  }
}
