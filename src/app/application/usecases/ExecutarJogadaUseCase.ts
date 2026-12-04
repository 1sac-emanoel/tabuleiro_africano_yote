import { GameState } from '../../domain/entities/GameState';
import { DomainError } from '../../domain/rules/DomainError';
import { Position, type IPosition } from '../../domain/value_objects/Position';
import type { TurnStateDto } from '../dtos/GameDtos';

/** Traduz um toque na tela em uma ação do jogo. Não altera o estado recebido. */
export class ExecutarJogadaUseCase {
  tocarCasa(state: TurnStateDto, at: IPosition): TurnStateDto {
    return this.run(state, (game) => {
      const pos = new Position(at.row, at.col);
      const { phase, board, currentTurn, chainFrom } = game.toSnapshot();

      if (phase === 'GAME_OVER') return null;
      if (phase === 'SELECT_BONUS_CAPTURE') {
        game.removerPecaBonus(pos);
        return null;
      }
      const selected = phase === 'CHAIN_CAPTURE' ? chainFrom : state.selected;
      if (board[pos.row][pos.col] === currentTurn) {
        if (phase === 'CHAIN_CAPTURE') return chainFrom;
        return pos.equals(selected) ? null : { row: pos.row, col: pos.col };
      }
      if (selected) {
        game.moverPeca(new Position(selected.row, selected.col), pos);
        return null;
      }
      if (board[pos.row][pos.col] !== null) {
        throw new DomainError('Essa peça é do adversário.', 'INVALID_PIECE');
      }
      game.inserirPeca(pos);
      return null;
    });
  }

  encerrarCadeia(state: TurnStateDto): TurnStateDto {
    return this.run(state, (game) => {
      game.encerrarCadeia();
      return null;
    });
  }

  private run(state: TurnStateDto, action: (game: GameState) => IPosition | null): TurnStateDto {
    const game = GameState.restaurar(state.game);
    try {
      const selected = action(game);
      const next = game.toSnapshot();
      // Durante a cadeia, a peça que saltou continua selecionada
      return { game: next, selected: next.phase === 'CHAIN_CAPTURE' ? next.chainFrom : selected, error: null };
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      return { ...state, error: error.message };
    }
  }
}
