import { DateTime } from "luxon";

import { env } from "../../config/env.js";
import type { FinalizedMeeting } from "../../domain/meetings/types.js";

export function sortMeetings(meetings: FinalizedMeeting[]): FinalizedMeeting[] {
  return [...meetings].sort((left, right) => {
    const leftValue = DateTime.fromISO(left.openDate, { zone: env.DEFAULT_TIMEZONE }).toMillis();
    const rightValue = DateTime.fromISO(right.openDate, { zone: env.DEFAULT_TIMEZONE }).toMillis();
    return leftValue - rightValue;
  });
}

export function buildEventName(lectureName: string, meetingName: string): string {
  return `${lectureName} | ${meetingName}`;
}
