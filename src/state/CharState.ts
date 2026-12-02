export interface CharState {
    name: string;
    prof: string;
    skills: Set<string>;
    affects: Set<string>;
    toString(): string;
}

const charState: CharState = {
    name: "",
    prof: "",
    skills: new Set(),
    affects: new Set(),

    toString(): string {
        return JSON.stringify({
            name: this.name,
            prof: this.prof,
            skills: [...this.skills],
            affects: [...this.affects],
        });
    },
};

export const getCharState = (): CharState => charState;
