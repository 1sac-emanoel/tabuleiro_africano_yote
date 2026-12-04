import { useState } from 'react';
import { useGame } from '../application/state/GameContext';
import { RulesModal } from './components/RulesModal';
import { GameView } from './views/GameView';
import { HomeView } from './views/HomeView';

export function App() {
  const { state } = useGame();
  const [showRules, setShowRules] = useState(false);
  const openRules = () => setShowRules(true);

  return (
    <>
      {state ? <GameView onOpenRules={openRules} /> : <HomeView onOpenRules={openRules} />}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </>
  );
}
