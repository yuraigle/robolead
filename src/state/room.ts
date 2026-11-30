import { getRoomState, getWorldState } from ".";
import { PRIOR_INFO } from "../actionsQueue";
import type { Mob } from "../domain/Mob";
import { equalsIgnoreCase } from "../utils";

import { registerTrigger, registerAlias, registerPromptHook, showMe, getColor } from "../api";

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

// мобы в комнате - между автовыходами и пустой строкой
let mobsScan: boolean = false;
let seenExits: boolean = false;
let mobsLines: string[] = [];
registerTrigger(/^\[ Exits: /, () => {
    mobsScan = true;
    seenExits = true;
    mobsLines = [];
});
registerTrigger(/^(.+)$/, (m: string[]) => {
    if (mobsScan) mobsLines.push(m[0]!);
});
registerTrigger(/^$/, () => mobsScan = false);

registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт
    if (!seenExits) return false; // если видели Exits, обновляем список мобов

    getRoomState().mobsInRoom.clear();
    for (const line of mobsLines) {
        const mob = guessMobFromLine(line);
        if (mob) getRoomState().mobsInRoom.add(mob);
    }

    showMe(`[debug] ${[...getRoomState().mobsInRoom].map((m) => m.ALIAS)}`);
    return false;
}, PRIOR_INFO);

const guessMobFromLine = (line1: string): Mob | null => {
    let line = line1;
    line = line.replace(/\([а-я]+ аура\)/, "");
    line = line.replace(/\(аура [а-я]+\)/, ""); // (аура воды) Мелкая уклейка
    line = line.replace(/\(летит\) /, "");
    line = line.replace(/\(невидим.?\) /, "");
    line = line.replace(/\(спрятал...?\) /, "");
    line = line.replace(/\(замаскировал...?\) /, "");
    line = line.trim();
    if (!line) return null;

    const m1 = line.match(/^([^:]+) [а-я]+ здесь(, без сознания|, при смерти)?\.$/);
    const m2 = line.match(/^([^:]+) сражается с .*!$/);
    const ime = m1 ? m1[1] : m2 ? m2[1] : null;

    if (ime) {
        const mob1 = getWorldState()
            .possibleMobs
            .keys()
            .find((m) => equalsIgnoreCase(ime, m.NAME_IME));
        if (mob1) return mob1;
    }

    const mob2 = getWorldState()
        .possibleMobs
        .keys()
        .find((m) => line == m.DESCR);
    if (mob2) return mob2;

    return null;
}