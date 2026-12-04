import { PRIOR_TERROR_MOVE } from "../actionsQueue";
import { registerPromptHook } from "../api";
import { getRoomState } from "../state";

let terrorEndsVnum: number = 0;
const visitedRooms: Set<number> = new Set();
const excludeRooms: Set<number> = new Set();

// Задача: обойти все клетки в зоне (и всех убить)
registerPromptHook((prompt: string) => {
    if (!prompt.match(/[0-9]+o /)) return false; // неигровой промпт
    if (prompt.match(/]/)) return false; // не в бою

    if (getRoomState().mobsInRoom.size == 0) {
        visitedRooms.add(getRoomState().vnum);
    }

    return false;
}, PRIOR_TERROR_MOVE);