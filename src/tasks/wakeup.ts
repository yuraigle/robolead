import { PRIOR_WAKEUP } from "../actionsQueue";
import { getCharState } from "../state";
import { sendLine, registerTrigger, registerPromptHook } from "../api";
import { isGamePrompt } from "../utils";

const rxSleeping: RegExp[] = [/^Сделать это в ваших снах\?/];

const rxAwake: RegExp[] = [/^Вы встали\./, /^Вы поплелись /];

let lastCmdSent: number = 0;
let imSleeping: boolean = false;

for (const rx of rxSleeping) {
  registerTrigger(rx, () => (imSleeping = true));
}

for (const rx of rxAwake) {
  registerTrigger(rx, () => {
    imSleeping = false;
    lastCmdSent = 0;
  });
}

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;

  if (imSleeping) {
    const now = Date.now();
    if (now - lastCmdSent > 3000) {
      sendLine(`гг ! лечи .${getCharState().name};просн;вста`);
      lastCmdSent = now;
    }
    return true; // пока не проснулся, не пускаем обработчик выше
  }

  return false;
}, PRIOR_WAKEUP);
