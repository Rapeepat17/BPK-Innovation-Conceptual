import type {
  EmailTemplateRenderInput,
  RenderedEmailContent,
  VariantThemeConfig,
} from "../../types/template.types.js";
import { renderOutlookBaseEmail } from "../layouts/outlookBaseLayout.js";

const NEW_ASSIGNMENT_THEME: VariantThemeConfig = {
  accentColor: "#142B49",
  badgeBgColor: "#EAF0F6",
  badgeTextColor: "#142B49",
  detailBorderColor: "#CBD5E1",
  detailBgColor: "#F8FAFC",
  buttonBgColor: "#142B49",
};

export function renderNewAssignmentTemplate(
  input: EmailTemplateRenderInput
): RenderedEmailContent {
  return renderOutlookBaseEmail(input, NEW_ASSIGNMENT_THEME);
}
