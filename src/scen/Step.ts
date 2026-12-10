import { sendLine, showMe } from "../api";
import { cmdLightOff, cmdLightOn } from "../config";
import { getWorldState, setCurrentScenario } from "../state";
import { startTerror } from "../tasks/terror";
import { setWaiting } from "../tasks/walker";

export class Step {
  private readonly vnum: number;
  private readonly act: string;

  constructor(vnum: number, act: string) {
    this.vnum = vnum;
    this.act = act;
  }

  public getVnum = (): number => this.vnum;
  public getAct = (): string => this.act;
  public toString = (): string => `${this.vnum}:${this.act}`;

  public processAct = (): void => {
    if (this.act === "fin") {
      setCurrentScenario(null);
      showMe("Сценарий завершён");
      return;
    }

    const loadMatch = this.act.match(/^LOAD_MOBS( WHERE)? (.*)$/);
    if (loadMatch) {
      const sqlWhere = loadMatch[2] || "1 = 0";
      const count = getWorldState().loadMobsForQuery(sqlWhere);
      showMe(`Загружено мобов: ${count}`);
      sendLine("");
      return;
    }

    const waitMatch = this.act.match(/^WAIT_TIMEOUT\s+(\d+)\s+(.*)$/);
    if (waitMatch) {
      const rx = new RegExp(waitMatch[2]!.trim());
      const till = Date.now() + parseInt(waitMatch[1]!, 10) * 1000;
      setWaiting(rx, till);
      sendLine("");
      return;
    }

    // обход зоны отсюда и до endsVnum; сценарий продолжится, когда террор закончится
    const terrorMatch = this.act.match(
      /^TERROR_TILL (\d+)(?: EXCLUDE ([\d,]+))?$/,
    );
    if (terrorMatch) {
      const excludes = terrorMatch[2]
        ?.split(",")
        .map(Number)
        .filter((v) => v > 0);
      startTerror(Number(terrorMatch[1]), excludes);
      return;
    }

    for (const s of this.act.split(";")) {
      if (s === "%light1%") {
        sendLine(cmdLightOn);
      } else if (s === "%light0%") {
        sendLine(cmdLightOff);
      } else {
        sendLine(s);
      }
    }
  };
}
