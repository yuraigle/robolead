import { PRIOR_SCEN_MOVE } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine, showMe, stripANSI } from "../api";
import type { Scenario } from "../scen/Scenario";
import type { Step } from "../scen/Step";
import { getCurrentScenario, getRoomState, setCurrentScenario } from "../state";

let rxWaitFor: RegExp | null = null;
let rxWaitTill: number | null = null;
let waitRoomSince: number = 0;

export const setWaiting = (rx: RegExp, till: number): void => {
    rxWaitFor = rx;
    rxWaitTill = till;
}

registerTrigger(/^(.*)$/, (m) => {
  if (rxWaitFor && rxWaitFor.test(m[1]!)) {
    showMe("Дождались строку " + rxWaitFor);
    rxWaitFor = rxWaitTill = null;
  }
});

setInterval(() => {
  if (rxWaitTill && Date.now() > rxWaitTill) {
    rxWaitFor = rxWaitTill = null;
    sendLine("");
  }
}, 1000);

// На промте обрабатываем шаги сценария, если он есть
registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт

    const scen: Scenario | null = getCurrentScenario();
    if (!scen) return false; // нет сценария
    const step: Step | undefined = scen.getCurrentStep();

    const promptUc = stripANSI(prompt);
    if (promptUc.match(/\[/)) {
        waitRoomSince = 0;
        return false;
    }

    if (!step) {
        setCurrentScenario(null);
        showMe("Сценарий завершён");
        return false;
    }

    if (getRoomState().vnum != step.getVnum()) {
        if (waitRoomSince === 0) waitRoomSince = Date.now();
        showMe("По сценарию ожидается комната " + step.getVnum());
        return false;
    }

    waitRoomSince = 0; // в нужной клетке — ждать больше нечего

    if (scen.isPaused()) {
        showMe("Сценарий на паузе");
        return false;
    }

    // если по сценарию задержка WAIT_TIMEOUT
    if (rxWaitTill) {
        if (Date.now() < rxWaitTill) {
            return true; // ничего не делаем, ждём
        } else {
            rxWaitFor = rxWaitTill = null; // дождались
        }
    }

    scen.incrementCurrent();
    step.processAct();
    return true;
}, PRIOR_SCEN_MOVE);
