// src/motor/fichas.ts — fichas predefinidas (CR 111.10): o banco escreve só {nome:'Treasure'}; o tipo e as habilidades vêm daqui,
// escritos a partir do texto Oracle da ficha. O que o token trouxer além do nome vale por cima (M.fichaDe em efeitos.ts).
import { M, type Ativada, type Efeito } from './nucleo';
// Toda op usada aqui tem de existir na tabela de efeitos (mesa-wraith30-13 confere): op sem manipulador = ficha muda.
const art = (sub: string, atv: Ativada[]) => ({ tipos: ['Artifact'], sub: [sub], cores: '', vm: 0, atv });
const sacE = (c: any = {}) => ({ ...c, sacrificar: 'este' });
// "exile the top card of your library. You may play that card this turn": o mesmo par cavar + jogar até o fim do turno do banco
const EXILA_TOPO_JOGA = [{ op: 'cavar', quem: 'voce', olha: 1, pega: 'tudo', para: 'exilio', resto: 'grimorio' },
  { op: 'jogar', talvez: true, em: { todos: { lembrada: true, zona: 'exilio' } }, dura: 'fimDoTurno' }] as unknown as Efeito[];
M.FICHAS = {
  Treasure: art('Treasure', [{ custo: sacE({ virar: true }), deMana: true, fx: [{ op: 'mana', prod: 'qualquer', qtd: 1 }] }]),
  Gold: art('Gold', [{ custo: sacE(), deMana: true, fx: [{ op: 'mana', prod: 'qualquer', qtd: 1 }] }]),
  Clue: art('Clue', [{ custo: sacE({ mana: { g: 2 } }), fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }]),
  Food: art('Food', [{ custo: sacE({ mana: { g: 2 }, virar: true }), fx: [{ op: 'ganharVida', quem: 'voce', qtd: 3 }] }]),
  Blood: art('Blood', [{ custo: sacE({ mana: { g: 1 }, virar: true, descartar: 1 }), fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }]),
  Powerstone: art('Powerstone', [{ custo: { virar: true }, deMana: true,
    fx: [{ op: 'mana', prod: ['C'], qtd: 1, so: { tipo: ['Artifact'], qualquerHabilidade: true } }] }]),   // "can't be spent to cast a nonartifact spell"
  Map: art('Map', [{ custo: sacE({ mana: { g: 1 }, virar: true }), vel: 'feitico', alvos: [{ f: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }],
    fx: [{ op: 'explorar', em: { alvo: 0 } }] }]),
  Junk: art('Junk', [{ custo: sacE({ virar: true }), vel: 'feitico', fx: EXILA_TOPO_JOGA }]),
  Lander: art('Lander', [{ custo: sacE({ mana: { g: 2 }, virar: true }), 
    fx: [{ op: 'buscar', f: { tipo: ['Land'], super: ['Basic'] }, para: 'campo', virada: true }, { op: 'embaralhar', quem: 'voce' }] }]),
  Shard: { tipos: ['Enchantment'], sub: ['Shard'], cores: '', vm: 0, atv: [{ custo: sacE({ mana: { g: 2 } }),
    fx: [{ op: 'videncia', quem: 'voce', qtd: 1 }, { op: 'comprar', quem: 'voce', qtd: 1 }] }] },
};
