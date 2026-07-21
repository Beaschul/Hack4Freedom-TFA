import Constants from "expo-constants";
import { Directory, File, Paths } from "expo-file-system";
import {
  BlockchainExplorer,
  connect,
  defaultConfig,
  LiquidNetwork,
  PaymentMethod,
  ReceiveAmount,
  ConnectRequest,
  PrepareSendRequest,
  SendPaymentRequest,
  PrepareReceiveRequest,
  ReceivePaymentRequest,
  type BindingLiquidSdkInterface,
  type SdkEvent,
} from "@breeztech/breez-sdk-liquid-react-native";
import { generateMnemonic, validateMnemonic } from "@scure/bip39";
import { wordlist as englishWordlist } from "@scure/bip39/wordlists/english.js";

export type WalletStatus = "idle" | "connecting" | "connected" | "error";

let sdk: BindingLiquidSdkInterface | null = null;

// The Liquid network is configured via app.json → expo.extra.liquidNetwork
// ("mainnet" | "testnet" | "regtest"). The persisted mnemonic and the SDK's
// on-disk state directory are namespaced per network so switching networks
// (e.g. mainnet ↔ testnet) does not corrupt the other wallet's state or reuse
// the same wallet file across chains.
function readNetwork(): LiquidNetwork {
  const raw = (Constants.expoConfig?.extra?.liquidNetwork as string | undefined) ?? "mainnet";
  switch (raw.toLowerCase()) {
    case "testnet": return LiquidNetwork.Testnet;
    case "regtest": return LiquidNetwork.Regtest;
    default: return LiquidNetwork.Mainnet;
  }
}

const NETWORK = readNetwork();

function networkTag(): string {
  if (NETWORK === LiquidNetwork.Testnet) return "testnet";
  if (NETWORK === LiquidNetwork.Regtest) return "regtest";
  return "mainnet";
}

// `env` is set by app.config.js from the `APP_ENV` shell variable at build time
// ("dev" by default, "prod" for production builds). Used for an on-screen badge
// so you always know which build you're running.
export function getEnv(): string {
  return (Constants.expoConfig?.extra?.env as string | undefined) ?? "dev";
}

export function isProd(): boolean {
  return getEnv() === "prod";
}

export function getNetwork(): LiquidNetwork {
  return NETWORK;
}

export function isTestnet(): boolean {
  return NETWORK === LiquidNetwork.Testnet;
}

// Persist the recovery phrase in the app's sandboxed documents directory so the
// same wallet is reopened on every launch. NOTE: this is a plain file, not
// SecureStorage — anyone with the device can read it. For production prefer
// `expo-secure-store` (requires a native rebuild) and never log the phrase.
// Namespaced per network so a mainnet wallet and a testnet wallet can coexist.
const MNEMONIC_FILE = `wallet-mnemonic-${networkTag()}.txt`;

function mnemonicPath(): File {
  return new File(Paths.document, MNEMONIC_FILE);
}

export function hasStoredMnemonic(): boolean {
  return mnemonicPath().exists;
}

export async function loadStoredMnemonic(): Promise<string | null> {
  const f = mnemonicPath();
  if (!f.exists) return null;
  const text = (await f.text()).trim();
  return text.length > 0 ? text : null;
}

function saveMnemonic(mnemonic: string): void {
  const f = mnemonicPath();
  if (!f.exists) {
    f.create();
  }
  f.write(mnemonic);
}

export function generateNewMnemonic(): string {
  // 128 bits of entropy => 12 BIP-39 words.
  return generateMnemonic(englishWordlist, 128);
}

export function isValidMnemonic(phrase: string): boolean {
  const norm = normalizeMnemonic(phrase);
  return norm.length > 0 && validateMnemonic(norm, englishWordlist);
}

function normalizeMnemonic(phrase: string): string {
  return phrase
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}

export interface ConnectResult {
  mnemonic: string;
  isNew: boolean;
}

/**
 * Replace `localhost` / `127.0.0.1` in a BlockchainExplorer URL with `host`.
 * The SDK's regtest default config uses localhost for its Electrum/Esplora
 * backends; on a device that loopback doesn't reach the dev machine.
 */
function remapExplorerHost(
  explorer: BlockchainExplorer,
  host: string
): BlockchainExplorer {
  const inner = explorer.inner as { url: string; useWaterfalls?: boolean };
  const url = inner.url.replace(/localhost|127\.0\.0\.1/, host);
  if (explorer.tag === "Electrum") {
    return new BlockchainExplorer.Electrum({ url });
  }
  return new BlockchainExplorer.Esplora({
    url,
    useWaterfalls: inner.useWaterfalls ?? false,
  });
}

