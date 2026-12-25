import type {
  EmailTemplateRenderInput,
  RenderedEmailContent,
  VariantThemeConfig,
} from "../../types/template.types.js";
import { renderOutlookBaseEmail } from "../layouts/outlookBaseLayout.js";

const ACTION_REQUIRED_THEME: VariantThemeConfig = {
  accentColor: "#C62845",
  badgeBgColor: "#FCECEF",
  badgeTextColor: "#C62845",
  detailBorderColor: "#F5C2CB",
  detailBgColor: "#FFF5F7",
  buttonBgColor: "#C62845",
};

export function renderActionRequiredTemplate(
  input: EmailTemplateRenderInput
): RenderedEmailContent {
  return renderOutlookBaseEmail(input, ACTION_REQUIRED_THEME);
}
