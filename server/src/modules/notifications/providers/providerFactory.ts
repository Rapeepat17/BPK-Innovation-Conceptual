import { loadMailConfig } from "../config/mail.config.js";
import { GraphMailProvider } from "./graphMail.provider.js";
import type { MailTransportProvider } from "./mailProvider.interface.js";
import { SmtpMailProvider } from "./smtpMail.provider.js";

/**
 * คืนค่า Mail Provider ตามโหมดใน .env (graph | smtp | disabled)
 */
export function resolveMailTransportProvider(): MailTransportProvider | null {
  const config = loadMailConfig();

  if (config.providerMode === "disabled") {
    return null;
  }

  if (config.providerMode === "graph") {
    return new GraphMailProvider(config.graph);
  }

  return new SmtpMailProvider(config.smtp);
}
