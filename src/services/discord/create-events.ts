import {
  GuildScheduledEventEntityType,
  GuildScheduledEventPrivacyLevel,
  type Guild
} from "discord.js";

import type { EventCreationResult } from "../../domain/events/types.js";
import type { LectureImportPreview } from "../../domain/lectures/types.js";
import { sortMeetings } from "../imports/plan-events.js";

export async function createLectureEvents(guild: Guild, preview: LectureImportPreview): Promise<EventCreationResult> {
  const sortedMeetings = sortMeetings(preview.meetings);
  const result: EventCreationResult = {
    createdEventNames: [],
    failedMeetings: []
  };

  for (const meeting of sortedMeetings) {
    const eventName = meeting.eventName;

    try {
      await guild.scheduledEvents.create({
        name: eventName,
        scheduledStartTime: meeting.openDate,
        scheduledEndTime: meeting.closeDate,
        privacyLevel: GuildScheduledEventPrivacyLevel.GuildOnly,
        entityType: GuildScheduledEventEntityType.External,
        entityMetadata: {
          location: preview.lectureLink
        },
        description: preview.fullLectureName
      });

      result.createdEventNames.push(eventName);
    } catch (error) {
      result.failedMeetings.push({
        meetingName: meeting.name,
        reason: error instanceof Error ? error.message : "Unknown Discord API error"
      });
    }
  }

  return result;
}
