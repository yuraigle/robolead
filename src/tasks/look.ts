import { PRIOR_CHECKROOM } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { rxMobGone } from "../state/mobs";
import { isBattlePrompt, isGamePrompt } from "../utils";

// ситуации, когда не уверен, кто в комнате есть
const LOOK_NEEDED: RegExp[] = [
  /^Кого вы так сильно ненавидите, что хотите заколоть\?$/,
  ...rxMobGone,
];

let lookPending: boolean = false; // ждём описание комнаты
let lookSentAt: number = 0;

// В новой клетке таймер ожидания сбрасывается
registerTrigger(/^Вы поплелись /, () => (lookSentAt = 0));
registerTrigger(/^\[ Exits:/, () => (lookPending = false));

// Чтобы поторопить "смотр" после смерти моба
for (const rx of LOOK_NEEDED) {
  registerTrigger(rx, () => {
    if (!lookPending) lookSentAt = 0;
    lookPending = true;
  });
}

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (isBattlePrompt(prompt)) return false;
  if (!lookPending) return false; // нечего смотреть

  // команда уже отправлена — ждём описание комнаты, остальным хукам стоп
  if (Date.now() - lookSentAt < 4000) return true;

  sendLine("смот");
  lookSentAt = Date.now();
  return true;
}, PRIOR_CHECKROOM);
