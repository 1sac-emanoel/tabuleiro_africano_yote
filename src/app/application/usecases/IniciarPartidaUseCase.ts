import { GameState } from '../../domain/entities/GameState';
import type { IGameRepository } from '../../domain/repositories/IGameRepository';
import type { TurnStateDto } from '../dtos/GameDtos';

export class IniciarPartidaUseCase {
  constructor(
    private readonly repository: IGameRepository,
    private readonly random: () => number = Math.random,
    private readonly newId: () => string = () => crypto.randomUUID(),
  ) {}

  async execute(): Promise<TurnStateDto> {
    // Sorteio de quem começa, como manda a regra do jogo
    const first = this.random() < 0.5 ? 'WHITE' : 'BLACK';
    const game = GameState.novaPartida(this.newId(), first).toSnapshot();
    await this.repository.salvarPartida(game);
    return { game, selected: null, error: null };
  }
}
