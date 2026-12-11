---
title: Sleep Sessions and Napping
fullTitle: Sleep Sessions and Napping
author: Example, Contributor
---

## Sleep Score

Sleep Score is used to determine everything related to a sleep session.

> **Sleep Score** = (**Hours Slept in Session** / 8.5) x 100

- Rounded to the nearest whole number and capped at 100, so 8:28 to 8:30 gets you a full score.
- Hours slept begin from when the game determines you have fallen asleep and end when it determines you've awoken. These timings may not match the time you start and stop tracking.
  - The game decides that you have fallen asleep when you first enter Slumbering, which takes 5 minutes minimum, and that you have awoken at the end of your last Snoozing.
  - Leaving your phone motionless on a nightstand for at least 5 minutes (15 minutes to be safe) at the start and end of your sleep can ensure your sleep time is fully counted.
- There must be 90 minutes minimum between the time you start and stop tracking, otherwise the session is discarded, as if it were never tracked. The hours slept may be less than this.

After you complete your sleep research, the Pokémon in your team will gain EXP equal to your Sleep Score and will recover energy equal to your Sleep Score, but not exceeding 100% energy total.

- Energy and EXP natures impact the energy and EXP gains, respectively, for that individual Pokémon.
- Energy Recovery Bonus increases the energy gained by the whole team by 14% and allows the Pokémon with the sub skill to reach up to 105% total energy from sleep. Multiple of this sub skill stack additively but the total energy does not increase beyond 105%.
- Sleep EXP Bonus increases the EXP gained by the whole team by 14%. Multiple of this sub skill stack additively.

You will receive Sleep Points equal to your Sleep Score. Premium Pass players will receive an additional 100 Sleep Points once per day.

## Determining Spawns

### Drowsy Power

Drowsy Power (DP) is used for determining spawn coun.

> **DP** = **Sleep Score** x **Snorlax Strength** x **Event Multiplier (if any)**

Snorlax Strength is locked at the start of the sleep session.

### Natural Spawn Count

Each sleep session can have 3 to 8 natural spawns, based on your DP. The DP thresholds for natural spawn count vary by map.

::: details DP Thresholds for Spawn Counts
Based on data from r/PokémonSleep Discord server.

|         Map          | 4 Spawns  |  5 Spawns  |  6 Spawns  |  7 Spawns  |  8 Spawns  |
| :------------------: | :-------: | :--------: | :--------: | :--------: | :--------: |
|   Greengrass Isle    |  965,232  | 2,073,695  | 4,626,380  | 8,331,417  | 19,563,553 |
| Greengrass Isle (EX) | 6,010,340 | 14,339,775 | 30,491,720 | 49,915,500 | 97,371,700 |
|      Cyan Beach      | 1,574,330 | 3,511,234  | 7,162,381  | 13,488,264 | 30,491,710 |
|   Cyan Beach (EX)    | 6,010,340 | 14,339,775 | 30,491,720 | 49,915,500 | 97,371,700 |
|     Taupe Hollow     | 1,829,448 | 4,626,380  | 9,935,824  | 19,563,553 | 43,706,487 |
|   Snowdrop Tundra    | 2,821,380 | 7,162,381  | 15,469,184 | 28,772,756 | 65,693,395 |
|    Lapis Lakeside    | 3,153,520 | 7,730,435  | 16,659,808 | 30,491,710 | 68,664,245 |
| Old Gold Power Plant | 6,010,340 | 14,339,775 | 30,491,720 | 49,915,500 | 97,371,700 |
|     Amber Canyon     | 6,010,340 | 6,010,340  | 14,339,775 | 30,491,720 | 49,915,500 | 97,371,700 |

:::

### Rolling Natural Spawns

Every sleep style has a minimum rank you must currently be for it to be added to the spawn pool and a Drowsy Power Requirement (DPR). Rarer sleep styles generally unlock at a higher rank and have higher DPR. Not all Pokémon are present on each map and not all sleep styles for a Pokémon are necessarily present on a map that the Pokémon is on.

The process for rolling natural spawns is:

1. A random sleep style is chosen that:
   - Has an unlock rank equal to or lower than your rank at the start of the sleep session
   - Has a DPR lower than your DP balance
   - Matches your sleep session's sleep type if it had one
