/** Cores dos dois jogadores (no tabuleiro físico: sementes/gemas claras e escuras). */
export type PieceColor = 'WHITE' | 'BLACK';

export const YOTE_CONSTANTS = {
  ROWS: 5,
  COLS: 6,
  INITIAL_PIECES_PER_PLAYER: 12,
  /** Empate: ambos com até este total de peças e sem capturas há muito tempo. */
  DRAW_PIECE_THRESHOLD: 3,
  DRAW_TURNS_WITHOUT_CAPTURE: 20,
} as const;

export const opponentOf = (color: PieceColor): PieceColor => (color === 'WHITE' ? 'BLACK' : 'WHITE');
