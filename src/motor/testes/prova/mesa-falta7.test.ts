// src/motor/testes/prova/mesa-falta7.test.ts — 18/12: "Unattach this Equipment" como custo (602.5b, 701.3d), dobrar cada tipo
// de marcador (701.10e) e "shares a card type with that permanent". O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, noCampo, objN, conj, ativa, resolveTudo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const SF = 'Sunforger', AA = 'Aetheric Amplifier', DS = 'Deepglow Skate', WS = 'Wild Magic Surge', URSO = 'Grizzly Bears';
const oferece = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length; };
const modo = (m: number, alvo?: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === alvo) : -1;
const RW = [...terrenos(4), ...terrenos(4, 0, 'Plains')];

/** Sunforger preso ao Urso, um Raio no grimório */
const forja = (preso: boolean) => {
  const e = cena({ campo: [...RW, [0, URSO], [0, SF]] }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' });
  const s = objN(e, 0, SF), u = objN(e, 0, URSO); if (preso) { s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; }
  return { e, s, u };
};
prova(SF, 'solto, só dá para equipar: desanexar é custo e não há como pagar', () => {
  const a = forja(false), b = forja(true); igual(oferece(b.e, SF) - oferece(a.e, SF), 1);
});
prova(SF, 'desanexa ao pagar (antes de resolver), conjura o Raio de graça e continua no campo', () => {
  const { e, s, u } = forja(true); M.avancar(e); igual(M.poder(e, u), 6); const v = e.jogs[1].vida;
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && o.id === s.id);
  let achou = false;
  for (let k = 0; k < ops.length && !achou; k++) {
    const t = forja(true); ativa(t.e, SF, k); if (t.e.perg?.tipo === 'alvo') continue;
    achou = true; igual(!!t.s.anexo, false, 'já solto com a habilidade na pilha'); igual(M.poder(t.e, t.u), 2); igual(t.e.pilha.length, 1);
    resolveTudo(t.e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
    igual(v - t.e.jogs[1].vida, 3); igual(t.s.zona, 'campo'); igual(oferece(t.e, SF) < ops.length, true, 'solto: não ativa de novo');
  }
  ok(achou, 'habilidade de conjurar não oferecida');
});

const amp = (cfg: any = {}) => { const e = cena({ campo: [...terrenos(4), [0, AA], [0, URSO], ...(cfg.campo || [])] }); const u = objN(e, 0, URSO); u.marc['+1/+1'] = 3; u.marc.stun = 2; return { e, u }; };
prova(AA, 'modo 1: cada tipo de marcador da permanente alvo dobra; o resto não muda', () => {
  const { e, u } = amp(); const J = e.jogs[0]; J.veneno = 2; M.avancar(e); ativa(e, AA); resolveTudo(e, modo(0, u.id));
  igual([u.marc['+1/+1'], u.marc.stun, J.veneno], [6, 4, 2]); igual(objN(e, 0, AA).virada, true);
});
prova(AA, 'modo 2: dobra os seus marcadores (veneno, energia, experiência), não os do oponente', () => {
  const { e, u } = amp(); const [A, B] = e.jogs; A.veneno = 2; A.marc = { energy: 3, experience: 1 }; B.veneno = 3; B.marc = { energy: 4 };
  M.avancar(e); if (e.perg.tipo !== 'acao') throw new Error(e.perg.tipo); ativa(e, AA); resolveTudo(e, modo(1));
  igual([A.veneno, A.marc.energy, A.marc.experience, B.veneno, B.marc.energy, u.marc['+1/+1']], [4, 6, 2, 3, 4, 3]);
});
prova(AA, 'só como feitiço: no turno do oponente não é oferecida', () => {
  const { e } = amp(); igual(oferece(e, AA), 1); const f = amp(); f.e.turno.ativo = 1; f.e.perg = null; M.avancar(f.e, () => true);
  ok(!(f.e.perg?.ops || []).some((o: any) => o.a === 'ativar' && f.e.objs[o.id].n === AA));
});

const skate = (extra: any[] = []) => cena({ campo: [...terrenos(5, 0, 'Island'), [0, URSO], [0, 'Hill Giant'], [1, 'Memnite'], ...extra], mao: [[0, DS]] });
const marca = (e: any) => { const r = [objN(e, 0, URSO), objN(e, 0, 'Hill Giant'), objN(e, 1, 'Memnite')]; r.forEach((o, i) => { o.marc['+1/+1'] = i + 1; }); return r; };
const mira = (ids: number[]) => { const q = ids.slice(); return (p: any) => { if (p.tipo !== 'alvo') return -1; const id = q.shift(); return p.ops.findIndex((o: any) => id === undefined ? o.a === 'pronto' : o.o === id); }; };
prova(DS, 'ao entrar, dobra só nas permanentes escolhidas (duas de três)', () => {
  const e = skate(), [u, g, m] = marca(e); M.avancar(e); conj(e, DS); resolveTudo(e, mira([u.id, g.id]));
  igual([u, g, m].map(o => o.marc['+1/+1']), [2, 4, 3]); ok(noCampo(e, 0).includes(DS));
});
prova(DS, 'pode escolher nenhuma', () => {
  const e = skate(), r = marca(e); M.avancar(e); conj(e, DS); resolveTudo(e, mira([])); igual(r.map(o => o.marc['+1/+1']), [1, 2, 3]);
});
prova(DS, 'com Doubling Season os marcadores postos dobram: 1 vira 3 (614.1)', () => {
  const e = skate([[0, 'Doubling Season']]), [u] = marca(e); M.avancar(e); conj(e, DS); resolveTudo(e, mira([u.id])); igual(u.marc['+1/+1'], 3);
});
prova(DS, 'a IA dobra as próprias, nunca os +1/+1 do oponente', () => {
  const e = skate(), r = marca(e); M.avancar(e); conj(e, DS); resolveTudo(e); igual(r.map(o => o.marc['+1/+1']), [2, 4, 3]);
});

/** grimório do oponente, do topo para baixo */
const surge = (alvo: string, topo: string[]) => {
  const e = cena({ campo: [...terrenos(2), [1, alvo], [0, URSO]], mao: [[0, WS]] }); for (const n of topo.slice().reverse()) e.por(1, n, { zona: 'grimorio' });
  return e;
};
const lanca = (e: any, alvo: string) => { const id = objN(e, 1, alvo).id, g = e.jogs[1].zonas.grimorio.length; M.avancar(e); conj(e, WS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === id) : -1); return g - e.jogs[1].zonas.grimorio.length; };
prova(WS, 'destrói; o controlador revela até a permanente de tipo em comum e a põe no campo; o resto vai ao fundo', () => {
  const e = surge('Hill Giant', ['Lightning Bolt', 'Sol Ring', 'Forest', 'Memnite', 'Llanowar Elves']);
  igual(lanca(e, 'Hill Giant'), 1, 'só uma carta sai do grimório'); const c = noCampo(e, 1);
  ok(c.includes('Memnite') && !c.includes('Hill Giant') && !c.includes('Sol Ring') && !c.includes('Forest'), c.join());
  const g = e.jogs[1].zonas.grimorio.map((id: number) => e.objs[id].n);
  igual(g[g.length - 1], 'Llanowar Elves', 'o topo é a carta seguinte'); igual(g.slice(0, 3).sort(), ['Forest', 'Lightning Bolt', 'Sol Ring']);
});
prova(WS, 'alvo com dois tipos (criatura-artefato): serve qualquer um deles', () => {
  const e = surge('Memnite', ['Forest', 'Sol Ring', URSO]); lanca(e, 'Memnite'); const c = noCampo(e, 1); ok(c.includes('Sol Ring') && !c.includes(URSO), c.join());
});
prova(WS, 'indestrutível não morre, mas o controlador revela do mesmo jeito', () => {
  const e = surge('Darksteel Citadel', [URSO, 'Forest']); lanca(e, 'Darksteel Citadel'); const c = noCampo(e, 1); ok(c.includes('Darksteel Citadel') && c.includes('Forest'), c.join());
});
