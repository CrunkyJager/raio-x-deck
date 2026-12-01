// Fila de cartas fora do banco (o site grava em faltas/<nome>: src/mesa/faltas.ts). Lista as que ainda não têm ficha
// em banco/cartas, mais pedidas primeiro pela data. Lê com o login do firebase-tools desta máquina (conta do projeto).
// Uso: node ferramentas/faltas.mjs [--json]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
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
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/raiox-do-deck/databases/(default)/documents/faltas?pageSize=300${pg ? '&pageToken=' + pg : ''}`, { headers: { Authorization: 'Bearer ' + tok } });
  if (!r.ok) { console.error('Firestore:', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  const j = await r.json(); docs.push(...(j.documents || [])); pg = j.nextPageToken || '';
} while (pg);
const banco = new Set(fs.readdirSync('banco/cartas').map(f => JSON.parse(fs.readFileSync('banco/cartas/' + f, 'utf8')).n));
const lista = docs.map(d => ({ nome: d.fields.nome.stringValue, em: d.fields.em?.timestampValue || '' }))
  .filter(x => !banco.has(x.nome) && !banco.has(x.nome.split(' // ')[0])).sort((a, b) => b.em.localeCompare(a.em));
if (process.argv.includes('--json')) console.log(JSON.stringify(lista));
else { console.log(`fila: ${docs.length} pedidos, ${lista.length} ainda fora do banco`); for (const x of lista) console.log(`${x.em.slice(0, 16)}  ${x.nome}`); }
