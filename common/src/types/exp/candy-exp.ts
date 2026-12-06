export interface CandyExpTier {
  minLevel: number;
  maxLevel: number;
  baseExpPerCandy: number;
}

export const CANDY_EXP_TIERS: CandyExpTier[] = [
  { minLevel: 1, maxLevel: 24, baseExpPerCandy: 40 },
  { minLevel: 25, maxLevel: 29, baseExpPerCandy: 35 },
  { minLevel: 30, maxLevel: 99, baseExpPerCandy: 25 }
];
