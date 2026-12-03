import { Main } from '../../typescript/main.class';
import { Grid, Direction, Position } from '../../typescript/geometry/grid.class';

export class Day03 extends Main {

    private grid: Grid | undefined;

    protected parseInput(): void {
        this.grid = new Grid(this.lines)
    }

    getNbSquares(a: Position, grid: Grid, allowDiagonal: boolean): number {
        let nbSquares = 0;
        for (let y = 1; a.y + y < grid.getHeight(); y++) {
            // x = 0 is the axis-aligned square, x > 0 the tilted ones
            const maxX = allowDiagonal ? a.x : 0;
            for (let x = 0; x <= maxX; x++) {
                const b = new Position(a.x - x, a.y + y);
                const c = new Position(b.x + y, b.y + x);
                const d = new Position(c.x + x, c.y - y);
                if (grid.get(b) === '#' && grid.get(c) === '#' && grid.get(d) === '#') nbSquares++;
            }
        }
        return nbSquares;
    }

    private countSquares(allowDiagonal: boolean): number {
        if (!this.grid) return 0;
        this.grid.setPosition(new Position(0, 0))
        let totalSquares = 0;
        do {
            if (this.grid.getCurrentChar() === '#') {
                totalSquares += this.getNbSquares(this.grid.getPosition(), this.grid, allowDiagonal)
            }
        } while (this.grid.move(Direction.RIGHT) || this.grid.moveToNextLine());
        return totalSquares;
    }

    protected solve1(): number {
        return this.countSquares(false);
    }

    protected solve2(): number {
        return this.countSquares(true);
    }
}
const { solution1, solution2 } = new Day03().solve();
console.log({ solution1, solution2 });
