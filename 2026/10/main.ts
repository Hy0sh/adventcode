import { Main } from '../../typescript/main.class';

import { Grid, Position, Direction } from '../../typescript/geometry/grid.class'

export class Solve extends Main {
    private grids: Grid[] = []

    protected parseInput(): void {
        this.grids = []

        let currentGrid: string[] = []
        this.lines.forEach(l => {
            if (l === '') {
                this.grids.push(new Grid(currentGrid))
                currentGrid = []
            }
            currentGrid.push(l)
        })

        this.grids.push(new Grid(currentGrid))
    }

    protected solve1(): number {
        console.log(this.grids)
        return 0;
    }

    protected solve2(): number {
        return 0;
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
