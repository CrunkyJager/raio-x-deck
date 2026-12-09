// Reportes dos testers (o botão "Reportar problema" grava em reportes/<id automático>: src/reportar.ts). Mais novos
// primeiro. Lê com o login do firebase-tools desta máquina (conta do projeto), como ferramentas/faltas.mjs.
// Uso: node ferramentas/reportes.mjs [--json] [--ultimos N] [--registro]   (--registro: mostra as linhas do registro)
//      node ferramentas/reportes.mjs --limpa-contato   apaga o campo contato dos reportes com mais de 90 dias (LGPD; o site promete)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arg = process.argv.slice(2), ultimos = +(arg[arg.indexOf('--ultimos') + 1] || 0) || (arg.includes('--ultimos') ? 10 : 0);
const CFG = path.join(os.homedir(), '.config/configstore/firebase-tools.json');
const T = JSON.parse(fs.readFileSync(CFG, 'utf8')).tokens;
let tok = T.access_token;
if (!tok || Date.now() > (T.expires_at || 0) - 60e3) {   // renova com o refresh_token (cliente público do firebase-tools)
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: T.refresh_token,
      client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
  if (!r.ok) { console.error('login do firebase-tools expirou: rode  npx firebase-tools login'); process.exit(1); }
  tok = (await r.json()).access_token;
}
const docs = []; let pg = '';
do {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/raiox-do-deck/databases/(default)/documents/reportes?pageSize=300${pg ? '&pageToken=' + pg : ''}`, { headers: { Authorization: 'Bearer ' + tok } });
  if (!r.ok) { console.error('Firestore:', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  const j = await r.json(); docs.push(...(j.documents || [])); pg = j.nextPageToken || '';
} while (pg);
const val = v => (!v ? '' : v.stringValue ?? v.integerValue ?? v.timestampValue ?? '');
let lista = docs.map(d => ({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)])) }))
  .sort((a, b) => String(b.em).localeCompare(String(a.em)));
if (arg.includes('--limpa-contato')) {   // 09/12 (segurança): o site promete apagar o contato em até 90 dias
  const limite = Date.now() - 90 * 864e5; let n = 0;
  for (const d of lista) {
    if (!d.contato || Date.parse(d.em) > limite) continue;
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/raiox-do-deck/databases/(default)/documents/reportes/${d.id}?updateMask.fieldPaths=contato`,
      { method: 'PATCH', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: {} }) });
    if (!r.ok) { console.error('falhou', d.id, r.status); continue; } n++;
  }
  console.log(`contato apagado em ${n} reporte(s) com mais de 90 dias`); process.exit(0);
}
if (ultimos) lista = lista.slice(0, ultimos);
const TIPO = { erro: 'ERRO', duvida: 'DÚVIDA', sugestao: 'SUGESTÃO' };
if (arg.includes('--json')) console.log(JSON.stringify(lista, null, 1));
else {
  console.log(`${docs.length} reporte${docs.length === 1 ? '' : 's'}${ultimos ? ` (mostrando ${lista.length})` : ''}`);
  for (const x of lista) {
    const em = new Date(x.em).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
    console.log(`\n── ${em} · ${TIPO[x.tipo] || x.tipo} · v${x.versao || '?'} · ${x.pagina || ''}${x.contato ? ' · ' + x.contato : ''}  [${x.id}]`);
    console.log(x.texto);
    if (x.deck) console.log(`  deck: ${x.deck}`);
    if (x.mesa) console.log(`  mesa: ${x.mesa}${+x.turno ? ` · turno ${x.turno}` : ''}`);
    if (x.registro) console.log(arg.includes('--registro') ? x.registro.split('\n').map(l => '  | ' + l).join('\n') : `  registro: ${x.registro.split('\n').length} linhas (--registro para ver)`);
    if (x.ua) console.log(`  navegador: ${x.ua}`);
  }
}
