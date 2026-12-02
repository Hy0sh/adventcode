import { Main } from '../../typescript/main.class';

export class Day02 extends Main {

    private static readonly WAYPOINTS = ['r', 'o', 'y', 'g', 'b', 'v'];
    private way: number[] = [];

    protected parseInput(): void {
        this.way = this.lines[0].split('').map(c => Day02.WAYPOINTS.indexOf(c));
    }

    private distanceBetweenPoints(currentIndex: number, nextIndex: number): number {
        // +5 then +1 maps a same-color move (0) to a full loop (6)
        return (nextIndex - currentIndex + 5) % 6 + 1;
    }

    private getTotalDistanceWay(current: number, way: number[]): number {
        return way.reduce((acc, next) => {
            const total = acc + this.distanceBetweenPoints(current, next);
            current = next;
            return total;
        }, 0);
    }

    protected solve1(): number {
        return this.getTotalDistanceWay(0, this.way)
    }

    protected solve2(): number {
        const counts = new Array(Day02.WAYPOINTS.length).fill(0)
        for (const c of this.way) {
            counts[c]++
        }
        let current = 0
        let found = false
        let total = 0
        do {
            found = false
            for (let distance = 6; distance >= 1; distance--) {
                const potential = (current + distance) % 6
                if (counts[potential] > 0) {
                    current = potential
                    found = true
                    total += distance;
                    counts[potential]--;
                    break
                }
            }

        } while (found)

        return total;
    }
}
const { solution1, solution2 } = new Day02().solve();
console.log({
    solution1,
    solution2,
});
