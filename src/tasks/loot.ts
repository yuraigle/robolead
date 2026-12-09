import { PRIOR_SCEN_LOOT } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { isBattlePrompt, isGamePrompt } from "../utils";

// кто-то умер в комнате: 1 - остался труп, 2 - рассыпался в прах (добыча на полу)
const rxSmbDied1: RegExp = / (?:его|ее) душа медленно подымается в небеса\.$/;
const rxSmbDied2: RegExp = /^(.+) вспыхнул[аои]? и рассыпал.?с. в прах\.$/;
const rxIsDark: RegExp = /^Слишком темно\.\.\.$/;

const CMD_LOOT = [
  "вз все все.труп", // 1) есть трупы
  "вз все;бро все.труп", // 2) есть прах на полу
  "вз все;вз все все.труп;бро все.труп", // 3) и то, и то
];

const CMD_LIGHT_ON = "снят ОФФ;держ фонарь";
const CMD_LIGHT_OFF = "снят фонарь;держ ОФФ";
const CMD_LOOT_FINISH = "бро все.ингр";

const LOOT_FINISHED: RegExp[] = [
  /^Вы бросили .+\.$/,
  /^У вас нет ничего похожего на 'ингр'\.$/,
];

let diedMask: number = 0; // 1 - видели труп, 2 - видели прах, 3 - оба
let isDark: boolean = false;
let lootPending: boolean = false; // ждём подтверждения, что полутали
let lootSentAt: number = 0;

registerTrigger(rxSmbDied1, () => (diedMask |= 1));
registerTrigger(rxSmbDied2, () => (diedMask |= 2));
registerTrigger(rxIsDark, () => (isDark = true));

for (const rx of LOOT_FINISHED) {
  registerTrigger(rx, () => (lootPending = false));
}

const resetRoom = (): void => {
  diedMask = 0;
  isDark = false;
  lootPending = false;
};
registerTrigger(/^Вы поплелись /, resetRoom);
registerTrigger(/^Вы быстро убежали с поля битвы\.$/, resetRoom);

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (isBattlePrompt(prompt)) return false;

  if (lootPending) {
    if (Date.now() - lootSentAt > 15000) lootPending = false;
    else return true;
  }

  if (diedMask === 0) return false; // лутать нечего

  // в темноте с одним трупом проще общая команда, фонарь не нужен
  if (isDark && diedMask === 1) diedMask = 3;

  const lootCmd = CMD_LOOT[diedMask - 1] ?? CMD_LOOT[2]!;
  const parts: string[] = [];
  if (isDark && diedMask === 2) parts.push(CMD_LIGHT_ON);
  parts.push(lootCmd);
  if (isDark && diedMask === 2) parts.push(CMD_LIGHT_OFF);
  parts.push(CMD_LOOT_FINISH);

  sendLine(parts.join(";"));
  diedMask = 0;
  lootPending = true;
  lootSentAt = Date.now();
  return true;
}, PRIOR_SCEN_LOOT);
