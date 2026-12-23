// src/motor/testes/prova/mesa-wraith21-33.test.ts — WRAITHSEER nuvem 21/12 (rodada 33): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, terrenos, ativa } from './ajuda';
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

// ── família substituição temporária de zona (efeitoTemporario subst vaiCemiterio muda.para: estado/substzona.ts lê o e.efTemp) ──
const YW = "Yawgmoth's Will";
const ywResolvido = () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(1, 0, 'Mountain')], mao: [[0, YW], [0, 'Grizzly Bears']] });
  const bolt = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); conjura(e, YW); return { e, bolt };
};
prova(YW, 'neste turno pode jogar cartas do cemitério, e carta que iria para o seu cemitério de qualquer lugar vai para o exílio', () => {
  const { e, bolt } = ywResolvido();
  ok(M.podeConjurar(e, 0, bolt), 'Raio do cemitério'); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === bolt.id);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  resolveTudo(e); igual(bolt.zona, 'exilio', 'o Raio resolvido vai ao exílio');
  const urso = e.por(0, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, urso.id, 'cemiterio'); igual(urso.zona, 'exilio', 'descartada: exílio');
});
prova(YW, 'controle: carta do oponente vai ao cemitério dele; no turno seguinte a sua também', () => {
  const { e } = ywResolvido();
  const dele = e.por(1, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, dele.id, 'cemiterio'); igual(dele.zona, 'cemiterio');
  e.efTemp = e.efTemp.filter((t: any) => t.fim !== 'turno');
  const meu = e.por(0, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, meu.id, 'cemiterio'); igual(meu.zona, 'cemiterio', 'acabou o turno');
});
prova('regra: substituição temporária "iria ao cemitério → exílio" (614.1a, 611.2b)', 'aceita no efeitoTemporario e vale sem a fonte no campo', () => {
  const sub = [{ ev: 'vaiCemiterio', quem: { tipo: ['Card'], dono: 'voce' }, muda: { para: 'exilio' } }];
  ok(M.fxSuportado([{ op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', subst: sub }]), 'aceito');
  const e = cena({}); e.perg = null;
  M.executar(e, { op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', subst: sub }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const c = e.jogs[0].zonas.grimorio[0]; M.mover(e, c, 'cemiterio'); igual(e.objs[c].zona, 'exilio', 'moída: exílio');
});
const WIC = 'Walk-In Closet';
prova(WIC, 'Forgotten Cellar (porta {3}{G}{G}): ao destrancar, neste turno carta que iria para o seu cemitério de qualquer lugar vai para o exílio', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, WIC]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WIC && o.face === 0); resolveTudo(e);
  const urso = e.por(0, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, urso.id, 'cemiterio'); igual(urso.zona, 'exilio', 'descartada: exílio');
  const dele = e.por(1, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, dele.id, 'cemiterio'); igual(dele.zona, 'cemiterio', 'a do oponente não');
});

// ── família "jogador escolhido sem mirar" (op escolherJogador guarda o.escolha.jog; gatilho com jog 'escolhido') ──
const ZE = 'Zenos yae Galvus';
const shinryu = (escolhe: number) => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Swamp'), mao: [[0, ZE]] }); const urso = e.por(escolhe, 'Grizzly Bears');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === ZE);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ctx && p.ctx.o === 'objeto' ? p.ops.findIndex((o: any) => o.id === urso.id) : p.tipo === 'escolha' && p.ctx && p.ctx.o === 'jogador' ? p.ops.findIndex((o: any) => o.jog === escolhe) : -1);
  M.mover(e, urso.id, 'cemiterio'); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ctx && p.ctx.o === 'jogador' ? p.ops.findIndex((o: any) => o.jog === escolhe) : -1);
  return e;
};
prova(ZE, 'a criatura escolhida sai: transforma em Shinryu e escolhe um oponente; quando o escolhido perde o jogo, você ganha', () => {
  const e = shinryu(1); const z = e.objs[e.campo.find((id: number) => e.objs[id].dono === 0 && e.objs[id].n === ZE)];
  ok(z && z.face === 0, 'virou Shinryu'); igual(z.escolha && z.escolha.jog, 1, 'escolheu o oponente 1');
  e.jogs[1].vida = 0; M.avancar(e); resolveTudo(e); ok(e.fim && e.fim.vencedor === 0, 'o escolhido perdeu: você vence ' + JSON.stringify(e.fim));
});
prova(ZE, 'controle: perdeu o outro oponente (não o escolhido), o jogo segue', () => {
  const e = shinryu(1); e.jogs[2].vida = 0; M.avancar(e); resolveTudo(e); ok(!e.fim, 'segue');
});
prova('regra: jogador escolhido sem mirar (115.10a)', 'escolherJogador aceito; gatilho com jog escolhido só bate no jogador guardado na fonte', () => {
  ok(M.fxSuportado([{ op: 'escolherJogador', jog: 'oponente' }]), 'aceito'); ok(!M.fxSuportado([{ op: 'escolherJogador', jog: 'qualquerCoisa' }]), 'f inválido');
  ok(M.gatOk({ ev: 'perdeJogo', jog: 'escolhido', fx: [{ op: 'ganharJogo', quem: 'voce' }] } as any), 'gatilho aceito');
});
const SD = 'Stuffy Doll';
prova(SD, 'ao entrar escolhe um jogador; sempre que leva dano, causa esse tanto de dano ao jogador escolhido (sem mirar)', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Plains'), mao: [[0, SD]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD);
  resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ctx && p.ctx.o === 'jogador' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  const d = e.objs[e.campo.find((id: number) => e.objs[id].n === SD)]; igual(d.escolha && d.escolha.jog, 2, 'escolheu o jogador 2');
  d.doente = false; const [v1, v2] = [e.jogs[1].vida, e.jogs[2].vida]; ativa(e, SD, 0); resolveTudo(e);
  igual([e.jogs[1].vida, e.jogs[2].vida], [v1, v2 - 1], '{T}: 1 nela, 1 no escolhido');
});

