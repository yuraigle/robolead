import { PRIOR_SCEN_ATTACK } from "../actionsQueue";
import { registerPromptHook, sendLine, stripANSI } from "../api";
import { getCharState, getRoomState, isNoAgroRoom } from "../state";

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

  const promptUc = stripANSI(prompt);
  if (promptUc.match(/\[/)) return false; // в бою
  if (getRoomState().mobsInRoom.size == 0) return false;
  if (isNoAgroRoom()) return false;

  const target = getRoomState().mobsInRoom.values().next().value?.ALIAS;
  if (!target) return false;

  // если есть мобы в комнате, а я не дерусь
  sendLine(attack(promptUc, target));
  return true;
}, PRIOR_SCEN_ATTACK);

const attack = (prompt: string, target: string): string => {
  if (prompt.match(/ ОЗ:[1-9]/)) {
    return "";
  }

  if (getCharState().skills.has("заколоть")) {
    if (!prompt.match(/ Зк:[1-9]/)) {
      return "зако " + target;
    } else {
      return "";
    }
  }

  return "убит " + target;
};