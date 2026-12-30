// src/motor/testes/prova/mesa-wraith30-9.test.ts — WRAITHSEER 30/12: as reprovadas do EXARCH (lote 142), conserto pela causa.
// Família 1 (contagem por jogador e por turno também no gatilho de emblema/efeito temporário, gat-temp-uso.ts M.contaNoTurnoOk):
//   Jace, Unraveler of Secrets.
// Família 2 (cópia de mágica de Aura com novos alvos escolhe de novo o que encanta, 707.10c/303.4f, pilha/copia.ts): Changing Loyalty.
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, objN, terrenos, conj, respE } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const BO = 'Lightning Bolt', GB = 'Grizzly Bears', HG = 'Hill Giant', SW = 'Swamp';
const vida = (e: any, j: number) => e.jogs[j].vida;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const auras = (e: any, n: string) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === n);

/** o oponente conjura duas Lightning Bolt em mim no mesmo turno dele; devolve a minha vida depois de cada uma */
const duasBolts = (e: any) => {
  e.por(1, BO, { zona: 'mao' }); e.por(1, BO, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Mountain');
  const conjuraAgora = () => { for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : -1; if (e.perg.tipo !== 'acao') k = alvoJ(0)(e.perg); M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0); } ok(e.pilha.length, 'a Bolt está na pilha'); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); };
  e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  conjuraAgora(); resolvePilhaPassando(e); const v1 = vida(e, 0); conjuraAgora(); resolvePilhaPassando(e); return [v1, vida(e, 0)];
};

// ───────── Família 1: "first spell each turn" / "second spell each turn" num emblema (114.4, 603.2)
prova('Jace, Unraveler of Secrets', 'regra: emblema com "whenever an opponent casts a spell other than their first each turn" (naoPrimeira) dispara só na segunda', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [A] });
  (e.efTemp = e.efTemp || []).push({ ctrl: 0, est: [], subst: [], gat: [{ ev: 'conjura', jog: 'oponente', naoPrimeira: true, fx: [{ op: 'ganharVida', quem: 'voce', qtd: 1 }] }], n: 'Emblema de teste', emb: true, fim: 'nunca', ts: ++e.ts });
  igual(duasBolts(e), [37, 35], 'a primeira não dispara (37); a segunda dispara (+1) e bate (35)');
});
prova('Jace, Unraveler of Secrets', '−8: o emblema anula só a PRIMEIRA mágica de cada turno do oponente; a segunda resolve (controle: sem emblema as duas batem)', () => {
  igual(duasBolts(cena({ campo: [[0, 'Island']], mao: [A] })), [37, 34], 'controle sem emblema');
  const e = cena({ campo: [pw('Jace, Unraveler of Secrets', 8)], mao: [A] }); usaPW(e, 'Jace, Unraveler of Secrets', 1);
  ok(e.efTemp.some((t: any) => t.emb), 'o emblema existe');
  igual(duasBolts(e), [40, 37], 'a primeira é anulada, a segunda bate');
});

// ───────── Família 2: cópia de mágica de Aura com "you may choose new targets" (replicar, 702.56a; 707.10c; 303.4f)
const CL = 'Changing Loyalty';
const replica = (e: any, nome: string, primeira: string, segunda: string | null) => { let enc = 0;
  joga(e, nome, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.replicar === 1)
    : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (segunda ? 'sim' : 'nao'))
    : p.tipo === 'encantar' ? p.ops.findIndex((o: any) => e.objs[o.o].n === (enc++ === 0 ? primeira : segunda)) : -1); };
prova('Changing Loyalty', 'regra: recusando novos alvos (o "may" do 707.10c) a cópia da Aura fica na mesma criatura da original', () => {
  const e = cena({ campo: [...terrenos(4, 0, SW), [1, HG], [1, GB]], mao: [[0, CL], A] }); replica(e, CL, HG, null);
  const l = auras(e, CL); igual(l.length, 2, 'duas Auras'); igual(l.map((a: any) => e.objs[a.anexo.id].n), [HG, HG], 'as duas no Gigante');
});
prova('Changing Loyalty', 'replicar {2}: a cópia encanta outra criatura (Urso); quando o Urso morre volta sob meu controle, o Gigante fica com o oponente', () => {
  const e = cena({ campo: [...terrenos(5, 0, SW), [0, 'Mountain'], [1, HG], [1, GB]], mao: [[0, CL], [0, BO], A] }); replica(e, CL, HG, GB);
  const l = auras(e, CL); igual(l.length, 2, 'duas Auras'); igual(l.map((a: any) => e.objs[a.anexo.id].n).sort(), [GB, HG], 'Gigante e Urso');
  ok(l.find((a: any) => e.objs[a.anexo.id].n === GB).ficha, 'a do Urso é a cópia (ficha)');
  joga(e, BO, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  igual(objN(e, 0, GB)?.ctrl, 0, 'o Urso voltou sob meu controle'); igual(objN(e, 1, HG)?.ctrl, 1, 'o Gigante segue do oponente');
});
