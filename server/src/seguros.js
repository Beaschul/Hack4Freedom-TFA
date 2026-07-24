// Pre-populated insurance providers that accept Bitcoin/Lightning.
// In production this would come from a database; for now it's a static array
// served from the backend so it's easy to update without redeploying the
// frontend.

const PLANS = [
  {
    id: "sats-life",
    name: "Sats Life",
    category: "Life",
    description: "Life insurance with premiums payable in Lightning, no bank trail",
    discount: "10% off first year",
    icon: "🪦",
    color: "#1b3a4b",
    link: "https://example.com/sats-life",
  },
  {
    id: "bitcoin-health-insure",
    name: "BTC Health Cover",
    category: "Health",
    description: "Private health insurance plans paid monthly in sats",
    discount: "No KYC · instant activation",
    icon: "🚑",
    color: "#2d4d2a",
    link: "https://example.com/btc-health-cover",
  },
  {
    id: "rainy-day",
    name: "Rainy Day",
    category: "Income",
    description: "Income protection & emergency cover funded in Bitcoin",
    discount: "Private · no credit check",
    icon: "☔",
    color: "#4a3b2d",
    link: "https://example.com/rainy-day",
  },
  {
    id: "abriga",
    name: "Abriga",
    category: "Solidarity",
    description: "Co-funding network for women in vulnerable situations — housing, legal and health support",
    discount: "Comunidade · crowdfund em sats",
    icon: "💜",
    color: "#5b1f4d",
    link: "https://example.com/abriga",
  },
  {
    id: "irma-sats",
    name: "Irmã Sats",
    category: "Solidarity",
    description: "Mutual aid fund for women leaving violence — funded by the Bitcoin community",
    discount: "Doação mensal · saque anônimo",
    icon: "🤲",
    color: "#3d1b4c",
    link: "https://example.com/irma-sats",
  },
];

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,OPTIONS",
  "access-control-allow-headers": "content-type",
};

function jsonBody(obj, statusCode = 200) {
  return {
    statusCode,
    headers: { ...CORS, "content-type": "application/json" },
    body: JSON.stringify(obj),
  };
}

async function handleSeguros() {
  return jsonBody({ plans: PLANS });
}

module.exports = { handleSeguros, PLANS };
