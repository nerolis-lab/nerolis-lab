import type { MemberState } from '@src/services/simulation-service/team-simulator/member-state/member-state.js';
import { SkillfulHelpSEffect } from '@src/services/simulation-service/team-simulator/skill-state/skill-effects/skillful-help-s/skillful-help-s-effect.js';
import type { SkillState } from '@src/services/simulation-service/team-simulator/skill-state/skill-state.js';
import { mocks } from '@src/vitest/index.js';
import { SkillfulHelpS } from 'sleepapi-common';
import { vimic } from 'vimic';
import { beforeEach, describe, expect, it } from 'vitest';

describe('SkillfulHelpSEffect', () => {
  let memberState: MemberState;
  let skillState: SkillState;
  let skillfulHelpSEffect: SkillfulHelpSEffect;

  beforeEach(() => {
    memberState = mocks.memberState();
    skillState = mocks.skillState(memberState);
    skillfulHelpSEffect = new SkillfulHelpSEffect();
  });

  it('should calculate amounts correctly', () => {
    const helpAmount = 20;
    const skillHelpAmount = 10;
    memberState = mocks.memberState({
      team: [mocks.teamMember(), mocks.teamMember(), mocks.teamMember(), mocks.teamMember()]
    });
    skillState = mocks.skillState(memberState);
    vimic(skillState, 'skillAmount', (activation) => {
      if (activation.unit === 'helps') return helpAmount;
      if (activation.unit === 'skill helps') return skillHelpAmount;
      return -1;
    });

    const result = skillfulHelpSEffect.activate(skillState);

    expect(result).toEqual({
      skill: SkillfulHelpS,
      activations: [
        {
          unit: 'helps',
          team: { regular: helpAmount, crit: 0 }
        },
        {
          unit: 'skill helps',
          team: { regular: skillHelpAmount, crit: 0 }
        }
      ],
      targeting: {
        chanceToTargetLowestMembers: 0,
        numMonsTargeted: 1
      }
    });
  });
});
