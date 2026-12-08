import { PRIOR_CHECKROOM } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { rxMobGone } from "../state/mobs";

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

for (const rx of LOOK_NEEDED) {
  registerTrigger(rx, () => (lookPending = true));
}

registerPromptHook((prompt: string) => {
  if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт
  if (!lookPending) return false; // нечего смотреть

  // команда уже отправлена — ждём описание комнаты, остальным хукам стоп
  if (Date.now() - lookSentAt < 4000) return true;

  sendLine("смот");
  lookSentAt = Date.now();
  return true;
}, PRIOR_CHECKROOM);
