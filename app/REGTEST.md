# Regtest Sandbox Guide

The Breez SDK Liquid does **not** support testnet (the enum variant exists but
throws on connect). **Regtest** is the only sandbox option for local
development. This guide walks through running it end-to-end.

---

## What is regtest?

A local Liquid + Bitcoin testnet running in Docker on your machine. No real
funds, no internet round-trips to Breez servers. You mine blocks yourself and
get free test sats.

## Architecture

```
┌──────────────────────────────────────────────────────┐
│  Your dev machine (Docker)                           │
│                                                      │
│  breez-sdk-liquid/regtest/                           │
│  ├── boltz/          ← Bitcoin + Liquid daemons      │
│  │   ├── bitcoind    ← Bitcoin regtest node          │
│  │   ├── elementsd   ← Liquid regtest node           │
│  │   ├── electrs     ← Electrum servers (19001/19002)│
│  │   ├── lnd/cln     ← Lightning nodes               │
│  │   └── boltz-backend ← Swap backend (8387)         │
│  └── docker-compose  ← Breez services                │
│      ├── swapproxy   ← Boltz swap proxy (8387)       │
│      ├── nginx       ← Esplora proxy (3120)          │
│      ├── waterfalls  ← Liquid waterfall service      │
│      └── rt-sync     ← Real-time sync (8088/8089)    │
│                                                      │
│  Metro bundler  ← Expo JS bundler (8082)             │
└──────────────────────────────────────────────────────┘
         │  10.0.2.2 = emulator → host 127.0.0.1
         │  adb reverse = emulator localhost → host
┌────────┴─────────────────────────────────────────────┐
│  Android emulator / device                           │
│  WalletCommunity app                                 │
│  → connects to Electrum at 10.0.2.2:19002            │
│  → connects to Boltz swaps via adb reverse :8387     │
│  → loads JS from Metro via adb reverse :8081→8082    │
└──────────────────────────────────────────────────────┘
```

---

## 1. One-time setup

```bash
# Clone the Breez SDK repo (you need its regtest Docker setup)
cd /home/fer-notebook/code/wallet/app
git clone https://github.com/breez/breez-sdk-liquid
cd breez-sdk-liquid

# Initialize the Boltz regtest submodule
git submodule update --init
```

## 2. Start the Docker stack

```bash
cd breez-sdk-liquid/regtest
./start.sh
```

This takes 2–5 minutes the first time. It starts:
- Bitcoin + Liquid daemons
- Electrum servers (ports 19001, 19002)
- Lightning nodes (lnd, cln)
- Boltz swap backend + proxy (port 8387)
- Breez Esplora proxy (port 3120), sync service (8088/8089)

**Verify everything is healthy:**

```bash
docker ps --format "{{.Names}}\t{{.Status}}" | grep -E "electrs-liquid|swapproxy|boltz-backend"
```

