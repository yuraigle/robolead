import { PRIOR_SCEN_ATTACK } from "../actionsQueue";
import { registerPromptHook, sendLine } from "../api";
import { getCharState, getRoomState, isNoAgroRoom } from "../state";
import { isBattlePrompt, isGamePrompt } from "../utils";

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (isBattlePrompt(prompt)) return false;

  if (getRoomState().mobsInRoom.size == 0) return false;
  if (isNoAgroRoom()) return false;

  const target = getRoomState().mobsInRoom.values().next().value?.ALIAS;
  if (!target) return false;

  if (getCharState().skills.has("украсть")) {
    // theft(prompt, target); // раскомментить, если качаем украсть
  }

  // если есть мобы в комнате, а я не дерусь
  sendLine(attack(prompt, target));
  return true;
}, PRIOR_SCEN_ATTACK);

const attack = (prompt: string, target: string): string => {
  if (prompt.match(/ ОЗ:[1-9]/)) return "";

  if (getCharState().skills.has("заколоть")) {
    if (!prompt.match(/ Зк:[1-9]/)) {
      return `зако ${target}`;
    } else {
      return "";
    }
  }

  return "убит " + target;
};

let lastTheft: number = 0;
const theft = (prompt: string, target: string): void => {
  if (prompt.match(/ ОЗ:[1-9]/)) return;

  const now = Date.now();
  if (now - lastTheft < 2000) return; // не спамим кражей

  sendLine(`укра кун ${target}`);
  lastTheft = now;
};
