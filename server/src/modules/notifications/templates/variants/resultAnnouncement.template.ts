import type {
  EmailTemplateRenderInput,
  RenderedEmailContent,
  VariantThemeConfig,
} from "../../types/template.types.js";
import { renderOutlookBaseEmail } from "../layouts/outlookBaseLayout.js";

const RESULT_ANNOUNCEMENT_THEME: VariantThemeConfig = {
  accentColor: "#B45309",
  badgeBgColor: "#FEF3C7",
  badgeTextColor: "#92400E",
  detailBorderColor: "#FDE68A",
  detailBgColor: "#FFFBEB",
  buttonBgColor: "#142B49",
};

export function renderResultAnnouncementTemplate(
  input: EmailTemplateRenderInput
): RenderedEmailContent {
  return renderOutlookBaseEmail(input, RESULT_ANNOUNCEMENT_THEME);
}
