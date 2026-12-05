import { dbOpen, showMe } from "./api";

try {
  dbOpen("bylins.db");
} catch (err) {
  showMe(`dbOpen: не удалось открыть bylins.db: ${err instanceof Error ? err.message : String(err)}`);
}

import "./layout";
import "./state";
import "./connect";
import "./tasks";
import "./helpers";
import "./scen/walkpaths";

