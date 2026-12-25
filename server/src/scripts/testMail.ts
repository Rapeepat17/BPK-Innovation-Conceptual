import "dotenv/config";
import { buildAbsoluteEmailActionUrl } from "../modules/notifications/links/linkBuilder.js";
import { renderEmailTemplate } from "../modules/notifications/templates/templateRenderer.js";
import { sendMail } from "../services/mailService.js";

async function main() {
  const to = process.env.TEST_MAIL_TO;
  if (!to) {
    throw new Error(
      "Please set TEST_MAIL_TO in server/.env (e.g. your Outlook email)"
    );
  }

  console.log(`Sending Outlook template test email to ${to}...`);

  const rendered = renderEmailTemplate({
    templateVariant: "NEW_ASSIGNMENT",
    badgeLabel: "งานที่ได้รับมอบหมาย",
    recipientName: "ผู้ทดสอบระบบ",
    headline: "คุณได้รับมอบหมายให้เป็นคณะทำงานพิจารณาแผนงานโครงการ (PLAN)",
    projectName: "โครงการพัฒนาระบบลดระยะเวลารอรับยาผู้ป่วยนอก",
    projectCode: "QC-2026-001",
    projectTypeName: "CQI / นวัตกรรมบริการ",
    departmentName: "ฝ่ายเภสัชกรรม",
    eventLabel: "มอบหมายคณะทำงานพิจารณาโครงการ",
    stageLabel: "ขั้น PLAN · รอคณะทำงานพิจารณา",
    actorName: "ผู้ดูแลระบบ (Admin)",
    detailTitle: "รายละเอียดการพิจารณา",
    detailMessage:
      "กรุณาเข้าตรวจสอบเอกสารแผนงาน/บทคัดย่อ และบันทึกผลการพิจารณาพร้อมข้อเสนอแนะเชิงพัฒนาในระบบ",
    occurredAtIso: new Date().toISOString(),
    actionUrl: buildAbsoluteEmailActionUrl("/working-team/assigned"),
    ctaLabel: "เข้าสู่หน้าพิจารณาโครงการ",
  });

  const info = await sendMail({
    to,
    subject: "[BPK Innovation] ทดสอบระบบแจ้งเตือนอีเมลเข้า Outlook (Template มาตรฐาน)",
    text: rendered.text,
    html: rendered.html,
  });

  console.log(
    `Email sent successfully via ${info.provider}! Message ID:`,
    info.providerMessageId
  );
}

main().catch((err) => {
  console.error("Failed to send test email:", err);
  process.exit(1);
});
