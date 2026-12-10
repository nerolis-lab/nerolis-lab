---
title: Stat Modifiers
fullTitle: Stat Modifiers
author: Example, Contributor
---

## Base Stats

Every Pokémon species has its own unique base stat. Modifiers, like sub skills and nature, are applied to these base stats.

The major stats are:

- **Frequency** - How long it takes a Pokémon to perform a help
  - Often referred to as speed
- **Ingredient Finding Chance** - Likelihood of a help being an ingredient help
- **Main Skill Chance** - Likelihood of main skill activation with each help
- **Carry Limit** - Maximum number of berries and ingredients a Pokémon can have in its inventory

## Sub Skills

:::details Sub Skills with Effects

|       Sub Skill       | Color |                                                                              Effect                                                                              |
| :-------------------: | :---: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|    Helping Speed S    | White |                                                               Increases this Pokémon's speed by 7%                                                               |
|    Helping Speed M    | Blue  |                                                              Increases this Pokémon's speed by 14%                                                               |
|  Ingredient Finder S  | White |                                                    Increases this Pokémon's ingredient finding chance by 18%                                                     |
|  Ingredient Finder M  | Blue  |                                                    Increases this Pokémon's ingredient finding chance by 36%                                                     |
|    Skill Trigger S    | White |                                                        Increases this Pokémon's main skill chance by 18%                                                         |
|    Skill Trigger M    | Blue  |                                                        Increases this Pokémon's main skill chance by 36%                                                         |
|    Inventory Up S     | White |                                                              Raises this Pokémon's Carry Limit by 6                                                              |
|    Inventory Up M     | Blue  |                                                             Raises this Pokémon's Carry Limit by 12                                                              |
|    Inventory Up L     | Blue  |                                                             Raises this Pokémon's Carry Limit by 18                                                              |
|   Skill Level Up S    | Blue  |                                   Raises this Pokémon's main skill level by 1, cannot exceed main skill's maximum skill level*                                   |
|   Skill Level Up M    | Gold  |                                   Raises this Pokémon's main skill level by 2, cannot exceed main skill's maximum skill level*                                   |
|     Helping Bonus     | Gold  |                                                             Increases the entire team's speed by 5%                                                              |
|    Berry Finding S    | Gold  |                                                      This Pokémon finds one additional berry with each help                                                      |
|    Sleep EXP Bonus    | Gold  |                                                 Increases the EXP gained by the team after sleep sessions by 14%                                                 |
|   Dream Shard Bonus   | Gold  |                                                   Increases the Dream Shards gained from sleep sessions by 6%                                                    |
|  Research EXP Bonus   | Gold  |                                                   Increases the Research EXP gained from sleep sessions by 9%                                                    |
| Energy Recovery Bonus | Gold  | Increases the energy recovered by the team from sleep sessions by 14%<br>Raises the maximum energy recovered from sleep sessions by this Pokémon from 100 to 105 |

\* If this sub skill is unlocked after the Pokémon's main skill level is at its maximum level or, in the case of Skill Level Up M, one level below its maximum, the effect of the sub skill will be "saved" and applied when the maximum skill level is raised.

:::

### Sub Skill Colors

Sub skill color corresponds to rarity, not strength. White sub skills are the most common and gold sub skills are the least common. While some gold sub skills are stronger versions of blue sub skills and some blue sub skills are stronger version of white sub skills, this is not always the case.

### Gold Sub Skill Misconceptions

Gold sub skills are more rare but not necessarily stronger or more valuable.

They can be divided into three groups:

1. **Production boosters** - Helping Bonus, Berry Finding S
   - Strong and highly valuable for the Pokémon they benefit
2. **Sleep session boosters** - Sleep EXP Bonus, Dream Shard Bonus, Research EXP Bonus, and Energy Recovery Bonus
   - Niche use for boosting sleep session rewards, not generally high value
3. **Skill Level Up M** - Making Pokémon cheaper rarely improves their evaluation

