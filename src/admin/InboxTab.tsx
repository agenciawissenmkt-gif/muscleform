import { useState } from 'react';
import { Button, Icon } from '../components/ui';
import { postJson } from '../lib/api';
import { colorName, cutName, date, int } from './format';
import { Card, Loading, PageTitle, useAdminData } from './shared';

interface Report {
  id: number;
  at: string;
  reason: string;
  comment: string | null;
  status: 'open' | 'done';
  cut_id: string | null;
  color_id: string | null;
  who: string | null;
  salon: string | null;
  resolved_by: string | null;
  resolved_at: string | null;
}

interface SiteRequest {
  id: number;
  at: string;
  kind: string;
  name: string | null;
  email: string;
  message: string | null;
  status: 'open' | 'done';
  resolved_by: string | null;
  resolved_at: string | null;
}

interface Inbox {
  open_reports: number;
  open_requests: number;
  reports: Report[];
  requests: SiteRequest[];
}

const REASON_LABEL: Record<string, string> = {
  ofensiva: 'Imagem ofensiva ou imprópria',
  rosto: 'Mudou o rosto, o corpo ou a pessoa',
  defeito: 'Resultado com defeito ou estranho',
  outro: 'Outro motivo',
};

const KIND_LABEL: Record<string, string> = {
  delete_account: 'Excluir conta e dados',
  privacy: 'Dúvida sobre privacidade',
  contact: 'Contato',
};

/** Denúncias de imagem (botão no app) e pedidos do site (excluir conta, privacidade, contato). */
export function InboxTab() {
  const { data, error, loading, reload } = useAdminData<Inbox>('/api/admin/inbox');
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function mark(kind: 'report' | 'request', id: number, done: boolean) {
    setBusy(`${kind}:${id}`);
    setActionError(null);
    try {
      await postJson(`/api/admin/inbox/${kind}/${id}`, { done });
      await reload();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  if (loading && !data) return <Loading />;
  if (error || !data) return <Loading error={error} onRetry={reload} />;

  const statusChip = (status: 'open' | 'done') => (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
        status === 'open' ? 'bg-red-50 text-red-700' : 'bg-gold-100 text-plum-800'
      }`}
    >
      {status === 'open' ? 'Em aberto' : 'Resolvido'}
    </span>
  );

  const markButton = (kind: 'report' | 'request', id: number, status: 'open' | 'done') => (
    <Button
      size="md"
      variant={status === 'open' ? 'primary' : 'ghost'}
      icon={status === 'open' ? 'check' : 'refresh'}
      disabled={busy === `${kind}:${id}`}
      onClick={() => mark(kind, id, status === 'open')}
    >
      {status === 'open' ? 'Marcar resolvido' : 'Reabrir'}
    </Button>
  );

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageTitle
        title="Denúncias e pedidos"
        subtitle="Denúncias de imagem feitas no app e pedidos enviados pelas páginas do site."
        right={
          <Button size="md" variant="secondary" icon="refresh" onClick={reload} disabled={loading}>
            Atualizar
          </Button>
        }
      />
      {actionError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 font-bold text-red-700">
          {actionError}
        </p>
      )}

      <Card
        title={`Pedidos do site (${int(data.open_requests)} em aberto)`}
        subtitle="Exclusão de conta deve ser atendida em até 15 dias (LGPD). Responda pelo e-mail da pessoa."
      >
        {data.requests.length === 0 ? (
          <p className="text-ink-soft">Nenhum pedido recebido.</p>
        ) : (
          <ul className="grid gap-3">
            {data.requests.map((r) => (
              <li key={r.id} className="rounded-2xl bg-white/70 p-4 ring-1 ring-plum-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex flex-wrap items-center gap-2 font-extrabold text-plum-950">
                    <Icon name={r.kind === 'delete_account' ? 'trash' : 'doc'} size={20} className="text-plum-600" />
                    {KIND_LABEL[r.kind] || r.kind} {statusChip(r.status)}
                  </p>
                  <span className="text-sm text-ink-soft">{date(r.at, true)}</span>
                </div>
                <p className="mt-1 text-sm">
                  {r.name && <b>{r.name} · </b>}
                  <a href={`mailto:${r.email}`} className="font-bold text-plum-700 underline">
                    {r.email}
                  </a>
                </p>
                {r.message && <p className="mt-2 whitespace-pre-wrap text-sm text-plum-900">{r.message}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {r.status === 'done' && r.resolved_by ? (
                    <span className="text-xs text-ink-soft">
                      Resolvido por {r.resolved_by} em {date(r.resolved_at, true)}
                    </span>
                  ) : (
                    <span />
                  )}
                  {markButton('request', r.id, r.status)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title={`Denúncias de imagem (${int(data.open_reports)} em aberto)`}
        subtitle="A imagem não é guardada: aparecem o motivo e o corte/cor usados, para ajustar o catálogo."
      >
        {data.reports.length === 0 ? (
          <p className="text-ink-soft">Nenhuma denúncia recebida.</p>
        ) : (
          <ul className="grid gap-3">
            {data.reports.map((r) => (
              <li key={r.id} className="rounded-2xl bg-white/70 p-4 ring-1 ring-plum-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex flex-wrap items-center gap-2 font-extrabold text-plum-950">
                    <Icon name="flag" size={20} className="text-plum-600" />
                    {REASON_LABEL[r.reason] || r.reason} {statusChip(r.status)}
                  </p>
                  <span className="text-sm text-ink-soft">{date(r.at, true)}</span>
                </div>
                <p className="mt-1 text-sm">
                  <b>{r.salon || r.who || '—'}</b>
                  {r.salon && r.who && <span className="text-ink-soft"> · {r.who}</span>}
                </p>
                <p className="mt-1 text-sm text-plum-800">
                  {[r.cut_id && cutName(r.cut_id), r.color_id && colorName(r.color_id)].filter(Boolean).join(' + ') ||
                    'Escolha não informada'}
                </p>
                {r.comment && <p className="mt-2 whitespace-pre-wrap text-sm text-plum-900">“{r.comment}”</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {r.status === 'done' && r.resolved_by ? (
                    <span className="text-xs text-ink-soft">
                      Resolvido por {r.resolved_by} em {date(r.resolved_at, true)}
                    </span>
                  ) : (
                    <span />
                  )}
                  {markButton('report', r.id, r.status)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
