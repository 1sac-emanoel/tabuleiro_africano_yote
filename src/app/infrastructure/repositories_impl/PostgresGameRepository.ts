import type { SupabaseClient } from '@supabase/supabase-js';
import type { GameStateSnapshot, IGameRepository, MatchHistoryRecord } from '../../domain/repositories/IGameRepository';

/**
 * PostgreSQL (Supabase) como cópia na nuvem. O aparelho continua sendo a fonte
 * principal: se a rede falhar, o jogo não trava.
 */
export class PostgresGameRepository implements IGameRepository {
  constructor(
    private readonly local: IGameRepository,
    private readonly client: () => Promise<SupabaseClient>,
  ) {}

  async salvarPartida(estado: GameStateSnapshot): Promise<void> {
    await this.local.salvarPartida(estado);
    await this.remote((db) =>
      db.from('partidas_ativas').upsert({
        id: estado.id,
        turno_atual: estado.currentTurn,
        fase_turno: estado.phase,
        reserva_brancas: estado.reserve.WHITE,
        reserva_pretas: estado.reserve.BLACK,
        capturas_brancas: estado.captured.WHITE,
        capturas_pretas: estado.captured.BLACK,
        estado_tabuleiro: estado.board, // coluna JSONB
        vencedor: estado.winner,
        motivo_vitoria: estado.winReason,
        contagem_turnos: estado.turnCount,
        atualizado_em: estado.updatedAt,
      }),
    );
  }

  carregarUltimaPartidaAtiva(): Promise<GameStateSnapshot | null> {
    return this.local.carregarUltimaPartidaAtiva();
  }

  async deletarPartidaAtiva(id: string): Promise<void> {
    await this.local.deletarPartidaAtiva(id);
    await this.remote((db) => db.from('partidas_ativas').delete().eq('id', id));
  }

  async registrarHistorico(registro: MatchHistoryRecord): Promise<void> {
    await this.local.registrarHistorico(registro);
    await this.remote((db) =>
      db.from('historico_partidas').upsert(
        {
          id: registro.id,
          vencedor: registro.winner,
          motivo_vitoria: registro.winReason,
          total_turnos: registro.totalTurns,
          finalizado_em: registro.finishedAt,
        },
        { ignoreDuplicates: true },
      ),
    );
  }

  listarHistorico(): Promise<MatchHistoryRecord[]> {
    return this.local.listarHistorico();
  }

  private async remote(op: (db: SupabaseClient) => PromiseLike<{ error: unknown }>): Promise<void> {
    try {
      const { error } = await op(await this.client());
      if (error) console.warn('Falha ao sincronizar com o PostgreSQL:', error);
    } catch (error) {
      console.warn('PostgreSQL indisponível:', error);
    }
  }
}
