import type { Attachment } from "discord.js";

import { UserInputError } from "./errors.js";

export async function resolveHtmlInput(rawHtml: string | null, attachment: Attachment | null): Promise<string> {
  if (rawHtml?.trim()) {
    return rawHtml;
  }

  if (!attachment) {
    throw new UserInputError("Provide either raw HTML or an uploaded HTML file.");
  }

  const fileName = attachment.name?.toLowerCase() ?? "";
  const contentType = attachment.contentType?.toLowerCase() ?? "";

  if (!fileName.endsWith(".html") && !contentType.includes("html") && !contentType.includes("text")) {
    throw new UserInputError("The uploaded file must be an HTML file.");
  }

  const response = await fetch(attachment.url);
  if (!response.ok) {
    throw new UserInputError("Failed to download the uploaded HTML file.");
  }

  return response.text();
}
