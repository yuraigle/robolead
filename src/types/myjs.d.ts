// Глобальные константы, которые задаёт my.js — клиент загружает его до unisol.js.
// Объявлены как string | undefined: реально необъявленный глобал даёт ReferenceError,
// поэтому читать их можно только через typeof-гард (см. src/config.ts).
declare const CHAR_NAME: string | undefined;
declare const CHAR_PASS: string | undefined;
declare const MUD_HOST: string | undefined;
declare const MUD_PORT: string | undefined;
declare const HTTP_PROXY: string | undefined;
declare const LEADER_NAMES: string | undefined;
declare const UPDATE_URL: string | undefined;
declare const LIGHT_ON: string | undefined;
declare const LIGHT_OFF: string | undefined;
