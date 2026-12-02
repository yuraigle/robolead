import { registerPromptHook, sendLine, stripANSI } from "../api";
import { getCharState } from "../state";
import { PRIOR_FIGHT_SKILL } from "../actionsQueue";

let lastCmdSent: number = 0;

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

    const promptUc = stripANSI(prompt);
    if (!promptUc.match(/\[/)) return false; // трюки только в бою

    const hasLagOz = promptUc.match(/ ОЗ:[1-9]/);
    if (hasLagOz) return false;

    const now = Date.now();
    if (now - lastCmdSent < 1000) return false; // не спамим

    if (getCharState().skills.has('подножка') && !promptUc.match(/ Пд:[1-9]/)) {
        sendLine("подножка");
        lastCmdSent = now;
        return true;
    }

    return false;
}, PRIOR_FIGHT_SKILL);