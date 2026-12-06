import { registerTrigger, sendLine } from "../api";

const dirs = "север|восток|юг|запад|вверх|вниз";

// Открываем все двери
registerTrigger(new RegExp("^(" + dirs + "): +закрыто \\((.+)\\)\\."), (m) => {
    const where = m[1]!;
    let what = m[2]!;
    what = what.replace(/^.+\s+/, "");
    sendLine(`отк ${what} ${where}`);
});

// И по возможности ломаем замки
const rxPicklock = [
  new RegExp("^(" + dirs + "): +закрыто \\((.+)\\)\\. ?Простой замок\\."),
  new RegExp("^(" + dirs + "): +закрыто \\((.+)\\)\\. ?Замок очень сложный\\."),
];

for (const rx of rxPicklock) {
  registerTrigger(rx, (m: string[]) => {
    const where = m[1]!;
    let what = m[2]!;
    what = what.replace(/^.+\s+/, "");
    for (let i = 0; i < 5; i++) {
      sendLine(`взл ${what} ${where}`);
    }
  });
}

registerTrigger(/^Замок очень скоро поддался /, () => sendLine("огля"));
