import type { GameStateSnapshot, IGameRepository, MatchHistoryRecord } from '../../domain/repositories/IGameRepository';
import { JsonbBoardSerializer } from '../services/JsonbBoardSerializer';

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const ACTIVE_KEY = 'yote_partida_ativa';
const HISTORY_KEY = 'yote_historico';

/** Salva no próprio aparelho: funciona offline na Web e dentro do APK. */
export class LocalStorageGameRepository implements IGameRepository {
  constructor(private readonly storage: KeyValueStorage) {}

  async salvarPartida(estado: GameStateSnapshot): Promise<void> {
    this.write(ACTIVE_KEY, estado);
  }

  async carregarUltimaPartidaAtiva(): Promise<GameStateSnapshot | null> {
    const saved = this.read<GameStateSnapshot>(ACTIVE_KEY);
    if (!saved) return null;
    try {
      JsonbBoardSerializer.fromJsonb(saved.board);
      return saved.reserve && saved.captured && saved.phase !== 'GAME_OVER' ? saved : null;
    } catch {
      return null; // dado corrompido ou de versão antiga
    }
  }

  async deletarPartidaAtiva(_id: string): Promise<void> {
    try {
      this.storage.removeItem(ACTIVE_KEY);
    } catch {
      /* armazenamento indisponível */
    }
  }

  async registrarHistorico(registro: MatchHistoryRecord): Promise<void> {
    const list = await this.listarHistorico();
    this.write(HISTORY_KEY, [registro, ...list.filter((r) => r.id !== registro.id)].slice(0, 50));
  }

  async listarHistorico(): Promise<MatchHistoryRecord[]> {
    const list = this.read<MatchHistoryRecord[]>(HISTORY_KEY);
    return Array.isArray(list) ? list : [];
  }

  private read<T>(key: string): T | null {
    try {
      const raw = this.storage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: unknown): void {
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('Não foi possível salvar no aparelho:', error);
    }
  }
}
