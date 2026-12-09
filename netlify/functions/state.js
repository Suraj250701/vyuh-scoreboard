const { connectLambda, getStore } = require("@netlify/blobs");

const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, no-cache, must-revalidate"
};

exports.handler = async (event) => {
  try {
    // Required so Netlify Blobs receives the deployed Function context.
    connectLambda(event);

    const room = (event.queryStringParameters?.room || "main")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 50) || "main";

    // Create the store inside the request handler, after connectLambda.
    const store = getStore("shaurya-live-calculator");
    const key = `rooms/${room}`;

    if (event.httpMethod === "GET") {
      const value = await store.get(key, { type: "json" });
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(value || { version: 0, state: null })
      };
    }

    if (event.httpMethod === "PUT") {
      let body;
      try {
        body = JSON.parse(event.body || "{}");
      } catch {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON" }) };
      }

      if (!body || !body.state) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing state" }) };
      }

      const current = await store.get(key, { type: "json" }) || { version: 0, state: null };

      const next = {
        version: Number(current.version || 0) + 1,
        updatedAt: Date.now(),
        state: body.state
      };

      await store.setJSON(key, next);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(next)
      };
    }

    return {
      statusCode: 405,
      headers: { ...headers, allow: "GET, PUT" },
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  } catch (error) {
    console.error("state function error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Function failed",
        message: error?.message || String(error)
      })
    };
  }
};
