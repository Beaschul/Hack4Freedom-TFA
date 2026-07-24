import { useState } from "react";
import Title from "../components/Title";
import BackButton from "../components/BackButton";

interface Section {
  id: string;
  title: string;
  icon: string;
  content: React.ReactNode;
}

const BOOKS = [
  {
    title: "O Padrão Bitcoin",
    author: "Saifedean Ammous",
    icon: "📘",
    desc: "História do dinheiro e por que Bitcoin é a melhor forma de dinheiro já criada.",
  },
  {
    title: "Bitcoin Claro",
    author: "Saifedean Ammous",
    icon: "📗",
    desc: "Explicação simples e direta sobre o que é Bitcoin, para iniciantes.",
  },
  {
    title: "Mestre do Bitcoin",
    author: "Andreas Antonopoulos",
    icon: "📕",
    desc: "Guia técnico completo sobre Bitcoin e tecnologia blockchain.",
  },
  {
    title: "O Investidor de Bitcoin",
    author: "Yan Pritzker",
    icon: "📙",
    desc: "Introdução acessível a Bitcoin, ideal para quem está começando.",
  },
];

const RESOURCES = [
  { name: "bitcoin.org", icon: "🌐", url: "https://bitcoin.org/pt_BR/" },
  {
    name: "Mestre do Bitcoin (YouTube)",
    icon: "▶️",
    url: "https://www.youtube.com/@aantonop",
  },
  {
    name: "CoinTeleco Brasil",
    icon: "📰",
    url: "https://br.cointelegraph.com/",
  },
  {
    name: "Bitcoin Stack Exchange",
    icon: "💬",
    url: "https://bitcoin.stackexchange.com/",
  },
  { name: "Lightning Labs", icon: "⚡", url: "https://lightning.engineering/" },
  { name: "Breez SDK Docs", icon: "📖", url: "https://sdk-doc.breez.gg/" },
];

