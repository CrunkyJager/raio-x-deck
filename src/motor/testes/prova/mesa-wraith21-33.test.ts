// src/motor/testes/prova/mesa-wraith21-33.test.ts — WRAITHSEER nuvem 21/12 (rodada 33): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };

// ── família "se escapou" (conjuradaCom 'fuga': pil.fuga na pilha, conjCom.fuga guardado ao entrar; 702.138c) ──
const URO = "Uro, Titan of Nature's Wrath";
const terrasUro = (n: number) => [...terrenos(n - Math.floor(n / 2), 0, 'Forest'), ...terrenos(Math.floor(n / 2), 0, 'Island')];
prova(URO, 'conjurado da mão: ao entrar é sacrificado (ganha 3 e compra 1 do outro gatilho)', () => {
  const e = cena({ campo: terrasUro(3), mao: [[0, URO]] }); const vida = e.jogs[0].vida; conjura(e, URO);
  ok(!noCampo(e, 0).includes(URO), 'não ficou'); ok(naZona(e, 0, 'cemiterio').includes(URO), 'no cemitério'); igual(e.jogs[0].vida, vida + 3);
});
prova(URO, 'fuga ({G}{G}{U}{U} + exilar cinco outras do cemitério): escapou, fica no campo', () => {
  const e = cena({ campo: terrasUro(4) }); const u = e.por(0, URO, { zona: 'cemiterio' });
  for (let i = 0; i < 5; i++) M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio');
  ok(M.podeConjurar(e, 0, u), 'pode fugir'); conjura(e, URO);
  ok(noCampo(e, 0).includes(URO), 'escapou: fica'); igual(e.jogs[0].zonas.cemiterio.length, 0, 'as cinco no exílio');
});
prova('regra: "se escapou" (702.138c)', 'conjCom.fuga só quando a mágica foi conjurada com fuga; condição aceita pelo motor', () => {
  ok(M.condValorOk({ conjuradaCom: 'fuga' } as any), 'aceita');
  const e = cena({ campo: terrasUro(4) }); const u = e.por(0, URO, { zona: 'cemiterio' });
  for (let i = 0; i < 5; i++) M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio');
  conjura(e, URO); igual(!!(u.conjCom && u.conjCom.fuga), true, 'guardou fuga');
  const f = cena({ campo: terrasUro(3), mao: [[0, 'Grizzly Bears']] }); conjura(f, 'Grizzly Bears');
  const b = f.objs[f.campo.find((id: number) => f.objs[id].n === 'Grizzly Bears')]; ok(!(b.conjCom && b.conjCom.fuga), 'da mão: sem fuga');
});

