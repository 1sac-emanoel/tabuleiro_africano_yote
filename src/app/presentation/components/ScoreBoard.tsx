import type { GameStateSnapshot } from '../../domain/repositories/IGameRepository';
import type { PieceColor } from '../../domain/value_objects/PieceColor';
import { PLAYER_NAME } from '../labels';

function PlayerPanel({ color, game }: { color: PieceColor; game: GameStateSnapshot }) {
  const active = game.phase !== 'GAME_OVER' && game.currentTurn === color;
  return (
    <section
      aria-label={`Placar das ${PLAYER_NAME[color]}`}
      aria-current={active ? 'true' : undefined}
      className={`flex-1 rounded-2xl border-2 p-3 transition-all ${active ? 'border-[#6e2f14] bg-amber-50 shadow-lg' : 'border-transparent bg-amber-50/50'}`}
    >
      <h2 className="flex items-center gap-2 font-extrabold">
        <span className={`gem gem-${color} size-5 rounded-full`} />
        {PLAYER_NAME[color]}
      </h2>
      <p className="mt-1 text-sm">Na mão: <strong>{game.reserve[color]}</strong></p>
      <p className="text-sm">Capturadas: <strong>{game.captured[color]}</strong></p>
      <div className="mt-2 flex min-h-3 flex-wrap gap-0.5" aria-hidden="true">
        {Array.from({ length: game.reserve[color] }, (_, i) => (
          <span key={i} className={`gem gem-${color} size-3 rounded-full`} />
        ))}
      </div>
    </section>
  );
}

export function ScoreBoard({ game }: { game: GameStateSnapshot }) {
  return (
    <div className="flex w-full gap-3">
      <PlayerPanel color="WHITE" game={game} />
      <PlayerPanel color="BLACK" game={game} />
    </div>
  );
}
