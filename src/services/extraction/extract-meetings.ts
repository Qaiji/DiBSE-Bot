import { load } from "cheerio";
import { DateTime } from "luxon";

import { env } from "../../config/env.js";
import type { ExtractionResult } from "../../domain/meetings/types.js";
import { UserInputError } from "../../lib/errors.js";

function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function parseDate(value: string): string | null {
  const normalizedValue = normalizeText(value);
  if (!normalizedValue) {
    return null;
  }

  const parsed = DateTime.fromFormat(normalizedValue, "dd.MM.yy, HH:mm", {
    zone: env.DEFAULT_TIMEZONE,
    locale: "de-AT"
  });

  if (!parsed.isValid) {
    throw new UserInputError(`Could not parse date "${normalizedValue}".`);
  }

  const adjusted =
    parsed.hour === 18 && parsed.minute === 0 && parsed.second === 0
      ? parsed.minus({ minutes: 15 })
      : parsed;

  return adjusted.toISO({ suppressMilliseconds: true });
}

export function extractMeetingsFromHtml(html: string): ExtractionResult {
  const $ = load(html);
  const table = $("#bbb_meeting_table");

  if (table.length === 0) {
    throw new UserInputError('Expected a table with id "bbb_meeting_table".');
  }

  const result: ExtractionResult = {
    data: { meetings: [] },
    diagnostics: {
      totalMeetingRows: 0,
      ignoredMissingOpenDate: 0,
      ignoredMissingCloseDate: 0,
      ignoredEmptyDates: 0
    }
  };

  table.find("tbody tr.meetingRow").each((_, row) => {
    result.diagnostics.totalMeetingRows += 1;

    const cells = $(row).find("td");
    if (cells.length < 3) {
      return;
    }

    const rawName = normalizeText($(cells[0]).text());
    const openDate = parseDate($(cells[1]).text());
    const closeDate = parseDate($(cells[2]).text());

    if (!openDate && !closeDate) {
      result.diagnostics.ignoredEmptyDates += 1;
      return;
    }

    if (!openDate) {
      result.diagnostics.ignoredMissingOpenDate += 1;
      return;
    }

    if (!closeDate) {
      result.diagnostics.ignoredMissingCloseDate += 1;
      return;
    }

    if (!rawName) {
      return;
    }

    result.data.meetings.push({
      name: rawName,
      openDate,
      closeDate
    });
  });

  return result;
}
