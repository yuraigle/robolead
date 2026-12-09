import { registerPromptHook, sendLine, stripANSI } from "../api";
import { PRIOR_FRESH_ME } from "../actionsQueue";
import { isBattlePrompt, isGamePrompt } from "../utils";

let lastFresh: number = 0;

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (isBattlePrompt(prompt)) return false;

  const movesMatch = stripANSI(prompt).match(/\s+(\d+)M /);
  if (!movesMatch) return false;

  const moves = Number(movesMatch[1]);
  if (moves < 20) {
    const now = Date.now();
    if (now - lastFresh > 10_000) {
      sendLine("пить мех.красн");
      lastFresh = now;
    }
    return true;
  }

  return false;
}, PRIOR_FRESH_ME);
