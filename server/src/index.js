// AWS Lambda handler (Function URL event format).
//
// Deploy: zip src/ + node_modules/ + package.json, create a Lambda with the
// Node.js 22.x runtime, handler = src/index.handler, and enable a Function URL
// (Auth type: AWS_IAM for safety, or NONE for a public demo). Set env vars
// BREEZ_API_KEY and MNEMONIC on the Lambda configuration.
//
// The Function URL event exposes rawPath, requestContext.http.method,
// queryStringParameters, body (base64 if isBase64Encoded) and headers.

const { handle } = require("./routes");
const { connectSdk } = require("./sdk");

// The wasm SDK can throw from internal callbacks outside any await chain —
// log instead of letting Lambda kill the runtime process.
process.on("uncaughtException", (err) => console.error("uncaught:", err?.message ?? err));
process.on("unhandledRejection", (err) => console.error("unhandled:", err?.message ?? err));

exports.handler = async (event) => {
  // Idempotent: cold starts wait for the SDK to connect, warm starts resolve
  // immediately (sdk was initialised during module load).
  await connectSdk();

  const http = event.requestContext?.http ?? {};
  const method = http.method || event.httpMethod || "GET";
  const pathname = event.rawPath || event.path || "/";

  const query = {};
  if (event.queryStringParameters) {
    for (const [k, v] of Object.entries(event.queryStringParameters)) query[k] = v;
  }

  let body = {};
  if (event.body) {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      body = {};
    }
  }

  try {
    return await handle(method, pathname, query, body);
  } catch (err) {
    console.error("handler error:", err);
    return {
      statusCode: 500,
      headers: { "access-control-allow-origin": "*", "content-type": "application/json" },
      body: JSON.stringify({ error: String(err?.message ?? err) }),
    };
  }
};
