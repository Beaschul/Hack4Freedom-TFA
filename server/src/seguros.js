// Pre-populated insurance providers that accept Bitcoin/Lightning.
// In production this would come from a database; for now it's a static array
// served from the backend so it's easy to update without redeploying the
// frontend.

const PLANS = [
  {
    id: "sats-life",
    name: "Sats Life",
    category: "Vida",
    description:
      "Seguro de vida com prêmios pagáveis via Lightning, sem rastro bancário",
    discount: "10% de desconto no primeiro ano",
    icon: "🪦",
    color: "#1b3a4b",
    link: "https://example.com/sats-life",
  },
  {
    id: "bitcoin-health-insure",
    name: "BTC Health Cover",
    category: "Saúde",
    description: "Planos de saúde privados com pagamento mensal em sats",
    discount: "Sem KYC · ativação imediata",
    icon: "🚑",
    color: "#2d4d2a",
    link: "https://example.com/btc-health-cover",
  },
  {
    id: "rainy-day",
    name: "Rainy Day",
    category: "Renda",
    description:
      "Proteção de renda e cobertura emergencial financiada em Bitcoin",
    discount: "Privado · sem análise de crédito",
    icon: "☔",
    color: "#4a3b2d",
    link: "https://example.com/rainy-day",
  },
  {
    id: "abriga",
    name: "Abriga",
    category: "Solidariedade",
    description:
      "Rede de cofinanciamento para mulheres em situação de vulnerabilidade — apoio em moradia, saúde e jurídico",
    discount: "Comunidade · crowdfund em sats",
    icon: "💜",
    color: "#5b1f4d",
    link: "https://example.com/abriga",
  },
  {
    id: "irma-sats",
    name: "Irmã Sats",
    category: "Solidariedade",
    description:
      "Fundo de ajuda mútua para mulheres saindo de situações de violência — financiado pela comunidade Bitcoin",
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
