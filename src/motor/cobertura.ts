// src/motor/cobertura.ts — a régua do motor por carta: o que da ficha (banco/cartas) o motor não joga, e por quê.
// Pergunta ao próprio motor (M.fxSuportado, M.gatOk, M.custoSuportado, M.alvoSuportado, M.filtroOk…) bloco a bloco;
// para achar o motivo, tira um campo de cada vez: o campo cuja falta faz o bloco passar é o que o motor não lê.
// Estáticas, palavras-chave e substituições soltas: o motor lê por nome no código, então conta como lido o modo/kw
// citado entre aspas em src/motor (citado; sem ele, esses dois testes ficam de fora).
// Usado por ferramentas/motor-cobertura.mjs (fila e src/mesa/cobertura.json), testes/carta.ts (testaCarta) e o
// caso "cobertura.json em dia" (carta.test.ts), que é o que o lacunas.mjs lê.
import { M } from './index';

const BASE_CARTA = new Set(['v', 'n', 'id', 'oracleHash', 'vm', 'ci', 'cores', 'tipos', 'rev', 'custo', 'sub', 'pt',
  'super', 'fx', 'alvos', 'gat', 'atv', 'kw', 'est', 'subst', 'falta', 'faces', 'forma', 'custoAd', 'leal', 'def', 'niveis',
  'montagem', 'copias']);   // montagem: regra de montar o deck (Rulebreaker do Unluckiest), lida pela análise, não pelo jogo; copias: até N com o nome (Nazgûl), idem

/** os nomes entre aspas no código do motor (o texto de src/motor, sem testes/) */
export const citadoDe = (codigo: string): Set<string> => new Set([...codigo.matchAll(/'([a-zA-Z][a-zA-Z-]*)'/g)].map(m => m[1]));

const sem = (o: any, k: string) => { const c = { ...o }; delete c[k]; return c; };
// por que ok(o) falha? campo a campo; se nenhum sozinho resolve, o motivo é o próprio op/ev
function porque(o: any, ok: (x: any) => boolean, rotulo: string): string[] {
  const achados = Object.keys(o).filter(k => k !== 'op' && k !== 'ev' && !k.startsWith('_') && ok(sem(o, k)));
  return achados.length ? achados.map(k => `${rotulo}.${k}`) : [rotulo];
}

