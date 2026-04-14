import type { ChatInputCommandInteraction } from "discord.js";

import { clearCommand } from "./clear.js";
import { extractCommand } from "./extract.js";
import { importCommand } from "./import.js";

export interface CommandDefinition {
  data: {
    name: string;
    toJSON: () => unknown;
  };
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export const commands: CommandDefinition[] = [extractCommand, importCommand, clearCommand];
