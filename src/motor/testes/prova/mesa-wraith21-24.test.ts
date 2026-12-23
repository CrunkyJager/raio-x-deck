// src/motor/testes/prova/mesa-wraith21-24.test.ts — WRAITHSEER nuvem 21/12: cartas com "falta" consertadas por família
// (Frenzied Baloth, …). O esperado vem do texto Oracle, não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, objN, ate, atacaCom, fecha, andaAte } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const efTempDe = (n: string) => { const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; }; return ach(M.carta(n)); };
/** o oponente (1) já resolveu o Fog/Spore Frog: "prevent all combat damage that would be dealt this turn" */
const nevoa = (e: any) => M.executar(e, efTempDe('Spore Frog'), { voce: 1, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null as any);
const ataqueCom = (n: string, extra: any[] = []) => {
  const e = cena({ campo: [[0, n], ...extra] }); e.pend = []; nevoa(e); const v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); return v1 - vida(e, 1);
};

// ───────── Frenzied Baloth (família: "combat damage can't be prevented" = estática danoNaoPrevenivel soCombate/por no campo)
const FB = 'Frenzied Baloth';
prova(FB, '"Combat damage can\'t be prevented": com o Spore Frog do oponente, o Baloth (pressa) causa os 3 de combate', () => {
  igual(ataqueCom(FB), 3, 'dano de combate não prevenido');
});
prova(FB, 'controle: um Urso atacando com o mesmo Spore Frog é prevenido', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); ok(!M.danoNaoPrevenivel(e, true), 'sem estática');
  igual(ataqueCom('Grizzly Bears'), 0, 'prevenido');
});
prova('Questing Beast', '"Combat damage that would be dealt by creatures you control can\'t be prevented": o Urso também passa pela névoa', () => {
  const e = cena({ campo: [[0, 'Questing Beast'], [0, 'Grizzly Bears']] }); e.pend = []; nevoa(e); const v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(v1 - vida(e, 1), 2, 'Urso causa 2');
});

// ───────── Glorious Sunrise (família: "X gains '[ativada]' until end of turn" = modificar habil fimDoTurno → ganhos.atvT, a limpeza tira)
const GS = 'Glorious Sunrise';
const modo = (m: number, alvo?: string, e?: any) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m)
  : alvo && p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo) : -1;
const ggg = (e: any, o: any) => M.atvDe(e, o).some((a: any) => a.deMana && JSON.stringify(a.fx) === JSON.stringify([{ op: 'mana', prod: ['G'], qtd: 3 }]));
prova(GS, 'início do combate, modo 2: o terreno alvo ganha "{T}: Add {G}{G}{G}" até o fim do turno; na limpeza some', () => {
  const e = cena({ campo: [[0, GS], [0, 'Wastes'], [0, 'Hill Giant']] }); const w = objN(e, 0, 'Wastes');
  ok(!ggg(e, w), 'antes não tem'); let f: any; f = modo(1, 'Wastes', e);
  andaAte(e, 'inicioCombate', f); M.avancar(e); for (let g = 0; g < 30 && e.perg; g++) { const k = f(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg)); if (!e.pilha.length) break; }
  ok(ggg(e, w), 'ganhou a habilidade de mana GGG');
  igual(M.atvDe(e, w).filter((a: any) => a.deMana).length, 2, 'a de {C} + a ganha');
  andaAte(e, 'manutencao'); ok(!ggg(e, w), 'acabou no fim do turno');
});

// ───────── Gond Gate (família: "any color that a [X] could produce" = prod {poderiaProduzir: filtro, soCores}; refletida/deSeusTerrenos são atalhos)
const GG = 'Gond Gate';
const coresDa = (e: any, n: string) => { const o = objN(e, 0, n); const a = M.atvDe(e, o).filter((x: any) => x.deMana); return a.map((x: any) => M.coresDeProd(e, o, x.fx[0].prod)); };
prova(GG, '"{T}: Add one mana of any color that a Gate you control could produce": Azorius Guildgate → W ou U; a Montanha (não é Portão) não conta', () => {
  const e = cena({ campo: [[0, GG], [0, 'Azorius Guildgate'], [0, 'Mountain'], [1, 'Boros Guildgate']] });
  igual(coresDa(e, GG), [['C'], ['W', 'U']], '{C} + as cores dos meus Portões (sem o R da Montanha nem o do Portão do oponente)');
});
prova(GG, 'controle: só com o próprio Gond Gate (incolor) a segunda habilidade não dá cor nenhuma', () => {
  const e = cena({ campo: [[0, GG], [0, 'Forest']] }); igual(coresDa(e, GG), [['C'], []]);
});
prova('Exotic Orchard', 'controle do atalho refletida: as cores dos terrenos do oponente, sem incolor', () => {
  const e = cena({ campo: [[0, 'Exotic Orchard'], [1, 'Boros Guildgate'], [1, 'Wastes'], [0, 'Forest']] });
  igual(coresDa(e, 'Exotic Orchard').flat(), ['W', 'R']);
});

