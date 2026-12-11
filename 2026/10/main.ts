import { Main } from '../../typescript/main.class';

import { Grid, Position, Direction } from '../../typescript/geometry/grid.class'

import { BFS } from '../../typescript/graph/bfs.class';

export class Solve extends Main {
    private grids: Grid[] = []

    protected parseInput(): void {
        this.grids = []

        let currentGrid: string[] = []
        let start = false
        let end = false
        this.lines.forEach(l => {
            if (l.split('').every(c => c === '#')) {
                start = !start
                end = !start
            }
            currentGrid.push(l)
            if (end) {
                this.grids.push(new Grid(currentGrid))
                currentGrid = []
            }
        })
    }

    resolve(grid: Grid): number {
        const starts: Position[] = []
        const ends: Position[] = []
        grid.scrollGrid((p) => {
            const char = grid.get(p)
            if (char === '@') starts.push(p)
            if (char === 'S') ends.push(p)
            return false;
        })
        const results: Record<string, { position: Position, steps: number }[]> = {}
        for (const start of starts) {
            results[start.toString()] = []
            for (const end of ends) {
                grid.setPosition(start)
                const bfs = new BFS<Position, {}>({
                    getNeighbors(p) {
                        grid.setPosition(p)
                        return grid.getAdjacentPositions([
                            Direction.UP,
                            Direction.DOWN,
                            Direction.LEFT,
                            Direction.RIGHT]
                        ).filter(pos => grid.get(pos) !== '#')
                    },
                    isTarget(p) {
                        return p.x === end.x && p.y === end.y
                    },
                    nodeToString: (p) => p.toString()

                })


                const path = bfs.findShortestPath(start, {})
                if (path) {
                    results[start.toString()].push({
                        position: end,
                        steps: path.length - 1
                    })
                }
            }

        }

        return Object.keys(results).reduce((acc, k) => {
            return acc + Math.min(...results[k].map(d => d.steps))
        }, 0)
    }

    distancesTo(grid: Grid, shelter: Position): Map<string, number> {
        const dist = new Map<string, number>()
        new BFS<Position, {}>({
            getNeighbors(p) {
                grid.setPosition(p)
                return grid.getAdjacentPositions([
                    Direction.UP,
                    Direction.DOWN,
                    Direction.LEFT,
                    Direction.RIGHT
                ]).filter(pos => grid.get(pos) !== '#')
            },
            nodeToString: (p) => p.toString()
        }).traverseLevelOrder(shelter, {}, (p, _, level) => dist.set(p.toString(), level))
        return dist
    }

    resolve2(grid: Grid): number {
        const robots: Position[] = []
        const shelters: Position[] = []
        // scrollGrid starts from the current position, which part 1 left elsewhere
        grid.setPosition(new Position(0, 0))
        grid.scrollGrid((p) => {
            const char = grid.get(p)
            if (char === '@') robots.push(p)
            if (char === 'S') shelters.push(p)
            return false;
        })

        const shelterKeys = new Set(shelters.map(s => s.toString()))
        const distancesByShelter = shelters.map(s => this.distancesTo(grid, s))

        // Lower bound: each broadcast moves a robot at most one cell closer to its shelter
        const minRemainingSteps = (positions: Position[]): number => Math.max(...positions.map(p => {
            for (const distances of distancesByShelter) {
                const distance = distances.get(p.toString())
                if (distance !== undefined) return distance
            }
            return Infinity
        }))

        const nextStates = (positions: Position[]): Position[][] => {
            const movesByRobot: Position[][] = []
            for (const p of positions) {
                grid.setPosition(p)
                movesByRobot.push(
                    grid.getAdjacentPositions([
                        Direction.UP,
                        Direction.DOWN,
                        Direction.LEFT,
                        Direction.RIGHT
                    ]).map(target => {
                        if (grid.get(target) === '#') return p
                        return target
                    })
                )
            }
            // one state per direction
            const statesByDirection: Position[][] = [
                [], [], [], []
            ]
            for (const moves of movesByRobot) {
                for (let direction = 0; direction < 4; direction++) {
                    statesByDirection[direction].push(moves[direction])
                }
            }
            return statesByDirection
        }

        const stateKey = (positions: Position[]) => positions.map(p => p.toString()).join(',')

        const bestSteps = new Map<string, number>([[stateKey(robots), 0]])
        const statesByEstimate: { positions: Position[], steps: number }[][] = []
        statesByEstimate[minRemainingSteps(robots)] = [{ positions: robots, steps: 0 }]

        for (let estimate = 0; estimate < statesByEstimate.length; estimate++) {
            const bucket = statesByEstimate[estimate]
            while (bucket?.length) {
                const { positions, steps } = bucket.pop()!
                if (steps > bestSteps.get(stateKey(positions))!) continue
                if (positions.every(p => shelterKeys.has(p.toString()))) return steps

                for (const next of nextStates(positions)) {
                    const key = stateKey(next)
                    const knownSteps = bestSteps.get(key)
                    if (knownSteps !== undefined && knownSteps <= steps + 1) continue
                    bestSteps.set(key, steps + 1)
                    const nextEstimate = steps + 1 + minRemainingSteps(next);
                    (statesByEstimate[nextEstimate] ??= []).push({ positions: next, steps: steps + 1 })
                }
            }
        }
        return 0
    }

    protected solve1(): number {
        return this.grids.reduce((acc, g) => acc * this.resolve(g), 1);
    }

    protected solve2(): number {
        return this.grids.reduce((acc, g) => acc * this.resolve2(g), 1);
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
