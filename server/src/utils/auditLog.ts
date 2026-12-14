import type { ActorRole, AuditAction, AuditCategory, Prisma } from "../generated/prisma/client.js";
import prisma from "../config/prisma.js";

export interface RecordAuditLogParams {
  userId?: string | null;
  action: AuditAction;
  category: AuditCategory;
  subType?: string | null;
  entityType: string;
  entityId: string;
  actorName: string;
  actorRole: ActorRole;
  description?: string | null;
}

type AuditLogClient = Prisma.TransactionClient | typeof prisma;

export async function recordAuditLog(
  params: RecordAuditLogParams,
  client: AuditLogClient = prisma
): Promise<void> {
  await client.auditLog.create({
    data: {
      userId: params.userId ?? null,
      action: params.action,
      category: params.category,
      subType: params.subType ?? null,
      entityType: params.entityType,
      entityId: params.entityId,
      actorNameSnapshot: params.actorName,
      actorRole: params.actorRole,
      description: params.description ?? null,
    },
  });
}
