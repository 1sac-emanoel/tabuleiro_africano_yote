import { describe, expect, it } from 'vitest';
import { GameState } from '../src/app/domain/entities/GameState';
import { Position } from '../src/app/domain/value_objects/Position';
import { YoteMoveValidator } from '../src/app/domain/rules/YoteMoveValidator';
import type { GameStateSnapshot } from '../src/app/domain/repositories/IGameRepository';
import type { PieceColor } from '../src/app/domain/value_objects/PieceColor';

const p = (r: number, c: number) => new Position(r, c);

/** Monta um cenário a partir de um desenho: W = clara, B = escura, . = vazia */
function cenario(rows: string[], extra: Partial<GameStateSnapshot> = {}) {
  const base = GameState.novaPartida('t', 'WHITE').toSnapshot();
  return GameState.restaurar({
    ...base,
    board: rows.map((r) => [...r].map((ch): PieceColor | null => (ch === 'W' ? 'WHITE' : ch === 'B' ? 'BLACK' : null))),
    reserve: { WHITE: 0, BLACK: 0 },
    ...extra,
  });
}

describe('início e inserção', () => {
  it('tabuleiro 5x6 vazio, 12 peças na reserva', () => {
    const s = GameState.novaPartida('a', 'BLACK').toSnapshot();
    expect(s.board).toHaveLength(5);
    expect(s.board.every((r) => r.length === 6 && r.every((c) => c === null))).toBe(true);
    expect(s.reserve).toEqual({ WHITE: 12, BLACK: 12 });
    expect(s.currentTurn).toBe('BLACK');
  });
  it('inserir consome a reserva e passa a vez', () => {
    const g = GameState.novaPartida('a', 'WHITE');
    g.inserirPeca(p(0, 0));
    expect(g.toSnapshot().reserve.WHITE).toBe(11);
    expect(g.toSnapshot().currentTurn).toBe('BLACK');
    expect(() => g.inserirPeca(p(0, 0))).toThrow(/vazia/);
  });
  it('coordenada fora do tabuleiro é recusada', () => {
    expect(() => p(5, 0)).toThrow();
    expect(() => p(0, 6)).toThrow();
  });
});

describe('movimento e captura', () => {
  it('anda uma casa ortogonal e recusa diagonal', () => {
    const g = cenario(['W.....', '......', '......', '......', '.....B']);
    expect(() => g.moverPeca(p(0, 0), p(1, 1))).toThrow();
    g.moverPeca(p(0, 0), p(0, 1));
    expect(g.toSnapshot().board[0][1]).toBe('WHITE');
  });
  it('não move peça do adversário', () => {
    const g = cenario(['W.....', '......', '......', '......', '.....B']);
    expect(() => g.moverPeca(p(4, 5), p(4, 4))).toThrow();
  });
  it('salto captura e exige a peça bônus', () => {
    const g = cenario(['WB....', '......', '......', '......', '....BB']);
    g.moverPeca(p(0, 0), p(0, 2));
    expect(g.toSnapshot().phase).toBe('SELECT_BONUS_CAPTURE');
    expect(() => g.inserirPeca(p(2, 2))).toThrow(/bônus/);
    expect(() => g.removerPecaBonus(p(0, 2))).toThrow();
    g.removerPecaBonus(p(4, 5));
    const s = g.toSnapshot();
    expect(s.captured.WHITE).toBe(2);
    expect(s.board[0][1]).toBeNull();
    expect(s.board[4][5]).toBeNull();
    expect(s.currentTurn).toBe('BLACK');
  });
  it('não salta peça própria', () => {
    const g = cenario(['WW....', '......', '......', '......', '.....B']);
    expect(() => g.moverPeca(p(0, 0), p(0, 2))).toThrow(/adversária/);
  });
  it('captura em cadeia: pode continuar ou parar', () => {
    const rows = ['WB.B..', '......', '......', '......', 'B...BB'];
    const g = cenario(rows);
    g.moverPeca(p(0, 0), p(0, 2));
    g.removerPecaBonus(p(4, 0));
    expect(g.toSnapshot().phase).toBe('CHAIN_CAPTURE');
    expect(g.destinosDe(p(0, 2)).map((d) => [d.row, d.col])).toEqual([[0, 4]]);
    expect(() => g.moverPeca(p(0, 2), p(1, 2))).toThrow(/salto/);
    g.moverPeca(p(0, 2), p(0, 4));
    g.removerPecaBonus(p(4, 4));
    expect(g.toSnapshot().captured.WHITE).toBe(4);
    expect(g.toSnapshot().currentTurn).toBe('BLACK');

    const h = cenario(rows);
    h.moverPeca(p(0, 0), p(0, 2));
    h.removerPecaBonus(p(4, 0));
    h.encerrarCadeia();
    expect(h.toSnapshot().currentTurn).toBe('BLACK');
  });
});

