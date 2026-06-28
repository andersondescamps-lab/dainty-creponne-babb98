// netlify/functions/check-session.js
// Vérifie si la session stockée dans le cookie/localStorage est encore valide

const crypto = require("crypto");

const SESSION_SECRET = process.env.SESSION_SECRET || "herosmentalite-secret-2025-changeme";

function verifySession(sessionToken) {
  try {
    const [b64, sig] = sessionToken.split(".");
    if (!b64 || !sig) return null;
    const data = Buffer.from(b64, "base64").toString("utf8");
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(data)
      .digest("hex");
    if (sig !== expectedSig) return null;
    const payload = JSON.parse(data);
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ valid: false }) };
  }

  const payload = verifySession(body.session || "");
  if (!payload) {
    return { statusCode: 401, headers, body: JSON.stringify({ valid: false }) };
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ valid: true, name: payload.name, email: payload.email }),
  };
};
