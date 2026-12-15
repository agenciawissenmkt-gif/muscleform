import { useEffect, useState } from 'react';
import { api, type ReportReason } from '../lib/api';
import { Button, Icon, IconButton } from './ui';

const REASONS: { id: ReportReason; label: string }[] = [
  { id: 'ofensiva', label: 'Imagem ofensiva ou imprópria' },
  { id: 'rosto', label: 'Mudou o rosto, o corpo ou a pessoa' },
  { id: 'defeito', label: 'Resultado com defeito ou estranho' },
  { id: 'outro', label: 'Outro motivo' },
];

/**
 * "Denunciar imagem" (exigência da Google Play para apps que geram imagens com IA):
 * a pessoa avisa a equipe sem sair do app. A imagem não é enviada, só o motivo e
 * o corte/cor usados — a equipe vê no painel.
 */
export default function ReportSheet({
  generationId,
  cutId,
  colorId,
  onClose,
}: {
  generationId: number | null;
  cutId?: string;
  colorId?: string;
  onClose: () => void;
}) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function send() {
    if (!reason) return;
    setBusy(true);
    setError(null);
    try {
      await api.report({ generationId, cutId, colorId, reason, comment: comment.trim() || undefined });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-plum-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div aria-hidden="true" className="absolute inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        className="pop-in safe-bottom relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-lift sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="report-title" className="flex items-center gap-2 text-xl font-extrabold text-plum-950">
            <Icon name="flag" size={22} className="text-plum-600" /> Denunciar imagem
          </h2>
          <IconButton icon="close" label="Fechar" onClick={onClose} className="-mr-2 -mt-2 text-plum-700 hover:bg-plum-50" />
        </div>

        {sent ? (
          <div className="mt-3">
            <p className="flex items-start gap-2 rounded-2xl bg-plum-50 px-4 py-3 font-bold text-plum-900">
              <Icon name="check" size={22} className="mt-0.5 shrink-0 text-plum-600" />
              Obrigado! A nossa equipe vai analisar e ajustar o que for preciso.
            </p>
            <Button className="mt-4 w-full" onClick={onClose}>
              Fechar
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink-soft">
              O que aconteceu com esta imagem? A foto não é enviada: mandamos só o motivo e o corte ou a cor escolhidos.
            </p>
            <fieldset className="mt-4 grid gap-2">
              <legend className="sr-only">Motivo</legend>
              {REASONS.map((r) => (
                <label
                  key={r.id}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 ring-2 ring-plum-100 has-[:checked]:bg-plum-50 has-[:checked]:ring-plum-500"
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={r.id}
                    checked={reason === r.id}
                    onChange={() => setReason(r.id)}
                    className="size-5 shrink-0 accent-plum-600"
                  />
                  <span className="font-bold text-plum-900">{r.label}</span>
                </label>
              ))}
            </fieldset>
            <label className="mt-3 block">
              <span className="text-sm font-bold text-plum-800">Quer contar mais? (opcional)</span>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                rows={3}
                className="mt-1 w-full resize-none rounded-2xl border-0 bg-plum-50/60 px-4 py-3 text-base text-plum-950 ring-2 ring-plum-100 focus:outline-none focus:ring-plum-400"
              />
            </label>
            {error && (
              <p role="alert" className="mt-2 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                <Icon name="alert" size={18} /> {error}
              </p>
            )}
            <Button icon="flag" className="mt-4 w-full" onClick={send} disabled={!reason || busy}>
              {busy ? 'Enviando…' : 'Enviar denúncia'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
