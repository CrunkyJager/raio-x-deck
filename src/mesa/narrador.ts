// src/mesa/narrador.ts — T63 pedaço 3: o registro da Mesa ao vivo (saiu da novaSessao da arena.ts). Tira a foto do
// estado (o quadro que a tela desenha), compara antes × depois e vira lances (log); o ouvinte liga isso ao motor.
import { SALA_TEXTO } from './salas';
import { M, type Ouvinte } from '../motor/index';
import { contarRodada } from './rodada';

/** o que a sessão divide entre narrador, perguntas e laço (o que muda durante a partida fica aqui, não em variável solta) */
export interface Sessao {
  e: any; n: number; nomes: string[]; idx: Map<string, number>[]; lacs: (string[] | null)[][];
  humanos: number[]; daVez: number;                       // os humanos e o da pergunta da vez (-1 sem humano)
  log: any[]; quadros: any[]; piDe: Map<number, number>;
  rodada: number; ultAtivo: number; ultTurno: number; resolvendo: number;
}
/** índice da carta no modelo do deck (para a imagem na tela); ficha ou fora do deck = -1 */
export const indiceDe = (s: Sessao, o: any) => (!o || o.ficha ? -1 : s.idx[o.dono] && s.idx[o.dono].has(o.n) ? s.idx[o.dono].get(o.n)! : -1);
export const nomeDoJogador = (s: Sessao, j: number) => s.nomes[j] || 'J' + (j + 1);
const KW_NOME: Record<string, string> = {
  voar: 'voar', alcance: 'alcance', pressa: 'ímpeto', atropelar: 'atropelar', vigilancia: 'vigilância', vinculoVida: 'vínculo com a vida',
  toqueMortifero: 'toque mortífero', golpeDuplo: 'golpe duplo', primeiroAtaque: 'iniciativa', ameaca: 'ameaçar', antimagia: 'resistência a magia',
  manto: 'manto', indestrutivel: 'indestrutível', defensor: 'defensor', lampejo: 'lampejo', protecao: 'proteção',
};
const kwNome = (k: string) => KW_NOME[k] || k;
const EV_NOME: Record<string, string> = { entra: 'entrou', morre: 'morreu', sai: 'saiu', vaiCemiterio: 'foi ao cemitério', ataca: 'atacou',
  atacantesDeclarados: 'ataque', bloqueia: 'bloqueou', dano: 'causou dano', conjura: 'conjurou', fase: 'começo de etapa', compra: 'comprou',
  ganhaVida: 'ganhou vida', alvoDe: 'virou alvo' };

