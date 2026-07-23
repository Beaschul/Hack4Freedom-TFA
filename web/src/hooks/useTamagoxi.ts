import { useCallback, useEffect, useState } from "react";
import { useWallet } from "./useWallet";

export type PetStage = "egg" | "baby" | "child" | "teen" | "adult";

export interface PetState {
  name: string;
  xp: number;
  level: number;
  mood: "happy" | "neutral" | "sleeping";
  lastFed: number;
}

const STORAGE_KEY = "tamagoxi-pet";

const STAGE_THRESHOLDS: { level: number; stage: PetStage; emoji: string }[] = [
  { level: 1, stage: "egg", emoji: "🥚" },
  { level: 3, stage: "baby", emoji: "🐣" },
  { level: 6, stage: "child", emoji: "🐤" },
  { level: 12, stage: "teen", emoji: "🐥" },
  { level: 20, stage: "adult", emoji: "🐔" },
];

const STAGE_NAMES: Record<PetStage, string> = {
  egg: "Ovo",
  baby: "Filhote",
  child: "Criança",
  teen: "Adolescente",
  adult: "Adulto",
};

export function getStage(level: number) {
  let result = STAGE_THRESHOLDS[0];
  for (const s of STAGE_THRESHOLDS) {
    if (level >= s.level) result = s;
  }
  return result;
}

export function xpForLevel(level: number): number {
  return level * 50;
}

function loadPet(): PetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PetState;
  } catch {
    /* ignore */
  }
  return { name: "Spark", xp: 0, level: 1, mood: "happy", lastFed: Date.now() };
}

export function useTamagoxi() {
  const { onPaymentSucceeded } = useWallet();
  const [pet, setPet] = useState<PetState>(loadPet);
  const [justGained, setJustGained] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pet));
  }, [pet]);

  const gainXp = useCallback((amount: number) => {
    setPet((prev) => {
      let xp = prev.xp + amount;
      let level = prev.level;
      while (xp >= xpForLevel(level)) {
        xp -= xpForLevel(level);
        level++;
      }
      return { ...prev, xp, level, mood: "happy", lastFed: Date.now() };
    });
    setJustGained(amount);
    setTimeout(() => setJustGained(null), 1500);
  }, []);

  // Gain XP when a payment succeeds (sent or received).
  useEffect(() => {
    return onPaymentSucceeded(() => {
      gainXp(5);
    });
  }, [onPaymentSucceeded, gainXp]);

  // Pet gets sleepy if not fed for a while.
  useEffect(() => {
    const check = setInterval(() => {
      setPet((prev) => {
        const elapsed = Date.now() - prev.lastFed;
        if (elapsed > 30 * 60 * 1000) return { ...prev, mood: "sleeping" };
        if (elapsed > 10 * 60 * 1000) return { ...prev, mood: "neutral" };
        return prev;
      });
    }, 60_000);
    return () => clearInterval(check);
  }, []);

  const stage = getStage(pet.level);
  const xpNeeded = xpForLevel(pet.level);
  const xpPct = Math.min(100, (pet.xp / xpNeeded) * 100);

  return {
    pet,
    stage,
    stageName: STAGE_NAMES[stage.stage],
    emoji: stage.emoji,
    xpNeeded,
    xpPct,
    justGained,
    gainXp,
  };
}
