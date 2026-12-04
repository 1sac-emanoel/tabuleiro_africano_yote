import type { PieceColor } from '../domain/value_objects/PieceColor';
import type { WinReason } from '../domain/repositories/IGameRepository';

export const PLAYER_NAME: Record<PieceColor, string> = { WHITE: 'Claras', BLACK: 'Escuras' };

export const REASON_TEXT: Record<Exclude<WinReason, null>, string> = {
  ELIMINATION: 'por eliminação',
  BLOCKADE: 'por bloqueio',
  DRAW: 'empate',
};
