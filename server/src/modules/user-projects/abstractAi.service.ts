import path from "node:path";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { HttpError } from "../../utils/httpError.js";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_OPENROUTER_MODEL = "openai/gpt-4o-mini";

export interface ExtractedMemberItem {
  memberName: string;
  memberEmployeeId: string;
  memberPosition: string;
  memberDepartment: string;
}

export interface AiConsistencyReview {
  isConsistent: boolean;
  consistencyScore: number;
  summaryFeedback: string;
  inconsistencies: string[];
  missingFields: string[];
  recommendations: string[];
}

export interface ExtractedAbstractResult {
  projectName: string;
  projectTypeName: string | null;
  departmentName: string | null;
  objectives: string;
  expectedOutcomes: string;
  planSummary: string;
  members: ExtractedMemberItem[];
  aiReview: AiConsistencyReview;
  modelName: string;
  extractionSource: "LLM" | "RULE_FALLBACK";
  durationMs: number;
}

export interface ConsistencyAnalyzeInput {
  projectName: string;
  projectTypeName?: string;
  departmentName?: string;
  objectives: string;
  expectedOutcomes: string;
  planSummary?: string;
}

export function getOpenRouterStatus() {
  const apiKey = (process.env.OPENROUTER_API_KEY || "").trim();
  const model = (process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL).trim();
  return {
    configured: Boolean(apiKey),
    provider: "OpenRouter",
    model,
  };
}

export async function extractTextFromUploadedFile(
  buffer: Buffer,
  mimeType: string,
  originalName: string
): Promise<string> {
  const ext = path.extname(originalName).toLowerCase();

  if (mimeType === "application/pdf" || ext === ".pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text.trim();
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    ext === ".docx"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  if (mimeType === "application/msword" || ext === ".doc") {
    // Best-effort text extraction for legacy .doc binary if uploaded
    const text = buffer.toString("utf8").replace(/[^\x20-\x7E\u0E00-\u0E7F\n\r\t]/g, " ");
    return text.replace(/\s+/g, " ").trim();
  }

  throw new HttpError(400, "รองรับเฉพาะไฟล์ .pdf, .docx หรือ .doc เท่านั้น");
}

function parseJsonFromLlmContent(content: string): Record<string, unknown> {
  const trimmed = content.trim();
  const fencedMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate) as Record<string, unknown>;
}

async function callOpenRouterJson(systemPrompt: string, userPrompt: string) {
  const { configured, model } = getOpenRouterStatus();
  if (!configured) {
    return null;
  }

  const apiKey = process.env.OPENROUTER_API_KEY!.trim();
  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:5173",
      "X-Title": "BPK Innovation Conceptual",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`OpenRouter error (${response.status}): ${errText}`);
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
    model?: string;
  };

  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from OpenRouter");
  }

  return {
    data: parseJsonFromLlmContent(content),
    modelName: payload.model || model,
  };
}

