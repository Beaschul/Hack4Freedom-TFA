// Dev probe: find the exact receivePayment argument shape this SDK build wants.
// Run: node probe.js
const fs = require("node:fs");
const path = require("node:path");

for (const line of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
}

(async () => {
  const { connect, defaultConfig } = require("@breeztech/breez-sdk-spark");
  const mnemonic = fs.readFileSync(path.join(__dirname, "secrets", "mnemonic.txt"), "utf8").trim();
  const config = defaultConfig("mainnet");
  config.apiKey = process.env.BREEZ_API_KEY;
  const sdk = await connect({
    config,
    seed: { type: "mnemonic", mnemonic, passphrase: undefined },
    storageDir: path.join(__dirname, ".data"),
  });
  console.log("connected ok");

  const candidates = [
    ["docs shape", {
      paymentMethod: { type: "bolt11Invoice", description: "probe", amountSats: 21, expirySecs: 3600, paymentHash: undefined },
    }],
    ["amount as bigint", {
      paymentMethod: { type: "bolt11Invoice", description: "probe", amountSats: 21n, expirySecs: 3600, paymentHash: undefined },
    }],
    ["no optional fields", {
      paymentMethod: { type: "bolt11Invoice", description: "probe", amountSats: 21 },
    }],
  ];

  for (const [label, req] of candidates) {
    try {
      const resp = await sdk.receivePayment(req);
      const safe = JSON.stringify(resp, (k, v) => (typeof v === "bigint" ? Number(v) : v));
      console.log(`SUCCESS [${label}]:`, safe.slice(0, 300));
      break;
    } catch (err) {
      console.log(`FAIL [${label}]:`, String(err?.message ?? err).slice(0, 300));
    }
  }
  process.exit(0);
})().catch((e) => { console.error("outer:", e); process.exit(1); });