export function criarNarrador(s: Sessao) {
  const { e, n, idx, log, quadros, piDe, humanos } = s;
  const indice = (o: any) => indiceDe(s, o), nomeJ = (j: number) => nomeDoJogador(s, j);
  // Room no campo (709.5): o nome é o das portas destrancadas; trancadas ficam marcadas
  const trancadas = (o: any) => { const c = M.carta(o.n); return [o.portas.e ? '' : c.n, o.portas.d ? '' : c.faces[0].n].filter(Boolean).join(' e ') + ' trancada'; };

  // ---------- foto do estado (o quadro que a tela desenha) ----------
  // Felipe 10/12: cor da ficha na masmorra pela ordem de entrada (1º azul, 2º vermelho…)
  const ordemM: number[] = [], corM = (j: number) => { if (!ordemM.includes(j)) ordemM.push(j); return ordemM.indexOf(j); };
  function foto(k: number) {
    // setas da Mesa (Felipe 10/12 17h45): quem ataca quem e quem bloqueia quem, pelo id do objeto
    const C = e.turno && e.turno.combate, alvoAtk = new Map<number, any>(), bloqueia = new Map<number, number[]>();   // lista: Brave the Sands bloqueia duas
    if (C && C.atk) for (const a of C.atk) { alvoAtk.set(a.id, a.alvo && a.alvo.jog !== undefined ? { j: a.alvo.jog } : a.alvo ? { o: a.alvo.o } : null); for (const b of a.bloq || []) bloqueia.set(b.id, [...(bloqueia.get(b.id) || []), a.id]); }
    const ps = e.jogs.map((J: any, j: number) => {
      const meus = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j);
      const terras = meus.filter((o: any) => M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'));
      const anexoVis = (o: any) => { const t = M.anexadoA(e, o); return t && t.ctrl === o.ctrl && M.temTipo(e, t, 'Creature') ? t : null; };
      const perm: any[] = [];
      for (const o of meus) {
        if (terras.includes(o) || anexoVis(o)) continue;
        const d = M.dadoDe(e, o), cri = M.temTipo(e, o, 'Creature');
        const x: any = { pi: perm.length, n: o.n, p: cri ? M.poder(e, o) : null, t: cri ? M.resistencia(e, o) : null, c: o.cmd ? 1 : 0, tok: o.ficha ? 1 : 0,
          tap: o.virada ? 1 : 0, atk: M.atacando(e, o) ? 1 : 0, i: o.dono === j ? indice(o) : -1, id: o.id };
        if (x.atk && alvoAtk.get(o.id)) x.ao = alvoAtk.get(o.id);
        if (bloqueia.has(o.id)) x.bq = bloqueia.get(o.id);
        if (cri && d.pt) {
          const b = M.camadas(e, o); x.bp = b.p; x.bt = b.r;
          if (o.marc['+1/+1']) x.ct = o.marc['+1/+1'];   // marcador fica à parte do bônus (Edigar 26/11: lorde +1/+1 ≠ marcador +1/+1)
          if (o.marc['-1/-1']) x.cm = o.marc['-1/-1'];
          if (b.kw.length) x.kw = [...new Set(b.kw.map((y: any) => kwNome(y.k)))];
        }
        const an = M.anexosDe(e, o);
        if (an.length) x.an = an.map((a: any) => ({ n: a.n, i: indice(a), de: a.ctrl !== j ? a.ctrl : undefined, id: a.id }));
        if ((d.sub || []).includes('Equipment') && !M.anexadoA(e, o)) x.solto = 1;
        if (o.portas && !(o.portas.e && o.portas.d)) x.port = trancadas(o);
        if (o.face != null && d.n && d.n !== o.n) { x.n = d.n; x.vira = 1; }   // Felipe 10/12 (Ultra Magnus): virada/convertida mostra o nome (e a imagem) do outro lado
        if (!cri && (d.sub || []).includes('Vehicle')) x.veic = 1;            // veículo (e metal vivo fora do seu turno) fica na fileira das criaturas: antes "sumia
        if (o.faceBaixo) {                                   // virada para baixo (708.5): só quem controla olha; os outros veem uma 2/2 sem nome
          x.baixo = 1;
          if (humanos.length && !humanos.includes(o.ctrl)) { x.n = 'Virada para baixo'; x.i = -1; delete x.lac; }
        }
        if (humanos.includes(j)) piDe.set(o.id, x.pi);
        perm.push(x);
      }
      const cmdD = e.jogs.map((_: any, i: number) => Object.entries(J.danoCmd).filter(([id]) => e.objs[id] && e.objs[id].dono === i).reduce((s, [, v]: any) => s + v, 0));
      return {
        ...(J.masm ? { ms: { n: J.masm.nome, s: J.masm.sala }, mc: corM(j) } : {}),
        // reporte t8F4 (16/12): veneno e marcadores do jogador na tela (ven, mj)
        vida: J.vida, vivo: !J.saiu, ...(J.veneno ? { ven: J.veneno } : {}), ...(Object.values<any>(J.marc || {}).some(n => n > 0) ? { mj: Object.fromEntries(Object.entries<any>(J.marc).filter(([, n]) => n > 0)) } : {}),
        terr: terras.length, tes: 0, mao: J.zonas.mao.map((id: number) => indice(e.objs[id])), lib: J.zonas.grimorio.length,
        zona: J.cmd.some((id: number) => e.objs[id] && e.objs[id].zona === 'comando'), tax: J.cmd.reduce((s: number, id: number) => s + 2 * (J.imposto[id] || 0), 0), cmdD,
        cz: J.cmd.filter((id: number) => e.objs[id]).map((id: number) => ({ i: indice(e.objs[id]), z: e.objs[id].zona === 'comando' ? 1 : 0 })),   // id pode sumir (como no zona: acima)
        // emblemas (114): um selo por emblema na zona de comando; o que tem habilidade ativada (Karn −7) leva o id e ativa com um clique
        ...(((l) => l.length ? { emb: l } : {})([...(e.emblemas || []).map((id: number) => e.objs[id]).filter((o: any) => o && o.ctrl === j).map((o: any) => ({ n: o.n, id: o.id })),
          ...(e.efTemp || []).filter((t: any) => t.emb && t.ctrl === j).map((t: any) => ({ n: t.n }))].filter((x: any, i: number, l: any[]) => l.findIndex(y => y.n === x.n) === i))),
        perm, tl: terras.map((o: any) => ({ i: indice(o), tap: o.virada ? 1 : 0, id: o.id })), gy: J.zonas.cemiterio.length, ex: J.zonas.exilio.length, gyL: J.zonas.cemiterio.map((id: number) => indice(e.objs[id])),
        // Felipe 10/12: o exílio abre numa lista; exilada virada para baixo (406.3) só aparece para quem pode olhar
        exL: J.zonas.exilio.map((id: number) => { const X = e.objs[id]; return X && X.faceBaixo && humanos.length && !humanos.some((h: number) => (X.olham || []).includes(h)) ? -2 : indice(X); }),
        ...(J.zonas.grimorio.length && (((s.daVez < 0 || humanos.includes(j)) && M.olhaTopo(e, j)) || M.topoRevelado(e, j)) ? { topo: indice(e.objs[J.zonas.grimorio[J.zonas.grimorio.length - 1]]) } : {}),   // podeOlhar (Courser): o dono vê o topo
      };
    });
    quadros.push({ t: s.rodada, k, log: log.length, j: ps });
  }
  // lance igual ao anterior (mesmo turno, jogador e texto) vira uma linha só com (×N), como no motor velho
  function diz(k: number, tp: string, txt: string, c?: number, alvo?: number) {
    const u = log[log.length - 1];
    if (u && u.t === s.rodada && u.k === k && u.base === txt) {
      u.n = (u.n || 1) + 1; u.txt = `${txt} (×${u.n})`;
      if (quadros.length && quadros[quadros.length - 1].log === log.length) { quadros.pop(); foto(k); }
      return;
    }
    log.push({ t: s.rodada, k, tp, txt, base: txt, c: c ?? -1, a: alvo ?? -1 });
    foto(k);
  }

  // ---------- o que mudou (antes × depois): é daqui que sai o registro dos efeitos e das camadas ----------
  function snap() {
    const o: any = { vida: e.jogs.map((J: any) => J.vida), mao: e.jogs.map((J: any) => J.zonas.mao.length), veneno: e.jogs.map((J: any) => J.veneno), z: new Map(), campo: new Map() };
    for (const id in e.objs) { const x = e.objs[id]; if (!x.hab) o.z.set(+id, x.zona + '|' + x.ts); }
    for (const id of e.campo) {
      const x = e.objs[id], cri = M.temTipo(e, x, 'Creature');
      o.campo.set(id, { ts: x.ts, n: x.n, ctrl: x.ctrl, dano: x.dano, marc: JSON.stringify(x.marc), m: x.marc, p: cri ? M.poder(e, x) : null, r: cri ? M.resistencia(e, x) : null,
        kw: cri ? M.kwDe(e, x).map((y: any) => y.k).join(',') : '', anexo: x.anexo ? x.anexo.id + '|' + x.anexo.ts : '' });
    }
    return o;
  }
  // exilada virada para baixo (406.3): o humano só vê se pode olhar (quem olhou ao exilar: Lobelia, esconderijo, prever); sem humano, a Mesa mostra tudo
  const veVirada = (x: any) => !humanos.length || humanos.some(h => (x.olham || []).includes(h));
  // fatos: {k: jogador a quem o fato pertence, tp, txt, c: índice da carta (imagem no centro), a: jogador alvo}
  // quem foi sacrificado (701.21) desde a última foto: o registro diz "é sacrificado", não "morre" (reporte de 10/12)
  const sacrificados = new Set<number>();
  function fatos(A: any, B: any) {
    const r: any[] = [];
    e.jogs.forEach((J: any, j: number) => {
      const dv = B.vida[j] - A.vida[j];
      if (dv) r.push({ k: j, tp: 'dano', txt: `${nomeJ(j)} ${dv < 0 ? 'perde ' + -dv : 'ganha ' + dv} de vida (${B.vida[j]})`, a: j });
      if (B.veneno[j] > A.veneno[j]) r.push({ k: j, tp: 'dano', txt: `${nomeJ(j)} recebe ${B.veneno[j] - A.veneno[j]} veneno`, a: j });
    });
    // mudanças de zona (objeto novo = id com ts novo; fichas nascem com id novo)
    const entram = new Map<string, { k: number; n: number; c: number; tok: boolean; nome: string; terra: boolean }>();
    const compras = new Map<number, number>();
    for (const [id, zt] of B.z) {
      const antes = A.z.get(id), x = e.objs[id];
      if (antes === zt) continue;
      const de = antes ? antes.split('|')[0] : null, para = zt.split('|')[0];
      if (para === 'pilha' || de === 'pilha' && para !== 'campo' && para !== 'exilio') continue;   // conjurar e resolver mágica: o 'conjura' já diz
      if (para === 'mao' && de === 'grimorio') { compras.set(x.dono, (compras.get(x.dono) || 0) + 1); continue; }
      if (para === 'campo') {
        const terra = de === 'mao' && M.temTipo(e, x, 'Land') && !s.resolvendo;           // jogar terreno (CR 305): não é efeito
        const esc = x.faceBaixo && humanos.length && !humanos.includes(x.ctrl), nm = esc ? 'uma criatura virada para baixo' : x.n;   // 708.5: o oponente não vê qual é
        const ch = x.ctrl + '|' + nm + '|' + (de || 'novo'), g = entram.get(ch) || { k: x.ctrl, n: 0, c: esc ? -1 : indice(x), tok: !!x.ficha, nome: nm, terra };
        g.n++; entram.set(ch, g); continue;
      }
      if (de === 'campo') {
        const cri = A.campo.get(id) && A.campo.get(id).p != null;
        const verbo = para === 'cemiterio' ? (sacrificados.has(id) ? 'é sacrificado' : cri ? 'morre' : 'vai ao cemitério') : para === 'exilio' ? 'é exilado' : para === 'mao' ? 'volta à mão' : para === 'grimorio' ? 'volta ao grimório' : para === 'comando' ? 'volta ao comando' : 'sai';
        r.push({ k: x.ctrl, tp: para === 'cemiterio' && cri ? 'morte' : 'remo', txt: `${x.n} ${verbo}`, c: indice(x), a: x.ctrl });
        continue;
      }
      if (de === 'grimorio' && para === 'cemiterio') continue;                      // moer: conta abaixo
      if (para === 'comando' && de) r.push({ k: x.dono, tp: 'efeito', txt: `${x.n} volta à zona de comando`, c: indice(x) });
      else if (de === 'mao' && para === 'cemiterio') r.push({ k: x.dono, tp: 'efeito', txt: `${nomeJ(x.dono)} descarta ${x.n}`, c: indice(x) });
      else if (de === 'cemiterio' && para === 'mao') r.push({ k: x.dono, tp: 'tutor', txt: `${x.n} volta do cemitério para a mão`, c: indice(x) });
      else if (de === 'grimorio' && para === 'exilio') r.push(x.faceBaixo && !veVirada(x) ? { k: x.dono, tp: 'efeito', txt: `uma carta de ${nomeJ(x.dono)} é exilada virada para baixo` }
        : { k: x.dono, tp: 'efeito', txt: `${x.n} é exilado do grimório${x.faceBaixo ? ' (virado para baixo)' : ''}`, c: indice(x) });
    }
    for (const [, g] of entram) r.push(g.terra ? { k: g.k, tp: 'terreno', txt: `${nomeJ(g.k)} baixa ${g.nome}`, c: g.c }
      : { k: g.k, tp: g.tok ? 'efeito' : 'magia', txt: g.tok ? `${nomeJ(g.k)} cria ${g.n > 1 ? g.n + ' fichas' : 'a ficha'} ${g.nome}` : `${g.nome} entra no campo${g.n > 1 ? ' (×' + g.n + ')' : ''}`, c: g.c });
    if (s.rodada > 0) for (const [j, q] of compras) r.push({ k: j, tp: 'compra', txt: `${nomeJ(j)} compra ${q}` });
    // no campo: dano, marcadores, P/R e palavras-chave (camadas), anexos
    for (const [id, b] of B.campo) {
      const a = A.campo.get(id), x = e.objs[id];
      if (!a || a.ts !== b.ts) continue;
      if (b.dano > a.dano) r.push({ k: b.ctrl, tp: 'dano', txt: `${b.n} leva ${b.dano - a.dano} de dano`, c: indice(x), a: b.ctrl });
      if (b.marc !== a.marc) for (const t of new Set([...Object.keys(a.m), ...Object.keys(b.m)])) {
        const d = (b.m[t] || 0) - (a.m[t] || 0);
        if (d && t !== 'loyalty') r.push({ k: b.ctrl, tp: 'efeito', txt: `${b.n}: ${d > 0 ? '+' : ''}${d} marcador${Math.abs(d) > 1 ? 'es' : ''} ${t}`, c: indice(x) });
        else if (d && t === 'loyalty') r.push({ k: b.ctrl, tp: 'efeito', txt: `${b.n}: lealdade ${d > 0 ? '+' : ''}${d} (${b.m[t]})`, c: indice(x) });
      }
      if (b.anexo !== a.anexo && b.anexo) { const t = M.anexadoA(e, x); if (t) r.push({ k: b.ctrl, tp: 'camada', txt: `${b.n} fica preso a ${t.n}`, c: indice(x) }); }
      else if (b.anexo !== a.anexo) r.push({ k: b.ctrl, tp: 'camada', txt: `${b.n} fica solto`, c: indice(x) });
      const mudouPR = b.p != null && a.p != null && (b.p !== a.p || b.r !== a.r);
      const ganhou = b.kw.split(',').filter((k: string) => k && !a.kw.split(',').includes(k)), perdeu = a.kw.split(',').filter((k: string) => k && !b.kw.split(',').includes(k));
      if (mudouPR || ganhou.length || perdeu.length) {
        const ps: string[] = [];
        if (mudouPR) ps.push(`${a.p}/${a.r} → ${b.p}/${b.r}`);
        if (ganhou.length) ps.push('ganha ' + ganhou.map(kwNome).join(', '));
        if (perdeu.length) ps.push('perde ' + perdeu.map(kwNome).join(', '));
        r.push({ k: b.ctrl, tp: 'camada', txt: `${b.n}: ${ps.join('; ')}`, c: indice(x) });
      }
    }
    sacrificados.clear();
    return r;
  }
  let ult: any = null;
  // vira lances tudo o que mudou desde a última vez (ABE, compras, estáticas que entraram/saíram)
  function despeja() {
    // o que mudou até aqui é do turno anterior: sai antes do cabeçalho do turno novo
    const B = snap();
    if (ult) for (const f of fatos(ult, B)) diz(f.k, f.tp, f.txt, f.c, f.a);
    ult = B;
    if (contarRodada(s, e, n)) diz(e.turno.ativo, 'turno', `Turno ${s.rodada} de ${nomeJ(e.turno.ativo)}`);   // rodada = volta na mesa a partir de quem começou
  }

  // ---------- ganchos no motor: o log de texto (conjura, ativa, gatilho, combate) e cada efeito que resolve ----------
  const idxJog = (nm: string) => e.jogs.findIndex((J: any) => J.nome === nm);
  const nomeObj = (nm: string, j: number) => { const k = idx[j] && idx[j].get(nm); return k === undefined ? -1 : k; };
  function lance(p: any[]) {
    const [a0, verbo, a2] = p, j = idxJog(String(a0));
    if (a0 === 'dano de combate:') { despeja(); return; }                    // a vida e o dano saem do antes × depois
    const txt = p.filter(x => x !== '' && x != null).join(' ').replace(/\s+/g, ' ').trim();
    switch (verbo) {
      case 'conjura': {
        despeja();
        const alvoJ = (() => { const m = txt.match(/→ (.+)$/); if (!m) return -1; const t = m[1].split(', '); const jj = t.map(idxJog).find(x => x >= 0); return jj ?? -1; })();
        diz(j, e.pilha.length > 1 || e.turno.ativo !== j ? 'resp' : 'magia', txt, nomeObj(String(a2), j), alvoJ);
        return;
      }
      case 'ativa': despeja(); diz(j, 'habil', txt, nomeObj(String(a2), j)); return;
      case 'gatilho de': despeja(); diz(j, 'gatilho', `${nomeJ(j)}: gatilho de ${a2} (${EV_NOME[String(p[3] || '').replace(/[()]/g, '')] || p[3]})`, nomeObj(String(a2), j)); return;
      case 'ataca com': {
        despeja();
        const alvos = String(a2).split(', ').map(s => idxJog(s.split('→')[1]));
        diz(j, 'ataque', txt, -1, alvos.find(x => x >= 0) ?? -1); return;
      }
      case 'bloqueia:': despeja(); diz(j, 'bloqueio', txt); return;
      case 'ajuste manual:': ult = snap(); diz(j, 'ajuste', `Ajuste manual de ${nomeJ(j)}: ${a2}`); return;   // a mudança já está no texto (não sai de novo no antes × depois)
      case 'pensa:':   // T21: o motivo da IA (ia/motivo.ts). T21 p6: com humano na mesa o motivo do oponente fica escondido (cita cartas da mão dele)
        if (humanos.length && !humanos.includes(j)) return;
        despeja(); diz(j, 'pensa', `${nomeJ(j)} (IA): ${a2}`); return;
      case 'aventura em': despeja(); diz(j, 'masm', `${nomeJ(j)} entra ${a2 === 'Undercity' ? 'na Undercity' : 'em ' + a2}`); log[log.length - 1].m = String(a2); return;
      case 'entra na sala': {
        despeja(); const nm = String(p[3] || '').replace(/[()]/g, '');
        diz(j, 'masm', `${nomeJ(j)} vai para a sala ${a2}${SALA_TEXTO[String(a2)] ? ': ' + SALA_TEXTO[String(a2)] : ''}`); Object.assign(log[log.length - 1], { m: nm, sala: 1 }); return;
      }
      case 'transforma em': {   // 701.27 / 701.28 (converter): antes não aparecia nada e a carta parecia não virar
        despeja(); const ob = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === a0), k = ob ? ob.ctrl : e.turno.ativo;
        diz(k, 'efeito', `${a0} vira: agora é ${a2}`, nomeObj(String(a0), k)); return;
      }
      case 'sai do jogo:': despeja(); diz(j, 'morte', `${nomeJ(j)} sai do jogo (${a2})`); return;
      case 'põe no campo': if (!s.resolvendo) despeja(); return;           // terreno jogado ou permanente que resolveu
      default:
        if (String(p[1]).startsWith('não resolve')) { despeja(); diz(e.turno.ativo, 'efeito', txt); }
    }
  }
  // T63: ouvinte desta partida (antes trocava M.log/M.executar/M.evento enquanto o humano jogava)
  const ouvinte: Ouvinte = {
    aoLogar: p => lance(p),
    // turno novo: o cabeçalho "Turno X de Fulano" sai já na 1ª etapa, antes da compra. Sem isso, um turno sem
    // nenhuma pergunta (nada a fazer) sumia do registro e a compra dele aparecia no turno do jogador seguinte.
    aoEvento: ev => {
      if (ev && ev.ev === 'zona' && ev.sac) sacrificados.add(ev.id);
      if (ev && ev.ev === 'fase' && e.turno.n !== s.ultTurno && !s.resolvendo) despeja();
    },
    aoExecutar: (f, ctx, ask, seguir) => {
      despeja();
      s.resolvendo++;
      let ok = false;
      try { const r = seguir(); ok = true; return r; }
      finally {
        s.resolvendo--;
        if (ok) {
          const B = snap(), fs = fatos(ult, B); ult = B;
          if (fs.length) {
            const it = e.objs[ctx.item!], fonte = it ? it.n : ctx.lki && ctx.lki.este ? ctx.lki.este.n : '';
            const j = it ? it.ctrl : ctx.voce, ci = it && !it.hab ? indice(it) : nomeObj(fonte, j);
            // um lance por efeito: "Lightning Bolt: Grizzly Bears leva 3 de dano; Grizzly Bears morre"
            const tp = fs.some(x => x.tp === 'morte') ? 'remo' : fs.every(x => x.tp === 'camada') ? 'camada' : fs.every(x => x.tp === 'compra') ? 'compra' : 'efeito';
            const semFonte = (t: string) => fonte && t.startsWith(fonte + ': ') ? t.slice(fonte.length + 2) : t;   // "Elenda: 1/1 → 2/2", não "Elenda: Elenda: …"
            diz(j, tp, `${fonte}: ${fs.map(x => semFonte(x.txt)).join('; ')}`, ci, fs.find(x => x.a >= 0 && x.a !== j)?.a ?? -1);
          }
        }
      }
    },
  };
  return { foto, diz, despeja, ouvinte, idxJog, nomeObj };
}
