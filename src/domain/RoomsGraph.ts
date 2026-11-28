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

  public replaceAll(records: RoomRecord[]): void {
    this.rooms.clear();
    for (const r of records) {
      this.rooms.set(r.vnum, r);
    }
  }
}
