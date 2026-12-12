import { clr, registerTrigger, wecho } from "./api";

export const tsfmt = (): string => {
  return new Date().toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

// сохранение диалогов в окно №2, доступно по ALT+2
const talks: RegExp[] = [
  /^[А-ЯЁ][а-яё\-]+ (сказал|заметил|заорал|закричал).? : '.+'$/,
  /^[А-ЯЁ][а-яё\-]+ сообщил.? группе : '.+'/,
  /^[А-ЯЁ][а-яё\-]+ сказал.? [А-ЯЁв][а-яё]+ : '.+'/,
  /^[А-ЯЁ][а-яё]+ (дружине|союзникам): '.+'\./,
  /^[А-ЯЁ][а-яё]+ ВАШЕЙ ДРУЖИНЕ: \'.*\'$/,
  /^[А-ЯЁ][а-яё]+ ВАШИМ СОЮЗНИКАМ: \'.*\'$/,
  /^[А-ЯЁ][а-яё\-]+ ответил.? вам : \'.*\'$/,
  /^[А-ЯЁ][а-яё\-]+ прошептал.? [^:\' ]+ : \'.*\'$/,
  /^Вы воззвали к Богам с сообщением : \'.*\'$/,
  /^\[оффтоп\] /,
];

for (const rx of talks) {
  registerTrigger(rx, (_m, lineCL) =>
    wecho(2, `[${tsfmt()}] ` + lineCL + clr("")),
  );
}

// лут в окно №3
registerTrigger(/^[А-ЯЁ][а-яё]+ взял.? (.+) из трупа (.*)$/, (m, lineCL) => {
  if (m[1]?.match(/^[а-я ]+ куну?$/)) return;
  wecho(3, `[${tsfmt()}] ` + lineCL);
});
registerTrigger(/^На земле остал.?с. лежать (.*)\.$/, (m, lineCL) => {
  wecho(3, `[${tsfmt()}] ` + lineCL);
});

// Убитые мобы и опыт в окно №4
let lastMob: string | null = null;
registerTrigger(
  /^([^:]+) мертв.?, ...? душа медленно подымается в небеса\.$/,
  (m) => (lastMob = m[1]!),
);
registerTrigger(
  /^([^:]+) вспыхнул.? и рассыпал.?с. в прах\.$/,
  (m) => (lastMob = m[1]!),
);
registerTrigger(/^$/, () => (lastMob = null));
registerTrigger(/^Ваш опыт повысился на (\d+)/, (m) => {
  if (lastMob) wecho(4, `[${tsfmt()}] Получено ${m[1]} за ${lastMob}`);
  lastMob = null;
});

registerTrigger(/^За выполнение задания вы получили (\d+) опыта/, (m) => {
  wecho(4, `[${tsfmt()}] Получено ${m[1]} за задание`);
});

registerTrigger(/^Вы получили (\d+) медн.. грив..\.$/, (m, lineCL) => {
  wecho(4, `[${tsfmt()}] ${clr("O")}${lineCL}${clr("0")}`);
});
