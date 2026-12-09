import { describe, expect, it } from 'vitest';
import { SkillfulHelpS } from './skillful-help-s';

describe('SkillfulHelpS', () => {
  it('should have correct basic properties', () => {
    expect(SkillfulHelpS.name).toBe('Skillful Help S');
    expect(SkillfulHelpS.description({ skillLevel: 1 })).toBe(
      "Instantly gets you ×3 the usual help from a helper Pokémon. If you're lucky, that Pokémon will also gain a main skill activation bonus."
    );
  });

  it('should have helps activation', () => {
    expect(SkillfulHelpS.activations).toHaveProperty('helps');
    expect(SkillfulHelpS.activations.helps.unit).toBe('helps');
    expect(typeof SkillfulHelpS.activations.helps.amount).toBe('function');
  });

  it('should have skill helps activation', () => {
    expect(SkillfulHelpS.activations).toHaveProperty('skillHelps');
    expect(SkillfulHelpS.activations.skillHelps.unit).toBe('skill helps');
    expect(typeof SkillfulHelpS.activations.helps.amount).toBe('function');
  });
});
