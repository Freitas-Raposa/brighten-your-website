// Radar da Pesca — teste de DESEMPENHO (só abre páginas, como um visitante).
// TIPO: fumaca | carga | estresse | pico | resistencia
// No site que está no ar, só "fumaca" e "carga" (leve). Os pesados são para uma cópia de teste.
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { relatorio } from './lib/relatorio.js';

const URL = (__ENV.URL || 'https://radardapesca.aquadastro.online').replace(/\/$/, '');
const TIPO = __ENV.TIPO || 'fumaca';
const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(URL);

const TIPOS = {
  fumaca: [{ duration: '20s', target: 1 }],
  carga: [{ duration: '30s', target: 10 }, { duration: '1m30s', target: 10 }, { duration: '10s', target: 0 }],
  estresse: [{ duration: '1m', target: 50 }, { duration: '1m', target: 150 }, { duration: '1m', target: 300 }, { duration: '30s', target: 0 }],
  pico: [{ duration: '15s', target: 5 }, { duration: '10s', target: 200 }, { duration: '40s', target: 200 }, { duration: '10s', target: 5 }, { duration: '20s', target: 5 }],
  resistencia: [{ duration: '1m', target: 10 }, { duration: '30m', target: 10 }, { duration: '30s', target: 0 }],
};
if (!TIPOS[TIPO]) throw new Error(`TIPO desconhecido: ${TIPO}`);
if (!local && !['fumaca', 'carga'].includes(TIPO))
  throw new Error('Teste pesado pode derrubar o site no ar. Use uma cópia local (URL=http://localhost:3000).');
const forte = TIPO === 'estresse' || TIPO === 'pico';

export const options = {
  stages: TIPOS[TIPO],
  userAgent: 'k6-teste-do-Radar/1.0',
  thresholds: {
    // Se o site começar a falhar muito, o teste PARA sozinho para não piorar.
    http_req_failed: [{ threshold: 'rate<0.05', abortOnFail: true, delayAbortEval: '15s' }, 'rate<0.01'],
    'http_req_duration{tipo:pagina}': [forte ? 'p(95)<3000' : 'p(95)<1500'],
    checks: ['rate>0.99'],
  },
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
};

// peso = de cada 100 visitas, quantas abrem a página (mais ou menos)
const PAGINAS = [
  ['Capa', '/', 40],
  ['Seguro-Defeso', '/seguro-defeso', 15],
  ['Calculadora de prazo', '/prazo', 15],
  ['Entrevistas', '/entrevista-seguro-defeso', 10],
  ['Cidade (Raposa)', '/entrevista-seguro-defeso/raposa', 5],
  ['Calendário dos defesos', '/calendario-defesos', 5],
  ['Arquivo de notícias', '/arquivo', 5],
  ['Busca', '/busca', 5],
];

function sortear() {
  let n = Math.random() * 100;
  for (const p of PAGINAS) if ((n -= p[2]) < 0) return p;
  return PAGINAS[0];
}

export default function () {
  const [nome, caminho] = __ITER < PAGINAS.length && __VU === 1 ? PAGINAS[__ITER] : sortear();
  group(nome, () => {
    const r = http.get(URL + caminho, { tags: { tipo: 'pagina', name: nome }, headers: { 'Accept-Encoding': 'gzip' } });
    check(r, { [`${nome}: abriu`]: (x) => x.status === 200 && (x.body || '').includes('</html>') });
    // O navegador também baixa os arquivos de estilo e código da página
    const arquivos = [...new Set([...(r.body || '').matchAll(/(?:href|src)="(\/assets\/[^"]+\.(?:css|js))"/g)].map((m) => m[1]))].slice(0, 6);
    if (arquivos.length) http.batch(arquivos.map((a) => ['GET', URL + a, null, { tags: { tipo: 'arquivo', name: 'arquivos da página' } }]));
    if (caminho === '/') {
      const p = http.get(`${URL}/api/propaganda`, { tags: { tipo: 'api', name: 'propagandas' } });
      check(p, { 'Propagandas: responderam': (x) => x.status === 200 });
    }
  });
  sleep(1 + Math.random() * 3);
}

export const handleSummary = relatorio(`Radar da Pesca — desempenho (${TIPO})`, `desempenho-${TIPO}`);
