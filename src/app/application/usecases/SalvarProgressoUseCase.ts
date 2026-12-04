import type { GameStateSnapshot, IGameRepository } from '../../domain/repositories/IGameRepository';

/** Salva a partida em andamento ou, se terminou, registra o resultado no histórico. */
export class SalvarProgressoUseCase {
  constructor(private readonly repository: IGameRepository) {}

  async execute(game: GameStateSnapshot): Promise<void> {
    if (game.phase !== 'GAME_OVER' || !game.winner || !game.winReason) {
      await this.repository.salvarPartida(game);
      return;
    }
    await this.repository.deletarPartidaAtiva(game.id);
    await this.repository.registrarHistorico({
      id: game.id,
      winner: game.winner,
      winReason: game.winReason,
      totalTurns: game.turnCount,
      finishedAt: game.updatedAt,
    });
  }
}
