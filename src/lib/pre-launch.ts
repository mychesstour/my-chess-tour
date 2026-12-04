export const COMING_SOON_PATH = "/coming-soon";

const OPEN_PATHS = ["/robots.txt"];
const OPEN_PREFIXES = ["/api/v1/webhooks/", "/api/v1/cron/"];

export function isPreLaunch(): boolean {
  return process.env.PRE_LAUNCH === "true";
}

export function isOpenDuringPreLaunch(pathname: string): boolean {
  return (
    OPEN_PATHS.includes(pathname) ||
    OPEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}
