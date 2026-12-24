import 'dotenv/config';
import { sendMail } from '../services/mailService.js';

async function main() {
  const to = process.env.TEST_MAIL_TO;
  if (!to) {
    throw new Error('Please set TEST_MAIL_TO in server/.env (e.g. your Outlook email)');
  }

  console.log(`Sending test email to ${to}...`);

  const info = await sendMail({
    to,
    subject: '[BPK Innovation] ทดสอบระบบแจ้งเตือนอีเมลเข้า Outlook',
    text: 'สวัสดีครับ นี่คืออีเมลทดสอบจากระบบ BPK Innovation Backend',
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1f2937;">
        <h2 style="color: #0f766e;">ทดสอบระบบแจ้งเตือน BPK Innovation</h2>
        <p>สวัสดีครับ,</p>
        <p>หากคุณได้รับอีเมลนี้ใน <strong>Outlook</strong> แสดงว่าระบบส่งแจ้งเตือนผ่าน SMTP ทำงานได้ปกติแล้วครับ</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
        <p style="font-size: 12px; color: #6b7280;">ส่งอัตโนมัติจาก BPK Innovation Backend</p>
      </div>
    `,
  });

  console.log('Email sent successfully! Message ID:', info.messageId);
}

main().catch((err) => {
  console.error('Failed to send test email:', err);
  process.exit(1);
});
