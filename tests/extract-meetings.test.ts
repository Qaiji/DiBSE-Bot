import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { extractMeetingsFromHtml } from "../src/services/extraction/extract-meetings.js";
import { finalizeLectureImport } from "../src/services/imports/finalize-import.js";

const exampleHtml = readFileSync(resolve("specs", "example-table.html"), "utf-8");
const lectureName = "SS 2026 Software Engineering II";
const fullLectureName = "SS 2026 Software Engineering II (SE2) - Full Course Title";
const lectureLink = "https://sakai.mci4me.at/portal/site/Course-ID-SLVA-48964/tool/c4f92dc3-ebd2-4ece-b43f-475b38fc996d";

describe("extractMeetingsFromHtml", () => {
  it("extracts meetings with both open and close dates", () => {
    const result = extractMeetingsFromHtml(exampleHtml);

    expect(result.data.meetings).toHaveLength(11);
    expect(result.diagnostics.ignoredMissingOpenDate).toBe(2);
    expect(result.diagnostics.ignoredMissingCloseDate).toBe(0);
    expect(result.diagnostics.ignoredEmptyDates).toBe(1);

    expect(result.data.meetings[0]).toEqual({
      name: "Online Lecture 2_Date",
      openDate: "2026-04-15T17:45:00+02:00",
      closeDate: "2026-04-15T20:30:00+02:00"
    });

    expect(result.data.meetings[1]?.openDate).toBe("2026-04-21T17:45:00+02:00");
  });

  it("finalizes the extracted JSON payload for import", () => {
    const result = extractMeetingsFromHtml(exampleHtml);
    const finalized = finalizeLectureImport(lectureName, fullLectureName, lectureLink, result.data);

    expect(finalized.lectureName).toBe(lectureName);
    expect(finalized.fullLectureName).toBe(fullLectureName);
    expect(finalized.lectureLink).toBe(lectureLink);
    expect(finalized.meetings).toHaveLength(11);

    for (const meeting of finalized.meetings) {
      expect(meeting.eventName).toBe(`${lectureName} | ${meeting.name}`);
    }

    expect(finalized.meetings[0]).toEqual({
      name: "Online Lecture 2_Date",
      openDate: "2026-04-15T17:45:00+02:00",
      closeDate: "2026-04-15T20:30:00+02:00",
      eventName: "SS 2026 Software Engineering II | Online Lecture 2_Date"
    });

    expect(finalized.meetings[finalized.meetings.length - 1].eventName).toBe(
      "SS 2026 Software Engineering II | Online Lecture x 12_Date"
    );
  });
});
