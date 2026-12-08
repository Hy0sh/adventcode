import { Main } from '../../typescript/main.class';

import { Position } from '../../typescript/geometry/grid.class';

const BETWEEN = 'is between'
const EXACTLY = 'is at'

type Equation = { coefficients: Record<string, number>, x: number, y: number }

export class Solve extends Main {

    private points: Record<string, string[]> = {};
    private pointPositions: Record<string, Position> = {}
    private pointsReferences: Record<string, string[]> = {}


    private extractPoints(line: string, fromBegining: boolean): string[] {
        const regex = fromBegining ? /^[A-Z]+/ : /[A-Z]+/g
        return (line.match(regex) || []);
    }

    private extractCoordinates(line: string): number[] {
        const regex = /[+-]?[0-9]+/g
        return (line.match(regex) || []).map(c => parseInt(c));
    }

    protected parseInput(): void {
        if (this.points['SHOVEL']) return

        this.points = {}
        this.lines.forEach(l => {
            const point = this.extractPoints(l, true)[0]
            if (point) {
                if (!this.points[point]) {
                    this.points[point] = []
                }
                this.points[point].push(l.replace(point + ' ', ''))
                this.extractPoints(l, false)
                    .forEach(p => {
                        if (!this.pointsReferences[p]) {
                            this.pointsReferences[p] = []
                        }
                        this.pointsReferences[p].push(l)
                    })
            }
        })

        this.pointPositions = this.resolveAll()
    }

    applyInstruction(instruction: string, knowPoints: Record<string, Position>): Position | undefined {
        if (instruction.includes(BETWEEN)) {
            const points = this.extractPoints(instruction, false);
            if (points.some(p => !knowPoints[p])) return undefined

            const positionA = knowPoints[points[0]]
            const positionB = knowPoints[points[1]]
            const possitionAdd = positionA.add(positionB)
            return new Position(
                Math.floor(possitionAdd.x / 2),
                Math.floor(possitionAdd.y / 2)
            )
        }
        else if (instruction.includes(EXACTLY)) {
            const [x, y] = this.extractCoordinates(instruction)
            return new Position(x, y)
        } else {
            const point = this.extractPoints(instruction, false)[0]
            if (!knowPoints[point]) return undefined
            const pointCoordinates = knowPoints[point]
            const [x, y] = this.extractCoordinates(instruction)
            const derive = new Position(x, y)
            return pointCoordinates.add(derive)

        }
    }

    resolveAll() {
        const knowPoints: Record<string, Position> = {}
        let changed = true
        while (changed) {
            changed = false
            for (const [point, instructions] of Object.entries(this.points)) {
                if (knowPoints[point]) continue
                const pos = instructions.map(i => this.applyInstruction(i, knowPoints)).find(p => p)
                if (pos) {
                    knowPoints[point] = pos;
                    changed = true
                }
            }
        }
        return knowPoints

    }

    getAllInstruction(start: string): string[] {
        const seen = new Set([start])
        const lines = new Set<string>()
        const queue = [start]
        while (queue.length) {
            const point = queue.shift()!
            for (const instruction of this.pointsReferences[point] || []) {
                lines.add(instruction)
                for (const p of this.extractPoints(instruction, false))
                    if (!seen.has(p)) { seen.add(p); queue.push(p) }
            }
        }
        return [...lines]
    }



    protected solve1(): number {
        const SHOVEL = this.pointPositions['SHOVEL']
        return parseFloat(`${SHOVEL.x}.${SHOVEL.y}`);
    }

    protected solve2(): number {
        const allInstructions = this.getAllInstruction('X')
        const pointIndex: Record<string, number> = {}
        allInstructions.forEach(instruction => {
            this.extractPoints(instruction, false).forEach(p => {
                if (pointIndex[p] === undefined) {
                    pointIndex[p] = Object.keys(pointIndex).length
                }
            })
        })
        const nbPoints = Object.keys(pointIndex).length

        const equations = allInstructions.map(instruction => {
            const { coefficients, x, y } = this.toEquation(instruction)
            const row: number[] = new Array(nbPoints).fill(0)
            Object.entries(coefficients).forEach(([point, coef]) => row[pointIndex[point]] = coef)
            return [...row, x, y]
        })

        this.gaussJordan(equations, nbPoints)

        // X is determined only if its equation has no free variable left
        const indexX = pointIndex['X']
        const equationX = equations.find(equation =>
            Math.abs(equation[indexX] - 1) < 1e-9 &&
            equation.slice(0, nbPoints).every((coef, j) => j === indexX || Math.abs(coef) < 1e-9)
        )
        if (!equationX) throw new Error('X is not determined')

        const X = new Position(Math.round(equationX[nbPoints]), Math.round(equationX[nbPoints + 1]))
        return parseFloat(`${X.x}.${X.y}`);
    }

    toEquation(instruction: string): Equation {
        const [point, ...otherPoints] = this.extractPoints(instruction, false)

        if (instruction.includes(BETWEEN)) {
            // M = (A + B) / 2  =>  2M - A - B = 0 (every known "between" in the input has an even sum, so floor never rounds)
            const [a, b] = otherPoints
            return { coefficients: { [point]: 2, [a]: -1, [b]: -1 }, x: 0, y: 0 }
        }

        const [x, y] = this.extractCoordinates(instruction)
        if (instruction.includes(EXACTLY)) {
            // P = (x, y)
            return { coefficients: { [point]: 1 }, x, y }
        }

        // P = Q + (x, y)  =>  P - Q = (x, y)
        const [from] = otherPoints
        return { coefficients: { [point]: 1, [from]: -1 }, x, y }
    }

    gaussJordan(equations: number[][], nbPoints: number): void {
        let row = 0
        for (let col = 0; col < nbPoints && row < equations.length; col++) {
            let pivotRow = row
            for (let i = row + 1; i < equations.length; i++) {
                if (Math.abs(equations[i][col]) > Math.abs(equations[pivotRow][col])) {
                    pivotRow = i
                }
            }
            if (Math.abs(equations[pivotRow][col]) < 1e-9) continue

            [equations[row], equations[pivotRow]] = [equations[pivotRow], equations[row]]
            const pivot = equations[row][col]
            equations[row] = equations[row].map(v => v / pivot)
            for (let i = 0; i < equations.length; i++) {
                const factor = equations[i][col]
                if (i !== row && factor) {
                    equations[i] = equations[i].map((v, j) => v - factor * equations[row][j])
                }
            }
            row++
        }
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
