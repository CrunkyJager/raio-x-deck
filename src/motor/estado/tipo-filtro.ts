// src/motor/estado/tipo-filtro.ts — o que vale na chave 'tipo' (e 'tipoTodos') de um filtro: só tipo de carta (CR 205.2a)
// e as palavras do motor (Card, Permanent, Spell, Token, escolhido). Subtipo (Vehicle, Equipment…) vai em 'sub';
// "a creature or Vehicle card" = ou [{tipo Creature}, {sub Vehicle}] (Oviya). Antes, 'Vehicle' em tipo passava calado e não batia.
import { M } from '../nucleo';

const TIPO_OK = new Set(['Artifact', 'Battle', 'Creature', 'Dungeon', 'Enchantment', 'Instant', 'Kindred', 'Land', 'Planeswalker', 'Sorcery',
  'Card', 'Permanent', 'Spell', 'Token', 'escolhido']);
M.tipoFiltroOk = (t: unknown) => t === undefined || (Array.isArray(t) && t.every(x => TIPO_OK.has(x)));
