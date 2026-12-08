import { Main } from '../../typescript/main.class';

export class Solve extends Main {

    private seed: string = '';
    private start: number = 0;
    private length: number = 8;

    protected parseInput(): void {
        for (let i = 0; i < this.lines.length; i++) {
            const [_, data] = this.lines[i].split(': ')
            switch (i) {
                case 0:
                    this.seed = data;
                    break;
                case 1:
                    this.start = parseInt(data);
                    break;
                case 2:
                    this.length = parseInt(data);
                    break;
            }
        }
    }

    // Each new letter is copied from an older one: go back until we reach the seed.
    chartAt(position: number): string {
        // In the seed: we have the letter.
        if (position < this.seed.length) return this.seed[position]

        const positionWithoutSeed = position - this.seed.length
        // Which block is this position in?
        const block = Math.floor((-1 + Math.sqrt(1 + 8 * positionWithoutSeed)) / 2)
        const blockStart = (block * (block + 1)) / 2
        const offsetInBlock = positionWithoutSeed - blockStart
        // The block is copied backwards, so read it from the end.
        const source = 2 * block - offsetInBlock

        return this.chartAt(source)
    }

    range(start: number) {
        const resultat = [];
        for (let i = start - 1; i < start - 1 + this.length; i++) {
            resultat.push(i);
        }
        return resultat;
    }

    resolve() {
        console.log({
            password: this.range(this.start).map(i => this.chartAt(i)).join('')
        })

    }

    protected solve1(): number {
        this.resolve()
        return 0;
    }

    protected solve2(): number {
        this.start += 100000000000000
        this.resolve()
        return 0;
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
