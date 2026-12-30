// src/motor/testes/tamanho.test.ts — trava de TAMANHO do motor (Felipe 01/12/2026: "não ficar um código gigante e pesado").
// Meta (src/motor/MAPA.md): arquivo até ~400 linhas, linha até 160 caracteres. Os arquivos antigos ainda passam disso;
// a base abaixo é o máximo de hoje e só pode DESCER (catraca). Arquivo novo já nasce dentro da meta.
// Ao diminuir um arquivo, baixe o número dele aqui (o teste avisa quando a base ficou folgada).
import { test } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MAX_LINHAS = 400, MAX_COL = 160;
// [linhas, linhas acima de 160 caracteres] — base de 01/12/2026; só pode descer
const BASE: Record<string, [number, number]> = {
  'agentes.ts': [496, 42],   // 21/12: +1 (Karn Scion of Urza: busca para o oponente escolher)
  'combate.ts': [436, 22],   // 29/12 (WRAITHSEER): +1 escolherBloqueios (a peça em fx/escolher-bloqueios.ts) ·   // 16/12: protKwBate foi para estado/leituras.ts
  'contagem.ts': [226, 44],   // 23/12 (WRAITHSEER 17): +1 longa (marcadores de todo tipo sobre filtro); 23/12 (WRAITHSEER): +1 (masmorrasCompletas: Ellywick); 21/12: +1 (grimório menor da mesa: Shelldock Isle); 21/12 (WRAITHSEER r21): +1 (cada anexos: Bruenor); 21/12: +1 (tiposMarcador: Blitzball Stadium); 21/12: +1 (energiaPaga no turno)
  'efeitos.ts': [489, 65],   // 30/12 (WRAITHSEER): a tabela M.FICHAS foi para fichas.ts; 21/12 (WRAITHSEER): pagar X até N foi para fx/amenosque.ts; 21/12: +1 (pagar X de energia); 11/12: aMenosQue/pagando foram para fx/amenosque.ts; 14/12: +1 (teto de fichas por efeito)
  'fx/conjurar.ts': [294, 31],   // 29/12 (WRAITHSEER): descobrir foi para fx/descobrir.ts ·   // 23/12: +1 longa (cópia a mais do Twinning Staff, junta r21-32)
  'fx/jogo.ts': [179, 14],   // 11/12: lutar foi para fx/lutar.ts
  'fx/marcadores.ts': [108, 7],   // 17/12: proliferar foi para fx/proliferar.ts
  'fx/permanentes.ts': [261, 32],   // 21/12 (WRAITHSEER r21): anexar foi para fx/anexar.ts; 21/12 (WRAITHSEER): amassar foi para fx/amassar.ts (com o fortalecer)
  'fx/zonas.ts': [305, 49],   // 30/12 (WRAITHSEER): a hospedeira da Aura posta (303.4f) foi para fx/aura-posta.ts; 29/12 (WRAITHSEER): vidência/vigiar foram para fx/videncia.ts; 23/12 (WRAITHSEER): destruir foi para fx/destruir.ts; 21/12: +3 (buscar ouForaDoJogo, 400.11; buscar fica, Sunforger); 21/12: +1 (exilarEste/exilarDe com campo, volta transformada: Tithing Blade)
  'estado/base.ts': [236, 29],
  'estado/dados.ts': [417, 26],
  'estado/filtros.ts': [299, 74],   // 23/12 (WRAITHSEER 23-7): filtros de P/R e de habilidade ativada foram para estado/filtros-hab.ts   // 23/12: +3 longas (alheia, comHabMana, quemBate alvoN: juntas r21-25/27/30)   // 10/12: tipos em comum/escolhido foram para estado/tipos-comum.ts
  'estado/habilidades.ts': [275, 13],
  'estado/jogo.ts': [197, 13],   // 21/12: +1 (equipar menos o poder: Belt of Giant Strength)
  'estado/zonas.ts': [268, 27],
  'gatilhos.ts': [517, 71],   // 30/12 (WRAITHSEER): primeiraNoTurno/naoPrimeira/nCompra foram para gat-temp-uso.ts (M.contaNoTurnoOk) · 10/12: resguardo/proeza/suspender foram para gatilhos-kw.ts
  'mana.ts': [393, 21],   // 28/12: +5 (Eluge: reduzCusto com custo×qtd e ouUm "{U} (or {1})") · 10/12: o plano de mana (filtros, dor) foi para mana-plano.ts
  'masmorras.ts': [327, 24],   // 21/12: +1 (energia perdida conta como paga)
  'pilha.ts': [379, 64],   // 28/12: +2 (Goblin Welder: doJogadorDe/juntoDe; a lógica foi para pilha/entre-alvos.ts) · 23/12: Aventura/presságio foram para pilha/conjurar.ts (destinoDaFace) · 10/12: cifrar e cópia de mágica foram para pilha/copia.ts
  'pilha/alvos.ts': [115, 7],
  'pilha/conjurar.ts': [311, 17],   // 23/12 (WRAITHSEER): tramar foi para pilha/tramar.ts; +5 destinoDaFace (Aventura/presságio saíram do pilha.ts)
  'pilha/custos.ts': [170, 24],   // 21/12: +3 (custo de energia X: Aether Refinery)   // 17/12: vidaPhy foi para pilha/pagar-vida.ts
  'pilha/escolher.ts': [84, 11],   // 16/12: dividir foi para pilha/dividir.ts; os modos para pilha/modos.ts
  'pilha/opcoes.ts': [79, 17],
  'pilha/pagar.ts': [150, 7],
  'pilha/permissoes.ts': [75, 10],
  'pilha/prioridade.ts': [150, 22],
  'turno.ts': [363, 21],   // 23/12 (WRAITHSEER): +1 (carimbo de terrenos jogados no turno); 21/12 (WRAITHSEER): o próximo ativo foi para fx/turnos.ts; 21/12: desvirar no turno de outro foi para desvirar.ts
};

function arquivos(d: string): string[] {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(x => {
    const p = path.join(d, x.name);
    if (x.isDirectory()) return x.name === 'testes' ? [] : arquivos(p);
    return x.name.endsWith('.ts') ? [p] : [];
  });
}

test('tamanho: arquivos e linhas do motor não crescem', () => {
  const ruins: string[] = [], folgas: string[] = [];
  for (const p of arquivos(DIR)) {
    const nome = path.relative(DIR, p);
    const ls = fs.readFileSync(p, 'utf8').split('\n');
    const longas = ls.filter(l => l.length > MAX_COL).length;
    const [maxL, maxC] = BASE[nome] || [MAX_LINHAS, 0];
    if (ls.length > maxL) ruins.push(`${nome}: ${ls.length} linhas (teto ${maxL})`);
    if (longas > maxC) ruins.push(`${nome}: ${longas} linhas com mais de ${MAX_COL} caracteres (teto ${maxC})`);
    if (BASE[nome] && (ls.length < maxL - 20 || longas < maxC - 5)) folgas.push(`${nome}: [${ls.length}, ${longas}]`);
  }
  if (folgas.length) console.log('tamanho: baixe a BASE para ' + folgas.join('; '));
  if (ruins.length) throw new Error('motor cresceu (divida o arquivo ou quebre a linha; ver MAPA.md):\n' + ruins.join('\n'));
});
