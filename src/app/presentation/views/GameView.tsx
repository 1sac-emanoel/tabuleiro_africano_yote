import { useGame } from '../../application/state/GameContext';
import type { GameStateSnapshot } from '../../domain/repositories/IGameRepository';
import { Button } from '../components/Button';
import { ScoreBoard } from '../components/ScoreBoard';
import { YoteBoard } from '../components/YoteBoard';
import { PLAYER_NAME, REASON_TEXT } from '../labels';

function message(game: GameStateSnapshot): string {
  const name = PLAYER_NAME[game.currentTurn];
  if (game.phase === 'GAME_OVER') {
    if (game.winner === 'DRAW') return 'Fim de jogo: empate!';
    return `Vitória das ${PLAYER_NAME[game.winner!]} ${REASON_TEXT[game.winReason!]}!`;
  }
  if (game.phase === 'SELECT_BONUS_CAPTURE') return `Captura dupla! ${name}: retire uma peça adversária.`;
  if (game.phase === 'CHAIN_CAPTURE') return `${name}: pode saltar de novo ou encerrar a vez.`;
  return game.reserve[game.currentTurn] > 0 ? `Vez das ${name}: coloque ou mova uma peça.` : `Vez das ${name}: mova uma peça.`;
}

export function GameView({ onOpenRules }: { onOpenRules: () => void }) {
  const { state, tapCell, endChain, leaveGame, startNewGame } = useGame();
  if (!state) return null;
  const { game, error } = state;
  const highlight = game.phase === 'SELECT_BONUS_CAPTURE' ? 'bg-red-800 text-white' : 'bg-[#2b170c] text-amber-50';

  return (
    <main className="screen mx-auto flex max-w-2xl flex-col items-center gap-3">
      <header className="flex w-full items-center justify-between gap-2">
        <Button variant="secondary" onClick={leaveGame}>Menu</Button>
        <h1 className="text-2xl font-black text-[#6e2f14]">Yoté</h1>
        <Button variant="secondary" onClick={onOpenRules}>Regras</Button>
      </header>
      <ScoreBoard game={game} />
      <p role="status" className={`w-full rounded-xl px-4 py-3 text-center font-bold ${highlight}`}>{message(game)}</p>
      <YoteBoard state={state} onTap={tapCell} />
      <p role="alert" className="min-h-6 text-center font-semibold text-red-800">{error}</p>
      {game.phase === 'CHAIN_CAPTURE' && <Button onClick={endChain}>Encerrar a vez</Button>}
      {game.phase === 'GAME_OVER' && <Button onClick={startNewGame}>Jogar novamente</Button>}
    </main>
  );
}
