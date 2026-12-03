import { registerPromptHook, sendLine, stripANSI } from "../api";
import { PRIOR_FRESH_ME } from "../actionsQueue";

let lastFresh: number = 0;

registerPromptHook((prompt: string) => {
    const promptUc = stripANSI(prompt);
    const movesMatch = promptUc.match(/\s+(\d+)M /);
    if (!movesMatch) return false;

    const moves = Number(movesMatch[1]);
    if (movesMatch[1] === "0" || moves < 20) {
        const now = Date.now();
        if (now - lastFresh > 10_000) {
            sendLine("пить мех.красн");
            lastFresh = now;
        }
        return true;
    }

    return false;
}, PRIOR_FRESH_ME);
