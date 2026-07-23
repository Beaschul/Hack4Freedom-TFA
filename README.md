# 🌸 Mitsu BTC

Um projeto fofo para acompanhar informações de Bitcoin — carteira Lightning
mainnet **non-custodial** sobre o Breez SDK (Spark). O SDK roda inteiramente no
browser (WASM); cada usuário traz a própria mnemonic. Não há backend.

## 📁 Estrutura

```
Hack4Freedom-TFA/
├── app/            # versão original monolítica (referência — pode remover)
├── server/         # backend Lambda da versão anterior (não usado mais)
└── web/            # frontend React + Vite + TypeScript (estático, non-custodial)
    ├── src/
    │   ├── wallet.tsx       # contexto React: init WASM, connect, eventos SDK
    │   ├── SetupScreen.tsx  # gerar / importar mnemonic
    │   ├── WalletApp.tsx    # UI principal: invoice, QR, status, confetti
    │   ├── confetti.ts      # animação de corações
    │   └── styles.css       # estilo kawaii
    └── .env.example         # VITE_BREEZ_API_KEY
```

**Non-custodial:** a mnemonic nunca sai do browser. O SDK sincroniza a
carteira via IndexedDB (persiste entre sessões no mesmo browser). Cada
usuário tem sua própria carteira.

## 🛠️ Pré-requisitos

- Node.js 20+
- npm

## 💻 Rodando local (dev)

```bash
cd web
cp .env.example .env          # preencha VITE_BREEZ_API_KEY
npm install
npm run dev                   # http://localhost:5173
```

Na primeira vez, clique em **create new wallet** — o app gera uma mnemonic de
12 palavras. **Anote e guarde** — ela controla os fundos. Em sessões seguintes
no mesmo browser, o estado da carteira persiste via IndexedDB; use **import
existing wallet** para restaurar com a mnemonic.

## 🚀 Deploy (estático — S3 / CloudFront / Netlify / Vercel)

Como não há backend, é só servir os arquivos estáticos:

```bash
cd web
echo 'VITE_BREEZ_API_KEY=sua_chave' > .env.production
npm run build                 # gera web/dist/
```

### Opção A: S3 + CloudFront

```bash
aws s3 sync dist/ s3://seu-bucket/ --delete
```

Coloque um CloudFront na frente do bucket (recomendado para HTTPS + cache).

### Opção B: Netlify / Vercel

Aponte o deploy para a pasta `web/`, build command `npm run build`,
publish directory `dist`. Configure `VITE_BREEZ_API_KEY` nas env vars da
plataforma.

> ⚠️ O `VITE_BREEZ_API_KEY` fica no bundle do frontend. Para um demo isso é
> fine — a chave só dá acesso à infra do Breez, **não** controla fundos. A
> mnemonic (que controla os fundos) fica no browser do usuário. Para produção
> com alta segurança, adicione um proxy que injeta a chave server-side.

## 🔧 Como funciona

1. **Setup:** usuário gera ou importa uma mnemonic → o SDK inicializa o WASM
   e conecta à rede Spark mainnet.
2. **Invoice:** `sdk.receivePayment()` cria um bolt11 invoice → QR code gerado
   no browser.
3. **Status:** o SDK dispara `paymentSucceeded` em tempo real (websocket) →
   confetti 🎉. Fallback: poll `sdk.listPayments` a cada 3s.
4. **Saldo:** `sdk.getInfo()` retorna o balance; atualiza a cada 15s ou on-demand.
5. **Lock:** `sdk.disconnect()` limpa a conexão; o usuário re-entra a mnemonic
   para voltar.

## ⚠️ Notas de segurança

- **Mnemonic:** se o usuário perder a mnemonic, perde os fundos. Não há
  recuperação. O app mostra um aviso claro no setup.
- **IndexedDB:** clearing browser data apaga o estado do SDK. A carteira é
  recuperável com a mnemonic, mas precisa re-sincronizar.
- **XSS:** como em qualquer wallet web, um XSS no seu site pode roubar a
  mnemonic do memory. Mantenha as deps atualizadas e use CSP headers.
