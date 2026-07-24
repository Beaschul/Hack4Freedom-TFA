import { useState } from "react";
import { generateMnemonic, validateMnemonic } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english";
import { useWallet } from "../hooks/useWallet";
import Title from "../components/Title";

export default function SetupScreen() {
  const { connect, status, error } = useWallet();
  const [mode, setMode] = useState<"choose" | "generate" | "import">("choose");
  const [mnemonic, setMnemonic] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  function handleGenerate() {
    setMnemonic(generateMnemonic(wordlist, 128));
    setConfirmed(false);
    setMode("generate");
  }

  async function handleConnect() {
    setImportError(null);
    if (mode === "import") {
      if (!validateMnemonic(mnemonic.trim(), wordlist)) {
        setImportError("Essas palavras não parecem um mnemonic válido. Confira e tente de novo.");
        return;
      }
    }
    await connect(mnemonic.trim());
  }

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Mitsu btc</Title>
      <main className="card card-with-title">
        {mode === "choose" ? (
          <>
            <p className="subtitle">⚡ Lightning mainnet · Breez SDK (Spark)</p>
            <p className="footer-note">
              A carteira roda totalmente no seu navegador. Seu mnemonic nunca sai deste dispositivo.
            </p>
            <div className="setup-buttons">
              <button type="button" onClick={handleGenerate}>
                🌟 criar nova carteira
              </button>
              <button type="button" className="secondary" onClick={() => setMode("import")}>
                📥 importar carteira existente
              </button>
            </div>
            {error && <div className="error-banner show">{error}</div>}
          </>
        ) : (
          <>
            <p className="subtitle">
              {mode === "generate" ? "faça backup do seu mnemonic!" : "digite seu mnemonic"}
            </p>

            {mode === "generate" && (
              <div className="mnemonic-warning">
                <p>
                  ⚠️ Anote estas 12 palavras e guarde em local seguro. Quem tiver essas palavras
                  controla seus fundos. Se perdê-las, seu dinheiro acaba — não há como recuperar.
                </p>
              </div>
            )}

            <textarea
              className="mnemonic-display"
              value={mnemonic}
              readOnly={mode === "generate"}
              onChange={mode === "import" ? (e) => setMnemonic(e.target.value) : undefined}
              placeholder={mode === "import" ? "palavra1 palavra2 palavra3 ... palavra12" : ""}
              rows={3}
              spellCheck={false}
            />

            {mode === "generate" && (
              <label className="confirm-check">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                Já fiz o backup do meu mnemonic em local seguro
              </label>
            )}

            {importError && <div className="error-banner show">{importError}</div>}
            {error && <div className="error-banner show">{error}</div>}

            <div className="setup-buttons">
              <button
                type="button"
                onClick={handleConnect}
                disabled={status === "connecting" || (mode === "generate" && !confirmed) || !mnemonic.trim()}
              >
                {status === "connecting" ? "conectando…" : "🔐 desbloquear carteira"}
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setMode("choose");
                  setMnemonic("");
                  setImportError(null);
                }}
              >
                voltar
              </button>
            </div>
          </>
        )}
      </main>
    </>
  );
}
