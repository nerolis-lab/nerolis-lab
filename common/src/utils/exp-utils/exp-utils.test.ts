import { describe, expect, it } from 'vitest';
import { mockPokemon } from '../../vitest/mocks';
import {
  applyFixedExp,
  calculateCandiesToLevel,
  calculateLevelFromCandies,
  calculateNapIslandExp,
  calculateSleepExp,
  getCandyExpValue,
  getExpCurve,
  getExpToNextLevel,
  getShardsPerCandy,
  getTotalExp
} from './exp-utils';

describe('getExpCurve', () => {
  it('defaults to normal when the Pokemon has no expCurve set', () => {
    expect(getExpCurve(mockPokemon({ expCurve: undefined }))).toEqual('normal');
  });

  it('returns the overridden curve when set', () => {
    expect(getExpCurve(mockPokemon({ expCurve: 'legendary' }))).toEqual('legendary');
  });
});

describe('getExpToNextLevel', () => {
  it('looks up the correct value per curve', () => {
    expect(getExpToNextLevel(1, 'normal')).toEqual(54);
    expect(getExpToNextLevel(1, 'pseudo')).toEqual(81);
    expect(getExpToNextLevel(1, 'legendary')).toEqual(97);
    expect(getExpToNextLevel(1, 'mythical')).toEqual(119);
  });

  it('throws for an out-of-range level', () => {
    expect(() => getExpToNextLevel(70, 'normal')).toThrow();
  });
});

describe('getShardsPerCandy', () => {
  it('looks up the shard cost at a given level', () => {
    expect(getShardsPerCandy(1)).toEqual(14);
    expect(getShardsPerCandy(69)).toEqual(1272);
  });
});

describe('getCandyExpValue', () => {
  it('applies the neutral bracket value as-is', () => {
    expect(getCandyExpValue(1, 1)).toEqual(40);
    expect(getCandyExpValue(25, 1)).toEqual(35);
    expect(getCandyExpValue(30, 1)).toEqual(25);
  });

  it('rounds up for an exp-up nature at every bracket', () => {
    expect(getCandyExpValue(1, 1.18)).toEqual(47);
    expect(getCandyExpValue(25, 1.18)).toEqual(41);
    expect(getCandyExpValue(30, 1.18)).toEqual(30);
  });

  it('rounds down for an exp-down nature at every bracket', () => {
    expect(getCandyExpValue(1, 0.82)).toEqual(33);
    expect(getCandyExpValue(25, 0.82)).toEqual(29);
    expect(getCandyExpValue(30, 0.82)).toEqual(21);
  });

  it('handles the bracket boundary at level 24->25 and 29->30', () => {
    expect(getCandyExpValue(24, 1)).toEqual(40);
    expect(getCandyExpValue(25, 1)).toEqual(35);
    expect(getCandyExpValue(29, 1)).toEqual(35);
    expect(getCandyExpValue(30, 1)).toEqual(25);
  });
});

describe('calculateCandiesToLevel', () => {
  it('calculates candies/shards/exp for a single level with a neutral nature', () => {
    const result = calculateCandiesToLevel({
      startingLevel: 1,
      targetLevel: 2,
      curve: 'normal',
      natureExpModifier: 1
    });

    // level 1->2 needs 54 exp, candy gives 40 exp -> ceil(54/40) = 2 candies
    expect(result.candies).toEqual(2);
    expect(result.shards).toEqual(2 * 14);
    expect(result.totalExpGained).toEqual(80);
  });

  it('carries left-over EXP from one level into the next instead of discarding it', () => {
    const singleJump = calculateCandiesToLevel({
      startingLevel: 1,
      targetLevel: 2,
      curve: 'normal',
      natureExpModifier: 1
    });
    const twoJumps = calculateCandiesToLevel({
      startingLevel: 1,
      targetLevel: 3,
      curve: 'normal',
      natureExpModifier: 1
    });

    // the 26 overflow exp from level 1 (80 gained - 54 needed) should reduce
    // the candies required to clear level 2, not be thrown away
    expect(twoJumps.candies).toBeLessThan(singleJump.candies + 3);
  });

  it('doubles the effective candy value when candyExpMultiplier is used (candy boost)', () => {
    const normal = calculateCandiesToLevel({
      startingLevel: 30,
      targetLevel: 31,
      curve: 'normal',
      natureExpModifier: 1
    });
    const boosted = calculateCandiesToLevel({
      startingLevel: 30,
      targetLevel: 31,
      curve: 'normal',
      natureExpModifier: 1,
      candyExpMultiplier: 2
    });

    expect(boosted.candies).toBeLessThan(normal.candies);
  });

  it('multiplies shards per candy by the shard multiplier (candy boost)', () => {
    const params = { startingLevel: 30, targetLevel: 31, curve: 'normal' as const, natureExpModifier: 1 };
    const boosted = calculateCandiesToLevel({ ...params, candyExpMultiplier: 2 });
    const charged = calculateCandiesToLevel({ ...params, candyExpMultiplier: 2, shardMultiplier: 4 });

    expect(charged.candies).toEqual(boosted.candies);
    expect(charged.shards).toEqual(boosted.shards * 4);
  });

  it('returns zero without looking up the EXP table when already at the target level', () => {
    const result = calculateCandiesToLevel({
      startingLevel: 70,
      targetLevel: 70,
      curve: 'normal',
      natureExpModifier: 1
    });

    expect(result).toEqual({ candies: 0, shards: 0, totalExpGained: 0 });
  });
});

