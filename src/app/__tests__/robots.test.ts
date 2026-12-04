import { afterEach, describe, expect, it, vi } from "vitest";

const mockGet = vi.hoisted(() => vi.fn());

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue({ get: mockGet }),
}));

import robots from "../robots";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("robots", () => {
  it("keeps staging out of search engines", async () => {
    mockGet.mockReturnValue("staging.mychesstour.com");
    expect(await robots()).toEqual({
      rules: { userAgent: "*", disallow: "/" },
    });
  });

  it("allows the whole launched site", async () => {
    mockGet.mockReturnValue("www.mychesstour.com");
    expect(await robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://www.mychesstour.com/sitemap.xml",
    });
  });

  it("allows only the coming-soon page in pre-launch mode", async () => {
    vi.stubEnv("PRE_LAUNCH", "true");
    mockGet.mockReturnValue("www.mychesstour.com");
    expect(await robots()).toEqual({
      rules: { userAgent: "*", allow: "/$", disallow: "/" },
    });
  });
});
