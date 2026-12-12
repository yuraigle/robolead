import { registerTrigger, sendLine } from "../api";
import { getCharState } from "../state";

registerTrigger(/^Вы зачитали /, () => {
  const name = getCharState().name;
  const prof = getCharState().prof;
  sendLine(`держ ${name}.ОФФ;наде ${name}.ЩИТ щит;воор ${name}.ДВУРУЧ обе`);
});
