import type { SqlParam, SqlRow } from "./types/bylinter-api";

export const {
  connect,
  disconnect,
  sendText,
  sendLine,
  sendMsdp,
  echo,
  showMe,
  wecho,
  registerTrigger,
  registerPromptHook,
  registerPromptAction,
  registerMsdpHook,
  registerSubstitute,
  registerAlias,
  registerBindkey,
  setSidebar,
  updateConfig,
  stripANSI,
  clr,
  getColor,
  readFile,
  listDir,
  writeFile,
  appendFile,
  dbOpen,
} = globalThis.bylinter;

export const q = <Row extends SqlRow = SqlRow>(
  sql: string,
  params?: readonly SqlParam[],
): Row[] => {
  try {
    return globalThis.bylinter.q<Row>(sql, params);
  } catch (err) {
    showMe(
      `Ошибка запроса "${sql}": ${err instanceof Error ? err.message : String(err)}`,
    );
    return [];
  }
};

export const execBatch = (
  sql: string,
  batchParams: readonly (readonly SqlParam[])[],
): number => {
  try {
    return globalThis.bylinter.execBatch(sql, batchParams);
  } catch (err) {
    showMe(
      `Ошибка запроса "${sql}": ${err instanceof Error ? err.message : String(err)}`,
    );
    return 0;
  }
};
