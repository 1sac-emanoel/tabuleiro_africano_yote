import { useEffect, useRef } from 'react';
import { Button } from './Button';
import { YOTE_CULTURAL_CONTENT } from './culturalContent';

/** Tutorial: história, etnomatemática e regras. */
export function RulesModal({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="titulo-tutorial"
      className="m-auto max-h-[90dvh] w-[min(40rem,94vw)] rounded-3xl bg-amber-50 p-0 text-[#2b170c] backdrop:bg-black/60"
    >
      <div className="p-5">
        <h2 id="titulo-tutorial" className="text-2xl font-black">Aprenda o Yoté</h2>
        {YOTE_CULTURAL_CONTENT.map((section) => (
          <article key={section.id} className="mt-5">
            <h3 className="text-lg font-extrabold text-[#6e2f14]">{section.title}</h3>
            <p className="text-sm font-semibold opacity-70">{section.subtitle}</p>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-2 leading-relaxed">{text}</p>
            ))}
            <ul className="mt-2 list-disc pl-5">
              {section.highlights.map((text) => <li key={text}>{text}</li>)}
            </ul>
          </article>
        ))}
        <Button className="mt-6 w-full" onClick={() => dialog.current?.close()}>Fechar</Button>
      </div>
    </dialog>
  );
}
