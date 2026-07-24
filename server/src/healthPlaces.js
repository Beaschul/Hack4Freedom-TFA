// Pre-populated safe places that accept Bitcoin/Lightning in the health area.
// In production this would come from a database; for now it's a static array
// served from the backend so it's easy to update without redeploying the
// frontend. Sensitive services are listed with discreet, neutral wording.

const PLACES = [
  {
    id: "sats-clinic",
    name: "Sats Clinic",
    category: "Clinics",
    description: "Private general practice accepting Lightning for appointments",
    discount: "No card trail · private care",
    icon: "🩺",
    color: "#1b3a4b",
    link: "https://example.com/sats-clinic",
  },
  {
    id: "bitcoin-pharma",
    name: "Bitcoin Pharma",
    category: "Pharmacy",
    description: "Online pharmacy with BTC/Lightning checkout, discreet shipping",
    discount: "5% off with sats",
    icon: "💊",
    color: "#2d4d2a",
    link: "https://example.com/bitcoin-pharma",
  },
  {
    id: "telehealth-spark",
    name: "Telehealth Spark",
    category: "Clinics",
    description: "Remote doctor visits paid over Lightning, no KYC required",
    discount: "First visit free",
    icon: "📱",
    color: "#3b2d4d",
    link: "https://example.com/telehealth-spark",
  },
  {
    id: "mental-sats",
    name: "Quiet Mind",
    category: "Mental Health",
    description: "Anonymous therapy & counseling sessions, pay in sats",
    discount: "Pay-as-you-go, no records",
    icon: "🧠",
    color: "#4d3b2d",
    link: "https://example.com/quiet-mind",
  },
  {
    id: "repro-care",
    name: "Repro Care",
    category: "Reproductive Care",
    description: "Confidential reproductive health guidance and referrals",
    discount: "Fully private consultation",
    icon: "🌸",
    color: "#5b2d4d",
    link: "https://example.com/repro-care",
  },
  {
    id: "safe-choice",
    name: "Safe Choice",
    category: "Reproductive Care",
    description: "Discreet support and resources for personal health decisions",
    discount: "Anonymous · BTC accepted",
    icon: "🤍",
    color: "#4d2d3b",
    link: "https://example.com/safe-choice",
  },
  {
    id: "dental-spark",
    name: "Dental Spark",
    category: "Clinics",
    description: "Dental care clinics accepting Bitcoin across major cities",
    discount: "10% off with sats",
    icon: "🦷",
    color: "#1b4b4a",
    link: "https://example.com/dental-spark",
  },
  {
    id: "lab-sats",
    name: "Lab Sats",
    category: "Pharmacy",
    description: "Lab tests and diagnostics paid privately with Lightning",
    discount: "Results in 24h · private",
    icon: "🧪",
    color: "#4a3b2d",
    link: "https://example.com/lab-sats",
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

async function handleHealthPlaces() {
  return jsonBody({ places: PLACES });
}

module.exports = { handleHealthPlaces, PLACES };
