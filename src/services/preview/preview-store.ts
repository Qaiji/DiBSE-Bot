import { randomUUID } from "node:crypto";

import { env } from "../../config/env.js";
import type { LectureImportPreview, StoredLectureImportPreview } from "../../domain/lectures/types.js";

const previews = new Map<string, StoredLectureImportPreview>();

function cleanupExpiredPreviews(): void {
  const now = Date.now();
  for (const [id, preview] of previews.entries()) {
    if (preview.expiresAt <= now) {
      previews.delete(id);
    }
  }
}

export function createPreview(preview: LectureImportPreview, createdByUserId: string): StoredLectureImportPreview {
  cleanupExpiredPreviews();

  const createdAt = Date.now();
  const storedPreview: StoredLectureImportPreview = {
    ...preview,
    id: randomUUID(),
    createdAt,
    createdByUserId,
    expiresAt: createdAt + env.PREVIEW_TTL_MINUTES * 60_000
  };

  previews.set(storedPreview.id, storedPreview);
  return storedPreview;
}

export function getPreview(previewId: string): StoredLectureImportPreview | null {
  cleanupExpiredPreviews();
  return previews.get(previewId) ?? null;
}

export function deletePreview(previewId: string): void {
  previews.delete(previewId);
}
