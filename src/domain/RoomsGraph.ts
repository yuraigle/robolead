import { q, showMe } from "../api";

export type RoomExits = [number, number, number, number, number, number];

export const DIR = { n: 0, e: 1, s: 2, w: 3, u: 4, d: 5 } as const;

export type Dir = keyof typeof DIR;

export interface RoomRecord {
  vnum: number;
  exits: RoomExits;
  flags: RoomFlags;
}

export interface RoomFlags {
  noagro: boolean;
  nomagic: boolean;
  one: boolean;
}

// так строки в БД лежат
export type RoomRecordDto = {
  vnum: number;
  n: number | null;
  e: number | null;
  s: number | null;
  w: number | null;
  u: number | null;
  d: number | null;
  noagro: number;
  nomagic: number;
  one: number;
}

export class RoomsGraph {
  private readonly rooms: Map<number, RoomRecord> = new Map();

  public getOrCreate(vnum: number): RoomRecord {
    let room = this.rooms.get(vnum);
    if (!room) {
      room = {
        vnum,
        exits: [0, 0, 0, 0, 0, 0],
        flags: { noagro: false, nomagic: false, one: false },
      };
      this.rooms.set(vnum, room);
    }
    return room;
  }

  public get(vnum: number): RoomRecord | undefined {
    return this.rooms.get(vnum);
  }

  public setExit(from: number, dir: Dir, to: number): void {
    const room = this.getOrCreate(from);
    room.exits[DIR[dir]] = to;
  }

  public getExit(from: number, dir: Dir): number {
    return this.rooms.get(from)?.exits[DIR[dir]] ?? 0;
  }

  public setFlag(vnum: number, flag: keyof RoomFlags, value: boolean): void {
    this.getOrCreate(vnum).flags[flag] = value;
  }

  public all(): RoomRecord[] {
    return [...this.rooms.values()];
  }

  public size(): number {
    return this.rooms.size;
  }

  public load(): void {
    let rows: RoomRecordDto[];
    rows = q<RoomRecordDto>("SELECT vnum, n, e, s, w, u, d, noagro, nomagic, one FROM graph");

    this.rooms.clear();
    for (const row of rows) {
      this.rooms.set(row.vnum, {
        vnum: row.vnum,
        exits: [
          row.n ?? 0,
          row.e ?? 0,
          row.s ?? 0,
          row.w ?? 0,
          row.u ?? 0,
          row.d ?? 0,
        ],
        flags: {
          noagro: row.noagro !== 0,
          nomagic: row.nomagic !== 0,
          one: row.one !== 0,
        },
      });
    }

    showMe(this.size() + ' rooms in graph');
  }
}
