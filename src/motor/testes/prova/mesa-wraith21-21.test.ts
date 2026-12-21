// src/motor/testes/prova/mesa-wraith21-21.test.ts — WRAITHSEER nuvem 21/12 (rodada 21): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const prende = (eq: any, cr: any) => { eq.anexo = { id: cr.id, ts: cr.ts }; };

// ── família "bloqueio restrito pela palavra-chave do atacante" (naoPodeBloquear por semKw: peça que já existia) ──
const BB = 'Brazen Borrower';
prova(BB, 'só pode bloquear criatura com voar: bloqueia Storm Crow, não bloqueia Grizzly Bears', () => {
  const e = cena({ campo: [[0, BB], [1, 'Storm Crow'], [1, 'Grizzly Bears']] }); e.perg = null;
  const b = objN(e, 0, BB);
  igual([M.bloqueiaEste(e, b, objN(e, 1, 'Storm Crow')), M.bloqueiaEste(e, b, objN(e, 1, 'Grizzly Bears'))], [true, false], 'só a voadora');
});
prova('regra: naoPodeBloquear por semKw', '"can block only creatures with flying" = não bloqueia quem não tem voar; outra criatura sem a estática bloqueia', () => {
  const e = cena({ campo: [[0, 'Storm Crow'], [1, 'Grizzly Bears']] }); e.perg = null;
  ok(M.bloqueiaEste(e, objN(e, 0, 'Storm Crow'), objN(e, 1, 'Grizzly Bears')), 'controle: sem a restrição bloqueia');
});

// ── família "conta por objeto afetado: anexos presos a ele" (conta de cada, o anexos, f) ──
const BR = 'Bruenor Battlehammer';
prova(BR, 'cada criatura sua ganha +2/+0 por Equipamento preso a ela (Bruenor também); sem equipamento nada', () => {
  const e = cena({ campo: [[0, BR], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Bonesplitter'], [0, 'Lightning Greaves'], [1, 'Storm Crow'], [1, 'Swiftfoot Boots']] }); e.perg = null;
  const u = objN(e, 0, 'Grizzly Bears'), l = objN(e, 0, 'Llanowar Elves'), c = objN(e, 1, 'Storm Crow');
  prende(objN(e, 0, 'Bonesplitter'), u); prende(objN(e, 0, 'Lightning Greaves'), u); prende(objN(e, 1, 'Swiftfoot Boots'), c);
  igual([M.poder(e, u), M.resistencia(e, u), M.poder(e, l), M.poder(e, c)], [2 + 2 + 4, 2, 1, 1], 'Urso: 2 base + 2 Bonesplitter + 2×2; Crow do oponente não');
});
prova('regra: conta cada anexos', 'só estática; conta os presos ao objeto afetado que batem no filtro', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Bonesplitter']] }); e.perg = null; const u = objN(e, 0, 'Grizzly Bears');
  prende(objN(e, 0, 'Bonesplitter'), u);
  const ctx = { voce: 0, cadaObj: { id: u.id, ts: u.ts } };
  igual([M.contar(e, { de: 'cada', o: 'anexos', f: { sub: ['Equipment'] } }, ctx), M.contar(e, { de: 'cada', o: 'anexos', f: { sub: ['Aura'] } }, ctx)], [1, 0], 'filtro');
});
