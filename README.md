# Creature EVO: Tactical Bio-Warfare Simulation

A strategic creature battler card game with evolution mechanics, hybrid fusion, and progressive unlocks.

## Features

- 🎮 **Tactical 5-Round Battles** - Choose units and stats strategically to win matches
- 🧬 **Evolution System** - Level up creatures and evolve them for 15% stat boosts
- 🔬 **Hybrid Fusion** - Combine max-level creatures to create powerful hybrids
- 📦 **Pack System** - Open packs with varying rarity distributions
- 🎯 **Tutorial System** - Interactive onboarding for new players
- 📊 **Collection Management** - Search, sort, and organize your creature roster
- 📈 **Player Progression** - Earn XP, level up, and unlock milestone rewards
- 💡 **Help System** - In-game reference guide with stats, abilities, and tips
- 📋 **Match History** - Review past battles with detailed round-by-round breakdowns

## Run Locally

**Prerequisites:**  Node.js v16+

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open your browser to `http://localhost:3000`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Game Mechanics

### Stats
Each creature has 6 stats that determine battle performance:
- **Size**: Raw mass and physical presence
- **Speed**: Agility and reaction time
- **Armour**: Defensive capability
- **Weapon**: Offensive power
- **Intel**: Mental fortitude and strategy
- **Ferocity**: Aggression and fighting spirit

### Battle System
- 5-round matches with coin flip determining turn order
- Choose a creature and stat each round
- Type advantages: Power > Defense > Agility > Power
- Biome bonuses apply based on environment
- Overdrive meter builds for powerful +25 stat boosts

### Progression
- Earn stars from victories to open card packs
- Gain creature XP to level up and unlock evolution
- Player levels unlock milestone rewards
- Create hybrids by fusing max-level creatures

### Abilities
15+ unique abilities including:
- **Blood Scent**: +10 to power stats
- **Immortal**: Cap damage at 10 max
- **Trample**: Auto-win on size ties
- **Entropy**: Random stat swings
- **Frost**: Bonuses in arctic environments
- And many more!

## Technology Stack

- React 19 with TypeScript
- Vite for fast builds
- TailwindCSS for styling
- LocalStorage for save persistence
- Web Audio API for sound effects

## Project Structure

```
├── components/          # React components
│   ├── BattleView.tsx      # Battle interface
│   ├── DeckView.tsx        # Collection & deck management
│   ├── PackView.tsx        # Card pack opening
│   ├── TutorialOverlay.tsx # Onboarding system
│   ├── HelpPanel.tsx       # Reference guide
│   └── ...
├── services/           # Game logic
│   ├── gameLogic.ts       # Core mechanics
│   └── audioService.ts    # Sound system
├── types.ts            # TypeScript definitions
├── constants.ts        # Game data & creatures
└── App.tsx             # Main application
```

## Recent Enhancements

**Phase 1 UX Improvements (Completed):**
- Interactive tutorial system for new players
- Stat comparison preview during battles
- Turn indicators and unit counters
- Collection search and sorting
- Comprehensive help reference
- Match history with detailed breakdowns
- Collection statistics dashboard
- Visual polish and animations

---

Built with ❤️ for tactical card game enthusiasts
