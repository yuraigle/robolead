import { dbOpen, showMe } from "./api";
import { loadRoadsFromFile, loadZonesFromDir } from "./scen/walkpaths";

import "./layout";
import "./state";
import "./connect";
import "./tasks";
import "./helpers";

try {
  // ожидаем базу sqlite в текщуей папке с конфигом
  dbOpen("world/bylins.db");
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  showMe(`Не удалось открыть bylins.db: ${msg}`);
}

try {
  // в папке world ожидаем сценарии зон
  loadZonesFromDir("world");
  loadRoadsFromFile("world/roads_dnz.txt");
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  showMe(`Не удалось прочитать world: ${msg}`);
}
