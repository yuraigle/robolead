import { getRoomsGraph } from ".";
import { getColor, registerAlias, registerTrigger, sendLine } from "../api";
import { getRoomState } from "./RoomState";
import { getWorldState } from "./WorldState";

registerTrigger(/ потерпела неудачу и развеялась по воздуху\.$/, () => {
  getWorldState().noMagicRooms.add(getRoomState().vnum);
});

registerTrigger(/^Здесь слишком мирно, чтобы начинать драку\.\.\.$/, () => {
  getWorldState().noAgroRooms.add(getRoomState().vnum);
});

registerTrigger(/^\*?Тут вы чувствуете себя в безопасности\.$/, () => {
  getWorldState().noAgroRooms.add(getRoomState().vnum);
});

registerAlias("_сохранить_комнаты", () => {
  getRoomsGraph().save();
});

registerAlias("_неагр_вкл", () => {
  getWorldState().loadMobsForQuery("1=0")
});

registerAlias("_неагр_выкл", () => {
  getWorldState().loadMobsForZone(getRoomState().getZone());
});

/*
Видимые выходы:
Юг     - [18220] Ярмарочная площадь
*/
let exitsScan: boolean = false;
const dirs = ["Север", "Восток", "Юг", "Запад", "Вверх", "Вниз"];
const dirLetters = ["n", "e", "s", "w", "u", "d"] as const;
const rxExitsScan = new RegExp(
  `^(${dirs.join("|")}) +- \\[ *(\\d{4,6})\\] .*$`,
);

registerTrigger(/^Видимые выходы:$/, () => (exitsScan = true));
registerTrigger(/^$/, () => (exitsScan = false));
registerTrigger(rxExitsScan, (m, lineCL) => {
  if (!exitsScan) return;
  if (getColor(lineCL, 1) !== "H") return;

  const idx = dirs.indexOf(m[1]!);
  const dir = dirLetters[idx]!;
  const num: number = Number(m[2]);
  const vnum = getRoomState().vnum;

  if (vnum && dir && num) {
    getRoomsGraph().setExit(vnum, dir, num);
  }
});

let rangerMode: boolean = false;
registerAlias("_разведка_вкл", () => (rangerMode = true));
registerAlias("_разведка_выкл", () => (rangerMode = false));
registerTrigger(/^\[ Exits/, () => {
  if (!rangerMode) return;
  const { vnum } = getRoomState();
  const hasExits: boolean = !!getRoomsGraph().get(vnum);
  if (!hasExits) {
    sendLine("выходы");
  }
});
