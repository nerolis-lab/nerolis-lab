import type { ActivationsType, AmountParams } from '../../mainskill';
import { Mainskill } from '../../mainskill';
import type { MainskillTargeting } from '../../mainskill-targeting';

export const SkillfulHelpS = new (class extends Mainskill {
  name = 'Skillful Help S';
  RP = [880, 1251, 1726, 2383, 3290, 4546, 5843];
  helpAmounts = [3, 3, 4, 4, 5, 6, 7];
  skillHelpAmounts = [1, 2, 2, 3, 4, 5, 6];
  image = 'skillfulhelp';
  description = (params: AmountParams) =>
    `Instantly gets you ×${this.helpAmounts[params.skillLevel - 1]} the usual help from a helper Pokémon. If you're lucky, that Pokémon will also gain a main skill activation bonus.`;

  targeting: MainskillTargeting = {
    numMonsTargeted: 1,
    chanceToTargetLowestMembers: 0
  };

  activations: ActivationsType = {
    helps: {
      unit: 'helps',
      amount: this.leveledAmount(this.helpAmounts)
    },
    skillHelps: {
      unit: 'skill helps',
      amount: this.leveledAmount(this.skillHelpAmounts)
    }
  };
})(true);
