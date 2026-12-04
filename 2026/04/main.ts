import { Main } from '../../typescript/main.class';

export class Day04 extends Main {

    protected parseInput(): void { }

    private solveLine(line: string): number {
        for (let period = 1; period < line.length; period++) {
            let isValidPeriod = true
            for (let offset = 0; offset < period && isValidPeriod; offset++) {
                let expectedChar = '?'
                for (let index = offset; index < line.length && isValidPeriod; index += period) {
                    const char = line[index]
                    if (char === '?') continue
                    if (expectedChar === '?') expectedChar = char
                    else if (char !== expectedChar) isValidPeriod = false
                }
            }
            if (isValidPeriod) return period
        }
        return line.length
    }

    protected solve1(): number {
        return this.lines.reduce((acc, line) => acc + this.solveLine(line), 0)
    }

    protected solve2(): number {
        return this.solveLine(this.lines.reduce((acc, line) => acc + line, ''));
    }
}
const { solution1, solution2 } = new Day04().solve();
console.log({ solution1, solution2 });
