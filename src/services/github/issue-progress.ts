import { Octokit } from "@octokit/rest";
import { unstable_cache } from "next/cache";
import { logInternalError } from "@/lib/http/internal-error";
import { REPO } from "@/services/github/repo";

const GITHUB_TIMEOUT_MS = 8000;
const SIX_HOURS = 6 * 60 * 60;

async function fetchIssueProgress(): Promise<number> {
  const octokit = new Octokit({
    auth: process.env.GITHUB_TOKEN || undefined,
    request: { signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS) },
  });
  const repo = `repo:${REPO.owner}/${REPO.repo} type:issue`;
  const [closed, all] = await Promise.all([
    octokit.rest.search.issuesAndPullRequests({
      q: `${repo} state:closed`,
      per_page: 1,
    }),
    octokit.rest.search.issuesAndPullRequests({ q: repo, per_page: 1 }),
  ]);
  const total = all.data.total_count;
  return total > 0 ? Math.round((closed.data.total_count / total) * 100) : 0;
}

export const getIssueProgress = unstable_cache(
  fetchIssueProgress,
  ["github-issue-progress"],
  { revalidate: SIX_HOURS },
);

export async function loadIssueProgress(): Promise<number | null> {
  try {
    return await getIssueProgress();
  } catch (error) {
    logInternalError("Coming soon: could not count the GitHub issues", error);
    return null;
  }
}
