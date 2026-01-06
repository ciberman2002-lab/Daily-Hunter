
import { Difficulty, Rank } from './types';

export const REWARDS = {
  [Difficulty.E]: { exp: 5, gold: 10, penalty: 10 },
  [Difficulty.D]: { exp: 10, gold: 20, penalty: 15 },
  [Difficulty.C]: { exp: 25, gold: 50, penalty: 25 },
  [Difficulty.B]: { exp: 50, gold: 100, penalty: 40 },
  [Difficulty.A]: { exp: 75, gold: 250, penalty: 60 },
  [Difficulty.S]: { exp: 100, gold: 600, penalty: 100 },
};

export const getRankByLevel = (level: number): Rank => {
  if (level >= 100) return Rank.S;
  if (level >= 80) return Rank.A;
  if (level >= 60) return Rank.B;
  if (level >= 40) return Rank.C;
  if (level >= 20) return Rank.D;
  return Rank.E;
};

export const getTitleByLevel = (level: number): string => {
  if (level < 5) return "Candidato a Caçador";
  if (level < 10) return "Recruta Desperto";
  if (level < 15) return "Rastreador de Masmorras";
  if (level < 20) return "Caçador Novato";
  if (level < 25) return "Combatente Resiliente";
  if (level < 30) return "Explorador de Portais";
  if (level < 35) return "Guerreiro de Vanguarda";
  if (level < 40) return "Carrasco de Feras";
  if (level < 45) return "Mestre de Táticas";
  if (level < 50) return "Matador de Elites";
  if (level < 55) return "Destruidor de Masmorras";
  if (level < 60) return "Lâmina do Sistema";
  if (level < 65) return "Comandante de Raide";
  if (level < 70) return "Guerreiro Implacável";
  if (level < 75) return "Executor das Sombras";
  if (level < 80) return "Terror dos Portais S";
  if (level < 85) return "Veterano Lendário";
  if (level < 90) return "Flagelo de Dragões";
  if (level < 95) return "Caminhante do Abismo";
  if (level < 100) return "Soberano em Ascensão";
  if (level === 100) return "Monarca das Sombras";
  return "O Único Verdadeiro Rei";
};

export const calculateMaxExp = (level: number): number => {
  if (level <= 0) return 0;
  return 100 + (level - 1) * 150;
};

export const SHOP_ITEMS = [
  {
    id: 'hp-full',
    name: 'Poção de Cura Sangue de Dragão',
    description: 'Restaura 100% dos seus pontos de vida (HP).',
    price: 300,
    type: 'HP' as const,
    value: 100
  },
  {
    id: 'str-scroll',
    name: 'Essência de Força',
    description: 'Aumenta permanentemente o atributo de Força (+1).',
    price: 1500,
    type: 'STAT_POINT' as const,
    value: 1,
    statType: 'str' as const
  },
  {
    id: 'ten-scroll',
    name: 'Manto da Tenacidade',
    description: 'Aumenta permanentemente sua Tenacidade (+1).',
    price: 1500,
    type: 'STAT_POINT' as const,
    value: 1,
    statType: 'ten' as const
  },
  {
    id: 'wil-coin',
    name: 'Símbolo da Vontade',
    description: 'Aumenta permanentemente sua Vontade (+1).',
    price: 2000,
    type: 'STAT_POINT' as const,
    value: 1,
    statType: 'wil' as const
  }
];
