import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { IGameRepository, MatchHistoryRecord } from '../../domain/repositories/IGameRepository';
import type { IPosition } from '../../domain/value_objects/Position';
import type { TurnStateDto } from '../dtos/GameDtos';
import { ExecutarJogadaUseCase } from '../usecases/ExecutarJogadaUseCase';
import { IniciarPartidaUseCase } from '../usecases/IniciarPartidaUseCase';
import { SalvarProgressoUseCase } from '../usecases/SalvarProgressoUseCase';

interface GameContextValue {
  state: TurnStateDto | null;
  canContinue: boolean;
  history: MatchHistoryRecord[];
  startNewGame: () => void;
  continueGame: () => void;
  leaveGame: () => void;
  tapCell: (pos: IPosition) => void;
  endChain: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);
const play = new ExecutarJogadaUseCase();

export function GameProvider({ repository, children }: { repository: IGameRepository; children: ReactNode }) {
  const [state, setState] = useState<TurnStateDto | null>(null);
  const [canContinue, setCanContinue] = useState(false);
  const [history, setHistory] = useState<MatchHistoryRecord[]>([]);
  const current = useRef<TurnStateDto | null>(null);
  // Fila: garante que as gravações aconteçam na ordem das jogadas
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const refresh = useCallback(() => {
    queue.current = queue.current.then(async () => {
      setCanContinue((await repository.carregarUltimaPartidaAtiva()) !== null);
      setHistory(await repository.listarHistorico());
    }).catch(console.error);
  }, [repository]);

  useEffect(refresh, [refresh]);

  const show = (next: TurnStateDto | null) => {
    current.current = next;
    setState(next);
  };

  const apply = (change: (s: TurnStateDto) => TurnStateDto) => {
    const before = current.current;
    if (!before) return;
    const next = change(before);
    show(next);
    if (next.game !== before.game) {
      queue.current = queue.current.then(() => new SalvarProgressoUseCase(repository).execute(next.game)).catch(console.error);
    }
  };

  const value: GameContextValue = {
    state,
    canContinue,
    history,
    startNewGame: () => {
      new IniciarPartidaUseCase(repository).execute().then(show).catch(console.error);
    },
    continueGame: () => {
      repository.carregarUltimaPartidaAtiva()
        .then((game) => game && show({ game, selected: game.chainFrom, error: null }))
        .catch(console.error);
    },
    leaveGame: () => {
      show(null);
      refresh();
    },
    tapCell: (pos) => apply((s) => play.tocarCasa(s, pos)),
    endChain: () => apply((s) => play.encerrarCadeia(s)),
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame deve ser usado dentro de GameProvider.');
  return context;
}
