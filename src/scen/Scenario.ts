import { readFile } from "../api";
import { getPathFinder } from "../state";
import { Step } from "./Step";

export class Scenario {
  private steps: Array<Step> = new Array<Step>();
  private current: number = 0;
  private paused: boolean = false;
  public getSteps = (): Array<Step> => this.steps;
  public isPaused = (): boolean => this.paused;
  public incrementCurrent = (): void => {
    this.current++;
  };
  public toString = (): string => this.steps.map((s) => s.toString()).join("|");
  public getCurrentStep = (): Step | undefined => this.steps[this.current];
  public getPrevStep = (): Step | undefined => this.steps[this.current - 1];
  public pause = (): void => {
    this.paused = true;
  };
  public resume = (): void => {
    this.paused = false;
  };

  public reset = (): void => {
    this.current = 0;
    this.paused = false;
  };

  public static fromText = (text: string): Scenario => {
    const result: Array<Step> = [];
    let currentRoom: number | null = null;
    let block: string = "СЦЕНАРИЙ";

    for (const rawLine of text.split(/\r?\n/)) {
      const withoutComment = rawLine.replace(/(^|\s)#.*$/, "").trim();
      if (withoutComment.length === 0) continue;

      for (const part of withoutComment.split("|")) {
        const line = part.trim();
        if (line.length === 0) continue;

        const header = line.match(/^\[(.+)\]$/);
        if (header) {
          block = header[1]!.trim().toUpperCase();
          continue;
        }

        if (block !== "СЦЕНАРИЙ") {
          throw new Error(`Неизвестный блок [${block}]`);
        }

        if (line.startsWith("ROOM:")) {
          const vnumStr = line.slice("ROOM:".length).trim();
          const vnum = Number(vnumStr);
          currentRoom = vnumStr === "" || Number.isNaN(vnum) ? null : vnum;
          continue;
        }

        if (line.startsWith("DO:")) {
          if (currentRoom === null) continue;
          const act = line.slice("DO:".length).trim();
          if (act.length === 0) continue;
          result.push(new Step(currentRoom, act));
          continue;
        }

        const matchInclude = line.match(/^INCLUDE (.*?)$/);
        if (matchInclude) {
          result.push(...Scenario.fromFile(matchInclude[1] || "").getSteps());
          continue;
        }

        const matchWalk = line.match(/^WALK (\d+):(\d+)$/);
        if (matchWalk) {
          const from = Number(matchWalk[1]);
          const to = Number(matchWalk[2]);
          const steps = getPathFinder().findPath(from, to);
          if (steps === null) throw new Error(`Путь не найден: ${from} -> ${to}`);
          result.push(...steps);
          continue;
        }

        const colon = line.indexOf(":");
        if (colon <= 0) continue;
        const vnum = Number(line.slice(0, colon));
        const act = line.slice(colon + 1).trim();
        if (Number.isNaN(vnum) || !act) continue;
        result.push(new Step(vnum, act));
      }
    }

    const scen = new Scenario();
    scen.getSteps().push(...result);
    return scen;
  };

  public static fromFile = (filename: string): Scenario => {
    const content = readFile("./scenarios/" + filename);
    return Scenario.fromText(content);
  };
}
