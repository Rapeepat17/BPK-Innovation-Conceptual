export interface PdcaStep {
  number: string;
  badge: string;
  title: string;
  items: string[];
}

export const PDCA_STEPS: PdcaStep[] = [
  {
    number: "01",
    badge: "STEP 1: PLAN",
    title: "วางแผนและส่งบทคัดย่อ",
    items: [
      "อัปโหลดแผน (AI กรอก+สรุป)",
      "User ยืนยัน",
      "Admin เลือก Working Team",
      "Working Team พิจารณา",
    ],
  },
  {
    number: "02",
    badge: "STEP 2: DO",
    title: "ลงมือดำเนินการตามแผน",
    items: [
      "ดำเนินโครงการ",
      "อัปโหลด PDF/PPT",
      "ส่งตรงให้ Working Team ทันที",
    ],
  },
  {
    number: "03",
    badge: "STEP 3: STUDY",
    title: "ตรวจสอบและเรียนรู้",
    items: [
      "Working Team ตรวจฉบับเต็ม + ระบุเลขหน้า/สไลด์",
      "ปรับปรุง (กลับ DO เพิ่ม Version) หรือผ่าน",
    ],
  },
  {
    number: "04",
    badge: "STEP 4: CLOSED",
    title: "ปิดโครงการและสรุปผลประเมิน",
    items: [
      "Working Team ประเมินเสร็จ",
      "Admin ตรวจสอบและปิดโครงการ",
      "คำนวณผล 2 ใน 3",
      "ส่งประกวด / Loop ถัดไป",
    ],
  },
];
