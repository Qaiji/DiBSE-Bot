import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

import { createPreview } from "../services/preview/preview-store.js";
import { renderLectureImportPreview } from "../services/preview/render-preview.js";
import { resolveJsonInput } from "../lib/json-input.js";
import { isAuthorizedMember } from "../lib/discord.js";
import { UserInputError } from "../lib/errors.js";

export const importCommand = {
  data: new SlashCommandBuilder()
    .setName("import")
    .setDescription("Preview a finalized lecture import JSON and create Discord events after approval.")
    .addStringOption((option) =>
      option
        .setName("meetings_json")
        .setDescription("Finalized JSON output from /extract.")
        .setRequired(false)
    )
    .addAttachmentOption((option) =>
      option
        .setName("meetings_file")
        .setDescription("Uploaded finalized JSON file from /extract.")
        .setRequired(false)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.inCachedGuild()) {
      await interaction.reply({ content: "This command can only be used inside a server.", ephemeral: true });
      return;
    }

    if (!isAuthorizedMember(interaction.member)) {
      await interaction.reply({ content: "You are not allowed to use this command.", ephemeral: true });
      return;
    }

    try {
      const rawJson = interaction.options.getString("meetings_json");
      const attachment = interaction.options.getAttachment("meetings_file");
      const importPayload = await resolveJsonInput(rawJson, attachment);

      try {
        new URL(importPayload.lectureLink);
      } catch {
        throw new UserInputError("Lecture link in the import JSON must be a valid URL.");
      }

      if (importPayload.meetings.length === 0) {
        throw new UserInputError("No eligible meetings were found. Meetings without open or close dates are ignored.");
      }

      const preview = createPreview(importPayload, interaction.user.id);

      await interaction.reply({
        ...renderLectureImportPreview(preview),
        ephemeral: true
      });
    } catch (error) {
      const message = error instanceof UserInputError ? error.message : "Failed to create lecture import preview.";
      await interaction.reply({ content: message, ephemeral: true });
    }
  }
};
