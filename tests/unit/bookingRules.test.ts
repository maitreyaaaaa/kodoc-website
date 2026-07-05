import { describe, expect, it } from "vitest";
import { getAvailableSlots } from "../../src/lib/bookingRules";

describe("booking slot rules", () => {
  it("returns available slots within the schedule and excludes taken times", () => {
    expect(
      getAvailableSlots({
        startTime: "09:00",
        endTime: "10:00",
        duration: 15,
        bufferTime: 0,
        takenTimes: ["09:15:00"],
      }),
    ).toEqual(["09:00", "09:30", "09:45"]);
  });

  it("honors buffer time between slots", () => {
    expect(
      getAvailableSlots({
        startTime: "09:00",
        endTime: "10:00",
        duration: 15,
        bufferTime: 15,
        takenTimes: [],
      }),
    ).toEqual(["09:00", "09:30"]);
  });
});

