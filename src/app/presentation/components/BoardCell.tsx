import type { PieceColor } from '../../domain/value_objects/PieceColor';
import { PLAYER_NAME } from '../labels';

interface BoardCellProps {
  row: number;
  col: number;
  piece: PieceColor | null;
  selected: boolean;
  target: boolean;
  vulnerable: boolean;
  onTap: () => void;
}

/** Casa do tabuleiro: só desenha e avisa que foi tocada. */
export function BoardCell({ row, col, piece, selected, target, vulnerable, onTap }: BoardCellProps) {
  const content = piece ? `peça ${PLAYER_NAME[piece].toLowerCase()}` : 'vazia';
  const status = selected ? ', selecionada' : target ? ', destino possível' : vulnerable ? ', pode ser retirada' : '';
  return (
    <button
      type="button"
      data-cell={`${row}-${col}`}
      aria-label={`Linha ${row + 1}, coluna ${col + 1}: ${content}${status}`}
      onClick={onTap}
      className={`hole relative aspect-square w-full rounded-full focus-visible:outline-4 focus-visible:outline-amber-200 ${selected ? 'outline-4 outline-yellow-300' : ''} ${vulnerable ? 'outline-4 outline-dashed outline-red-400' : ''}`}
    >
      {piece && <span className={`gem gem-${piece} drop absolute inset-[11%] rounded-full ${selected ? 'scale-110' : ''}`} />}
      {target && <span className="absolute inset-[34%] rounded-full bg-yellow-300/90" />}
    </button>
  );
}
