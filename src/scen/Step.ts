export class Step {
    private readonly vnum: number;
    private readonly act: string;

    constructor(vnum: number, act: string) {
        this.vnum = vnum;
        this.act = act;
    }

    public getVnum = (): number => this.vnum;
    public getAct = (): string => this.act;
    public toString = (): string => `${this.vnum}:${this.act}`;
}