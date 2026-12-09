import { dbOpen, showMe } from "./api";

try {
  // ожидаем базу sqlite в текщуей папке с конфигом
  dbOpen("world/bylins.db");
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  showMe(`Не удалось открыть bylins.db: ${msg}`);
}

import "./layout";
import "./state";
import "./connect";
import "./tasks";
import "./helpers";
import "./scen/walkpaths";
