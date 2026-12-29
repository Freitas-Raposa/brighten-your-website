// Monta o relatório final do k6: resumo na tela + página HTML + dados em JSON (pasta "resultados").
// Não baixa nada da internet.
const NOMES = {
  http_req_duration: 'Tempo de resposta',
  http_req_failed: 'Pedidos com falha',
  http_reqs: 'Total de pedidos',
  checks: 'Conferências que passaram',
  vus_max: 'Máximo de usuários ao mesmo tempo',
  iterations: 'Voltas completas',
};

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v) => (v === undefined || v === null ? '-' : Math.round(v * 100) / 100);

function valor(m) {
  const v = m.values;
  if (m.type === 'rate') return `${num(v.rate * 100)}%`;
  if (m.type === 'counter') return `${num(v.count)} (${num(v.rate)}/s)`;
  if (m.type === 'gauge') return `${num(v.value)}`;
  return `metade até ${num(v.med)} ms · 95% até ${num(v['p(95)'])} ms · pior ${num(v.max)} ms`;
}

// Junta as conferências (checks) de todos os grupos
function conferencias(grupo, lista = []) {
  for (const c of grupo.checks || []) lista.push({ nome: c.name, ok: c.passes, falha: c.fails });
  for (const g of grupo.groups || []) conferencias(g, lista);
  return lista;
}

export function relatorio(titulo, arquivo) {
  return function (dados) {
    const checks = conferencias(dados.root_group);
    const limites = [];
    for (const [nome, m] of Object.entries(dados.metrics)) {
      for (const [regra, r] of Object.entries(m.thresholds || {})) limites.push({ nome, regra, ok: r.ok });
    }
    const falhas = checks.filter((c) => c.falha > 0);
    const aprovado = falhas.length === 0 && limites.every((l) => l.ok);

    let tela = `\n==== ${titulo} ====\nRESULTADO: ${aprovado ? 'APROVADO' : 'TEM PROBLEMA'}\n\n`;
    for (const c of checks) {
      tela += `  ${c.falha ? '[FALHOU]' : '[ok]    '} ${c.nome}${c.falha ? ` (${c.falha} de ${c.ok + c.falha})` : ''}\n`;
    }
    tela += '\n';
    for (const l of limites) tela += `  ${l.ok ? '[ok]    ' : '[PASSOU DO LIMITE]'} ${l.nome}: ${l.regra}\n`;
    tela += '\n';
    for (const n of Object.keys(NOMES)) if (dados.metrics[n]) tela += `  ${NOMES[n]}: ${valor(dados.metrics[n])}\n`;
    tela += `\nRelatório: resultados/${arquivo}.html\n`;

    const linhas = (l, f) => l.map(f).join('');
    const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(titulo)}</title><style>
body{font:16px/1.5 system-ui,sans-serif;max-width:960px;margin:24px auto;padding:0 16px;color:#17313d;background:#f6f9fa}
h1{font-size:24px}h2{font-size:18px;margin-top:28px}.selo{padding:12px 16px;border-radius:8px;color:#fff;font-weight:700;background:${aprovado ? '#1b7a43' : '#b3261e'}}
table{border-collapse:collapse;width:100%;background:#fff}td,th{border:1px solid #d5e0e4;padding:8px 10px;text-align:left}
.ok{color:#1b7a43;font-weight:700}.ruim{color:#b3261e;font-weight:700}</style>
<h1>${esc(titulo)}</h1><p>${new Date().toISOString().slice(0, 16).replace('T', ' ')} (UTC)</p>
<p class="selo">${aprovado ? 'APROVADO' : 'TEM PROBLEMA — veja as linhas em vermelho'}</p>
<h2>Conferências</h2><table><tr><th>O que foi conferido</th><th>Resultado</th></tr>${linhas(
      [...checks].sort((a, b) => b.falha - a.falha),
      (c) => `<tr><td>${esc(c.nome)}</td><td class="${c.falha ? 'ruim">falhou ' + c.falha + ' de ' + (c.ok + c.falha) : 'ok">passou'}</td></tr>`,
    )}</table>
<h2>Limites</h2><table>${linhas(limites, (l) => `<tr><td>${esc(l.nome)}</td><td>${esc(l.regra)}</td><td class="${l.ok ? 'ok">dentro' : 'ruim">passou do limite'}</td></tr>`)}</table>
<h2>Números</h2><table>${linhas(Object.entries(dados.metrics).sort(), ([n, m]) => `<tr><td>${esc(NOMES[n] || n)}</td><td>${esc(valor(m))}</td></tr>`)}</table></html>`;

    return {
      stdout: tela,
      [`resultados/${arquivo}.html`]: html,
      [`resultados/${arquivo}.json`]: JSON.stringify(dados, null, 2),
    };
  };
}
