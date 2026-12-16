// Servidor completo (EasyPanel / VPS / local): API + aplicativo (dist/).
import express from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { aiReady, modelName } from './ai.js';
import { dbReady } from './db.js';
import { colorPrompts, cutPrompts } from './prompts.js';

const PORT = Number(process.env.PORT) || 8787;
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

// Mesmos cabeçalhos de segurança das páginas na Vercel (lidos do vercel.json)
const SECURITY_HEADERS = (JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).headers ?? [])
  .filter((rule) => rule.source === '/(.*)')
  .flatMap((rule) => rule.headers);
const setSecurityHeaders = (res) => {
  for (const { key, value } of SECURITY_HEADERS) res.setHeader(key, value);
};

// Em produção, o mesmo servidor entrega o aplicativo (pasta dist/).
if (existsSync(DIST)) {
  // /.well-known/assetlinks.json liga o app Android ao site (o express ignora pastas com ponto por padrão)
  app.use(
    '/.well-known',
    express.static(`${DIST}.well-known`, {
      setHeaders(res) {
        setSecurityHeaders(res);
        res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );
  app.use(
    express.static(DIST, {
      // Páginas do site em pastas (/termos/, /privacidade/, /para-saloes/…), como na Vercel
      index: 'index.html',
      setHeaders(res, path) {
        setSecurityHeaders(res);
        if (path.includes('/assets/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        else res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );
  app.get('/{*path}', (_req, res) => {
    setSecurityHeaders(res);
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile('index.html', { root: DIST });
  });
}

app.listen(PORT, () => {
  console.log(`Mega Beauty rodando em http://localhost:${PORT}`);
  console.log(
    `  IA: ${aiReady() ? `conectada (${modelName()})` : 'NÃO conectada (defina FAL_KEY)'} · ` +
      `catálogo: ${cutPrompts.size} cortes, ${colorPrompts.size} cores · ` +
      `banco/login Google: ${dbReady() ? 'sim' : 'NÃO (defina SUPABASE_URL, SUPABASE_ANON_KEY e BS_SECRET)'}`,
  );
});
