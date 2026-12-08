import { getColor, registerAlias, registerTrigger, showMe } from "../api";
import { getCharState } from "./CharState";

registerAlias("_дебаг_персонажа", () => showMe(getCharState().toString()));

registerTrigger(
  / {2}Вы ([А-ЯЁ][а-яё]+), ([а-я]+)\. Ваши показатели:$/,
  (m: string[]) => {
    getCharState().name = m[1]!;
    getCharState().prof = m[2]!;
  },
);

let skillsHeaderSeen: boolean = false;
registerTrigger(
  /^Вы владеете следующими умениями:/,
  () => (skillsHeaderSeen = true),
);
registerTrigger(/^$/, () => (skillsHeaderSeen = false));
registerTrigger(/^.{6}[а-яё ]+\s+\(.*\)/, (m) => {
  if (!skillsHeaderSeen) return;
  getCharState().skills.add(m[0]!.substring(6, 31).trim());
});

let affectsHeaderSeen: boolean = false;
registerTrigger(/^Аффекты: (.+)$/, (m: string[], lineCL: string) => {
  if (getColor(lineCL, 1) !== "D") return;
  affectsHeaderSeen = true;
  getCharState().affects.clear();
  parseAffects(m[1]!);
});
registerTrigger(/^(.+)$/, (m: string[], lineCL: string) => {
  if (!affectsHeaderSeen) return;
  if (getColor(lineCL, 1) !== "D") return;
  if (m[0]!.startsWith("Аффекты")) return;
  parseAffects(m[1]!);
});
registerTrigger(/^$/, () => (affectsHeaderSeen = false));

const parseAffects = (s: string): void => {
  s.split(/, ?/)
    .map((s) => s.trim())
    .filter((s) => !!s && s !== "ничего")
    .forEach((s) => getCharState().affects.add(s));
};
