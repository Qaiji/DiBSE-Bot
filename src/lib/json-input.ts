import type { Attachment } from "discord.js";
import { z } from "zod";

import type { LectureImportPreview } from "../domain/lectures/types.js";
import { UserInputError } from "./errors.js";

const finalizedMeetingSchema = z.object({
  name: z.string().trim().min(1),
  openDate: z.string().trim().min(1),
  closeDate: z.string().trim().min(1),
  eventName: z.string().trim().min(1)
});

const lectureImportPreviewSchema = z.object({
  lectureName: z.string().trim().min(1),
  fullLectureName: z.string().trim().min(1),
  lectureLink: z.string().trim().min(1),
  meetings: z.array(finalizedMeetingSchema)
});

function stripCodeFences(value: string): string {
  const trimmed = value.trim();
  const fencedMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fencedMatch ? fencedMatch[1] : trimmed;
}

export async function resolveJsonInput(rawJson: string | null, attachment: Attachment | null): Promise<LectureImportPreview> {
  let source = rawJson?.trim() ?? "";

  if (!source) {
    if (!attachment) {
      throw new UserInputError("Provide either extracted JSON or an uploaded JSON file.");
    }

    const fileName = attachment.name?.toLowerCase() ?? "";
    const contentType = attachment.contentType?.toLowerCase() ?? "";

    if (!fileName.endsWith(".json") && !contentType.includes("json") && !contentType.includes("text")) {
      throw new UserInputError("The uploaded file must be a JSON file.");
    }

    const response = await fetch(attachment.url);
    if (!response.ok) {
      throw new UserInputError("Failed to download the uploaded JSON file.");
    }

    source = await response.text();
  }

  try {
    const parsed = JSON.parse(stripCodeFences(source));
    return lectureImportPreviewSchema.parse(parsed);
  } catch (error) {
    throw new UserInputError(
      error instanceof Error ? `Could not parse lecture import JSON: ${error.message}` : "Could not parse lecture import JSON."
    );
  }
}
