// Radar da Pesca — teste de SEGURANÇA. Rode SÓ no seu próprio site.
// Nada é gravado: os pedidos são recusados antes de salvar.
// COMPLETO=sim também testa as travas de repetição: deixa a SUA internet sem poder entrar no /admin
// por 15 minutos e sem enviar formulários do site por 1 hora. Use de preferência numa cópia local.
import http from 'k6/http';
import { check, group } from 'k6';
import { relatorio } from './lib/relatorio.js';

const URL = (__ENV.URL || 'https://radardapesca.aquadastro.online').replace(/\/$/, '');
const COMPLETO = __ENV.COMPLETO === 'sim';
const local = /^http:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(URL);
export const options = { vus: 1, iterations: 1, userAgent: 'k6-teste-do-Radar/1.0', thresholds: { checks: ['rate==1'] } };
http.setResponseCallback(http.expectedStatuses({ min: 200, max: 499 }));
const JSON_H = { 'Content-Type': 'application/json' };
// Na cópia local não existe o nginx: o teste escreve o IP "verdadeiro" no fim, como ele faria
const ip = (falso) => ({ 'X-Forwarded-For': local ? `${falso}, 198.51.100.7` : falso });

export default function () {
  group('Painel só com senha', () => {
    for (const [m, p] of [['GET', '/api/pedidos'], ['GET', '/api/arquivo'], ['POST', '/api/arquivo'], ['POST', '/api/explicacao'],
      ['DELETE', '/api/explicacao?id=x'], ['GET', '/api/propaganda?verificar']]) {
      const r = http.request(m, URL + p, m === 'POST' ? '{}' : null, { headers: { ...JSON_H, ...ip(`203.0.113.${p.length}`) } });
      check(r, { [`${m} ${p} pede senha`]: (x) => [401, 429, 503].includes(x.status) });
    }
  });

  group('Arquivos escondidos', () => {
    for (const p of ['/.env', '/.git/config', '/package.json', '/midia/lista.json', '/midia/privado', '/midia/..%2fprivado%2falertas.json',
      '/midia/privado%2forcamentos.json', '/midia/noticias-arquivo.json', '/assets/..%2f..%2f.env']) {
      check(http.get(URL + p), { [`não entrega ${p}`]: (x) => x.status >= 400 });
    }
  });

  group('Cabeçalhos', () => {
    const r = http.get(`${URL}/`);
    check(r, {
      'nosniff': (x) => /nosniff/.test(x.headers['X-Content-Type-Options'] || ''),
      'outro site não coloca o Radar numa moldura': (x) => !!x.headers['X-Frame-Options'] || /frame-ancestors/.test(x.headers['Content-Security-Policy'] || ''),
      'referrer-policy': (x) => !!x.headers['Referrer-Policy'],
      'não entrega a senha do painel na página': (x) => !/ADMIN_SENHA/.test(x.body || ''),
    });
    if (!local) {
      const h = http.get(URL.replace('https:', 'http:') + '/', { redirects: 0 });
      check(h, { 'http vai para https': (x) => [301, 302, 307, 308].includes(x.status) && /^https:/.test(x.headers.Location || '') });
    }
  });

  group('Envios estranhos', () => {
    // "site" é o campo-isca de robô: mesmo aceito, nada é gravado
    const gigante = JSON.stringify({ site: 'robo', lixo: 'a'.repeat(1024 * 1024) });
    check(http.post(`${URL}/api/alerta`, gigante, { headers: { ...JSON_H, ...ip('203.0.113.1') } }), { 'recusa envio gigante': (x) => x.status >= 400 && x.status < 500 });
    for (const corpo of ['', '[]', 'null', '{"autorizo":"<script>"}', '{quebrado']) {
      check(http.post(`${URL}/api/alerta`, corpo, { headers: { ...JSON_H, ...ip('203.0.113.2') } }), { [`envio ruim é recusado sem quebrar: ${corpo || '(vazio)'}`]: (x) => x.status >= 400 && x.status < 500 });
    }
    const alvo = '<script>alert(1)</script>';
    check(http.get(`${URL}/busca?q=${encodeURIComponent(alvo)}`), { 'busca não executa código digitado': (x) => x.status < 500 && !(x.body || '').includes(alvo) });
  });

  if (COMPLETO) group('Travas de repetição', () => {
    let travou = false;
    for (let i = 0; i < 12 && !travou; i++)
      travou = http.post(`${URL}/api/alerta`, '{"canal":"nenhum"}', { headers: { ...JSON_H, ...ip(`10.9.8.${i}`) } }).status === 429;
    check(travou, { 'formulário trava quem finge trocar de IP': (t) => t });
    travou = false;
    for (let i = 0; i < 12 && !travou; i++)
      travou = http.get(`${URL}/api/pedidos`, { headers: { 'x-senha': `errada${i}`, ...ip(`10.7.6.${i}`) } }).status === 429;
    check(travou, { 'painel trava quem finge trocar de IP': (t) => t });
  });
}

export const handleSummary = relatorio('Radar da Pesca — segurança', 'seguranca');
