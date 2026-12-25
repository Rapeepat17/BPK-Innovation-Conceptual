import type {
  EmailTemplateRenderInput,
  RenderedEmailContent,
  VariantThemeConfig,
} from "../../types/template.types.js";
import {
  escapeHtml,
  escapeHtmlMultiline,
  formatThaiDateTime,
} from "../utils/htmlEscape.js";

/**
 * โครงสร้างอีเมลแบบ HTML Table + Inline CSS 100%
 * ออกแบบให้แสดงผลไม่เพี้ยนบน Microsoft Outlook (Windows Word Engine, Mac, Web และ Mobile)
 */
export function renderOutlookBaseEmail(
  input: EmailTemplateRenderInput,
  theme: VariantThemeConfig
): RenderedEmailContent {
  const formattedDate = formatThaiDateTime(input.occurredAtIso);
  const safeActionUrl = escapeHtml(input.actionUrl);

  const summaryRows: Array<{ label: string; value: string; emphasize?: boolean }> = [
    { label: "ชื่อโครงการ", value: input.projectName, emphasize: true },
    { label: "รหัสโครงการ", value: input.projectCode },
    ...(input.projectTypeName
      ? [{ label: "ประเภทผลงาน", value: input.projectTypeName }]
      : []),
    ...(input.departmentName
      ? [{ label: "หน่วยงาน", value: input.departmentName }]
      : []),
    { label: "เหตุการณ์", value: input.eventLabel },
    ...(input.stageLabel
      ? [{ label: "ขั้นตอน / สถานะ", value: input.stageLabel }]
      : []),
    ...(input.actorName
      ? [{ label: "ผู้ดำเนินการ", value: input.actorName }]
      : []),
    { label: "วันที่และเวลา", value: formattedDate },
  ];

  const summaryTableRowsHtml = summaryRows
    .map(
      (row, index) => `
      <tr>
        <td
          width="145"
          valign="top"
          style="padding: 9px 12px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 13px; color: #64748B; font-weight: 600; ${
            index < summaryRows.length - 1 ? "border-bottom: 1px solid #E2E8F0;" : ""
          }"
        >
          ${escapeHtml(row.label)}
        </td>
        <td
          valign="top"
          style="padding: 9px 12px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 13px; color: #1B2D40; font-weight: ${
            row.emphasize ? "700" : "500"
          }; ${
            index < summaryRows.length - 1 ? "border-bottom: 1px solid #E2E8F0;" : ""
          }"
        >
          ${escapeHtml(row.value)}
        </td>
      </tr>`
    )
    .join("");

  const highlightsHtml =
    input.highlights && input.highlights.length > 0
      ? `
      <tr>
        <td style="padding: 16px 32px 0 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${theme.badgeBgColor}; border: 1px solid ${theme.detailBorderColor}; border-radius: 8px;">
            ${input.highlights
              .map(
                (item) => `
              <tr>
                <td style="padding: 10px 16px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 13px; color: ${theme.badgeTextColor};">
                  <strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.value)}
                </td>
              </tr>`
              )
              .join("")}
          </table>
        </td>
      </tr>`
      : "";

  const detailHtml = input.detailMessage
    ? `
      <tr>
        <td style="padding: 16px 32px 0 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${theme.detailBgColor}; border-left: 4px solid ${theme.accentColor};">
            <tr>
              <td style="padding: 14px 16px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif;">
                ${
                  input.detailTitle
                    ? `<div style="font-size: 12px; font-weight: 700; color: ${theme.accentColor}; margin-bottom: 6px; text-transform: uppercase;">${escapeHtml(
                        input.detailTitle
                      )}</div>`
                    : ""
                }
                <div style="font-size: 14px; line-height: 1.6; color: #1E293B;">
                  ${escapeHtmlMultiline(input.detailMessage)}
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(input.headline)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F1F5F9; font-family: 'Segoe UI', Tahoma, Arial, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1F5F9">
    <tr>
      <td align="center" style="padding: 28px 12px;">
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="max-width: 620px; width: 100%; background-color: #FFFFFF; border: 1px solid #E2E8F0;">
          <!-- Top Accent Strip -->
          <tr>
            <td height="6" bgcolor="${theme.accentColor}" style="background-color: ${theme.accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Header Bar -->
          <tr>
            <td bgcolor="#142B49" style="background-color: #142B49; padding: 20px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif;">
                    <div style="font-size: 17px; font-weight: 700; color: #FFFFFF; letter-spacing: 0.2px;">
                      BPK&amp;DBK Innovation Conceptual
                    </div>
                    <div style="font-size: 12px; color: #CBD5E1; margin-top: 3px;">
                      ระบบบริหารจัดการผลงานพัฒนาคุณภาพและนวัตกรรม
                    </div>
                  </td>
                  <td align="right" valign="middle">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td bgcolor="${theme.badgeBgColor}" style="background-color: ${theme.badgeBgColor}; padding: 5px 12px; border-radius: 12px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 11px; font-weight: 700; color: ${theme.badgeTextColor}; white-space: nowrap;">
                          ${escapeHtml(input.badgeLabel)}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Greeting & Headline -->
          <tr>
            <td style="padding: 26px 32px 8px 32px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif;">
              <div style="font-size: 14px; color: #475569; margin-bottom: 8px;">
                เรียน <strong>${escapeHtml(input.recipientName)}</strong>,
              </div>
              <div style="font-size: 18px; font-weight: 700; color: #142B49; line-height: 1.45;">
                ${escapeHtml(input.headline)}
              </div>
            </td>
          </tr>

          <!-- Project Info Table -->
          <tr>
            <td style="padding: 14px 32px 0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0;">
                ${summaryTableRowsHtml}
              </table>
            </td>
          </tr>

          ${highlightsHtml}
          ${detailHtml}

          <!-- Outlook-Safe Table CTA Button -->
          <tr>
            <td align="center" style="padding: 26px 32px 18px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="${theme.buttonBgColor}" style="background-color: ${theme.buttonBgColor}; border-radius: 8px;">
                    <a
                      href="${safeActionUrl}"
                      target="_blank"
                      rel="noopener noreferrer"
                      style="display: inline-block; padding: 13px 26px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #FFFFFF; text-decoration: none;"
                    >
                      ${escapeHtml(input.ctaLabel)}
                    </a>
                  </td>
                </tr>
              </table>
              <div style="margin-top: 12px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 11px; color: #64748B; word-break: break-all;">
                หากปุ่มด้านบนไม่สามารถคลิกได้ สามารถคัดลอกลิงก์นี้ไปเปิดในเบราว์เซอร์:<br />
                <a href="${safeActionUrl}" style="color: #1D4ED8; text-decoration: underline;">${safeActionUrl}</a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td bgcolor="#F8FAFC" style="background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 16px 32px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 11px; color: #64748B; line-height: 1.6;">
              อีเมลฉบับนี้เป็นการแจ้งเตือนอัตโนมัติจากระบบ <strong>BPK&amp;DBK Innovation Conceptual</strong> กรุณาอย่าตอบกลับอีเมลนี้<br />
              หมายเหตุ: การเข้าดูข้อมูลจำเป็นต้องเข้าสู่ระบบด้วยบัญชีผู้ใช้งานที่มีสิทธิ์ตามบทบาทที่กำหนด
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines: string[] = [
    `[BPK&DBK Innovation Conceptual] ${input.badgeLabel}`,
    `เรียน ${input.recipientName},`,
    "",
    input.headline,
    "",
    ...summaryRows.map((r) => `- ${r.label}: ${r.value}`),
  ];

  if (input.highlights && input.highlights.length > 0) {
    textLines.push("");
    for (const h of input.highlights) {
      textLines.push(`* ${h.label}: ${h.value}`);
    }
  }

  if (input.detailMessage) {
    textLines.push("");
    if (input.detailTitle) textLines.push(`${input.detailTitle}:`);
    textLines.push(input.detailMessage);
  }

  textLines.push(
    "",
    `${input.ctaLabel}: ${input.actionUrl}`,
    "",
    "---",
    "อีเมลแจ้งเตือนอัตโนมัติจากระบบ BPK&DBK Innovation Conceptual"
  );

  return {
    html,
    text: textLines.join("\n"),
  };
}
