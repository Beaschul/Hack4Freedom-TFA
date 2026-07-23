// Breez SDK (Spark) connection — shared across Lambda invocations.
//
// The SDK runs in-process and is initialised once per execution environment
// (warm starts reuse it). On Lambda the only writable path is /tmp, so SDK
// state lives in /tmp/.breez-data. The mnemonic MUST be supplied via the
// MNEMONIC env var on Lambda — a random per-cold-start mnemonic would lose
// funds. In local dev (no AWS_LAMBDA_FUNCTION_NAME) a mnemonic is generated
// and persisted to secrets/mnemonic.txt, exactly like the original boilerplate.

const path = require("node:path");
const fs = require("node:fs");
const bip39 = require("bip39");

const IS_LAMBDA = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
const STORAGE_DIR = IS_LAMBDA ? "/tmp/.breez-data" : path.join(__dirname, "..", ".data");

let sdk = null;
let sdkError = process.env.BREEZ_API_KEY
  ? null
  : "BREEZ_API_KEY missing — set it in the Lambda env (or server/.env for local dev)";
let connecting = null;

// paymentSucceeded / paymentPending events, kept as lowercased JSON strings so
// we can fuzzy-match a payment hash out of them (warm-container fast path).
const succeededEvents = [];

function getMnemonic() {
  if (process.env.MNEMONIC && process.env.MNEMONIC.trim()) return process.env.MNEMONIC.trim();
  if (IS_LAMBDA) {
    throw new Error(
      "MNEMONIC env var is required on Lambda. Generate one locally (npm run local) and set it as a Lambda env var.",
    );
  }
  const secretsDir = path.join(__dirname, "..", "secrets");
  const mnemonicPath = path.join(secretsDir, "mnemonic.txt");
  if (fs.existsSync(mnemonicPath)) return fs.readFileSync(mnemonicPath, "utf8").trim();
  const mnemonic = bip39.generateMnemonic();
  fs.mkdirSync(secretsDir, { recursive: true });
  fs.writeFileSync(mnemonicPath, mnemonic + "\n");
  console.log("NEW WALLET — mnemonic written to secrets/mnemonic.txt. BACK IT UP!");
  return mnemonic;
}

async function connectSdk() {
  if (sdk || sdkError) return;
  if (connecting) return connecting;
  connecting = (async () => {
    try {
      const { connect, defaultConfig } = require("@breeztech/breez-sdk-spark");
      const mnemonic = getMnemonic();
      const config = defaultConfig("mainnet");
      config.apiKey = process.env.BREEZ_API_KEY;
      fs.mkdirSync(STORAGE_DIR, { recursive: true });
      sdk = await connect({
        config,
        seed: { type: "mnemonic", mnemonic, passphrase: undefined },
        storageDir: STORAGE_DIR,
      });
      await sdk.addEventListener({
        onEvent: (event) => {
          console.log(`sdk event: ${event.type}`);
          if (event.type === "paymentSucceeded" || event.type === "paymentPending") {
            const safe = JSON.stringify(event, (k, v) => (typeof v === "bigint" ? Number(v) : v));
            succeededEvents.push(safe.toLowerCase());
          }
        },
      });
      const info = await sdk.getInfo({});
      console.log("breez sdk connected:", JSON.stringify(info, (k, v) => (typeof v === "bigint" ? Number(v) : v)));
    } catch (err) {
      sdkError = String(err?.message ?? err);
      console.error("breez sdk failed to connect:", sdkError);
    } finally {
      connecting = null;
    }
  })();
  return connecting;
}

function isReady() {
  return sdk !== null;
}

function getError() {
  return sdkError;
}

function getSdk() {
  return sdk;
}

// Has a Lightning payment with this bolt11 payment hash been settled?
// 1. Fast path: in-memory events captured by the listener (warm container).
// 2. Robust path: query the SDK for recent completed payments and match the
//    hash on details.htlcDetails.paymentHash (covers cold starts where the
//    event was never observed in this container).
async function isPaymentPaid(hash) {
  if (!hash) return false;
  const h = hash.toLowerCase();
  if (succeededEvents.some((e) => e.includes(h))) return true;
  if (!sdk) return false;
  try {
    const res = await sdk.listPayments({ statusFilter: ["completed"], limit: 50 });
    for (const p of res.payments || []) {
      const dh = p.details?.htlcDetails?.paymentHash;
      if (dh && dh.toLowerCase() === h) return true;
    }
  } catch (err) {
    console.error("listPayments status fallback failed:", String(err?.message ?? err));
  }
  return false;
}

// Kick off connection during module init (Lambda init phase) so the first
// request has a head start. The handler also awaits connectSdk() (idempotent).
connectSdk();

module.exports = { connectSdk, isReady, getError, getSdk, isPaymentPaid, STORAGE_DIR };
