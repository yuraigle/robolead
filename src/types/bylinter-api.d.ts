export interface GlobalApiContext {
  connect: (host: string, port?: number, proxy?: string) => Promise<void>;
  disconnect: () => void;
  sendText: (command: string) => void; // без эха
  sendLine: (command: string) => void; // с эхом и разбивкой по ;
  sendMsdp: (name: string, value: string) => void;
  echo: (message: string) => void;
  showMe: (message: string) => void; // служебное сообщение с цветным префиксом "-:-"
  wecho: (windowNum: number, line: string) => void;
  registerTrigger: (pattern: RegExp, handler: LineHandler) => void;
  registerPromptHook: (handler: PromptHandler, priority: number) => void;
  registerPromptAction: (rx: RegExp, cb: PromptActionHandler) => void;
  registerMsdpHook: (handler: MsdpHandler) => void;
  registerSubstitute: (rx: RegExp, handler: SubstituteHandler) => void;
  registerAlias: (cmd: string, handler: AliasHandler) => void;
  registerBindkey: (spec: string, handler: BindHandler) => void;
  setSidebar: (lines: string[], start: number, end: number) => void;
  updateConfig: (url: string) => void; // скачивает и перезаписывает конфиг, перезапускает клиент
  stripANSI: (s: string) => string; // убрать ANSI-последовательности из строки
  clr: (letter: string) => string;
  getColor: (lineCL: string, pos: number) => string;

  // файловый api:
  readFile: (path: string) => string;
  writeFile: (path: string, text: string) => void;
  appendFile: (path: string, text: string) => void;
  listDir: (path: string, depth?: number) => string[]; // файлы/папки в директории; depth — глубина рекурсии (без параметра — только первый уровень); у каталогов "/" на конце

  // для работы с sqlite:
  dbOpen: (path: string) => void;
  q: <Row extends SqlRow = SqlRow>(
    sql: string,
    params?: readonly SqlParam[],
  ) => Row[];
  exec: (sql: string, params?: readonly SqlParam[]) => number;
  execBatch: (
    sql: string,
    batchParams: readonly (readonly SqlParam[])[],
  ) => number;
}

export type LineHandler = (matches: string[], lineCL: string) => void;
export type PromptHandler = (prompt: string) => boolean;
export type PromptActionHandler = (matches: string[]) => void;
export type MsdpHandler = (data: Record<string, unknown>) => void;
export type SubstituteHandler = (m: string[], lineCL: string) => string | null;
export type AliasHandler = (args: string[]) => void;
export type BindHandler = () => void;

export type SqlVal = string | number | bigint | Uint8Array | null;
export type SqlParam = SqlVal | boolean;
export type SqlRow = Record<string, SqlVal>;

declare global {
  var bylinter: GlobalApiContext;
}

export {};