describe('fim de jogo', () => {
  it('eliminação direta pelo salto (sem bônus possível)', () => {
    const g = cenario(['WB....', '......', '......', '......', '......']);
    g.moverPeca(p(0, 0), p(0, 2));
    expect(g.toSnapshot()).toMatchObject({ phase: 'GAME_OVER', winner: 'WHITE', winReason: 'ELIMINATION' });
  });
  it('eliminação pela peça bônus', () => {
    const g = cenario(['WB....', '......', '......', '......', '.....B']);
    g.moverPeca(p(0, 0), p(0, 2));
    g.removerPecaBonus(p(4, 5));
    expect(g.toSnapshot().winner).toBe('WHITE');
  });
  it('adversário só com reserva: sem bônus, o jogo segue', () => {
    const g = cenario(['WB....', '......', '......', '......', '......'], { reserve: { WHITE: 0, BLACK: 3 } });
    g.moverPeca(p(0, 0), p(0, 2));
    expect(g.toSnapshot()).toMatchObject({ phase: 'NORMAL_TURN', currentTurn: 'BLACK' });
  });
  it('bloqueio do adversário dá a vitória', () => {
    const g = cenario(['BW....', '......', 'W.....', '......', '......']);
    g.moverPeca(p(2, 0), p(1, 0));
    // BLACK em (0,0): vizinhas ocupadas, mas ainda pode saltar -> não bloqueado
    expect(g.toSnapshot().phase).toBe('NORMAL_TURN');
    const h = cenario(['BWW...', 'W.....', '.W....', '......', '......']);
    h.moverPeca(p(2, 1), p(2, 0));
    expect(h.toSnapshot()).toMatchObject({ phase: 'GAME_OVER', winner: 'WHITE', winReason: 'BLOCKADE' });
  });
  it('empate com até 3 peças e muitas jogadas sem captura', () => {
    const g = cenario(['W.....', '......', '......', '......', '.....B'], { turnsWithoutCapture: 19 });
    g.moverPeca(p(0, 0), p(0, 1));
    expect(g.toSnapshot()).toMatchObject({ winner: 'DRAW', winReason: 'DRAW' });
  });
});

describe('partidas aleatórias', () => {
  it('300 partidas mantêm a contagem de peças coerente', () => {
    let seed = 7;
    const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    let finished = 0;
    for (let match = 0; match < 300; match++) {
      const g = GameState.novaPartida('r', match % 2 ? 'WHITE' : 'BLACK');
      for (let i = 0; i < 600; i++) {
        const s = g.toSnapshot();
        if (s.phase === 'GAME_OVER') { finished++; break; }
        const actions: Array<() => void> = [];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
          if (s.phase === 'SELECT_BONUS_CAPTURE') {
            if (s.board[r][c] && s.board[r][c] !== s.currentTurn) actions.push(() => g.removerPecaBonus(p(r, c)));
          } else {
            if (s.phase === 'NORMAL_TURN' && !s.board[r][c] && s.reserve[s.currentTurn] > 0) actions.push(() => g.inserirPeca(p(r, c)));
            for (const d of g.destinosDe({ row: r, col: c })) actions.push(() => g.moverPeca(p(r, c), d));
          }
        }
        if (s.phase === 'CHAIN_CAPTURE') actions.push(() => g.encerrarCadeia());
        expect(actions.length).toBeGreaterThan(0);
        actions[rnd(actions.length)]();
        const n = g.toSnapshot();
        expect(g.totalPieces('WHITE') + n.captured.BLACK).toBe(12);
        expect(g.totalPieces('BLACK') + n.captured.WHITE).toBe(12);
      }
    }
    expect(finished).toBeGreaterThan(250);
    expect(YoteMoveValidator).toBeDefined();
  });
});