All three should show `Up ... (healthy)`. If `boltz-electrs-liquid` is
`unhealthy` or `Restarting`, see [Troubleshooting](#troubleshooting) below.

## 3. Handle the port 8081 conflict

**The Boltz `lnd-1` container uses port 8081.** Metro (the Expo bundler) also
defaults to 8081. If both run, `lnd-1` fails to start and the entire Boltz
chain breaks.

**Solution:** run Metro on port **8082** and forward it:

```bash
# One-time: tell the emulator's localhost:8081 to reach host:8082
adb reverse tcp:8081 tcp:8082
```

**Alternative:** stop lnd-1 permanently (not recommended — Boltz needs it
for swap routing). The port-forward approach is cleaner.

## 4. Set up adb reverse for the Boltz swap proxy

The SDK hardcodes `http://localhost:8387/v2` for the Boltz swap URL on
regtest (it's not a configurable field). `adb reverse` bridges the
emulator's `localhost:8387` to your host's `8387`:

```bash
adb reverse tcp:8387 tcp:8387
```

## 5. Start the app (regtest mode)

Regtest is the **default** dev environment (set in `app.config.js`):

```bash
cd /home/fer-notebook/code/wallet/app

# Start Metro on port 8082 (avoids the lnd-1 conflict on 8081)
npx expo start --dev-client --port 8082
```

In another terminal, build & install the app on the emulator (first time
only, or after native changes):

```bash
npx expo run:android
```

On subsequent runs, just press `r` in the Metro terminal to reload JS.

The wallet card should show **`⚡ Wallet · REGTEST · DEV`**.

## 6. Create a test wallet & get funds

1. Tap **Create new wallet** — a 12-word recovery phrase appears. Save it.
2. Tap **Receive** → enter an amount → **Generate** → you get a BOLT11
   invoice + QR code.
3. Pay the invoice from a regtest Lightning node:

```bash
# Load the regtest CLI aliases
source breez-sdk-liquid/regtest/boltz/aliases.sh

# Pay the invoice from the first Lightning node
lncli-sim 1 payinvoice --force <paste-invoice-here>
```

4. The payment should settle and your wallet balance updates.

**Send L-BTC directly to your Liquid wallet address** (no swap needed):

```bash
# Get your Liquid address from the app's Receive screen
# (switch payment method to Liquid address if available)

elements-cli-sim-client sendtoaddress <your-liquid-address> 1
mine-block  # confirm the transaction
```

## 7. Switch to mainnet (real funds)

```bash
APP_ENV=prod npx expo run:android
```

This sets `liquidNetwork: "mainnet"` and skips regtest entirely. No Docker
stack needed. The wallet card shows just **`⚡ Wallet`** (no badge).

## 8. Stop everything

```bash
# Stop the Breez + Boltz Docker stack (keeps data volumes)
cd breez-sdk-liquid/regtest
./stop.sh

# Or stop containers but preserve volumes for faster restart:
docker compose down                         # Breez services
cd boltz && docker compose down             # Boltz services

# Remove adb reverse rules
adb reverse --remove-all

# Kill Metro (Ctrl+C in the Metro terminal, or:)
pkill -f "expo start"
```

---

## Environment variables reference

| Variable | Default | Purpose |
|---|---|---|
| `APP_ENV` | `dev` | `prod` → mainnet, anything else → regtest |
| `REGTEST_HOST` | `10.0.2.2` | Host where Docker services are reachable from the device. `10.0.2.2` = Android emulator. Use your LAN IP for a physical device. |
| `BREEZ_API_KEY_DEV` | (from `app.json`) | API key for dev/regtest builds |
| `BREEZ_API_KEY_PROD` | (from `app.json`) | API key for prod/mainnet builds |

Set these in the shell **before** running `expo run:android` or
`expo prebuild` — they're read at build time, not runtime:

```bash
APP_ENV=prod REGTEST_HOST=192.168.1.50 npx expo run:android
```

---

## Ports reference

| Port | Service | Reachable from device via |
|---|---|---|
| 19001 | Bitcoin Electrum | `10.0.2.2:19001` |
| 19002 | Liquid Electrum | `10.0.2.2:19002` |
| 3120 | Esplora (Liquid) | `10.0.2.2:3120` |
| 4002 | Esplora (Bitcoin) | `10.0.2.2:4002` |
| 8088 | Sync service (Electrum mode) | `10.0.2.2:8088` |
| 8089 | Sync service (Esplora mode) | `10.0.2.2:8089` |
| 8387 | Boltz swap proxy | `adb reverse tcp:8387 tcp:8387` |
| 8081 | lnd-1 REST (**conflicts with Metro**) | — |
| 8082 | Metro bundler (our workaround) | `adb reverse tcp:8081 tcp:8082` |

---

## Troubleshooting

### `boltz-electrs-liquid` is unhealthy / Restarting

**Symptom:** `docker ps` shows `boltz-electrs-liquid` as `unhealthy` or
`Restarting (139)`. Logs show `Block not found on disk`.

**Cause:** elementsd's block data got corrupted (usually from an unclean
Docker shutdown).

**Fix:** full wipe and rebuild:

```bash
cd breez-sdk-liquid/regtest
docker compose down
cd boltz
docker compose down -v          # -v wipes all data volumes
docker compose up -d            # rebuilds chain from scratch
cd ..
docker compose up -d
./swapproxy-db-tool.sh --migrate
```

This takes 2–5 minutes. After it finishes, delete the stale wallet state
on the device (see below) and create a new wallet in the app.

### `PaymentError: Generic could not contact server`

**Cause:** the Boltz swap proxy (port 8387) isn't reachable from the
device.

**Fix:**

```bash
# Check it's running
docker ps | grep swapproxy

# Check adb reverse is set up
adb reverse --list              # should show tcp:8387

# If missing:
adb reverse tcp:8387 tcp:8387
```

### `lnd-1` won't start (port 8081 in use)

**Symptom:** `docker start boltz-lnd-1` fails with
`ports are not available: ... 8081: bind: address already in use`.

**Cause:** Metro (or something else) is using port 8081.

**Fix:**

```bash
# Find and kill whatever's on 8081
ss -tlnp | grep 8081            # note the PID
kill <PID>

# Then start lnd-1
docker start boltz-lnd-1

# Start Metro on a different port instead
npx expo start --dev-client --port 8082
adb reverse tcp:8081 tcp:8082
```

### `swapproxy` exits immediately

**Symptom:** `regtest-swapproxy-1` shows `Exited (1)`.

**Cause:** `boltz-backend-nginx` isn't running (swapproxy proxies to it).

**Fix:**

```bash
# Start the full Boltz backend chain
cd breez-sdk-liquid/regtest/boltz
docker compose up -d

# Wait for boltz-backend-nginx to be healthy, then restart swapproxy
docker restart regtest-swapproxy-1
```

### `regtest-nginx` keeps restarting

**Symptom:** `regtest-nginx-1` shows `Restarting (1)`. Logs say
`host not found in upstream "esplora:4003"`.

**Cause:** the `boltz-esplora` container isn't running.

**Fix:**

```bash
docker start boltz-esplora
docker restart regtest-nginx-1
```

### Stale wallet after chain reset

If you wiped the Docker volumes (step in Troubleshooting above), the
wallet state on the device references a chain that no longer exists.
Delete it and create a fresh wallet:

```bash
# Delete regtest wallet state on the emulator
adb shell run-as tech.breez.walletcommunity \
  rm -rf /data/data/tech.breez.walletcommunity/files/breezSdkLiquid-regtest
adb shell run-as tech.breez.walletcommunity \
  rm -f /data/data/tech.breez.walletcommunity/files/wallet-mnemonic-regtest.txt
```

Then tap **Create new wallet** in the app.

### Using a physical device instead of the emulator

The emulator uses `10.0.2.2` to reach the host's `127.0.0.1`. A physical
device needs your machine's LAN IP:

```bash
# Find your LAN IP
ip addr | grep "inet " | grep -v 127.0.0.1

# Build with that IP
REGTEST_HOST=192.168.1.50 npx expo run:android

# Set up adb reverse (works over USB too)
adb reverse tcp:8387 tcp:8387
adb reverse tcp:8081 tcp:8082
```

---

## Quick reference: full startup from scratch

```bash
# 1. Start Docker
cd /home/fer-notebook/code/wallet/app/breez-sdk-liquid/regtest
./start.sh

# 2. Set up port forwarding
adb reverse tcp:8387 tcp:8387
adb reverse tcp:8081 tcp:8082

# 3. Start Metro + app
cd /home/fer-notebook/code/wallet/app
npx expo start --dev-client --port 8082
# (in another terminal, first time only:)
npx expo run:android
```

## Quick reference: full shutdown

```bash
cd /home/fer-notebook/code/wallet/app/breez-sdk-liquid/regtest
./stop.sh
adb reverse --remove-all
pkill -f "expo start"
```
