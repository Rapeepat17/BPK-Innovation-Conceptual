import { resolveMailTransportProvider } from "../modules/notifications/providers/providerFactory.js";

export interface SendMailOptions {
  to: string;
  recipientName?: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Wrapper เชื่อมต่อไปยัง Mail Provider กลาง (รองรับทั้ง Microsoft Graph API และ SMTP ตามค่า MAIL_PROVIDER ใน .env)
 */
export async function sendMail(options: SendMailOptions) {
  const provider = resolveMailTransportProvider();
  if (!provider) {
    throw new Error(
      "Mail delivery is disabled (MAIL_PROVIDER=disabled in server/.env)"
    );
  }

  return provider.send({
    to: options.to,
    recipientName: options.recipientName,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
}
