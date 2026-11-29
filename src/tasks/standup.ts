import { PRIOR_STANDUP } from "../actionsQueue";

const { sendLine, registerTrigger, registerPromptHook } = globalThis.bylinter;

const rxSitting: RegExp[] = [
    /^Вам лучше встать на ноги!/,
    /^Пожалуй, вам лучше встать на ноги\./,
    /^Нет\.\.\. Вы слишком расслаблены\.\.\./,
    /^Вас повалило на землю\./,
];

const rxStanding: RegExp[] = [
    /^Вы встали\./,
    /^А вы уже стоите\./,
    /^Вы дрались лежа\? Это что-то новенькое\./,
    /^Вы поплелись /,
];

let lastCmdSent: number = 0;
let imSitting: boolean = false;

for (const rx of rxSitting) {
    registerTrigger(rx, () => (imSitting = true));
}

for (const rx of rxStanding) {
    registerTrigger(rx, () => {
        imSitting = false;
        lastCmdSent = 0;
    });
}

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

    if (imSitting) {
        const now = Date.now();
        if (now - lastCmdSent > 3000) {
            sendLine("вст");
            lastCmdSent = now;
        }
        return true; // пока не встал, не пускаем обработчик выше
    }

    return false;
}, PRIOR_STANDUP);
