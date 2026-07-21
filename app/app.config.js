/**
 * Dynamic Expo config — merges over the static `app.json`.
 *
 * Environment selection is driven by the `APP_ENV` variable, read at
 * prebuild / `expo run` time (it runs in Node, not in the app runtime):
 *
 *   APP_ENV=prod  npx expo run:android   → Liquid mainnet (real funds)
 *   APP_ENV=dev   npx expo run:android   → Liquid regtest (default; sandbox)
 *
 * Anything not `prod` is treated as `dev`/sandbox. The chosen values are baked
 * into the manifest's `extra` and read at runtime via `expo-constants`.
 *
 * NOTE: Breez SDK Liquid does NOT support testnet — the enum variant exists
 * but throws "Testnet is not currently supported" on connect. Regtest is the
 * only sandbox option. It requires running the Breez regtest Docker stack
 * locally (see https://github.com/breez/breez-sdk-liquid/tree/main/regtest).
 *
 * To use different API keys per environment (e.g. a dedicated regtest key),
 * set `BREEZ_API_KEY_DEV` / `BREEZ_API_KEY_PROD` in the shell before building;
 * otherwise the key from `app.json` (extra.breezApiKey) is used as-is.
 *
 * Regtest host: the SDK's default regtest config points at `localhost`, which
 * on an Android device/emulator is the device itself — not your dev machine.
 * Set `REGTEST_HOST` to override (e.g. `10.0.2.2` for the Android emulator,
 * which is its alias for the host's 127.0.0.1, or your LAN IP for a physical
 * device). Defaults to `10.0.2.2`.
 */
const isProd = process.env.APP_ENV === "prod";

const apiKey =
  (isProd ? process.env.BREEZ_API_KEY_PROD : process.env.BREEZ_API_KEY_DEV) ||
  undefined; // fall back to the static value from app.json

export default ({ config }) => {
  return {
    ...config,
    extra: {
      ...config.extra,
      ...(apiKey ? { breezApiKey: apiKey } : {}),
      env: isProd ? "prod" : "dev",
      liquidNetwork: isProd ? "mainnet" : "regtest",
      // Host where the regtest Docker services are reachable from the device.
      // Ignored on mainnet. 10.0.2.2 = Android emulator's alias for host 127.0.0.1.
      regtestHost: process.env.REGTEST_HOST || "10.0.2.2",
    },
  };
};