2. The chosen style's DPR is deducted from your DP balance.
3. Steps 1 and 2 are repeated until your last spawn.
4. For your last spawn, the sleep style with the highest DPR that also meets the above conditions is chosen. In other words, it attempts to use as much of your remaining DP as possible for your last spawn.
   - Usually, newer Pokémon, legendary Pokémon and the Cleffa line cannot be chosen for your last spawn. However, there is a 20% chance this rule is ignored for non-legendary Pokémon.

In the process of choosing spawns, your DP balance may end up too low for any sleep style to be chosen. When this happens, all remaining spawns are randomly chosen from a special list that is specific to each map and sleep type. These are referred to as **filler** or **0 Power (0P)** spawns.

### Additional Spawns

Pokémon incense, Good Camp Ticket (GCT), and Mythical Pokémon during their event all add additional spawns, on top of your natural ones. Counting these, the maximum number of potential spawns in a single session is 11.

Pokémon incense, GCT, and Mythical Pokémon's 1* sleep styles do not deduct from your DP. Mythical Pokémon's higher rarity sleep styles do deduct from your DP. The sleep style of additional spawns is chosen randomly from those that have a lower DPR than your starting DP, ignoring the unlock rank. Pokémon incense can choose sleep styles that do not naturally spawn on that map.

### Events

When certain Pokémon or sleep styles are boosted during events, they are given additional weight, making them more likely to be chosen. Their unlock rank and DPR are not ignored.

Additionally, many events have what is known as **forced Pseudo-Balanced** spawns, indicated by this line in the event's details:

> **A few Pokémon of different sleep types will appear** during sleep research regardless of your sleep type for that day.

When this happens, regardless of your session's sleep type, sleep styles of any sleep type can appear. However, a percentage of your spawns (usually 30%), rounded down, are guaranteed to match your session's sleep type, if it has one.

### Sleep Research Rewards

Each sleep style gives a specific amount of candy, Dream Shards, Research EXP and event currency (during events that have it), depending on the map. After you complete your sleep research, you will be given the total rewards for all your spawns.

- Dream Shard Bonus increases the Dream Shards gained from sleep research by 6%. Multiple of this sub skill stack additively.
- Research EXP Bonus increases the Research EXP gained from sleep research by 9%. Multiple of this sub skill stack additively.
- If you are at the maximum current Research Rank, any research EXP you gain is converted to an equal number of Dream Shards instead.

## Napping

Napping refers to registering two sleep sessions in one day.

### Rules

To understand napping, we need to first understand certain rules.

- You cannot register more than two sleep sessions a day.
- The day starts at 4 AM. The time that you begin tracking your sleep determines what day the sleep session counts for, not the time that the game decides you have fallen asleep.
  - Example: If you start tracking your sleep at 3:50 AM but the game determines that you fell asleep at 4:10 AM, the session will count for the previous day.
- You must use your Bonus Biscuit in your first sleep session of the day. If you try to leave the catching screen without using it, it will be given to a random Pokémon.
- The combined Sleep Score for both of your sessions cannot exceed 100.
  - Example: If your first session's Score is 30, then your second's will be capped at 70 even if its calculated Sleep Score is higher than that.
  - If your first session's Score is 100, you will be allowed to track a second session but you will see no Pokémon and get no benefits from that session.
- Every Pokémon after your 10th spawn will give reduced candy, Research EXP and Dream Shards.
  - This includes additional spawns through Pokémon incense and GCT, but does not include Mythical Pokémon.

### Benefits of Napping

- **Spawns**
  - You can see more spawns per day by napping than you can with a single session.
- **Dream Shards and Research EXP**
  - Without any non-Mythical additional spawns, napping will provide more Dream Shards and Research EXP per day than a single session on:
    - non-Expert Mode maps only at higher Snorlax Strength
    - Expert Mode maps at lower Snorlax Strength
    - Expert Mode maps at higher Snorlax Strength if the first sleep session has a Sleep Score of at least 50
  - With either a Pokémon incense or GCT, napping will provide more Dream Shards and Research EXP per day than a single session on:
    - non-Expert Mode maps only at higher Snorlax Strength, with the Strength needed increasing based on how low the first session's Sleep Score is
    - Expert Mode maps only if the first session Sleep Score is at least 70
  - With both a Pokémon incense and GCT, there is much lower value of napping for Dream Shards and Research EXP, regardless of map or Snorlax Strength, as most if not all of your second sleep session's spawns will have halved rewards.
