import { Main } from '../../typescript/main.class';
import { Grid, Position, Direction } from '../../typescript/geometry/grid.class'

type CharData = {
    direction: Direction,
    char: string
}

export class Solve extends Main {
    private grid: Grid | undefined;

    protected parseInput(): void {
        this.grid = new Grid(this.lines)
        this.grid.setPosition(new Position(0, 0))
    }

    getCharBetween(a: Direction, b: Direction): string {
        const positions = [a, b]
        if (positions.includes(Direction.DOWN) && positions.includes(Direction.RIGHT)) return 'F'
        if (positions.includes(Direction.DOWN) && positions.includes(Direction.LEFT)) return '7'
        if (positions.includes(Direction.UP) && positions.includes(Direction.RIGHT)) return 'L'
        if (positions.includes(Direction.UP) && positions.includes(Direction.LEFT)) return 'J'
        if (positions.includes(Direction.LEFT) && positions.includes(Direction.RIGHT)) return '-'
        if (positions.includes(Direction.DOWN) && positions.includes(Direction.UP)) return '|'

        return '.'
    }

    defineChar(adjacentChars: CharData[], allowMultiple: boolean): string {
        let filteredData = adjacentChars.filter(d => {
            if (d.direction === Direction.LEFT && d.char.split('').some(c => ['.', 'F', 'L', '-'].includes(c))) return true
            if (d.direction === Direction.RIGHT && d.char.split('').some(c => ['.', '7', , 'J', '-'].includes(c))) return true
            if (d.direction === Direction.UP && d.char.split('').some(c => ['.', 'F', '7', '|'].includes(c))) return true
            if (d.direction === Direction.DOWN && d.char.split('').some(c => ['.', 'J', 'L', '|'].includes(c))) return true
            return false
        })
        if (filteredData.length === 2) {
            return this.getCharBetween(filteredData[0].direction, filteredData[1].direction)
        }

        if (allowMultiple) {
            const oneLetterAdjacents = filteredData.filter(d => ['F', 'L', '-', '|', 'J', '7'].includes(d.char)).map(d => d.direction)
            let possibilities: string[] = []
            for (let i = 0; i < filteredData.length; i++) {
                for (let j = i + 1; j < filteredData.length; j++) {
                    const char = this.getCharBetween(filteredData[i].direction, filteredData[j].direction)
                    if (oneLetterAdjacents.length > 0) {
                        if (oneLetterAdjacents.every(p => this.getCharBetween(p, filteredData[j].direction) === char || this.getCharBetween(p, filteredData[i].direction) === char))
                            possibilities.push(char)
                    } else {
                        possibilities.push(char)
                    }
                }
            }

            return possibilities.join('')
        } else {
            filteredData = filteredData.filter(d => d.char !== '.') // keep only letters
            if (filteredData.length === 2) {
                return this.getCharBetween(filteredData[0].direction, filteredData[1].direction)
            }
        }
        return '.'
    }

    getAdjacentChars(grid: Grid, currentPosition: Position): CharData[] {
        return grid.getAdjacentPositions([Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT])
            .map(p => {
                const c = grid.get(p)
                return {
                    direction: currentPosition.getDirectionFrom(p),
                    char: c || ''
                }
            }).filter(data => data.char && data.char !== '#')
    }

    fillGrid(grid: Grid, allowMultiple: boolean): void {
        grid.setPosition(new Position(0, 0))
        let hasChanged = false
        do {
            const currentChar = grid.getCurrentChar()
            if (currentChar !== '.') continue;

            const currentPosition = grid.getPosition()

            const adjacentChars: CharData[] = this.getAdjacentChars(grid, currentPosition)

            const newChar = this.defineChar(adjacentChars, allowMultiple)
            grid.setCharAt(currentPosition, newChar)

            hasChanged = hasChanged || newChar !== currentChar
        } while (grid.move(Direction.RIGHT) || grid.moveToNextLine())

        if (hasChanged) return this.fillGrid(grid, allowMultiple)
    }