Do not fall into the trap of thinking many gold sub skills makes for a better Pokémon, it is often the opposite.

### How Sub Skills Are Rolled

Based on our current understanding, sub skill slots first roll color (53% white, 33% blue, 14% gold) and then roll a specific sub skill of that color, with an equal weight for each sub skill.

Pokémon cannot have duplicates of a sub skill, so the pool for a color gets smaller each time it is rolled. Color chances stay the same for each roll.

There are 5 sub skill slots but only 4 white sub skills. If the first four slots roll white, there are no more white sub skills left to choose. If the game rolls white again for the fifth slot, then it will instead choose a random gold sub skill.

### Sub Skill Seeds

Sub Skill Seeds upgrade a random unlocked eligible sub skill. Eligible sub skills are ones with an existing immediate upgrade (S→M and M→L) that is not already in another sub skill slot. Currently, the only S sub skill without an upgrade is Berry Finding S and the only M sub skill with an upgrade is Inventory Up M.

> [!IMPORTANT] Further reading
> Check out [Item Management > Main and Sub Skill Seeds](../route-01/item-management.html#main-and-sub-skill-seeds) to learn how to obtain and best use Sub Skill Seeds.

## Natures

All natures have an equal chance of being rolled.

:::details Natures with Effects

| Nature  |             Increase             |             Decrease             |
| :-----: | :------------------------------: | :------------------------------: |
| Adamant |           Speed by 10%           | Ingredient finding chance by 20% |
| Naughty |           Speed by 10%           |     Main skill chance by 20%     |
|  Brave  |           Speed by 10%           |         EXP gain by 18%          |
| Lonely  |           Speed by 10%           |      Energy recovery by 12%      |
| Modest  | Ingredient finding chance by 20% |          Speed by 7.5%           |
|  Rash   | Ingredient finding chance by 20% |     Main skill chance by 20%     |
|  Quiet  | Ingredient finding chance by 20% |         EXP gain by 18%          |
|  Mild   | Ingredient finding chance by 20% |      Energy recovery by 12%      |
|  Calm   |     Main skill chance by 20%     |          Speed by 7.5%           |
| Careful |     Main skill chance by 20%     | Ingredient finding chance by 20% |
|  Sassy  |     Main skill chance by 20%     |         EXP gain by 18%          |
| Gentle  |     Main skill chance by 20%     |      Energy recovery by 12%      |
|  Timid  |         EXP gain by 18%          |          Speed by 7.5%           |
|  Jolly  |         EXP gain by 18%          | Ingredient finding chance by 20% |
|  Naive  |         EXP gain by 18%          |     Main skill chance by 20%     |
|  Hasty  |         EXP gain by 18%          |      Energy recovery by 12%      |
|  Bold   |      Energy recovery by 12%      |          Speed by 7.5%           |
| Impish  |      Energy recovery by 12%      | Ingredient finding chance by 20% |
|   Lax   |      Energy recovery by 12%      |     Main skill chance by 20%     |
| Relaxed |      Energy recovery by 12%      |         EXP gain by 18%          |
|  Hardy  |                -                 |                -                 |
| Bashful |                -                 |                -                 |
| Quirky  |                -                 |                -                 |
| Serious |                -                 |                -                 |
| Docile  |                -                 |                -                 |

> [!TIP]
> If you are familiar with the effects of each nature in mainline games, these conversions may help you remember them here:
>
> |  Mainline Stat  |        Sleep Stat         |
> | :-------------: | :-----------------------: |
> |     Attack      |           Speed           |
> |     Defense     |      Energy recovery      |
> | Special Attack  | Ingredient finding chance |
> | Special Defense |     Main skill chance     |
> |      Speed      |         EXP gain          |

:::

EXP gain modifiers and energy recovery modifiers affect all forms of incoming EXP and energy recovery, respectively. The only exception is that Munchlax's Nap Island ignores EXP decreasing natures.

## Good-Night Ribbons

Good-Night Ribbons increase a Pokémon's Carry Limit and, if it isn't fully evolved, speed.

:::details Good-Night Ribbons with Effects

|           Ribbon           | Stat Boosts                                                                                   |
| :------------------------: | :-------------------------------------------------------------------------------------------- |
| :ribbon1:<br>**200 hours** | +1 Carry Limit                                                                                |
| :ribbon2:<br>**500 hours** | +3 Carry Limit<br>One evolution remaining: +5% speed<br>Two evolutions remaining: +11% speed  |
| :ribbon3:<br>**1k hours**  | +6 Carry Limit<br>One evolution remaining: +5% speed<br>Two evolutions remaining: +11% speed  |
| :ribbon4:<br>**2k hours**  | +8 Carry Limit<br>One evolution remaining: +12% speed<br>Two evolutions remaining: +25% speed |

:::

> [!IMPORTANT] Further reading
> Check out [Good-Night Ribbon](./good-night-ribbon) to learn more.

## Good Camp Ticket

Good Camp Ticket increases the team's Carry Limit and production by 20%.

> [!NOTE] Production boost is not speed boost
> Though the game says your helpers will work 20% faster, it actually means your team will produce 20% more. This distinction is important as production is not the same as speed. A 20% boost in speed allows for 25% more helps in the same amount of time, which means 25% more production.
>
> A 20% production boost corresponds to an 16.7% speed boost.

> [!IMPORTANT] Further reading
> Check out [Item Management > Good Camp Ticket](../route-01/item-management.html#good-camp-tickets) to learn how to obtain and best use Good Camp Ticket.

## How Different Modifiers Work Together

### Ingredient Finding and Main Skill Chance

These two stats have the same numbers on their modifiers and are the simplest to understand as they have the fewest modifiers.

|     Modifier      | Effect |
| :---------------: | :----: |
|    Sub Skill S    |  +18%  |
|    Sub Skill M    |  +36%  |
| Nature - Increase |  +20%  |
| Nature - Decrease |  -20%  |

To determine the final modifier:

> (1 + **sum of Sub Skill modifiers**) x (1 + **Nature modifier**)

For example, if you have Ingredient Finder S, Ingredient Finder M, and a decreased Ingredient finding chance nature:

> (1 + **18%** + **36%**) x (1 + **-20%**) = **123.2% (or +23.2%)**

:::details Final Modifiers for Different Stat Combinations

| Sub Skill S | Sub Skill M | Nature<br>Increased | Nature<br>Decreased | Final Modifier |
| :---------: | :---------: | :-----------------: | :-----------------: | :------------: |
|      ✔      |      ✔      |          ✔          |                     |     +84.8%     |
|             |      ✔      |          ✔          |                     |     +63.2%     |
|      ✔      |      ✔      |                     |                     |     +54.0%     |
|      ✔      |             |          ✔          |                     |     +41.6%     |
|             |      ✔      |                     |                     |     +36.0%     |
|      ✔      |      ✔      |                     |          ✔          |     +23.2%     |
|             |             |          ✔          |                     |     +20.0%     |
|      ✔      |             |                     |                     |     +18.0%     |
|             |      ✔      |                     |          ✔          |     +8.8%      |
|             |             |                     |                     |      0.0%      |
|      ✔      |             |                     |          ✔          |     -5.6%      |
|             |             |                     |          ✔          |     -20.0%     |

:::

### Speed

Speed has more modifiers and one unique restriction that makes it slightly more complex.

|     Modifier      |    Effect    |
| :---------------: | :----------: |
|  Helping Speed S  |     +7%      |
|  Helping Speed M  |     +14%     |
|   Helping Bonus   |     +5%      |
| Nature - Increase |     +10%     |
| Nature - Decrease |    -7.5%     |
| Good-Night Ribbon | +5/11/12/25% |
| Good Camp Ticket  |    +16.7%    |

To find the final modifier:

> (1 - **sum of Sub Skill modifiers***) x (1 - **Nature modifier**) x (1 - **Ribbon modifier**) x (1 - **Good Camp Ticket modifier**)
>
> \* Sum of Sub Skill modifiers is capped at 35%.

The sub skill modifier cap is a unique restriction that is in place to prevent Pokémon from having very high, game-breaking speeds. For most players, this will rarely come into play as it requires at least 5 sub skill speed modifiers applying to one Pokémon.

To explain how this works, we will look at the case of a Pokémon with Helping Speed S, Helping Speed M, increased Speed nature, and 4 Helping Bonus across the team.

1. First, we calculate the sum of sub skill modifiers.
   > **7%** + **14%** + (**5%** x 4) = **41%**
2. 41% exceeds the cap by 6%, essentially making the third Helping Bonus only give +4% and making the fourth Helping Bonus have no effect.
3. Using the capped sub skill modifier, we can find our final modifier.
   > (1 - **35%**) x (1 - **10%**) = **141.5% (or +41.5%)**

:::details Final Modifiers for Different Sub Skill and Nature Combinations
Helping Speed S, Helping Speed M, and Helping Bonus are abbreviated as HSS, HSM, and HB, respectively.

| HSS | HSM | Nature<br>Increased | Nature<br>Decreased |  0 HB  |  1 HB  |  2 HB  |   3 HB   |   4 HB   |   5 HB   |
| :-: | :-: | :-----------------: | :-----------------: | :----: | :----: | :----: | :------: | :------: | :------: |
|  ✔  |  ✔  |          ✔          |                     | +28.9% | +33.4% | +37.9% | `+41.5%` | `+41.5%` | `+41.5%` |
|     |  ✔  |          ✔          |                     | +22.6% | +27.1% | +31.6% |  +36.1%  |  +40.6%  | `+41.5%` |
|  ✔  |  ✔  |                     |                     | +21.0% | +26.0% | +31.0% | `+35.0%` | `+35.0%` | `+35.0%` |
|  ✔  |     |          ✔          |                     | +16.3% | +20.8% | +25.3% |  +29.8%  |  +34.3%  |  +38.8%  |
|  ✔  |  ✔  |                     |          ✔          | +15.1% | +20.5% | +25.8% | `+30.1%` | `+30.1%` | `+30.1%` |
|     |  ✔  |                     |                     | +14.0% | +19.0% | +24.0% |  +29.0%  |  +34.0%  | `+35.0%` |
|     |     |          ✔          |                     | +10.0% | +14.5% | +19.0% |  +23.5%  |  +28.0%  |  +32.5%  |
|     |  ✔  |                     |          ✔          | +7.6%  | +12.9% | +18.3% |  +23.7%  |  +29.1%  | `+30.1%` |
|  ✔  |     |                     |                     | +7.0%  | +12.0% | +17.0% |  +22.0%  |  +27.0%  |  +32.0%  |
|  ✔  |     |                     |          ✔          |  0.0%  | +5.4%  | +10.8% |  +16.2%  |  +21.5%  |  +26.9%  |
|     |     |                     |                     |  0.0%  | +5.0%  | +10.0% |  +15.0%  |  +20.0%  |  +25.0%  |
|     |     |                     |          ✔          | -7.5%  | -2.1%  | +3.3%  |  +8.6%   |  +14.0%  |  +19.4%  |

`Modifiers` indicate sub skill speed cap has been hit.
:::

### Carry Limit

Carry Limit modifiers are very easy to understand.

|     Modifier      |  Effect  |
| :---------------: | :------: |
|    Inventory S    |    +6    |
|    Inventory M    |   +12    |
|    Inventory L    |   +18    |
| Good-Night Ribbon | +1/3/6/8 |
| Good Camp Ticket  |   +20%   |

Inventory sub skills and ribbon are added to the base Carry Limit, then Good Camp Ticket applies a 20% boost to that result.
