import { DIR, type Dir, type RoomsGraph } from "../domain/RoomsGraph";

export type PathStep = { vnum: number; dir: Dir };

export class PathFinder {
  private readonly roomsGraph: RoomsGraph;

  constructor(roomsGraph: RoomsGraph) {
    this.roomsGraph = roomsGraph;
  }

  public findPath(from: number, to: number): PathStep[] | null {
    if (from === to) return [];

    const visited = new Set<number>([from]);
    const queue: number[] = [from];
    const cameFrom = new Map<number, { prev: number; dir: Dir }>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      const exits = this.roomsGraph.get(current);
      if (!exits) continue;

      for (const dir of Object.keys(DIR) as Dir[]) {
        const next = exits[DIR[dir]];
        if (next === 0 || visited.has(next)) continue;

        visited.add(next);
        cameFrom.set(next, { prev: current, dir });

        if (next === to) {
          return this.reconstructSteps(cameFrom, to);
        }
        queue.push(next);
      }
    }
    return null;
  }

  private reconstructSteps(
    cameFrom: Map<number, { prev: number; dir: Dir }>,
    to: number,
  ): PathStep[] {
    const steps: PathStep[] = [];
    let current = to;

    while (cameFrom.has(current)) {
      const { prev, dir } = cameFrom.get(current)!;
      steps.push({ vnum: prev, dir });
      current = prev;
    }

    return steps.reverse();
  }
}
