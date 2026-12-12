import { Main } from '../../typescript/main.class';

type Interval = [number, number];

export class Solve extends Main {

    protected parseInput(): void { }

    isValidCondition(condition: string): boolean {
        const isGreater = condition.includes('>')
        const [a, b] = condition.split(/>|</).map((part) => parseInt(part.trim()))
        return isGreater ? a > b : a < b
    }

    applyOperation(operation: string, acc: number, reverseMod: boolean = false): number {
        const [a, operator, b] = operation.split(' ')
        switch (operator) {
            case '+':
                acc = reverseMod ? parseInt(a) - parseInt(b) : parseInt(a) + parseInt(b)
                break;
            case '-':
                acc = reverseMod
                    ? (parseInt(a) === acc ? parseInt(a) + parseInt(b) : parseInt(a) - parseInt(b))
                    : parseInt(a) - parseInt(b);
                break;

        }

        return acc
    }

    getOperationCondition(line: string, acc: number): string[] {
        const remaningInstruction = line.split('= ')[1].replaceAll('acc', acc.toString())
        return remaningInstruction.split(' if ')
    }

    applyInstruction(acc: number, line: string): number {
        const [operation, condition] = this.getOperationCondition(line, acc)
        if (!condition || this.isValidCondition(condition)) {
            acc = this.applyOperation(operation, acc)
        }
        return acc
    }

    protected solve1(): number {
        return this.lines.reduce(this.applyInstruction.bind(this), 2026);
    }

    private invertInterval(interval: Interval, rawOp: string): Interval {
        const [min, max] = interval;
        const [a, operator, b] = rawOp.split(' ');

        if (operator === '+') {
            const n = parseInt(b);
            return [min - n, max - n];
        } else {
            const n = parseInt(a);
            return [n - max, n - min];
        }
    }

    private filterInterval(interval: Interval, condOp: string, threshold: number, keepTrue: boolean): Interval | null {
        let [min, max] = interval;

        if (condOp === '<') {
            if (keepTrue) max = Math.min(max, threshold - 1); // acc < S  => acc <= S - 1
            else min = Math.max(min, threshold);     // !(acc < S) => acc >= S
        } else {
            if (keepTrue) min = Math.max(min, threshold + 1); // acc > S  => acc >= S + 1
            else max = Math.min(max, threshold);     // !(acc > S) => acc <= S
        }

        return min <= max ? [min, max] : null;
    }

    private mergeIntervals(intervals: Interval[]): Interval[] {
        if (intervals.length <= 1) return intervals;

        intervals.sort((a, b) => a[0] - b[0]);

        const merged: Interval[] = [intervals[0]];

        for (let i = 1; i < intervals.length; i++) {
            const current = intervals[i];
            const last = merged[merged.length - 1];

            if (current[0] <= last[1] + 1) {
                last[1] = Math.max(last[1], current[1]);
            } else {
                merged.push(current);
            }
        }

        return merged;
    }


    protected solve2(): number {
        let currentIntervals: Interval[] = [[2026, 2026]];

        for (let step = this.lines.length - 1; step >= 0; step--) {
            const nextIntervals: Interval[] = [];
            const [rawOp, rawCond] = this.lines[step].split('= ')[1].split(' if ');

            for (const interval of currentIntervals) {
                const prevInterval = this.invertInterval(interval, rawOp);

                if (!rawCond) {
                    nextIntervals.push(prevInterval);
                } else {
                    const condOp = rawCond.includes('>') ? '>' : '<';
                    const threshold = parseInt(rawCond.split(condOp)[1].trim());

                    const validTrue = this.filterInterval(prevInterval, condOp, threshold, true);
                    if (validTrue) nextIntervals.push(validTrue);

                    const validFalse = this.filterInterval(interval, condOp, threshold, false);
                    if (validFalse) nextIntervals.push(validFalse);
                }

            }

            currentIntervals = this.mergeIntervals(nextIntervals);
        }

        return currentIntervals.reduce((total, [min, max]) => total + (max - min + 1), 0);
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
