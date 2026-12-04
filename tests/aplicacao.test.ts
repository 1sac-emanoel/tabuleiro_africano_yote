import { describe, expect, it, vi } from 'vitest';
import { ExecutarJogadaUseCase } from '../src/app/application/usecases/ExecutarJogadaUseCase';
import { IniciarPartidaUseCase } from '../src/app/application/usecases/IniciarPartidaUseCase';
import { SalvarProgressoUseCase } from '../src/app/application/usecases/SalvarProgressoUseCase';
import { LocalStorageGameRepository } from '../src/app/infrastructure/repositories_impl/LocalStorageGameRepository';
import { PostgresGameRepository } from '../src/app/infrastructure/repositories_impl/PostgresGameRepository';

const memory = () => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe('casos de uso', () => {
  const play = new ExecutarJogadaUseCase();

  it('inicia, insere, seleciona, move, salva e recarrega', async () => {
    const repo = new LocalStorageGameRepository(memory());
    let s = await new IniciarPartidaUseCase(repo, () => 0, () => 'id-1').execute();
    s = play.tocarCasa(s, { row: 0, col: 0 }); // claras
    s = play.tocarCasa(s, { row: 4, col: 5 }); // escuras
    s = play.tocarCasa(s, { row: 0, col: 0 });
    expect(s.selected).toEqual({ row: 0, col: 0 });
    const wrong = play.tocarCasa(s, { row: 1, col: 1 });
    expect(wrong.error).toMatch(/Diagonal/);
    expect(wrong.game).toBe(s.game);
    s = play.tocarCasa(s, { row: 0, col: 1 });
    expect(s.game.board[0][1]).toBe('WHITE');
    await new SalvarProgressoUseCase(repo).execute(s.game);
    expect(await repo.carregarUltimaPartidaAtiva()).toEqual(s.game);
  });

  it('partida encerrada vai para o histórico uma única vez', async () => {
    const repo = new LocalStorageGameRepository(memory());
    const s = await new IniciarPartidaUseCase(repo).execute();
    const over = { ...s.game, phase: 'GAME_OVER' as const, winner: 'WHITE' as const, winReason: 'ELIMINATION' as const };
    await new SalvarProgressoUseCase(repo).execute(over);
    await new SalvarProgressoUseCase(repo).execute(over);
    expect(await repo.carregarUltimaPartidaAtiva()).toBeNull();
    expect(await repo.listarHistorico()).toHaveLength(1);
  });

  it('dado corrompido não derruba o jogo', async () => {
    const store = memory();
    store.setItem('yote_partida_ativa', '{quebrado');
    store.setItem('yote_historico', '{"a":1}');
    const repo = new LocalStorageGameRepository(store);
    expect(await repo.carregarUltimaPartidaAtiva()).toBeNull();
    expect(await repo.listarHistorico()).toEqual([]);
  });

  it('falha no PostgreSQL não impede o salvamento local', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const local = new LocalStorageGameRepository(memory());
    const repo = new PostgresGameRepository(local, () => Promise.reject(new Error('sem rede')));
    const s = await new IniciarPartidaUseCase(repo).execute();
    expect(await local.carregarUltimaPartidaAtiva()).toEqual(s.game);
  });
});
