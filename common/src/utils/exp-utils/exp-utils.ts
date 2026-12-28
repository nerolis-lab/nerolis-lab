import { MAX_POKEMON_LEVEL, MAX_TEAM_SIZE } from '../../types/constants';
import { CANDY_EXP_TIERS } from '../../types/exp/candy-exp';
import { EXP_TABLE } from '../../types/exp/exp-table';
import type { ExpCurve, Pokemon } from '../../types/pokemon';
import { SLEEP_EXP_BONUS } from '../../types/subskill/subskills';

// Nature's exp modifier applies to every exp source; Nap Island is the sole exception (it ignores exp-down).
function applyExpNatureModifier(amount: number, natureExpModifier: number, applyDown = true): number {
  if (natureExpModifier > 1 || (applyDown && natureExpModifier < 1)) {
    return Math.round(amount * natureExpModifier);
  }
  return amount;
}

export const MINI_CANDY_BOOST_CANDIES_PER_WEEK = 350; // 50/day
export const FULL_CANDY_BOOST_CANDIES_PER_WEEK = 3500; // 500/day
export const CANDY_BOOST_EXP_MULTIPLIER = 2;
export const MINI_CANDY_BOOST_SHARD_MULTIPLIER = 4;
export const FULL_CANDY_BOOST_SHARD_MULTIPLIER = 5;

const NAP_ISLAND_EXP_PER_DAY = 150;
const NAP_ISLAND_TICKET_EXP_PER_DAY = 450;
const NAP_ISLAND_FULL_STAY_DAYS = 7; // a stay shorter than a full stay is penalized (halved)

export function getExpCurve(pokemon: Pokemon): ExpCurve {
  return pokemon.expCurve ?? 'normal';
}

export function getExpToNextLevel(level: number, curve: ExpCurve): number {
  const row = EXP_TABLE.find((r) => r.level === level);
  if (!row) {
    throw new Error(`No EXP table entry for level ${level}, must be between 1 and ${EXP_TABLE.length}`);
  }
  return row[curve];
}

// EXP earned from level 1 to the given level, plus whatever is already into that level
export function getTotalExp(level: number, curve: ExpCurve, expToNextLevel?: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += getExpToNextLevel(l, curve);
  }
  if (level < MAX_POKEMON_LEVEL && expToNextLevel != null) {
    total += getExpToNextLevel(level, curve) - expToNextLevel;
  }
  return total;
}

export function getShardsPerCandy(level: number): number {
  const row = EXP_TABLE.find((r) => r.level === level);
  if (!row) {
    throw new Error(`No EXP table entry for level ${level}, must be between 1 and ${EXP_TABLE.length}`);
  }
  return row.shardsPerCandy;
}

export function getCandyExpValue(level: number, natureExpModifier: number): number {
  const tier = CANDY_EXP_TIERS.find((t) => level >= t.minLevel && level <= t.maxLevel);
  if (!tier) {
    throw new Error(`No candy-exp tier for level ${level}`);
  }

  return applyExpNatureModifier(tier.baseExpPerCandy, natureExpModifier);
}

export interface CalculateCandiesToLevelParams {
  startingLevel: number;
  expToNextLevel?: number; // EXP still needed to reach startingLevel + 1
  targetLevel: number;
  curve: ExpCurve;
  natureExpModifier: number;
  candyExpMultiplier?: number; // 2 for mini/full candy boost
  shardMultiplier?: number; // 4 for mini, 5 for full candy boost
}

export interface CandyCostResult {
  candies: number;
  shards: number;
  totalExpGained: number;
}

export function calculateCandiesToLevel(params: CalculateCandiesToLevelParams): CandyCostResult {
  const { startingLevel, targetLevel, curve, natureExpModifier, candyExpMultiplier = 1, shardMultiplier = 1 } = params;
  if (startingLevel >= targetLevel) {
    return { candies: 0, shards: 0, totalExpGained: 0 };
  }
  const fullExpToNextLevel = getExpToNextLevel(startingLevel, curve);

  let level = startingLevel;
  let expIntoLevel = fullExpToNextLevel - (params.expToNextLevel ?? fullExpToNextLevel);
  let candies = 0;
  let shards = 0;
  let totalExpGained = 0;

  while (level < targetLevel) {
    const expNeeded = getExpToNextLevel(level, curve) - expIntoLevel;
    const candyExpValue = getCandyExpValue(level, natureExpModifier) * candyExpMultiplier;

    const candiesForLevel = Math.ceil(expNeeded / candyExpValue);
    const expGainedThisLevel = candiesForLevel * candyExpValue;
    candies += candiesForLevel;
    shards += candiesForLevel * getShardsPerCandy(level) * shardMultiplier;
    totalExpGained += expGainedThisLevel;

    level += 1;
    expIntoLevel = expGainedThisLevel - expNeeded; // leftover EXP carries into the next level
  }

  return { candies, shards, totalExpGained };
}

