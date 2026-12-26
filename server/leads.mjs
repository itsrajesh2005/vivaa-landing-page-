import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
const intents = new Set([
  "register_interest",
  "enquire_now",
  "brochure_request",
  "know_more",
  "callback_request",
  "price_details",
]);
let database;
function db() {
  if (database) return database;
  const path = resolve(process.env.LEAD_DB_PATH || ".private/leads.sqlite");
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(path);
  connection.exec(
    "PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, project TEXT, name TEXT, mobile TEXT, email TEXT, intent TEXT, timestamp TEXT, landing_url TEXT, attribution TEXT, consent INTEGER); CREATE INDEX IF NOT EXISTS lead_lookup ON leads(mobile,intent,timestamp)",
  );
  database = connection;
  return database;
}
const attempts = new Map();
setInterval(() => {
  for (const [key, value] of attempts)
    if (value.end < Date.now()) attempts.delete(key);
}, 60000).unref();
export async function leadHandler(req, res) {
  const send = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  if (req.method !== "POST") return send(405, { error: "POST required" });
  if (
    req.headers["sec-fetch-site"] === "cross-site" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return send(403, { error: "Invalid request" });
  const ip = req.socket.remoteAddress;
  const limit = attempts.get(ip);
  if (!limit || limit.end < Date.now())
    attempts.set(ip, { count: 1, end: Date.now() + 60000 });
  else if (++limit.count > 12) return send(429, { error: "Try again shortly" });
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 8192) return send(413, { error: "Request too large" });
      chunks.push(chunk);
    }
    let data;
    try {
      data = JSON.parse(Buffer.concat(chunks).toString());
    } catch {
      return send(400, { error: "Invalid JSON" });
    }
    if (!data || typeof data !== "object")
      return send(422, { error: "Invalid enquiry" });
    const val = (k) => (typeof data[k] === "string" ? data[k].trim() : "");
    const name = val("name"),
      email = val("email"),
      mobile = val("mobile").replace(/^\+91 ?/, ""),
      intent = val("intent");
    let page;
    try {
      const u = new URL(val("landingUrl"));
      if (!["http:", "https:"].includes(u.protocol)) throw Error();
      page = u.origin + u.pathname;
    } catch {
      return send(422, { error: "Invalid page" });
    }
    if (
      !name ||
      name.length > 100 ||
      email.length > 254 ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^[6-9]\d{9}$/.test(mobile) ||
      data.consent !== true ||
      val("website") ||
      !intents.has(intent)
    )
      return send(422, { error: "Invalid enquiry" });
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      ...(process.env.VITE_ALLOW_GCLID === "true" ? ["gclid"] : []),
    ];
    const attribution = Object.fromEntries(
      keys
        .filter((k) => typeof data.attribution?.[k] === "string")
        .map((k) => [k, data.attribution[k].slice(0, 200)]),
    );
    const connection = db();
    connection.exec("BEGIN IMMEDIATE");
    try {
      const duplicate = connection
        .prepare(
          "SELECT id FROM leads WHERE mobile=? AND intent=? AND timestamp>=?",
        )
        .get(
          "+91" + mobile,
          intent,
          new Date(Date.now() - 86400000).toISOString(),
        );
      if (!duplicate)
        connection
          .prepare(
            "INSERT INTO leads(project,name,mobile,email,intent,timestamp,landing_url,attribution,consent) VALUES(?,?,?,?,?,?,?,?,?)",
          )
          .run(
            "VIVAA",
            name,
            "+91" + mobile,
            email,
            intent,
            new Date().toISOString(),
            page,
            JSON.stringify(attribution),
            1,
          );
      connection.exec("COMMIT");
    } catch (error) {
      connection.exec("ROLLBACK");
      throw error;
    }
    send(200, { accepted: true });
  } catch {
    send(503, { error: "Enquiry service unavailable" });
  }
}
