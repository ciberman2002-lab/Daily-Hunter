
export enum Difficulty {
  E = 'RANK E',
  D = 'RANK D',
  C = 'RANK C',
  B = 'RANK B',
  A = 'RANK A',
  S = 'RANK S'
}

export enum Rank {
  E = 'E',
  D = 'D',
  C = 'C',
  B = 'B',
  A = 'A',
  S = 'S',
  Nacional = 'Nível Nacional'
}

export interface Stats {
  str: number; // Força
  agi: number; // Agilidade
  vit: number; // Vitalidade
  int: number; // Inteligência
  ten: number; // Tenacidade (Antiga Percepção)
  wil: number; // Vontade (Antiga Sorte)
}

export interface Task {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  duration: string;
  totalMinutes: number;
  completed: boolean;
  failed: boolean;
  createdAt: number;
  selectedStats: (keyof Stats)[];
}

export interface User {
  name: string;
  level: number;
  exp: number;
  maxExp: number;
  hp: number;
  maxHp: number;
  gold: number;
  rank: Rank;
  onboarded: boolean;
  tasksCompleted: number;
  stats: Stats;
  currentLevelStatsLog: (keyof Stats)[]; // Log de atributos usados no nível atual
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'HP' | 'STAT_POINT' | 'COSMETIC';
  value: number;
  statType?: keyof Stats;
}
