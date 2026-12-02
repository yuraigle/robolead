import { listDir, registerAlias, registerBindkey, sendLine, showMe } from "../api";
import { getCurrentScenario, getRoomState, setCurrentScenario } from "../state";
import { Scenario } from "./Scenario";

const scenariosMap: Map<number, string> = new Map();

try {
  for (const entry of listDir("scenarios", 4)) {
    if (entry.endsWith("/")) continue;
    const zone = /_(\d+)\.txt$/.exec(entry)?.[1];
    if (zone) scenariosMap.set(Number(zone), entry);
  }
  showMe(`Найдены сценарии для ${scenariosMap.size} зон`);
} catch (err) {
  showMe(`listDir: ${err instanceof Error ? err.message : String(err)}`);
}

registerAlias("_днз_тест", () => {
    setCurrentScenario(Scenario.fromFile("днз/тест.txt"));
});

registerBindkey("F10", () => {
    const scen = getCurrentScenario();
    if (scen === null) {
        showMe("Нет активного сценария");
        return;
    }
    if (scen.isPaused()) {
        scen.resume();
        showMe("Сценарий продолжен");
    } else {
        scen.pause();
        showMe("Сценарий на паузе");
    }
});

registerBindkey("F11", () => {
    if (getCurrentScenario() !== null) {
        setCurrentScenario(null);
        showMe("Остановлен сценарий");
        return;
    }

    const zone = getRoomState().getZone();
    const file = scenariosMap.get(zone);

    if (file === undefined) {
        showMe(`Нет сценария для зоны ${zone}`);
        return;
    }

    setCurrentScenario(Scenario.fromFile(file));
    showMe(`Запущен сценарий ${file}`);
    sendLine("см");
});
