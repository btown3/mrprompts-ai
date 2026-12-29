import { checkBotId } from "botid/server";
import { hit } from "./rate-limit";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function clientIp(req: Request): string {
  // Vercel sets x-real-ip itself, so a visitor cannot fake it there.
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

function tooMany(seconds: number): Response {
  return Response.json(
    { error: "You have reached the limit for now. Please try again later." },
    { status: 429, headers: { "Retry-After": String(seconds) } }
  );
}

/** Returns a response to send back if the request should be refused, or null if it is fine. */
export async function guard(
  req: Request,
  name: string,
  perHour: number
): Promise<Response | null> {
  const wait = hit(`${name}:${clientIp(req)}`, perHour, HOUR);
  if (wait) return tooMany(wait);

  try {
    const { isBot } = await checkBotId();
    if (isBot) {
      return Response.json(
        { error: "We could not verify your browser. Reload the page and try again." },
        { status: 403 }
      );
    }
  } catch (err) {
    // A BotID outage should not take the tools down. The limits above still apply.
    console.error("BotID check failed", err);
  }
  return null;
}

/** Stops one inbox from being sent the same form over and over. */
export function guardRecipient(email: string): Response | null {
  const wait = hit(`email:${email.toLowerCase()}`, 5, DAY);
  return wait ? tooMany(wait) : null;
}
