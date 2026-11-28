import type { Mob } from "../domain/Mob";
import { RoomsGraph } from "../domain/RoomsGraph";
import type { Trophy } from "../domain/Trophy";

export interface AppState {
    CHAR_NAME: string;
    CHAR_PROF: string;
}

export interface WorldState {
    noMagicRooms: Set<number>;
    noAgroRooms: Set<number>;
    roomsGraph: RoomsGraph;
    possibleMobs: Set<Mob>;
    nonStabMobs: Set<string>;
    trophies: Map<string, Trophy>;
}

export interface RoomState {
    vnum: number;
    exits: Map<string, number | undefined>;
    mobsInRoom: Set<Mob>;
    name: string | null;
    cameFrom: string | null;
}

const state: AppState = {
    CHAR_NAME: "",
    CHAR_PROF: "",
};

const worldState: WorldState = {
    noMagicRooms: new Set(),
    noAgroRooms: new Set(),
    roomsGraph: new RoomsGraph(),
    possibleMobs: new Set(),
    nonStabMobs: new Set(),
    trophies: new Map(),
};

const roomState: RoomState = {
    vnum: 0,
    exits: new Map(),
    mobsInRoom: new Set(),
    name: null,
    cameFrom: null,
}

export const getState = (): AppState => state;

export const getRoomState = (): RoomState => roomState;

export const getWorldState = (): WorldState => worldState;

export const isNoMagicRoom = (): boolean => {
    return worldState.noMagicRooms.has(roomState.vnum);
};