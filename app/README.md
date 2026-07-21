# Wallet Community — React Native + Breez SDK + Nostr

A simple app that combines a **Lightning wallet** (Breez SDK Liquid)
with a **community text feed** powered by Nostr.

> **Developing with regtest?** See **[REGTEST.md](./REGTEST.md)** for the
> full Docker sandbox guide (start/stop, port conflicts, troubleshooting).
> The Breez SDK Liquid does **not** support testnet — regtest is the only
> sandbox.

## Features

- **Wallet** (Breez SDK Liquid): connect, see balance, pay a
  BOLT11 invoice, generate a receive invoice.
- **Community feed** (Nostr): subscribe to kind-1 text notes from public relays,
  publish your own note with a generated local identity.

## Project layout

```
app/
├── app.json            # Expo config + Breez API key + Nostr relays
├── App.tsx             # Wallet + feed UI
├── index.js
├── package.json
├── metro.config.js
├── babel.config.js
└── src/
    ├── breez.ts        # wallet: connect, balance, pay, receive
    └── nostr.ts        # publish + subscribe to kind-1 notes
```

## Prerequisites

- Node 18+, Yarn or npm
- An Android emulator or device (iOS needs macOS + Xcode)
- A **Breez API key** — request one from support@breez.technology

## Setup

1. Put your Breez API key in `app/app.json` → `expo.extra.breezApiKey`.
2. (Optional) edit `expo.extra.nostrRelays` to point at different relays.
   Defaults: `wss://relay.damus.io,wss://nos.lol`.

## Run

```bash
cd app
yarn install
npx expo prebuild --clean     # generates native android/ ios/ folders
# Android:
npx expo run:android

# iOS (macOS only):
npx expo run:ios
```

The first build downloads a lot of Gradle/CocoaPods deps — be patient.

## Notes

- The wallet uses `@breeztech/breez-sdk-liquid-react-native` (Liquid
  implementation). After changing the SDK dependency, regenerate native
  folders with `npx expo prebuild --clean` before rebuilding.
- The wallet generates a **12-word BIP-39 mnemonic** on first run and
  persists it to the app's documents directory. For production, switch to
  `expo-secure-store` (requires a native rebuild) — the current file-based
  storage is readable by anyone with device access.
- Dev builds default to **regtest**. The app shows a `REGTEST · DEV` badge
  on the wallet card. Use `APP_ENV=prod` for mainnet builds (real funds).
- The Nostr identity in `src/nostr.ts` is generated in-memory and changes on
  every app restart. Persist the secret key in secure storage for a stable
  identity.
- Signature verification on relays is not enforced by this client; `nostr-tools`
  signs outgoing events correctly.
