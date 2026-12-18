// T44: o perfil de função lido do banco próprio, conferido em cartas de função conhecida.
import { describe, it, expect } from 'vitest';
import { perfilBanco, nomesMarcas, montagemPermite } from './banco';

const f = (n: string) => { const p = perfilBanco(n); if (!p) throw new Error('fora do banco: ' + n); return p; };
const tem = (n: string, ...k: string[]) => it(`${n}: ${k.join(', ')}`, () => { for (const x of k) expect([...f(n).f]).toContain(x); });
const naoTem = (n: string, ...k: string[]) => it(`${n}: não ${k.join(', ')}`, () => { for (const x of k) expect([...f(n).f]).not.toContain(x); });

describe('funções', () => {
  tem('Sol Ring', 'ramp'); tem('Llanowar Elves', 'ramp'); tem('Cultivate', 'ramp'); tem('Rampant Growth', 'ramp');
  tem('Smothering Tithe', 'ramp', 'tokens'); naoTem('Path to Exile', 'ramp'); naoTem("Ashnod's Altar", 'ramp');
  tem('Rhystic Study', 'draw'); tem('Phyrexian Arena', 'draw'); tem('Faithless Looting', 'cardflow');
  tem('Swords to Plowshares', 'removal'); tem('Path to Exile', 'removal'); tem('Lightning Bolt', 'removal'); tem('Chaos Warp', 'removal'); tem('Beast Within', 'removal');
  tem('Wrath of God', 'wipe'); tem('Toxic Deluge', 'wipe'); tem('Cyclonic Rift', 'wipe'); naoTem('Wrath of God', 'removal');
  tem('Heroic Intervention', 'protect'); tem('Lightning Greaves', 'protect'); tem('Swiftfoot Boots', 'protect'); tem("Teferi's Protection", 'protect');
  tem('Counterspell', 'counter'); tem('Demonic Tutor', 'tutor'); naoTem('Cultivate', 'tutor');
  tem('Eternal Witness', 'recursion'); tem('Reanimate', 'recursion'); tem('Bojuka Bog', 'gyhate');
  tem('Blood Artist', 'drain'); tem("Cathars' Crusade", 'counters');
});
describe('detalhes', () => {
  it('aura de mana no terreno (Fertile Ground, Utopia Sprawl) é pedra; a simétrica (Mana Flare) segue condicional', () => {
    expect(f('Fertile Ground').ramp).toBe('pedra'); expect(f('Utopia Sprawl').ramp).toBe('pedra'); expect(f('Mana Flare').ramp).toBe('condicional');
  });
  it('Sol Ring é pedra, Llanowar é dork, Cultivate é terreno', () => { expect(f('Sol Ring').ramp).toBe('pedra'); expect(f('Llanowar Elves').ramp).toBe('dork'); expect(f('Cultivate').ramp).toBe('terreno'); });
  it('Rhystic e Arena repetem a compra', () => { expect(f('Rhystic Study').rep.has('draw')).toBe(true); expect(f('Phyrexian Arena').draw.fase).toBe(true); });
  it('Faithless Looting só filtra', () => expect(f('Faithless Looting').draw.loot).toBe(true));
  it('remoção de habilidade ativada guarda o custo de ativar', () => { expect(f('Venat, Heart of Hydaelyn').removal.ativar).toBe(7); expect(f('Swords to Plowshares').removal.ativar).toBe(0); expect(f('Banishing Light').removal.ativar).toBe(0); });
  it('dano contado pela mesa não é dano certo', () => { expect(f('Kabira Takedown').removal.danoConta).toBe(true); expect(f('Lightning Bolt').removal.danoConta).toBe(false); });
  it('Swords pega só criatura, Beast Within qualquer permanente e compensa', () => { expect(f('Swords to Plowshares').removal.alcance).toBe('criatura'); expect(f('Beast Within').removal.alcance).toBe('permanente'); expect(f('Beast Within').removal.compensa).toBe(true); });
  it('Cyclonic Rift só do lado dos oponentes', () => expect(f('Cyclonic Rift').wipe.lado).toBe(true));
  it('Wrath é simétrico', () => expect(f('Wrath of God').wipe.lado).toBe(false));
  it('Counterspell na hora, sem pagar', () => { expect(f('Counterspell').inst).toBe(true); expect(f('Counterspell').counter.pagavel).toBe(false); });
  it('Heroic Intervention protege todas', () => expect(f('Heroic Intervention').protect.todas).toBe(true));
  it('Greaves fica na mesa', () => expect(f('Lightning Greaves').protect.fica).toBe(true));
  it('Cemetery Prowler (exila carta de um cemitério qualquer) não é remoção', () => expect(f('Cemetery Prowler').f.has('removal')).toBe(false));
  it('Mishra, Claimed by Gix não soma a face fundida (só com Phyrexian Dragon Engine): não é limpa-mesa', () => { expect(f('Mishra, Claimed by Gix').f.has('wipe')).toBe(false); expect(f('Mishra, Claimed by Gix').f.has('drain')).toBe(true); });
});

