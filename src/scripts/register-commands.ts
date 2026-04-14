import { REST, Routes } from "discord.js";

import { assertRuntimeEnv, env } from "../config/env.js";
import { logger } from "../logger/index.js";
import { commands } from "../commands/index.js";

async function main() {
  assertRuntimeEnv();

  const rest = new REST({ version: "10" }).setToken(env.DISCORD_BOT_TOKEN);
  await rest.put(
    Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID),
    {
      body: commands.map((command) => command.data.toJSON())
    }
  );

  logger.info("Registered guild slash commands.");
}

main().catch((error) => {
  logger.error({ err: error }, "Failed to register slash commands.");
  process.exitCode = 1;
});
