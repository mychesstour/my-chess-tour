import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { PaymentState } from "../../_lib/resolvePaymentState";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

import PaymentStatusView from "../PaymentStatusView";

function render(state: PaymentState) {
  return renderToStaticMarkup(
    <PaymentStatusView
      state={state}
      registration={{ id: "reg-1", fee_tier: "standard" } as never}
      tournamentSlug="kl-open"
    />,
  );
}

describe("PaymentStatusView", () => {
  it.each([
    ["confirmed", "Payment Successful"],
    ["failed", "Payment Not Completed"],
    ["pending", "Registration Submitted"],
    ["none", "No registration found"],
  ] as const)("titles the %s page with an h1", (state, title) => {
    expect(render(state)).toContain(`<h1 class="confirm-title">${title}</h1>`);
  });

  it.each(["confirmed", "failed", "pending"] as const)(
    "hides the %s icon from screen readers",
    (state) => {
      expect(render(state)).toMatch(
        /class="confirm-icon[^"]*" aria-hidden="true"/,
      );
    },
  );
});
