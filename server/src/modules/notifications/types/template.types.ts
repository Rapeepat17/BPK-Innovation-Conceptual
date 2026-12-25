import type { TemplateVariant } from "../../../generated/prisma/index.js";

export interface EmailTemplateRenderInput {
  templateVariant: TemplateVariant;
  badgeLabel: string;
  recipientName: string;
  headline: string;
  projectName: string;
  projectCode: string;
  projectTypeName?: string | null;
  departmentName?: string | null;
  eventLabel: string;
  stageLabel?: string | null;
  actorName?: string | null;
  detailTitle?: string | null;
  detailMessage?: string | null;
  highlights?: Array<{ label: string; value: string }>;
  occurredAtIso: string;
  actionUrl: string;
  ctaLabel: string;
}

export interface RenderedEmailContent {
  html: string;
  text: string;
}

export interface VariantThemeConfig {
  accentColor: string;
  badgeBgColor: string;
  badgeTextColor: string;
  detailBorderColor: string;
  detailBgColor: string;
  buttonBgColor: string;
}
