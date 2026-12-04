import { Position, type IPosition } from '../value_objects/Position';
import { YOTE_CONSTANTS, opponentOf, type PieceColor } from '../value_objects/PieceColor';
import type { Board } from '../repositories/IGameRepository';
import { DomainError } from './DomainError';

const DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;

/** Funções puras com a matemática dos movimentos no tabuleiro 5x6. */
export class YoteMoveValidator {
  /** Movimento simples: uma casa na horizontal ou vertical, para casa vazia. */
  static validateStep(board: Board, from: Position, to: Position, player: PieceColor): void {
    this.assertOwnPiece(board, from, player);
    this.assertEmpty(board, to);
    if (from.manhattanDistanceTo(to) !== 1) {
      throw new DomainError('Mova só uma casa, na horizontal ou vertical. Diagonal não vale no Yoté.', 'INVALID_DIRECTION');
    }
  }

  /** Captura: salto reto sobre uma peça adversária, caindo na casa vazia logo depois. */
  static validateJump(board: Board, from: Position, to: Position, player: PieceColor): Position {
    this.assertOwnPiece(board, from, player);
    this.assertEmpty(board, to);
    if (from.row !== to.row && from.col !== to.col) {
      throw new DomainError('Diagonal não vale no Yoté: mova na horizontal ou vertical.', 'INVALID_DIRECTION');
    }
    if (from.manhattanDistanceTo(to) !== 2) {
      throw new DomainError('O salto deve ser reto, pulando exatamente uma peça.', 'INVALID_JUMP');
    }
    const middle = new Position((from.row + to.row) / 2, (from.col + to.col) / 2);
    if (board[middle.row][middle.col] !== opponentOf(player)) {
      throw new DomainError('Você só pode saltar sobre uma peça adversária.', 'INVALID_CAPTURE_TARGET');
    }
    return middle;
  }

  static stepsFrom(board: Board, from: IPosition): Position[] {
    return DIRECTIONS.map(([dr, dc]) => [from.row + dr, from.col + dc])
      .filter(([r, c]) => Position.isValid(r, c) && board[r][c] === null)
      .map(([r, c]) => new Position(r, c));
  }

  static jumpsFrom(board: Board, from: IPosition, player: PieceColor): Position[] {
    return DIRECTIONS.filter(([dr, dc]) => {
      const r = from.row + 2 * dr;
      const c = from.col + 2 * dc;
      return Position.isValid(r, c) && board[r][c] === null && board[from.row + dr][from.col + dc] === opponentOf(player);
    }).map(([dr, dc]) => new Position(from.row + 2 * dr, from.col + 2 * dc));
  }

  /** O jogador consegue fazer alguma coisa (colocar, mover ou saltar)? */
  static hasAnyAction(board: Board, player: PieceColor, reserve: number): boolean {
    if (reserve > 0 && board.some((row) => row.includes(null))) return true;
    for (let row = 0; row < YOTE_CONSTANTS.ROWS; row++) {
      for (let col = 0; col < YOTE_CONSTANTS.COLS; col++) {
        if (board[row][col] !== player) continue;
        if (this.stepsFrom(board, { row, col }).length || this.jumpsFrom(board, { row, col }, player).length) return true;
      }
    }
    return false;
  }

  private static assertOwnPiece(board: Board, at: Position, player: PieceColor): void {
    if (board[at.row][at.col] !== player) {
      throw new DomainError('Você não tem uma peça na casa de origem.', 'INVALID_PIECE');
    }
  }

  private static assertEmpty(board: Board, at: Position): void {
    if (board[at.row][at.col] !== null) {
      throw new DomainError('A casa escolhida já está ocupada.', 'CELL_OCCUPIED');
    }
  }
}
