import { GameState } from '../../domain/entities/GameState';
import type { TurnStateDto } from '../../application/dtos/GameDtos';
import type { IPosition } from '../../domain/value_objects/Position';
import { BoardCell } from './BoardCell';

export function YoteBoard({ state, onTap }: { state: TurnStateDto; onTap: (pos: IPosition) => void }) {
  const { game, selected } = state;
  // Os destinos vêm do domínio: a tela não calcula regras
  const targets = selected ? GameState.restaurar(game).destinosDe(selected) : [];

  return (
    <div className="wood w-full rounded-3xl p-3 sm:p-5">
      <div className="grid grid-cols-6 gap-1.5 sm:gap-3">
        {game.board.map((cells, row) =>
          cells.map((piece, col) => (
            <BoardCell
              key={`${row}-${col}`}
              row={row}
              col={col}
              piece={piece}
              selected={selected?.row === row && selected.col === col}
              target={targets.some((t) => t.row === row && t.col === col)}
              vulnerable={game.phase === 'SELECT_BONUS_CAPTURE' && piece !== null && piece !== game.currentTurn}
              onTap={() => onTap({ row, col })}
            />
          )),
        )}
      </div>
    </div>
  );
}
