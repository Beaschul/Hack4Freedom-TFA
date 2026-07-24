// Route handlers — transport-agnostic. Both the Lambda Function URL handler
// (src/index.js) and the local dev server (src/local.js) call handle() and get
// back a plain { statusCode, headers, body } object.

const QRCode = require("qrcode");
const { decode: decodeBolt11 } = require("light-bolt11-decoder");
const { isReady, getError, getSdk, isPaymentPaid } = require("./sdk");
const { handlePartners } = require("./partners");
const { handleHealthPlaces } = require("./healthPlaces");
const { handleSeguros } = require("./seguros");

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type",
};

// The wasm SDK returns u64 values as BigInt, which JSON.stringify rejects.
function jsonBody(obj, statusCode = 200) {
  return {
    statusCode,
    headers: { ...CORS, "content-type": "application/json" },
    body: JSON.stringify(obj, (k, v) => (typeof v === "bigint" ? Number(v) : v)),
  };
}

function paymentHashOf(bolt11) {
  try {
    const decoded = decodeBolt11(bolt11);
    return decoded.sections.find((s) => s.name === "payment_hash")?.value?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}

function notReady() {
  return jsonBody({ error: getError() ?? "wallet still connecting — try again in a few seconds" }, 503);
}

async function handle(method, pathname, query, body) {
  if (method === "OPTIONS") return { statusCode: 204, headers: CORS, body: "" };

  if (method === "POST" && pathname === "/api/invoice") {
    if (!isReady()) return notReady();
    const amountSats = Number(body.amountSats);
    if (!Number.isInteger(amountSats) || amountSats < 1)
      return jsonBody({ error: "amountSats must be a whole number, 1 or more" }, 400);
    const response = await getSdk().receivePayment({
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
    return jsonBody({ invoice, hash, feeSats: Number(response.fee ?? 0), qr });
  }

  if (method === "GET" && pathname === "/api/status") {
    if (!isReady()) return notReady();
    const hash = query.hash;
    if (!hash) return jsonBody({ error: "missing hash" }, 400);
    const paid = await isPaymentPaid(hash);
    return jsonBody({ status: paid ? "paid" : "pending" });
  }

  if (method === "GET" && pathname === "/api/info") {
    if (!isReady()) return notReady();
    const info = await getSdk().getInfo({});
    return jsonBody({ balanceSats: Number(info.balanceSats ?? 0), raw: info });
  }

  if (method === "GET" && pathname === "/api/health") {
    return jsonBody({ ok: true, ready: isReady(), error: getError() ?? null });
  }

  if (method === "GET" && pathname === "/api/partners") {
    return handlePartners();
  }

  if (method === "GET" && pathname === "/api/health-places") {
    return handleHealthPlaces();
  }

  if (method === "GET" && pathname === "/api/seguros") {
    return handleSeguros();
  }

  return jsonBody({ error: "not found" }, 404);
}

module.exports = { handle, CORS };
