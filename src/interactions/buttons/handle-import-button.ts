import type { ButtonInteraction } from "discord.js";

import { createLectureEvents } from "../../services/discord/create-events.js";
import { deletePreview, getPreview } from "../../services/preview/preview-store.js";

function parseCustomId(customId: string): { action: "approve" | "cancel"; previewId: string } | null {
  const match = /^import:(approve|cancel):(.+)$/.exec(customId);
  if (!match) {
    return null;
  }

  return {
    action: match[1] as "approve" | "cancel",
    previewId: match[2]
  };
}

export async function handleImportButton(interaction: ButtonInteraction): Promise<boolean> {
  const parsed = parseCustomId(interaction.customId);
  if (!parsed) {
    return false;
  }

  const preview = getPreview(parsed.previewId);
  if (!preview) {
    await interaction.reply({
      content: "This import preview has expired.",
      ephemeral: true
    });
    return true;
  }

  if (interaction.user.id !== preview.createdByUserId) {
    await interaction.reply({
      content: "Only the user who started this import can approve or cancel it.",
      ephemeral: true
    });
    return true;
  }

  if (parsed.action === "cancel") {
    deletePreview(preview.id);
    await interaction.update({
      content: "Import cancelled. No events were created.",
      embeds: [],
      components: []
    });
    return true;
  }

  if (!interaction.inCachedGuild()) {
    await interaction.reply({
      content: "This action must be completed inside a server.",
      ephemeral: true
    });
    return true;
  }

  await interaction.deferUpdate();

  const result = await createLectureEvents(interaction.guild, preview);
  deletePreview(preview.id);

  const lines = [
    `Created ${result.createdEventNames.length} events for ${preview.lectureName}.`
  ];

  if (result.createdEventNames.length > 0) {
    lines.push(result.createdEventNames.map((name) => `- ${name}`).join("\n"));
  }

  if (result.failedMeetings.length > 0) {
    lines.push("Failures:");
    lines.push(result.failedMeetings.map((failure) => `- ${failure.meetingName}: ${failure.reason}`).join("\n"));
  }

  await interaction.editReply({
    content: lines.join("\n\n"),
    embeds: [],
    components: []
  });

  return true;
}