// T32: marcas derivadas do banco (planejamento/t32-plano.md). Positivo e negativo de cada uma.
describe('marcas T32', () => {
  const m = (n: string) => f(n).marcas;
  it('goad: Disrupt Decorum, Kardur, Bident of Thassa; Sol Ring não', () => {
    for (const n of ['Disrupt Decorum', 'Kardur, Doomscourge', 'Bident of Thassa', 'Ghoulish Impetus']) expect(m(n).goad, n).toBe(true);
    expect(m('Sol Ring').goad).toBe(false); expect(m('Howlsquad Heavy').goad, 'só as próprias atacam').toBe(false);
  });
  it('troca de controle: Insurrection é temporária, Captivating Vampire permanente', () => {
    expect(m('Insurrection').controle).toBe('temporario'); expect(m('Captivating Vampire').controle).toBe('permanente'); expect(m('Swords to Plowshares').controle).toBe('');
    expect(m('Threaten').controle).toBe('temporario'); expect(m('Zedruu the Greathearted').controle).toBe('doa'); expect(m('Humble Defector').controle).toBe('doa');
    expect(m('Gilded Drake').controle).toBe('troca'); expect(m('Oko, Thief of Crowns').controle).toBe('troca');
  });
  it('aleatório: dragão que rola dado sim; Calix (ordem aleatória no fundo) não', () => {
    expect(m('Ancient Copper Dragon').aleatorio).toBe(true); expect(m("Calix, Destiny's Hand").aleatorio).toBe(false);
    expect(m('Scrambleverse').aleatorio).toBe(true); expect(m('Gamble').aleatorio).toBe(true);
  });
  it('simétrico: Howling Mine e Wheel dão a todos, Fleshbag tira de todos; Rhystic não', () => {
    expect(m('Howling Mine').simetrico).toContain('comprar'); expect(m('Wheel of Fortune').simetrico).toEqual(expect.arrayContaining(['comprar', 'descartar']));
    expect(m('Fleshbag Marauder').simetrico).toContain('sacrificar'); expect(m('Rhystic Study').simetrico).toEqual([]);
    expect(m('Minds Aglow').simetrico).toContain('comprar'); expect(m('Veteran Explorer').simetrico).toContain('buscar'); expect(m('Kynaios and Tiro of Meletis').simetrico).toContain('mover');
  });
  it('trava nos oponentes: Ghostly Prison, Drannith, Grand Abolisher, Aura of Silence', () => {
    for (const n of ['Ghostly Prison', 'Drannith Magistrate', 'Grand Abolisher', 'Aura of Silence', 'Archangel of Tithes']) expect(m(n).trava.quem, n).toBe('oponentes');
  });
  it('trava em todos (você também sofre): Silent Arbiter, Rule of Law, Sphere, Winter Orb, Null Rod, Torpor Orb', () => {
    expect(m('Silent Arbiter').trava).toEqual({ modos: ['maxAtacantes'], quem: 'todos', tipos: [] }); expect(m('Null Rod').trava.tipos).toEqual(['Artifact']);
    for (const n of ['Rule of Law', 'Sphere of Resistance', 'Winter Orb', 'Static Orb', 'Null Rod', 'Collector Ouphe', 'Cursed Totem', 'Torpor Orb', 'Hushbringer']) expect(m(n).trava.quem, n).toBe('todos');
  });
  it('mesa amiga: Bumbleflower e Phelddagrif dão ao oponente; Nekusar e Xyris punem a compra dele', () => {
    expect(m('Ms. Bumbleflower').daOponente).toBe(true); expect(m('Phelddagrif').daOponente).toBe(true); expect(m('Sol Ring').daOponente).toBe(false);
    expect(m('Nekusar, the Mindrazer').puneCompra).toBe(true); expect(m('Xyris, the Writhing Storm').puneCompra).toBe(true); expect(m('Howling Mine').puneCompra).toBe(false);
  });
  it('trava só nos oponentes: Stranglehold, Vow of Duty', () => { for (const n of ['Stranglehold', 'Vow of Duty']) expect(m(n).trava.quem, n).toBe('oponentes'); });
  it('não é trava: Reliquary Tower (você), Folio (tira o limite), Aragorn (evasão), Topiary Stomper (ela mesma), Kopala/Terror (protegem as suas)', () => {
    for (const n of ['Reliquary Tower', 'Folio of Fancies', 'Aragorn, King of Gondor', 'Topiary Stomper', 'Kopala, Warden of Waves', 'Terror of the Peaks']) expect(m(n).trava.quem, n).toBe('');
  });
});

describe('marcas na tela (T32)', () => {
  it('Wheel of Fortune, Threaten, Null Rod em palavras; Sol Ring sem marca', () => {
    expect(nomesMarcas('Wheel of Fortune')).toEqual(['para todos: descarte, carta']);
    expect(nomesMarcas('Threaten')).toEqual(['toma até o fim do turno']);
    expect(nomesMarcas('Null Rod')).toEqual(['trava todos (você também)']);
    expect(nomesMarcas('Sol Ring')).toEqual([]);
  });
});

describe('Rulebreaker (T78)', () => {
  const R = new Set(['R']), U = ['The Unluckiest Planeswalker'];
  it('Unluckiest: Aura azul e Island entram; mágica azul que não é Aura não', () => {
    expect(montagemPermite(U, 'Curse of Echoes', false, false, 'U', R)).toBe(true);
    expect(montagemPermite(U, 'Curse of the Swine', false, false, 'U', R)).toBe(false);   // Curse of the Swine é feitiço, não Aura
    expect(montagemPermite(U, 'Island', true, true, 'U', R)).toBe(true);
    expect(montagemPermite(U, 'Counterspell', false, false, 'U', R)).toBe(false);
    expect(montagemPermite(U, 'Watery Grave', false, true, 'UB', R)).toBe(false);
  });
  it('comandante sem Rulebreaker não libera nada', () => { expect(montagemPermite(['Krenko, Mob Boss'], 'Island', true, true, 'U', R)).toBe(false); });
});
