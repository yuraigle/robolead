import { PRIOR_HIDE, PRIOR_INFO } from "../actionsQueue";
import { getCharState } from "../state";
import { sendLine, registerTrigger, registerPromptHook, stripANSI } from "../api";

const rxStartHide: RegExp[] = [
    /^Хорошо, вы попытаетесь спрятаться\./,
];

const rxStopHide: RegExp[] = [
    /^Вы прекратили прятаться\./,
    /^Вы стали заметны окружающим\./,
];

let lastCmdSent: number = 0;
let imHidden: boolean = false;

for (const rx of rxStartHide) {
    registerTrigger(rx, () => (imHidden = true));
}

for (const rx of rxStopHide) {
    registerTrigger(rx, () => (imHidden = false));
}

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

    const promptUc = stripANSI(prompt);
    if (promptUc.match(/\[/)) return false; // в бою не прячемся

    if (imHidden) return false;

    const skills = getCharState().skills;
    if (!skills.has("спрятаться")) return false;

    const now = Date.now();
    if (now - lastCmdSent > 10000) {
        sendLine(skills.has("подкрасться") ? "подкр;спрят" : "спрят");
        lastCmdSent = now;
        return true;
    }

    return false;
}, PRIOR_HIDE);

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

    const promptUc = stripANSI(prompt);
    if (promptUc.match(/\[/)) imHidden = false; // в бою прятание слетает

    return false;
}, PRIOR_INFO);
