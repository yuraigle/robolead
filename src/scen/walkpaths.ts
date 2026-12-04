import { listDir, readFile, registerAlias, registerBindkey, sendLine, showMe } from "../api";
import { getCurrentScenario, getRoomState, setCurrentScenario } from "../state";
import { isTerrorActive, toggleTerror, toggleTerrorPause } from "../tasks/terror";
import { Scenario } from "./Scenario";

const scenariosMap: Map<number, string> = new Map();

// Загружает пути из файла
const loadRoads = (filename: string): void => {
    try {
        let name: string | null = null;
        let lines: Array<string> = [];
        let count = 0;

        const flush = (): void => {
            if (name !== null && lines.length > 0) {
                const roadName = name;
                const content = lines.join("\n");
                registerAlias("_" + roadName, () => {
                    setCurrentScenario(Scenario.fromText(content));
                    showMe(`Запущен сценарий ${roadName}`);
                    sendLine("см");
                });
                count++;
            }
            lines = [];
        };

        for (const rawLine of readFile(filename).split(/\r?\n/)) {
            const line = rawLine.trim();
            const header = /^\[(.+)\]$/.exec(line);
            if (header) {
                flush();
                name = header[1]!.trim();
                continue;
            }
            if (name === null || line.length === 0) continue;
            lines.push(line);
        }
        flush();
        showMe(`Загружено ${count} путей из ${filename}`);
    } catch (err) {
        showMe(`loadRoads: ${err instanceof Error ? err.message : String(err)}`);
    }
};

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

loadRoads("./scenarios/roads_dnz.txt");

registerBindkey("F9", () => toggleTerror());

registerBindkey("F10", () => {
    if (isTerrorActive()) {
        const paused = toggleTerrorPause();
        showMe(paused ? "Террор на паузе" : "Террор продолжен");
        if (!paused) sendLine("см");
        return;
    }

    const scen = getCurrentScenario();
    if (scen === null) {
        showMe("Нет активного сценария");
        return;
    }
    if (scen.isPaused()) {
        scen.resume();
        showMe("Сценарий продолжен");
        sendLine("см");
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
