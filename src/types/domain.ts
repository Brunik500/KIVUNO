export type AgeBand='6_8'|'9_12'|'12_15';
export type KivunoLevel='explorador'|'estratega'|'creador';
export type ChildProfile={id:string;alias:string;age:number;ageBand:AgeBand;level:KivunoLevel;avatarId?:string};
export type Progress={xp:number;kivunos:number;savings:number;reputation:number;currentStreak:number;bestStreak:number};
