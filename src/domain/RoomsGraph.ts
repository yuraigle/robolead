import { execBatch, q, showMe } from "../api";

export type RoomExits = [number, number, number, number, number, number];

export const DIR = { n: 0, e: 1, s: 2, w: 3, u: 4, d: 5 } as const;

export type Dir = keyof typeof DIR;

// так строки в БД лежат
export type RoomRecordDto = {
  vnum: number;
  n: number | null;
  e: number | null;
  s: number | null;
  w: number | null;
  u: number | null;
  d: number | null;
};

export class RoomsGraph {
  private readonly rooms: Map<number, RoomExits> = new Map();

  public getOrCreate(vnum: number): RoomExits {
    let exits = this.rooms.get(vnum);
    if (!exits) {
      exits = [0, 0, 0, 0, 0, 0];
      this.rooms.set(vnum, exits);
    }
    return exits;
  }

  public get(vnum: number): RoomExits | undefined {
    return this.rooms.get(vnum);
  }

  public setExit(from: number, dir: Dir, to: number): void {
    const exits = this.getOrCreate(from);
    exits[DIR[dir]] = to;
  }

  public getExit(from: number, dir: Dir): number {
    return this.rooms.get(from)?.[DIR[dir]] ?? 0;
  }

  public all(): [number, RoomExits][] {
    return [...this.rooms.entries()];
  }

  public size(): number {
    return this.rooms.size;
  }

  public load(): void {
    let rows: RoomRecordDto[];
    rows = q<RoomRecordDto>("SELECT vnum, n, e, s, w, u, d FROM graph");

    this.rooms.clear();
    for (const row of rows) {
      this.rooms.set(row.vnum, [
        row.n ?? 0,
        row.e ?? 0,
        row.s ?? 0,
        row.w ?? 0,
        row.u ?? 0,
        row.d ?? 0,
      ]);
    }

    showMe(this.size() + " rooms in graph");
  }

  public save(): void {
    const rows = this.all().map(([vnum, exits]) => [vnum, ...exits]);
    const affected = execBatch(
      `INSERT INTO graph (vnum, n, e, s, w, u, d)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(vnum) DO UPDATE SET
         n = excluded.n, e = excluded.e, s = excluded.s,
         w = excluded.w, u = excluded.u, d = excluded.d`,
      rows,
    );

    showMe("saved " + affected + " rooms in graph");
  }
}
