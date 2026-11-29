import { PRIOR_WAKEUP } from "../actionsQueue";
import { getAppState } from "../state";

const { sendLine, registerTrigger, registerPromptHook } = globalThis.bylinter;

const rxSleeping: RegExp[] = [
    /^Сделать это в ваших снах\?/,
];

const rxAwake: RegExp[] = [
    /^Вы встали\./,
    /^Вы поплелись /,
];

let lastCmdSent: number = 0;
let imSleeping: boolean = false;

for (const rx of rxSleeping) {
    registerTrigger(rx, () => imSleeping = true);
}

for (const rx of rxAwake) {
    registerTrigger(rx, () => {
        imSleeping = false;
        lastCmdSent = 0;
    });
}

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

    if (imSleeping) {
        const now = Date.now();
        if (now - lastCmdSent > 3000) {
            sendLine(`гг ! лечи .${getAppState().CHAR_NAME};просн;вста`);
            lastCmdSent = now;
        }
        return true; // пока не проснулся, не пускаем обработчик выше
    }

    return false;
}, PRIOR_WAKEUP);
