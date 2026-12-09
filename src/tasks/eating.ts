import { PRIOR_EATING } from "../actionsQueue";
import { isNoMagicRoom } from "../state";
import { sendLine, registerTrigger, registerPromptHook } from "../api";
import { isBattlePrompt, isGamePrompt } from "../utils";

let imHungry: boolean = false;
let lastCmdSent: number = 0;

const rxHungry = [
  /^Вы голодны\./,
  /^Вы очень голодны\./,
  /^Вы готовы сожрать быка\./,
  /^Вас мучает жажда\./,
  /^Вас сильно мучает жажда\./,
  /^Вам хочется выпить озеро\./,
];

const rxEaten = [
  /^Вы почувствовали себя наевш/,
  /^Вы почувствовали себя едва менее голодн/,
];

for (const rx of rxHungry) {
  registerTrigger(rx, () => (imHungry = true));
}

for (const rx of rxEaten) {
  registerTrigger(rx, () => (imHungry = false));
}

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (isBattlePrompt(prompt)) return false;
  if (isNoMagicRoom()) return false;

  if (imHungry) {
    const now = Date.now();
    if (now - lastCmdSent > 4000) {
      sendLine("пить боч.синим");
      lastCmdSent = now;
    }

    return true; // пока не поел, не пускаем обработчик выше
  }

  return false;
}, PRIOR_EATING);
