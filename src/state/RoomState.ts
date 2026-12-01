import type { Mob } from "../domain/Mob";

export interface RoomState {
    vnum: number;
    exits: Map<string, number | undefined>;
    mobsInRoom: Set<Mob>;
    name: string | null;
    cameFrom: string | null;
    getZone(): number;
    toString(): string;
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

export const getRoomState = (): RoomState => roomState;
