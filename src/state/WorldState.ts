import { q } from "../api";
import { Mob } from "../domain/Mob";
import { RoomsGraph } from "../domain/RoomsGraph";
import type { Trophy } from "../domain/Trophy";

const toMob = (row: Record<string, unknown>): Mob =>
  Object.assign(new Mob(), row);

export class WorldState {
  readonly noMagicRooms = new Set<number>();
  readonly noAgroRooms = new Set<number>();
  readonly roomsGraph = new RoomsGraph();
  readonly possibleMobs = new Set<Mob>();
  readonly nonStabMobs = new Set<string>();
  readonly trophies = new Map<string, Trophy>();
  readonly visitedRooms = new Set<number>();

  public markRoomUnvisited(vnum: number): void {
    this.visitedRooms.delete(vnum);
  }

  public loadMobsForZone(zone: number): number {
    if (zone === 823) zone = 820; // озеро разбито на 2, мобы одни и те же
    return this.setMobs(
      q("select * from mobs where zone = ?1", [zone]).map(toMob),
    );
  }

  public loadMobsForQuery(query: string): number {
    return this.setMobs(q("select * from mobs where " + query).map(toMob));
  }

  private setMobs(mobs: Mob[]): number {
    this.possibleMobs.clear();
    for (const mob of mobs) this.possibleMobs.add(mob);
    return mobs.length;
  }
}

const worldState = new WorldState();

export const getWorldState = (): WorldState => worldState;
