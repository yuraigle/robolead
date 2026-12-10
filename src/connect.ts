import {
  connect,
  clr,
  registerAlias,
  sendLine,
  showMe,
  registerTrigger,
  registerPromptHook,
} from "./api";
import { charName, charPass, httpProxy, mudHost, mudPort } from "./config";

const tryConnect = () => {
  connect(mudHost, mudPort, httpProxy).catch(() => showMe(`Failed to connect`));
};

showMe(`Введите ${clr("D")}кон${clr("")} для подключения к серверу Былин`);
registerAlias("кон", () => tryConnect());

registerPromptHook((prompt: string) => {
  if (prompt.match(/^Select one :/) || prompt.match(/^Unknown key table/)) {
    sendLine("5");
    return true;
  }
  if (prompt.match(/^Введите имя персонажа/) && charName && charPass) {
    sendLine(`${charName} ${charPass}`);
    return true;
  }
  if (prompt.match(/ANYKEY нажмите ENTER/)) {
    sendLine("");
    return true;
  }
  return false;
}, 0);

const onConnect = (): void => sendLine(";афф;сч все;уме;гр;см");
registerTrigger(/Пересоединяемся\./, () => onConnect());
registerTrigger(/Ваша душа вновь вернулась в тело/, () => onConnect());
registerTrigger(/ Добро пожаловать на землю Киевскую/, () => onConnect());
registerTrigger(/^Вы пропали в пустоте этого мира\./, () => sendLine(""));
registerTrigger(/^Вы мертвы! Нам очень жаль/, () =>
  sendLine("1;афф;сч все;уме;гр;см"),
);

const randomIdleMs = (): number => (3 + Math.random()) * 60_000; // 3-4 минуты
let lastOnline: number = 0;
let idleLimitMs: number = randomIdleMs();

registerTrigger(/^$/, () => (lastOnline = Date.now()));
tryConnect(); // подключиться на старте

setInterval(() => {
  if (lastOnline && Date.now() - lastOnline > idleLimitMs) {
    idleLimitMs = randomIdleMs(); // новый порог для следующего раза
    tryConnect();
  }
}, 60_000);
