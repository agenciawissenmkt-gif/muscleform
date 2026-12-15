import { useState } from 'react';
import { FloralCorner } from '../components/Flowers';
import Logo from '../components/Logo';
import { Button, Icon, Spinner } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { LEGAL_LINKS, TERMS_VERSION } from '../lib/terms';

const POINTS = [
  { icon: 'lock' as const, text: 'As fotos servem só para criar a simulação e não ficam guardadas no Mega Beauty.' },
  { icon: 'sparkles' as const, text: 'O resultado é uma simulação feita por inteligência artificial, não uma promessa do resultado final.' },
  {
    icon: 'face' as const,
    text: 'Use fotos só de quem autorizou. De menores de 18 anos, só com a autorização do responsável.',
  },
  { icon: 'shield' as const, text: 'Você é responsável pelas fotos que envia e pelo uso e compartilhamento das imagens.' },
];

/**
 * "Li e aceito" da primeira entrada: Termos de Uso, Política de Privacidade e
 * autorização de uso da imagem, tudo num aceite só. Depois disso o app não pede
 * confirmação a cada foto. O aceite fica registrado no servidor (data e versão).
 */
export default function Terms({ onAccepted, onLogout }: { onAccepted: () => void; onLogout: () => void }) {
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept() {
    setBusy(true);
    setError(null);
    try {
      await api.acceptTerms(TERMS_VERSION);
      onAccepted();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'terms_changed') {
        window.location.reload();
        return;
      }
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const link = 'font-extrabold text-plum-700 underline decoration-2 underline-offset-2';

  return (
    <main className="app-bg relative flex min-h-[100dvh] flex-col items-center overflow-hidden px-6 py-10">
      <FloralCorner className="pointer-events-none absolute -right-10 -top-8 w-44 -scale-x-100 opacity-80 sm:w-64" />

      <div className="screen-in relative z-10 flex w-full max-w-md flex-col items-center">
        <Logo size="md" />
        <h1 className="mt-6 text-center font-display text-3xl font-bold italic text-plum-900">Antes de começar</h1>
        <p className="mt-2 text-center text-base text-ink-soft">Leia com atenção. Você só precisa fazer isso uma vez.</p>

        <ul className="mt-6 grid w-full gap-3">
          {POINTS.map((p) => (
            <li
              key={p.text}
              className="flex items-start gap-3 rounded-2xl bg-white/85 px-4 py-3 shadow-soft ring-1 ring-plum-100"
            >
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-plum-700">
                <Icon name={p.icon} size={20} />
              </span>
              <span className="text-[0.95rem] font-semibold leading-snug text-plum-900">{p.text}</span>
            </li>
          ))}
        </ul>

        <label className="mt-6 flex w-full cursor-pointer items-start gap-3 rounded-2xl bg-white px-4 py-4 shadow-soft ring-2 ring-plum-200 has-[:checked]:ring-plum-500">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 size-6 shrink-0 cursor-pointer accent-plum-600"
          />
          <span className="text-[0.95rem] leading-snug text-plum-900">
            Li e aceito os{' '}
            <a href={LEGAL_LINKS.terms} target="_blank" rel="noopener" className={link}>
              Termos de Uso
            </a>{' '}
            e a{' '}
            <a href={LEGAL_LINKS.privacy} target="_blank" rel="noopener" className={link}>
              Política de Privacidade
            </a>
            , autorizo o uso das fotos que eu enviar para criar as simulações e confirmo que tenho a autorização das
            pessoas fotografadas.
          </span>
        </label>

        <Button icon="check" onClick={accept} disabled={!checked || busy} className="mt-5 w-full">
          Aceitar e continuar
        </Button>
        {busy && <Spinner className="mt-3" />}
        {error && (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700"
          >
            <Icon name="alert" size={18} /> {error}
          </p>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="mt-5 min-h-12 px-4 text-sm font-bold text-plum-700 underline underline-offset-2"
        >
          Agora não, sair
        </button>
      </div>
    </main>
  );
}
