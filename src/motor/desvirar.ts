// src/motor/desvirar.ts — etapa de desvirar (CR 502.3): o que o jogador ativo desvira, com os tetos de maxDesvirar
// (Winter Orb: 1 terreno; Static Orb: 2 permanentes). Chamado por turno.ts (acaoDoTurno, passo 'desvirar').
import { M, type Estado, type Estatica, type Filtro, type Obj } from './nucleo';
import { afeta } from './estado/base';
type Teto = { f: Filtro; qtd: number };

// naoDesv: "não desvira no próximo desvirar" (o mesmo objeto, 400.7); est naoDesvira: nunca (502.3), com afeta
// 'este' (Grim Monolith), 'equipada' (Aura: Dance of the Dead) ou filtro ("creatures don't untap": Intruder Alarm),
// lida de qualquer fonte no campo pela mesma regra das camadas (estado/base.ts afeta) e com a condição se.
const travadas = (e: Estado, modo: string) => {
  const r: [Obj, Estatica][] = [];
  for (const id of M.indiceCampo(e).est) { const F = e.objs[id]; if (F) for (const s of M.dadoDe(e, F).est || []) if (s.modo === modo) r.push([F, s]); }
  return (o: Obj) => r.some(([F, s]) => { const c = { voce: F.ctrl, este: F.id };
    try { return afeta(e, F, s, o, c) && (!s.se || M.condicao(e, s.se, c)); } catch (_) { return false; } });
};
// Com teto: as viradas vão para o processo desvirarMax (o jogador escolhe quais, 502.3).
M.desvirarPermanentes = (e: Estado, a: number) => {
  const tetos = M.limitesDesvirar(e, a), fila: number[] = [];
  const tem = (o: any, m: string) => (M.dadoDe(e, o).est || []).some((s: Estatica) => s.modo === m && s.afeta === 'este');
  const trava = travadas(e, 'naoDesvira');
  const escolhe: number[] = [];                                     // podeNaoDesvirar: "you may choose not to untap" (Sand Silos)
  for (const id of e.campo) {
    const o = e.objs[id]; if (o.ctrl !== a) continue;
    if (o.naoDesv === o.ts) delete o.naoDesv;
    else if (!trava(o)) {
      if (tetos.length && o.virada) fila.push(o.id); else if (o.virada && tem(o, 'podeNaoDesvirar')) escolhe.push(o.id); else M.desvirarObj(e, o);
    }
    o.doente = false;
  }
  if (fila.length) M.iniciarProc(e, { tp: 'desvirarMax', j: a, ids: fila, lims: tetos });
  else if (escolhe.length) M.iniciarProc(e, { tp: 'desvirarTalvez', j: a, ids: escolhe });
};

// est podeNaoDesvirar (afeta 'este'): o controlador escolhe, uma a uma, se desvira (502.3; storage lands: Sand Silos).
// "sim" = desvira (o agente básico desvira); "não" = fica virada (e o gatilho da manutenção põe o marcador)
M.PROC.desvirarTalvez = (e, P, ask) => {
  const sim = P.ids.filter((id: number) => e.objs[id] && e.objs[id].zona === 'campo' && e.objs[id].virada
    && ask(P.j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'desvirar', id, de: id }).a === 'sim');   // de: a Mesa mostra o nome
  e.proc = null;
  for (const id of sim) M.desvirarObj(e, e.objs[id]);
};

// est maxDesvirar {afeta 'cadaJogador', qtd, f?, se?}: os tetos que valem para j
M.limitesDesvirar = (e: Estado, j: number): Teto[] => {
  const tetos: Teto[] = [];
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (s.modo !== 'maxDesvirar' || s.afeta !== 'cadaJogador' || !Number.isInteger(s.qtd)) continue;
      if (!s.se || M.condicao(e, s.se, { voce: F.ctrl, este: F.id })) tetos.push({ f: s.f || {}, qtd: s.qtd });
    }
  }
  return tetos;
};

// "players can't untap more than N …": desvira uma a uma as que ainda cabem em todos os tetos
// (as opções vêm com terrenos e as de maior valor primeiro)
M.PROC.desvirarMax = (e, P, ask) => {
  const bate = (id: number, T: Teto) => M.bate(e, e.objs[id], T.f, { voce: P.j });
  const cabe = (sel: number[], id: number) => P.lims.every((T: Teto) => !bate(id, T) || sel.filter(x => bate(x, T)).length < T.qtd);
  const terra = (id: number) => (M.temTipo(e, e.objs[id], 'Land') ? 1 : 0), valor = (id: number) => M.dadoDe(e, e.objs[id]).vm || 0;
  const ordem = P.ids.filter((id: number) => e.objs[id] && e.objs[id].zona === 'campo' && e.objs[id].virada)
    .sort((x: number, y: number) => terra(y) - terra(x) || valor(y) - valor(x));
  const sel: number[] = [];
  for (;;) {
    const ops = ordem.filter((id: number) => !sel.includes(id) && cabe(sel, id)).map((id: number) => ({ a: 'desvirar', id }));
    if (!ops.length) break;
    sel.push(ask(P.j, 'desvirar', ops, { op: 'desvirarMax' }).id);
  }
  e.proc = null;
  for (const id of sel) M.desvirarObj(e, e.objs[id]);
};

// 122.1d: o permanente virado com marcador de atordoamento (stun) que desviraria — na etapa ou por efeito — tira um desses
// marcadores em vez de desvirar (Unstoppable Slasher, Kaito, Bane of Nightmares −2, Chandra, Chill of Compliance −X)
const desvirar0 = M.desvirarObj;
M.desvirarObj = (e: Estado, o: Obj) => {
  if (!o || !o.virada || !(((o.marc || {}).stun || 0) > 0)) return desvirar0(e, o);
  o.marc.stun -= 1;   // porta-ok: a substituição tira o marcador (122.1d); pôr marcador segue no M.porMarcadores
  M.log(e, o.n, 'tira um marcador de atordoamento em vez de desvirar');
};
