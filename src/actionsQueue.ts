export const PRIOR_SCEN_MOVE = 1; // в этой клетке всё готово, двигаем по сценарию дальше
export const PRIOR_HIDE = 2; // красться-прятаться перед движением, если умею
export const PRIOR_FRESH_ME = 3; // восстановить мувы, если надо
export const PRIOR_SKINNER = 4; // освежевать трупы, если умею
export const PRIOR_SCEN_LOOT = 5; // полутать трупы, если есть

export const PRIOR_SCEN_LOCK = 6; // не пускаем выше, если есть мобы или группа не в кондиции
export const PRIOR_LEADER_GATHER = 7;

export const PRIOR_SCEN_ATTACK = 8; // если в клетке есть мобы, атакую (сам)
export const PRIOR_GROUPBOT_ASSIST = 10; // если я файтер/тать и группе помогаю
export const PRIOR_GROUPBOT_RETREAT = 11; // если в группе я отступаю из боя

export const PRIOR_CHECKROOM = 12; // скан клетки после каждого убитого моба

// что сделать в промежутке между мобами в клетке
export const PRIOR_RAGE = 14;
export const PRIOR_DRUNK = 15; // если употребляет алкоголь
export const PRIOR_EATING = 16; // если голоден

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
