// src/mesa/salas.ts — o que cada sala de masmorra faz, em português, para a pergunta "para qual sala seguir?"
// (reporte de 10/12: a escolha só mostrava o nome). Texto do Oracle no Scryfall, 10/12/2026.
export const SALA_TEXTO: Record<string, string> = {
  // Lost Mine of Phandelver
  'Cave Entrance': 'vidência 1',
  'Goblin Lair': 'cria uma ficha 1/1 vermelha de Goblin',
  'Mine Tunnels': 'cria um Tesouro',
  'Storeroom': 'põe um marcador +1/+1 numa criatura alvo',
  'Dark Pool': 'cada oponente perde 1 de vida e você ganha 1',
  'Fungi Cavern': 'uma criatura alvo recebe −4/−0 até o seu próximo turno',
  'Temple of Dumathoin': 'compra uma carta',
  // Dungeon of the Mad Mage
  'Yawning Portal': 'você ganha 1 de vida',
  'Dungeon Level': 'vidência 1',
  'Goblin Bazaar': 'cria um Tesouro',
  'Twisted Caverns': 'uma criatura alvo não pode atacar até o seu próximo turno',
  'Lost Level': 'vidência 2',
  'Runestone Caverns': 'exila as 2 cartas do topo do grimório; você pode jogá-las',
  "Muiral's Graveyard": 'cria duas fichas 1/1 pretas de Esqueleto',
  'Deep Mines': 'vidência 3',
  "Mad Wizard's Lair": 'compra 3 cartas e revela; pode conjurar uma delas sem pagar o custo de mana',
  // Tomb of Annihilation
  'Trapped Entry': 'cada jogador perde 1 de vida',
  'Veils of Fear': 'cada jogador perde 2 de vida, a menos que descarte uma carta',
  'Sandfall Cell': 'cada jogador perde 2 de vida, a menos que sacrifique uma criatura, um artefato ou um terreno',
  'Oubliette': 'você descarta uma carta e sacrifica uma criatura, um artefato e um terreno',
  'Cradle of the Death God': 'cria The Atropal, ficha lendária 4/4 preta com toque mortífero',
  // Undercity (só pela iniciativa)
  'Secret Entrance': 'busca um terreno básico, revela e põe na mão',
  'Forge': 'põe dois marcadores +1/+1 numa criatura alvo',
  'Lost Well': 'vidência 2',
  'Trap!': 'um jogador alvo perde 5 de vida',
  'Arena': 'incita uma criatura alvo',
  'Stash': 'cria um Tesouro',
  'Archives': 'compra uma carta',
  'Catacombs': 'cria uma ficha 4/1 preta de Esqueleto com ameaça',
  'Throne of the Dead Three': 'revela as 10 do topo; põe uma criatura delas no campo com três marcadores +1/+1 e antimagia até o seu próximo turno',
};
