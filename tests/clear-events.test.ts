import { describe, expect, it, vi } from "vitest";

import { clearGuildScheduledEvents } from "../src/services/discord/clear-events.js";

describe("clearGuildScheduledEvents", () => {
  it("deletes every scheduled event in the guild", async () => {
    const deleteFirst = vi.fn().mockResolvedValue(undefined);
    const deleteSecond = vi.fn().mockResolvedValue(undefined);
    const fetch = vi.fn().mockResolvedValue(
      new Map([
        ["1", { id: "1", name: "Lecture A", delete: deleteFirst }],
        ["2", { id: "2", name: "Lecture B", delete: deleteSecond }]
      ])
    );

    const result = await clearGuildScheduledEvents({
      scheduledEvents: { fetch }
    } as never);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(deleteFirst).toHaveBeenCalledTimes(1);
    expect(deleteSecond).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      totalEvents: 2,
      deletedEvents: 2,
      failedEvents: []
    });
  });

  it("continues deleting remaining events when one delete fails", async () => {
    const deleteFirst = vi.fn().mockRejectedValue(new Error("Missing permissions"));
    const deleteSecond = vi.fn().mockResolvedValue(undefined);
    const fetch = vi.fn().mockResolvedValue(
      new Map([
        ["1", { id: "1", name: "Lecture A", delete: deleteFirst }],
        ["2", { id: "2", name: "Lecture B", delete: deleteSecond }]
      ])
    );

    const result = await clearGuildScheduledEvents({
      scheduledEvents: { fetch }
    } as never);

    expect(deleteFirst).toHaveBeenCalledTimes(1);
    expect(deleteSecond).toHaveBeenCalledTimes(1);
    expect(result.deletedEvents).toBe(1);
    expect(result.failedEvents).toEqual([
      {
        eventId: "1",
        eventName: "Lecture A",
        reason: "Missing permissions"
      }
    ]);
  });
});
