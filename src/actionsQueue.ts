export const PRIOR_SCEN_MOVE = 1; // в этой клетке всё готово, двигаем по сценарию дальше
export const PRIOR_TERROR_MOVE = 2; // в этой клетке всё готово, есть задача - террор
export const PRIOR_HIDE = 10; // красться-прятаться перед движением, если умею
export const PRIOR_FRESH_ME = 11; // восстановить мувы, если надо
export const PRIOR_SKINNER = 12; // освежевать трупы, если умею
export const PRIOR_SCEN_LOOT = 13; // полутать трупы, если есть

export const PRIOR_SCEN_LOCK = 14; // не пускаем выше, если есть мобы или группа не в кондиции
export const PRIOR_LEADER_GATHER = 15;

export const PRIOR_SCEN_ATTACK = 16; // если в клетке есть мобы, атакую (сам)
export const PRIOR_GROUPBOT_ASSIST = 17; // если я файтер/тать и группе помогаю
export const PRIOR_GROUPBOT_RETREAT = 18; // если в группе я отступаю из боя

export const PRIOR_CHECKROOM = 19; // скан клетки после каждого убитого моба

// что сделать в промежутке между мобами в клетке
export const PRIOR_RAGE = 20;
export const PRIOR_DRUNK = 21; // если употребляет алкоголь
export const PRIOR_EATING = 22; // если голоден

export const PRIOR_FIGHT_SKILL = 35; // приёмы в бою: пинки, глуши, молоты итд
export const PRIOR_STABER_FLEE = 40; // сбежать, если я соло-тать и дерусь
export const PRIOR_STABER_CHOPOFF = 41; // подножка перед фликом
export const PRIOR_STABER_RETURN = 42; // вернуться, если сбежал

export const PRIOR_DISBLIND = 49;
export const PRIOR_STANDUP = 50;
export const PRIOR_WAKEUP = 51;

export const PRIOR_LEADER_ATTACK = 60; // если кто-то из друзей не в бою, командую им
export const PRIOR_LEADER_CHECKGROUP = 62; // скан группы после каждого убитого моба

export const PRIOR_INFO = 95; // инфо-хуки, выполняются всегда, никаких действий
