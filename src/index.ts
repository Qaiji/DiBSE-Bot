import { Client, Events, GatewayIntentBits } from "discord.js";

import { assertRuntimeEnv, env } from "./config/env.js";
import { logger } from "./logger/index.js";
import { commands } from "./commands/index.js";
import { handleImportButton } from "./interactions/buttons/handle-import-button.js";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

assertRuntimeEnv();

client.once(Events.ClientReady, (readyClient) => {
  logger.info({ user: readyClient.user.tag }, "Bot connected.");
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = commands.find((entry) => entry.data.name === interaction.commandName);
      if (!command) {
        return;
      }

      await command.execute(interaction);
      return;
    }

    if (interaction.isButton()) {
      const handled = await handleImportButton(interaction);
      if (!handled) {
        await interaction.reply({
          content: "Unknown button interaction.",
          ephemeral: true
        });
      }
    }
  } catch (error) {
    logger.error({ err: error, interactionId: interaction.id }, "Interaction handling failed.");

    if (interaction.isRepliable()) {
      const payload = {
        content: "Something went wrong while handling that interaction.",
        ephemeral: true
      };

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload);
      } else {
        await interaction.reply(payload);
      }
    }
  }
});

client.login(env.DISCORD_BOT_TOKEN).catch((error) => {
  logger.error({ err: error }, "Failed to log in to Discord.");
  process.exitCode = 1;
});
