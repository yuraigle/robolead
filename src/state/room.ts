import { getRoomState, getWorldState } from ".";

import { registerTrigger, registerAlias, showMe, getColor } from "../api";

registerAlias("_дебаг_комнаты", () => showMe(getRoomState().toString()));

// откуда пришёл
let cameFrom: string | null = null;
const dirOpts = ["на север", "на восток", "на юг", "на запад", "вверх", "вниз"];
const backOpts = ["s", "w", "n", "e", "d", "u"];
const rxMoveTo = `^Вы поплелись( следом за .*)? (${dirOpts.join("|")}).$`;
registerTrigger(new RegExp(rxMoveTo), (m) => {
    const idx = dirOpts.indexOf(m[2]!);
    cameFrom = backOpts[idx] || null;
});

// строка с номером клетки
registerTrigger(/^(.*?) \[([0-9]{4,6})\]$/, (m: string[], lineCL) => {
    if (getColor(lineCL, 1) == "H") return; // любой цвет, но не дефолтный

    const name = (m[1] || "").trim();
    const vnum = Number(m[2]);
    const zone = Math.floor(vnum / 100);

    if (getRoomState().getZone() !== zone) {
        const count = getWorldState().loadMobsForZone(zone);
        showMe(`Загружено мобов: ${count}`);
    }

    if (getRoomState().vnum !== vnum) {
        getRoomState().vnum = vnum;
        getRoomState().name = name;
        getRoomState().cameFrom = cameFrom;
        getRoomState().mobsInRoom = new Set();
        getRoomState().exits = new Map();
    }
});
