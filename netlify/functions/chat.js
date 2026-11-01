// Friday's AI endpoint: POST /api/chat  { messages: [{role, content}] }  ->  { reply: "..." }
// Netlify AI Gateway injects the model credentials into this function (ANTHROPIC_API_KEY and ANTHROPIC_BASE_URL).
// You do not add a key yourself, and the key never reaches the page.

const SYSTEM = [
  "You are Friday, the assistant inside the STARK TRADING app.",
  "Answer briefly and clearly, in plain English.",
  "You can explain markets, trading concepts and how to use the app.",
  "You do not see live prices or the user's account; the app supplies live data on the user's device.",
  "You do not give personal financial advice or promise outcomes. When asked which trade to take, explain the reasoning and remind the user that the decision is theirs.",
].join(" ");

const MAX_MESSAGES = 12;
const MAX_CHARS = 1500;
const MAX_REPLY_TOKENS = 400;   // keeps the reply inside Netlify's function time limit

function respond(status, body) {
  return {
    statusCode: status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(body),
  };
}

// Only the site's own pages may use the endpoint. Browsers send an Origin header on POST.
function sameSite(event) {
  const site = process.env.URL || "";              // set by Netlify to your site address
  const origin = (event.headers && (event.headers.origin || event.headers.Origin)) || "";
  return !!site && origin === site.replace(/\/$/, "");
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return respond(405, { error: "POST only" });
  if (!sameSite(event)) return respond(403, { error: "this endpoint is only for the Friday app" });

  const key = process.env.ANTHROPIC_API_KEY;         // injected by Netlify AI Gateway
  const base = (process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com").replace(/\/$/, "");
  if (!key) return respond(503, { error: "AI Gateway is not active yet: deploy the site to production once, then try again" });

  let body;
  try { body = JSON.parse(event.body || "{}"); }
  catch (e) { return respond(400, { error: "invalid JSON" }); }

  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_MESSAGES)
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return respond(400, { error: "the last message must come from the user" });
  }

  let r;
  try {
    r = await fetch(base + "/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "claude-haiku-5-5",
        max_tokens: MAX_REPLY_TOKENS,
        system: SYSTEM,
        messages,
      }),
    });
  } catch (e) {
    return respond(502, { error: "could not reach the AI service" });
  }
  if (!r.ok) return respond(502, { error: "AI service returned " + r.status });

  const j = await r.json();
  const reply = (j.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
  if (!reply) return respond(502, { error: "empty reply" });
  return respond(200, { reply });
};
