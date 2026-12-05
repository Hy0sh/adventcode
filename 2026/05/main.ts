import { Main } from '../../typescript/main.class';

export class Solve extends Main {

    private buttons: Record<string, CallableFunction> = {}


    limitDigits(result: number, initialValue: number, limitDigits: boolean): number {
        return limitDigits && result.toString().length > 4 ? initialValue : result
    }

    simpleBtn(initialValue: number, value: string, limitDigits: boolean): number {
        if (initialValue === 0) return parseInt(value)
        return this.limitDigits(parseInt(initialValue.toString() + value), initialValue, limitDigits)
    }

    mutiplyBtn(initialValue: number, value: number, limitDigits: boolean): number {
        return this.limitDigits(initialValue * value, initialValue, limitDigits)
    }

    divideBtn(initialValue: number, value: number, limitDigits: boolean): number {
        return this.limitDigits(Math.floor(initialValue / value), initialValue, limitDigits)
    }

    replaceBtn(initialValue: number, search: string, replace: string, limitDigits: boolean): number {
        return this.limitDigits(parseInt(initialValue.toString().replaceAll(search, replace)), initialValue, limitDigits)
    }

    octaleBtn(initialValue: number, limitDigits: boolean): number {
        return this.limitDigits(parseInt(initialValue.toString(8)), initialValue, limitDigits)
    }

    deleteBtn(initialValue: number, limitDigits: boolean): number {
        return this.limitDigits(parseInt(initialValue.toString().slice(0, -1) || "0"), initialValue, limitDigits)
    }

    protected parseInput(): void {
        this.lines[0].split(' ').forEach((btn) => {
            const btnWithoutBorder = btn.replace('[', '').replace(']', '')
            if (btn.includes('oct')) {
                this.buttons[btn] = (initialValue: number, limitDigits: boolean) => this.octaleBtn(initialValue, limitDigits)
            }
            else if (btn.includes('bksp')) {
                this.buttons[btn] = (initialValue: number, limitDigits: boolean) => this.deleteBtn(initialValue, limitDigits)
            }
            else if (btn.includes('->')) {
                const [search, replace] = btnWithoutBorder.split('->')
                this.buttons[btn] = (initialValue: number, limitDigits: boolean) => this.replaceBtn(initialValue, search, replace, limitDigits)
            }
            else if (btn.includes('*')) {
                const multiplier = parseInt(btnWithoutBorder.replaceAll('*', ''))
                this.buttons[btn] = (initialValue: number, limitDigits: boolean) => this.mutiplyBtn(initialValue, multiplier, limitDigits)
            }
            else if (btn.includes('/')) {
                const multiplier = parseInt(btnWithoutBorder.replaceAll('/', ''))
                this.buttons[btn] = (initialValue: number, limitDigits: boolean) => this.divideBtn(initialValue, multiplier, limitDigits)
            }
            else {
                this.buttons[btn] = (initialValue: number, limitDigits: boolean) => this.simpleBtn(initialValue, btnWithoutBorder, limitDigits)
            }
        })
    }

    addToResult(uniqueValues: Record<number, string[]>, sequence: string[], limitDigits: boolean): Record<number, string[]> {
        let result = sequence.reduce((acc, btn) => this.buttons[btn](acc, limitDigits), 0)
        if (!uniqueValues[result]) uniqueValues[result] = sequence
        return uniqueValues
    }

    explore(uniqueValues: Record<number, string[]>, btns: string[], sequence: string[], maxDepth: number, limitDigits: boolean): void {
        if (limitDigits) {
            const seen = new Set()
            seen.add(0)
            const queue = [0]

            while (queue.length > 0) {
                const current = queue.shift()
                for (const btn of btns) {
                    const result = this.buttons[btn](current, true)
                    if (!seen.has(result)) {
                        seen.add(result)
                        queue.push(result)
                        uniqueValues[result] = []
                    }
                }
            }

        } else {
            for (const btn of btns) {
                const next = [...sequence, btn]
                this.addToResult(uniqueValues, next, limitDigits)
                if (next.length < maxDepth) this.explore(uniqueValues, btns, next, maxDepth, limitDigits)
            }
        }
    }

    protected solve1(): number {
        let uniqueValues: Record<number, string[]> = {}
        this.explore(uniqueValues, Object.keys(this.buttons), [], 3, false)
        return Object.keys(uniqueValues).reduce((acc, v) => acc + parseInt(v), 0);
    }

    protected solve2(): number {
        let uniqueValues: Record<number, string[]> = {}
        this.explore(uniqueValues, Object.keys(this.buttons), [], Object.keys(this.buttons).length * 2, true)
        return Object.keys(uniqueValues).reduce((acc, v) => acc + parseInt(v), 0);
    }
}
const { solution1, solution2 } = new Solve().solve();
console.log({ solution1, solution2 });
