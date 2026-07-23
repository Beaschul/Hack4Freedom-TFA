// Local dev server — same route logic as the Lambda handler, but served over
// plain HTTP so you can develop without deploying. Run: npm run local
//
// Loads .env from the server/ dir (tiny no-dep loader, like the original).

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { handle } = require("./routes");
const { connectSdk } = require("./sdk");

// ---- tiny .env loader (no dep) ----------------------------------------------
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

const PORT = Number(process.env.PORT) || 8081;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 10_000) reject(new Error("body too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let body = {};
  if (req.method === "POST") {
    try {
      const raw = await readBody(req);
      body = raw ? JSON.parse(raw) : {};
    } catch {
      body = {};
    }
  }
  try {
    const out = await handle(req.method, url.pathname, Object.fromEntries(url.searchParams), body);
    res.writeHead(out.statusCode, out.headers);
    res.end(out.body);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(err?.message ?? err) }));
  }
});

server.listen(PORT, () => console.log(`spark-server: http://localhost:${PORT}`));
connectSdk();
