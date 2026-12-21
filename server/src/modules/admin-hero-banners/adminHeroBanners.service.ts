import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prisma from "../../config/prisma.js";
import { HttpError } from "../../utils/httpError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, "../../../uploads");
const HERO_BANNERS_DIR = path.join(UPLOADS_ROOT, "hero-banners");

const DATA_URL_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export interface CreateHeroBannerInput {
  title?: string;
  altText?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateHeroBannerInput {
  title?: string;
  altText?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

const BANNER_SELECT = {
  bannerId: true,
  title: true,
  altText: true,
  imageUrl: true,
  storageKey: true,
  sortOrder: true,
  isActive: true,
  updatedBy: true,
  createdAt: true,
  updatedAt: true,
  updatedByUser: {
    select: {
      userId: true,
      fullName: true,
    },
  },
} as const;

async function persistUploadedImageIfDataUrl(imageUrl: string): Promise<{
  imageUrl: string;
  storageKey: string | null;
}> {
  const match = DATA_URL_REGEX.exec(imageUrl);
  if (!match) {
    return { imageUrl, storageKey: null };
  }

  const rawExt = match[1].toLowerCase();
  const ext = rawExt === "jpeg" ? "jpg" : rawExt;
  const buffer = Buffer.from(match[2], "base64");

  if (buffer.length === 0) {
    throw new HttpError(400, "ไฟล์รูปภาพไม่ถูกต้อง");
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new HttpError(400, "ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB");
  }

  await fs.mkdir(HERO_BANNERS_DIR, { recursive: true });
  const filename = `banner-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const filePath = path.join(HERO_BANNERS_DIR, filename);
  await fs.writeFile(filePath, buffer);

  return {
    imageUrl: `/uploads/hero-banners/${filename}`,
    storageKey: `hero-banners/${filename}`,
  };
}

async function deleteStoredFile(storageKey: string | null | undefined): Promise<void> {
  if (!storageKey) return;
  const resolved = path.resolve(UPLOADS_ROOT, storageKey);
  if (!resolved.startsWith(UPLOADS_ROOT)) return;
  await fs.unlink(resolved).catch(() => {
    // Ignore if file already removed on disk
  });
}

export async function listAllHeroBanners() {
  return prisma.heroBanner.findMany({
    select: BANNER_SELECT,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function createHeroBanner(
  input: CreateHeroBannerInput,
  actorUserId: string
) {
  const title = (input.title ?? "").trim();
  const rawImageUrl = (input.imageUrl ?? "").trim();
  const altText = input.altText?.trim() || null;

  if (!title) {
    throw new HttpError(400, "กรุณาระบุชื่อรูปภาพ");
  }

  if (title.length > 255) {
    throw new HttpError(400, "ชื่อรูปภาพต้องไม่เกิน 255 ตัวอักษร");
  }

  if (!rawImageUrl) {
    throw new HttpError(400, "กรุณาเลือกรูปภาพหรือระบุ URL รูปภาพ");
  }

  const stored = await persistUploadedImageIfDataUrl(rawImageUrl);

  let sortOrder = input.sortOrder;
  if (sortOrder === undefined || !Number.isInteger(sortOrder)) {
    const aggregate = await prisma.heroBanner.aggregate({
      _max: { sortOrder: true },
    });
    sortOrder = (aggregate._max.sortOrder ?? 0) + 1;
  }

  return prisma.heroBanner.create({
    data: {
      title,
      altText,
      imageUrl: stored.imageUrl,
      storageKey: stored.storageKey,
      sortOrder,
      isActive: input.isActive ?? true,
      updatedBy: actorUserId,
    },
    select: BANNER_SELECT,
  });
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateHeroBanner(
  bannerId: string,
  input: UpdateHeroBannerInput,
  actorUserId: string
) {
  if (!UUID_REGEX.test(bannerId)) {
    throw new HttpError(404, "ไม่พบรูปภาพหน้าแรกในระบบ");
  }
  const existing = await prisma.heroBanner.findUnique({
    where: { bannerId },
  });

  if (!existing) {
    throw new HttpError(404, "ไม่พบรูปภาพหน้าแรกในระบบ");
  }

  const data: {
    title?: string;
    altText?: string | null;
    imageUrl?: string;
    storageKey?: string | null;
    sortOrder?: number;
    isActive?: boolean;
    updatedBy: string;
  } = {
    updatedBy: actorUserId,
  };

  if (input.title !== undefined) {
    const trimmed = input.title.trim();
    if (!trimmed) {
      throw new HttpError(400, "ชื่อรูปภาพต้องไม่เป็นค่าว่าง");
    }
    if (trimmed.length > 255) {
      throw new HttpError(400, "ชื่อรูปภาพต้องไม่เกิน 255 ตัวอักษร");
    }
    data.title = trimmed;
  }

  if (input.altText !== undefined) {
    data.altText = input.altText.trim() || null;
  }

  let oldStorageKeyToDelete: string | null = null;
  if (input.imageUrl !== undefined) {
    const trimmedUrl = input.imageUrl.trim();
    if (!trimmedUrl) {
      throw new HttpError(400, "URL รูปภาพต้องไม่เป็นค่าว่าง");
    }
    if (trimmedUrl !== existing.imageUrl) {
      const stored = await persistUploadedImageIfDataUrl(trimmedUrl);
      data.imageUrl = stored.imageUrl;
      data.storageKey = stored.storageKey;
      oldStorageKeyToDelete = existing.storageKey;
    }
  }

  if (input.sortOrder !== undefined) {
    if (!Number.isInteger(input.sortOrder) || input.sortOrder < 0) {
      throw new HttpError(400, "ลำดับการแสดงผลต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป");
    }
    data.sortOrder = input.sortOrder;
  }

  if (input.isActive !== undefined) {
    if (typeof input.isActive !== "boolean") {
      throw new HttpError(400, "สถานะการแสดงผลไม่ถูกต้อง");
    }
    data.isActive = input.isActive;
  }

  const updated = await prisma.heroBanner.update({
    where: { bannerId },
    data,
    select: BANNER_SELECT,
  });

  if (oldStorageKeyToDelete) {
    await deleteStoredFile(oldStorageKeyToDelete);
  }

  return updated;
}

export async function removeHeroBanner(bannerId: string) {
  if (!UUID_REGEX.test(bannerId)) {
    throw new HttpError(404, "ไม่พบรูปภาพหน้าแรกในระบบ");
  }
  const existing = await prisma.heroBanner.findUnique({
    where: { bannerId },
  });

  if (!existing) {
    throw new HttpError(404, "ไม่พบรูปภาพหน้าแรกในระบบ");
  }

  await prisma.heroBanner.delete({
    where: { bannerId },
  });

  await deleteStoredFile(existing.storageKey);

  return { bannerId };
}
