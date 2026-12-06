import { registerPromptHook, registerTrigger, sendLine } from "../api";
import { getCharState, getRoomState } from "../state";
import { PRIOR_STABER_FLEE } from "../actionsQueue";
import { markRoomUnvisited } from "./terror";

let lastCmdSent: number = 0;
let battleVnum: number = 0; // клетка, где шёл последний бой

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт
    if (!prompt.match(/]/)) return false; // только в бою

    battleVnum = getRoomState().vnum;

    const now = Date.now();
    if (now - lastCmdSent < 1000) return false; // не спамим

    if (getCharState().skills.has('заколоть')) {
        sendLine("беж;подк;спря");
        lastCmdSent = now;
        return true;
    }

    return false;
}, PRIOR_STABER_FLEE);

// сбежали из боя — моб остался жив; возвращаем клетку боя в обход террора,
registerTrigger(/^Вы быстро убежали с поля битвы\.$/, () => {
    if (battleVnum > 0) markRoomUnvisited(battleVnum);
});
