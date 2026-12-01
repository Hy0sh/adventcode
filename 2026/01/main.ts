import { Main } from '../../typescript/main.class';

export class Day01 extends Main {

    protected parseInput(): void {
        // Pas de parsing spécial nécessaire, on utilise directement this.lines
    }

    protected getTotalLines(): { total: number; line: string }[] {
        const uniqueLines = [...new Set(this.lines)];
        return uniqueLines.map(l => ({
            "total": this.lines.filter(l2 => l2.includes(l)).length,
            "line": l
        }));
    }

    protected solve1(): number {
        const sorted = this.getTotalLines().sort((a, b) => b.total - a.total);
        return sorted.slice(0, 3).reduce((acc, curr) => acc * parseInt(curr.line), 1);
    }

    protected solve2(): number {
        const sorted = this.getTotalLines().sort((a, b) => a.total - b.total);
        return sorted.slice(0, 3).reduce((acc, curr) => acc * parseInt(curr.line), 1);
    }
}
const day = new Day01();
console.log({
    solution1: day.solve().solution1,
    solution2: day.solve().solution2,
});
