// T36: triagem das correções do botão "Isso está errado?" (T35). O Felipe revisa; o script prepara.
// Uso:
//   node ferramentas/gabarito/triagem.mjs                     lista as correções novas (sem decisão), agrupadas
//   node ferramentas/gabarito/triagem.mjs --todas             inclui as já decididas
//   node ferramentas/gabarito/triagem.mjs --de reportes.json  lê de um arquivo (saída de reportes.mjs --json) em vez do Firestore
//   ... --aprova ID --principal N [--secundario M,O]          plano: grava o comandante no gabarito (planos.json) com esses números
//   ... --aprova ID                                           troca/função: entra na fila planejamento/correcoes.md (o adepto conserta com caso)
//   ... --recusa ID [--motivo "texto"]
// As decisões ficam em ferramentas/gabarito/triagem.json (id → decisão), então a lista mostra só o que falta revisar.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { lerCorrecao, agrupar } from './triagem-lib.mjs';
const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.join(aqui, '..', '..');
const arg = process.argv.slice(2), op = (k) => { const i = arg.indexOf(k); return i < 0 ? null : (arg[i + 1] ?? ''); };
const ARQ_DEC = path.join(aqui, 'triagem.json'), ARQ_GAB = path.join(aqui, 'planos.json'), ARQ_FILA = path.join(raiz, 'planejamento', 'correcoes.md');
const dec = fs.existsSync(ARQ_DEC) ? JSON.parse(fs.readFileSync(ARQ_DEC, 'utf8')) : {};
const grava = (arq, obj) => fs.writeFileSync(arq, JSON.stringify(obj, null, 1) + '\n');

const brutos = op('--de') ? JSON.parse(fs.readFileSync(op('--de'), 'utf8'))
  : JSON.parse(execFileSync('node', [path.join(raiz, 'ferramentas', 'reportes.mjs'), '--json'], { encoding: 'utf8', maxBuffer: 64 << 20 }));
const cs = brutos.map(lerCorrecao).filter(Boolean);
const hoje = new Date().toISOString().slice(0, 10);

const id = op('--aprova') || op('--recusa');
if (id) {
  const c = cs.find(x => x.id === id);
  if (!c) { console.error(`correção ${id} não achada`); process.exit(1); }
  if (op('--recusa') !== null) {
    dec[id] = { decisao: 'recusada', em: hoje, motivo: op('--motivo') || '' };
  } else if (c.alvo === 'plano') {
    const p = +op('--principal'); if (!p) { console.error('plano: diga --principal N (números do gabarito, planos.json → planos)'); process.exit(1); }
    const gab = JSON.parse(fs.readFileSync(ARQ_GAB, 'utf8'));
    if (!gab.planos[p]) { console.error(`plano ${p} não existe no gabarito`); process.exit(1); }
    const sec = (op('--secundario') || '').split(',').filter(Boolean).map(Number);
    for (const s of sec) if (!gab.planos[s]) { console.error(`plano ${s} não existe no gabarito`); process.exit(1); }
    const nome = c.cmds[0] || c.item.split(' + ')[0];
    let e = gab.comandantes.find(x => x.nome === nome);
    if (!e) { e = { nome, ci: '', tags_edhrec: [], duvidoso: false }; gab.comandantes.push(e); }
    Object.assign(e, { principal: p, principal_nome: gab.planos[p], secundario: sec, secundario_nome: sec.map(s => gab.planos[s]),
      fonte: `correcao:${id}`, nota: `T36 ${hoje}: esperava "${c.esperava.slice(0, 200)}"`, revisado_felipe: true });
    grava(ARQ_GAB, gab);
    dec[id] = { decisao: 'aprovada', em: hoje, gabarito: nome };
    console.log(`gabarito: ${nome} → ${gab.planos[p]}${sec.length ? ' + ' + sec.map(s => gab.planos[s]).join(', ') : ''}. Rode node ferramentas/gabarito/mede.js.`);
  } else {
    if (!fs.existsSync(ARQ_FILA)) fs.writeFileSync(ARQ_FILA, '# Correções aprovadas (T36)\n\nFila para o adepto: cada uma vira conserto (banco/cartas ou trocas) com caso no Vitest. Lista do deck: `node ferramentas/reportes.mjs --registro` (pelo id).\n');
    fs.appendFileSync(ARQ_FILA, `\n- [ ] ${hoje} · ${c.alvo === 'funcao' ? 'função' : 'troca'} · **${c.item}** · deck ${c.cmds.join(' + ') || '?'} · id ${id}\n  - Raio-X disse: ${c.disse.replace(/\n/g, ' ')}\n  - Esperava: ${c.esperava.replace(/\n/g, ' ')}\n`);
    dec[id] = { decisao: 'aprovada', em: hoje, fila: 'planejamento/correcoes.md' };
    console.log(`na fila: planejamento/correcoes.md (${c.item})`);
  }
  grava(ARQ_DEC, dec); process.exit(0);
}

const mostra = arg.includes('--todas') ? cs : cs.filter(c => !dec[c.id]);
const NOME = { plano: 'PLANO', troca: 'TROCA', funcao: 'FUNÇÃO DA CARTA' };
console.log(`${mostra.length} correç${mostra.length === 1 ? 'ão' : 'ões'} para revisar (${cs.length} no total, ${Object.keys(dec).length} decididas)`);
for (const [alvo, grupos] of Object.entries(agrupar(mostra))) {
  console.log(`\n■ ${NOME[alvo]}`);
  for (const [item, lst] of grupos) {
    console.log(`  ${item}  (${lst.length} pedido${lst.length > 1 ? 's' : ''})`);
    console.log(`    Raio-X disse: ${lst[0].disse}`);
    for (const c of lst) console.log(`    · esperava: ${c.esperava.replace(/\n/g, " / ")}  [${c.id}${dec[c.id] ? ' · ' + dec[c.id].decisao : ''} · v${c.versao} · ${c.lista.length} linhas de lista]`);
  }
}
if (mostra.length) console.log('\nAprovar: --aprova ID (plano: --principal N [--secundario M]) · Recusar: --recusa ID [--motivo "..."]');
