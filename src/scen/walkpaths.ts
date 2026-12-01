import { registerAlias, registerBindkey, sendLine, showMe } from "../api";
import { setCurrentScenario } from "../state";
import { Scenario } from "./Scenario";

registerAlias("_днз_тест", () => {
    setCurrentScenario(Scenario.fromFile("днз/тест.txt"));
});

registerBindkey("F10", () => {
    setCurrentScenario(Scenario.fromFile("вышгород/хоромы_644.txt"));
    showMe("Запущен сценарий");
    sendLine("см");
});

registerBindkey("F11", () => {
    setCurrentScenario(null);
    showMe("Остановлен сценарий");
});
