import type { Mob } from "../domain/Mob";
import { RoomsGraph } from "../domain/RoomsGraph";
import type { Trophy } from "../domain/Trophy";
import { q, showMe } from "../api";

import "./room";

const rows = q<{ count: number }>("SELECT count(*) AS count FROM graph");
showMe(`db-test: таблица graph содержит ${rows[0]?.count ?? "?"} строк`);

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
    toString(): string;
}

const appState: AppState = {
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

const roomsGraph: RoomsGraph = new RoomsGraph();

const roomState: RoomState = {
    vnum: 0,
    exits: new Map(),
    mobsInRoom: new Set(),
    name: null,
    cameFrom: null,

    toString(): string {
        return JSON.stringify({
            vnum: this.vnum,
            mobs: [...this.mobsInRoom].map((m) => m.ALIAS),
            name: this.name,
            cameFrom: this.cameFrom,
        });
    },
}

export const getAppState = (): AppState => appState;

export const getRoomState = (): RoomState => roomState;

export const getWorldState = (): WorldState => worldState;

export const getRoomsGraph = (): RoomsGraph => roomsGraph;

export const isNoMagicRoom = (): boolean => {
    return worldState.noMagicRooms.has(roomState.vnum);
};