export interface CalculateLevelFromCandiesParams {
  startingLevel: number;
  expToNextLevel?: number; // EXP still needed to reach startingLevel + 1
  curve: ExpCurve;
  natureExpModifier: number;
  candyExpMultiplier?: number;
  shardMultiplier?: number;
  candies: number;
}

export interface LevelProgressResult {
  level: number;
  expToNextLevel: number; // EXP still needed to reach `level` + 1
  candiesUsed: number;
  shardsUsed: number;
}

// spend a fixed candy amount
export function calculateLevelFromCandies(params: CalculateLevelFromCandiesParams): LevelProgressResult {
  const { startingLevel, curve, natureExpModifier, candyExpMultiplier = 1, shardMultiplier = 1, candies } = params;
  if (startingLevel >= MAX_POKEMON_LEVEL) {
    return { level: startingLevel, expToNextLevel: 0, candiesUsed: 0, shardsUsed: 0 };
  }
  const fullExpToNextLevel = getExpToNextLevel(startingLevel, curve);

  let level = startingLevel;
  let expIntoLevel = fullExpToNextLevel - (params.expToNextLevel ?? fullExpToNextLevel);
  let candiesRemaining = candies;
  let candiesUsed = 0;
  let shardsUsed = 0;

  while (candiesRemaining > 0 && level < MAX_POKEMON_LEVEL) {
    const expNeeded = getExpToNextLevel(level, curve) - expIntoLevel;
    const candyExpValue = getCandyExpValue(level, natureExpModifier) * candyExpMultiplier;
    const candiesNeededForLevel = Math.ceil(expNeeded / candyExpValue);

    if (candiesRemaining >= candiesNeededForLevel) {
      const expGained = candiesNeededForLevel * candyExpValue;
      candiesRemaining -= candiesNeededForLevel;
      candiesUsed += candiesNeededForLevel;
      shardsUsed += candiesNeededForLevel * getShardsPerCandy(level) * shardMultiplier;
      level += 1;
      expIntoLevel = expGained - expNeeded;
    } else {
      candiesUsed += candiesRemaining;
      shardsUsed += candiesRemaining * getShardsPerCandy(level) * shardMultiplier;
      expIntoLevel += candiesRemaining * candyExpValue;
      candiesRemaining = 0;
    }
  }

  const expToNextLevel = level < MAX_POKEMON_LEVEL ? getExpToNextLevel(level, curve) - expIntoLevel : 0;
  return { level, expToNextLevel, candiesUsed, shardsUsed };
}

export interface ApplyFixedExpParams {
  startingLevel: number;
  expToNextLevel?: number; // EXP still needed to reach startingLevel + 1
  curve: ExpCurve;
  expGained: number;
}

// applies a fixed EXP gain (nap island, sleep EXP)
export function applyFixedExp(params: ApplyFixedExpParams): { level: number; expToNextLevel: number } {
  const { startingLevel, curve, expGained } = params;
  if (startingLevel >= MAX_POKEMON_LEVEL) {
    return { level: startingLevel, expToNextLevel: 0 };
  }
  const fullExpToNextLevel = getExpToNextLevel(startingLevel, curve);

  let level = startingLevel;
  let expIntoLevel = fullExpToNextLevel - (params.expToNextLevel ?? fullExpToNextLevel) + expGained;

  while (level < MAX_POKEMON_LEVEL) {
    const needed = getExpToNextLevel(level, curve);
    if (expIntoLevel < needed) {
      break;
    }
    expIntoLevel -= needed;
    level += 1;
  }

  const expToNextLevel = level < MAX_POKEMON_LEVEL ? getExpToNextLevel(level, curve) - expIntoLevel : 0;
  return { level, expToNextLevel };
}

export interface CalculateNapIslandExpParams {
  days: number;
  useTicket?: boolean;
  natureExpModifier: number;
}

export function calculateNapIslandExp(params: CalculateNapIslandExpParams): number {
  const { days, useTicket = false, natureExpModifier } = params;

  const perDay = NAP_ISLAND_EXP_PER_DAY + (useTicket ? NAP_ISLAND_TICKET_EXP_PER_DAY : 0);
  let total = perDay * days;

  if (days < NAP_ISLAND_FULL_STAY_DAYS) {
    total = Math.ceil(total / 2);
  }

  return applyExpNatureModifier(total, natureExpModifier, false);
}

export interface CalculateSleepExpParams {
  nights: number;
  natureExpModifier: number;
  sleepScore?: number;
  sleepExpBonusCount?: number;
}

export function calculateSleepExp(params: CalculateSleepExpParams): number {
  const { nights, natureExpModifier, sleepScore = 100, sleepExpBonusCount = 0 } = params;
  const clampedSleepScore = Math.max(1, Math.min(sleepScore, 100));
  const clampedSleepExpBonusCount = Math.max(0, Math.min(sleepExpBonusCount, MAX_TEAM_SIZE));

  // rounding direction not yet verified in game
  const perNight = Math.round(clampedSleepScore * (1 + SLEEP_EXP_BONUS.amount * clampedSleepExpBonusCount));
  return applyExpNatureModifier(perNight * nights, natureExpModifier);
}