describe('calculateLevelFromCandies', () => {
  it('is the inverse of calculateCandiesToLevel for an exact candy spend', () => {
    const { candies } = calculateCandiesToLevel({
      startingLevel: 1,
      targetLevel: 5,
      curve: 'normal',
      natureExpModifier: 1
    });

    const result = calculateLevelFromCandies({
      startingLevel: 1,
      curve: 'normal',
      natureExpModifier: 1,
      candies
    });

    expect(result.level).toEqual(5);
  });

  it('stops partway through a level when the candy budget runs out', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 1,
      curve: 'normal',
      natureExpModifier: 1,
      candies: 1
    });

    // level 1->2 needs 54 exp at 40/candy, 1 candy isn't enough to level up
    expect(result.level).toEqual(1);
    expect(result.expToNextLevel).toEqual(54 - 40);
  });

  it('doubles effective candy value under a boost multiplier', () => {
    const normal = calculateLevelFromCandies({
      startingLevel: 1,
      curve: 'normal',
      natureExpModifier: 1,
      candies: 2
    });
    const boosted = calculateLevelFromCandies({
      startingLevel: 1,
      curve: 'normal',
      natureExpModifier: 1,
      candyExpMultiplier: 2,
      candies: 2
    });

    expect(boosted.level).toBeGreaterThan(normal.level);
  });

  it('multiplies shards spent by the shard multiplier, including a partial level', () => {
    const params = {
      startingLevel: 30,
      curve: 'normal' as const,
      natureExpModifier: 1,
      candyExpMultiplier: 2,
      candies: 40
    };
    const boosted = calculateLevelFromCandies(params);
    const charged = calculateLevelFromCandies({ ...params, shardMultiplier: 5 });

    expect(charged.level).toEqual(boosted.level);
    expect(charged.shardsUsed).toEqual(boosted.shardsUsed * 5);
  });

  it('can reach level 70, the actual game level cap, given enough candies', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 69,
      curve: 'normal',
      natureExpModifier: 1,
      candies: 1000
    });

    expect(result.level).toEqual(70);
  });

  it('returns immediately without looking up the EXP table when already at the level cap', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 70,
      curve: 'normal',
      natureExpModifier: 1,
      candies: 1000
    });

    expect(result).toEqual({ level: 70, expToNextLevel: 0, candiesUsed: 0, shardsUsed: 0 });
  });
});

describe('calculateLevelFromCandies (verified against real in-game leveling)', () => {
  it('matches a normal-curve mon (Charmander, neutral nature)', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 12,
      curve: 'normal',
      natureExpModifier: 1,
      candies: 1945
    });

    expect(result.level).toEqual(60);
    expect(result.candiesUsed).toEqual(1945);
    expect(result.shardsUsed).toEqual(608681);
    expect(result.expToNextLevel).toEqual(102);
  });

  it('matches a pseudo-curve mon (Dragonite, neutral nature)', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 28,
      curve: 'pseudo',
      natureExpModifier: 1,
      candies: 3627
    });

    expect(result.level).toEqual(66);
    expect(result.candiesUsed).toEqual(3627);
    expect(result.shardsUsed).toEqual(1746567);
    expect(result.expToNextLevel).toEqual(1689);
  });

  it('matches a mythical-curve mon (Darkrai, neutral nature)', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 25,
      curve: 'mythical',
      natureExpModifier: 1,
      candies: 1812
    });

    expect(result.level).toEqual(50);
    expect(result.candiesUsed).toEqual(1812);
    expect(result.shardsUsed).toEqual(343541);
    expect(result.expToNextLevel).toEqual(2520);
  });

  it('matches a legendary-curve mon starting with leftover EXP (Mewtwo, neutral nature)', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 28,
      expToNextLevel: 835,
      curve: 'legendary',
      natureExpModifier: 1,
      candies: 801
    });

    expect(result.level).toEqual(42);
    expect(result.candiesUsed).toEqual(801);
    expect(result.shardsUsed).toEqual(125973);
    expect(result.expToNextLevel).toEqual(1093);
  });

  it('matches a pseudo-curve mon with an exp-up nature (Bagon)', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 20,
      expToNextLevel: 715,
      curve: 'pseudo',
      natureExpModifier: 1.18,
      candies: 2372
    });

    expect(result.level).toEqual(61);
    expect(result.candiesUsed).toEqual(2372);
    expect(result.shardsUsed).toEqual(788560);
    expect(result.expToNextLevel).toEqual(3046);
  });

  it('matches a legendary-curve mon with an exp-down nature (Cresselia)', () => {
    const result = calculateLevelFromCandies({
      startingLevel: 26,
      curve: 'legendary',
      natureExpModifier: 0.82,
      candies: 1160
    });

    expect(result.level).toEqual(43);
    expect(result.candiesUsed).toEqual(1160);
    expect(result.shardsUsed).toEqual(183806);
    expect(result.expToNextLevel).toEqual(511);
  });
});

