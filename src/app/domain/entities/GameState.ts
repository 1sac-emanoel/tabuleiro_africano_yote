import { Position, type IPosition } from '../value_objects/Position';
import { YOTE_CONSTANTS, opponentOf, type PieceColor } from '../value_objects/PieceColor';
import type { Board, GameStateSnapshot } from '../repositories/IGameRepository';
import { YoteMoveValidator } from '../rules/YoteMoveValidator';
import { DomainError } from '../rules/DomainError';

/**
 * Entidade raiz do jogo: TypeScript puro, sem React e sem banco.
 * Toda jogada é validada antes de alterar qualquer dado.
 */
export class GameState {
  private data: GameStateSnapshot;

  private constructor(snapshot: GameStateSnapshot) {
    this.data = structuredClone(snapshot);
  }

  static novaPartida(id: string, primeiro: PieceColor): GameState {
    const n = YOTE_CONSTANTS.INITIAL_PIECES_PER_PLAYER;
    return new GameState({
      id,
      board: Array.from({ length: YOTE_CONSTANTS.ROWS }, () => Array<PieceColor | null>(YOTE_CONSTANTS.COLS).fill(null)),
      currentTurn: primeiro,
      phase: 'NORMAL_TURN',
      reserve: { WHITE: n, BLACK: n },
      captured: { WHITE: 0, BLACK: 0 },
      chainFrom: null,
      winner: null,
      winReason: null,
      turnCount: 1,
      turnsWithoutCapture: 0,
      updatedAt: new Date().toISOString(),
    });
  }

  static restaurar(snapshot: GameStateSnapshot): GameState {
    return new GameState(snapshot);
  }

  toSnapshot(): GameStateSnapshot {
    return structuredClone(this.data);
  }

  /** Total de peças que o jogador ainda possui (na mão + no tabuleiro). */
  totalPieces(color: PieceColor): number {
    return this.data.reserve[color] + this.onBoard(color);
  }

  onBoard(color: PieceColor): number {
    return this.data.board.flat().filter((cell) => cell === color).length;
  }

  /** Ação 1: colocar uma peça da reserva em qualquer casa vazia. */
  inserirPeca(pos: Position): void {
    this.assertPhase('NORMAL_TURN');
    const player = this.data.currentTurn;
    if (this.data.reserve[player] <= 0) {
      throw new DomainError('Você não tem mais peças na reserva.', 'NO_RESERVE');
    }
    if (this.board[pos.row][pos.col] !== null) {
      throw new DomainError('Você só pode colocar peça em casa vazia.', 'CELL_OCCUPIED');
    }
    this.board[pos.row][pos.col] = player;
    this.data.reserve[player] -= 1;
    this.data.turnsWithoutCapture += 1;
    this.passarTurno();
  }

  /** Ações 2 e 3: andar uma casa ou saltar capturando. */
  moverPeca(from: Position, to: Position): void {
    const { phase, chainFrom, currentTurn: player } = this.data;
    if (phase === 'CHAIN_CAPTURE') {
      if (!from.equals(chainFrom)) {
        throw new DomainError('Na captura em cadeia, só a mesma peça pode continuar.', 'WRONG_CHAIN_PIECE');
      }
    } else {
      this.assertPhase('NORMAL_TURN');
    }

    const isJump = from.manhattanDistanceTo(to) === 2;
    if (phase === 'CHAIN_CAPTURE' && !isJump) {
      throw new DomainError('Continue com um salto ou encerre a vez.', 'CHAIN_NEEDS_JUMP');
    }

    if (!isJump) {
      YoteMoveValidator.validateStep(this.board, from, to, player);
      this.relocate(from, to);
      this.data.turnsWithoutCapture += 1;
      this.passarTurno();
      return;
    }

    const middle = YoteMoveValidator.validateJump(this.board, from, to, player);
    this.relocate(from, to);
    this.board[middle.row][middle.col] = null;
    this.data.captured[player] += 1;
    this.data.turnsWithoutCapture = 0;
    this.data.chainFrom = { row: to.row, col: to.col };

    if (this.checarEliminacao()) return;
    // Sem peça adversária no tabuleiro não há o que confiscar
    if (this.onBoard(opponentOf(player)) > 0) this.data.phase = 'SELECT_BONUS_CAPTURE';
    else this.aposCaptura();
  }