function buildRuleBasedReview(input: ConsistencyAnalyzeInput): AiConsistencyReview {
  const inconsistencies: string[] = [];
  const missingFields: string[] = [];
  const recommendations: string[] = [];

  if (!input.projectName.trim()) missingFields.push("ชื่อโครงการ");
  if (!input.objectives.trim()) missingFields.push("วัตถุประสงค์");
  if (!input.expectedOutcomes.trim()) missingFields.push("ผลที่คาดว่าจะได้รับ");

  if (input.objectives.trim().length > 0 && input.objectives.trim().length < 25) {
    inconsistencies.push("วัตถุประสงค์ค่อนข้างสั้น อาจยังไม่ครอบคลุมเป้าหมายหลักของโครงการ");
  }

  if (
    input.expectedOutcomes.trim().length > 0 &&
    !/\d+|%|ลด|เพิ่ม|พัฒนา|ปรับปรุง/.test(input.expectedOutcomes)
  ) {
    recommendations.push(
      "ควรระบุตัวชี้วัดที่วัดผลได้ในส่วนผลที่คาดว่าจะได้รับ (เช่น ลดระยะเวลาลง 20% หรือลดข้อผิดพลาด)"
    );
  }

  if (
    input.projectName.trim() &&
    input.objectives.trim() &&
    input.expectedOutcomes.trim()
  ) {
    const titleWords = input.projectName
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    const bodyText = `${input.objectives} ${input.expectedOutcomes}`.toLowerCase();
    const hasOverlap =
      titleWords.length === 0 || titleWords.some((w) => bodyText.includes(w));

    if (!hasOverlap) {
      inconsistencies.push(
        "คำสำคัญในชื่อโครงการยังไม่ปรากฏชัดเจนในวัตถุประสงค์หรือผลที่คาดว่าจะได้รับ"
      );
    }
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "ตรวจสอบความสอดคล้องของวัตถุประสงค์กับตัวชี้วัดผลลัพธ์อีกครั้งก่อนส่งพิจารณา"
    );
  }

  const penalty =
    missingFields.length * 20 + inconsistencies.length * 20 + (recommendations.length > 1 ? 10 : 0);
  const consistencyScore = Math.max(30, 100 - penalty);
  const isConsistent = missingFields.length === 0 && inconsistencies.length === 0;

  return {
    isConsistent,
    consistencyScore,
    summaryFeedback: isConsistent
      ? "โครงสร้างข้อมูลโครงการมีความสอดคล้องกันเบื้องต้น"
      : "พบจุดที่ควรตรวจสอบหรือเพิ่มเติมเพื่อความสอดคล้องก่อนส่งพิจารณา",
    inconsistencies,
    missingFields,
    recommendations,
  };
}

function buildFallbackExtraction(rawText: string): ExtractedAbstractResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const projectName = lines[0]?.slice(0, 200) || "";
  const summarySlice = lines.slice(0, 6).join(" ").slice(0, 600);

  const review = buildRuleBasedReview({
    projectName,
    objectives: "",
    expectedOutcomes: "",
    planSummary: summarySlice,
  });

  return {
    projectName,
    projectTypeName: null,
    departmentName: null,
    objectives: "",
    expectedOutcomes: "",
    planSummary: summarySlice,
    members: [],
    aiReview: {
      ...review,
      recommendations: [
        "ยังไม่ได้ตั้งค่า OPENROUTER_API_KEY ในเซิร์ฟเวอร์ ระบบจึงดึงข้อมูลเบื้องต้นให้ กรุณาตรวจสอบและกรอกรายละเอียดให้ครบถ้วน",
        ...review.recommendations,
      ],
    },
    modelName: "rule-fallback",
    extractionSource: "RULE_FALLBACK",
    durationMs: 0,
  };
}

function normalizeAiReview(raw: unknown, fallbackInput: ConsistencyAnalyzeInput): AiConsistencyReview {
  if (!raw || typeof raw !== "object") {
    return buildRuleBasedReview(fallbackInput);
  }
  const obj = raw as Record<string, unknown>;
  const toStringArray = (val: unknown) =>
    Array.isArray(val) ? val.map((v) => String(v).trim()).filter(Boolean) : [];

  const score = Number(obj.consistencyScore);
  return {
    isConsistent: Boolean(obj.isConsistent),
    consistencyScore: Number.isFinite(score)
      ? Math.max(0, Math.min(100, Math.round(score)))
      : 75,
    summaryFeedback:
      typeof obj.summaryFeedback === "string" && obj.summaryFeedback.trim()
        ? obj.summaryFeedback.trim()
        : "ผลการวิเคราะห์ความสอดคล้องจาก AI",
    inconsistencies: toStringArray(obj.inconsistencies),
    missingFields: toStringArray(obj.missingFields),
    recommendations: toStringArray(obj.recommendations),
  };
}

