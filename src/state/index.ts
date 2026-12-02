import { RoomsGraph } from "../domain/RoomsGraph";
import { PathFinder } from "../scen/PathFinder";
import type { Scenario } from "../scen/Scenario";
import { getRoomState } from "./RoomState";
import { getWorldState } from "./WorldState";

import "./char";
import "./room";
import "./mobs";
import "./world";

export { getRoomState } from "./RoomState";
export { getWorldState } from "./WorldState";
export { getCharState } from "./CharState";

const roomsGraph: RoomsGraph = new RoomsGraph();
const pathFinder: PathFinder = new PathFinder(roomsGraph);
setTimeout(() => roomsGraph.load(), 1000);

let currentScenario: Scenario | null = null;
export const getCurrentScenario = (): Scenario | null => currentScenario;
export const setCurrentScenario = (s: Scenario | null): void => {
    currentScenario = s;
}

export const getRoomsGraph = (): RoomsGraph => roomsGraph;

export const getPathFinder = (): PathFinder => pathFinder;

export const isNoAgroRoom = (): boolean => {
    return getWorldState().noAgroRooms.has(getRoomState().vnum);
};

export const isNoMagicRoom = (): boolean => {
    return getWorldState().noMagicRooms.has(getRoomState().vnum);
};
