import type { Mob } from "../domain/Mob";
import { RoomsGraph } from "../domain/RoomsGraph";
import { PathFinder } from "../scen/PathFinder";
import type { Scenario } from "../scen/Scenario";
import { getWorldState } from "./WorldState";

import "./room";

export { getWorldState } from "./WorldState";

export interface AppState {
    CHAR_NAME: string;
    CHAR_PROF: string;
}

export interface RoomState {
    vnum: number;
    exits: Map<string, number | undefined>;
    mobsInRoom: Set<Mob>;
    name: string | null;
    cameFrom: string | null;
    getZone(): number;
    toString(): string;
}

const appState: AppState = {
    CHAR_NAME: "",
    CHAR_PROF: "",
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

    getZone(): number {
        return Math.floor(this.vnum / 100);
    },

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

export const getRoomsGraph = (): RoomsGraph => roomsGraph;

export const getPathFinder = (): PathFinder => pathFinder;

export const isNoMagicRoom = (): boolean => {
    return getWorldState().noMagicRooms.has(roomState.vnum);
};