- **Candy**
  - Without any non-Mythical additional spawns, napping will provide more candy per day than a single session on:
    - non-Expert Mode maps
    - Expert Mode maps at lower Snorlax Strength
    - Expert Mode maps at higher Snorlax Strength if the first session has a Sleep Score of at least 50
  - With either a Pokémon incense or GCT, napping will provide more candy per day than a single session on:
    - non-Expert Mode maps at lower Snorlax Strength
    - non-Expert Mode maps at higher Snorlax Strength if the first session has a Sleep Score of at least 50
    - Expert Mode maps at lower Snorlax Strength
    - Expert Mode maps at higher Snorlax Strength if the first session has a Sleep Score of at least 70
  - With both a Pokémon incense and GCT, there is almost no value of napping for candy, regardless of map or Snorlax Strength, as most if not all of your second sleep session's spawns will give only 1 candy.
- Napping can provide some midday energy recovery if your Pokémon are low on energy.

### Downsides of Napping

- Your Bonus Biscuit will be wasted if your first session's spawns don't include anything you want to catch.
- Your second sleep session will not have a Bonus Biscuit, making catching Pokémon in this session costly and difficult.
- If your first session is too short, you will see generally worse spawns and fewer new sleep styles unless you have a very high Snorlax Strength.
- If your first sleep session is too long, your second sleep session may not fully recover your team's energy. Without other energy recovery (healer, Recovery Incense, recovery subskills/nature, etc.), you'll have to go the next day with lower energy than normal.
- Napping can disrupt your Sleep Consistency score and the associated Handy Candy rewards at the end of the week. However, because these are based on the longest session of each day, you can avoid this issue by keeping the midpoint of that session consistent each day.

### When to Nap

- When you want more total spawns.
  - This can be during an event where a Pokémon you want is boosted, when you want to hunt a specific lower DPR Pokémon, or when you want to find shinies.
  - At higher DP, you may be seeing mostly evolved Pokémon. Splitting your Sleep Score and lowering your DP will provide more early-form spawns worth catching, with the potential trade-off of lower sleep research rewards, depending on your session lengths, Snorlax Strength, and map.
- When you want to maximize candy, Dream Shards, and Research EXP.
  - When it starts being beneficial to nap for more sleep research rewards depends on your Snorlax Strength and map, but it can increase your candy gains by up to 30% and your Dream Shards and Research EXP gain by up to 15%.

> [!NOTE]
> Napping with the intention of catching Pokémon will be very costly for your biscuits. Make sure you have a biscuit stockpile and have planned for the rest of the month.
>
> This doesn't apply to shiny hunting as you only need one biscuit to catch shinies.

## Manual Sleep Entry

Sleep sessions can be manually entered through the Add Sleep Data button on the Main Menu. A session entered this way is treated the same as a regular sleep session except you see no Pokémon and, as a result, get no candy, Dream Shards, or Research EXP. Pokémon on your team when you enter the session will not gain EXP but will recovery energy equal to the Sleep Score and be given a number of hours slept equal to the session's length, which can be 12 hours maximum. You will not receive Sleep Points equal to this session's Sleep Score but Premium Pass players will get their daily 100 bonus Sleep Points.

You can only enter a sleep session within the past 30 hours. It will count towards the day the starting sleep time falls in, not the day you are entering the session. You can only enter your first sleep session for that day and it cannot be before a sleep session you've already tracked. If you do not track a second sleep session that day, your next normally tracked sleep session will have an extra Bonus Biscuit.

### Uses

The main use for this is entering a sleep session after you miss tracking sleep one day. There is not much potential to take advantage of this for additional gain.

There are a few niche uses for new players on their first day as they can manually enter sleep sessions for the previous days, even though their account didn't exist then, with no downside.

- Entering a manual sleep session for the day before will get you a second Bonus Biscuit for your first sleep session.
- Premium Pass players can enter a session for the last two days and get bonus Sleep Points.
- If a global DP event is going on, entering two may provide substantial DP progress and potentially give a guaranteed 5* legendary spawn. Though the legendary will have the (bad) default stats, it will at least be a better use of the forced Master Biscuit tutorial than a normal spawn.
