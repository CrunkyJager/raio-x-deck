// src/motor/pilha/manaesc.ts — mana com escolha no custo (CR 605.3, 106.6): altares, Gilded Goose, mana restrita.
// Saiu de pilha/prioridade.ts em 01/12/2026 (ver MAPA.md).
import { M, type Ativada, type Efeito, type Estado, type Filtro, type Mana, type Obj } from '../nucleo';
import { custoFisicoOk } from './custos';
// ---------- mana com escolha no custo (CR 605.3: não usa a pilha) ----------
// Altares, Krark-Clan, Gilded Goose (sacrificar outra), Steam-Kin/Ramos (tirar marcador), Simian Spirit Guide (exilar
// da mão). Fica fora do solver automático (sacrificaria sem querer): é uma ação de prioridade que pergunta o custo.
// mana restrita (so: Master of Dark Rites): a parte restrita vai para J.restrita (CR 106.6) e só a mágica que bate a gasta.
const MANA_ESC = new WeakMap<object, boolean>();   // T50: a é dado fixo: a resposta fica guardada
M.manaEscSuportada = (a: Ativada) => {
  if (!a || typeof a !== 'object') return manaEscSup0(a);
  let r = MANA_ESC.get(a);
  if (r === undefined) MANA_ESC.set(a, r = manaEscSup0(a));
  return r;
};
// restrita (so): vai para J.restrita (106.6)
// depois da mana, só "sacrifique-a" (Peat Bog: "If there are no depletion counters on this land, sacrifice it"; 605.3b: na mesma habilidade)
export const ehExtraEsc = (f: Efeito) => f.op === 'sacrificar' && f.em === 'este';
// a da mão (Simian Spirit Guide: exilar da mão) fica aqui: o plano só olha o campo
const manaEscSup0 = (a: Ativada) => !!(a && a.deMana && a.custo && (!M.custoManaOk(a.custo) || a.zona === 'mao') && M.custoSuportado(a.custo)
  && !a.custo.descartar && !a.custo.devolver && !a.custo.descartarMao && (a.fx || []).some((f: Efeito) => f.op === 'mana')
  && (a.fx || []).every((f: Efeito) => f.op === 'mana' ? !f.so || M.filtroSo({}, f.so) : ehExtraEsc(f) && M.fxSuportado([f])));
M.podeManaEsc = (e: Estado, j: number, o: Obj, k: number) => {
  const a = M.atvDe(e, o)[k];
  if (!M.manaEscSuportada(a) || o.ctrl !== j || o.zona !== (a.zona || 'campo')) return false;
  if (!M.atvSeOk(e, a, o)) return false;
  if (a.limite === 'umaPorTurno' && (o.usos || {})[k] === e.turno.n) return false;
  if (a.custo.mana && !M.pagarDaReserva(e.jogs[j].reserva, a.custo.mana)) return false;   // a mana do custo sai da reserva
  return custoFisicoOk(e, j, o, a.custo);
};
const soMana = (a: Ativada) => a.fx && a.fx.some(ehExtraEsc) ? { ...a, fx: a.fx.filter((f: Efeito) => f.op === 'mana') } : a;
export const pacotesEsc = (e: Estado, o: Obj, a: Ativada, tirados = 0): Mana[] =>   // tirados: Mana Battery
  (M.pacotesDe(e, o, soMana(a), { comSo: true, tirados }) || []).filter((p: Mana) => M.somaMana(p) > 0);
// a parte restrita (so) de uma habilidade de mana com escolha: {m, f}; uma restrição só por habilidade (Master of Dark Rites)
export const restritaEsc = (e: Estado, o: Obj, a: Ativada) => {
  const fs = (a.fx || []).filter((f: Efeito) => f.so); if (!fs.length) return null;
  const m = M.zeroMana();
  for (const f of fs) { const cs = M.coresDeProd(e, o, f.prod) || []; if (cs.length === 1) m[cs[0]] += M.qtd(e, f.qtd, { voce: o.ctrl, este: o.id }) || 0; }
  return { m, f: M.filtroSo(o, fs[0].so), ...(fs[0].so.ouHabilidade ? { h: true } : {}) };
};
M.fmtFiltroSo = (f: Filtro) => [...(f.super || []), ...(f.sub || []), ...(f.tipo || [])].join('/');
M.manaEscOps = (e: Estado, j: number) => {
  const ops: any[] = [];
  const ve = (id: number) => {
    const o = e.objs[id];
    M.atvDe(e, o).forEach((a, k) => { if (M.podeManaEsc(e, j, o, k)) pacotesEsc(e, o, a).forEach((_, i) => ops.push({ a: 'manaEsc', id, k, escolha: i })); });
  };
  for (const id of e.campo) if (e.objs[id].ctrl === j) ve(id);
  for (const id of e.jogs[j].zonas.mao) ve(id);
  return ops;
};
M.manaEsc = (e: Estado, j: number, id: number, k: number, escolha = 0) => M.iniciarProc(e, { tp: 'manaEsc', j, id, k, escolha });