export default function EducationPage({ onBack }: { onBack: () => void }) {
  const [active, setActive] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: "what",
      title: "O que é Bitcoin?",
      icon: "₿",
      content: (
        <div className="edu-text">
          <p>
            Bitcoin é uma <strong>moeda digital descentralizada</strong>. Não é
            controlada por nenhum banco ou governo — funciona numa rede de
            computadores espalhados pelo mundo inteiro.
          </p>
          <p>
            Em vez de um banco guardar seu saldo num banco de dados, o Bitcoin
            usa um <strong>livro-razão público</strong> (a blockchain) onde
            todas as transações são registradas. Milhares de cópias existem
            simultaneamente, tornando impossível falsificar.
          </p>
          <p>
            Existem <strong>21 milhões de bitcoins no total</strong>. Nunca
            mais. Essa escassez é o que dá valor — como o ouro, mas digital e
            divisível (1 BTC = 100 milhões de satoshis).
          </p>
          <p>
            <strong>Satoshi</strong> = a menor unidade do Bitcoin, como os
            centavos do real. 1 satoshi vale 0,00000001 BTC.
          </p>
        </div>
      ),
    },
    {
      id: "why",
      title: "Por que usar Bitcoin?",
      icon: "💡",
      content: (
        <div className="edu-text">
          <div className="edu-grid">
            <div className="edu-card">
              <span className="edu-card-icon">🌍</span>
              <h4>Global</h4>
              <p>
                Envia para qualquer lugar do mundo, 24/7. Sem fronteiras, sem
                horário de funcionamento.
              </p>
            </div>
            <div className="edu-card">
              <span className="edu-card-icon">🔒</span>
              <h4>Sua chave, seu dinheiro</h4>
              <p>
                Ninguém pode congelar ou confiscar sua carteira. Você é o dono
                de verdade.
              </p>
            </div>
            <div className="edu-card">
              <span className="edu-card-icon">📉</span>
              <h4>Sem inflação</h4>
              <p>
                Oferta fixa de 21 milhões. Nenhum governo pode "imprimir mais"
                Bitcoin.
              </p>
            </div>
            <div className="edu-card">
              <span className="edu-card-icon">⚡</span>
              <h4>Rápido e barato</h4>
              <p>
                Com a Lightning Network, pagamentos custam frações de centavo e
                chegam em segundos.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "wallet",
      title: "Como funciona a carteira",
      icon: "👛",
      content: (
        <div className="edu-text">
          <p>
            Uma carteira Bitcoin <strong>não guarda seus bitcoins</strong> — ela
            guarda suas <strong>chaves privadas</strong>. O Bitcoin fica na
            blockchain; a chave é o que prova que ele é seu.
          </p>
          <div className="edu-analogy">
            <h4>🔑 Analogia do cadeado</h4>
            <p>
              Imagine que cada satoshi está num cadeado. Sua carteira tem a{" "}
              <strong>chave</strong> que abre esse cadeado. Se você perder a
              chave, perde o acesso — para sempre. Por isso a{" "}
              <strong>mnemonic</strong> é tão importante.
            </p>
          </div>
          <div className="edu-analogy">
            <h4>✉️ Analogia do e-mail</h4>
            <p>Pense na carteira como seu e-mail:</p>
            <ul>
              <li>
                <strong>Endereço Bitcoin</strong> = seu endereço de e-mail (pode
                compartilhar com quem quiser te enviar)
              </li>
              <li>
                <strong>Chave privada</strong> = sua senha (nunca
                compartilhe!){" "}
              </li>
              <li>
                <strong>Mnemonic</strong> = o backup que recupera tudo caso
                troque de computador
              </li>
            </ul>
            <p>
              Quando você cria uma carteira, recebe{" "}
              <strong>12 ou 24 palavras</strong> (a mnemonic). Quem tem essas
              palavras, tem acesso ao seu dinheiro em qualquer dispositivo.{" "}
              <strong>Guarde-a no papel, fora da internet!</strong>
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "lightning",
      title: "Como funciona a Lightning",
      icon: "⚡",
      content: (
        <div className="edu-text">
          <p>
            O Bitcoin on-chain é seguro mas lento (cada transação leva ~10 min e
            custa taxas). A <strong>Lightning Network</strong> é uma camada que
            resolve isso.
          </p>
          <div className="edu-analogy">
            <h4>✉️ Analogia do e-mail com anexo grande</h4>
            <p>
              Imagine que o Bitcoin on-chain é enviar um arquivo gigante por
              correio (seguro, mas demora). A Lightning é como enviar por e-mail
              — <strong>instantâneo e quase grátis</strong>.
            </p>
          </div>
          <div className="edu-analogy">
            <h4>🍺 Analogia do barzinho</h4>
            <p>Você e seus amigos vão toda semana no bar:</p>
            <ul>
              <li>
                <strong>Sem Lightning</strong>: a cada rodada, todo mundo paga
                separado no cartão (lento e com taxa)
              </li>
              <li>
                <strong>Com Lightning</strong>: vocês abrem uma "conta" (canal
                de pagamento). No fim do mês, só registram o saldo final na
                blockchain
              </li>
            </ul>
            <p>
              A Lightning cria <strong>canais de pagamento</strong> entre as
              pessoas. Milhares de microtransações acontecem instantaneamente
              dentro desses canais, sem precisar ir à blockchain a cada vez.
            </p>
          </div>
          <p>
            É assim que você pode pagar <strong>1 satoshi</strong> (menos de 1
            centavo) sem que a taxa seja maior que o pagamento. Impensável no
            Bitcoin on-chain!
          </p>
        </div>
      ),
    },
    {
      id: "custodial",
      title: "Custodial vs Não-custodial",
      icon: "🔐",
      content: (
        <div className="edu-text">
          <p>
            Existem dois tipos de carteira Bitcoin. A diferença é{" "}
            <strong>quem guarda as chaves</strong>.
          </p>
          <div className="edu-compare">
            <div className="edu-compare-col bad">
              <h4>🏦 Custodial</h4>
              <p>
                <strong>A exchange guarda suas chaves.</strong>
              </p>
              <ul>
                <li>Ex: Bitso, Binance, corretoras</li>
                <li>✅ Fácil de usar</li>
                <li>❌ Se a exchange for hackeada ou falir, você perde tudo</li>
                <li>❌ Podem congelar sua conta</li>
                <li>❌ Não é realmente "seu" dinheiro</li>
              </ul>
            </div>
            <div className="edu-compare-col good">
              <h4>🔑 Não-custodial</h4>
              <p>
                <strong>Você guarda as chaves.</strong>
              </p>
              <ul>
                <li>Ex: esta carteira (Spark Wallet)</li>
                <li>
                  ✅ Você é dono de verdade — "not your keys, not your coins"
                </li>
                <li>✅ Ninguém pode congelar ou confiscar</li>
                <li>✅ Privacidade total</li>
                <li>⚠️ Se você perder a mnemonic, não há como recuperar</li>
              </ul>
            </div>
          </div>
          <div className="edu-analogy">
            <h4>🏦 Analogia do banco</h4>
            <p>
              Custodial é como deixar seu dinheiro no banco: conveniente, mas o
              banco pode fechar. Não-custodial é como ter o dinheiro na sua
              carteira física: só você controla, mas se você perder a mnemonic
              (a chave), acabou.
            </p>
          </div>
          <p>
            <strong>Esta carteira é não-custodial.</strong> Sua mnemonic fica no
            seu navegador. Ninguém mais a tem. Por isso é{" "}
            <strong>essencial</strong> fazer backup!
          </p>
        </div>
      ),
    },
    {
      id: "guide",
      title: "Guia prático",
      icon: "🚀",
      content: (
        <div className="edu-text">
          <h4 className="edu-step-title">Passo 1 — Criar a carteira</h4>
          <p>
            Na tela inicial, clique em "create new wallet". Anote as 12 palavras
            em um papel e guarde em local seguro.{" "}
            <strong>Nunca tire foto nem salve no celular.</strong>
          </p>

          <h4 className="edu-step-title">Passo 2 — Receber Bitcoin</h4>
          <p>
            Vá em "Receive" e crie um invoice. Compartilhe o QR code ou o código
            Lightning com quem vai te pagar.
          </p>

          <h4 className="edu-step-title">Passo 3 — Enviar Bitcoin</h4>
          <p>
            Vá em "Enviar". Cole um endereço Lightning ou invoice de quem você
            quer pagar, digite o valor e clique em enviar.
          </p>

          <h4 className="edu-step-title">Passo 4 — Comprar Bitcoin</h4>
          <p>
            Vá em "Invest" → "Comprar Bitcoin". Escolha uma exchange que aceite
            Pix, compre BTC e faça o saque on-chain para a sua carteira.
          </p>

          <h4 className="edu-step-title">Passo 5 — Escanear QR</h4>
          <p>
            Vá em "Scan" para ler um QR code de pagamento automaticamente. O
            formulário de envio é preenchido sozinho!
          </p>

          <div className="edu-analogy">
            <h4>⚠️ Regras de ouro</h4>
            <ul>
              <li>
                🔧 Faça backup da mnemonic <strong>antes</strong> de receber
                qualquer valor
              </li>
              <li>🚫 Nunca compartilhe sua mnemonic com ninguém</li>
              <li>🚫 Ninguém legítimo vai pedir sua mnemonic</li>
              <li>
                🔄 Verifique o saldo ao abrir o app (atualiza automaticamente)
              </li>
              <li>
                📱 Em caso de trocar de celular, use a mnemonic para recuperar
              </li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "books",
      title: "Livros e referências",
      icon: "📚",
      content: (
        <div className="edu-text">
          <h4 className="edu-step-title">Livros recomendados</h4>
          <ul className="edu-books">
            {BOOKS.map((b) => (
              <li key={b.title} className="edu-book">
                <span className="edu-book-icon">{b.icon}</span>
                <div>
                  <strong>{b.title}</strong>
                  <span className="edu-book-author">{b.author}</span>
                  <p>{b.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <h4 className="edu-step-title">Recursos online</h4>
          <div className="edu-resources">
            {RESOURCES.map((r) => (
              <a
                key={r.name}
                className="edu-resource"
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="edu-resource-icon">{r.icon}</span>
                <span>{r.name}</span>
                <span className="edu-resource-arrow">→</span>
              </a>
            ))}
          </div>
        </div>
      ),
    },
  ];

  if (active) {
    const current = sections.find((s) => s.id === active)!;
    return (
      <>
        <div className="wallet-radial-bg" />
        <div className="wallet-radial-bg-mask" />
        <Title>
          {current.icon} {current.title}
        </Title>
        <main className="card card-with-title wallet-page-card">
          <BackButton onBack={() => setActive(null)} />
          <section className="receive-section edu-section">
            {current.content}
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Educação</Title>
      <main className="card card-with-title wallet-page-card">
        <div className="edu-list">
          {sections.map((s) => (
            <button
              key={s.id}
              className="edu-list-btn"
              type="button"
              onClick={() => setActive(s.id)}
            >
              <span className="edu-list-icon">{s.icon}</span>
              <span className="edu-list-label">{s.title}</span>
              <span className="edu-list-arrow">→</span>
            </button>
          ))}
        </div>
      </main>
    </>
  );
}
