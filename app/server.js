// spark-boilerplate — kawaii mainnet Lightning wallet on Breez SDK (Spark)
//
//   [browser] <-> [this server :8081] <-> [Breez SDK Spark (in-process)]
//
// Unlike a sidecar setup, the Breez SDK runs *inside* this Node process —
// the wallet keys (mnemonic) live in ./secrets and SDK state in ./.data.
//
// Setup:
//   1. npm install
//   2. copy .env.example to .env and set BREEZ_API_KEY (free: breez.technology/request-api-key)
//   3. node server.js  →  http://localhost:8081
//
// A fresh mnemonic is generated on first boot. BACK IT UP (secrets/mnemonic.txt)
// before receiving real money.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const QRCode = require("qrcode");
const bip39 = require("bip39");
const { decode: decodeBolt11 } = require("light-bolt11-decoder");

const PORT = 8081;

// ---- tiny .env loader (no dep) ----------------------------------------------
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}
const API_KEY = process.env.BREEZ_API_KEY ?? "";

// ---- mnemonic: load or generate ---------------------------------------------
const secretsDir = path.join(__dirname, "secrets");
const mnemonicPath = path.join(secretsDir, "mnemonic.txt");

function loadOrCreateMnemonic() {
  if (fs.existsSync(mnemonicPath)) {
    return fs.readFileSync(mnemonicPath, "utf8").trim();
  }
  const mnemonic = bip39.generateMnemonic();
  fs.mkdirSync(secretsDir, { recursive: true });
  fs.writeFileSync(mnemonicPath, mnemonic + "\n");
  console.log("NEW WALLET — mnemonic written to secrets/mnemonic.txt. BACK IT UP!");
  return mnemonic;
}

// ---- Breez SDK connection ---------------------------------------------------
let sdk = null;
let sdkError = API_KEY ? null : "BREEZ_API_KEY missing — copy .env.example to .env and add your key";

// paymentSucceeded events, kept as JSON strings for fuzzy hash matching.
const succeededEvents = [];

// Open SSE connections waiting for a specific payment hash.
const sseWaiters = [];

function notifySseWaiters() {
  for (let i = sseWaiters.length - 1; i >= 0; i--) {
    const { hash, res } = sseWaiters[i];
    if (succeededEvents.some((e) => e.includes(hash))) {
      res.write("data: paid\n\n");
      res.end();
      sseWaiters.splice(i, 1);
    }
  }
}

async function connectSdk() {
  if (!API_KEY) {
    console.warn("no BREEZ_API_KEY set; API routes will return 503 until you add one to .env");
    return;
  }
  try {
    const { connect, defaultConfig } = require("@breeztech/breez-sdk-spark");
    const mnemonic = loadOrCreateMnemonic();
    const config = defaultConfig("mainnet");
    config.apiKey = API_KEY;
    sdk = await connect({
      config,
      seed: { type: "mnemonic", mnemonic, passphrase: undefined },
      storageDir: path.join(__dirname, ".data"),
    });
    await sdk.addEventListener({
      onEvent: async (event) => {
        console.log(`sdk event: ${event.type}`);
        if (event.type === "paymentSucceeded") {
          const safe = JSON.stringify(event, (k, v) => (typeof v === "bigint" ? Number(v) : v));
          succeededEvents.push(safe.toLowerCase());
          notifySseWaiters(); // push to any browser waiting on this payment
        }
      },
    });
    const info = await sdk.getInfo({});
    console.log("breez sdk connected:", JSON.stringify(info));
  } catch (err) {
    sdkError = String(err?.message ?? err);
    console.error("breez sdk failed to connect:", sdkError);
  }
}

// ---- helpers ----------------------------------------------------------------

// The SDK returns u64 values as BigInt, which JSON.stringify rejects.
function json(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(obj, (k, v) => (typeof v === "bigint" ? Number(v) : v)));
}