export async function extractAndAnalyzeAbstract(
  rawText: string,
  availableTypes: string[],
  availableDepartments: string[]
): Promise<ExtractedAbstractResult> {
  const start = Date.now();
  const clippedText = rawText.slice(0, 14000);

  if (!clippedText.trim()) {
    throw new HttpError(
      400,
      "ไม่พบข้อความในไฟล์บทคัดย่อ (หากเป็นไฟล์สแกนภาพ กรุณาใช้ไฟล์ PDF แบบมีข้อความหรือ DOCX)"
    );
  }

  const systemPrompt = `คุณเป็นคณะกรรมการผู้ทรงคุณวุฒิด้านการพัฒนาคุณภาพโรงพยาบาล (CQI / Innovation / R2R / PDCA / HA)
หน้าที่ของคุณคือ:
1. อ่านบทคัดย่อโครงการที่ได้รับ แล้วสกัดข้อมูลเป็น JSON
2. ประเมินความสอดคล้องและให้ข้อเสนอแนะเชิงลึก **เฉพาะเจาะจงกับโครงการนี้** (เสมือน Working Team กำลังตรวจบทคัดย่อก่อนอนุมัติขั้น Plan)

หลักเกณฑ์การประเมินและให้คำแนะนำ (สำคัญมาก):
- **ห้ามตอบกว้างๆ แบบทั่วไป** (เช่น "ควรเพิ่มรายละเอียดการประเมินผล" หรือ "ควรทำ SOP" ลอยๆ) ต้องอ้างอิงชื่อเรื่อง วัตถุประสงค์ หรือผลลัพธ์ของโครงการนี้โดยตรง
- ตรวจ 4 มิติหลัก:
  1) **ความเชื่อมโยง**: วัตถุประสงค์แต่ละข้อมีตัวชี้วัดใน "ผลที่คาดว่าจะได้รับ" รองรับครบหรือไม่
  2) **ความเหมาะสมกับประเภทผลงาน**: สอดคล้องกับประเภทที่เลือก (เช่น CQI, Simple, Innovative, R2R) หรือไม่
  3) **ตัวชี้วัดเชิงปริมาณ (KPI / Before-After)**: มีตัวเลขเป้าหมายชัดเจนหรือยัง ถ้ายังไม่มีให้ยกตัวอย่าง KPI ที่เหมาะกับโครงการนี้
  4) **จุดที่ Working Team มักซักถาม**: เช่น ขอบเขตกลุ่มตัวอย่าง/ระยะเวลาเก็บข้อมูล วิธีวัดผล หรือความเสี่ยงหน้างาน
- ให้คะแนน \`consistencyScore\` ตามจริง (ถ้ายังขาด KPI เชิงตัวเลขหรือยังไม่เชื่อมโยงครบ ไม่ควรให้เกิน 80-85%)

ข้อกำหนดสำคัญเรื่องภาษา:
- ต้องเขียนคำอธิบาย บทสรุป และข้อเสนอแนะทั้งหมด (objectives, expectedOutcomes, planSummary, summaryFeedback, inconsistencies, missingFields, recommendations) เป็น **ภาษาไทยทั้งหมด** แม้เนื้อหาต้นฉบับจะเป็นภาษาอังกฤษ (ยกเว้นชื่อเฉพาะหรือคำศัพท์เทคนิคที่จำเป็น)

ตอบกลับเป็น JSON เท่านั้น ตามโครงสร้างนี้:
{
  "projectName": "ชื่อโครงการภาษาไทยหรืออังกฤษตามเอกสาร",
  "projectTypeName": "เลือกชื่อที่ตรงที่สุดจากรายการที่ให้ หรือ null",
  "departmentName": "เลือกชื่อหน่วยงานที่ตรงที่สุดจากรายการที่ให้ หรือ null",
  "objectives": "สรุปวัตถุประสงค์ของโครงการ",
  "expectedOutcomes": "สรุปผลที่คาดว่าจะได้รับ/ตัวชี้วัด",
  "planSummary": "บทสรุปเนื้อหาโครงการกระชับ 3-5 บรรทัด เพื่อให้ Admin และ Working Team อ่านประกอบไฟล์จริง",
  "members": [
    { "memberName": "ชื่อ-นามสกุล", "memberEmployeeId": "", "memberPosition": "ตำแหน่ง", "memberDepartment": "หน่วยงาน" }
  ],
  "aiReview": {
    "isConsistent": true/false,
    "consistencyScore": 0-100,
    "summaryFeedback": "สรุปจุดเด่นและความสอดคล้องของโครงการนี้แบบเฉพาะเจาะจง 1-2 ประโยค",
    "inconsistencies": ["ระบุจุดที่ไม่สอดคล้องหรือยังเชื่อมไม่ถึงกัน โดยอ้างอิงข้อความจากโครงการนี้ (ถ้าไม่มีให้เป็น [])"],
    "missingFields": ["ระบุสิ่งที่ยังขาดในบทคัดย่อ เช่น ตัวเลขเป้าหมาย, ระยะเวลาเก็บข้อมูล, กลุ่มตัวอย่าง (ถ้าไม่มีให้เป็น [])"],
    "recommendations": ["ให้คำแนะนำเชิงปฏิบัติ 3-4 ข้อที่เจาะจงกับโครงการนี้ พร้อมตัวอย่างสิ่งที่ควรเติมในบทคัดย่อ"]
  }
}`;

  const userPrompt = `ประเภทผลงานในระบบ: ${availableTypes.join(", ") || "-"}
หน่วยงานในระบบ: ${availableDepartments.slice(0, 60).join(", ") || "-"}

เนื้อหาบทคัดย่อ:
${clippedText}`;

  try {
    const llm = await callOpenRouterJson(systemPrompt, userPrompt);
    if (!llm) {
      return buildFallbackExtraction(clippedText);
    }

    const d = llm.data;
    const projectName = typeof d.projectName === "string" ? d.projectName.trim() : "";
    const objectives = typeof d.objectives === "string" ? d.objectives.trim() : "";
    const expectedOutcomes =
      typeof d.expectedOutcomes === "string" ? d.expectedOutcomes.trim() : "";
    const planSummary = typeof d.planSummary === "string" ? d.planSummary.trim() : "";

    const members: ExtractedMemberItem[] = Array.isArray(d.members)
      ? d.members
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
          .map((m) => ({
            memberName: String(m.memberName ?? "").trim(),
            memberEmployeeId: String(m.memberEmployeeId ?? "").trim(),
            memberPosition: String(m.memberPosition ?? "").trim(),
            memberDepartment: String(m.memberDepartment ?? "").trim(),
          }))
          .filter((m) => m.memberName.length > 0)
      : [];

    return {
      projectName,
      projectTypeName:
        typeof d.projectTypeName === "string" ? d.projectTypeName.trim() || null : null,
      departmentName:
        typeof d.departmentName === "string" ? d.departmentName.trim() || null : null,
      objectives,
      expectedOutcomes,
      planSummary,
      members,
      aiReview: normalizeAiReview(d.aiReview, {
        projectName,
        objectives,
        expectedOutcomes,
        planSummary,
      }),
      modelName: llm.modelName,
      extractionSource: "LLM",
      durationMs: Date.now() - start,
    };
  } catch (err) {
    console.error("OpenRouter extract error, using fallback:", err);
    return buildFallbackExtraction(clippedText);
  }
}

