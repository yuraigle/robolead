import { registerPromptHook, registerTrigger, sendLine } from "../api";
import {
  getCharState,
  getRoomsGraph,
  getRoomState,
  getWorldState,
} from "../state";
import { DIR, type Dir } from "../domain/RoomsGraph";
import { PRIOR_STABER_FLEE } from "../actionsQueue";
import { rxMobGone } from "../state/mobs";
import { isBattlePrompt, isGamePrompt } from "../utils";

let lastCmdSent: number = 0;
let battleVnum: number = 0; // клетка, где шёл последний бой
let preferredDir: Dir | null = null; // куда бежать: к пройденной клетке
let cantFlee: boolean = false;

const rxCantFlee: RegExp[] = [
  /^ПАНИКА ОВЛАДЕЛА ВАМИ\. Вы не смогли сбежать!/,
  /^Невидимые оковы мешают вам сбежать\./,
  / вашу попытку заколоть его!$/,
];
for (const rx of rxCantFlee) {
  registerTrigger(rx, () => (cantFlee = true));
}

const rxTryFleeAgain: RegExp[] = [/^Вы поплелись /, ...rxMobGone];
for (const rx of rxTryFleeAgain) {
  registerTrigger(rx, () => (cantFlee = false));
}

// направление к соседней уже пройденной клетке (террор), null если такой нет
// или клетки нет в графе
const findVisitedDir = (vnum: number): Dir | null => {
  const exits = getRoomsGraph().get(vnum);
  if (!exits) return null;
  const { visitedRooms } = getWorldState();
  for (const dir of Object.keys(DIR) as Dir[]) {
    if (visitedRooms.has(exits[DIR[dir]])) return dir;
  }
  return null;
};

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (!isBattlePrompt(prompt)) return false;

  battleVnum = getRoomState().vnum;
  preferredDir = findVisitedDir(battleVnum);

  if (cantFlee) return false; // сбежать не можем — дерёмся дальше

  const now = Date.now();
  if (now - lastCmdSent < 1000) return false; // не спамим

  if (getCharState().skills.has("заколоть")) {
    sendLine(preferredDir ? `беж ${preferredDir};подк;спря` : "беж;подк;спря");
    lastCmdSent = now;
    return true;
  }

  return false;
}, PRIOR_STABER_FLEE);

// сбежали из боя — моб остался жив; возвращаем клетку боя в обход террора,
registerTrigger(/^Вы быстро убежали с поля битвы\.$/, () => {
  cantFlee = false;
  if (battleVnum > 0) getWorldState().markRoomUnvisited(battleVnum);
});
