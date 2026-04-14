import type { LectureImportPreview } from "../../domain/lectures/types.js";
import type { ExtractedMeetingList, FinalizedMeeting } from "../../domain/meetings/types.js";
import { buildEventName, sortMeetings } from "./plan-events.js";

export function finalizeLectureImport(
  lectureName: string,
  fullLectureName: string,
  lectureLink: string,
  extracted: ExtractedMeetingList
): LectureImportPreview {
  const finalizedMeetings: FinalizedMeeting[] = extracted.meetings.map((meeting) => ({
    ...meeting,
    eventName: buildEventName(lectureName, meeting.name)
  }));

  return {
    lectureName,
    fullLectureName,
    lectureLink,
    meetings: sortMeetings(finalizedMeetings)
  };
}
