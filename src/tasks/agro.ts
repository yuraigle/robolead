import { PRIOR_SCEN_ATTACK } from "../actionsQueue";
import { registerPromptHook, sendLine, stripANSI } from "../api";
import { getRoomState, isNoAgroRoom } from "../state";

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

  const promptUc = stripANSI(prompt);
  if (promptUc.match(/\[/)) return false; // в бою
  if (getRoomState().mobsInRoom.size == 0) return false;
  if (isNoAgroRoom()) return false;

  const target = getRoomState().mobsInRoom.values().next().value?.ALIAS;
  if (!target) return false;

  // если есть мобы в комнате, а я не дерусь
  attack(promptUc, target);
//   const now = Date.now();
//   if (now - lastCmdSent > 1000) {
//     attack(promptUc, target);
//     lastCmdSent = now;
//     stopPendingAttack();
//   } else {
//     startPendingAttack();
//   }

  return true;
}, PRIOR_SCEN_ATTACK);

const attack = (prompt: string, target: string): void => {
//   if (prompt.match(/ ОЗ:[1-9]/)) {
//     sendLine("");
//     return;
//   }

  /*
  if (getCharState().hasSkill("опознание") && !prompt.match(/ Оп:[1-9]/)) {
    sendLine("опоз " + target);
  }

  if (getCharState().hasSkill("оглушить") && !prompt.match(/ Ог:[1-9]/)) {
    sendLine("оглу " + target);
    return;
  }

  if (getCharState().hasSkill("пнуть") && !prompt.match(/ Пн:[1-9]/)) {
    sendLine("пнут " + target);
    return;
  }

  if (getCharState().hasSkill("заколоть")) {
    if (!prompt.match(/ Зк:[1-9]/)) {
      sendLine("зако " + target);
    } else {
      sendLine("");
    }
    return;
  }
  */

  sendLine("закол " + target);
};