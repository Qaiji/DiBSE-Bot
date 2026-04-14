export interface EventCreationResult {
  createdEventNames: string[];
  failedMeetings: Array<{
    meetingName: string;
    reason: string;
  }>;
}
