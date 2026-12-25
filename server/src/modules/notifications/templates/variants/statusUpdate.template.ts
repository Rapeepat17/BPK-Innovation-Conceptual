import type {
  EmailTemplateRenderInput,
  RenderedEmailContent,
  VariantThemeConfig,
} from "../../types/template.types.js";
import { renderOutlookBaseEmail } from "../layouts/outlookBaseLayout.js";

const STATUS_UPDATE_THEME: VariantThemeConfig = {
  accentColor: "#0F766E",
  badgeBgColor: "#CCFBF1",
  badgeTextColor: "#115E59",
  detailBorderColor: "#99F6E4",
  detailBgColor: "#F0FDFA",
  buttonBgColor: "#0F766E",
};

export function renderStatusUpdateTemplate(
  input: EmailTemplateRenderInput
): RenderedEmailContent {
  return renderOutlookBaseEmail(input, STATUS_UPDATE_THEME);
}
