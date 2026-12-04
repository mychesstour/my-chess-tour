import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSearch = vi.hoisted(() => vi.fn());

vi.mock("@octokit/rest", () => ({
  Octokit: vi.fn(function () {
    return { rest: { search: { issuesAndPullRequests: mockSearch } } };
  }),
}));

vi.mock("next/cache", () => ({
  unstable_cache: <T>(fn: T) => fn,
}));

import { getIssueProgress, loadIssueProgress } from "../issue-progress";
import { REPO } from "../repo";

function mockCounts(closed: number, total: number) {
  mockSearch.mockImplementation(async ({ q }: { q: string }) => ({
    data: { total_count: q.includes("state:closed") ? closed : total },
  }));
}

describe("getIssueProgress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    [3, 10, 30],
    [10, 10, 100],
    [1, 3, 33],
    [0, 0, 0],
  ])("%i of %i closed → %i%%", async (closed, total, expected) => {
    mockCounts(closed, total);
    expect(await getIssueProgress()).toBe(expected);
  });

  it("counts only issues of this repository", async () => {
    mockCounts(0, 0);
    await getIssueProgress();
    const queries = mockSearch.mock.calls.map(([args]) => args.q);
    expect(queries).toHaveLength(2);
    for (const q of queries) {
      expect(q).toContain(`repo:${REPO.owner}/${REPO.repo}`);
      expect(q).toContain("type:issue");
    }
    expect(queries.filter((q) => q.includes("state:closed"))).toHaveLength(1);
  });
});

describe("loadIssueProgress", () => {
  it("returns null and logs when GitHub fails", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockSearch.mockRejectedValue(new Error("rate limited"));
    expect(await loadIssueProgress()).toBeNull();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