describe('applyExpToLevel', () => {
  it('stays at the same level when EXP gained is not enough', () => {
    const result = applyFixedExp({ startingLevel: 1, curve: 'normal', expGained: 10 });
    expect(result).toEqual({ level: 1, expToNextLevel: 54 - 10 });
  });

  it('advances one or more levels, carrying leftover EXP', () => {
    // level 1->2 needs 54, level 2->3 needs 71
    const result = applyFixedExp({ startingLevel: 1, curve: 'normal', expGained: 54 + 20 });
    expect(result).toEqual({ level: 2, expToNextLevel: 71 - 20 });
  });

  it('can reach level 70, the actual game level cap, given enough EXP', () => {
    // level 69->70 needs 3255 EXP (the table's last row)
    const result = applyFixedExp({ startingLevel: 69, curve: 'normal', expGained: 3255 });
    expect(result.level).toEqual(70);
  });

  it('returns immediately without looking up the EXP table when already at the level cap', () => {
    const result = applyFixedExp({ startingLevel: 70, curve: 'normal', expGained: 3255 });
    expect(result).toEqual({ level: 70, expToNextLevel: 0 });
  });
});

describe('calculateNapIslandExp', () => {
  it('grants the full daily rate for a full stay (7+ days)', () => {
    expect(calculateNapIslandExp({ days: 7, natureExpModifier: 1 })).toEqual(7 * 150);
  });

  it('halves (rounding up) the total for a stay shorter than a full stay', () => {
    expect(calculateNapIslandExp({ days: 3, natureExpModifier: 1 })).toEqual(Math.ceil((3 * 150) / 2));
  });

  it('adds the Relaxing Nap Ticket bonus per day', () => {
    expect(calculateNapIslandExp({ days: 7, useTicket: true, natureExpModifier: 1 })).toEqual(7 * (150 + 450));
  });

  it('boosts for an exp-up nature but never reduces for an exp-down nature', () => {
    const neutral = calculateNapIslandExp({ days: 7, natureExpModifier: 1 });
    const expUp = calculateNapIslandExp({ days: 7, natureExpModifier: 1.18 });
    const expDown = calculateNapIslandExp({ days: 7, natureExpModifier: 0.82 });

    expect(expUp).toBeGreaterThan(neutral);
    expect(expDown).toEqual(neutral);
  });
});

describe('calculateSleepExp', () => {
  it('defaults to a perfect sleep score, granting 1 EXP per point (100 EXP) per night', () => {
    expect(calculateSleepExp({ nights: 5, natureExpModifier: 1 })).toEqual(5 * 100);
  });

  it('grants 1 EXP per sleep score point', () => {
    expect(calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepScore: 60 })).toEqual(60);
    expect(calculateSleepExp({ nights: 3, natureExpModifier: 1, sleepScore: 40 })).toEqual(3 * 40);
  });

  it('clamps sleep score to 1-100', () => {
    expect(calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepScore: 0 })).toEqual(1);
    expect(calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepScore: 150 })).toEqual(100);
  });

  it('boosts by 14% per teammate holding the Sleep EXP Bonus subskill', () => {
    expect(calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepExpBonusCount: 1 })).toEqual(
      Math.round(100 * 1.14)
    );
    expect(calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepExpBonusCount: 3 })).toEqual(
      Math.round(100 * 1.42)
    );
  });

  it('clamps sleepExpBonusCount to the max team size', () => {
    expect(calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepExpBonusCount: 50 })).toEqual(
      calculateSleepExp({ nights: 1, natureExpModifier: 1, sleepExpBonusCount: 5 })
    );
  });

  it('applies the nature exp modifier in both directions, unlike Nap Island', () => {
    const neutral = calculateSleepExp({ nights: 1, natureExpModifier: 1 });
    const expUp = calculateSleepExp({ nights: 1, natureExpModifier: 1.18 });
    const expDown = calculateSleepExp({ nights: 1, natureExpModifier: 0.82 });

    expect(expUp).toBeGreaterThan(neutral);
    expect(expDown).toBeLessThan(neutral);
  });
});

describe('getTotalExp', () => {
  it('is zero at level 1 with no progress', () => {
    expect(getTotalExp(1, 'normal')).toEqual(0);
  });

  it('adds up every level requirement below the level', () => {
    expect(getTotalExp(3, 'normal')).toEqual(getExpToNextLevel(1, 'normal') + getExpToNextLevel(2, 'normal'));
  });

  it('includes EXP already into the current level', () => {
    const needed = getExpToNextLevel(2, 'normal');
    expect(getTotalExp(2, 'normal', needed - 10)).toEqual(getTotalExp(2, 'normal') + 10);
  });

  it('follows the curve', () => {
    expect(getTotalExp(30, 'legendary')).toBeGreaterThan(getTotalExp(30, 'normal'));
  });

  it('ignores progress at the level cap', () => {
    expect(getTotalExp(70, 'normal', 0)).toEqual(getTotalExp(70, 'normal'));
  });
});