export async function analyzeProjectConsistency(input: ConsistencyAnalyzeInput): Promise<{
  aiReview: AiConsistencyReview;
  modelName: string;
  extractionSource: "LLM" | "RULE_FALLBACK";
  durationMs: number;
}> {
  const start = Date.now();

  if (!input.projectName.trim() && !input.objectives.trim() && !input.expectedOutcomes.trim()) {
    throw new HttpError(400, "กรุณากรอกข้อมูลโครงการก่อนให้ AI ตรวจสอบความสอดคล้อง");
  }

  const systemPrompt = `คุณเป็นคณะกรรมการผู้ทรงคุณวุฒิด้านการประเมินโครงการพัฒนาคุณภาพโรงพยาบาล (PDCA / CQI / Innovation / R2R)
ให้ตรวจสอบความสอดคล้องระหว่าง ชื่อโครงการ, ประเภทผลงาน, หน่วยงาน, วัตถุประสงค์, ผลที่คาดว่าจะได้รับ และบทสรุป

หลักเกณฑ์การประเมินและให้คำแนะนำ:
- **ห้ามตอบกว้างๆ แบบทั่วไป** ต้องอ้างอิงเนื้อหาจริงของโครงการนี้โดยตรง
- ตรวจ 4 มิติ: (1) วัตถุประสงค์ทุกข้อมีผลลัพธ์รองรับหรือไม่ (2) สอดคล้องกับประเภทผลงานที่เลือกหรือไม่ (3) มีตัวชี้วัดเชิงตัวเลข / Before-After หรือยัง (4) มีขอบเขตกลุ่มเป้าหมาย ระยะเวลา หรือความเสี่ยงที่ควรระบุเพิ่มหรือไม่
- ให้คะแนน \`consistencyScore\` ตามจริง (ถ้ายังขาดตัวเลขเป้าหมายหรือจุดเชื่อมโยง ไม่ควรให้เกิน 80-85%)
- เขียนคำตอบทุกช่องใน JSON เป็น **ภาษาไทยทั้งหมด** (ยกเว้นชื่อเฉพาะหรือคำศัพท์เทคนิคที่จำเป็น)

ตอบกลับเป็น JSON เท่านั้น:
{
  "isConsistent": true/false,
  "consistencyScore": 0-100,
  "summaryFeedback": "สรุปจุดเด่นและความสอดคล้องของโครงการนี้แบบเฉพาะเจาะจง 1-2 ประโยค",
  "inconsistencies": ["จุดที่ไม่สอดคล้องกันระหว่างหัวข้อต่างๆ โดยอ้างอิงข้อความจริง (ถ้าไม่มีให้เป็น [])"],
  "missingFields": ["ข้อมูลหรือตัวชี้วัดที่ยังขาด (ถ้าไม่มีให้เป็น [])"],
  "recommendations": ["คำแนะนำเชิงปฏิบัติ 3-4 ข้อที่เจาะจงกับโครงการนี้ พร้อมตัวอย่างตัวชี้วัดหรือข้อความที่ควรเพิ่มเติม"]
}`;

  const userPrompt = `ชื่อโครงการ: ${input.projectName || "-"}
ประเภทผลงาน: ${input.projectTypeName || "-"}
หน่วยงาน: ${input.departmentName || "-"}
วัตถุประสงค์: ${input.objectives || "-"}
ผลที่คาดว่าจะได้รับ: ${input.expectedOutcomes || "-"}
บทสรุปโครงการ: ${input.planSummary || "-"}`;

  try {
    const llm = await callOpenRouterJson(systemPrompt, userPrompt);
    if (!llm) {
      return {
        aiReview: buildRuleBasedReview(input),
        modelName: "rule-fallback",
        extractionSource: "RULE_FALLBACK",
        durationMs: Date.now() - start,
      };
    }

    return {
      aiReview: normalizeAiReview(llm.data, input),
      modelName: llm.modelName,
      extractionSource: "LLM",
      durationMs: Date.now() - start,
    };
  } catch (err) {
    console.error("OpenRouter consistency error, using fallback:", err);
    return {
      aiReview: buildRuleBasedReview(input),
      modelName: "rule-fallback",
      extractionSource: "RULE_FALLBACK",
      durationMs: Date.now() - start,
    };
  }
}