export async function connectWallet(
  onEvent: (e: SdkEvent) => void,
  opts?: { mnemonic?: string }
): Promise<ConnectResult> {
  const apiKey = Constants.expoConfig?.extra?.breezApiKey as string;
  // Regtest doesn't need a Breez API key (the SDK's regtest config ignores it).
  // Mainnet requires one.
  if (NETWORK !== LiquidNetwork.Regtest) {
    if (!apiKey || apiKey.startsWith("REPLACE_")) {
      throw new Error("Set expo.extra.breezApiKey in app.json first.");
    }
  }

  const config = await defaultConfig(NETWORK, apiKey);

  // Regtest: the SDK's default config points every service at `localhost`, but
  // on an Android device/emulator localhost is the device itself — not the dev
  // machine running the Docker stack. Remap all the URLs we can reach through
  // `regtestHost` (10.0.2.2 on the Android emulator = host's 127.0.0.1).
  if (NETWORK === LiquidNetwork.Regtest) {
    const regtestHost =
      (Constants.expoConfig?.extra?.regtestHost as string | undefined) || "10.0.2.2";
    config.liquidExplorer = remapExplorerHost(config.liquidExplorer, regtestHost);
    config.bitcoinExplorer = remapExplorerHost(config.bitcoinExplorer, regtestHost);
    config.syncServiceUrl = config.syncServiceUrl?.replace(/localhost|127\.0\.0\.1/, regtestHost);
  }

  // The SDK needs a writable directory for its state. The platform default can
  // resolve to a read-only location on Android, so point it explicitly at the
  // app's internal (sandboxed) document directory. Namespace by network so
  // mainnet/regtest state files don't collide.
  const workingDir = new Directory(Paths.document, `breezSdkLiquid-${networkTag()}`);
  if (!workingDir.exists) {
    workingDir.create();
  }
  // The Breez SDK (Rust) uses std::fs, which expects a plain POSIX path, not a
  // `file://` URI. Passing `workingDir.uri` directly makes Rust treat it as a
  // relative path resolved against the (read-only) process CWD on Android,
  // surfacing as a `ReadOnlyFilesystem` error. Strip the `file://` scheme and
  // percent-decode so std::fs receives e.g. `/data/user/0/<pkg>/files/breezSdkLiquid`.
  config.workingDir = decodeURIComponent(workingDir.uri).replace(/^file:\/\//, "");

  // Resolve which mnemonic to connect with:
  //   1. explicit restore phrase (validated + normalized) — used to recover a wallet
  //   2. previously persisted phrase — reopens the same wallet across launches
  //   3. nothing stored yet — generate a fresh 12-word phrase and persist it
  let mnemonic: string;
  let isNew = false;
  if (opts?.mnemonic) {
    const norm = normalizeMnemonic(opts.mnemonic);
    if (!validateMnemonic(norm, englishWordlist)) {
      throw new Error("Invalid recovery phrase. Check the 12/24 words and try again.");
    }
    mnemonic = norm;
    saveMnemonic(mnemonic);
  } else {
    const stored = await loadStoredMnemonic();
    if (stored) {
      mnemonic = stored;
    } else {
      mnemonic = generateNewMnemonic();
      isNew = true;
      saveMnemonic(mnemonic);
    }
  }

  sdk = await connect(ConnectRequest.create({ config, mnemonic }));
  await sdk.addEventListener({ onEvent });

  return { mnemonic, isNew };
}

export async function getBalanceSats(): Promise<number> {
  if (!sdk) throw new Error("Wallet not connected");
  const info = await sdk.getInfo();
  return Number(info.walletInfo.balanceSat);
}

export async function payInvoice(bolt11: string): Promise<void> {
  if (!sdk) throw new Error("Wallet not connected");
  const prepareResponse = await sdk.prepareSendPayment(PrepareSendRequest.create({ destination: bolt11 }));
  await sdk.sendPayment(SendPaymentRequest.create({ prepareResponse }));
}

export async function createInvoice(amountSats: number, description: string): Promise<string> {
  if (!sdk) throw new Error("Wallet not connected");
  const prepareResponse = await sdk.prepareReceivePayment(
    PrepareReceiveRequest.create({
      paymentMethod: PaymentMethod.Bolt11Invoice,
      amount: new ReceiveAmount.Bitcoin({ payerAmountSat: BigInt(amountSats) }),
    })
  );
  const res = await sdk.receivePayment(ReceivePaymentRequest.create({ prepareResponse, description }));
  return res.destination;
}

export async function disconnectWallet(): Promise<void> {
  try {
    await sdk?.disconnect();
  } catch { /* ignore */ }
  sdk = null;
}
