import type { FinalizedMeeting } from "../meetings/types.js";

export interface LectureImportPreview {
  lectureName: string;
  fullLectureName: string;
  lectureLink: string;
  meetings: FinalizedMeeting[];
}

export interface StoredLectureImportPreview extends LectureImportPreview {
  id: string;
  createdByUserId: string;
  createdAt: number;
  expiresAt: number;
}
