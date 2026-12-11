import type { Request, Response, NextFunction } from "express";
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
    res.json({
      success: true,
      data,
      message: "ลบรูปภาพหน้าแรกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
