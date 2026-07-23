import { useState } from "react";

interface Question {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

const QUESTIONS: Question[] = [
  {
    q: "Quantos satoshis valem 1 Bitcoin?",
    options: ["1.000", "100.000", "100.000.000", "1.000.000"],
    answer: 2,
    explain: "1 BTC = 100.000.000 satoshis. O satoshi é a menor unidade do Bitcoin.",
  },
  {
    q: "Quem criou o Bitcoin?",
    options: ["Vitalik Buterin", "Satoshi Nakamoto", "Charlie Lee", "Hal Finney"],
    answer: 1,
    explain: "Satoshi Nakamoto é o pseudônimo usado pelo criador desconhecido do Bitcoin.",
  },
  {
    q: "Em que ano o Bitcoin foi lançado?",
    options: ["2007", "2009", "2011", "2013"],
    answer: 1,
    explain: "O bloco gênese do Bitcoin foi minerado em 3 de janeiro de 2009.",
  },
  {
    q: "Qual é a oferta máxima de Bitcoins?",
    options: ["10 milhões", "21 milhões", "100 milhões", "Ilimitada"],
    answer: 1,
    explain: "Apenas 21 milhões de Bitcoins serão criados, garantindo escassez.",
  },
  {
    q: "O que é a Lightning Network?",
    options: [
      "Um exchange de cripto",
      "Uma camada de pagamentos rápidos e baratos sobre o Bitcoin",
      "Um tipo de carteira fria",
      "Um algoritmo de mineração",
    ],
    answer: 1,
    explain: "Lightning é uma camada 2 que permite pagamentos instantâneos e com taxas mínimas.",
  },
  {
    q: "O que é um satoshi?",
    options: [
      "Uma carteira de Bitcoin",
      "A menor fração de um Bitcoin",
      "Um minerador",
      "Um tipo de exchange",
    ],
    answer: 1,
    explain: "Satoshi = 0.00000001 BTC, a menor unidade do Bitcoin.",
  },
  {
    q: "O que significa 'HODL'?",
    options: [
      "Vender rapidamente",
      "Comprar no topo",
      "Segurar e não vender",
      "Minerar Bitcoin",
    ],
    answer: 2,
    explain: "HODL é um termo da comunidade para manter seus Bitcoins e não vendê-los.",
  },
  {
    q: "Qual a função da 'seed phrase' (mnemonic)?",
    options: [
      "Senha do exchange",
      "Recuperar a carteira em qualquer dispositivo",
      "Acelerar transações",
      "Pagar taxas menores",
    ],
    answer: 1,
    explain: "A mnemonic recupera sua carteira em qualquer dispositivo — guarde-a com segurança!",
  },
];

export default function Quiz({ onCorrect }: { onCorrect: () => void }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const question = QUESTIONS[index];

  function handleSelect(i: number) {
    if (showResult) return;
    setSelected(i);
    setShowResult(true);
    if (i === question.answer) {
      setScore((s) => s + 1);
      onCorrect();
    }
  }

  function handleNext() {
    if (index < QUESTIONS.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setDone(true);
    }
  }

  function handleRestart() {
    setIndex(0);
    setSelected(null);
    setShowResult(false);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <div className="quiz-result">
        <p className="quiz-score">acertou {score}/{QUESTIONS.length}!</p>
        <p className="quiz-xp">+{score * 10} XP ganho</p>
        <button className="secondary" type="button" onClick={handleRestart}>
          jogar de novo 🔄
        </button>
      </div>
    );
  }

  return (
    <div className="quiz">
      <div className="quiz-progress">
        pergunta {index + 1}/{QUESTIONS.length}
      </div>
      <h3 className="quiz-question">{question.q}</h3>
      <div className="quiz-options">
        {question.options.map((opt, i) => {
          const isCorrect = i === question.answer;
          const isSelected = i === selected;
          let cls = "quiz-option";
          if (showResult) {
            if (isCorrect) cls += " correct";
            else if (isSelected) cls += " wrong";
          }
          return (
            <button
              key={i}
              className={cls}
              type="button"
              onClick={() => handleSelect(i)}
              disabled={showResult}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {showResult && (
        <div className="quiz-explain">
          <p>{question.explain}</p>
          {index < QUESTIONS.length - 1 && (
            <button className="secondary" type="button" onClick={handleNext}>
              próxima →
            </button>
          )}
          {index === QUESTIONS.length - 1 && (
            <button className="secondary" type="button" onClick={handleNext}>
              ver resultado 🎯
            </button>
          )}
        </div>
      )}
    </div>
  );
}
