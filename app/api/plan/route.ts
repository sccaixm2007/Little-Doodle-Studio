import { env } from "cloudflare:workers";
import { respond, type Config } from "../../../lib/provider";
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  return respond(request, env as Config);
}
export function POST(request: Request) {
  return respond(request, env as Config);
}
