import type { Request, Response, NextFunction } from "express";
import { recordAuditLog } from "../../utils/auditLog.js";
import {
  createHeroBanner,
  listAllHeroBanners,
  removeHeroBanner,
  updateHeroBanner,
  type CreateHeroBannerInput,
  type UpdateHeroBannerInput,
} from "./adminHeroBanners.service.js";

export async function getHeroBanners(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listAllHeroBanners();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postHeroBanner(
  req: Request<unknown, unknown, CreateHeroBannerInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await createHeroBanner(req.body, req.user!.userId);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "CREATE",
      category: "ADMIN",
      subType: "ADMIN_CREATE_BANNER",
      entityType: "HERO_BANNER",
      entityId: data.bannerId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `เพิ่มรูปภาพหน้าแรก: ${data.title}`,
    });
    res.status(201).json({
      success: true,
      data,
      message: "เพิ่มรูปภาพหน้าแรกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function patchHeroBanner(
  req: Request<{ bannerId: string }, unknown, UpdateHeroBannerInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await updateHeroBanner(
      req.params.bannerId,
      req.body,
      req.user!.userId
    );
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "UPDATE",
      category: "ADMIN",
      subType: "ADMIN_UPDATE_BANNER",
      entityType: "HERO_BANNER",
      entityId: data.bannerId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `อัปเดตรูปภาพหน้าแรก: ${data.title}`,
    });
    res.json({
      success: true,
      data,
      message: "อัปเดตรูปภาพหน้าแรกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteHeroBanner(
  req: Request<{ bannerId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await removeHeroBanner(req.params.bannerId);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "DELETE",
      category: "ADMIN",
      subType: "ADMIN_DELETE_BANNER",
      entityType: "HERO_BANNER",
      entityId: req.params.bannerId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `ลบรูปภาพหน้าแรก (ID: ${req.params.bannerId})`,
    });
    res.json({
      success: true,
      data,
      message: "ลบรูปภาพหน้าแรกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
