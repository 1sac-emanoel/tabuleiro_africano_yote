import type { Board } from '../../domain/repositories/IGameRepository';
import { YOTE_CONSTANTS } from '../../domain/value_objects/PieceColor';

/** Confere se um JSON salvo é mesmo uma matriz 5x6 válida. */
export class JsonbBoardSerializer {
  static fromJsonb(raw: unknown): Board {
    const parsed: unknown = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const valid =
      Array.isArray(parsed) &&
      parsed.length === YOTE_CONSTANTS.ROWS &&
      parsed.every(
        (row) =>
          Array.isArray(row) &&
          row.length === YOTE_CONSTANTS.COLS &&
          row.every((cell) => cell === null || cell === 'WHITE' || cell === 'BLACK'),
      );
    if (!valid) throw new Error('Os dados salvos não formam um tabuleiro 5x6 válido.');
    return parsed as Board;
  }
}
