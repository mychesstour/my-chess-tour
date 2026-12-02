// @vitest-environment jsdom
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

import PaymentInProgress from "../PaymentInProgress";

afterEach(cleanup);

describe("PaymentInProgress", () => {
  it("is titled with an h1 and says Continue Payment opens CHIP", () => {
    render(
      <PaymentInProgress
        tournamentSlug="kl-open"
        feeTier="standard"
        grossCents={3150}
        checkoutUrl="https://gate.chip-in.asia/p/abc/"
        unlockAt={new Date(Date.now() + 5 * 60 * 1000).toISOString()}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Payment in Progress" }),
    ).toBeDefined();
    const link = screen.getByRole("link", { name: "Continue Payment" });
    const note = document.getElementById(
      link.getAttribute("aria-describedby")!,
    );
    expect(note?.textContent).toMatch(/This opens CHIP, our payment provider/);
  });
});
