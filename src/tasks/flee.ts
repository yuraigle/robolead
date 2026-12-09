import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { getCharState, getRoomState } from "../state";
import { PRIOR_STABER_FLEE } from "../actionsQueue";
import { rxMobGone } from "../state/mobs";
import { markRoomUnvisited } from "./terror";
import { isBattlePrompt, isGamePrompt } from "../utils";

let lastCmdSent: number = 0;
let battleVnum: number = 0; // клетка, где шёл последний бой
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

registerPromptHook((prompt: string) => {
  if (!isGamePrompt(prompt)) return false;
  if (!isBattlePrompt(prompt)) return false;

  battleVnum = getRoomState().vnum;

  if (cantFlee) return false; // сбежать не можем — дерёмся дальше

  const now = Date.now();
  if (now - lastCmdSent < 1000) return false; // не спамим

  if (getCharState().skills.has("заколоть")) {
    sendLine("беж;подк;спря");
    lastCmdSent = now;
    return true;
  }

  return false;
}, PRIOR_STABER_FLEE);

// сбежали из боя — моб остался жив; возвращаем клетку боя в обход террора,
registerTrigger(/^Вы быстро убежали с поля битвы\.$/, () => {
  cantFlee = false;
  if (battleVnum > 0) markRoomUnvisited(battleVnum);
});
