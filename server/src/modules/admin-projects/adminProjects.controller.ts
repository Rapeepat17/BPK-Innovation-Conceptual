import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../../utils/httpError.js";
import {
  buildPaginationMeta,
  parsePaginationQuery,
} from "../../utils/pagination.js";
import {
  assignWorkingTeamAndForward,
  changeAdminProjectOwner,
  closeAdminProject,
  getAdminProjectDetail,
  listAdminProjects,
  listEligibleProjectOwners,
  listWorkingTeamCandidates,
  returnProjectForRevision,
} from "./adminProjects.service.js";

export async function getAdminProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pagination = parsePaginationQuery(req.query);
    const { items, total } = await listAdminProjects(pagination);
    res.json({
      success: true,
      data: items,
      ...(pagination.enabled
        ? { pagination: buildPaginationMeta(total, pagination.page, pagination.limit) }
        : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminProjectById(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getAdminProjectDetail(String(req.params.projectId ?? ""));
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminProjectEligibleOwners(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listEligibleProjectOwners(
      String(req.params.projectId ?? "")
    );
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getWorkingTeamCandidates(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listWorkingTeamCandidates();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function postAssignWorkingTeam(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    const body = req.body as { workingTeamIds?: unknown; note?: unknown };
    const workingTeamIds = Array.isArray(body.workingTeamIds)
      ? body.workingTeamIds.map((id) => String(id))
      : [];

    const data = await assignWorkingTeamAndForward(
      String(req.params.projectId ?? ""),
      workingTeamIds,
      req.user.userId,
      typeof body.note === "string" ? body.note : undefined
    );

    res.json({
      success: true,
      data,
      message: "มอบหมาย Working Team และส่งต่อโครงการสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function postReturnProjectRevision(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    const body = req.body as { note?: unknown };
    const data = await returnProjectForRevision(
      String(req.params.projectId ?? ""),
      req.user.userId,
      typeof body.note === "string" ? body.note : ""
    );

    res.json({
      success: true,
      data,
      message: "ส่งกลับให้ผู้ดำเนินโครงการแก้ไขเรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}

export async function postCloseAdminProject(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    const body = req.body as {
      note?: unknown;
      projectTypeId?: unknown;
      recommendedContests?: unknown;
    };
    const parsedTypeId = Number(body.projectTypeId);
    const projectTypeId =
      Number.isInteger(parsedTypeId) && parsedTypeId > 0
        ? parsedTypeId
        : undefined;

    const recommendedContests = Array.isArray(body.recommendedContests)
      ? Array.from(
          new Set(
            body.recommendedContests
              .filter((item): item is string => typeof item === "string")
              .map((item) => item.trim())
              .filter(Boolean)
          )
        )
      : undefined;

    const data = await closeAdminProject(
      String(req.params.projectId ?? ""),
      req.user.userId,
      typeof body.note === "string" ? body.note : undefined,
      projectTypeId,
      recommendedContests
    );

    res.json({
      success: true,
      data,
      message: "ปิดโครงการเรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}

export async function patchAdminProjectOwner(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }

    const body = req.body as { ownerId?: unknown; reason?: unknown };
    const data = await changeAdminProjectOwner(
      String(req.params.projectId ?? ""),
      String(body.ownerId ?? ""),
      req.user.userId,
      typeof body.reason === "string" ? body.reason : undefined
    );

    res.json({
      success: true,
      data,
      message: "เปลี่ยนผู้ดำเนินโครงการสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