// The wasm SDK can throw from internal callbacks outside any await chain —
// log instead of letting Node kill the process.
process.on("uncaughtException", (err) => console.error("uncaught:", err?.message ?? err));
process.on("unhandledRejection", (err) => console.error("unhandled:", err?.message ?? err));

function guardSdk(res) {
  if (sdk) return true;
  json(res, 503, { error: sdkError ?? "wallet still connecting — try again in a few seconds" });
  return false;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 10_000) reject(new Error("body too large"));
    });
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { reject(new Error("invalid JSON body")); }
    });
    req.on("error", reject);
  });
}

function paymentHashOf(bolt11) {
  const decoded = decodeBolt11(bolt11);
  return decoded.sections.find((s) => s.name === "payment_hash")?.value?.toLowerCase() ?? null;
}

const MIME = { ".html": "text/html", ".png": "image/png", ".ico": "image/x-icon" };

function serveStatic(res, file) {
  try {
    const data = fs.readFileSync(path.join(__dirname, "public", file));
    res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
}

// ---- routes -----------------------------------------------------------------

async function createInvoice(req, res) {
  if (!guardSdk(res)) return;
  const body = await readBody(req);
  const amountSats = Number(body.amountSats);
  if (!Number.isInteger(amountSats) || amountSats < 1) {
    return json(res, 400, { error: "amountSats must be a whole number, 1 or more" });
  }
  const response = await sdk.receivePayment({
    paymentMethod: {
      type: "bolt11Invoice",
      description: body.description || "spark-boilerplate invoice",
      amountSats,
      expirySecs: 3600,
      paymentHash: undefined,
    },
  });
  const invoice = response.paymentRequest;
  const hash = paymentHashOf(invoice);
  const qr = await QRCode.toDataURL(`lightning:${invoice.toUpperCase()}`, {
    errorCorrectionLevel: "M",
    margin: 2,
    scale: 6,
  });
  json(res, 200, { invoice, hash, feeSats: response.fee ?? 0, qr });
}

function checkStatus(res, hash) {
  if (!guardSdk(res)) return;
  if (!hash) return json(res, 400, { error: "missing hash" });
  const paid = succeededEvents.some((e) => e.includes(hash.toLowerCase()));
  json(res, 200, { status: paid ? "paid" : "pending" });
}

// SSE: hold the connection open and push "paid" the instant the SDK's
// paymentSucceeded event fires — no polling delay.
function waitForPayment(req, res, hash) {
  if (!hash) { res.writeHead(400); return res.end(); }
  res.writeHead(200, {
    "content-type": "text/event-stream",
    "cache-control": "no-cache",
    connection: "keep-alive",
  });
  res.write(": connected\n\n");
  const waiter = { hash: hash.toLowerCase(), res };
  sseWaiters.push(waiter);
  notifySseWaiters(); // already paid? resolve immediately
  req.on("close", () => {
    const i = sseWaiters.indexOf(waiter);
    if (i !== -1) sseWaiters.splice(i, 1);
  });
}

async function walletInfo(res) {
  if (!guardSdk(res)) return;
  const info = await sdk.getInfo({});
  json(res, 200, { balanceSats: Number(info.balanceSats ?? 0), raw: info });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (req.method === "GET" && url.pathname === "/") return serveStatic(res, "index.html");
    if (req.method === "GET" && url.pathname === "/cat.png") return serveStatic(res, "cat.png");
    if (req.method === "POST" && url.pathname === "/api/invoice") return await createInvoice(req, res);
    if (req.method === "GET" && url.pathname === "/api/status") return checkStatus(res, url.searchParams.get("hash"));
    if (req.method === "GET" && url.pathname === "/api/wait") return waitForPayment(req, res, url.searchParams.get("hash"));
    if (req.method === "GET" && url.pathname === "/api/info") return await walletInfo(res);
    res.writeHead(404);
    res.end("not found");
  } catch (err) {
    console.error(err);
    json(res, 500, { error: String(err?.message ?? err) });
  }
});

server.listen(PORT, () => console.log(`spark-boilerplate: http://localhost:${PORT}`));
connectSdk();
