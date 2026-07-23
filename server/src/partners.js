// Pre-populated partner stores — skins and game discounts.
// In production this would come from a database; for now it's a static array
// served from the backend so it's easy to update without redeploying the frontend.

const PARTNERS = [
  {
    id: "pixel-armor",
    name: "Pixel Armor",
    category: "Skins",
    description: "Exclusive weapon and armor skins for popular RPGs",
    discount: "20% off with sats",
    icon: "⚔️",
    color: "#611741",
    link: "https://example.com/pixel-armor",
  },
  {
    id: "neon-games",
    name: "Neon Games",
    category: "Games",
    description: "Indie game store with Lightning discounts on Steam keys",
    discount: "15% off all keys",
    icon: "🎮",
    color: "#404957",
    link: "https://example.com/neon-games",
  },
  {
    id: "skin-vault",
    name: "Skin Vault",
    category: "Skins",
    description: "CS2 and Valorant skins marketplace, pay with Lightning",
    discount: "10% off + 0 fees",
    icon: "🔫",
    color: "#3D1B4C",
    link: "https://example.com/skin-vault",
  },
  {
    id: "retro-quest",
    name: "Retro Quest",
    category: "Games",
    description: "Retro and classic game store — SNES, Genesis, and more",
    discount: "Buy 2 get 1 free",
    icon: "👾",
    color: "#663322",
    link: "https://example.com/retro-quest",
  },
  {
    id: "avatar-shop",
    name: "Avatar Shop",
    category: "Skins",
    description: "Custom avatars and profile skins for gaming platforms",
    discount: "25% off bundles",
    icon: "🎭",
    color: "#365B50",
    link: "https://example.com/avatar-shop",
  },
  {
    id: "loot-box",
    name: "Loot Box",
    category: "Games",
    description: "Game keys, DLCs, and in-game currency with instant delivery",
    discount: "30% off weekends",
    icon: "🎁",
    color: "#611741",
    link: "https://example.com/loot-box",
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

async function handlePartners() {
  return jsonBody({ partners: PARTNERS });
}

module.exports = { handlePartners, PARTNERS };
