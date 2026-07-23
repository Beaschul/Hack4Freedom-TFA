import { useState } from "react";
import { generateMnemonic, validateMnemonic } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english";
import { useWallet } from "../hooks/useWallet";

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
        setImportError("That doesn't look like a valid mnemonic. Check the words and try again.");
        return;
      }
    }
    await connect(mnemonic.trim());
  }

  if (mode === "choose") {
    return (
      <main className="card">
        <h1>⚡ spark wallet 🎀</h1>
        <p className="subtitle">kawaii mainnet Lightning · Breez SDK (Spark)</p>
        <p className="footer-note">
          The wallet runs entirely in your browser. Your mnemonic never leaves this device.
        </p>
        <div className="setup-buttons">
          <button type="button" onClick={handleGenerate}>
            🌟 create new wallet
          </button>
          <button type="button" className="secondary" onClick={() => setMode("import")}>
            📥 import existing wallet
          </button>
        </div>
        {error && <div className="error-banner show">{error}</div>}
      </main>
    );
  }

  return (
    <main className="card">
      <h1>⚡ spark wallet 🎀</h1>
      <p className="subtitle">
        {mode === "generate" ? "back up your mnemonic!" : "enter your mnemonic"}
      </p>

      {mode === "generate" && (
        <div className="mnemonic-warning">
          <p>
            ⚠️ Write down these 12 words and keep them somewhere safe. Anyone with these words
            controls your funds. If you lose them, your money is gone — there's no password reset.
          </p>
        </div>
      )}

      <textarea
        className="mnemonic-display"
        value={mnemonic}
        readOnly={mode === "generate"}
        onChange={mode === "import" ? (e) => setMnemonic(e.target.value) : undefined}
        placeholder={mode === "import" ? "word1 word2 word3 ... word12" : ""}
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
          I've backed up my mnemonic somewhere safe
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
          {status === "connecting" ? "connecting…" : "🔐 unlock wallet"}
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
          back
        </button>
      </div>
    </main>
  );
}
