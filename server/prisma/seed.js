import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

async function main() {
  // 1. Seed Departments
  const departmentSeeds = [
    {
      departmentCode: "NURSING",
      departmentName: "ฝ่ายการพยาบาล",
      description: "หน่วยงานด้านการดูแลผู้ป่วยและการพยาบาล",
    },
    {
      departmentCode: "PHARMACY",
      departmentName: "ฝ่ายเภสัชกรรม",
      description: "หน่วยงานด้านยาและเภสัชกรรมคลินิก",
    },
    {
      departmentCode: "IT",
      departmentName: "ฝ่ายเทคโนโลยีสารสนเทศ",
      description: "หน่วยงานพัฒนาระบบสารสนเทศและดิจิทัลโรงพยาบาล",
    },
    {
      departmentCode: "QA",
      departmentName: "ฝ่ายพัฒนาคุณภาพ",
      description: "หน่วยงานบริหารคุณภาพและนวัตกรรมองค์กร (CQI / Innovation)",
    },
  ];

  const departments = {};
  for (const dept of departmentSeeds) {
    const record = await prisma.department.upsert({
      where: { departmentCode: dept.departmentCode },
      update: {
        departmentName: dept.departmentName,
        description: dept.description,
        isActive: true,
      },
      create: dept,
    });
    departments[dept.departmentCode] = record;
  }

  // 2. Seed Project Types
  const projectTypeSeeds = [
    {
      typeName: "นวัตกรรมบริการ (Service Innovation)",
      description: "การปรับปรุงขั้นตอนและประสบการณ์การให้บริการผู้ป่วย",
    },
    {
      typeName: "นวัตกรรมสิ่งประดิษฐ์และอุปกรณ์ (Product / Device)",
      description: "อุปกรณ์ เครื่องมือ หรือสิ่งประดิษฐ์ทางการแพทย์และงานสนับสนุน",
    },
    {
      typeName: "นวัตกรรมดิจิทัลและระบบงาน (Digital / Process)",
      description: "ซอฟต์แวร์ ระบบอัตโนมัติ หรือการปรับกระบวนการทำงาน",
    },
    {
      typeName: "พัฒนาคุณภาพต่อเนื่อง (CQI / R2R)",
      description: "โครงการพัฒนาคุณภาพงานประจำและงานวิจัยจากงานประจำ",
    },
  ];

  for (const pt of projectTypeSeeds) {
    await prisma.projectType.upsert({
      where: { typeName: pt.typeName },
      update: {
        description: pt.description,
        isActive: true,
      },
      create: pt,
    });
  }

  // 3. Seed Evaluation Criteria (Total 100 points)
  const criteriaSeeds = [
    {
      criterionCode: "PROBLEM_ALIGN",
      criterionName: "ความชัดเจนของปัญหาและความสอดคล้องกับเป้าหมายองค์กร",
      description: "วิเคราะห์สาเหตุรากเหง้าและระบุผลกระทบได้ชัดเจน",
      maxScore: "20.00",
      sortOrder: 1,
    },
    {
      criterionCode: "CREATIVITY",
      criterionName: "ความคิดสร้างสรรค์และความใหม่ของแนวคิด",
      description: "ความแปลกใหม่หรือการประยุกต์ใช้เทคโนโลยี/วิธีการอย่างเหมาะสม",
      maxScore: "20.00",
      sortOrder: 2,
    },
    {
      criterionCode: "METHODOLOGY",
      criterionName: "กระบวนการดำเนินงานตามหลัก PDSA (PLAN/DO/STUDY/CLOSED)",
      description: "ความครบถ้วนของแผนการทดลอง การเก็บข้อมูล และการประเมินผล",
      maxScore: "25.00",
      sortOrder: 3,
    },
    {
      criterionCode: "IMPACT",
      criterionName: "ผลลัพธ์และประโยชน์ที่เกิดขึ้นจริง",
      description: "ลดระยะเวลา ลดต้นทุน เพิ่มความปลอดภัย หรือเพิ่มความพึงพอใจ",
      maxScore: "20.00",
      sortOrder: 4,
    },
    {
      criterionCode: "SCALABILITY",
      criterionName: "ความเป็นไปได้ในการขยายผลและต่อยอด",
      description: "สามารถนำไปประยุกต์ใช้ในหน่วยงานอื่นหรือเข้าประกวดได้",
      maxScore: "15.00",
      sortOrder: 5,
    },
  ];

  for (const criterion of criteriaSeeds) {
    await prisma.evaluationCriterion.upsert({
      where: { criterionCode: criterion.criterionCode },
      update: {
        criterionName: criterion.criterionName,
        description: criterion.description,
        maxScore: criterion.maxScore,
        sortOrder: criterion.sortOrder,
        isActive: true,
      },
      create: criterion,
    });
  }

  // 4. Remove old seed users & upsert the 3 default users (password: 1234)
  await prisma.user.deleteMany({
    where: {
      email: {
        in: ["innovator@bpk.local", "team@bpk.local", "reviewer@bpk.local"],
      },
    },
  });

  const defaultPasswordHash = await bcrypt.hash("1234", 10);

  const userSeeds = [
    {
      email: "user@bpk.local",
      fullName: "User ทดสอบระบบ",
      departmentId: departments.NURSING.departmentId,
      role: "INNOVATOR",
      position: "User",
      phone: "02-000-0001",
    },
    {
      email: "admin@bpk.local",
      fullName: "Admin ผู้ดูแลระบบ",
      departmentId: departments.QA.departmentId,
      role: "ADMIN",
      position: "Admin",
      phone: "02-000-0002",
    },
    {
      email: "workingteam@bpk.local",
      fullName: "Working Team คณะทำงาน",
      departmentId: departments.IT.departmentId,
      role: "TEAM_MEMBER",
      position: "Working Team",
      phone: "02-000-0003",
    },
  ];

  for (const user of userSeeds) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        fullName: user.fullName,
        departmentId: user.departmentId,
        passwordHash: defaultPasswordHash,
        role: user.role,
        position: user.position,
        phone: user.phone,
        isActive: true,
      },
      create: {
        ...user,
        passwordHash: defaultPasswordHash,
      },
    });
  }

  console.log("Seed completed: departments, project_types, evaluation_criteria, users");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
