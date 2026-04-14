import type { GuildMember } from "discord.js";

import { env } from "../config/env.js";

export function isAuthorizedMember(member: GuildMember | null): boolean {
  if (env.AUTHORIZED_ROLE_IDS.length === 0) {
    return true;
  }

  if (!member) {
    return false;
  }

  return env.AUTHORIZED_ROLE_IDS.some((roleId) => member.roles.cache.has(roleId));
}
