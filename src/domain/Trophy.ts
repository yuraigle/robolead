export class Trophy {
  private readonly name: string;
  private readonly act: string;
  private readonly alias: string;

  constructor(name: string, act: string, alias?: string) {
    this.name = name;
    this.act = act;
    this.alias =
      alias ??
      name
        .trim()
        .replaceAll(/\s+/g, ".")
        .replaceAll(/\.[а-я]{1,2}\./g, ".");
  }

  public getName = (): string => this.name;
  public getAlias = (): string => this.alias;
  public getAct = (): string => this.act;
}
