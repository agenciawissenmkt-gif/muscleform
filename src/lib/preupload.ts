// Envio antecipado da foto: assim que a foto é tirada, ela já vai para o
// armazenamento da IA (fal) enquanto a cliente escolhe o corte. Na hora de
// gerar vai só o link — a IA recebe exatamente a mesma foto, mas ninguém
// espera o celular enviá-la naquele momento. Se algo falhar, o app manda a
// foto dentro do pedido, como sempre fez.
import { postJson } from './api';

export interface SentPhoto {
  imageUrl: string;
  imageToken: string;
  at: number;
}

// O servidor aceita o link por 45 min; aqui só até 40, para sobrar folga
const MAX_AGE_MS = 40 * 60 * 1000;
const UPLOAD_TIMEOUT_MS = 60_000;

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, data] = dataUrl.split(',');
  const type = /^data:([^;]+);base64$/.exec(head)?.[1] || 'image/jpeg';
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}

/** Começa a enviar a foto em segundo plano. Nunca dá erro: se algo falhar, devolve null. */
export function startPhotoUpload(dataUrl: string): Promise<SentPhoto | null> {
  return (async () => {
    try {
      if (!dataUrl.startsWith('data:image/jpeg;base64,')) return null;
      const slot = await postJson<{ uploadUrl: string; fileUrl: string; token: string }>('/api/photo-upload', {});
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = setTimeout(() => controller?.abort(), UPLOAD_TIMEOUT_MS);
      const res = await fetch(slot.uploadUrl, {
        method: 'PUT',
        body: dataUrlToBlob(dataUrl),
        headers: { 'Content-Type': 'image/jpeg' },
        // Navegador antigo usa um "AbortController" simplificado (lib/compat.ts): não vai para o fetch
        signal:
          typeof AbortSignal !== 'undefined' && controller?.signal instanceof AbortSignal
            ? controller.signal
            : undefined,
      }).finally(() => clearTimeout(timer));
      if (!res.ok) return null;
      return { imageUrl: slot.fileUrl, imageToken: slot.token, at: Date.now() };
    } catch {
      return null;
    }
  })();
}

export const stillFresh = (sent: SentPhoto | null): sent is SentPhoto => !!sent && Date.now() - sent.at < MAX_AGE_MS;

/** Espera o envio terminar, mas no máximo ms (depois disso o app manda a foto no pedido). */
export function waitUpTo<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([promise, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
}
