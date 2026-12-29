import { initBotId } from "botid/client/core";

// Pages that call these routes send a Vercel BotID check along with the request.
// The matching server check is in src/lib/guard.ts.
initBotId({
  protect: [
    { path: "/api/generate-wiki", method: "POST" },
    { path: "/api/download-kit", method: "POST" },
    { path: "/api/download-guide", method: "POST" },
  ],
});
