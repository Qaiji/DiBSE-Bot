import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const envSchema = z.object({
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_CLIENT_SECRET: z.string().min(1),
  DISCORD_BOT_TOKEN: z.string().default(""),
  DISCORD_GUILD_ID: z.string().default(""),
  AUTHORIZED_ROLE_IDS: z.string().default(""),
  DEFAULT_TIMEZONE: z.string().default("Europe/Vienna"),
  PREVIEW_TTL_MINUTES: z.coerce.number().int().positive().default(15),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}

export const env = {
  ...parsed.data,
  AUTHORIZED_ROLE_IDS: parsed.data.AUTHORIZED_ROLE_IDS
    .split(",")
    .map((roleId) => roleId.trim())
    .filter(Boolean)
};

export function assertRuntimeEnv(): void {
  const missing = ["DISCORD_BOT_TOKEN", "DISCORD_GUILD_ID"].filter((key) => !env[key as "DISCORD_BOT_TOKEN" | "DISCORD_GUILD_ID"]);

  if (missing.length > 0) {
    throw new Error(`Missing required runtime environment variables: ${missing.join(", ")}`);
  }
}
