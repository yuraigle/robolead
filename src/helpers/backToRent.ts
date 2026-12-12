import { registerTrigger, sendLine, showMe } from "../api";
import { Scenario } from "../scen/Scenario";
import { setCurrentScenario } from "../state";

const HOME_ZONE = 498; // Замок ДНЗ
const RENT_VNUM = 49819; // Рента ДНЗ

let pendingRecall = false;

registerTrigger(/^Вы зачитали свиток возврата/, () => {
  pendingRecall = true;
});

registerTrigger(/^(.*?) \[([0-9]{4,6})\]$/, (m, lineCL) => {
  if (!pendingRecall) return;
  pendingRecall = false;

  const vnum = Number(m[2]);
  if (Math.floor(vnum / 100) !== HOME_ZONE || vnum === RENT_VNUM) return;

  try {
    const scen = Scenario.fromText(`WALK ${vnum}:${RENT_VNUM}`);
    setCurrentScenario(scen);
    sendLine("см");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    showMe(`Не удалось проложить путь до ренты: ${msg}`);
  }
});
