import { PRIOR_TERROR_MOVE } from "../actionsQueue";
import { registerPromptHook, registerTrigger, sendLine, showMe } from "../api";
import { DIR, type Dir } from "../domain/RoomsGraph";
import { getRoomsGraph, getRoomState, isNoAgroRoom } from "../state";

let terrorActive: boolean = false;
let terrorPaused: boolean = false;
let terrorZone: number = 0;
let terrorEndsVnum: number = 0;
let terrorTotal: number = 0;

const visitedRooms: Set<number> = new Set();
const excludeRooms: Set<number> = new Set(); // клетки, куда не заходить

export const isTerrorActive = (): boolean => terrorActive;

export const markRoomUnvisited = (vnum: number): void => { visitedRooms.delete(vnum) };

// Переключает паузу террора, возвращает новое состояние (true = на паузе)
export const toggleTerrorPause = (): boolean => {
    terrorPaused = !terrorPaused;
    return terrorPaused;
};

export const toggleTerror = (): void => {
    if (terrorActive) {
        stopTerror("Террор остановлен");
    } else {
        startTerror();
    }
};

// BFS по графу: все клетки в зоне, ближайшие первыми, не заходя в исключения
const survey = (from: number, isTarget: (vnum: number) => boolean): { vnum: number; dirs: Dir[] }[] => {
    const seen = new Set<number>([from]);
    const out: { vnum: number; dirs: Dir[] }[] = [];
    const queue: { vnum: number; dirs: Dir[] }[] = [{ vnum: from, dirs: [] }];

    while (queue.length > 0) {
        const { vnum, dirs } = queue.shift()!;
        const exits = getRoomsGraph().get(vnum);
        if (!exits) continue;

        for (const dir of Object.keys(DIR) as Dir[]) {
            const next = exits[DIR[dir]];
            if (next === 0 || seen.has(next)) continue;
            if (Math.floor(next / 100) !== terrorZone) continue;
            if (excludeRooms.has(next)) continue;

            seen.add(next);
            const nd = [...dirs, dir];
            if (isTarget(next)) out.push({ vnum: next, dirs: nd });
            queue.push({ vnum: next, dirs: nd });
        }
    }
    return out;
};

// Старт обхода зоны из текущей клетки; без endsVnum финиш — стартовая клетка,
// excludes, если передан, заменяет excludeRooms
export const startTerror = (endsVnum?: number, excludes?: number[]): void => {
    const here = getRoomState().vnum;
    if (!getRoomsGraph().get(here)) {
        showMe(`Клетки ${here} нет в графе, террор невозможен`);
        return;
    }

    if (excludes) {
        excludeRooms.clear();
        for (const v of excludes) excludeRooms.add(v);
    }

    terrorZone = getRoomState().getZone();
    terrorEndsVnum = endsVnum ?? here;
    visitedRooms.clear();
    terrorPaused = false;
    terrorActive = true;
    terrorTotal = survey(here, () => true).length + 1;
    showMe(`Террор: обход зоны ${terrorZone}, клеток ${terrorTotal}, финиш ${terrorEndsVnum}`);
    sendLine("см");
}

const stopTerror = (msg: string): void => {
    terrorActive = false;
    terrorPaused = false;
    showMe(msg);
};

let moveLockedAt: number = 0; // лок на повторное движение
registerTrigger(/^Вы поплелись/, () => (moveLockedAt = 0)); // сбрасываем в новой клетке
registerTrigger(/^Закрыто.*\.$/, () => sendLine("огля")); // по пути открываем двери
registerTrigger(/^Ладушки\.$/, () => (moveLockedAt = 0)); // после открытия сразу идем дальше

const move = (dir: Dir): void => {
    showMe(`Террор: пройдено ${visitedRooms.size} из ${terrorTotal}, далее ${dir}`);
    sendLine(dir);
    moveLockedAt = Date.now();
};

// Задача: обойти все клетки в зоне (и всех убить)
registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт
    if (prompt.match(/]/)) return false; // в бою
    if (!terrorActive) return false;
    if (terrorPaused) return false; // пауза по F10

    const here = getRoomState().vnum;

    // клетка пройдена, если мобов не осталось или она мирная;
    // иначе мобов добивает agro.ts
    if (getRoomState().mobsInRoom.size > 0 && !isNoAgroRoom()) return false;
    visitedRooms.add(here);

    // лок после move: не спамим движением, пока не прошли клетку
    if (moveLockedAt > 0 && Date.now() - moveLockedAt < 3000) return false;

    // ближайшая непройденная клетка
    const targets = survey(here, (v) => !visitedRooms.has(v));
    if (targets.length > 0) {
        move(targets[0]!.dirs[0]!);
        return true;
    }

    // всё обошли — идём к финишу
    if (here === terrorEndsVnum) {
        stopTerror(`Обход зоны ${terrorZone} завершён, пройдено ${visitedRooms.size} клеток`);
        return false;
    }

    const toEnd = survey(here, (v) => v === terrorEndsVnum);
    if (toEnd.length === 0) {
        stopTerror(`Обход зоны ${terrorZone} завершён, до финиша ${terrorEndsVnum} пути нет`);
        return false;
    }

    move(toEnd[0]!.dirs[0]!);
    return true;
}, PRIOR_TERROR_MOVE);
