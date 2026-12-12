import { getColor, registerTrigger, sendLine, showMe } from "../api";

const HOME_ZONE = 498; // Замок ДНЗ
const RENT_VNUM = 49819; // Рента ДНЗ

const RENT_PATHS: string = `
49801:s_49839;49807:e_49801;49812:s_49813;49813:s_49816;49814:e_49812;
49816:s_49819;49820:n_49819;49824:e_49813;49828:e_49839;49839:u_49869;
49844:e_49847;49847:n_49839;49848:e_49857;49849:e_49855;49850:n_49851;
49851:n_49868;49852:s_49856;49853:e_49852;49854:e_49856;49855:u_49868;
49856:s_49867;49857:u_49867;49858:n_49857;49859:e_49816;49860:e_49819;
49861:e_49860;49862:n_49860;49863:n_49864;49864:e_49851;49865:n_49861;
49866:s_49861;49867:u_49866;49868:u_49865;49869:u_49824;49870:n_49850;
49871:e_49873;49872:n_49871;49873:n_49847;49874:n_49873;49875:u_49870;
49876:u_49847;49877:e_49861;49878:d_49877;49879:e_49844;49880:w_49858;
49881:n_49879;49882:n_49848;49883:w_49882;49889:s_49853;49890:u_49883;
49891:e_49890;49892:e_49891;49893:e_49892;49894:s_49893;49895:s_49894;
49818:e_49879;49817:s_49818;49898:s_49817;49846:n_49818;
`;

const parseRentPaths = (text: string): Record<number, string> => {
  const result: Record<number, string> = {};
  for (const entry of text.split(";")) {
    const [vnum, step] = entry.trim().split(":");
    if (vnum && step) result[Number(vnum)] = step.trim();
  }
  return result;
};

const NEXT_STEP_TO_RENT: Record<number, string> = parseRentPaths(RENT_PATHS);

const pathToRent = (vnum: number): string | null => {
  if (vnum === RENT_VNUM) return "";
  const step = NEXT_STEP_TO_RENT[vnum];
  if (!step) return null;
  const [dir, next] = step.split("_");
  const tail = pathToRent(Number(next));
  return tail === null ? null : tail ? `${dir};${tail}` : dir!;
};

let pendingRecall = false;

registerTrigger(/^Вы зачитали свиток возврата/, () => {
  pendingRecall = true;
});

registerTrigger(/^(.*?) \[([0-9]{4,6})\]$/, (m, lineCL) => {
  if (!pendingRecall) return;
  if (getColor(lineCL, 1) === "H") return;
  pendingRecall = false;

  const vnum = Number(m[2]);
  if (Math.floor(vnum / 100) !== HOME_ZONE) return;

  const path = pathToRent(vnum);
  if (path === null) {
    showMe(`Нет пути до ренты из комнаты ${vnum}`);
    return;
  }
  if (path) sendLine(path);
});
