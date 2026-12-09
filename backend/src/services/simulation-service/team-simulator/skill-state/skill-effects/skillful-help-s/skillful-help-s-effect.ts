import type { SkillEffect } from '@src/services/simulation-service/team-simulator/skill-state/skill-effect.js';
import type { SkillActivation } from '@src/services/simulation-service/team-simulator/skill-state/skill-state-types.js';
import type { SkillState } from '@src/services/simulation-service/team-simulator/skill-state/skill-state.js';
import { SkillfulHelpS } from 'sleepapi-common';

export class SkillfulHelpSEffect implements SkillEffect {
  activate(skillState: SkillState): SkillActivation {
    const skill = SkillfulHelpS;
    const helpsAmount = skillState.skillAmount(skill.activations.helps);
    const skillHelpsAmount = skillState.skillAmount(skill.activations.skillHelps);

    return {
      skill,
      activations: [
        {
          unit: 'helps',
          team: { regular: helpsAmount, crit: 0 }
        },
        {
          unit: 'skill helps',
          team: { regular: skillHelpsAmount, crit: 0 }
        }
      ],
      targeting: skill.targeting
    };
  }
}
