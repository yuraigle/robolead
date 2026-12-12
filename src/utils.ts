import { sendLine } from "./api";

export const equalsIgnoreCase = (
  s1: string | null,
  s2: string | null,
): boolean => {
  return s1 != null && s2 != null && s1.toLowerCase() == s2.toLowerCase();
};

// Игровой промт отличается от экранов логина, листинга базара итд
export const isGamePrompt = (prompt: string): boolean => {
  return !!prompt.match(/[0-9]o /);
};

// Промт в бою
export const isBattlePrompt = (prompt: string): boolean => {
  return !!prompt.match(/]/);
};

export const drink = (potion: string): void => {
  sendLine(`взя ${potion} перем.сума;пит ${potion};пол ${potion} перем.сума`);
};
