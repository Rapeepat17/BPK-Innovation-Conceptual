import { buildAbsoluteEmailActionUrl } from "../links/linkBuilder.js";
import type { StoredEmailPayloadSnapshot } from "../types/notification.types.js";
import type {
  EmailTemplateRenderInput,
  RenderedEmailContent,
} from "../types/template.types.js";
import { renderActionRequiredTemplate } from "./variants/actionRequired.template.js";
import { renderNewAssignmentTemplate } from "./variants/newAssignment.template.js";
import { renderResultAnnouncementTemplate } from "./variants/resultAnnouncement.template.js";
import { renderStatusUpdateTemplate } from "./variants/statusUpdate.template.js";

export function renderEmailTemplate(
  input: EmailTemplateRenderInput
): RenderedEmailContent {
  switch (input.templateVariant) {
    case "NEW_ASSIGNMENT":
      return renderNewAssignmentTemplate(input);
    case "ACTION_REQUIRED":
      return renderActionRequiredTemplate(input);
    case "RESULT_ANNOUNCEMENT":
      return renderResultAnnouncementTemplate(input);
    case "STATUS_UPDATE":
    default:
      return renderStatusUpdateTemplate(input);
  }
}

export function renderEmailFromStoredSnapshot(
  snapshot: StoredEmailPayloadSnapshot
): RenderedEmailContent {
  return renderEmailTemplate({
    ...snapshot,
    actionUrl: buildAbsoluteEmailActionUrl(snapshot.targetPath),
  });
}
