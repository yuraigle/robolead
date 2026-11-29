import { registerAlias, showMe } from "../api";
import { setCurrentScenario } from "../state";
import { Scenario } from "./Scenario";

registerAlias("_днз_тест", () => {
    setCurrentScenario(Scenario.fromFile("днз/тест.txt"));
});
