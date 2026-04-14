export interface ExtractedMeeting {
  name: string;
  openDate: string;
  closeDate: string;
}

export interface ExtractedMeetingList {
  meetings: ExtractedMeeting[];
}

export interface FinalizedMeeting extends ExtractedMeeting {
  eventName: string;
}

export interface ExtractionDiagnostics {
  totalMeetingRows: number;
  ignoredMissingOpenDate: number;
  ignoredMissingCloseDate: number;
  ignoredEmptyDates: number;
}

export interface ExtractionResult {
  data: ExtractedMeetingList;
  diagnostics: ExtractionDiagnostics;
}
