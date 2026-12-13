import { env } from "cloudflare:workers";
import { route, type Environment } from "../../../lib/router";
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  return route(request, env as unknown as Environment);
}
export function POST(request: Request) {
  return route(request, env as unknown as Environment);
}
