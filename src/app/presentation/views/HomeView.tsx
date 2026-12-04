import { useGame } from '../../application/state/GameContext';
import { Button } from '../components/Button';
import { PLAYER_NAME, REASON_TEXT } from '../labels';

export function HomeView({ onOpenRules }: { onOpenRules: () => void }) {
  const { canContinue, history, startNewGame, continueGame } = useGame();
  const wins = (winner: 'WHITE' | 'BLACK') => history.filter((r) => r.winner === winner).length;

  return (
    <main className="screen mx-auto flex max-w-md flex-col items-center justify-center gap-6 text-center">
      <div className="wood grid grid-cols-3 gap-3 rounded-3xl p-4" aria-hidden="true">
        {['WHITE', null, 'BLACK', null, 'BLACK', null].map((piece, i) => (
          <span key={i} className="hole relative size-14 rounded-full">
            {piece && <span className={`gem gem-${piece} absolute inset-[11%] rounded-full`} />}
          </span>
        ))}
      </div>
      <header>
        <h1 className="text-5xl font-black tracking-tight text-[#6e2f14]">Yoté Digital</h1>
        <p className="mt-2 font-medium">Herança cultural africana no contexto digital</p>
      </header>
      <nav className="flex w-full flex-col gap-3">
        <Button onClick={startNewGame}>Novo jogo (2 jogadores)</Button>
        {canContinue && <Button variant="secondary" onClick={continueGame}>Continuar partida</Button>}
        <Button variant="secondary" onClick={onOpenRules}>Regras e história</Button>
      </nav>
      {history.length > 0 && (
        <section className="w-full rounded-2xl bg-amber-50 p-4 text-left">
          <h2 className="font-extrabold">Placar neste aparelho</h2>
          <p className="text-sm">{PLAYER_NAME.WHITE}: {wins('WHITE')} · {PLAYER_NAME.BLACK}: {wins('BLACK')} · Partidas: {history.length}</p>
          <ul className="mt-2 text-sm opacity-80">
            {history.slice(0, 3).map((r) => (
              <li key={r.id}>
                {r.winner === 'DRAW' ? 'Empate' : `Vitória das ${PLAYER_NAME[r.winner]} ${REASON_TEXT[r.winReason]}`} ({r.totalTurns} turnos)
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-xs opacity-70">Projeto de extensão · IFPI Campus Angical · ADS</p>
    </main>
  );
}
