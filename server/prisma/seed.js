import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

async function main() {
  // 1. Seed Departments (48 BPK Departments)
  const departmentNames = [
    "Intensive Care Unit",
    "Ward 14",
    "Orthopedic",
    "Emergency",
    "Medicine Unit",
    "Imaging",
    "Pharmacy",
    "Marketing Division",
    "Human Resources Development",
    "Heart Clinic (OPD)",
    "Heart Clinic",
    "Dermatology & Cosmetic Surgery",
    "Health Promotion",
    "BDMS Wellness Sri Panwa Clinic",
    "Anesthetic",
    "Orthopedic Surgery",
    "Diabetes Endocrine and Kidney (OPD)",
    "Colorectal Disease Institute",
    "Urology",
    "Dental",
    "BDMS Wellness Clinic Phuket",
    "Neurology",
    "Operating Room",
    "Cardiac Care Unit",
    "Intermediate Intensive Care",
    "Outreach Clinic",
    "Dispatch Center (ศูนย์ส่งต่อ Refer)",
    "IPD Ward (5B, 7A, 7B, 8B)",
    "Imaging (X-RAY)",
    "Oncology",
    "Trauma Center",
    "Diabetes Endocrine and Kidney",
    "Ward (3B, 5B, 7A, 8B)",
    "Pharmacy (IPD,OPD)",
    "Cardiac Cath Lab",
    "Registration",
    "Cashier",
    "Customer Service",
    "Creative and Production",
    "Bangkok Hospital Phuket Lounge at Phuket International Airport",
    "Admission",
    "Medical Record",
    "Utilization Management",
    "Quality Center",
    "Simulation Training",
    "Ambulance Service",
    "Local Insurance",
    "Digital Marketing",
  ];

  const departmentsByName = {};
  for (let index = 0; index < departmentNames.length; index += 1) {
    const departmentName = departmentNames[index];
    const departmentCode = `BPK_DEPT_${String(index + 1).padStart(3, "0")}`;
    const sortOrder = index + 1;

    const existing = await prisma.department.findFirst({
      where: {
        OR: [{ departmentCode }, { departmentName }],
      },
    });

    const record = existing
      ? await prisma.department.update({
          where: { departmentId: existing.departmentId },
          data: {
            departmentName,
            sortOrder,
            isActive: true,
          },
        })
      : await prisma.department.create({
          data: {
            departmentCode,
            departmentName,
            sortOrder,
            isActive: true,
          },
        });

    departmentsByName[departmentName] = record;
  }

  // 2. Seed Project Types
  const projectTypeSeeds = [
    {
      typeCode: "SIMPLE_INNOVATIVE",
      typeName: "Simple / Innovative",
      description: "โครงการนวัตกรรมและแนวคิดริเริ่มสร้างสรรค์",
      sortOrder: 1,
    },
    {
      typeCode: "CQI_INTERMEDIATE",
      typeName: "CQI-Intermediate (PDSA 2nd loop)",
      description: "การพัฒนาคุณภาพต่อเนื่อง รอบ PDSA ที่ 2",
      sortOrder: 2,
    },
    {
      typeCode: "CQI_STRONGER",
      typeName: "CQI-Stronger (PDSA 3rd loop up)",
      description: "การพัฒนาคุณภาพต่อเนื่อง รอบ PDSA ที่ 3 ขึ้นไป",
      sortOrder: 3,
    },
    {
      typeCode: "R2R_RESEARCH",
      typeName: "R2R / Research",
      description: "งานวิจัยจากงานประจำและงานวิจัยทางคลินิก/องค์กร",
      sortOrder: 4,
    },
  ];

  for (const pt of projectTypeSeeds) {
    const existing = await prisma.projectType.findFirst({
      where: {
        OR: [{ typeCode: pt.typeCode }, { typeName: pt.typeName }],
      },
    });

    if (existing) {
      await prisma.projectType.update({
        where: { projectTypeId: existing.projectTypeId },
        data: {
          typeName: pt.typeName,
          description: pt.description,
          sortOrder: pt.sortOrder,
          isActive: true,
        },
      });
    } else {
      await prisma.projectType.create({ data: pt });
    }
  }

  // Remove or deactivate legacy 4 project types if no longer referenced
  const legacyProjectTypes = await prisma.projectType.findMany({
    where: { typeCode: { in: ["SERVICE", "PRODUCT", "DIGITAL", "CQI_R2R"] } },
    include: {
      _count: { select: { projects: true } },
    },
  });

  for (const pt of legacyProjectTypes) {
    if (pt._count.projects === 0) {
      await prisma.projectType.delete({
        where: { projectTypeId: pt.projectTypeId },
      });
    } else {
      await prisma.projectType.update({
        where: { projectTypeId: pt.projectTypeId },
        data: { isActive: false },
      });
    }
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

  const existingCriteriaCount = await prisma.evaluationCriterion.count();
  if (existingCriteriaCount === 0) {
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
  }

  // 4. Seed Program Level Configs
  const levelSeeds = [
    {
      levelCode: "DEPARTMENT",
      levelLabel: "ระดับหน่วยงาน",
      passesTwoThirdsRule: false,
      sortOrder: 1,
    },
    {
      levelCode: "HOSPITAL",
      levelLabel: "ระดับโรงพยาบาล",
      passesTwoThirdsRule: true,
      sortOrder: 2,
    },
    {
      levelCode: "CONTEST",
      levelLabel: "ระดับส่งประกวด",
      passesTwoThirdsRule: true,
      sortOrder: 3,
    },
  ];

  for (const level of levelSeeds) {
    await prisma.programLevelConfig.upsert({
      where: { levelCode: level.levelCode },
      update: {
        levelLabel: level.levelLabel,
        passesTwoThirdsRule: level.passesTwoThirdsRule,
        sortOrder: level.sortOrder,
        isActive: true,
      },
      create: level,
    });
  }

  // 5. Remove old seed users & upsert the 3 default users (password: 1234)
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
      employeeId: "100101",
      username: "user",
      email: "user@bpk.local",
      fullName: "User ทดสอบระบบ",
      departmentId: departmentsByName["Intensive Care Unit"].departmentId,
      role: "USER",
      position: "User",
      phone: "02-000-0001",
    },
    {
      employeeId: "100102",
      username: "admin",
      email: "admin@bpk.local",
      fullName: "Admin ผู้ดูแลระบบ",
      departmentId: departmentsByName["Quality Center"].departmentId,
      role: "ADMIN",
      position: "Admin",
      phone: "02-000-0002",
    },
    {
      employeeId: "100103",
      username: "working",
      email: "workingteam@bpk.local",
      fullName: "Working Team คณะทำงาน 1",
      departmentId: departmentsByName["Quality Center"].departmentId,
      role: "WORKING_TEAM",
      position: "Working Team",
      phone: "02-000-0003",
    },
    {
      employeeId: "100104",
      username: "working2",
      email: "workingteam2@bpk.local",
      fullName: "Working Team คณะทำงาน 2",
      departmentId: departmentsByName["Quality Center"].departmentId,
      role: "WORKING_TEAM",
      position: "Working Team",
      phone: "02-000-0004",
    },
    {
      employeeId: "100105",
      username: "working3",
      email: "workingteam3@bpk.local",
      fullName: "Working Team คณะทำงาน 3",
      departmentId: departmentsByName["Quality Center"].departmentId,
      role: "WORKING_TEAM",
      position: "Working Team",
      phone: "02-000-0005",
    },
  ];

  for (const user of userSeeds) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        employeeId: user.employeeId,
        username: user.username,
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

  // Remove or deactivate legacy 4 Thai departments if no longer referenced
  const legacyDepartments = await prisma.department.findMany({
    where: { departmentCode: { in: ["NURSING", "PHARMACY", "IT", "QA"] } },
    include: {
      _count: { select: { users: true, projects: true } },
    },
  });

  for (const dept of legacyDepartments) {
    if (dept._count.users === 0 && dept._count.projects === 0) {
      await prisma.department.delete({
        where: { departmentId: dept.departmentId },
      });
    } else {
      await prisma.department.update({
        where: { departmentId: dept.departmentId },
        data: { isActive: false },
      });
    }
  }

  console.log(
    "Seed completed: departments, project_types, evaluation_criteria, program_level_configs, users"
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
