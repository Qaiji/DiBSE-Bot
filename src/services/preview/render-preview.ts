import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from "discord.js";

import { sortMeetings } from "../imports/plan-events.js";
import type { StoredLectureImportPreview } from "../../domain/lectures/types.js";

function buildMeetingLines(preview: StoredLectureImportPreview): string[] {
  return sortMeetings(preview.meetings).map(
    (meeting) => `**${meeting.eventName}**\nOpen: ${meeting.openDate}\nClose: ${meeting.closeDate}`
  );
}

function chunkDescriptions(lines: string[], maxLength = 3500): string[] {
  const chunks: string[] = [];
  let current = "";

  for (const line of lines) {
    const candidate = current ? `${current}\n\n${line}` : line;
    if (candidate.length > maxLength && current) {
      chunks.push(current);
      current = line;
    } else {
      current = candidate;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

export function renderLectureImportPreview(preview: StoredLectureImportPreview) {
  const sortedMeetings = sortMeetings(preview.meetings);
  const descriptionChunks = chunkDescriptions(buildMeetingLines(preview));
  const sharedFields = [
    { name: "Lecture link", value: preview.lectureLink },
    { name: "Meetings", value: String(sortedMeetings.length) }
  ] as const;

  const embeds = descriptionChunks.map((description, index) =>
    new EmbedBuilder()
      .setTitle(index === 0 ? `Import preview: ${preview.lectureName}` : `Import preview: ${preview.lectureName} (${index + 1})`)
      .setDescription(description || "No meetings were extracted.")
      .addFields(sharedFields[0], sharedFields[1])
  );

  if (embeds.length === 0) {
    embeds.push(
      new EmbedBuilder()
        .setTitle(`Import preview: ${preview.lectureName}`)
        .setDescription("No meetings were extracted.")
        .addFields({ name: "Lecture link", value: preview.lectureLink }, { name: "Meetings", value: "0" })
    );
  }

  const buttons = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`import:approve:${preview.id}`)
      .setLabel("Approve")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`import:cancel:${preview.id}`)
      .setLabel("Cancel")
      .setStyle(ButtonStyle.Secondary)
  );

  return {
    embeds,
    components: [buttons]
  };
}
