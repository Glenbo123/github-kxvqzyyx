import React, { useState } from 'react';
import { TutorialStep } from '../types';
import { audioService } from '../services/audioService';

interface TutorialOverlayProps {
  step: TutorialStep;
  onNext: () => void;
  onSkip: () => void;
  isVisible: boolean;
}

const tutorialContent: Record<TutorialStep, { title: string; description: string; tips: string[] }> = {
  welcome: {
    title: 'Welcome to CREATURE EVO',
    description: 'A tactical bio-warfare simulation where you build decks of creatures and battle opponents to earn rewards and evolve your roster.',
    tips: [
      'Each creature has unique stats and abilities',
      'Build a team of 5 creatures for battle',
      'Win matches to earn stars and XP',
      'Level up creatures and evolve them for stat boosts'
    ]
  },
  deck_select: {
    title: 'BUILD YOUR LOADOUT',
    description: 'Select exactly 5 creatures from your collection to form your battle squad. Click on creatures to add them, and click again to remove them from your active deck.',
    tips: [
      'You need exactly 5 creatures to deploy',
      'Mix different habitats and abilities for synergy',
      'Check creature stats in the inspector panel',
      'Evolved creatures have 15% stat boosts'
    ]
  },
  battle_intro: {
    title: 'THE ARENA AWAITS',
    description: 'Your team is deployed! The battle will consist of 5 rounds. Each round, you pick a creature and a stat to compete in. The higher stat wins the round.',
    tips: [
      'A coin flip determines who chooses first',
      'The starting player picks the first stat each odd round',
      'Abilities activate automatically during clashes',
      'Gain overdrive meter by winning rounds'
    ]
  },
  pick_card: {
    title: 'SELECT YOUR UNIT',
    description: 'Click on one of your remaining creatures at the bottom to deploy it for this round. Used creatures are grayed out and cannot be selected again.',
    tips: [
      'You only have 5 creatures total - choose wisely',
      'Look at stat values to counter opponent abilities',
      'Once used, a creature is gone for the rest of battle',
      'Unused creatures show in the hand at bottom'
    ]
  },
  pick_stat: {
    title: 'CHOOSE YOUR STAT',
    description: 'Click on a stat from your deployed creature. This stat will be compared against your opponent\'s chosen stat. Higher value wins the round!',
    tips: [
      'Stats are: Size, Speed, Armour, Weapon, Intel, Ferocity',
      'Type advantage system: Power beats Defense, Defense beats Agility, Agility beats Power',
      'Biome bonuses apply based on the environment',
      'Abilities trigger based on stat choice and match conditions'
    ]
  },
  battle_result: {
    title: 'ROUND COMPLETE',
    description: 'The result is calculated! You can see how each modifier (biome, ability, advantage) affected the final values. Check the battle log on the right for details.',
    tips: [
      'Win = +1 point to your score',
      'Match winner is first to 3 points',
      'Overdrive meter fills 40% on wins, 10% on losses',
      'Build to 100% overdrive for +25 stat boost'
    ]
  },
  collection: {
    title: 'MANAGE YOUR COLLECTION',
    description: 'View all creatures you own. Click any to inspect details including stats, ability descriptions, and evolution/hybridization options. Filter by habitat to organize.',
    tips: [
      'Each creature shows level and duplicate count',
      'Duplicates earned from packs increase level XP when used',
      'Reach max level to unlock evolution',
      'Evolution grants 15% stat boost and visual upgrade'
    ]
  },
  packs: {
    title: 'ACQUIRE NEW CREATURES',
    description: 'Spend stars to open creature packs! Higher tier packs have better rarity odds. Cards are revealed with animations, and new creatures are highlighted.',
    tips: [
      'Standard Pack: balanced rarity distribution',
      'Elite Pack: 40% chance for rare+ creatures',
      'Mythic Pack: 40% chance for mythic+ creatures',
      'Cosmic Pack: only mythic and cosmic creatures'
    ]
  },
  complete: {
    title: 'TRAINING COMPLETE!',
    description: 'You\'re ready to battle! Remember to check your collection, evolve creatures, and create hybrids to unlock new team strategies.',
    tips: [
      'Complete daily battles for consistent star gains',
      'Check the collection for ability details and tactics',
      'Mix creature habitats to leverage biome bonuses',
      'Experiment with different team compositions'
    ]
  }
};

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ step, onNext, onSkip, isVisible }) => {
  const [readMore, setReadMore] = useState(false);

  if (!isVisible) return null;

  const content = tutorialContent[step];
  const isComplete = step === 'complete';

  const handleNext = () => {
    audioService.play('click');
    onNext();
  };

  const handleSkip = () => {
    audioService.play('click');
    onSkip();
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-4 pointer-events-auto">
      <div className="max-w-md w-full bg-slate-900 border-2 border-blue-500 rounded-xl p-8 shadow-[0_0_30px_rgba(59,130,246,0.3)] animate-fade-in-up">
        <div className="mb-4">
          <div className="text-4xl mb-2 text-center">
            {step === 'welcome' && '👋'}
            {step === 'deck_select' && '🧬'}
            {step === 'battle_intro' && '⚔️'}
            {step === 'pick_card' && '🃏'}
            {step === 'pick_stat' && '📊'}
            {step === 'battle_result' && '✨'}
            {step === 'collection' && '📚'}
            {step === 'packs' && '📦'}
            {step === 'complete' && '🎉'}
          </div>
          <h2 className="text-2xl font-tech font-bold text-blue-300 uppercase text-center mb-2 tracking-wider">
            {content.title}
          </h2>
          <div className="h-0.5 w-12 bg-blue-500 mx-auto rounded-full"></div>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed mb-4 text-center">
          {content.description}
        </p>

        <div className="bg-slate-950/50 rounded p-4 mb-6 border border-blue-500/20">
          <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mb-2">💡 Tips</div>
          <ul className="space-y-1">
            {content.tips.slice(0, readMore ? content.tips.length : 2).map((tip, i) => (
              <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                <span className="text-blue-400 flex-shrink-0">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          {content.tips.length > 2 && (
            <button
              onClick={() => setReadMore(!readMore)}
              className="text-xs text-blue-400 hover:text-blue-300 mt-2 font-bold uppercase tracking-wider transition"
            >
              {readMore ? '- Show Less' : `+ ${content.tips.length - 2} More`}
            </button>
          )}
        </div>

        <div className="flex gap-3">
          {!isComplete && (
            <button
              onClick={handleSkip}
              className="flex-1 px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm uppercase tracking-widest transition"
            >
              Skip Tutorial
            </button>
          )}
          <button
            onClick={handleNext}
            className="flex-1 px-4 py-3 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm uppercase tracking-widest transition shadow-[0_0_15px_rgba(59,130,246,0.4)]"
          >
            {isComplete ? 'Start Playing' : 'Next'}
          </button>
        </div>

        {!isComplete && (
          <div className="mt-4 flex gap-1 justify-center">
            {['welcome', 'deck_select', 'battle_intro', 'pick_card', 'pick_stat', 'battle_result', 'collection', 'packs'].map((s, i) => (
              <div
                key={s}
                className={`h-1 rounded-full transition ${
                  tutorialContent[s as TutorialStep] && s === step ? 'bg-blue-500 w-6' : 'bg-slate-700 w-2'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