  /** Regra de ouro: após o salto, retirar uma segunda peça adversária do tabuleiro. */
  removerPecaBonus(pos: Position): void {
    this.assertPhase('SELECT_BONUS_CAPTURE');
    const player = this.data.currentTurn;
    if (this.board[pos.row][pos.col] !== opponentOf(player)) {
      throw new DomainError('Escolha uma peça do adversário que esteja no tabuleiro.', 'INVALID_BONUS_TARGET');
    }
    this.board[pos.row][pos.col] = null;
    this.data.captured[player] += 1;
    if (this.checarEliminacao()) return;
    this.aposCaptura();
  }

  /** A captura não é obrigatória: o jogador pode parar a cadeia. */
  encerrarCadeia(): void {
    this.assertPhase('CHAIN_CAPTURE');
    this.passarTurno();
  }

  /** Casas para onde a peça pode ir agora (usado para destacar na tela). */
  destinosDe(from: IPosition): Position[] {
    const { phase, chainFrom, currentTurn } = this.data;
    if (this.board[from.row]?.[from.col] !== currentTurn) return [];
    const jumps = YoteMoveValidator.jumpsFrom(this.board, from, currentTurn);
    if (phase === 'CHAIN_CAPTURE') return chainFrom?.row === from.row && chainFrom.col === from.col ? jumps : [];
    if (phase !== 'NORMAL_TURN') return [];
    return [...YoteMoveValidator.stepsFrom(this.board, from), ...jumps];
  }

  private get board(): Board {
    return this.data.board;
  }

  private relocate(from: Position, to: Position): void {
    this.board[to.row][to.col] = this.board[from.row][from.col];
    this.board[from.row][from.col] = null;
  }

  private aposCaptura(): void {
    const at = this.data.chainFrom!;
    if (YoteMoveValidator.jumpsFrom(this.board, at, this.data.currentTurn).length > 0) {
      this.data.phase = 'CHAIN_CAPTURE';
    } else {
      this.passarTurno();
    }
  }

  private passarTurno(): void {
    this.data.currentTurn = opponentOf(this.data.currentTurn);
    this.data.phase = 'NORMAL_TURN';
    this.data.chainFrom = null;
    this.data.turnCount += 1;
    this.data.updatedAt = new Date().toISOString();
    this.checarBloqueioEEmpate();
  }

  private checarEliminacao(): boolean {
    const player = this.data.currentTurn;
    if (this.totalPieces(opponentOf(player)) > 0) return false;
    this.encerrar(player, 'ELIMINATION');
    return true;
  }

  private checarBloqueioEEmpate(): void {
    const player = this.data.currentTurn;
    const rival = opponentOf(player);
    const { reserve, turnsWithoutCapture } = this.data;

    if (!YoteMoveValidator.hasAnyAction(this.board, player, reserve[player])) {
      if (YoteMoveValidator.hasAnyAction(this.board, rival, reserve[rival])) {
        this.encerrar(rival, 'BLOCKADE');
      } else {
        // Ambos bloqueados: vence quem tem mais peças no tabuleiro
        const diff = this.onBoard(player) - this.onBoard(rival);
        if (diff === 0) this.encerrar('DRAW', 'DRAW');
        else this.encerrar(diff > 0 ? player : rival, 'BLOCKADE');
      }
      return;
    }

    const limit = YOTE_CONSTANTS.DRAW_PIECE_THRESHOLD;
    if (
      this.totalPieces('WHITE') <= limit &&
      this.totalPieces('BLACK') <= limit &&
      turnsWithoutCapture >= YOTE_CONSTANTS.DRAW_TURNS_WITHOUT_CAPTURE
    ) {
      this.encerrar('DRAW', 'DRAW');
    }
  }

  private encerrar(winner: PieceColor | 'DRAW', reason: 'ELIMINATION' | 'BLOCKADE' | 'DRAW'): void {
    this.data.phase = 'GAME_OVER';
    this.data.winner = winner;
    this.data.winReason = reason;
    this.data.chainFrom = null;
    this.data.updatedAt = new Date().toISOString();
  }

  private assertPhase(expected: GameStateSnapshot['phase']): void {
    if (this.data.phase !== expected) {
      const message =
        this.data.phase === 'GAME_OVER' ? 'A partida já terminou.'
        : this.data.phase === 'SELECT_BONUS_CAPTURE' ? 'Primeiro retire a peça bônus do adversário.'
        : this.data.phase === 'CHAIN_CAPTURE' ? 'Continue a captura em cadeia ou encerre a vez.'
        : 'Essa ação não está disponível agora.';
      throw new DomainError(message, 'WRONG_PHASE');
    }
  }
}
