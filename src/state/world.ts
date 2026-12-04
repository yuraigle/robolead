import { getRoomsGraph } from ".";
import { registerAlias, registerTrigger } from "../api";
import { getRoomState } from "./RoomState";
import { getWorldState } from "./WorldState";

registerTrigger(/ потерпела неудачу и развеялась по воздуху\.$/, () => {
    getWorldState().noMagicRooms.add(getRoomState().vnum);
});

registerTrigger(/^Здесь слишком мирно, чтобы начинать драку\.\.\.$/, () => {
    getWorldState().noAgroRooms.add(getRoomState().vnum);
});

registerTrigger(/^\*?Тут вы чувствуете себя в безопасности\.$/, () => {
    getWorldState().noAgroRooms.add(getRoomState().vnum);
});

registerAlias('_сохранить_комнаты', () => {
    getRoomsGraph().save();
});
