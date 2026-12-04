import type { GameStateSnapshot } from '../../domain/repositories/IGameRepository';
import type { IPosition } from '../../domain/value_objects/Position';

/** O que a tela precisa para se desenhar. */
export interface TurnStateDto {
  game: GameStateSnapshot;
  selected: IPosition | null;
  error: string | null;
}
