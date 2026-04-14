import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

import { isAuthorizedMember } from "../lib/discord.js";
import { clearGuildScheduledEvents } from "../services/discord/clear-events.js";

export const clearCommand = {
  data: new SlashCommandBuilder()
    .setName("clear")
    .setDescription("Delete all scheduled events in this server."),
  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.inCachedGuild()) {
      await interaction.reply({ content: "This command can only be used inside a server.", ephemeral: true });
      return;
    }

    if (!isAuthorizedMember(interaction.member)) {
      await interaction.reply({ content: "You are not allowed to use this command.", ephemeral: true });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const result = await clearGuildScheduledEvents(interaction.guild);
    const lines = [
      `Cleared ${result.deletedEvents} scheduled event${result.deletedEvents === 1 ? "" : "s"} from this server.`
    ];

    if (result.totalEvents !== result.deletedEvents) {
      lines.push(`Failed to delete ${result.totalEvents - result.deletedEvents} scheduled event${result.totalEvents - result.deletedEvents === 1 ? "" : "s"}.`);
    }

    if (result.failedEvents.length > 0) {
      lines.push(
        result.failedEvents
          .map((failure) => `- ${failure.eventName} (${failure.eventId}): ${failure.reason}`)
          .join("\n")
      );
    }

    await interaction.editReply({
      content: lines.join("\n\n")
    });
  }
};
