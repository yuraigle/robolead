import type { Mob } from "../domain/Mob";
import { RoomsGraph } from "../domain/RoomsGraph";
import type { Trophy } from "../domain/Trophy";
import { PathFinder } from "../scen/PathFinder";
import type { Scenario } from "../scen/Scenario";

import "./room";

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
const pathFinder: PathFinder = new PathFinder(roomsGraph);
setTimeout(() => roomsGraph.load(), 1000);

let currentScenario: Scenario | null = null;
export const getCurrentScenario = (): Scenario | null => currentScenario;
export const setCurrentScenario = (s: Scenario | null): void => {
    currentScenario = s;
}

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

export const getPathFinder = (): PathFinder => pathFinder;

export const isNoMagicRoom = (): boolean => {
    return worldState.noMagicRooms.has(roomState.vnum);
};