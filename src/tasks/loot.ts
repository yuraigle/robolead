import { PRIOR_SCEN_LOOT } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { cmdLightOff, cmdLightOn } from "../config";
import { getRoomState } from "../state";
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

const CMD_LOOT_FINISH = "бро все.ингр";

const LOOT_FINISHED: RegExp[] = [
  /^Вы бросили .+\.$/,
  /^У вас нет ничего похожего на 'ингр'\.$/,
];

// vnum => 1 - видели труп, 2 - видели прах, 3 - оба; переживает бегство и возврат
const diedRooms = new Map<number, number>();
let isDark: boolean = false;
let lootPending: boolean = false; // ждём подтверждения, что полутали
let lootSentAt: number = 0;

const markDied = (mask: number): void => {
  const vnum = getRoomState().vnum;
  if (vnum <= 0) return;
  diedRooms.set(vnum, (diedRooms.get(vnum) ?? 0) | mask);
};

registerTrigger(rxSmbDied1, () => markDied(1));
registerTrigger(rxSmbDied2, () => markDied(2));
registerTrigger(rxIsDark, () => (isDark = true));

for (const rx of LOOT_FINISHED) {
  registerTrigger(rx, () => (lootPending = false));
}

const resetRoom = (): void => {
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

  const vnum = getRoomState().vnum;
  let diedMask = diedRooms.get(vnum) ?? 0;
  if (diedMask === 0) return false; // лутать нечего

  // в темноте с одним трупом проще общая команда, фонарь не нужен
  if (isDark && diedMask === 1) diedMask = 3;

  const lootCmd = CMD_LOOT[diedMask - 1] ?? CMD_LOOT[2]!;
  const parts: string[] = [];
  if (isDark && diedMask === 2) parts.push(cmdLightOn);
  parts.push(lootCmd);
  if (isDark && diedMask === 2) parts.push(cmdLightOff);
  parts.push(CMD_LOOT_FINISH);

  sendLine(parts.join(";"));
  diedRooms.delete(vnum);
  lootPending = true;
  lootSentAt = Date.now();
  return true;
}, PRIOR_SCEN_LOOT);
