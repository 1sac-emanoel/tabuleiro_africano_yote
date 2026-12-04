import type { PieceColor } from '../value_objects/PieceColor';
import type { IPosition } from '../value_objects/Position';

export type TurnPhase = 'NORMAL_TURN' | 'SELECT_BONUS_CAPTURE' | 'CHAIN_CAPTURE' | 'GAME_OVER';

export type WinReason = 'ELIMINATION' | 'BLOCKADE' | 'DRAW' | null;

export type Board = (PieceColor | null)[][];

/** Retrato completo da partida: é o que vai para a tela e para o armazenamento. */
export interface GameStateSnapshot {
  id: string;
  board: Board;
  currentTurn: PieceColor;
  phase: TurnPhase;
  reserve: Record<PieceColor, number>;
  captured: Record<PieceColor, number>;
  /** Casa da peça que pode continuar saltando (captura em cadeia). */
  chainFrom: IPosition | null;
  winner: PieceColor | 'DRAW' | null;
  winReason: WinReason;
  turnCount: number;
  turnsWithoutCapture: number;
  updatedAt: string;
}

export interface MatchHistoryRecord {
  id: string;
  winner: PieceColor | 'DRAW';
  winReason: Exclude<WinReason, null>;
  totalTurns: number;
  finishedAt: string;
}

/** Contrato que a camada de infraestrutura deve cumprir. */
export interface IGameRepository {
  salvarPartida(estado: GameStateSnapshot): Promise<void>;
  carregarUltimaPartidaAtiva(): Promise<GameStateSnapshot | null>;
  deletarPartidaAtiva(id: string): Promise<void>;
  registrarHistorico(registro: MatchHistoryRecord): Promise<void>;
  listarHistorico(): Promise<MatchHistoryRecord[]>;
}
