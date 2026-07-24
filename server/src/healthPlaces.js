// Pre-populated safe places that accept Bitcoin/Lightning in the health area.
// In production this would come from a database; for now it's a static array
// served from the backend so it's easy to update without redeploying the
// frontend. Sensitive services are listed with discreet, neutral wording.

const PLACES = [
  {
    id: "sats-clinic",
    name: "Sats Clinic",
    category: "Clínicas",
    description: "Clínica geral particular que aceita Lightning para consultas",
    discount: "Sem rastreio",
    icon: "🩺",
    color: "#1b3a4b",
    link: "https://example.com/sats-clinic",
  },
  {
    id: "bitcoin-pharma",
    name: "Bitcoin Pharma",
    category: "Farmácia",
    description:
      "Farmácia online com pagamento em BTC/Lightning e envio discreto",
    discount: "5% de desconto com sats",
    icon: "💊",
    color: "#2d4d2a",
    link: "https://example.com/bitcoin-pharma",
  },
  {
    id: "telehealth-spark",
    name: "Telehealth Spark",
    category: "Clínicas",
    description:
      "Consultas médicas remotas pagas via Lightning, sem necessidade de KYC",
    discount: "Primeira consulta gratuita",
    icon: "📱",
    color: "#3b2d4d",
    link: "https://example.com/telehealth-spark",
  },
  {
    id: "mental-sats",
    name: "Quiet Mind",
    category: "Saúde Mental",
    description: "Sessões anônimas de terapia e aconselhamento, pague em sats",
    discount: "Pague por uso, sem registros",
    icon: "🧠",
    color: "#4d3b2d",
    link: "https://example.com/quiet-mind",
  },
  {
    id: "repro-care",
    name: "Repro Care",
    category: "Saúde Reprodutiva",
    description:
      "Orientação e encaminhamentos confidenciais sobre saúde reprodutiva",
    discount: "Consulta totalmente privada",
    icon: "🌸",
    color: "#5b2d4d",
    link: "https://example.com/repro-care",
  },
  {
    id: "safe-choice",
    name: "Safe Choice",
    category: "Saúde Reprodutiva",
    description: "Suporte discreto e recursos para decisões de saúde pessoal",
    discount: "Anônimo · BTC aceito",
    icon: "🤍",
    color: "#4d2d3b",
    link: "https://example.com/safe-choice",
  },
  {
    id: "dental-spark",
    name: "Dental Spark",
    category: "Clínicas",
    description: "Clínicas odontológicas que aceitam Bitcoin em várias cidades",
    discount: "10% de desconto com sats",
    icon: "🦷",
    color: "#1b4b4a",
    link: "https://example.com/dental-spark",
  },
  {
    id: "lab-sats",
    name: "Lab Sats",
    category: "Farmácia",
    description:
      "Exames laboratoriais e diagnósticos pagos privadamente com Lightning",
    discount: "Resultado em 24h · privado",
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
