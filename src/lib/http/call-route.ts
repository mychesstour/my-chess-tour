import { NextRequest } from "next/server";

type RouteHandler<P> = (
  request: NextRequest,
  context: { params: Promise<P> },
) => Promise<Response>;

const INTERNAL_ORIGIN = "http://localhost";

export function callRoute(
  handler: () => Promise<Response>,
  path: string,
): Promise<Response>;
export function callRoute<P>(
  handler: RouteHandler<P>,
  path: string,
  params: P,
): Promise<Response>;
export function callRoute<P>(
  handler: RouteHandler<P>,
  path: string,
  params?: P,
): Promise<Response> {
  return handler(new NextRequest(new URL(path, INTERNAL_ORIGIN)), {
    params: Promise.resolve(params as P),
  });
}
