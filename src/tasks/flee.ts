import { registerPromptHook, sendLine } from "../api";
import { getCharState } from "../state";
import { PRIOR_STABER_FLEE } from "../actionsQueue";

let lastCmdSent: number = 0;

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт
    if (!prompt.match(/]/)) return false; // только в бою

    const now = Date.now();
    if (now - lastCmdSent < 1000) return false; // не спамим

    if (getCharState().skills.has('заколоть')) {
        sendLine("беж;подк;спря");
        lastCmdSent = now;
        return true;
    }

    return false;
}, PRIOR_STABER_FLEE);