// ── família "olhar uma carta ao acaso da mão" (olharMao aleatorio + qtd 1: o RNG da partida, só informação) ──
const UB = "Urza's Bauble";
const olhadas = (e: any) => e.log.map((l: any) => typeof l === 'string' ? l : JSON.stringify(l)).filter((l: string) => l.includes('ao acaso na mão de'));
prova(UB, '{T}, sacrifique: olha UMA carta ao acaso da mão do jogador alvo; compra uma na próxima manutenção', () => {
  const e = cena({ campo: [[0, UB]] }); e.cfg.log = true; for (const n of ['Forest', 'Island', 'Swamp']) e.por(1, n, { zona: 'mao' });
  M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === UB);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  resolveTudo(e); const l = olhadas(e); igual(l.length, 1, 'olhou ao acaso uma vez');
  igual(['Forest', 'Island', 'Swamp'].filter(n => l[0].includes(n)).length, 1, 'só uma carta: ' + l[0]);
  ok(naZona(e, 0, 'cemiterio').includes(UB), 'sacrificado');
});
prova('regra: olhar a mão inteira x ao acaso (olharMao)', 'aleatorio exige qtd 1; sem aleatorio a mão inteira aparece', () => {
  ok(M.fxSuportado([{ op: 'olharMao', quem: 'oponente', aleatorio: true, qtd: 1 }]), 'ao acaso'); ok(!M.fxSuportado([{ op: 'olharMao', quem: 'oponente', qtd: 2 }]), 'qtd sem aleatorio');
  const e = cena({}); e.cfg.log = true; for (const n of ['Forest', 'Island']) e.por(1, n, { zona: 'mao' });
  M.executar(e, { op: 'olharMao', quem: 'oponente' }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const l = e.log.map((x: any) => typeof x === 'string' ? x : JSON.stringify(x)).filter((x: string) => x.includes('a mão de')).pop();
  ok(l && l.includes('Forest') && l.includes('Island'), 'as duas: ' + l);
});
