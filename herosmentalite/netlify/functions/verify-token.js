// netlify/functions/verify-token.js
// Ce fichier tourne sur Netlify Functions (Node.js serverless)
// Il vérifie si un token est valide et retourne un JWT signé si oui.

const crypto = require("crypto");

// ============================================================
// 🔑 LISTE DES TOKENS VALIDES
// Format : "TOKEN" : { email, name, formation }
// Remplace ces tokens par les vrais tokens générés après paiement Stripe
// Tu peux aussi intégrer Stripe Webhooks pour les ajouter automatiquement
// ============================================================
const VALID_TOKENS = {
  // Exemples — remplace par tes vrais tokens Stripe
  "TOK_DEMO_ABC123": { email: "demo@example.com", name: "Demo User", expires: null },
  // Ajoute ici les tokens générés par Stripe après chaque paiement
};

// Secret pour signer les sessions (change cette valeur en quelque chose de secret!)
const SESSION_SECRET = process.env.SESSION_SECRET || "herosmentalite-secret-2025-changeme";

function createSessionToken(tokenData) {
  const payload = {
    email: tokenData.email,
    name: tokenData.name,
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24h
  };
  const data = JSON.stringify(payload);
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("hex");
  return Buffer.from(data).toString("base64") + "." + sig;
}

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  const { token } = body;
  if (!token) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Token manquant" }) };
  }

  const tokenData = VALID_TOKENS[token.trim().toUpperCase()];
  if (!tokenData) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: "Token invalide. Vérifie ton email d'achat." }),
    };
  }

  // Vérifie expiration si définie
  if (tokenData.expires && Date.now() > tokenData.expires) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: "Token expiré. Contacte le support." }),
    };
  }

  const session = createSessionToken(tokenData);
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ success: true, session, name: tokenData.name }),
  };
};
