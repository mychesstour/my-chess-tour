import { afterEach, describe, expect, it, vi } from "vitest";
import { isOpenDuringPreLaunch, isPreLaunch } from "../pre-launch";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("isPreLaunch", () => {
  it.each([
    ["true", true],
    ["", false],
    ["false", false],
    ["TRUE", false],
    ["1", false],
  ])("PRE_LAUNCH=%j → %s", (value, expected) => {
    vi.stubEnv("PRE_LAUNCH", value);
    expect(isPreLaunch()).toBe(expected);
  });

  it("is off when PRE_LAUNCH is unset", () => {
    vi.stubEnv("PRE_LAUNCH", undefined);
    expect(isPreLaunch()).toBe(false);
  });
});

describe("isOpenDuringPreLaunch", () => {
  it.each([
    "/robots.txt",
    "/api/v1/webhooks/chip",
    "/api/v1/webhooks/github",
    "/api/v1/cron/guardianships",
  ])("keeps %s open", (path) => {
    expect(isOpenDuringPreLaunch(path)).toBe(true);
  });

  it.each([
    "/",
    "/coming-soon",
    "/tournaments",
    "/api/v1/tournaments",
    "/api/v1/webhooksx",
    "/robots.txt/extra",
  ])("closes %s", (path) => {
    expect(isOpenDuringPreLaunch(path)).toBe(false);
  });
});
