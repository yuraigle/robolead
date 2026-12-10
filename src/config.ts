const host = typeof MUD_HOST !== "undefined" ? MUD_HOST : "94.26.228.91";
const [hostOnly, portInHost] = host.split(":");

export const mudHost: string = hostOnly!;
export const mudPort: number =
  typeof MUD_PORT !== "undefined"
    ? Number(MUD_PORT)
    : Number(portInHost ?? 4000);
export const httpProxy: string =
  typeof HTTP_PROXY !== "undefined" ? HTTP_PROXY : "";
export const charName: string =
  typeof CHAR_NAME !== "undefined" ? CHAR_NAME : "";
export const charPass: string =
  typeof CHAR_PASS !== "undefined" ? CHAR_PASS : "";

export const cmdLightOn: string =
  typeof LIGHT_ON !== "undefined" ? LIGHT_ON : "держ фонарь";
export const cmdLightOff: string =
  typeof LIGHT_OFF !== "undefined" ? LIGHT_OFF : "снят фонарь";
