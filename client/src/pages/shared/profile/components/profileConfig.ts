import type { UserRole } from "../../../../types/auth";

export interface RoleProfileMeta {
  label: string;
  englishLabel: string;
  badgeClass: string;
  accentBarClass: string;
  description: string;
  capabilities: string[];
}

export const ROLE_PROFILE_META: Record<UserRole, RoleProfileMeta> = {
  USER: {
    label: "User",
    englishLabel: "USER",
    badgeClass: "border-sky-400/30 bg-sky-400/15 text-sky-200",
    accentBarClass: "bg-sky-500",
    description:
      "สามารถสร้างโครงการ เสนอบทคัดย่อ (PLAN) อัปโหลดผลงานฉบับเต็ม (DO) และติดตามผลคำแนะนำจากคณะทำงาน",
    capabilities: [
      "ส่งแผนงานและบทคัดย่อโครงการใหม่ (STEP 1: PLAN)",
      "อัปโหลดไฟล์ PDF / PPT ฉบับเต็มและเวอร์ชันปรับปรุง (STEP 2: DO)",
      "ดูข้อเสนอแนะแบบ Coaching รายหน้าเอกสารจาก Working Team",
      "ติดตามสถานะโครงการและประวัติผลงานทุก Cycle",
    ],
  },
  WORKING_TEAM: {
    label: "Working team",
    englishLabel: "WORKING TEAM",
    badgeClass: "border-emerald-400/30 bg-emerald-400/15 text-emerald-200",
    accentBarClass: "bg-emerald-500",
    description:
      "ทำหน้าที่กลั่นกรองบทคัดย่อ ตรวจประเมินผลงานฉบับเต็ม และให้ข้อเสนอแนะแบบ Coaching เพื่อยกระดับคุณภาพ",
    capabilities: [
      "พิจารณารับรองแผนงานและบทคัดย่อที่ได้รับมอบหมาย",
      "ตรวจผลงานฉบับเต็มพร้อมระบุข้อเสนอแนะระดับหน้า/สไลด์",
      "ประเมินความพร้อมของโครงการเพื่อเข้าสู่ขั้นตอนปิดโครงการ",
      "ตรวจสอบประวัติการทบทวนและผลสรุปย้อนหลัง",
    ],
  },
  ADMIN: {
    label: "Admin",
    englishLabel: "ADMIN",
    badgeClass: "border-[#C62845]/40 bg-[#C62845]/20 text-[#FCECEF]",
    accentBarClass: "bg-[#C62845]",
    description:
      "บริหารจัดการภาพรวมโครงการทั้งหมด มอบหมายคณะทำงาน ตรวจสอบความครบถ้วน และตั้งค่ามาตรฐานระบบ",
    capabilities: [
      "จัดการโครงการทั้งหมดและตรวจสอบความถูกต้องของเอกสาร",
      "คัดเลือกและมอบหมาย Working Team ให้แต่ละโครงการ",
      "ตรวจสอบผลประเมิน ปิดโครงการ (CLOSED) และคัดเลือกส่งประกวด",
      "ตั้งค่าระบบ หน่วยงาน ประเภทผลงาน และข้อมูลผู้ใช้งาน",
    ],
  },
};

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "BPK";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