    getTotal(): number {
        if (!this.grid) return 0
        const points: Record<string, number> = {
            '|': 2,
            '-': 3,
            'F': 5,
            '7': 7,
            'L': 11,
            'J': 13,
            '.': 0,
            '#': 0
        }

        let total = 0
        this.grid.setPosition(new Position(0, 0))
        this.grid.scrollGrid((p) => {
            const factor = 1 + p.x * 1000 + p.y
            total += points[this.grid?.getCurrentChar() || '.'] * factor
            return false
        })
        return total;
    }

    getCharDirection(char: string): Direction[] {
        const charToDirections: Record<string, Direction[]> = {
            '-': [Direction.RIGHT, Direction.LEFT],
            '|': [Direction.UP, Direction.DOWN],
            'F': [Direction.DOWN, Direction.RIGHT],
            '7': [Direction.DOWN, Direction.LEFT],
            'L': [Direction.UP, Direction.RIGHT],
            'J': [Direction.UP, Direction.LEFT],
            '#': []
        }
        return charToDirections[char]
    }

    isValid(grid: Grid, position: Position, char: string): boolean {

        const charDirections = this.getCharDirection(char)
        let allValid = true;

        for (const direction of [Direction.LEFT, Direction.UP]) {
            const newPos = position.getAdjacent(direction)
            const charAt = grid.get(newPos)
            if (charAt === '#' || !charAt) {
                allValid = !charDirections.includes(direction)
            } else {
                const chatAtDirections = this.getCharDirection(charAt)
                allValid = chatAtDirections.includes(direction === Direction.UP ? Direction.DOWN : Direction.RIGHT) ?
                    charDirections.includes(direction) :
                    charDirections.every(dc => dc !== direction)
            }

            if (!allValid) break;
        }

        return allValid
    }

    getReverseDirection(direction: Direction): Direction {
        switch (direction) {
            case Direction.UP:
                return Direction.DOWN;
            case Direction.DOWN:
                return Direction.UP;
            case Direction.LEFT:
                return Direction.RIGHT;
            case Direction.RIGHT:
                return Direction.LEFT
            default:
                return Direction.UP_LEFT
        }
    }

    isLoop(grid: Grid, position: Position, direction: Direction, seen: Set<string>, nbCandidates: number): boolean {
        while (true) {
            if (seen.size === nbCandidates) return false
            if (seen.has(position.toString())) return true
            seen.add(position.toString())
            grid.setPosition(position)
            const positions = grid.getAdjacentPositions([direction])

            const char = grid.get(positions[0]) || ''
            if (char.length > 1) return false

            const newDirection = this.getCharDirection(char).filter(d => d !== this.getReverseDirection(direction))

            if (newDirection.length > 1) return false

            position = positions[0]
            direction = newDirection[0]
        }
    }

    protected solve1(): number {
        if (!this.grid) return 0

        this.fillGrid(this.grid, false)

        return this.getTotal()
    }

    protected solve2(): number {
        if (!this.grid) return 0

        this.fillGrid(this.grid, false)
        this.fillGrid(this.grid, true)

        this.grid.setPosition(new Position(0, 0))
        const candidates: string[][] = []
        const candidatesPos: Position[] = []
        const next: number[] = []

        this.grid.scrollGrid((p) => {
            if (this.grid?.get(p) !== '#') {
                candidates.push(this.grid?.get(p)?.split('') || [])
                candidatesPos.push(p)
                next.push(0)
            }
            return false
        })

        let i = 0
        while (i < candidatesPos.length) {
            if (candidates[i][next[i]]) {
                const char = candidates[i][next[i]]
                next[i]++
                if (this.isValid(this.grid, candidatesPos[i], char)) {
                    const previousChar = this.grid.get(candidatesPos[i])
                    this.grid.setCharAt(candidatesPos[i], char)
                    if (char !== 'J' || !this.isLoop(this.grid, candidatesPos[i], Direction.UP, new Set<string>(), candidatesPos.length)) {
                        i++
                    } else {
                        this.grid.setCharAt(candidatesPos[i], previousChar)
                    }
                }
            } else {
                next[i] = 0
                this.grid.setCharAt(candidatesPos[i], candidates[i].join(''))
                i = i - 1
                if (i < 0) throw 'no solutions'
            }
        }


        this.grid.setPosition(new Position(0, 0))

        return this.getTotal()
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
