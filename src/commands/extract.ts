import {
  AttachmentBuilder,
  ChatInputCommandInteraction,
  SlashCommandBuilder
} from "discord.js";

import { extractMeetingsFromHtml } from "../services/extraction/extract-meetings.js";
import { finalizeLectureImport } from "../services/imports/finalize-import.js";
import { resolveHtmlInput } from "../lib/html-input.js";
import { isAuthorizedMember } from "../lib/discord.js";
import { UserInputError } from "../lib/errors.js";

export const extractCommand = {
  data: new SlashCommandBuilder()
    .setName("extract")
    .setDescription("Extract lecture meetings from HTML and prepare finalized import JSON.")
    .addStringOption((option) =>
      option
        .setName("lecture_name")
        .setDescription("Name of the lecture.")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("lecture_link")
        .setDescription("Link to the lecture.")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("full_lecture_name")
        .setDescription("Full lecture name for the event description.")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("html")
        .setDescription("Raw lecture HTML.")
        .setRequired(false)
    )
    .addAttachmentOption((option) =>
      option
        .setName("html_file")
        .setDescription("Uploaded HTML file.")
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
      const lectureName = interaction.options.getString("lecture_name", true).trim();
      const lectureLink = interaction.options.getString("lecture_link", true).trim();
      const fullLectureName = interaction.options.getString("full_lecture_name", true).trim();
      const rawHtml = interaction.options.getString("html");
      const attachment = interaction.options.getAttachment("html_file");
      const html = await resolveHtmlInput(rawHtml, attachment);
      const extraction = extractMeetingsFromHtml(html);

      try {
        new URL(lectureLink);
      } catch {
        throw new UserInputError("Lecture link must be a valid URL.");
      }

      const finalizedImport = finalizeLectureImport(lectureName, fullLectureName, lectureLink, extraction.data);
      const json = JSON.stringify(finalizedImport, null, 2);

      await interaction.reply({
        content: `Prepared ${finalizedImport.meetings.length} finalized meetings for ${lectureName}.\nIgnored missing open date: ${extraction.diagnostics.ignoredMissingOpenDate}\nIgnored missing close date: ${extraction.diagnostics.ignoredMissingCloseDate}\nIgnored empty rows: ${extraction.diagnostics.ignoredEmptyDates}\n\nUse the attached \`meetings.json\` file as the input for \`/import\`.`,
        files: [
          new AttachmentBuilder(Buffer.from(json, "utf-8"), {
            name: "meetings.json"
          })
        ],
        ephemeral: true
      });
    } catch (error) {
      const message = error instanceof UserInputError ? error.message : "Failed to extract meetings.";
      await interaction.reply({ content: message, ephemeral: true });
    }
  }
};
