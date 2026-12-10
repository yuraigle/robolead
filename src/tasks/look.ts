import { PRIOR_CHECKROOM, PRIOR_CHECKROOM_URGENT } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { rxMobGone } from "../state/mobs";
import { isBattlePrompt, isGamePrompt } from "../utils";

// ситуации, когда не уверен, кто в комнате есть
const LOOK_NEEDED: RegExp[] = [...rxMobGone];

// сервер не нашёл цель для атаки — смотрим до того, как agro.ts ударит снова
const LOOK_URGENT: RegExp[] = [
  /^Кого вы так сильно ненавидите, что хотите заколоть\?$/,
  /^Вы не видите цели\.$/,
  /^Кого вы собираетесь подсечь\?$/,
];

let lookPending: boolean = false; // ждём описание комнаты
let lookSentAt: number = 0;

// В новой клетке таймер ожидания сбрасывается
registerTrigger(/^Вы поплелись /, () => (lookSentAt = 0));
registerTrigger(/^\[ Exits:/, () => (lookPending = false));

const scheduleLook = (): void => {
  if (!lookPending) lookSentAt = 0;
  lookPending = true;
};

// Чтобы поторопить "смотр" после смерти или ухода моба
for (const rx of LOOK_NEEDED) {
  registerTrigger(rx, scheduleLook);
}

for (const rx of LOOK_URGENT) {
  registerTrigger(rx, scheduleLook);
}

const lookHook = (prompt: string): boolean => {
  if (!isGamePrompt(prompt)) return false;
  if (isBattlePrompt(prompt)) return false;
  if (!lookPending) return false; // нечего смотреть

  // команда уже отправлена — ждём описание комнаты, остальным хукам стоп
  if (Date.now() - lookSentAt < 4000) return true;

  sendLine("смот");
  lookSentAt = Date.now();
  return true;
};

registerPromptHook(lookHook, PRIOR_CHECKROOM);
registerPromptHook(lookHook, PRIOR_CHECKROOM_URGENT);
