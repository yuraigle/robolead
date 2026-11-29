import { readFile, registerAlias, showMe } from "../api";

export function runScenarioFile(relPath: string) {
  showMe("Запущен сценарий " + relPath);
  const text = readFile(relPath);
  for (const line of text.split(/\r?\n/)) {
    showMe(line);
  }
}

registerAlias("_выш_хоромы", () => {
    runScenarioFile("scenarios/вышгород/хоромы_644.txt");
});