// ───────── Glissa Sunslayer (família: "remove up to N counters" de qualquer tipo = marcador tirar com tipoMarc 'quaisquer')
const GL = 'Glissa Sunslayer';
/** ataca com a Glissa sem bloqueio; f responde modo/alvo/escolha de marcador */
const glissaAtaca = (e: any, f: (p: any) => number) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, GL)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { const k = semBloqueio(p); return k >= 0 ? k : f(p); }); };
prova(GL, 'dano de combate, 3º modo: tira até três marcadores de qualquer tipo do permanente alvo (2 +1/+1 e 1 de carga: saem os três; com 4, sobra 1)', () => {
  const e = cena({ campo: [[0, GL], [1, 'Hill Giant']] }); const g = objN(e, 1, 'Hill Giant'); g.marc = { '+1/+1': 2, charge: 1 } as any;
  glissaAtaca(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 2) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === g.id) : -1);
  const m: any = g.marc; igual((m['+1/+1'] || 0) + (m.charge || 0), 0, 'os três saíram: ' + JSON.stringify(m));
  const h = cena({ campo: [[0, GL], [1, 'Hill Giant']] }); const g2 = objN(h, 1, 'Hill Giant'); g2.marc = { '+1/+1': 2, charge: 2 } as any;
  glissaAtaca(h, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 2) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === g2.id) : -1);
  const m2: any = g2.marc; igual((m2['+1/+1'] || 0) + (m2.charge || 0), 1, 'no máximo três: ' + JSON.stringify(m2));
});
prova(GL, '"up to": pode parar antes (escolhe parar logo: nada sai); controle do 1º modo: compra 1 e perde 1', () => {
  const e = cena({ campo: [[0, GL], [1, 'Hill Giant']] }); const g = objN(e, 1, 'Hill Giant'); g.marc = { '+1/+1': 2 } as any;
  glissaAtaca(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 2) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === g.id) : p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'marcador' && o.v === null) : -1);
  igual((g.marc as any)['+1/+1'], 2, 'parou sem tirar');
  const h = cena({ campo: [[0, GL]] }); const mao = h.jogs[0].zonas.mao.length, v1 = vida(h, 1), v0 = vida(h, 0);
  glissaAtaca(h, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : -1);
  igual([h.jogs[0].zonas.mao.length - mao, v0 - vida(h, 0), v1 - vida(h, 1)], [1, 1, 3]);
});

// ───────── Gix, Yawgmoth Praetor (família: "its controller may pay N. If they do, …" = pagando com quem controlador/dono: paga quem faz)
const GX = 'Gix, Yawgmoth Praetor';
const pagaGix = (sim: boolean) => (p: any) => semBloqueio(p) >= 0 ? semBloqueio(p) : p.tipo === 'pagarImpedir' || (p.ops || []).some((o: any) => o.a === 'naoPagar')
  ? p.ops.findIndex((o: any) => o.a === (sim ? 'pagar' : 'naoPagar')) : -1;
prova(GX, 'criatura minha causa dano de combate a oponente: pago 1 de vida e compro 1', () => {
  const e = cena({ campo: [[0, GX], [0, 'Grizzly Bears']] }); const v0 = vida(e, 0), mao = e.jogs[0].zonas.mao.length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', pagaGix(true));
  igual([v0 - vida(e, 0), e.jogs[0].zonas.mao.length - mao], [1, 1], 'perdi 1, comprei 1');
});
prova(GX, 'controle: se não pago, não compro nem perco vida', () => {
  const e = cena({ campo: [[0, GX], [0, 'Grizzly Bears']] }); const v0 = vida(e, 0), mao = e.jogs[0].zonas.mao.length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', pagaGix(false));
  igual([v0 - vida(e, 0), e.jogs[0].zonas.mao.length - mao], [0, 0]);
});

// ───────── reprovadas nesta rodada (motivo em planejamento/provas-falhas.md)
reprovada('Flesh Duplicate', 'entra como cópia com desaparecer 3 se a original não tem desaparecer',
  'a exceção da cópia não tem kw condicional ("if that creature doesn\'t have vanishing") e não foi conferido se a entrada como cópia põe os marcadores de tempo (702.63a)', () => {});
reprovada('Food Chain', 'exilar criatura: X = 1 + VM da exilada, de uma cor, só para criaturas',
  'o caminho da habilidade de mana (mana.ts pagarCustoAtv) não paga exilarDe nem guarda a exilada para a contagem; precisa de peça de custo físico na habilidade de mana', () => {});
reprovada('Goblin Welder', 'troca simultânea do artefato pelo do cemitério do mesmo jogador, só se os dois alvos ainda são válidos',
  'falta vínculo entre alvos (o 2º no cemitério de quem controla o 1º), condição "ambos válidos" e o movimento simultâneo', () => {});
