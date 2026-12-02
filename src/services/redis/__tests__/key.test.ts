import { afterEach, describe, expect, it, vi } from "vitest";
import { redisKey } from "../key";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("redisKey", () => {
  it("prefixes the parts with the environment", () => {
    expect(redisKey("ratelimit", "signup", "ip", "1.2.3.4")).toBe(
      "development:ratelimit:signup:ip:1.2.3.4",
    );
  });

  it.each(["development", "staging", "production"])(
    "namespaces keys under %s",
    async (value) => {
      vi.stubEnv("NEXT_PUBLIC_ENVIRONMENT", value);
      vi.resetModules();

      const { redisKey: key } = await import("../key");
      expect(key("verify", "a@b.com")).toBe(`${value}:verify:a@b.com`);
    },
  );

  it.each([undefined, "", "test", "Production"])(
    "refuses to load when NEXT_PUBLIC_ENVIRONMENT is %j",
    async (value) => {
      vi.stubEnv("NEXT_PUBLIC_ENVIRONMENT", value);
      vi.resetModules();

      await expect(import("../key")).rejects.toThrow(
        /NEXT_PUBLIC_ENVIRONMENT must be one of/,
      );
    },
  );
});
