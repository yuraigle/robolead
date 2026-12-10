import { getRoomState, getWorldState, isNoAgroRoom } from ".";
import { PRIOR_INFO } from "../actionsQueue";
import type { Mob } from "../domain/Mob";
import { equalsIgnoreCase, isBattlePrompt, isGamePrompt } from "../utils";

import { registerTrigger, registerPromptHook, showMe } from "../api";

// мобы в комнате - между автовыходами и пустой строкой
let mobsScan: boolean = false;
let seenExits: boolean = false;
let mobsLines: string[] = [];
registerTrigger(/^\[ Exits: /, () => {
  mobsScan = true;
  seenExits = true;
  mobsLines = [];
});
registerTrigger(/^(.+)$/, (m: string[]) => {
  if (mobsScan) mobsLines.push(m[0]!);
});
registerTrigger(/^$/, () => (mobsScan = false));

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (!seenExits) return false; // если видели Exits, обновляем список мобов
  seenExits = false;

  const { mobsInRoom } = getRoomState();
  mobsInRoom.clear();
  for (const line of mobsLines) {
    const mob = guessMobFromLine(line);
    if (mob) mobsInRoom.add(mob);
  }

  if (mobsInRoom.size > 0) {
    showMe(`[debug] ${[...mobsInRoom].map((m) => m.ALIAS)}`);
  }

  if (getRoomState().mobsInRoom.size === 0 || isNoAgroRoom()) {
    getWorldState().visitedRooms.add(getRoomState().vnum);
  }

  return false;
}, PRIOR_INFO);

export const rxMobGone: RegExp[] = [
  /^(.+) мертв.?, (?:его|ее) душа медленно подымается в небеса\.$/,
  /^(.+) вспыхнул[аои]? и рассыпал.?с. в прах\.$/,
  /^(.+) сбежал.? (?:на [а-я]+|вверх|вниз)\.$/,
  /^(.+) уш(?:ел|ла|ло|ли) (?:на [а-я]+|вверх|вниз)\.$/,
  /^(.+) уплыл.? (?:на [а-я]+|вверх|вниз)\.$/,
  /^(.+) уехал.? (?:на [а-я]+|вверх|вниз)\.$/,
];

for (const rx of rxMobGone) {
  registerTrigger(rx, (m) => {
    const name = m[1]!;
    const mob = [...getRoomState().mobsInRoom].find((mob) =>
      equalsIgnoreCase(name, mob.NAME_IME),
    );
    if (mob) getRoomState().mobsInRoom.delete(mob);
  });
}

const guessMobFromLine = (line1: string): Mob | null => {
  let line = line1;
  line = line.replace(/\([а-я]+ аура\)/, "");
  line = line.replace(/\(аура [а-я]+\)/, ""); // (аура воды) Мелкая уклейка
  line = line.replace(/\(летит\) /, "");
  line = line.replace(/\(невидим.?\) /, "");
  line = line.replace(/\(спрятал...?\) /, "");
  line = line.replace(/\(замаскировал...?\) /, "");
  line = line.trim();
  if (!line) return null;

  const m1 = line.match(
    /^([^:]+) [а-я]+ здесь(, без сознания|, при смерти)?\.$/,
  );
  const m2 = line.match(/^([^:]+) сражается с .*!$/);
  const ime = m1 ? m1[1] : m2 ? m2[1] : null;

  if (ime) {
    const mob1 = getWorldState()
      .possibleMobs.keys()
      .find((m) => equalsIgnoreCase(ime, m.NAME_IME));
    if (mob1) return mob1;
  }

  const mob2 = getWorldState()
    .possibleMobs.keys()
    .find((m) => line == m.DESCR);
  if (mob2) return mob2;

  return null;
};
