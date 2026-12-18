import bpkHospitalImg from "../../../assets/bpk-hospital.jpg";
import pdcaQualityCenterImg from "../../../assets/pdca-quality-center.jpg";

export type AwardTier = "GOLD" | "SILVER" | "BRONZE" | "HONORABLE";

export interface AwardItem {
  id: string;
  awardTitle: string;
  awardTier: AwardTier;
  levelLabel: string;
  eventName: string;
  year: number;
  projectCode: string;
  projectTitle: string;
  departmentName: string;
  teamLead: string;
  summary: string;
  imageUrl?: string;
  isPublished: boolean;
}

export const AWARD_TIER_META: Record<
  AwardTier,
  { label: string; badgeClass: string; dotClass: string }
> = {
  GOLD: {
    label: "รางวัลชนะเลิศ / เหรียญทอง",
    badgeClass: "border-[#C5A46D]/50 bg-[#FFF8EB] text-[#8A6414]",
    dotClass: "bg-[#C5A46D]",
  },
  SILVER: {
    label: "รองชนะเลิศอันดับ 1 / เหรียญเงิน",
    badgeClass: "border-slate-300 bg-slate-100 text-[#1B2D40]",
    dotClass: "bg-slate-400",
  },
  BRONZE: {
    label: "รองชนะเลิศอันดับ 2 / เหรียญทองแดง",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-600",
  },
  HONORABLE: {
    label: "รางวัลชมเชย / ดีเด่น",
    badgeClass: "border-[#D6294B]/25 bg-[#FCECEF] text-[#D6294B]",
    dotClass: "bg-[#D6294B]",
  },
};

