import type { Guild } from "discord.js";

export interface ClearScheduledEventsResult {
  totalEvents: number;
  deletedEvents: number;
  failedEvents: Array<{
    eventId: string;
    eventName: string;
    reason: string;
  }>;
}

export async function clearGuildScheduledEvents(guild: Guild): Promise<ClearScheduledEventsResult> {
  const scheduledEvents = await guild.scheduledEvents.fetch();
  const result: ClearScheduledEventsResult = {
    totalEvents: scheduledEvents.size,
    deletedEvents: 0,
    failedEvents: []
  };

  for (const event of scheduledEvents.values()) {
    try {
      await event.delete();
      result.deletedEvents += 1;
    } catch (error) {
      result.failedEvents.push({
        eventId: event.id,
        eventName: event.name,
        reason: error instanceof Error ? error.message : "Unknown Discord API error"
      });
    }
  }

  return result;
}