/** motivos (sem repetir) pelos quais o motor não joga a carta inteira; [] = joga tudo */
export function motivosCarta(carta: any, citado?: Set<string>): string[] {
  const ms = new Set<string>(), anota = (m: string) => { ms.add(m); };
  const fxMotivos = (fx: any[], topo: boolean) => {
    for (const f of fx || []) {
      if (M.fxSuportado([f], { topo })) continue;
      if (f.op === 'modal') { for (const m of f.modos || []) fxMotivos(m, false); continue; }
      for (const m of porque(f, x => M.fxSuportado([{ op: f.op, ...x }], { topo }), `op ${f.op}`)) anota(m);
    }
  };
  const alvo = (a: any) => typeof a.f === 'string' ? a.f
    : Object.keys(a.f || {}).filter(k => !M.filtroOk({ [k]: 1 })).map(k => 'f.' + k).join(',')
    || Object.keys(a).filter(k => !['f', 'min', 'max'].includes(k)).join(',') || '?';
  const gat = (g: any) => {
    if (M.gatOk(g)) return;
    if (!M.gatOk({ ev: g.ev, fx: [] })) { anota(`gat ev ${g.ev}`); return; }
    let achou = false;
    for (const k of Object.keys(g)) if (k !== 'ev' && k !== 'fx' && M.gatOk(sem(g, k))) { anota(`gat.${k}`); achou = true; }
    if (!M.fxSuportado(g.fx)) { fxMotivos(g.fx, true); achou = true; }
    if (g.se && !achou) for (const k of Object.keys(g.se)) if (!M.gatOk({ ev: g.ev, fx: [], se: { [k]: g.se[k] } })) { anota(`gat.se.${k}`); achou = true; }
    if (!achou) anota(`gat ${g.ev} (vários campos)`);
  };
  const atv = (a: any) => {
    if (a.se && !M.seOk(a.se)) anota('atv.se');                                   // "ative só se …" que o motor não lê
    if (a.reduz !== undefined && !M.qtdEstOk(a.reduz)) anota('atv.reduz');         // "costs {1} less to activate for each …"
    if (a.deMana && a.lealdade !== undefined) anota('atv deMana com lealdade (605.1a: lealdade usa a pilha)');   // dado errado: o esquema recusa
    if (a.deMana) {                                                                // mana.ts: o que a habilidade de mana sabe pagar
      if (a.custo && !M.custoManaOk(a.custo) && !M.manaEscSuportada(a))
        for (const k of Object.keys(a.custo)) if (!M.custoManaOk({ [k]: a.custo[k] })) anota(`custoMana.${k}`);
      // efeito que o pacotesDe não lê (Nyx Lotus: modal até 17/12): a fonte some do plano sem aviso
      const fora = (f: any) => f.op !== 'mana' && !M.ehExtraMana(f) && !M.corNaHora(a, f) && !M.modalDeMana(f) && !(f.op === 'sacrificar' && f.em === 'este');
      for (const f of (a.fx || []).filter(fora)) anota(`fx de mana ${f.op}`);
      return;
    }
    if (a.custo && !M.custoSuportado(a.custo)) for (const k of Object.keys(a.custo)) if (!M.custoSuportado({ [k]: a.custo[k] })) anota(`custoAtv.${k}`);
    if (!M.fxSuportado(a.fx, { topo: false })) fxMotivos(a.fx, false);
  };
  const est = (s: any) => {
    if (s.modo === 'continuo' && M.estContOk) {                                    // camadas (estado.ts): o motor diz o que lê
      if (M.estContOk(s)) {
        if (citado) for (const x of s.kw || []) if (!citado.has(x.k)) anota(`kw dada ${x.k}`);
        if (s.habil) ve(s.habil);                                                  // a habilidade dada passa pelo mesmo teste
        return;
      }
      const extra = Object.keys(s).filter(k => !['modo', 'afeta', 'p', 'r', 'kw', 'se', 'doComandante'].includes(k) && !k.startsWith('_'));
      for (const m of porque(s, x => M.estContOk({ modo: 'continuo', ...x }), 'est continuo'))
        anota(m !== 'est continuo' ? m : s.afeta && typeof s.afeta !== 'object' && s.afeta !== 'este' ? `est continuo afeta ${s.afeta}`
          : extra.length ? `est continuo ${extra.join('+')}` : m);
    } else if (s.modo === 'reduzCusto' && M.estReduzOk) {                          // mana.ts; aoMirar: pilha.ts (Professor Hojo)
      if (M.estReduzOk(s) || (M.estReduzMiraOk && (M.estReduzMiraOk(s) || M.estReduzMagOk(s)))) return;
      const q = s.qtd && typeof s.qtd === 'object' && !M.qtdEstOk(s.qtd) ? s.qtd : null;
      const det = q ? Object.keys(q).filter(k => !['conta', 'mult', 'soma'].includes(k))
        .concat(q.conta && typeof q.conta === 'object' ? Object.keys(q.conta).filter(k => !M.filtroOk({ [k]: 1 })) : []) : [];
      anota(`est reduzCusto${det.length ? ' qtd ' + det.join('+') : ''}`);
    } else if (s.modo === 'aumentaCusto' && M.estAumentaMagOk) {                     // pilha/aumento.ts (mágica); aoMirar: pagar.ts
      if (!M.estAumentaMagOk(s) && !M.estAumentaOk(s)) anota(`est aumentaCusto${s.aoMirar ? ' aoMirar' : ''}`);
    } else if (s.modo === 'custoAlternativo' && M.estAltOk) {                      // pilha.ts: o motor diz o que lê
      if (!M.estAltOk(s)) anota(`est custoAlternativo ${typeof s.afeta === 'object' ? 'afeta filtro' : Object.keys(s.pagar || {}).join('+') || '?'}`);
    } else if (citado && !citado.has(s.modo)) anota(`est ${s.modo}`);
  };
  const ve = (d: any) => {
    for (const k of Object.keys(d)) if (!BASE_CARTA.has(k) && !(M.CARTA_OK && M.CARTA_OK.has(k))) anota(`carta.${k}`);
    fxMotivos(d.fx, true);
    for (const a of d.alvos || []) if (!M.alvoSuportado(a)) anota(`alvo ${alvo(a)}`);
    if (d.custoAd && !M.custoAdSuportado(d.custoAd))
      for (const k of Object.keys(d.custoAd).filter(k => k !== 'ou')) if (!M.custoSuportado({ [k]: d.custoAd[k] })) anota(`custoAd.${k}`);
    for (const g of d.gat || []) gat(g);
    for (const a of d.atv || []) atv(a);
    for (const s of d.est || []) est(s);
    if (citado) for (const x of d.kw || []) if (!citado.has(x.k)) anota(`kw ${x.k}`);
    for (const s of d.subst || []) if (!M.substOk(s))                              // o motor diz o que aplica (efeitos.ts SUBST)
      anota(`subst ${s.ev} ${[...Object.keys(s.muda || {}), ...(s.emVez || []).map((f: any) => f.op + (f.o ? '/' + f.o : ''))].join('+')}`);
    for (const f of d.faces || []) ve(f);
    for (const l of d.niveis || []) ve(l);                                         // Classe: cada nível (n, custo, gat/est/atv)
  };
  ve(carta);
  return [...ms];
}
