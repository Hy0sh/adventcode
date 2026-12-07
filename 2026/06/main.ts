import { Main } from '../../typescript/main.class';
import { Position } from '../../typescript/geometry/grid.class';

type Light = {
    a: number,
    b: number,
    connections: number[]
}

export class Solve extends Main {

    private connections: Record<number, number[]> = {}


    protected parseInput(): void {
        this.connections = {}
        this.lines.forEach(line => {
            const [light, ...connections] = line.split(',')
            const lights = light.split('-').map((l) => parseInt(l))
            const connectionsParsed = connections.map((l) => parseInt(l))
            this.appendLight(lights[0], lights[1])
            this.appendLight(lights[1], lights[0])
            connectionsParsed.forEach(l => {
                this.appendLight(l, lights[0])
                this.appendLight(lights[0], l)
            })
        })
    }

    appendLight(light: number, connection: number): void {
        if (!this.connections[light]) {
            this.connections[light] = []
        }

        this.connections[light].push(connection)
    }

    findMiddle(connections: Record<number, number[]>, round: number): number {
        let keys = Object.keys(connections)
        if (round === 1) {
            keys = keys.filter((k) => connections[parseInt(k)].length === 4)
        }
        else {
            keys = keys.filter((k) => connections[parseInt(k)].every(l => !!connections[l]))
        }

        if (keys.length === 1) return parseInt(keys[0])
        let newConnections: Record<number, number[]> = {}
        keys.forEach(k => {
            newConnections[parseInt(k)] = connections[parseInt(k)]
        })

        return this.findMiddle(newConnections, ++round)

    }

    walkBorder(start: number, first: number): number[] {
        const border = [start, first]
        let prev = start, current = first
        while (this.connections[current].length !== 2) {
            const next = this.connections[current].find(c => c !== prev && this.connections[c].length !== 4)!
            prev = current
            current = next
            border.push(current)
        }
        return border
    }

    allOrientations(p: Position): Position[] {
        return [
            new Position(p.x, p.y),
            new Position(-p.y, p.x),
            new Position(-p.x, -p.y),
            new Position(p.y, -p.x),
            new Position(-p.x, p.y),
            new Position(-p.y, -p.x),
            new Position(p.x, -p.y),
            new Position(p.y, p.x),
        ]
    }

    protected solve1(): number {
        return this.findMiddle(this.connections, 1);
    }

    protected solve2(): number {
        const targetToFind = this.hasDifferentExmpleInput ? 7 : 2026
        const position1Referential = this.hasDifferentExmpleInput ? new Position(11, 20) : new Position(47, 30)
        const position2Referential = this.hasDifferentExmpleInput ? new Position(10, 22) : new Position(29, 59)
        const position3Referential = this.hasDifferentExmpleInput ? new Position(12, 20) : new Position(56, 35)

        let corners = Object.keys(this.connections).filter((k) => this.connections[parseInt(k)].length === 2).map(k => parseInt(k))
        const [right, down] = this.connections[corners[0]]
        let grid: number[][] = [this.walkBorder(corners[0], right)]
        const collumn = this.walkBorder(corners[0], down)

        for (let i = 1; i < collumn.length; i++) {
            grid[i] = [collumn[i]]
            for (let j = 1; j < grid[0].length; j++) {
                const up = grid[i - 1][j]
                const left = grid[i][j - 1]
                const diag = grid[i - 1][j - 1]
                grid[i][j] = this.connections[up].find(c => c !== diag && this.connections[left].includes(c)) || -1
            }
        }

        const find = (id: number) => {
            for (let i = 0; i < grid.length; i++) {
                const j = grid[i].indexOf(id)
                if (j !== -1) return new Position(i, j)
            }
            return null
        }

        const positionTarget = find(targetToFind)
        const position1 = find(1)
        const position2 = find(2)
        const position3 = find(3)

        if (!position1 || !position2 || !position3 || !positionTarget) return 0

        const verctorTarget = positionTarget.distance(position1)

        const vector2Ref = position2Referential.distance(position1Referential)
        const vector3Ref = position3Referential.distance(position1Referential)

        const allOrientation1 = this.allOrientations(position1);
        const allOrientation2 = this.allOrientations(position2);
        const allOrientation3 = this.allOrientations(position3);
        const allOrientationVectorTarget = this.allOrientations(verctorTarget)

        for (let i = 0; i < allOrientation1.length; i++) {
            const vector2 = allOrientation2[i].distance(allOrientation1[i])
            const vector3 = allOrientation3[i].distance(allOrientation1[i])

            if (
                vector2.x === vector2Ref.x && vector2.y === vector2Ref.y &&
                vector3.x === vector3Ref.x && vector3.y === vector3Ref.y
            ) {
                return parseFloat(`${position1Referential.x + allOrientationVectorTarget[i].x}.${position1Referential.y + allOrientationVectorTarget[i].y}`)
            }

        }



        return 0;
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
