export type PdcaStage = "PLAN" | "DO" | "STUDY" | "CLOSED";

export interface TrackingProject {
  projectCode: string;
  typeCode: string;
  projectTitle: string;
  departmentName: string;
  projectType: string;
  ownerName: string;
  currentStage: PdcaStage;
  statusLabel: string;
  statusTone: "info" | "warning" | "success" | "neutral";
  appointmentText: string;
  updatedAt: string;
  pdfTitle: string;
  summary: string;
}

export const PDCA_STAGE_ORDER: { key: PdcaStage; label: string }[] = [
  { key: "PLAN", label: "Plan" },
  { key: "DO", label: "Do" },
  { key: "STUDY", label: "Study" },
  { key: "CLOSED", label: "Closed" },
];

export const QUICK_SEARCH_TAGS = ["QC-2569", "QC-2569-2001", "QC-2569-1016"];

export const TRACKING_SAMPLE_PROJECTS: TrackingProject[] = [
  {
    projectCode: "QC-2569-001",
    typeCode: "Service",
    projectTitle: "ลดระยะเวลารอคอยการจ่ายยาผู้ป่วยนอกด้วยระบบคิวอัจฉริยะ",
    departmentName: "ฝ่ายเภสัชกรรม",
    projectType: "นวัตกรรมบริการ (Service Innovation)",
    ownerName: "ภก.กิตติพงศ์ ใจดี",
    currentStage: "STUDY",
    statusLabel: "รอ Working Team ตรวจฉบับเต็ม",
    statusTone: "warning",
    appointmentText: "นัดหมายทบทวนผล: 18 ธ.ค. 2569 เวลา 13:30 น.",
    updatedAt: "10 ธ.ค. 2569 14:20",
    pdfTitle: "QC-2569-001_FullReport_v2.pdf",
    summary:
      "ปรับปรุงระบบจัดคิวและแจ้งเตือนสถานะรับยาผ่านหน้าจอแสดงผล ลดเวลารอคอยเฉลี่ยลง 28%",
  },
  {
    projectCode: "QC-2569-2001",
    typeCode: "CQI",
    projectTitle:
      "การพัฒนารูปแบบการดูแลผู้ป่วยที่ใส่สายให้อาหารทางหน้าท้องเพื่อป้องกันภาวะแทรกซ้อนในแผนก 3B",
    departmentName: "Ward3B",
    projectType: "พัฒนาคุณภาพต่อเนื่อง (CQI / R2R)",
    ownerName: "นายคามินทร์ ดาเล๊าะ",
    currentStage: "PLAN",
    statusLabel: "รอส่งแผนงาน (Draft)",
    statusTone: "neutral",
    appointmentText: "กำหนดส่งแผนงาน: 25 ธ.ค. 2569",
    updatedAt: "9 ธ.ค. 2569 08:47",
    pdfTitle: "QC-2569-2001_Draft_Plan.pdf",
    summary:
      "พัฒนาแนวทางการดูแลผู้ป่วยที่ใส่สายให้อาหารทางหน้าท้องเพื่อลดภาวะแทรกซ้อนในหอผู้ป่วย 3B",
  },
  {
    projectCode: "QC-2569-1016",
    typeCode: "CQI",
    projectTitle: "Smart ER Fast Track สำหรับผู้ป่วยกลุ่มอาการวิกฤตฉุกเฉิน",
    departmentName: "ฝ่ายการพยาบาล",
    projectType: "พัฒนาคุณภาพต่อเนื่อง (CQI / R2R)",
    ownerName: "พว.สุภาพร รักษา",
    currentStage: "CLOSED",
    statusLabel: "ปิดโครงการสมบูรณ์ (ผ่านเกณฑ์ 2 ใน 3)",
    statusTone: "success",
    appointmentText: "สถานะประกวด: คัดเลือกส่งประกวดระดับโรงพยาบาล",
    updatedAt: "5 ธ.ค. 2569 16:10",
    pdfTitle: "QC-2569-1016_Final_Complete.pdf",
    summary:
      "ลดระยะเวลา Door-to-Doctor ในห้องฉุกเฉิน และผ่านการประเมินปิดโครงการเรียบร้อยแล้ว",
  },
  {
    projectCode: "QC-2569-042",
    typeCode: "Digital",
    projectTitle: "Dashboard ติดตามตัวชี้วัดคุณภาพความปลอดภัยทางคลินิก",
    departmentName: "ฝ่ายเทคโนโลยีสารสนเทศ",
    projectType: "นวัตกรรมดิจิทัลและระบบงาน (Digital / Process)",
    ownerName: "นายวิศรุต พัฒนา",
    currentStage: "DO",
    statusLabel: "อยู่ระหว่างดำเนินการตามแผน (DO)",
    statusTone: "info",
    appointmentText: "กำหนดส่งฉบับเต็ม: 28 ธ.ค. 2569",
    updatedAt: "11 ธ.ค. 2569 09:15",
    pdfTitle: "QC-2569-042_Progress_Report.pdf",
    summary:
      "รวมศูนย์ข้อมูลตัวชี้วัดคุณภาพจากแต่ละหน่วยงานเพื่อติดตามแนวโน้มแบบเรียลไทม์",
  },
];