export const DEFAULT_AWARDS: AwardItem[] = [
  {
    id: "award-1",
    awardTitle: "รางวัลชนะเลิศ ประเภทนวัตกรรมบริการดีเด่น",
    awardTier: "GOLD",
    levelLabel: "ระดับเครือข่ายโรงพยาบาล (BDMS)",
    eventName: "BDMS Quality & Innovation Forum 2026",
    year: 2026,
    projectCode: "QC-2026-001",
    projectTitle:
      "โครงการพัฒนาประสิทธิภาพระบบบริการจ่ายยาผู้ป่วยนอก เพื่อลดระยะเวลารอคอยรับยา (OPD Fast & Safe Dispensing)",
    departmentName: "ฝ่ายเภสัชกรรม / Quality Center",
    teamLead: "ภก.กิตติพงศ์ ใจดี และทีมพัฒนาคุณภาพ",
    summary:
      "ปรับปรุงกระบวนการคัดกรองใบสั่งยาและจัดคิวจ่ายยาอัจฉริยะ ช่วยลดระยะเวลารอคอยรับยาผู้ป่วยนอกเฉลี่ยลง 28% และลดความคลาดเคลื่อนทางยาได้อย่างมีนัยสำคัญ",
    imageUrl: bpkHospitalImg,
    isPublished: true,
  },
  {
    id: "award-2",
    awardTitle: "รางวัลเหรียญทอง (Gold Award) ด้านความปลอดภัยผู้ป่วย",
    awardTier: "GOLD",
    levelLabel: "ระดับโรงพยาบาล",
    eventName: "BPK Quality & Safety Day 2026",
    year: 2026,
    projectCode: "QC-2026-014",
    projectTitle:
      "Smart ER Fast Track สำหรับผู้ป่วยกลุ่มอาการวิกฤตฉุกเฉิน",
    departmentName: "แผนกฉุกเฉิน (Emergency Room)",
    teamLead: "พว.สุภาพร รักษา และทีมแพทย์เวชศาสตร์ฉุกเฉิน",
    summary:
      "ออกแบบระบบแจ้งเตือนและคัดแยกผู้ป่วยวิกฤตแบบ Real-time ตั้งแต่จุดแรกรับ ลดระยะเวลา Door-to-Doctor ลงได้ตามเป้าหมายความปลอดภัยระดับสากล",
    imageUrl: pdcaQualityCenterImg,
    isPublished: true,
  },
  {
    id: "award-3",
    awardTitle: "รางวัลรองชนะเลิศอันดับ 1 ประเภท CQI-Intermediate",
    awardTier: "SILVER",
    levelLabel: "ระดับโรงพยาบาล",
    eventName: "BPK Quality & Safety Day 2025",
    year: 2025,
    projectCode: "QC-2025-029",
    projectTitle:
      "การพัฒนารูปแบบการดูแลผู้ป่วยที่ใส่สายให้อาหารทางหน้าท้องเพื่อป้องกันภาวะแทรกซ้อน",
    departmentName: "หอผู้ป่วยใน 3B",
    teamLead: "พว.นฤมล สุขใจ",
    summary:
      "จัดทำแนวทางปฏิบัติการดูแลสายให้อาหารและสื่อให้ความรู้ผู้ดูแลผู้ป่วยแบบ Visual Guide ลดอัตราการเกิดภาวะแทรกซ้อนซ้ำซ้อนในหอผู้ป่วย",
    isPublished: true,
  },
  {
    id: "award-4",
    awardTitle: "รางวัลดีเด่น ด้านนวัตกรรมดิจิทัลและสารสนเทศ",
    awardTier: "HONORABLE",
    levelLabel: "ระดับประเทศ (HA National Forum)",
    eventName: "HA National Forum ครั้งที่ 25",
    year: 2025,
    projectCode: "QC-2025-041",
    projectTitle:
      "Clinical Quality Indicator Dashboard สำหรับติดตามตัวชี้วัดความปลอดภัยทางคลินิก",
    departmentName: "ศูนย์พัฒนาคุณภาพ / ฝ่ายเทคโนโลยีสารสนเทศ",
    teamLead: "นายวิศรุต พัฒนา",
    summary:
      "รวมศูนย์ข้อมูลตัวชี้วัดคุณภาพจากแต่ละหน่วยงานเป็นแดชบอร์ดกลาง ช่วยให้ทีมบริหารและคณะทำงานติดตามแนวโน้มและตัดสินใจได้ทันท่วงที",
    isPublished: true,
  },
  {
    id: "award-5",
    awardTitle: "รางวัลรองชนะเลิศอันดับ 2 ด้านการลดระยะเวลารอคอย",
    awardTier: "BRONZE",
    levelLabel: "ระดับโรงพยาบาล",
    eventName: "BPK Quality & Safety Day 2025",
    year: 2025,
    projectCode: "QC-2025-053",
    projectTitle:
      "Fast-Track Lab & Radiology Appointment สำหรับผู้ป่วยตรวจสุขภาพประจำปี",
    departmentName: "ศูนย์ตรวจสุขภาพ (Check-up Center)",
    teamLead: "พว.กนกวรรณ ศรีสุข",
    summary:
      "จัดลำดับคิวเจาะเลือดและเอกซเรย์แบบเชื่อมโยงอัตโนมัติ ลดความแออัดช่วงเช้าและเพิ่มความพึงพอใจของผู้รับบริการ",
    isPublished: true,
  },
  {
    id: "award-6",
    awardTitle: "รางวัลชมเชย ประเภทการพัฒนาคุณภาพงานสนับสนุน",
    awardTier: "HONORABLE",
    levelLabel: "ระดับโรงพยาบาล",
    eventName: "BPK Quality & Safety Day 2024",
    year: 2024,
    projectCode: "QC-2024-018",
    projectTitle:
      "ระบบติดตามอุปกรณ์การแพทย์พร้อมใช้งานด้วย QR Code Smart Tag",
    departmentName: "ฝ่ายวิศวกรรมชีวการแพทย์",
    teamLead: "นายธนากร ช่างคิด",
    summary:
      "ใช้ QR Code ติดตามสถานะการสอบเทียบและซ่อมบำรุงเครื่องมือแพทย์แบบเรียลไทม์ ลดเวลาค้นหาและเพิ่มความพร้อมใช้งาน",
    isPublished: true,
  },
];

const STORAGE_KEY = "bpk_mock_awards_v2";

export function loadAwards(): AwardItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_AWARDS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_AWARDS;
    }
    return parsed as AwardItem[];
  } catch {
    return DEFAULT_AWARDS;
  }
}

export function saveAwards(items: AwardItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in mock mode
  }
}

export function resetAwards(): AwardItem[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_AWARDS;
}
