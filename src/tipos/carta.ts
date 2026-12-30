// GERADO por `npm run tipos` a partir de banco/esquema.json — não editar à mão.

/**
 * Uma carta como o motor e os pesos enxergam. Escrita por nós a partir do texto Oracle (Scryfall, público); nada copiado de roteiro de terceiros (Forge só serve para conferir divergência). Um arquivo por carta em banco/cartas/.
 */
export interface Carta {
  /**
   * nome oficial (frente, para dupla face)
   */
  n: string;
  custo?: RxMana;
  /**
   * valor de mana
   */
  vm?: number;
  /**
   * identidade de cor (CR 903.4)
   */
  ci?: string;
  cores?: string;
  tipos: (
    'Creature' | 'Artifact' | 'Enchantment' | 'Land' | 'Planeswalker' | 'Instant' | 'Sorcery' | 'Battle' | 'Kindred'
  )[];
  super?: ('Legendary' | 'Basic' | 'Snow' | 'World')[];
  /**
   * subtipos (Goblin, Equipment, Aura, Forest, Saga, Adventure…)
   */
  sub?: string[];
  /**
   * [poder, resistência]; '*' quando definido por estática cda
   *
   * @minItems 2
   * @maxItems 2
   */
  pt?: [number | string, number | string];
  /**
   * lealdade inicial
   */
  leal?: number;
  /**
   * defesa impressa da batalha (CR 310.4b: entra com tantos marcadores de defesa)
   */
  def?: number;
  kw?: RxKw[];
  atv?: RxAtv[];
  gat?: RxGat[];
  est?: RxEst[];
  subst?: RxSubst[];
  /**
   * efeito ao resolver (mágica instantânea/feitiço)
   */
  fx?: RxFxs;
  /**
   * alvos escolhidos ao conjurar, referidos em fx por {"alvo":i}
   */
  alvos?: RxAlvo[];
  /**
   * outra face: dupla face, aventura, split, modal
   */
  faces?: RxFace[];
  /**
   * presagio: faces[0] é a mágica Omen (sub Omen): conjurada da mão como a Aventura, mas ao resolver a carta é embaralhada no grimório do dono (anulada vai ao cemitério); fundir: faces[0] é a carta fundida (meld, 712.4): Gisela → Brisela; preparar: faces[0] é a mágica de preparo (layout prepare); a criatura preparada deixa conjurar uma cópia dela do exílio
   */
  forma?: 'normal' | 'duplaFace' | 'aventura' | 'split' | 'modal' | 'flip' | 'fundir' | 'preparar' | 'presagio';
  /**
   * regra de montagem da própria carta: o deck pode ter até N cópias com este nome ("A deck can have up to nine cards named Nazgûl") ou qualquer número ('qualquer': Relentless Rats); a análise lê, o motor não usa
   */
  copias?: number | 'qualquer';
  /**
   * Rulebreaker: regra de montagem do deck que este comandante muda (a análise lê; o motor não usa)
   */
  montagem?: {
    /**
     * cartas que batem no filtro podem ter qualquer identidade de cor (Unluckiest: Aura; Seluma: Angel)
     */
    identidadeLivre?: RxFiltro;
    /**
     * cartas que batem em f podem ter até qtd cores fora da identidade, as mesmas no deck todo (Tolabow: instantânea e feitiço, 1 cor à escolha)
     */
    corExtra?: {
      f: RxFiltro;
      qtd: number;
    };
    /**
     * terreno básico de qualquer tipo
     */
    basicosLivres?: boolean;
    /**
     * qualquer terreno, de qualquer identidade (Grizzlegom)
     */
    terrenosLivres?: boolean;
    /**
     * o deck não tem número máximo de cartas (Whtz)
     */
    semMaximo?: boolean;
  };
  /**
   * frases do Oracle (texto original, em inglês) que o motor ainda não sabe fazer; o motor joga o resto e a tela avisa
   */
  falta?: string[];
  /**
   * custo adicional para conjurar (além da mana)
   */
  custoAd?: RxCustoAtv;
  /**
   * versão do formato
   */
  v: 2;
  /**
   * oracle_id do Scryfall (o mesmo para todas as edições)
   */
  id: string;
  /**
   * 8 primeiros hex do sha1 do texto Oracle usado; muda numa errata → carta volta para revisão
   */
  oracleHash: string;
  /**
   * rastreio de quem escreveu e quando
   */
  rev: {
    /**
     * quem escreveu/revisou (adepto, Felipe)
     */
    por: string;
    em: string;
    /**
     * caso de teste em banco/testes/ que cobre a carta
     */
    teste?: string;
    nota?: string;
  };
  /**
   * Equipamento/Aura: a criatura a que está anexado é cópia da carta de criatura exilada por ele (Assimilation Aegis: "for as long as this Equipment remains attached to it, that creature becomes a copy of a creature card exiled with this Equipment"); a exilada vem do op exilar com dura enquantoNoCampo (607.2a)
   */
  anexadaCopia?: 'exiladaPorEste';
  /**
   * custo adicional opcional: exila qualquer número de cartas da zona de (que batam em f) ao conjurar e cada uma paga {vale} genérico da mágica, incluindo o {X} ("As an additional cost to cast this spell, you may exile any number of blue cards from your hand. This spell costs {2} less to cast for each card exiled this way": March of Swirling Mist); o motor exila só o mínimo que fecha o custo
   */
  exilaParaPagar?: {
    de?: 'mao' | 'cemiterio';
    f?: RxFiltro;
    vale?: number;
  };
  /**
   * custo a mais para cada alvo além do primeiro (Fireball)
   */
  impostoPorAlvo?: RxMana;
  /**
   * Classe: ganhar o nível como feitiço pagando o custo (716)
   */
  niveis?: {
    /**
     * nível (2, 3…); o nível 1 é o resto da carta
     */
    n: number;
    custo: RxMana;
    est?: RxEst[];
    gat?: RxGat[];
    atv?: RxAtv[];
    /**
     * substituições ganhas no nível (Artist's Talent, Innkeeper's Talent; CR 716.2b)
     */
    subst?: RxSubst[];
  }[];
  /**
   * "cast this spell only during …" (601.3): só no passo e/ou só no turno de quem (Illusionist's Gambit: bloqueadores, oponente) · passo 'combate' = qualquer passo da fase de combate (Savage Beating: "cast only during combat on your turn")
   */
  conjurarSo?: {
    passo?:
      | 'desvirar'
      | 'manutencao'
      | 'compra'
      | 'principal1'
      | 'inicioCombate'
      | 'atacantes'
      | 'bloqueadores'
      | 'dano'
      | 'fimCombate'
      | 'principal2'
      | 'final'
      | 'combate';
    turno?: 'seu' | 'oponente';
    /**
     * só antes deste passo do turno, em qualquer turno ("Cast this spell only before the combat damage step": Berserk = 'dano'; "before attackers are declared" = 'atacantes')
     */
    antesDe?:
      | 'desvirar'
      | 'manutencao'
      | 'compra'
      | 'principal1'
      | 'inicioCombate'
      | 'atacantes'
      | 'bloqueadores'
      | 'dano'
      | 'fimCombate'
      | 'principal2'
      | 'final';
    /**
     * condição para poder conjurar ("can't be cast during your first, second, or third turns of the game": Jace Reawakened; contagem voce turnos)
     */
    se?: RxCond;
  };
  /**
   * o X anunciado não passa disto ("X can't be greater than the number of players": Open the Way)
   */
  xMax?: RxQtd;
}

/**
 * custo de mana: g = genérico, p = símbolos coloridos (W U B R G C, híbrido 'R/W', 2/W, phyrexiano 'B/P'), x = quantos X
 */
export interface RxMana {
  g?: number;
  p?: string[];
  /**
   * dobrar água (waterbend {N}): até N do genérico pode ser pago virando artefatos e criaturas seus desvirados, {1} cada
   */
  agua?: number;
  x?: number;
  /**
   * com x e xAte no pagando: o X é pago só em símbolos desta cor ("pay any amount of {R}": Leyline Tyrant)
   */
  xCor?: string;
}

/**
 * número fixo, 'X' (o X pago), ou contagem
 */
export type RxQtd =
  | number
  | ('X' | 'maoInteira' | 'tudo')
  | {
      conta: RxContagem;
      mult?: number;
      /**
       * somado depois da conta: número fixo ou outra quantidade contada (Wyll's Reversal: o dado + o maior poder entre suas criaturas)
       */
      soma?: number | RxQtd;
      /**
       * divide por N arredondando para cima (Dire Fleet Ravager: um terço da vida = 3)
       */
      divCima?: number;
      /**
       * divide por 2 (arredonda p/ baixo)
       */
      metade?: boolean;
      /**
       * subtrai outra quantidade contada antes do piso 0: "equal to the difference" (Ancient Cellarspawn: VM da mágica menos a mana gasta)
       */
      menos?: RxQtd;
      /**
       * potência: N elevado à conta ("draws 2ˣ cards", Mathemagics); vem antes de mult/soma
       */
      potDe?: number;
    }
  | {
      /**
       * N, X, 'qualquer' ou uma contagem (Kyoshi Island Plaza: até o nº de Shrines)
       */
      ate: number | 'X' | 'qualquer' | RxQtd;
    }
  | {
      /**
       * rola um dado de N lados (706); o resultado é a quantidade. O motor usa o RNG com semente; a análise usa a média (N+1)/2
       */
      dado: number;
    };

/**
 * quem (sem alvo): voce = controlador da carta; controladorDoFerido = no ev dano, quem controlava o permanente que levou o dano ("that creature's controller", Repercussion); naoEncantado = cada jogador menos o que esta Aura encanta ("each other player", Curse of Echoes); doEvento = o jogador do evento do gatilho; controlador/dono = do objeto afetado; {alvo:N} = o alvo N quando há vários; atacado = o jogador DEFENSOR: o que a criatura do evento (ev ataca) ou a afetada pela estática está atacando (Goblin Guide, Silumgar, Trailblazer's Boots); oponente = um oponente que você escolhe ao resolver (sem alvo); umJogador = "choose a player": você escolhe qualquer jogador ao resolver (Gluntch); umOutroJogador = "a second/third player": você escolhe um jogador que ainda não foi escolhido por outro efeito desta resolução; sem jogador sobrando, o efeito não faz nada (Gluntch); feridosPorEsteNome = cada oponente que levou dano de combate nesta partida de uma criatura com o nome desta (Gollum); encantado = o jogador que esta Aura encanta (encantar jogador, 303.4a: Fraying Sanity); escolhido = o jogador escolhido ao entrar (subst entra emVez escolher o jogador: Stuffy Doll); numMaior/numNaoMenor = depois do numeroSecreto, os jogadores que escolheram o maior número / os que não escolheram o menor (Wheel of Misfortune)
 */
export type RxJogador =
  | (
      | 'voce'
      | 'oponente'
      | 'cadaOponente'
      | 'cadaOutroOponente'
      | 'naoEncantado'
      | 'cadaJogador'
      | 'alvoJogador'
      | 'dono'
      | 'controlador'
      | 'doEvento'
      | 'atacado'
      | 'proximo'
      | 'cadaAtual'
      | 'atacadosPorEste'
      | 'umJogador'
      | 'umOutroJogador'
      | 'feridosPorEsteNome'
      | 'encantado'
      | 'escolhido'
      | 'atacante'
      | 'controladorDoAtual'
      | 'controladorDoAlvo'
      | 'controladorDoEvento'
      | 'controladorDoFerido'
      | 'numMaior'
      | 'numNaoMenor'
      | 'atacouVoceUltimoTurno'
    )
  | {
      alvo: number;
    };

/**
 * mini-linguagem de objetos: todos os campos se somam (E)
 */
export interface RxFiltro {
  /**
   * a própria carta
   */
  este?: boolean;
  /**
   * exceto a própria carta; 'doEvento' = exceto o objeto do evento ("each other attacking creature" que compartilha tipo com ela, Shared Animosity); 'sacrificada' = exceto as cartas sacrificadas por este efeito ("another permanent card", Rise of the Witch-king); 'equipada' = exceto a criatura a que esta carta está presa ("other commanders you control" dado pela equipada, Dancer's Chakrams)
   */
  outro?: boolean | 'doEvento' | 'sacrificada' | 'equipada';
  /**
   * algum destes tipos (Creature, Land, Permanent, Card, Spell, Token…)
   */
  tipo?: string[];
  /**
   * TODOS estes tipos ao mesmo tempo (criatura artefato: Urza, Chief Artificer); o tipo é 'algum destes'
   */
  tipoTodos?: string[];
  /**
   * nenhum destes tipos/subtipos/super (Land, Basic, Token…)
   */
  nao?: string[];
  /**
   * algum destes subtipos; 'escolhido' = tipo escolhido ao entrar
   */
  sub?: string[];
  super?: string[];
  /**
   * alvoN: o jogador do alvo N, quando há vários jogadores-alvo (Shadrix Silverquill) · encantado: o jogador que esta Aura encanta ("under enchanted player's control", Trespasser's Curse) · feridosCombatePorEste: o controlador levou dano de combate desta fonte neste turno ("whose controller was dealt combat damage by this creature this turn", Steel Hellkite)
   */
  ctrl?:
    | 'voce'
    | 'oponente'
    | 'qualquer'
    | 'alvo'
    | 'cadaAtual'
    | 'doEvento'
    | 'atacado'
    | 'encantado'
    | 'feridosCombatePorEste'
    | 'alvo0'
    | 'alvo1'
    | 'alvo2'
    | 'alvo3'
    | 'alvo4'
    | 'alvo5'
    | 'alvo6'
    | 'alvo7'
    | 'alvo8'
    | 'alvo9';
  /**
   * doCandidato: dentro da contagem de um limite (vm max): o controlador do objeto que o filtro de fora está olhando ("in its controller's graveyard", Drown in the Loch)
   */
  dono?: 'voce' | 'oponente' | 'qualquer' | 'alvo' | 'cadaAtual' | 'doEvento' | 'atacado' | 'doCandidato';
  /**
   * cor; lista = alguma destas (Goblin Anarchomancer: vermelha OU verde)
   */
  cor?: string | string[];
  /**
   * lista = em alguma destas zonas (Visions of Glory: comandante no campo ou na zona de comando)
   */
  zona?: RxZona | [RxZona, RxZona, ...RxZona[]];
  virada?: boolean;
  /**
   * 'voce': atacando você, o jogador (não planeswalker seu: Lulu) · 'encantado': atacando o jogador que esta Aura encanta (Curse of Hospitality) · 'oponente': atacando um oponente seu (o jogador, não planeswalker; Frontier Warmonger); 'maisVida': atacando o jogador com mais vida ou empatado (dethrone, Scourge of the Throne) · ouBloqueando: atacando ou bloqueando (Eiganjo)
   */
  atacando?: boolean | ('oponente' | 'maisVida' | 'ouBloqueando' | 'encantado' | 'voce');
  /**
   * a criatura que este equipamento/aura está anexado
   */
  equipada?: boolean;
  comandante?: boolean;
  ficha?: boolean;
  vm?: RxCompara;
  poder?: RxCompara;
  resist?: RxCompara;
  /**
   * voce = Aura presa a você, jogador (The Unluckiest Planeswalker); encantado = Aura presa ao jogador que esta Aura encanta (Curse of Thirst: "the number of Curses attached to them"); este = aura/equipamento anexado a esta carta; equipada = preso ao mesmo objeto que esta ("for each Aura and Equipment attached to it": Thran Power Suit, Strong Back; esta conta)
   */
  anexadoA?: 'este' | 'equipada' | 'encantado' | 'voce';
  /**
   * presa (Aura/Equipamento) a um objeto que bate no filtro ("each Aura you control that's attached to a creature": Sage's Reverie)
   */
  presaA?: RxFiltro;
  /**
   * true = é o Portador do Anel de quem o controla (701.54; "your Ring-bearer's power": One Ring to Rule Them All com ctrl voce)
   */
  portador?: boolean;
  /**
   * true = quem controla (na pilha: quem conjura) não é o dono ("a spell they don't own": Gonti, Night Minister; "creature you control but don't own"); false = é o dono
   */
  alheia?: boolean;
  /**
   * carta do topo do grimório
   */
  topo?: boolean;
  /**
   * criatura que convocou a mágica que resolve ("each creature that convoked this spell": Lethal Scheme, CR 702.51c)
   */
  convocou?: boolean;
  /**
   * objeto lembrado pelo efeito anterior da mesma resolução: as cartas moídas (moer), descartadas, compradas e reveladas ou movidas por ele ("from among the milled cards": Vorinclex, Wrenn and Realmbreaker)
   */
  lembrada?: boolean;
  /**
   * um dos objetos do lote do gatilho de grupo ("for each of them": Kambal, Profiteering Mayor)
   */
  doLote?: boolean;
  /**
   * com pelo menos uma Aura anexada (ex.: Calix); 'voce' = Aura que você controla ("enchanted by an Aura you control": Eriette, Killian)
   */
  encantada?: boolean | 'voce';
  /**
   * com pelo menos um Equipamento anexado (Cloud, Ex-SOLDIER: 'as long as it's equipped')
   */
  comEquipamento?: boolean;
  /**
   * equipada, encantada ou com marcador
   */
  modificada?: boolean;
  /**
   * permanente que entrou conjurada e com mana gasta (false: "if none of them were cast or no mana was spent to cast them", Satoru, the Infiltrator)
   */
  conjuradaComMana?: boolean;
  /**
   * foi conjurada (não só posta); com zona: conjurada DE lá ("if you cast it from your hand" = 'mao'; Cyclone Summoner, Wakening Sun's Avatar)
   */
  conjurada?: boolean | ('mao' | 'cemiterio' | 'exilio' | 'comando' | 'grimorio');
  /**
   * a própria carta também conta ("este ou outro X")
   */
  ouEste?: boolean;
  /**
   * atacante que não foi bloqueado (depois da declaração de bloqueadores; ninjutsu)
   */
  naoBloqueada?: boolean;
  /**
   * texto = tem ao menos 1 marcador deste tipo; true = tem algum marcador (Mutational Advantage)
   */
  comMarcador?: boolean | string;
  /**
   * recebeu dano deste objeto neste turno (Markov Enforcer: 'a creature dealt damage by this creature this turn dies')
   */
  feridaPorEsteNoTurno?: boolean;
  /**
   * no exílio, exilada por este objeto (op mover com comEste; 607.2a 'exiled with this': Bag of Holding)
   */
  exiladaPorEste?: boolean;
  /**
   * true = sem nenhum marcador (Damning Verdict); texto = sem marcador deste tipo (Wave Goodbye: '+1/+1')
   */
  semMarcador?: boolean | string;
  /**
   * tem estas palavras-chave
   */
  kw?: string[];
  /**
   * {f}: não tem o nome de nenhum objeto que bate em f ("with a different name than each Aura you control": Light-Paws); true = não tem o mesmo nome de outra permanente que você controla; 'criaturaOuCemiterio' = nem de outra criatura sua nem de carta de criatura no seu cemitério (Guardian Project)
   */
  nomeUnico?:
    | boolean
    | 'criaturaOuCemiterio'
    | {
        f: RxFiltro;
      };
  /**
   * true = poder MAIOR que o de cada outra criatura no campo (estritamente; Selvala, Heart of the Wilds); 'empate' = maior ou empatada no campo todo (Summon: Fenrir); 'doCtrl' = maior ou empatada entre as criaturas do mesmo controlador ('greatest power among creatures that player controls': Crackling Doom)
   */
  maiorPoder?: true | 'empate' | 'doCtrl';
  /**
   * poder maior que o poder base
   */
  poderAcimaBase?: boolean;
  /**
   * criatura com resistência maior que o poder ("creature you control with toughness greater than its power": Fecund Greenshell)
   */
  resistAcimaPoder?: boolean;
  /**
   * artefato, lendário ou Saga (Excalibur)
   */
  historico?: boolean;
  /**
   * é carta de dupla face (712.1: transformável ou modal; ficha não): "if it's a land or double-faced card" (Invasion of Pyrulea)
   */
  duplaFace?: boolean;
  /**
   * verso de carta de transformar para cima (712.8d; modal e ficha não): "other transformed permanents" (Invasion of Pyrulea)
   */
  transformada?: true;
  /**
   * o objeto entrou no campo neste turno (Motivated Pony, Ocelot Pride; ficha criada neste turno = ficha + entrouNoTurno, Idol of Oblivion)
   */
  entrouNoTurno?: boolean;
  /**
   * a carta foi para o cemitério moída neste turno (Raul, Tato Farmer, The Master)
   */
  moidaNoTurno?: boolean;
  /**
   * a criatura atacou neste turno (Riders of the Mark e mais 2)
   */
  atacouNoTurno?: boolean;
  /**
   * a criatura lutou neste turno (701.14; vale mesmo com dano 0 — Boxing Ring)
   */
  lutouNoTurno?: boolean;
  /**
   * a criatura tripulou (ou selou) a fonte neste turno: foi virada para pagar o tripular/selar dela (702.122a, 702.171b; Subterranean Schooner)
   */
  tripulouEste?: boolean;
  /**
   * nome exato da carta (Oracle, face da frente); para 'named <esta carta>' escrever o próprio nome (Ancestral Anger, Wedding Ring); 'escolhido' = o nome escolhido ao entrar (op escolher o 'carta' no subst entra: Pithing Needle; lido em afeta de naoPodeAtivar; com o 'nome' no lugar do 'carta': Curse of Silence); 'exilada' = o de uma carta exilada com esta (Extraplanar Lens)
   */
  nome?: string;
  /**
   * compartilha ao menos um tipo de criatura com: esta carta (Folk Hero, Wolf-Skull Shaman), o seu comandante (Path of Ancestry), o objeto do evento (Shared Animosity) ou alguma permanente do filtro (Descendants' Path: criatura sua)
   */
  tipoEmComum?: ('este' | 'comandante' | 'doEvento') | RxFiltro;
  /**
   * com {X} no custo de mana (Frontline Medic)
   */
  comX?: boolean;
  /**
   * compartilha ao menos uma cor com alguma permanente que bate neste filtro (Ringsight: 'a card that shares a color with a legendary creature you control')
   */
  corEmComum?: RxFiltro;
  /**
   * doEvento = o objeto do evento do gatilho, nunca ele mesmo ("another permanent you control that shares a permanent type with it", Cloudstone Curio); tem um tipo de card (CR 205.2a) em comum com este objeto ou com algum que bate no filtro (Semblance Anvil: com a carta exilada por este); "sacrificada" = a primeira permanente sacrificada por este efeito (Braids, Arisen Nightmare); {alvo:N} = os tipos que o alvo N tinha (Wild Magic Surge)
   */
  tipoCartaEmComum?:
    | 'este'
    | 'doEvento'
    | 'sacrificada'
    | {
        alvo: number;
      }
    | RxFiltro;
  /**
   * é o objeto escolhido como alvo N desta mágica/habilidade ("creatures blocking or blocked by target creature" = combateCom {ehAlvo:0}: Trial)
   */
  ehAlvo?: number;
  /**
   * não é o objeto escolhido como alvo N desta mágica/habilidade ("each other creature" depois de mirar uma: Chandra's Ignition)
   */
  naoAlvo?: number;
  /**
   * não tem este nome ("not named Tiamat")
   */
  naoNome?: string;
  /**
   * Montaria selada neste turno (702.171b)
   */
  selada?: boolean;
  /**
   * bate em ao menos um destes (junto com os outros campos): "a Human or artifact card" = ou [{sub:[Human]}, {tipo:[Artifact]}] (Boromir, Gondor's Hope)
   *
   * @minItems 2
   */
  ou?: [RxFiltro, RxFiltro, ...RxFiltro[]];
  /**
   * posta no campo por uma habilidade desta fonte (Kodama of the East Tree: 'if it wasn't put onto the battlefield with this ability')
   */
  postaPorEste?: boolean;
  /**
   * mágica/habilidade na pilha cujos alvos são todos este objeto, e ao menos um ("a spell that targets only Zada")
   */
  soMiraEste?: true;
  /**
   * mágica/habilidade na pilha cujos alvos são todos UM só objeto que bate no filtro ("a spell that targets only a single creature you control", Frontline Heroism)
   */
  soMiraUma?: RxFiltro;
  /**
   * mana gasta para conjurar esta mágica (na pilha): "if no mana was spent to cast it" = {max:0} (Boromir, Warden of the Tower)
   */
  manaGasta?: RxCompara;
  /**
   * mágica na pilha conjurada com ao menos min (padrão 1) manas vindas de Tesouro ou de criatura (Alchemist's Talent; Inga and Esika: {de:'Creature', min:3})
   */
  manaDe?: {
    de: 'Treasure' | 'Creature';
    min?: number;
  };
  /**
   * não tem nenhuma destas palavras-chave ("if it didn't have decayed": Wilhelt); com parâmetro: 'caminhadaTerreno:Island' (Stormtide: "without flying or islandwalk")
   */
  semKw?: string[];
  /**
   * mágica/habilidade na pilha com ao menos um alvo que bate neste filtro ("a spell that targets one or more creatures you control", Arcee)
   */
  miraUm?: RxFiltro;
  /**
   * soulbond (702.95): esta e a criatura pareada com ela, só enquanto pareadas ("each of those creatures": Tandem Lookout)
   */
  pareadaComEste?: true;
  /**
   * o objeto a que está preso o permanente que esta Aura encanta ("As long as enchanted permanent is an Equipment, it has 'Equipped creature gets +1/+1'": Rune of Might/Speed — a criatura equipada pelo Equipamento encantado)
   */
  comAnexo?: 'equipada';
  /**
   * bloqueando ou bloqueada por uma criatura que bate neste filtro (Sting: "as long as it's blocking or blocked by a Goblin or Orc")
   */
  combateCom?: RxFiltro;
  /**
   * nem incolor nem só da cor que o CONTROLADOR escolheu (escolher o cor quem cadaAtual no repetirCada; Selective Obliteration)
   */
  foraDaCorEscolhida?: true;
  /**
   * quantas cores tem: número exato (1 = monocolorida: Emergent Ultimatum) ou {min, max} ({min: 2} = multicolorida: Null Elemental Blast, Stonecoil); {nao: 2} = não exatamente duas
   */
  nCores?:
    | number
    | {
        min?: number;
        max?: number;
        /**
         * qualquer número de cores menos este ("that isn't exactly two colors": Invasion of Ravnica)
         */
        nao?: number;
      };
  /**
   * carta na mão comprada neste turno ("cards in your hand drawn this turn": Sylvan Library)
   */
  compradaNoTurno?: boolean;
  /**
   * o de maior valor de mana entre os do mesmo controlador que batem no resto do filtro (Soul Shatter)
   */
  maiorVm?: boolean;
  /**
   * tem habilidade ativada de mana (deMana, 605.1a): "artifact card with a mana ability" (Moonsilver Key)
   */
  comHabMana?: boolean;
  /**
   * tem o nome de uma carta exilada por esta fonte (exiladaPorEste, 607.2a): "Your opponents can't cast spells with the same name as a card exiled with Godsend"
   */
  nomeDeExilada?: true;
  /**
   * tem habilidade ativada (as de mana também, as dadas por outros e as palavras-chave ativadas: equipar, ciclar…): "nonlands with activated abilities" (artesanato da The Enigma Jewel)
   */
  comAtv?: boolean;
  /**
   * tem habilidade ativada (as de mana também, e as dadas por outros) com {T} no custo: "creature that has an activated ability with {T} in its cost" (Magewright's Stone)
   */
  comAtvVirar?: boolean;
  /**
   * valor de mana par (0 é par; Void Winnower)
   */
  vmPar?: boolean;
  /**
   * suspeita (701.60): a criatura foi suspeitada (op suspeitar) e continua no campo (Nelly Borca: "goad all suspected creatures")
   */
  suspeita?: boolean;
  /**
   * incitada (701.38): por incitar de qualquer jogador ou por Aura que incita (Puppet Master: "one or more goaded creatures")
   */
  incitada?: boolean;
  /**
   * o controlador deste objeto levou dano de combate da fonte que lê o filtro ('este') neste turno, e ela ainda é o mesmo objeto (Steel Hellkite: "whose controller was dealt combat damage by this creature this turn")
   */
  ctrlFeridoEmCombatePorEste?: true;
  /**
   * este objeto causou dano de COMBATE a você (o controlador da fonte que lê o filtro) neste turno, e ainda é o mesmo objeto (Witch-king of Angmar: "a creature of their choice that dealt combat damage to you this turn")
   */
  feriuVoceEmCombateNoTurno?: true;
  /**
   * este objeto causou dano a você (o controlador da fonte que lê o filtro) neste turno, e ainda é o mesmo objeto (Spear of Heliod: "target creature that dealt damage to you this turn")
   */
  feriuVoceNoTurno?: true;
  /**
   * virada para pagar o selar desta Montaria neste turno e ainda o mesmo objeto (702.171c; The Gitrog, Ravenous Ride: "a creature that saddled it this turn")
   */
  selouEste?: true;
  /**
   * é alvo da mágica/habilidade do evento (conjura, ativa) e ainda o mesmo objeto (Orvar: "create a token that's a copy of one of those permanents")
   */
  miradoPeloEvento?: true;
  /**
   * é (true) ou não é (false) o objeto que esta permanente escolheu (op escolherObjeto) e ainda o mesmo objeto (Zenos yae Galvus: "creatures other than Zenos and the chosen creature"; "when the chosen creature leaves")
   */
  escolhidoPorEste?: boolean;
  /**
   * só no 'so' da mana: também paga habilidades ativadas de quem bate no filtro ("…to cast creature spells or activate abilities of creatures": Castle Garenbrig)
   */
  ouHabilidade?: true;
  /**
   * só no 'so' da mana: paga habilidade ativada de QUALQUER fonte; o filtro vale só para mágica ("This mana can't be spent to cast nonartifact spells": Karn, Legacy Reforged)
   */
  qualquerHabilidade?: true;
  /**
   * só no 'so' da mana: SÓ paga habilidade ativada (não mágica); com outras chaves, a habilidade de quem bate no filtro ("Spend this mana only to activate abilities": The Enigma Jewel)
   */
  habilidade?: true;
  /**
   * tem o mesmo nome do objeto escolhido como alvo N ("and all other permanents with the same name as that permanent": Maelstrom Pulse); virada para baixo não tem nome
   */
  nomeDoAlvo?: number;
  /**
   * com exiladaPorEste: a carta foi exilada com a fonte neste turno (Maralen, Fae Ascendant: "cards exiled with Maralen this turn")
   */
  exiladaNoTurno?: boolean;
  /**
   * a carta está no cemitério e foi posta lá neste turno, de qualquer zona (Abyssal Harvester: "creature card from a graveyard that was put there this turn")
   */
  aoCemiterioNoTurno?: boolean;
}

export interface RxCompara {
  min?: RxQtd;
  max?: RxQtd;
  igual?: RxQtd;
}

export type RxZona =
  'campo' | 'mao' | 'grimorio' | 'cemiterio' | 'exilio' | 'pilha' | 'comando' | 'foraDoJogo' | 'qualquer';

export interface RxAlvo {
  /**
   * filtro ou: qualquerAlvo | jogador | oponente | magica | habilidade (ativada ou desencadeada na pilha: Tishana's Tidebinder)
   */
  f: RxFiltro | ('qualquerAlvo' | 'jogador' | 'oponente' | 'magica' | 'habilidade' | 'magicaOuHab');
  /**
   * mínimo de alvos (padrão 1); 'X' = exatamente X ("return X target cards", Shigeki): o X escolhido não passa do número de alvos possíveis; 'max' = exatamente o max contado ("choose any target, then another target for each time this spell was kicked", Comet Storm: max {conta kicker, soma 1})
   */
  min?: number | 'X' | 'max';
  /**
   * N, 'qualquer' ou uma contagem ("up to X targets", X = as não-terreno moídas: The Wise Mothman)
   */
  max?: number | 'qualquer' | RxQtd;
  /**
   * true = quem conjura divide; 'igual' = dividido igualmente, arredondado para baixo (Fireball)
   */
  dividir?: boolean | 'igual';
  /**
   * alvo pode ser também um jogador (f OU jog)
   */
  jog?: 'jogador' | 'oponente';
  /**
   * alvo só existe se o modo N (fx modal) for escolhido
   */
  modo?: number;
  /**
   * um alvo para cada jogador (até 1 de cada; permanente = de quem controla, carta fora do campo = do dono): Afterlife from the Loam
   */
  porJogador?: boolean;
  /**
   * um alvo para cada oponente (até 1 de cada)
   */
  porOponente?: boolean;
  /**
   * "and that opponent chooses target creature": quem escolhe este alvo é o controlador do escolhido no alvo N (o dono, se for carta fora do campo); sem alvo N, o controlador da fonte (Mogg Assassin)
   */
  escolheCtrlDe?: number;
  /**
   * "any target of an opponent's choice": quem escolhe o alvo é um oponente, não o controlador (Karplusan Minotaur)
   */
  escolheOponente?: boolean;
  /**
   * "with total mana value N or less": a soma do valor de mana dos escolhidos neste alvo não passa de N (Rampaging Yao Guai; CR 601.2c)
   */
  vmTotal?: RxQtd;
  /**
   * "another target": não pode ser o escolhido no alvo N (lista: em nenhum deles; "each mode must target a different player", Shadrix Silverquill)
   */
  diferenteDe?: number | number[];
  /**
   * "with different controllers": cada alvo escolhido tem um controlador diferente (Blade Beam)
   */
  ctrlDiferentes?: true;
  /**
   * o alvo só existe com (ou sem) chute/presente; 'instead' com alvo diferente vira dois alvos, um de cada opção (Tear Asunder, Long River's Pull, Wear Down)
   */
  opcao?: 'chute' | 'semChute' | 'presente' | 'semPresente';
  /**
   * o alvo pode bater este outro filtro em vez do f (Sink into Stupor: magia de oponente na pilha OU permanente não-terreno dele)
   */
  ou?: RxFiltro;
  /**
   * o alvo também pode estar nesta zona, com o mesmo filtro (Angel of Serenity: criatura no campo e/ou carta de criatura num cemitério)
   */
  ouZona?: RxZona;
  /**
   * f 'habilidade': "ability you control from an enchantment source" (Weaver of Harmony); com f filtro de mágica, o alvo também pode ser a habilidade que bate isto (Spider-Sense: "instant spell, sorcery spell, or triggered ability")
   */
  hab?: {
    /**
     * quem controla a habilidade na pilha
     */
    ctrl?: 'voce' | 'oponente';
    tipo?: 'ativada' | 'desencadeada';
    /**
     * a fonte da habilidade (saiu de zona: só o tipo impresso)
     */
    fonte?: RxFiltro;
  };
  /**
   * alvo jogador: só quem levou dano de combate desta fonte neste turno ("target player who was dealt combat damage by Hope of Ghirapur this turn")
   */
  feridoPor?: 'este';
  /**
   * 'este': não a própria fonte ("any other target": Phyrexian Vindicator) · 'doEvento' (alvo jogador/oponente de gatilho): não o jogador do evento ("choose another target player": The Lord of Pain) · "any other target" numa Aura/Equipamento: o alvo não pode ser a criatura/permanente preso a esta (Pain for All) · 'encantado' (alvo jogador/oponente): não o jogador que esta Aura encanta ("target players other than that player": Curse of Surveillance)
   */
  exceto?: 'equipada' | 'encantado' | 'doEvento' | 'este';
  /**
   * magicaOuHab: só mágica/habilidade com um alvo só ("with a single target": Redirect Lightning, Bolt Bend; 115.7) · vale também com f filtro de mágica na pilha (Hydroelectric Specimen: instantânea/feitiço com um alvo só) · 'permOuJog': e esse alvo é um permanente ou jogador ("targets only a single permanent or player": Chef's Kiss)
   */
  umAlvo?: true | 'permOuJog';
  /**
   * "that each have a different mana value" (Agadeem's Awakening, 601.2c): cada alvo do grupo com VM diferente
   */
  vmDiferentes?: true;
  /**
   * "from a single graveyard" / "controlled by the same player": todos os alvos do grupo são do mesmo jogador (permanente = de quem controla, carta fora do campo = do dono; Unlicensed Hearse)
   */
  mesmoJogador?: true;
  /**
   * magicaOuHab: só a que mira você (voce) ou um objeto que bate em f (Siren Stormtamer); algum: a que tem um ou mais alvos, quaisquer ("target spell or ability with one or more targets", Wyll's Reversal)
   */
  mira?: {
    voce?: boolean;
    f?: RxFiltro;
    algum?: true;
  };
  /**
   * restrição de alvo que só vale quando a condição se NÃO vale ao escolher (601.2c, depois do custo em 601.2b): o alvo também tem que bater em f (com naoBate: não pode bater). Cleave (702.148): os colchetes saem só com o custo alternativo (Wash Away: "Counter target spell [that wasn't cast from its owner's hand]" = seNao {se: {conjuradaCom: alternativo}, f: {conjurada: mao}, naoBate: true})
   */
  seNao?: {
    se: RxCond;
    f: RxFiltro;
    /**
     * o alvo NÃO pode bater em f
     */
    naoBate?: true;
  };
  /**
   * magicaOuHab: se o alvo for mágica (não habilidade), tem que bater com este filtro ("target instant spell, sorcery spell, activated ability, or triggered ability": Return the Favor)
   */
  seMagica?: RxFiltro;
  /**
   * "two target creatures … that share a creature type" (Secret Tunnel): os alvos do grupo dividem ao menos um tipo de criatura
   */
  dividemTipo?: true;
  /**
   * este alvo é do mesmo jogador do escolhido no alvo N (permanente = de quem controla, carta fora do campo = do dono), na escolha e ao resolver: "target artifact card in the graveyard of the player who controls target artifact" (Goblin Welder; 608.2b: o controlador mudou → ilegal)
   */
  doJogadorDe?: number;
  /**
   * "if both targets are still legal": ao resolver, se este ou o alvo N ficou ilegal, os dois ficam (nada acontece com nenhum; Goblin Welder)
   */
  juntoDe?: number;
}

/**
 * sobre o que o efeito age: alvo escolhido (índice em 'alvos'), todos que batem no filtro, ou referência; danificado = no gatilho de dano, a permanente que levou o dano (Ghyrson Starn)
 */
export type RxObjeto =
  | {
      alvo: number;
    }
  | {
      todos: RxFiltro;
    }
  | {
      um: RxFiltro;
    }
  | (
      | 'este'
      | 'equipada'
      | 'doEvento'
      | 'criadas'
      | 'escolhida'
      | 'anterior'
      | 'cadaAtual'
      | 'descartadaCusto'
      | 'sacrificada'
      | 'danificado'
      | 'desanexado'
    );

/**
 * custo de habilidade ativada / custo adicional / 'a menos que pague'
 */
export interface RxCustoAtv {
  /**
   * escolha entre custos: paga UM destes (Demand Answers: sacrificar um artefato OU descartar uma carta); só em custoAd; o resto do objeto vale para todas
   *
   * @minItems 2
   */
  ou?: [RxCustoAtv, RxCustoAtv, ...RxCustoAtv[]];
  mana?: RxMana;
  virar?: boolean;
  desvirar?: boolean;
  virarOutros?: {
    f?: RxFiltro;
    qtd?: number | 'X';
    /**
     * "Tap N untapped X you control" sem "other": a própria permanente pode ser uma das viradas
     */
    comEste?: true;
  };
  sacrificar?:
    | 'este'
    | {
        f?: RxFiltro;
        /**
         * 'X' = "Sacrifice X …": o X é anunciado ao ativar (602.2b) e vale no efeito/alvos (Ruthless Technomancer)
         */
        qtd?: number | 'X';
        /**
         * qtd 'X': o menor X ("X can't be 0" = 1)
         */
        xMin?: number;
        /**
         * qtd 'X' no custoAd: o maior X (casualty N = sacrificar até 1 criatura de poder N+, 702.153a: Cut Your Losses)
         */
        xMax?: number;
        /**
         * uma permanente para cada filtro, todas diferentes (Jarad: 'Sacrifice a Swamp and a Forest'); no lugar de f/qtd
         */
        e?: RxFiltro[];
        /**
         * "Sacrifice all … you control" como custo: todas as que batem em f, sem escolha; pode ser zero (Tomb of Urami: 'Sacrifice all lands you control')
         */
        todos?: boolean;
        /**
         * sacrifica também esta (Glass-Cast Heart: 'Sacrifice this artifact and thirteen Blood tokens')
         */
        comEste?: boolean;
        /**
         * cada permanente sacrificado com um nome diferente (Transmutation Font: 'Sacrifice three artifact tokens with different names')
         */
        nomesDiferentes?: true;
        /**
         * outro grupo sacrificado junto, com objetos diferentes (Jarad: 'Sacrifice a Swamp and a Forest')
         */
        tambem?: {
          f?: RxFiltro;
          qtd?: number;
        };
      };
  /**
   * descartar N cartas; 'X' = "Discard X cards": o X é anunciado ao ativar, de 0 ao tamanho da mão (Gix, Yawgmoth Praetor; CR 602.2b → 601.2b)
   */
  descartar?: number | 'X';
  revelar?: {
    f?: RxFiltro;
    /**
     * contemplar (behold): escolher uma permanente SUA que bate no f também paga, além de revelar da mão (Theorist's Sanctum: "you may behold a Jace")
     */
    ouControla?: true;
    qtd?: number;
  };
  exilarEste?: boolean;
  /**
   * descartar esta carta como custo (canalizar, Trumpeting Carnosaur): a habilidade é ativada da mão
   */
  descartarEste?: boolean;
  /**
   * descartar a mão inteira como custo (Lion's Eye Diamond); em habilidade de mana, só com prioridade (não paga mágica sendo conjurada)
   */
  descartarMao?: true;
  /**
   * vida paga; contagem vale no momento de pagar (Bolas's Citadel: vmDoEvento)
   */
  vida?: number | 'X' | RxQtd;
  /**
   * só no aMenosQue: quem impede escolhe levar N de dano desta fonte ("unless that creature's controller has this creature deal 2 damage to them", Dwarven Scorcher)
   */
  dano?: number;
  /**
   * exilar como custo: só a zona (1 carta qualquer) ou {zona, f, qtd} (Drivnod: 3 criaturas do cemitério)
   */
  exilarDe?:
    | RxZona
    | {
        /**
         * sem qtd: exila min ou mais, quem paga escolhe quantas ("Craft with one or more" = 1, "four or more" = 4; 702.167a). As exiladas ficam ligadas à face que volta (filtro exiladaPorEste; kw de 'exiladas')
         */
        min?: number;
        /**
         * com zona cemiterio: serve também um permanente seu do campo que bata em f ("exile a creature you control or a creature card from your graveyard", artesanato 702.167: Tithing Blade)
         */
        comCampo?: true;
        zona: RxZona;
        f?: RxFiltro;
        qtd?: number | RxQtd;
      };
  tirarMarcador?: {
    tipo?: string;
    qtd?: number;
    /**
     * "remove one or more": quem ativa escolhe quantos (≥ qtd); o número vai em {conta:{de:'custo',o:'marcadores'}} (Arcee)
     */
    umOuMais?: boolean;
  };
  /**
   * pagar N {E}: tirar N marcadores de energia de você (CR 107.14; Salvation Colossus); 'X' = "Pay X {E}", o X é anunciado ao ativar (Chthonian Nightmare); em aMenosQue/pagando também quantidade contada ("unless you pay {E} equal to its mana value": Volatile Stormdrake) e N ("unless you pay {E}{E}": Rush of Inspiration)
   */
  energia?: number | 'X' | RxQtd;
  /**
   * pôr marcador neste como custo (Devoted Druid: -1/-1)
   */
  porMarcador?: {
    tipo?: string;
    qtd?: number;
  };
  /**
   * devolver à mão do dono como custo: 'este' (Shigeki) ou {f, qtd} uma permanente sua que bate no filtro (Master Transmuter, Mina and Denn)
   */
  devolver?:
    | 'este'
    | {
        f?: RxFiltro;
        qtd?: number;
      };
  /**
   * pôr esta no fundo do grimório do dono como custo (Timestream Navigator)
   */
  fundoEste?: boolean;
  /**
   * desvirar N permanentes viradas suas que batem em f (Halo Fountain: 'Untap two tapped creatures you control')
   */
  desvirarOutros?: {
    f?: RxFiltro;
    qtd?: number;
  };
  /**
   * exercer (CR 701.43a): a fonte não desvira no próximo passo de desvirar do controlador
   */
  exercer?: boolean;
  /**
   * desanexar desta fonte um anexo que bate em f, como custo; o anexo fica no campo (Captain America, First Avenger: 'Unattach an Equipment from Captain America'). O escolhido vale em {conta:{de:'desanexadas',o:'vm'}}. 'este' = solta a própria fonte ('Unattach this Equipment': Sunforger)
   */
  desanexar?:
    | 'este'
    | {
        f?: RxFiltro;
      };
  /**
   * com descartar: só cartas que batem neste filtro ("Discard a creature card": Tortured Existence)
   */
  descartarF?: RxFiltro;
  /**
   * "Mill N cards" como custo (Millikin): sem N no grimório não ativa
   */
  moer?: number;
  /**
   * "Remove three counters from among other artifacts, creatures, and planeswalkers you control" (Tekuthal): qtd marcadores de qualquer tipo, somados entre as suas permanentes que batem em f; quem ativa escolhe um a um (pilha/tirar-marcadores.ts)
   */
  tirarMarcadores?: {
    f?: RxFiltro;
    qtd: number;
    /**
     * só marcadores deste tipo ("Remove two +1/+1 counters from among artifacts you control", Iron Spider); sem ele, qualquer tipo
     */
    tipoMarc?: string;
  };
}

/**
 * proximoTurnoDele (efeitoTemporario com quem alvoJogador): só começa no próximo turno do jogador alvo e acaba no fim dele ("during target player's next turn", Gideon Jura, Rowan Kenrith). ateOutra (jogar): até esta mesma fonte exilar outra carta com este efeito ("until you exile another card with this artifact", Unstable Amulet). enquantoExilado (modificar com habil): a habilidade ganha vale enquanto ESTA carta seguir no exílio ("until [this] is cast from exile", Emrakul, the Exigent Doom: exilada como custo da mão). enquantoMarcador (animar com tipoMarc): enquanto o objeto tiver um marcador desse tipo ("for as long as that creature has a shadow counter on it", Minas Morgul)
 */
export type RxDura =
  | 'fimDoTurno'
  | 'proximoTurnoSeu'
  | 'proximoFinalSeu'
  | 'enquantoAnexado'
  | 'enquantoNoCampo'
  | 'enquantoMarcador'
  | 'enquantoExilado'
  | 'ateOutra'
  | 'sempre'
  | 'fimProximoTurnoSeu'
  | 'proximoTurnoDele';

export type RxFxs = RxFx[];

/**
 * um efeito. Campos comuns: talvez (o jogador pode escolher não fazer), quem (jogador que faz/recebe), em (objeto afetado), qtd, se (condição), aMenosQue (outro jogador paga para impedir)
 */
export interface RxFx {
  /**
   * recomecarJogo: as cartas exiladas por esta fonte ficam fora do jogo novo; as não-Aura de permanente entram no campo de quem a controlava (Karn Liberated, 727.2)
   */
  devolveExiladas?: true;
  /**
   * escolherJogador: "choose an opponent" (oponente) ou "choose a player" (jogador), sem mirar (115.10a); guardado na fonte, lido por jog 'escolhido' no gatilho (Shinryu)
   */
  jog?: 'oponente' | 'jogador';
  /**
   * mudarAtacado (em {alvo: N}, a criatura atacante): quem resolve pode reescolher qual jogador ou permanente ela ataca, entre o que o controlador dela poderia atacar (Misleading Signpost); trocarTopo (qtd N): olha as N do topo; quantas vezes quiser, paga 1 de vida, põe as N no fundo e olha as N seguintes; depois embaralha e devolve as últimas N ao topo em qualquer ordem (Lim-Dûl's Vault); preparar (em: 'este'): esta criatura fica preparada (forma preparar: Grave Researcher, Emeritus of Woe); fundir: exila esta e uma permanente que bate em f (sua, de que você é dono) e põe no campo a carta fundida (faces[0], forma fundir); virada/atacando valem para ela (Mishra); monstruosidade: se esta (em, padrão 'este') não é monstruosa, põe qtd marcadores +1/+1 e ela fica monstruosa (CR 701.37); gat ev monstruosa = 'when it becomes monstrous'; olharMao: quem olha a mão de quem (quem = o jogador olhado; só informação, vai ao log); olharTopo: você olha as qtd (padrão 1) do topo do grimório de quem (só informação, vai ao log: Mishra's Bauble); aproveitar: esta permanente fica aproveitada (harness; o ∞ lê se {palavra:'solved'}); resolverCaso: este Caso fica resolvido (719.3; o 'Solved —' lê se {palavra:'solved'}); selar: esta Montaria fica selada até o fim do turno (702.171; a kw selar já dá a habilidade); tirarDoCombate: em deixa de atacar/bloquear (506.4) | fundir: exila esta e uma permanente que bate em f (sua, de que você é dono) e põe no campo a carta fundida (faces[0], forma fundir); virada/atacando valem para ela (Mishra); olharMao: quem olha a mão de quem (quem = o jogador olhado; só informação, vai ao log) | tirarDoCombate põe as que saíram em 'anterior'; vidaVira: a vida de quem vira qtd (119.5: ganha ou perde a diferença); semDanoCombate: em não causa dano de combate neste combate (Master of Cruelties); escolherBloqueios: quem resolve declara os bloqueios dos defensores neste combate, quais bloqueiam e como, sem obrigar ninguém (Odric, Master Tactician, 509.1) · manifestar (701.40a): a carta do topo do grimório de quem entra virada para baixo como criatura 2/2 (qtd = quantas; Reality Shift: quem 'controlador' com em alvo; de 'mao': qtd escolhidas na mão de cada um, resultado = quantas ao todo, Kozilek, the Broken Reality) · pilhasTopo {olha, para 'mao', resto 'cemiterio'}: revela o topo; um oponente separa em duas pilhas; você fica com uma, a outra vai ao cemitério (Fact or Fiction) · perderAMenosQue {quem, qtd, vezes, descartar, sacrificar: filtro}: repete 'vezes' vezes: cada um perde qtd a menos que descarte uma carta ou sacrifique uma permanente que bate (Torment of Hailfire) · repetirTalvez {fx}: faz os efeitos e pergunta se repete, quantas vezes quiser ("You may repeat this process any number of times": Ad Nauseam); com enquanto (condição, ex. {pagou: true}) não pergunta: repete enquanto ela valer depois de cada passo ("If you do, draw a card and repeat this process": Cultivator Colossus)
   */
  op:
    | 'mana'
    | 'comprar'
    | 'tornarDia'
    | 'tornarNoite'
    | 'recomecarJogo'
    | 'descartar'
    | 'moer'
    | 'videncia'
    | 'cavar'
    | 'revelarTopo'
    | 'mover'
    | 'buscar'
    | 'embaralhar'
    | 'ficha'
    | 'copiarPermanente'
    | 'copiarMagica'
    | 'dobrarX'
    | 'trocarAlvos'
    | 'duasPilhas'
    | 'limitarBloqueio'
    | 'trocarTexto'
    | 'dano'
    | 'destruir'
    | 'sacrificar'
    | 'anular'
    | 'exilar'
    | 'ganharVida'
    | 'perderVida'
    | 'virar'
    | 'desvirar'
    | 'marcador'
    | 'proliferar'
    | 'dobrarMarcadores'
    | 'lealdadeExtra'
    | 'modificar'
    | 'animar'
    | 'ganharControle'
    | 'anexar'
    | 'desanexar'
    | 'fasear'
    | 'transformar'
    | 'efeitoTemporario'
    | 'gatilhoAtrasado'
    | 'reflexo'
    | 'escolher'
    | 'modal'
    | 'repetirCada'
    | 'jogar'
    | 'faseExtra'
    | 'dobrarReserva'
    | 'turnoExtra'
    | 'pularTurno'
    | 'controlarTurno'
    | 'ganharJogo'
    | 'perderJogo'
    | 'regenerar'
    | 'trocarPR'
    | 'virarMonarca'
    | 'descobrir'
    | 'vigiar'
    | 'lutar'
    | 'mentorou'
    | 'moverMarcador'
    | 'tentarAnel'
    | 'explorar'
    | 'amassar'
    | 'fortalecer'
    | 'incubar'
    | 'adaptar'
    | 'proximaAdaptacaoLivre'
    | 'popular'
    | 'incitar'
    | 'prevenirDeFonte'
    | 'prevenirProximo'
    | 'suspeitar'
    | 'escolherObjeto'
    | 'escolherJogador'
    | 'fundir'
    | 'tomarIniciativa'
    | 'aventurar'
    | 'monstruosidade'
    | 'olharMao'
    | 'olharTopo'
    | 'resolverCaso'
    | 'aproveitar'
    | 'selar'
    | 'tirarDoCombate'
    | 'vidaVira'
    | 'semDanoCombate'
    | 'escolherBloqueios'
    | 'copiarHabilidade'
    | 'parear'
    | 'exilarTopoAte'
    | 'oponenteDevolve'
    | 'reordenarTopo'
    | 'trocarTopo'
    | 'trocarMaoTopo'
    | 'manifestar'
    | 'virarParaCima'
    | 'pilhasTopo'
    | 'votar'
    | 'escolherOpcao'
    | 'terminarTurno'
    | 'rolarDado'
    | 'apostaDano'
    | 'jogoDoCaos'
    | 'numeroSecreto'
    | 'trocarCaixa'
    | 'perderAMenosQue'
    | 'repetirTalvez'
    | 'exilarAtePegar'
    | 'preparar'
    | 'mudarAtacado';
  /**
   * repetirTalvez com enquanto: além da condição, pergunta se repete ("if you roll 15 or higher… you may roll again", Delina, Wild Mage)
   */
  perguntaTambem?: boolean;
  /**
   * repetirTalvez: no fim, criadas = as fichas criadas em todas as voltas ("exile those tokens", Delina, Wild Mage)
   */
  juntaCriadas?: boolean;
  /**
   * repetirTalvez: repete sem perguntar enquanto a condição valer depois de cada passo ("If you do, … repeat this process": Cultivator Colossus)
   */
  enquanto?: RxCond;
  /**
   * "may": quem decide é o jogador de quem quando ele é um só ('controlador', 'alvoJogador', 'dono': "its controller may search", Path to Exile); decide 'voce' = você decide por ele ("you may have target opponent lose 1 life", Disciple of the Vault)
   */
  talvez?: boolean;
  /**
   * cavar com 'oponente': um oponente escolhe qual carta você pega (Karn, Scion of Urza); cavar com 'controlador': quem controla o objeto do evento (no dano, a fonte) olha e pega (Gonti, Night Minister). talvez: quem decide; 'voce' = você decide por ele; 'ativo' = o jogador do turno ("the player whose turn it is may end the turn", Obeka); 'alvoJogador' = o jogador alvo decide pelo seu efeito ("target opponent may have you draw three cards", Combustible Gearhulk); 'controladorDoAlvo' = quem controla o objeto alvo 0 decide ("that creature's controller may have this artifact deal 1 damage to it", Requiem Monolith); buscar com quem cadaJogador e decide 'voce': você procura no grimório de cada jogador ("For each player, search that player's library for a nonland card", Jace, Architect of Thought)
   */
  decide?: 'voce' | 'alvoJogador' | 'ativo' | 'oponente' | 'controladorDoAlvo' | 'controlador';
  /**
   * quem faz · jogar (com dura): 'controlador' = quem controla o objeto do evento ganha a permissão ("that creature's controller may play that card": Curse of Hospitality); 'dono' = o dono de cada carta (airbend)
   */
  quem?: RxJogador;
  em?: RxObjeto;
  qtd?: RxQtd;
  se?: RxCond;
  aMenosQue?: {
    quem: RxJogador;
    custo: RxCustoAtv;
  };
  /**
   * mana: cores produzidas; 'qualquer', 'comandante' (identidade), ou lista de opções; 'deSeusTerrenos' = um tipo que um terreno seu poderia produzir (Incubation Druid); 'cadaCorSuas' = uma de cada cor entre as permanentes que você controla (Faeburrow Elder); 'doTerreno' (gatilho viraParaMana) = um tipo que aquele terreno produziu (Mirari's Wake); {coresEntre: filtro} = uma cor entre as das permanentes do filtro (Mox Amber)
   */
  prod?:
    | {
        coresEntre: RxFiltro;
      }
    | ('qualquer' | 'comandante' | 'refletida' | 'escolhida' | 'deSeusTerrenos' | 'cadaCorSuas' | 'doTerreno')
    | string[]
    | {
        cadaCor: RxFiltro;
      }
    | {
        poderiaProduzir: RxFiltro;
        soCores?: true;
      };
  /**
   * mana do gatilho viraParaMana: só soma se aquela fonte já produziu essa cor (Caged Sun: 'mana of the chosen color'; Forsaken Monument: 'tap a permanent for {C}')
   */
  seProd?: boolean;
  de?: RxZona;
  para?: RxZona | ('topo' | 'fundo');
  /**
   * buscar/cavar/escolher: o que pode ser pego
   */
  f?: RxFiltro;
  /**
   * mover para o campo: entra virada; com filtro, só as cartas que batem (Summoner's Grimoire)
   */
  virada?: boolean | RxFiltro;
  /**
   * entra atacando (508.4); no mover, com filtro, só as cartas que batem ("if it's an enchantment card, it enters tapped and attacking", Summoner's Grimoire)
   */
  atacando?: boolean | RxFiltro;
  revelar?: boolean;
  /**
   * trocarTexto: o tipo de criatura que entra no lugar do escolhido em todo o texto e linha de tipo do afetado (New Blood: 'replacing all instances of one creature type with Vampire', CR 612.1/612.2)
   */
  novoTipo?: string;
  sobControle?: RxJogador;
  /**
   * sacrificar com em: quem controla o objeto o sacrifica ('that player sacrifices the artifact': Goblin Welder, CR 701.21a)
   */
  doCtrl?: true;
  /**
   * mover para o grimório: embaixo; "dono" = o dono escolhe topo ou fundo ("its owner puts it on the top or bottom", Moonsnare Prototype)
   */
  fundo?: boolean | 'dono';
  olha?: RxQtd;
  pega?: RxQtd;
  /**
   * cavar com pega 1: a carta que bate em f é sorteada, ninguém escolhe ("Put a random creature card from among them onto the battlefield", Getaway Barrel)
   */
  pegaAoAcaso?: boolean;
  resto?: RxZona;
  /**
   * cavar: cada carta do resto vai para `resto` ou, se você quiser, para esta zona ("If you don't put the card into your hand, you may put it into your graveyard": Gathering Stone; "fundo" com resto grimorio = pôr no fundo do grimório: Lurking Predators)
   */
  restoOu?: RxZona | 'fundo';
  /**
   * buscar com divisão (Cultivate: 1 no campo virado, 1 na mão); também no cavar (Expressive Iteration: 1 na mão, 1 no fundo, 1 no exílio jogável)
   */
  destinos?: {
    para?: RxZona;
    qtd?: number;
    virada?: boolean;
  }[];
  token?: RxToken;
  /**
   * marcador: +1/+1, -1/-1, loyalty, charge…; 'todos' (só com tirar) = todos os marcadores do objeto ("remove all counters from target permanent", Marchesa); 'escolhido' (op marcador) = um tipo que o objeto já tem, à escolha ("choose a counter on target permanent", Ichormoon Gauntlet); 'quaisquer' (só com tirar) = até qtd marcadores de qualquer tipo, um a um à escolha ("remove up to three counters from target permanent", Glissa Sunslayer)
   */
  tipoMarc?: string;
  p?: RxQtd;
  r?: RxQtd;
  kw?: RxKw[];
  dura?: RxDura;
  /**
   * efeitoTemporario: estáticas que valem pela duração
   */
  est?: RxEst[];
  subst?: RxSubst[];
  /**
   * gatilhoAtrasado e reflexo: quantia fixada ao criar o gatilho (608.2h; reflexo: "where X is the number of creatures tapped this way", Teferi Akosa of Zhalfir), lida nos efeitos dele como {conta:{de:'X'}} (Nine-Lives Familiar: "with one fewer revival counter" = marcadores do evento menos 1)
   */
  x?: RxQtd;
  /**
   * gatilhoAtrasado; reflexo (CR 603.12): o gatilho "quando você fizer isso" (ev reflexo, com alvos/fx), que vai à pilha logo depois
   */
  quando?: RxGat;
  /**
   * escolher: o quê; jogador/oponente ao entrar = "As this enters, choose a player / an opponent" (o.escolha.jog, lido por quem 'escolhido' e gatilho jog 'escolhido': Stuffy Doll); tipoCarta = um tipo de card, ao entrar (subst emVez; opções em 'tipos', padrão artefato/criatura/encantamento/instantânea/feitiço: Cloud Key), lido no filtro tipo ['escolhido']; tipoTerreno = "choose a basic land type" ao entrar (opções em 'tipos', padrão os 5 básicos), lido no sub ['escolhido'] da estática continuo afeta 'este', que dá a mana intrínseca (305.6: Multiversal Passage)
   */
  o?:
    | 'tipoCriatura'
    | 'tipoTerreno'
    | 'cor'
    | 'jogador'
    | 'numero'
    | 'carta'
    | 'modo'
    | 'tipo'
    | 'tipoCarta'
    | 'nome'
    | 'direcao'
    | 'oponente';
  escolhe?: {
    min?: number;
    max?: number;
    /**
     * {P} de cada modo, na ordem (Season of the Burrow; CR 700.2h): escolhe até maxPontos no total
     */
    pontos?: number[];
    /**
     * "choose up to N {P} worth of modes"
     */
    maxPontos?: number;
    /**
     * modos (sem alvo) que podem ser escolhidos mais de uma vez; modo COM alvo que repete vai escrito de novo na lista, com alvo próprio
     */
    repete?: number[];
    /**
     * só modos que esta fonte ainda não escolheu neste turno (Monument to Endurance)
     */
    naoRepeteNoTurno?: boolean;
    /**
     * só modos que esta permanente ainda não escolheu desde que entrou (Silent Hallcreeper: "choose one that hasn't been chosen"); sem modo livre, nada
     */
    naoRepete?: boolean;
    /**
     * custo a mais de cada modo escolhido, na ordem dos modos (Tiered: Cloud's Limit Break; Spree) — CR 601.2f
     */
    custoModos?: RxMana[];
    /**
     * Escalate—Tap an untapped creature you control: vira uma criatura sua por modo além do primeiro (CR 702.120a; Collective Effort)
     */
    escalarVirar?: true;
    /**
     * Escalate: este custo a mais por modo escolhido além do primeiro (CR 702.120a; Collective Resistance)
     */
    escalar?: RxMana;
    maxSe?: {
      se?: RxCond;
      max?: number;
    };
    /**
     * com chute, escolha até isto ("If this spell was kicked, choose any number instead": Inscription of Abundance); escolher mais que max obriga o chute
     */
    maxComChute?: number;
    /**
     * os modos somam EXATAMENTE maxPontos ("modes that total exactly 4", Pick Your Poison)
     */
    exatoPontos?: boolean;
  };
  modos?: RxFxs[];
  cada?:
    | RxJogador
    | 'anterior'
    | RxFiltro
    | {
        alvo: number;
      };
  /**
   * repetirCada / sub-efeito
   */
  fx?: RxFxs;
  gratis?: boolean;
  semPilha?: boolean;
  /**
   * só faz se o controlador pagar este custo
   */
  pagando?: RxCustoAtv;
  /**
   * anexar: a quem
   */
  a?: RxObjeto;
  /**
   * anexar em este: o encantamento que não é Aura vira Aura presa à criatura (Necromancy: 'it becomes an Aura with enchant creature put onto the battlefield with Necromancy')
   */
  virarAura?: boolean;
  tipos?: string[];
  sub?: string[];
  cores?: string;
  habil?: {
    atv?: unknown[];
    gat?: unknown[];
  };
  semHabil?: boolean;
  /**
   * efeitoTemporario: gatilhos que valem pela duração
   */
  gat?: RxGat[];
  emblema?: boolean;
  /**
   * efeitoTemporario: vale só para a próxima mágica que você conjurar (Mistrise Village: subst anulada); a próxima DO TIPO vem do filtro do est (afeta/f) ou do quem da subst anulada ({zona:pilha, tipo:[Instant,Sorcery]}: Overmaster) — mágica de outro tipo não gasta o efeito
   */
  proximaMagica?: boolean;
  /**
   * copiarMagica: pode escolher novos alvos
   */
  novoAlvo?: boolean;
  /**
   * copiarMagica: se a cópia for de mágica de permanente, ela ganha pressa e "At the beginning of the end step, sacrifice this permanent" (Nalfeshnee; a mesma peça do blitz, sem o comprar)
   */
  pressaSac?: true;
  /**
   * copiarMagica: "then reselect the targets at random for the spell and the copy. The new targets can't be you or a permanent you control" (Chef's Kiss): cada alvo da mágica e da cópia é sorteado entre os legais, fora você e seus permanentes; sem nenhum, fica o que era
   */
  sortear?: true;
  /**
   * copiarHabilidade sem em: "copy that ability" — a habilidade desencadeada cujo disparo é o evento disparaAtacando (Firebender Ascension)
   */
  doEvento?: true;
  /**
   * marcador: remover em vez de pôr
   */
  tirar?: boolean;
  /**
   * marcador em mágica de permanente na pilha (em doEvento): em vez de pôr agora, ela entra com esses marcadores a mais (614.1c; Opal Palace: 'it enters with additional +1/+1 counters') · modificar com kw em mágica de permanente na pilha (em doEvento): a mágica ganha a palavra-chave sem prazo e a permanente em que ela vira continua com ela (Hall of the Bandit Lord: 'it gains haste')
   */
  aoEntrar?: true;
  /**
   * marcador com f: para cada cor (W, U, B, R, G), um objeto de f daquela cor recebe o marcador; resultado = quantos objetos distintos receberam (Call the Spirit Dragons)
   */
  cadaCor?: true;
  /**
   * faseExtra combate: só criaturas que batem neste filtro podem atacar nessa fase de combate extra ("Only land creatures can attack during that combat phase", Bumi, Unleashed)
   */
  soAtacam?: RxFiltro;
  /**
   * faseExtra: a fase extra vem depois da 2ª fase principal normal do turno, não depois da fase atual ("After the second main phase this turn, there's an additional combat phase followed by an additional main phase", World at War)
   */
  depoisDe?: 'principal2';
  /**
   * faseExtra: qual (final = uma etapa final extra logo depois desta, 500.8: Y'shtola Rhul; inicial = fase inicial extra: desvirar, manutenção, compra; Sphinx of the Second Sun; manutencao = uma etapa de manutenção extra logo depois desta etapa, 500.8: Paradox Haze)
   */
  fase?: 'combate' | 'principal' | 'inicial' | 'turno' | 'manutencao' | 'final';
  /**
   * animar: perde estas palavras-chave
   */
  tiraKw?: RxKw[];
  /**
   * semDanoCombate: também o dano de combate que seria causado A ela (Maze of Ith, 615)
   */
  recebido?: boolean;
  /**
   * op anular com para 'exilio': exilada com N marcadores de tempo; se não tem suspender, ganha ("exile it with three time counters on it… it gains suspend", Delay; 702.62)
   */
  suspender?: number;
  /**
   * anular: se anulou uma habilidade cuja fonte está no campo e bate f, a fonte perde todas as habilidades enquanto esta permanente estiver no campo (Tishana's Tidebinder; CR 613.1f)
   */
  perdeFonte?: {
    f: RxFiltro;
  };
  /**
   * animar: ganha todos os tipos de criatura
   */
  todosTipos?: boolean;
  /**
   * lutar: com quem
   */
  com?: RxObjeto;
  /**
   * mana: só pode ser gasta em mágica/habilidade que bata no filtro (Unclaimed Territory, Cavern of Souls)
   */
  so?: RxFiltro;
  /**
   * op mana: quando a mana é gasta numa mágica que bate em f (zona pilha), faz fx (gatilho; com semPilha, na hora). Quem paga gasta a marcada primeiro na mágica que bate (Path of Ancestry, Arena of Glory)
   */
  aoGastar?: {
    f?: RxFiltro;
    fx?: RxFxs;
    /**
     * alvos do gatilho (sem semPilha): "up to one other target permanent you control" (The Everflowing Well)
     */
    alvos?: RxAlvo[];
    /**
     * também quando a mana é gasta para ativar uma habilidade (sem f: "to cast a spell or activate an ability", Sunken Palace); o doEvento é a habilidade na pilha
     */
    hab?: true;
    /**
     * não é gatilho: o efeito ligado acontece ao gastar ("If any of that mana is spent on a creature spell, it gains haste until end of turn": Arena of Glory); sem o campo = gatilho ("When that mana is spent…": Path of Ancestry)
     */
    semPilha?: true;
  };
  /**
   * op mana: a mágica paga com esta mana não pode ser anulada (Cavern of Souls)
   */
  naoAnulavel?: boolean;
  /**
   * op mana sem restrição: se esta mana for gasta numa mágica que bate no filtro, ela não pode ser anulada ("If that mana is spent on an instant or sorcery spell, that spell can't be countered", Boseiju, Who Shelters All)
   */
  naoAnulavelSe?: RxFiltro;
  /**
   * op mover para campo: se ela fosse sair do campo, vai para o exílio em vez disso (desenterrar, CR 702.84a); op jogar: a mágica conjurada assim vai ao exílio em vez do cemitério ("If that spell would be put into a graveyard, exile it instead", Torrential Gearhulk, Deluxe Dragster; com dura: a permissão)
   */
  exilaAoSair?: boolean;
  /**
   * op buscar: as cartas achadas têm um tipo de terreno em comum (Myriad Landscape: "that share a land type")
   */
  tipoTerrenoComum?: boolean;
  /**
   * op buscar: acha e deixa a carta no grimório (sem para); o efeito seguinte usa em 'anterior' ("search your library for … and cast that card", Sunforger: conjura direto do grimório)
   */
  fica?: true;
  /**
   * op buscar: também nas suas cartas de fora do jogo (400.11; Invasion of Arcavios: "search your library, graveyard, and/or outside the game"); o motor guarda em zonas.foraDoJogo (Deck.foraDoJogo)
   */
  ouForaDoJogo?: boolean;
  /**
   * op buscar: cada carta achada vai para o para OU para esta zona, à escolha de quem procura (Dina's Guidance: "put it into your hand or graveyard"); não é ouCemiterio (onde procurar)
   */
  paraOu?: 'mao' | 'cemiterio' | 'exilio' | 'grimorio';
  /**
   * op buscar: procura no grimório e/ou no cemitério (Sanctum of All: "search your library and/or graveyard")
   */
  ouCemiterio?: boolean;
  /**
   * op jogar: conjura uma CÓPIA da carta (CR 707.12, Mizzix's Mastery); a carta fica onde está
   */
  copia?: boolean;
  /**
   * op escolherOpcao: as listas de efeitos; quem (padrão você; 'cadaAtual' dentro de repetirCada) escolhe UMA na resolução e ela acontece (Ensnared by the Mara)
   *
   * @minItems 2
   */
  opcoes?: [RxFxs, RxFxs, ...RxFxs[]];
  /**
   * op escolherOpcao: é uma escolha vilanesca ("faces a villainous choice", CR 701.56a): só muda o log e o que o agente pesa
   */
  vilanesca?: boolean;
  /**
   * op jogar com copia: quantas cópias de cada carta ("copy that card three times. You may cast the copies", Mnemonic Deluge: 3); cada uma é conjurada (ou não) por vez
   */
  copias?: number;
  /**
   * op jogar: true = só conjurar (mágica); sem o campo = jogar (terreno também)
   */
  soConjurar?: boolean;
  /**
   * cavar: revela do topo ATÉ achar qtd cartas que batem em f (Empty the Laboratory, Etali); o resto vai conforme `resto`
   */
  ateAchar?: {
    f: RxFiltro;
    qtd?: RxQtd;
    /**
     * conta a SOMA dos valores de mana das que batem em vez de quantas: para quando chegar a qtd (Improvisation Capstone: total 4 ou mais)
     */
    somaVm?: true;
  };
  /**
   * moverMarcador: o objeto que recebe os marcadores (o `em` é de onde saem; Forgotten Ancient)
   */
  paraObj?: RxObjeto;
  /**
   * mover do grimório: pega as N do FUNDO, sem escolher ("exile that many cards from the bottom of your library", The Temporal Anchor)
   */
  doFundo?: true;
  /**
   * mover para o grimório: N-ésima a partir do topo ("fourth from the top" = 4, Lost to Legend)
   */
  posicao?: number;
  /**
   * mover para o campo: entra sem estes tipos ("It's an enchantment. (It's not a creature.)", Enduring Courage) | animar: perde estes tipos de carta (Oko +1: deixa de ser artefato)
   */
  tiraTipo?: string[];
  /**
   * op buscar: a carta achada que bate em f vai para esta zona e a outra para o para ("put it onto the battlefield if its mana value is 2 or less. Otherwise, put it into your hand": Guidelight Pathmaker) · mover com f: das cartas escolhidas, as que batem neste filtro vão para esta outra zona ("If it's a creature card, put it onto the battlefield. Otherwise, put it into your hand", Deadbridge Chant)
   */
  paraSe?: {
    f: RxFiltro;
    para: 'mao' | 'campo' | 'cemiterio' | 'exilio';
    /**
     * só no op buscar: a que bate entra virada (Archdruid's Charm)
     */
    virada?: true;
  };
  /**
   * descartar ao acaso (Gamble) · olharMao com qtd 1: olha uma carta ao acaso da mão (Urza's Bauble) · também vale para escolher modos ao acaso (Outlaws' Merriment) · cavar: o resto vai em ordem aleatória (Empty the Laboratory, Thassa's Oracle) · ganharControle: cada permanente vai para um jogador sorteado (Scrambleverse)
   */
  aleatorio?: boolean;
  /**
   * op mana (na resolução ou habilidade de mana) com prod em lista ou qualquer: cada mana escolhe a sua cor ("in any combination of {R} and/or {G}", Grand Warlord Radha; "of colors", Cascading Cataracts, Selvala); "diferentes": cada mana de uma cor diferente das outras ("two mana of different colors": Interplanar Beacon, Firemind Vessel); sem ele as qtd saem todas numa cor só
   */
  combinar?: true | false | 'diferentes';
  /**
   * op mana: a mana não some entre passos e fases até o fim do turno (Birgi, Klauth)
   */
  ficaNoTurno?: boolean;
  /**
   * op mana: a mana não some entre as etapas do combate, até o fim do combate (firebending N: gatilho ataca → mana N {R} ficaNoCombate)
   */
  ficaNoCombate?: boolean;
  /**
   * op mana: essa mana não pode pagar custo genérico, só símbolos coloridos/híbridos/phyrexianos (CR 106.6; Jegantha, the Wellspring)
   */
  semGenerico?: boolean;
  /**
   * op destruir: não pode ser regenerada (Pongify, Artifact Mutation)
   */
  semRegenerar?: boolean;
  /**
   * op sacrificar: cada jogador escolhe N que ficam e sacrifica o resto do filtro (Archfiend of Depravity, Ajani Nacatl Pariah, Promise of Loyalty)
   */
  exceto?: {
    /**
     * quantas ficam; no destruir (só qtd): "choose up to N, then destroy the rest" — quem resolve escolhe até N entre as afetadas (Mount Doom)
     */
    qtd?: number;
    /**
     * N de CADA um destes tipos (Archfiend: 2 criaturas; Promise of Loyalty: 1)
     */
    porTipo?: string[];
    /**
     * põe 1 marcador deste tipo em cada uma que fica (Promise of Loyalty: 'vow')
     */
    marcaFicam?: string;
    /**
     * as que ficam não podem atacar você (quem resolve) nem seus planeswalkers enquanto tiverem o marcador de marcaFicam (Promise of Loyalty)
     */
    votoContra?: boolean;
    /**
     * no lugar de qtd: ficam as que o jogador escolher com PODER TOTAL até N (Slaughter the Strong)
     */
    poderMax?: number;
  };
  /**
   * op ficha: cria qtd fichas PARA CADA jogador atacado, cada grupo atacando aquele jogador (Adeline, Ainok Strike Leader, Soaring Lightbringer)
   */
  porJogadorAtacado?: boolean;
  /**
   * op virar/efeito: não desvira no próximo passo de desvirar do controlador (Junk Winder + 2)
   */
  naoDesvira?: boolean;
  /**
   * copiarPermanente: o objeto COPIADO (em = quem vira a cópia, 707.2). op dano: o objeto que CAUSA o dano (padrão: esta carta). {alvo:N} = a criatura alvo (Chandra's Ignition); doEvento = o objeto do evento: a que entrou (Warstorm Surge) ou, no ev dano com 'recebe', a que RECEBEU o dano (Wrathful Raptors)
   */
  fonte?: RxObjeto;
  /**
   * op desanexar sem em: solta um anexo (f, padrão Equipamento) de uma permanente que bate neste filtro; quem faz escolhe ao resolver (Akiri). Depois, em anterior = de quem soltou (CR 701.3d)
   */
  presaA?: RxFiltro;
  /**
   * op buscar: no grimório do jogador alvo {alvo: N} em vez do seu (Knowledge Exploitation)
   */
  noDe?: RxObjeto;
  /**
   * op exilar com dura enquantoNoCampo: a volta é quando o alvo {alvo: N} sai do campo, não esta permanente (Calix, Destiny's Hand)
   */
  ateSair?: RxObjeto;
  /**
   * op mover para o exílio: guarda que foi este objeto que exilou (607.2a), para o filtro exiladaPorEste depois
   */
  comEste?: boolean;
  /**
   * op exilar/mover para o exílio: "it becomes plotted" (702.170): o dono pode conjurá-la de graça, como feitiço, num turno seguinte, mesmo sem a palavra-chave tramar (Jace Reawakened, Aven Interrupter)
   */
  tramar?: true;
  /**
   * exila virada para baixo (406.3): ninguém vê, só quem olhou ao exilar (cavar: 'look at ... and exile face down', Lobelia) ou quem o efeito deixa; sem características no exílio (406.3a)
   */
  faceBaixo?: true;
  /**
   * op mover para o campo: entra com a face de trás (712.14): exilar e voltar transformada (Ajani, Welcome to … III), volta do cemitério transformada (Ojer Taq)
   */
  transformada?: boolean;
  /**
   * op virar com naoDesvira: NÃO vira, só impede de desvirar no próximo passo de desvirar do controlador (Fifty Feet of Rope: Tie Up)
   */
  soNaoDesvira?: boolean;
  /**
   * modificar com cores: 'vira [cor]' — perde as outras cores (105.3; Crimson Wisps); sem ele, cores é 'além das outras' (Liliana's Majesty)
   */
  trocaCor?: boolean;
  /**
   * descobrir: para na primeira não-terreno qualquer; só conjura grátis se o valor de mana for até qtd (senão vai para a mão) e as outras exiladas ficam no exílio (Breaching Dragonstorm: 'exile until you exile a nonland card… if that spell's mana value is 8 or less')
   */
  ateNaoTerreno?: true;
  /**
   * descobrir com cascata e f: para na primeira carta que bate em f, terreno ou não, sem teto de valor de mana; terreno achado não se conjura e vai ao fundo (Possibility Storm: 'until they exile a card that shares a card type with it')
   */
  soFiltro?: true;
  /**
   * descobrir com cascata: o que o efeito anterior moveu (ctx.movidos, ainda no exílio) vai ao fundo junto, na mesma ordem aleatória (Possibility Storm: 'put all cards exiled with this enchantment on the bottom')
   */
  fundoCom?: 'anterior';
  /**
   * descobrir: Tibalt's Trickery — o dono do alvo moi 1 a 3 ao acaso, exila do topo até uma não-terreno com outro nome, pode conjurá-la de graça; as outras vão ao fundo em ordem aleatória
   */
  trapaca?: true;
  /**
   * descobrir: é a cascata (702.85a): qtd = valor de mana − 1 e a não conjurada vai ao fundo com as outras, em ordem aleatória (não vai à mão). Também vale para "exile until … with lesser mana value … put the rest on the bottom" que não é cascata (Jodah, the Unifier, com f = o filtro extra da carta achada)
   */
  cascata?: boolean;
  /**
   * animar: os subtipos de criatura passam a ser só os de sub (perde os outros, 205.1b: "It's a green Mutant… loses its other creature types" — The Master, Transcendent)
   */
  soSub?: boolean;
  /**
   * cavar sem olha: pega do topo todas menos as N do fundo ("exile all cards from each opponent's library except the bottom card": Jace, Reality Sculptor)
   */
  deixaFundo?: number;
  /**
   * cavar com resto exilio: cada carta do resto é exilada com um marcador deste tipo ("exile the other with a silver counter on it": Karn, Scion of Urza)
   */
  restoMarc?: string;
  /**
   * cavar: o resultado (conta de resultado) passa a ser quantas cartas do resto foram mesmo para o cemitério ("Create a Treasure token for each card put into your graveyard this way": Dihada, Binder of Wills)
   */
  contaResto?: true;
  /**
   * cavar: no máximo uma carta de cada subtipo do f.sub ("an Angel card, a Demon card, and/or a Dragon card": Kaalia, Zenith Seeker) ou, sem f.sub, de cada tipo do f.tipo ("for each card type, a card of that type": Atraxa, Grand Unifier)
   */
  umDeCada?: boolean;
  /**
   * cavar ou mover para o campo: a carta já entra com estes marcadores (614.1c), só a que bate com f se houver ("If it has mana value 3 or less, it enters with three additional +1/+1 counters": Turntimber Symbiosis); lista = cada item que bate soma ("an additional +1/+1 counter on it if it's a creature and an additional loyalty counter on it if it's a planeswalker": Semester's End)
   */
  entraMarc?:
    | {
        marcadores: {
          [k: string]: number;
        };
        f?: RxFiltro;
      }
    | [
        {
          marcadores: {
            [k: string]: number;
          };
          f?: RxFiltro;
        },
        ...{
          marcadores: {
            [k: string]: number;
          };
          f?: RxFiltro;
        }[]
      ];
  /**
   * buscar: as cartas pegas têm nomes diferentes entre si ("that each have different names": Tiamat)
   */
  nomesDiferentes?: boolean;
  /**
   * anexar com em e oponente: cada Aura de jogador dita passa a encantar um oponente à sua escolha (The Unluckiest Planeswalker) | anexar com em 'este' e oponenteAleatorio: esta Aura de jogador passa a encantar outro oponente seu, sorteado (Maddening Hex) | buscar com para 'campo': a Aura de jogador achada entra presa ao jogador que esta Aura encanta, e as Curses já presas a ele não podem ser pegas pelo nome (Curse of Misfortunes, 303.4f)
   */
  anexarJog?: 'encantado' | 'oponenteAleatorio' | 'oponente';
  /**
   * animar: supertipos a mais ("becomes a legendary 6/6…", Cacophony Unleashed) | copiarPermanente: supertipos além dos copiados ("it's legendary in addition to its other types": Sarkhan)
   */
  super?: string[];
  /**
   * com pagando {mana:{x:1}} e xAte: Join forces — cada jogador, começando por você e na ordem do turno, pode pagar qualquer quantidade de mana; o X do efeito é o total pago por todos (Minds Aglow)
   */
  juntaForcas?: true;
  /**
   * com op escolher o numero: o menor número possível (padrão 0; vale também com xAte: Yusri "between 1 and 5" = xDe 1, xAte 5; o maior vem de xAte, padrão 10). "As this enters, choose a number between 1 and 10" (subst entra emVez, guardado na permanente e lido por {conta:{de:'escolhido'}} nas habilidades dela: Talion)
   */
  xDe?: RxQtd;
  /**
   * com pagando {mana:{x:1}}: "you may pay {X}, where X is less than or equal to N" — você escolhe o X (0…N); o efeito lê o X pago (qtd 'X'; Well of Lost Dreams); com op escolher o numero: o número vai de 0 a N ("pay any amount of {E}": Galvanic Discharge; lido em {conta:{de:'escolhido'}})
   */
  xAte?: RxQtd;
  /**
   * copiarPermanente: "except its name is [este]" (707.9b; Sunfrill Imitator, Sarkhan Soul Aflame)
   */
  mantemNome?: boolean;
  /**
   * copiarPermanente: "and it has this ability" — fica com as habilidades desencadeadas impressas dela (Sunfrill Imitator)
   */
  mantemGat?: boolean;
  /**
   * cavar: pega até UM de cada subtipo da lista (Kaalia, Zenith Seeker: 'an Angel, a Demon, and/or a Dragon')
   */
  umPorSub?: string[];
  /**
   * op modificar (em 'este', dura fimDoTurno): ganha as habilidades ativadas que o alvo tem na resolução (Quicksilver Elemental)
   */
  habilDe?: RxObjeto;
  /**
   * copiarMagica (em doEvento, mágica de um alvo só): a cópia mira a ficha que o efeito anterior criou (Frontline Heroism: "the copy targets that token")
   */
  miraCriada?: true;
  /**
   * copiarMagica (em doEvento, mágica de um alvo só que mira esta): uma cópia para cada outra criatura sua que ela poderia mirar, cada cópia mirando uma delas (Zada, Hedron Grinder)
   */
  cadaOutroAlvo?: true;
  /**
   * ficha: entra bloqueando o atacante do evento 'bloqueia' (Brimaz: "that's blocking that creature")
   */
  bloqueando?: boolean;
  /**
   * jogar (com dura): a mana pode ser gasta como se fosse de qualquer cor para conjurar essa mágica ("you may spend mana as though it were mana of any color to cast that spell": Grenzo, Havoc Raiser)
   */
  qualquerCor?: true;
  /**
   * op mover para campo: cada Aura entra presa a um objeto que bate neste filtro e que o encantar dela permite, à escolha de quem a controla (não mira, 303.4f); sem nenhum, fica onde está (Storm Herald: "attached to creatures you control")
   */
  anexarA?: RxFiltro;
  /**
   * animar: os subtipos de criatura passam a ser só os de sub ("becomes a green Elk", Oko; 205.1b)
   */
  trocaSub?: boolean;
  /**
   * animar: perde todas as habilidades (613.1f; Oko +1). O que for dado depois (timestamp maior) volta
   */
  tiraTudo?: boolean;
  /**
   * copiarPermanente (707.9b): tipos de carta a mais ("it's an artifact in addition to its other types", Saheeli −2)
   */
  maisTipos?: string[];
  /**
   * copiarPermanente (707.9b): subtipos a mais
   */
  maisSub?: string[];
  /**
   * copiarPermanente (707.9b): cores a mais
   */
  maisCores?: string;
  /**
   * copiarPermanente/ficha cópia (707.9b): os tipos de carta passam a ser só estes ("it's a Vehicle artifact … and loses all other card types", Imposter Mech)
   */
  soTipos?: string[];
  /**
   * copiarPermanente (707.9b): habilidades ativadas a mais (Machine God's Effigy: "{T}: Add {U}")
   */
  atv?: RxAtv[];
  /**
   * copiarPermanente e copiarMagica (707.9b/707.10): a cópia não é lendária (Spark Double; Double Major: a cópia da mágica de criatura lendária entra como ficha não lendária)
   */
  naoLendaria?: boolean;
  /**
   * copiarPermanente (707.9b): true = tem também as outras habilidades de quem copia (Sakashima); 'esta' = tem esta habilidade de copiar (Thespian's Stage)
   */
  mantemHabil?: true | 'esta';
  /**
   * cópia (707.9b): P/R = metade, arredondado para cima (Saw in Half)
   */
  ptMetade?: boolean;
  /**
   * cópia (707.9b): "except it's a 4/4" — P/R da cópia (Lazotep Convert)
   *
   * @minItems 2
   * @maxItems 2
   */
  ptCopia?: [number, number];
  /**
   * cópia (707.9b): "except it's black" — as cores da cópia passam a ser só estas (Lazotep Convert)
   */
  soCores?: string;
  /**
   * cópia (707.9b): palavra-chave a mais só se a original não tem a mesma (k): "has vanishing 3 if that creature doesn't have vanishing" (Flesh Duplicate)
   */
  kwSeFalta?: RxKw[];
  /**
   * entrar como cópia: com um marcador +1/+1 a mais se for criatura, de lealdade se for planeswalker (Spark Double)
   */
  marcExtra?: boolean;
  /**
   * exilarTopoAte: exila do topo até a soma de valor de mana chegar a vm (Dream Harvest)
   */
  vm?: number;
  /**
   * mover sem alvo: as escolhidas somam VM até N (Lively Dirge)
   */
  vmTotal?: number;
  /**
   * destruir: o resultado conta só as não-ficha ("for each nontoken creature destroyed this way", Blood Money)
   */
  semFichas?: boolean;
  /**
   * mover sem em: cada carta escolhida fica onde está se quem (padrão você) pagar este custo (mesmo formato do custo do aMenosQue) — "for each of those cards, pay 4 life or put the card on top" (Sylvan Library)
   */
  cadaPaga?: {};
  /**
   * jogar com dura e em todos: escolhe UMA das cartas na resolução ("choose an exiled card … you may play it this turn": Dauthi Voidwalker)
   */
  um?: boolean;
  /**
   * jogar com dura: a permissão só vale enquanto a condição é verdadeira na hora de jogar (Neyali: "during any turn you attacked with a token, you may play that card")
   */
  seJogar?: RxCond;
  /**
   * jogar com dura: a mágica conjurada por esta permissão paga vida igual ao valor de mana em vez do custo de mana (Nashi, Moon Sage's Scion; 118.9, 119.4)
   */
  pagarVida?: true;
  /**
   * custo pago em vez do custo de mana ao conjurar por esta permissão (airbend: "its owner may cast it for {2} rather than its mana cost"; com quem 'dono'); sem dura vale para a conjuração na hora (Blue Mage's Cane: "cast the copy by paying {3}")
   */
  custoJogar?: RxMana;
  /**
   * jogar com dura: aumento de custo da mágica conjurada por esta permissão (601.2f: "A spell cast this way costs {2} more to cast", Invasion of Gobakhan)
   */
  custoMais?: RxMana;
  /**
   * jogar com dura e em todos: uma mágica de cada tipo de card não-terreno ("for each nonland card type, you may cast a spell of that type": Aminatou's Augury)
   */
  umPorTipo?: boolean;
  /**
   * jogar com dura e em todos: a permissão vale para UMA só das cartas, escolhida ao conjurar ("you may cast an instant or sorcery spell from among those exiled cards": Chandra, Hope's Beacon)
   */
  umDoGrupo?: boolean;
  /**
   * trocarAlvos: "change the target" (115.7a) — tem que trocar, o alvo atual sai das opções; sem outro alvo legal, fica o mesmo (Bolt Bend, Misdirection, Redirect Lightning). Sem ele é "you may choose new targets" (115.7d)
   */
  obrigatorio?: true;
  /**
   * trocarAlvos: o único alvo da mágica passa a ser esta criatura, se for alvo legal para ela (Hydroelectric Specimen, 115.7a)
   */
  paraEste?: boolean;
  /**
   * perderAMenosQue: quantas repetições (X) · proliferar: "proliferate X times" (Expansion Algorithm)
   */
  vezes?: RxQtd;
  /**
   * perderAMenosQue: pode descartar uma carta para não perder
   */
  descartar?: boolean;
  /**
   * perderAMenosQue: pode sacrificar uma permanente que bate para não perder
   */
  sacrificar?: RxFiltro;
  /**
   * cavar: se não pegou nenhuma, põe uma das vistas na mão ("If you don't, put a card from among them into your hand": Planar Genesis)
   */
  senao?: 'mao';
  /**
   * manifestar: manifest dread (701.62a): olha as duas do topo, manifesta uma e põe a outra no cemitério; a manifestada é o em 'criadas' seguinte ("then put three +1/+1 counters on that creature", Moldering Gym // Weight Room)
   */
  pavor?: true;
  /**
   * dano: o permanente que levou este dano e fosse morrer neste turno é exilado (Spikefield Hazard: "If a permanent dealt damage this way would die this turn, exile it instead")
   */
  seMorrerExila?: true;
  /**
   * dano: controlador = com atropelar na fonte, o que passa do letal vai para o controlador da criatura (Ram Through, 120.10); resultado = o resultado (conta de: resultado) passa a ser o dano EXCEDENTE causado assim, não o total (Hell to Pay: "Treasure tokens equal to the amount of excess damage dealt to that creature this way")
   */
  excedente?: 'controlador' | 'resultado';
  /**
   * ganharControle com em {todos}: escolha esquerda ou direita; cada jogador ganha o controle dos de 'em' controlados pelo próximo jogador nessa direção (Aminatou, the Fateshifter −6)
   */
  rodar?: true;
  /**
   * ganharControle: troca o controle de 'em' e deste (701.12b: só se os dois estão no campo com controladores diferentes; senão nada, e resultado = 0) (Gilded Drake, Vedalken Plotter)
   */
  trocaCom?:
    | 'este'
    | {
        alvo: number;
      };
  /**
   * animar: p/r são a habilidade dada "this creature's power and toughness are each equal to …" (613.4b, camada 7b): a conta é relida sempre, com o controlador da criatura (Druid Class nível 3), não fixada na resolução (611.2c)
   */
  ptVivo?: true;
  /**
   * animar: as de tiraKw também não podem ser ganhas enquanto durar ("can't have or gain hexproof and shroud", Arcane Lighthouse)
   */
  barraKw?: boolean;
  /**
   * repetirCada com cada umJogador/oponente: só os jogadores com a maior vida (ou empatados) podem ser escolhidos ("choose a player with the most life or tied for most life", The Black Gate)
   */
  entre?: 'maisVida';
  /**
   * lutar: cada objeto de em luta com um DIFERENTE de com ("each of those tokens fights a different one of those creatures", Ezuri's Predation); quem controla escolhe os pares; sobra de um lado não luta
   */
  pares?: boolean;
  /**
   * mover com f: qtd cartas escolhidas na zona de CADA jogador, por quem resolve, e movidas juntas (Breach the Multiverse)
   */
  porJogador?: boolean;
  /**
   * votar: o nome de cada opção da votação, na ordem dos modos (Tivit: evidencia, suborno); quem 'cadaOponente': só eles escolhem (Seize the Spotlight); nos modos, 'cadaAtual' = quem votou
   */
  votos?: string[];
  /**
   * rolarDado: quantos lados tem o dado (d6 = 6)
   */
  lados?: number;
  /**
   * rolarDado com qtd ≥ 2: "roll two d12 and choose one result" (Reckless Endeavor, 706.3): você escolhe um dos resultados → {conta:{de:'dado'}}; a soma dos outros → {conta:{de:'dadoOutro'}}
   */
  escolheUm?: true;
  moeda?: true;
  /**
   * rolarDado com moeda: "flip a coin until you lose a flip" (Okaun, Eye of Chaos, 705): joga até perder; {conta:{de:'resultado'}} = quantas ganhou. Cada moeda ganha dispara o evento ganhaMoeda
   */
  atePerder?: true;
  /**
   * apostaDano: só o próximo dano DE COMBATE da fonte (Impulsive Maneuvers)
   */
  combate?: true;
  /**
   * com atePerder: "or choose to stop flipping. If you lose a flip, ~ has no effect" (Fiery Gambit): perdeu → resultado 0
   */
  podeParar?: true;
  /**
   * rolarDado: mais um dado por mana de Tesouro gasta para ativar esta habilidade (Mr. House)
   */
  maisPorTesouro?: boolean;
  /**
   * votar: votos a mais de quem controla ("you may vote an additional time", Tivit)
   */
  mais?: number;
  /**
   * escolherObjeto dentro do repetirCada (quem cadaAtual): as escolhas de cada jogador se somam em 'anterior' e o efeito seguinte pega todas juntas (Druid of Purification: "destroy each permanent chosen this way")
   */
  acumula?: true;
  /**
   * votar: "Will of the council" — só a(s) opção(ões) com mais votos acontece(m), uma vez (Council's Judgment, Coercive Portal)
   */
  vence?: 'mais';
  /**
   * votar com vence 'mais': índice da opção que vale se houver empate (Coercive Portal: "if homage gets more votes or the vote is tied")
   */
  empate?: number;
  /**
   * votar: cada um vota num objeto que bata (do ponto de vista de quem controla); modos com uma lista, em 'anterior' = os mais votados, empatados juntos (Council's Judgment)
   */
  votoEm?: RxFiltro;
  /**
   * prevenirDeFonte: o dano evitado volta, causado por esta carta, no controlador da fonte escolhida (Deflecting Palm)
   */
  devolve?: true;
  /**
   * prevenirDeFonte: previne TODO o dano que a fonte escolhida causaria neste turno, a qualquer jogador ou permanente (Prahv, Spires of Order); sem ele, só a próxima vez e só a você
   */
  todo?: true;
  /**
   * escolher o 'nome': as opções são os nomes das cartas não terreno dos oponentes ("your opponents can't cast spells with the chosen name", Failure // Comply); sem isso, os do seu grimório
   */
  nomesDe?: 'oponentes';
  /**
   * escolher o 'cor': 'C' (incolor) também é opção ("protection from colorless or from the color of your choice": Giver of Runes; 105.2c); a proteção de 'C' vale contra fonte sem cor
   */
  incolor?: true;
  /**
   * This interface was referenced by `RxFx`'s JSON-Schema definition
   * via the `patternProperty` "^_".
   */
  [k: string]: unknown;
}

/**
 * ficha: descrita ou nomeada (as comuns: Treasure, Clue, Food, Blood…)
 */
export interface RxToken {
  nome?: string;
  /**
   * P/R da ficha; contagem ou X vale o número no momento de criar (Assemble the Entmoot X/X)
   *
   * @minItems 2
   * @maxItems 2
   */
  pt?: [number | RxQtd, number | RxQtd];
  cores?: string;
  tipos?: string[];
  sub?: string[];
  super?: string[];
  kw?: RxKw[];
  atv?: RxAtv[];
  copiaDe?: RxObjeto;
  anexadaA?: 'criadas' | 'este' | 'cadaAtual';
  /**
   * com copiaDe: tipos de carta além dos da cópia (707.9b: "a 1/1 Soldier creature in addition to its other types")
   */
  maisTipos?: string[];
  /**
   * com copiaDe: subtipos além dos da cópia (707.9b)
   */
  maisSub?: string[];
  /**
   * com copiaDe: cores além das da cópia (707.9b: "it's a 2/2 black Zombie in addition to its other colors", Ratadrabik of Urborg)
   */
  maisCores?: string;
  /**
   * com copiaDe: "except its starting loyalty is N" (707.9b, Jace, Mirror Mage); sem copiaDe: lealdade inicial da ficha planeswalker
   */
  leal?: number;
  /**
   * cópia sem o supertipo lendário
   */
  naoLendaria?: boolean;
  /**
   * gatilhos da ficha (Circle of Power, Cornered by Black Mages)
   */
  gat?: RxGat[];
  /**
   * estáticas da própria ficha; afeta 'este' = a ficha (Construct +1/+1 por artefato: continuo; Gnome Soldier P/R = artefatos e/ou criaturas: ptDefinido)
   */
  est?: RxEst[];
  /**
   * copiarPermanente/ficha cópia (707.9b): os tipos de carta passam a ser só estes ("it's a Vehicle artifact … and loses all other card types", Imposter Mech)
   */
  soTipos?: string[];
  /**
   * cópia (707.9b): P/R = metade, arredondado para cima (Saw in Half)
   */
  ptMetade?: boolean;
}

/**
 * condição (todas valem juntas)
 */
export interface RxCond {
  controla?: {
    f?: RxFiltro;
    min?: number;
  };
  esteEm?: RxZona[];
  /**
   * doEvento: é o turno do jogador do evento ("draws a card during their turn": Wedding Ring)
   */
  turno?: 'seu' | 'deOutro' | 'doEvento';
  /**
   * o 'se fizer' / 'se não fizer' do efeito anterior
   */
  pagou?: boolean;
  /**
   * o objeto do evento bate no filtro
   */
  eventoBate?: RxFiltro;
  vidaMax?: number;
  vidaMin?: number;
  /**
   * algum oponente tem vida ≤ N (Bloodghast)
   */
  vidaOponenteMax?: number;
  conjuradaCom?:
    | 'sobrecarga'
    | 'kicker'
    | 'flashback'
    | 'cemiterio'
    | 'exilio'
    | 'mao'
    | 'madness'
    | 'evoke'
    | 'alternativo'
    | 'impending'
    | 'barganha'
    | 'fuga'
    | 'prever';
  /**
   * Addendum: ESTA mágica foi conjurada durante a fase principal do controlador (implica turno seu; vale o momento de conjurar, não o de resolver)
   */
  conjuradaNaPrincipal?: boolean;
  /**
   * a contagem q compara (min/max/igual: número ou outra contagem — Thassa's Oracle: devoção ≥ cartas no grimório)
   */
  conta?: {
    q: RxQtd;
    min?: RxQtd;
    max?: RxQtd;
    igual?: RxQtd;
  };
  /**
   * quantos objetos batem no filtro (padrão: ≥1)
   */
  existe?: {
    f: RxFiltro;
    min?: number;
    max?: number;
    igual?: number;
    /**
     * conta cada oponente à parte: vale se ALGUM oponente cumpre ("if an opponent controls three or more creatures": Defense of the Heart; "no basic lands", max 0: Hagra Mauling)
     */
    porOponente?: boolean;
  };
  /**
   * o objeto referido bate (ou não) no filtro
   */
  objBate?: {
    em?: RxObjeto;
    f?: RxFiltro;
    nao?: boolean;
  };
  /**
   * condição nomeada: metalcraft, blessing, maxspeed (Max speed: sua velocidade é 4, 702.178a)…; enduringStory (você tem uma história duradoura: kw historiada, src/motor/historia.ts); solved (este Caso está resolvido, 719.3); segundaDoNome (esta mágica foi conjurada da mão e você já conjurou outra com o mesmo nome nesta partida: Approach of the Second Sun); oponenteFerido7 (um oponente levou 7 ou mais de dano neste turno: Spinerock Knoll); vermelhoNaoCombate4 (fontes vermelhas suas causaram 4 ou mais de dano fora de combate neste turno: Ojer Axonil // Temple of Power); corrupted (Corrupted: um oponente tem 3 ou mais marcadores de veneno: Skrelv's Hive); saiuCemiterio (uma carta saiu do seu cemitério neste turno: Essence Anchor); ativouLealdade (você ativou habilidade de lealdade neste turno: The Chain Veil); revolt (Revolt: uma permanente sua saiu do campo neste turno: Fatal Push)
   */
  palavra?: string;
  /**
   * você é o monarca
   */
  monarca?: boolean;
  /**
   * existe um monarca na partida (false = "if there is no monarch": Crown of Gondor)
   */
  haMonarca?: boolean;
  /**
   * true: você tem um Portador do Anel (o Anel te tentou); 'este': esta é o seu Portador (Frodo)
   */
  portadorDoAnel?: boolean | 'este';
  /**
   * f: filtro sobre a fonte como estava ao causar o dano ("an opponent was dealt combat damage by a legendary creature this turn", Blitzball); quem 'oponente': só dano em oponente; sub ou f obrigatório. Um jogador levou dano de combate neste turno de uma criatura com um destes subtipos ("if a player was dealt combat damage by a Zombie this turn", Lost Monarch of Ifnir); ctrl 'voce': só das criaturas que você controlava
   */
  danoCombateCom?: {
    sub?: string[];
    ctrl?: 'voce';
    f?: RxFiltro;
    quem?: 'oponente';
  };
  /**
   * você atacou neste turno com uma criatura que bate no filtro (Neyali: "during any turn you attacked with a token"; ficha/tipo pela foto do ataque)
   */
  atacouCom?: RxFiltro;
  /**
   * o jogador do evento foi atacado neste turno por uma criatura que bate no filtro (Ramses, Assassin Lord: "if that player was attacked this turn by an Assassin you controlled")
   */
  atacadoPor?: RxFiltro;
  /**
   * oponente controla mais terrenos que você: 'algum' = algum oponente (Land Tax, Loyal Warhound); 'doEvento' = o jogador do evento (Archaeomancer's Map); 'atacado' = o jogador defensor do ataque (Aerial Surveyor)
   */
  maisTerrenosOponente?: 'algum' | 'doEvento' | 'atacado';
  /**
   * é a primeira fase de combate do turno (Genji Glove, Karlach)
   */
  primeiroCombate?: boolean;
  /**
   * é a primeira etapa final do turno ("if it's the first end step of the turn": Y'shtola Rhul; a extra de faseExtra final não é)
   */
  primeiroFinal?: boolean;
  /**
   * é a primeira etapa de manutenção do turno ("first upkeep each turn": Paradox Haze; a extra de faseExtra manutencao não é)
   */
  primeiraManutencao?: boolean;
  /**
   * é a fase de combate, de qualquer jogador (Marisi: 'can't cast spells during combat')
   */
  emCombate?: boolean;
  /**
   * é a fase principal (1 ou 2) do controlador (Moraug); só 'turno seu' = cond turno
   */
  fasePrincipal?: boolean;
  /**
   * o modo escolhido quando a permanente entrou (Mirrodin Besieged 'Mirran'/'Phyrexian', Windcrag Siege, Struggle); a escolha = op escolher o 'modo' ao entrar
   */
  modoEscolhido?: string;
  /**
   * você não levou dano de combate desde o seu último turno ("if you haven't been dealt combat damage since your last turn": Marchesa, Resolute Monarch)
   */
  semDanoCombate?: true;
  /**
   * você tem a iniciativa (CR 725)
   */
  temIniciativa?: boolean;
  /**
   * você desceu neste turno: uma carta de permanente foi para o seu cemitério, de qualquer zona (Brass's Tunnel-Grinder)
   */
  desceu?: boolean;
  /**
   * você completou uma masmorra (309.7) nesta partida; {nome} = aquela masmorra (Tomb of Annihilation)
   */
  completouMasmorra?:
    | boolean
    | {
        nome: string;
        /**
         * true = NÃO completou aquela masmorra (Acererak)
         */
        nao?: boolean;
      };
  /**
   * o jogador do evento (quem levou o dano; no atacaJogador, o atacado) tem mais cartas na mão / terrenos / vida que cada outro jogador (Battle Angels of Tyr); com contra:'algumOponente', que ALGUM outro oponente seu (Breena)
   */
  eventoMais?: 'mao' | 'terrenos' | 'vida';
  /**
   * eventoMais: compara com algum outro oponente seu (não o do evento) em vez de cada outro jogador
   */
  contra?: 'algumOponente';
  /**
   * a condição de dentro NÃO vale ("unless you have the city's blessing": {nao:{palavra:'blessing'}}; Wayward Swordtooth)
   */
  nao?: RxCond;
  /**
   * esta (mágica ou a permanente que ela virou) foi conjurada quando um feitiço não podia ser conjurado (307.1: fora da sua fase principal ou com a pilha ocupada; "if you cast it any time a sorcery couldn't have been cast", Necromancy). Posta no campo sem conjurar: não vale
   */
  conjuradaForaDeFeitico?: boolean;
}

export interface RxKw {
  /**
   * lampejoSeMira {f}: pode conjurar como se tivesse lampejo se mirar um objeto que bata em f ("as though it had flash if it targets a commander", Timely Ward) · recompra {custo} ou {pagar}: buyback (702.27a), custo adicional opcional; pago, a carta volta para a mão de quem a possui ao resolver (anulada vai ao cemitério) · replicar {custo}: custo adicional pago N vezes ao conjurar; ao conjurar, copia N vezes (CR 702.56); comecaNoCampo: começa o jogo no campo se estiver na mão inicial (Leylines, CR 103.6a); sobrecarga: o motor troca 'alvo' por 'cada' (CR 702.96); aventura/loucura/flashback idem pela regra, não pelo fx; ligarMotores: Start your engines! (702.179a: sem velocidade, passa a ter 1; sobe 1 por turno seu em que um oponente perde vida, até 4, 702.179d); estacao: Station (702.184a: vire outra criatura sua: marcadores de carga = poder dela, só como feitiço; 'N+' (722.2a) = se {conta:{q:{conta:{de:'este',o:'marcadores',marc:'charge'}},min:N}}) | metamorfose/disfarce (702.37/702.168): custo = o de desvirar; pode conjurar virada para baixo por {3} como criatura 2/2 sem nome nem texto (disfarce: com resguardo {2}), 708; comecaNoCampo: começa o jogo no campo se estiver na mão inicial (Leylines, CR 103.6a); sobrecarga: o motor troca 'alvo' por 'cada' (CR 702.96); aventura/loucura/flashback idem pela regra, não pelo fx · perturbar {custo}: disturb (702.146a): carta duplaFace conjurada do cemitério transformada (faces[0]) por este custo; entra transformada (o exílio em vez do cemitério fica na subst da face de trás) · saltoInicial: jump-start (702.133a): conjura do cemitério pagando o custo de mana da carta e descartando uma carta a mais; depois exila (Quasiduplicate) · harmonizar {custo}: harmonize (702.180): conjura do cemitério por este custo, pode virar uma criatura para abater o genérico pelo poder; depois exila · corridaLivre: freerunning (702.173a), custo alternativo se neste turno você causou dano de combate a um jogador com um Assassino ou com o seu comandante · tramar: plot (702.170), com custo: exila da mão como feitiço pagando o custo; num turno seguinte conjura sem pagar a mana, só como feitiço · unir {custo, tipo}: emendar (splice, CR 702.47): ao conjurar uma mágica do subtipo 'tipo' (Arcane), pode revelar esta da mão e pagar o custo; os efeitos e alvos desta se somam à mágica e a carta fica na mão (Kodama's Might, Desperate Ritual). · furtividade (skulk, 702.118b): não pode ser bloqueada por criaturas com poder maior que o dela · medo (fear, 702.36): só bloqueada por criaturas artefato e/ou pretas · sombra (shadow, 702.28b): só bloqueia e só é bloqueada por criaturas com sombra · barganha (bargain, 702.166a): custo adicional opcional — sacrifique um artefato, encantamento ou ficha ao conjurar; 'se foi barganhada' = se {conjuradaCom:'barganha'} (Realm-Scorcher Hellkite, Beseech the Mirror) · equipe N (teamwork): custo adicional opcional — vire criaturas suas com poder total N ou mais ao conjurar; mágica modal paga assim escolhe todos os modos ("choose both instead", HULK SMASH!)
   */
  k:
    | 'voar'
    | 'vigilancia'
    | 'atropelar'
    | 'vinculoVida'
    | 'pressa'
    | 'indestrutivel'
    | 'lampejo'
    | 'primeiroAtaque'
    | 'golpeDuplo'
    | 'toqueMortifero'
    | 'alcance'
    | 'ameaca'
    | 'protecao'
    | 'resguardo'
    | 'rachadura'
    | 'antimagia'
    | 'manto'
    | 'metamorfo'
    | 'defensor'
    | 'equipar'
    | 'encantar'
    | 'ciclar'
    | 'cicloTipo'
    | 'sobrecarga'
    | 'flashback'
    | 'afinidade'
    | 'convocar'
    | 'improvisar'
    | 'delve'
    | 'loucura'
    | 'milagre'
    | 'reconfigurar'
    | 'entraPreparada'
    | 'segundoDividido'
    | 'ninjutsu'
    | 'prever'
    | 'rondar'
    | 'chute'
    | 'ofertaPresente'
    | 'esconderijo'
    | 'ascender'
    | 'historiada'
    | 'tempestade'
    | 'parceiro'
    | 'parceiroCom'
    | 'escolhaAntecedente'
    | 'companheiroDoutor'
    | 'mentor'
    | 'destronar'
    | 'proeza'
    | 'exaltado'
    | 'tripular'
    | 'selar'
    | 'investida'
    | 'blitz'
    | 'fabricar'
    | 'posVida'
    | 'harmonizar'
    | 'saltoInicial'
    | 'perturbar'
    | 'cascata'
    | 'ripple'
    | 'caminhadaTerreno'
    | 'armaduraUmbra'
    | 'corpo-a-corpo'
    | 'evoluir'
    | 'persistir'
    | 'imortal'
    | 'desaparecer'
    | 'rebote'
    | 'paradigma'
    | 'dobra'
    | 'eternizar'
    | 'embalsamar'
    | 'agregar'
    | 'miriade'
    | 'mobilizar'
    | 'aflicao'
    | 'eco'
    | 'bis'
    | 'prole'
    | 'recompra'
    | 'iminente'
    | 'concessao'
    | 'capitulo'
    | 'classe'
    | 'entraComMarcador'
    | 'tumulto'
    | 'fusao'
    | 'aftermath'
    | 'intimidar'
    | 'furtividade'
    | 'faseamento'
    | 'decaida'
    | 'aniquilador'
    | 'infectar'
    | 'definhar'
    | 'toxico'
    | 'fuga'
    | 'mayhem'
    | 'diurno'
    | 'noturno'
    | 'prototipo'
    | 'comecaNoCampo'
    | 'converter'
    | 'dragar'
    | 'suspender'
    | 'replicar'
    | 'ligarMotores'
    | 'estacao'
    | 'metamorfose'
    | 'disfarce'
    | 'cifrar'
    | 'soulbond'
    | 'tramar'
    | 'corridaLivre'
    | 'unir'
    | 'medo'
    | 'sombra'
    | 'lampejoSeMira'
    | 'barganha'
    | 'equipe'
    | 'completado'
    | 'danoComoNaoBloqueada';
  custo?: RxMana;
  /**
   * prototipo (CR 702.160): P/R do protótipo; custo = o custo dele; cores = as do custo (ou 'cores')
   */
  pt?: number[];
  cores?: string;
  /**
   * mobilizar X no lugar do n fixo, lido quando o gatilho resolve; 'este' é a criatura que tem a palavra-chave (Infantry Shield: "mobilize X, where X is its power")
   */
  qtd?: RxQtd;
  /**
   * dragar: N (CR 702.52a: no cemitério, troca a compra por moer N e devolver esta carta à mão; só com ≥N no grimório, 702.52b). suspender: N marcadores de tempo, com custo (702.62a: da mão, pague o custo e exile com N marcadores; na sua manutenção tira 1; ao tirar o último, conjura sem pagar o custo de mana; criatura ganha ímpeto). desaparecer: N (702.63a: entra com N marcadores de tempo; na sua manutenção, se tem, tira 1; ao tirar o último, sacrifique)
   */
  n?: number;
  /**
   * ninjutsu: 'comando' = ninjutsu de comandante (702.49d: também da zona de comando; Yuriko). 'exiladas' (numa estática): a palavra-chave k das cartas exiladas por este, com os parâmetros delas ("has flying as long as an exiled card used to craft it has flying", 702.167c: Wretched Bonemass). proteção de/resguardo: cor (W/U/B/R/G, ou várias: 'WB'), 'coresDoAnterior' (as cores do que o efeito anterior moveu, Éowyn), 'cadaCor' (de cada cor: uma palavra só, não 5), 'tudo', tipo
   */
  de?: string;
  tipo?: string;
  /**
   * proteção de: filtro lido contra o OBJETO fonte ("protection from permanents that have corruption counters on them": Geyadrone Dihada; zona campo = só permanentes) · antimagia: o mesmo filtro contra a fonte (nCores 1 = de monocoloridas: Dragonfire Blade; zona fora da pilha = de habilidades: Volatile Stormdrake)
   */
  f?: RxFiltro;
  /**
   * custo que não é mana: recompra paga com permanente (Buyback—Sacrifice a land, Constant Mists: {sacrificar:{f:{tipo:[Land]}}}); resguardo (pagar vida); flashback e equipar com vida a mais (Deep Analysis: {vida: 3}; My Precious: {vida: 2}); equipar só com custo que não é mana (Equip—Discard a card, Pact Weapon: custo {} e pagar {descartar: 1})
   */
  pagar?: RxCustoAtv;
  /**
   * equipar: "Activate only once each turn" na própria palavra-chave (Dark Knight's Greatsword); vai para o limite da habilidade ativada que ela vira
   */
  limite?: 'umaPorTurno';
  /**
   * fuga: quantas OUTRAS cartas do seu cemitério exilar; comecaNoCampo: depois de pôr no campo, exila essa quantidade de cartas da mão (Gemstone Caverns)
   */
  exilar?: number;
  /**
   * fuga: 'foge com' esses marcadores (702.138c); comecaNoCampo: entra no campo com esses marcadores (Gemstone Caverns {sorte:1})
   */
  comMarc?: {
    [k: string]: number;
  };
  /**
   * chute com {X}: o X anunciado com chute é pelo menos isto ("X can't be 0": Thieving Skydiver)
   */
  xMin?: number;
  /**
   * chute: multikicker (702.33c), pagável quantas vezes quiser; contar com {conta:{de:'este', o:'kicker'}} (Marshal's Anthem)
   */
  multi?: true;
  /**
   * encantar jogador (303.4a, Curse): 'Enchant player' = jogador, 'Enchant opponent' = oponente; sem f. A Aura mira o jogador ao conjurar e guarda quem encanta (jogador 'encantado')
   */
  jog?: 'jogador' | 'oponente';
  /**
   * comecaNoCampo: só se você não é o primeiro jogador (Gemstone Caverns, 103.6a)
   */
  naoPrimeiro?: boolean;
  /**
   * equipar: custa {X} a menos, X = o poder da criatura alvo (Belt of Giant Strength)
   */
  menosPoder?: true;
  /**
   * equipar: custa {1} a menos por cor da criatura alvo (Dragonfire Blade; 601.2f lê o alvo já escolhido)
   */
  menosPorCor?: true;
}

export interface RxAtv {
  custo: RxCustoAtv;
  fx: RxFxs;
  alvos?: RxAlvo[];
  vel?: 'instantaneo' | 'feitico';
  zona?: RxZona;
  /**
   * umaSo = Exhaust (702.177a): uma vez só enquanto for o mesmo objeto (Rocketeer Boostbuggy) | vangloriar = Boast (702.142a): só se esta criatura atacou neste turno e uma vez por turno (duas no seu turno com est vangloriarDuas, Birgi)
   */
  limite?: 'umaPorTurno' | 'umaPorTurnoPorJogador' | 'vangloriar' | 'umaSo';
  /**
   * habilidade ativada: "Any player may activate this ability" (602.2): qualquer jogador com prioridade ativa e paga; quem ativa é o controlador da habilidade ('voce' no efeito); o controlador da permanente é quem:'controlador' com em:'este' (Xantcha, Sleeper Agent; pilha/prioridade.ts)
   */
  qualquerJogador?: true;
  /**
   * habilidade ativada: "This ability can't be copied" — nenhuma cópia dela é criada (Gogo, Master of Mimicry; pilha/copia.ts)
   */
  naoCopiavel?: true;
  /**
   * habilidade de mana: não usa a pilha (CR 605)
   */
  deMana?: boolean;
  /**
   * custo de lealdade (606.4); '-X' = −X: anuncia o X de 0 até a lealdade (Ugin, Tezzeret the Seeker)
   */
  lealdade?: number | '-X';
  /**
   * "Activate only if …"
   */
  se?: RxCond;
  /**
   * custo com {X}: o menor X anunciado ("X can't be 0" = 1: Lair of the Hydra)
   */
  xMin?: number;
  /**
   * "This ability costs {1} less to activate for each …": tira N do genérico desta habilidade (CR 601.2f/602.2b; Voldaren Estate, Otawara)
   */
  reduz?: RxQtd;
  /**
   * Spend only mana of the chosen color to activate this ability (Throne of Eldraine)
   */
  soCorEscolhida?: boolean;
}

export interface RxGat {
  /**
   * mentora (702.134a, "whenever equipped creature mentors a creature": Aegis of the Legion): quem filtra QUEM mentorou ({este}, {equipada}), doEvento = a criatura que recebeu o +1/+1; o evento sai do op mentorou, no fim da habilidade de mentor (fx/mentor.ts) · crime: o jogador (jog, padrão você) comete um crime — conjura, ativa ou põe na pilha um gatilho que mira oponente, coisa que um oponente controla ou carta no cemitério de um oponente (700.13; Magda, the Hoardmaster) | destranca: "when you unlock this door" — no texto da porta (face) de uma Room; dispara quando essa porta fica destrancada, ao entrar ou pagando o custo (709.5h); portador: você escolhe uma criatura como Portador do Anel (701.54a; jog: de quem, padrão você); ativa: um jogador (jog) ativa uma habilidade que não é de mana de um objeto que bate em quem (602.2, Runic Armasaur); naoBloqueada: atacante sem bloqueador declarado (509.3g, 'attacks and isn't blocked'; jog/doEvento = o defensor; aJogador: só quem ataca um jogador) | viradaParaCima: "when this is turned face up" (708.8) — dispara quando esta permanente virada para baixo é desvirada; destranca: "when you unlock this door" — no texto da porta (face) de uma Room; dispara quando essa porta fica destrancada, ao entrar ou pagando o custo (709.5h); portador: você escolhe uma criatura como Portador do Anel (701.54a; jog: de quem, padrão você); ativa: um jogador (jog) ativa uma habilidade que não é de mana de um objeto que bate em quem (602.2, Runic Armasaur) | tripulada: "whenever this Vehicle becomes crewed" (702.122c, quando a tripular resolve; Mobilizer Mech); destranca: "when you unlock this door" — no texto da porta (face) de uma Room; dispara quando essa porta fica destrancada, ao entrar ou pagando o custo (709.5h); portador: você escolhe uma criatura como Portador do Anel (701.54a; jog: de quem, padrão você); ativa: um jogador (jog) ativa uma habilidade que não é de mana de um objeto que bate em quem (602.2, Runic Armasaur); naoBloqueada: atacante sem bloqueador declarado (509.3g, 'attacks and isn't blocked'; jog/doEvento = o defensor; aJogador: só quem ataca um jogador) | disparaAtacando: "whenever a creature you control attacking causes a triggered ability of that creature to trigger" — o atacar da criatura (quem) disparou uma habilidade dela (ev ataca quem este); fx copiarHabilidade doEvento copia aquela (Firebender Ascension); destranca: "when you unlock this door" — no texto da porta (face) de uma Room; dispara quando essa porta fica destrancada, ao entrar ou pagando o custo (709.5h); portador: você escolhe uma criatura como Portador do Anel (701.54a; jog: de quem, padrão você); ativa: um jogador (jog) ativa uma habilidade que não é de mana de um objeto que bate em quem (602.2, Runic Armasaur); naoBloqueada: atacante sem bloqueador declarado (509.3g, 'attacks and isn't blocked'; jog/doEvento = o defensor; aJogador: só quem ataca um jogador) | viradaParaCima: "when this is turned face up" (708.8) — dispara quando esta permanente virada para baixo é desvirada; destranca: "when you unlock this door" — no texto da porta (face) de uma Room; dispara quando essa porta fica destrancada, ao entrar ou pagando o custo (709.5h); portador: você escolhe uma criatura como Portador do Anel (701.54a; jog: de quem, padrão você); ativa: um jogador (jog) ativa uma habilidade que não é de mana de um objeto que bate em quem (602.2, Runic Armasaur)
   */
  ev:
    | 'estado'
    | 'rolaDado'
    | 'ganhaMoeda'
    | 'perdeMoeda'
    | 'videncia'
    | 'videnciaFundo'
    | 'vigia'
    | 'videnciaOuVigia'
    | 'destranca'
    | 'destrancaTotal'
    | 'cicla'
    | 'desvira'
    | 'jogaTerreno'
    | 'prolifera'
    | 'entra'
    | 'morre'
    | 'vaiCemiterio'
    | 'sai'
    | 'fase'
    | 'ataca'
    | 'atacantesDeclarados'
    | 'atacaJogador'
    | 'reflexo'
    | 'bloqueia'
    | 'conjura'
    | 'dano'
    | 'danoUmaVez'
    | 'compra'
    | 'ganhaVida'
    | 'perdeVida'
    | 'perdeJogo'
    | 'crime'
    | 'sacrificado'
    | 'marcadorPosto'
    | 'marcadorTirado'
    | 'mentora'
    | 'alvoDe'
    | 'vira'
    | 'ficaMonstruosa'
    | 'zonaVarios'
    | 'capitulo'
    | 'saiCemiterio'
    | 'fichaCriada'
    | 'viraParaMana'
    | 'descarta'
    | 'moe'
    | 'explora'
    | 'completaMasmorra'
    | 'sala'
    | 'tomaIniciativa'
    | 'procura'
    | 'bloqueada'
    | 'vaiExilio'
    | 'anula'
    | 'nivel'
    | 'monstruosa'
    | 'portador'
    | 'ativa'
    | 'gasta'
    | 'danoPrevenido'
    | 'naoBloqueada'
    | 'viradaParaCima'
    | 'tripulada'
    | 'desanexa'
    | 'disparaAtacando';
  /**
   * com ev 'sai': só quando NÃO foi para o cemitério vindo do campo por morte (Dour Port-Mage)
   */
  naoMorre?: boolean;
  /**
   * objeto do evento (criatura que entra/ataca/morre, mágica conjurada…)
   */
  quem?: RxFiltro;
  /**
   * jogador do evento (quem conjura/compra/perde vida; quem leva dano; marcadorPosto: quem pôs)
   */
  jog?: RxJogador | 'qualquer';
  /**
   * ev fase (proximaPrincipal: "at the beginning of your next main phase", a 1ª ou 2ª principal que vier, Mana Drain; limpeza: "at the beginning of the next cleanup step", Necromancy, 514.3a)
   */
  passo?:
    | 'manutencao'
    | 'compra'
    | 'inicioCombate'
    | 'final'
    | 'principal1'
    | 'principal2'
    | 'fimCombate'
    | 'proximaPrincipal'
    | 'cadaPrincipal'
    | 'limpeza';
  /**
   * ev fase: no turno de quem (sempre escrever: "your upkeep" = voce; "each upkeep" e "the next end step" = cadaJogador; o caso 603.2 trava gatilho de fase sem ele); encantado: o jogador que esta Aura encanta ("enchanted player's upkeep", maldições); ctrlAnexada: quem controla o objeto a que esta Aura/Equipamento está presa ("the upkeep of enchanted creature's controller", Dance of the Dead); oponenteEscolhido (só gatilho atrasado): o oponente escolhido quando o atrasado foi criado (Faramir)
   */
  deQuem?: 'voce' | 'cadaJogador' | 'oponente' | 'oponenteEscolhido' | 'donoDoAlvo' | 'encantado' | 'ctrlAnexada';
  /**
   * dano: true = só dano de combate; false = só dano fora de combate ("noncombat damage": Niv-Mizzet, Visionary; Magmatic Galleon); sem ele, qualquer dano
   */
  combate?: boolean;
  /**
   * dano: só quando quem recebe leva dano excedente — mais que o letal (120.10; Magmatic Galleon)
   */
  excesso?: boolean;
  /**
   * bloqueia: "whenever ~ blocks a creature" dispara uma vez por atacante bloqueado (509.3d); sem ele, "whenever ~ blocks" dispara uma vez (509.3a)
   */
  cadaBloqueada?: boolean;
  /**
   * dano/danoUmaVez: o dano foi num jogador; naoBloqueada: a criatura atacava um jogador; atacantesDeclarados: alguma das que batem em quem atacou um jogador ("attack a player", Dollmaker's Shop; 506.2) · 'encantado' (só no dano): o jogador que esta Aura encanta (Curse of Hospitality)
   */
  aJogador?: boolean | 'encantado';
  /**
   * vira: só quando foi você que virou ("whenever you tap an untapped creature an opponent controls", Hylda of the Icy Crown); o motor sabe quem virou pelo op virar
   */
  porVoce?: boolean;
  /**
   * danoUmaVez: um disparo só pela etapa, juntando os jogadores feridos ("to one or more of your opponents", Hordewing Skaab); sem ele, "to a player" dispara uma vez por jogador ferido (Feline Sovereign)
   */
  juntaJogadores?: boolean;
  /**
   * o dano é a um jogador ou planeswalker (Neheb)
   */
  aJogadorOuPw?: boolean;
  /**
   * gatilho de efeitoTemporario: "when you next … this turn" — dispara só da próxima vez e some (603.7c; Summon: Fenrir, Thunderclap Drake)
   */
  proxima?: true;
  /**
   * gatilho de efeitoTemporario sem alvos próprios: os {alvo:N} do fx são os da habilidade que criou o efeito, escolhidos ao resolver ela (603.7c, como o atrasado): "Choose target creature an opponent controls. Whenever you attack this turn, Jaya deals damage … to that creature" (Jaya, Fiery Negotiator −2)
   */
  herdaAlvos?: true;
  /**
   * dano (gatilho de efeitoTemporario): só o dano no jogador do alvo N de quem criou o efeito ("deals combat damage to that player this turn": Great Train Heist)
   */
  jogAlvo?: number;
  /**
   * dano: o dano é a um jogador ou batalha (Beamtown Beatstick, CR 310)
   */
  aJogadorOuBatalha?: boolean;
  /**
   * no atacaJogador: quem foi atacado (voce; voceOuPw = você e/ou um planeswalker seu, Cunning Rhetoric; encantado = o jogador que esta Aura encanta, Curse of Opulence; encantadoOuPw = ele e/ou um planeswalker dele, Tenuous Truce)
   */
  defensor?: 'voce' | 'voceOuPw' | 'encantado' | 'encantadoOuPw';
  /**
   * o dano/alvo é um OPONENTE de quem controla o gatilho (Curiosity); no atacaJogador: o jogador atacado é seu oponente (Breena)
   */
  aOponente?: boolean;
  /**
   * de onde dispara (eminência: comando + campo)
   */
  zonaAtiva?: RxZona[];
  /**
   * condição de intervenção ('if …', CR 603.4)
   */
  se?: RxCond;
  limite?: 'umaPorTurno' | 'umaPorTurnoPorJogador' | 'seFez';
  talvez?: boolean;
  alvos?: RxAlvo[];
  fx?: RxFxs;
  /**
   * alvoDe: o que mira (mágica, habilidade)
   */
  por?: RxFiltro;
  /**
   * dispara uma vez para o grupo que muda de zona junto; no dano: uma vez por ação, mesmo que várias levem dano ("one or more creatures ... are dealt", Magmatic Galleon)
   */
  grupo?: boolean;
  /**
   * gatilho atrasado: só no próximo turno
   */
  proximoTurno?: boolean;
  /**
   * gatilho atrasado: vale só neste turno
   */
  nesteTurno?: boolean;
  /**
   * capitulo: número do capítulo da saga; gasta: N de "whenever you expend N" (a N-ésima mana gasta em mágicas no turno; Wandertale Mentor); rolaDado: o mínimo do dado ("whenever you roll a 4 or higher", Mr. House)
   */
  n?: number;
  /**
   * atacantesDeclarados: todos atacando o mesmo jogador
   */
  umAlvo?: boolean;
  /**
   * marcadorPosto / marcadorTirado: tipo do marcador (marcadorTirado, 122.8: "whenever one or more loyalty counters are removed from", Chandra, Fire Artisan; a quantia em {conta:{de:'evento',o:'marcadores'}})
   */
  marc?: string;
  /**
   * conjura: também quando copia
   */
  ouCopia?: boolean;
  /**
   * ev conjura: só a primeira mágica daquele jogador no turno que bate o quem (Esper Sentinel: "their first noncreature spell each turn")
   */
  primeiraNoTurno?: boolean;
  /**
   * ev ataca: só quando ela ataca sozinha (a única atacante declarada no combate, 506.5: "attacks alone", Squall)
   */
  sozinha?: boolean;
  /**
   * zona de origem do objeto que mudou de zona
   */
  de?: RxZona;
  /**
   * entra: não vale para terreno jogado (305.1); "enters ... without being played" (Deep Gnome Terramancer)
   */
  naoJogado?: boolean;
  /**
   * entra: não vale para o que um efeito desta permanente pôs no campo ("if it wasn't put onto the battlefield with this ability": Kodama of the East Tree)
   */
  naoPorEste?: boolean;
  /**
   * entra com de: vale também a que foi conjurada daquela zona ("entered from a graveyard or was cast from a graveyard": Kotis)
   */
  ouConjurada?: boolean;
  /**
   * "from anywhere other than …"
   */
  naoDe?: RxZona;
  /**
   * conjura: só se a mana desta fonte pagou a mágica ("using mana produced by", Tecutlan)
   */
  comManaDe?: 'este';
  /**
   * ev explora: true = revelou terreno ("explores a land card"), false = revelou não-terreno (Nicanzil); grimório vazio não dispara nenhum dos dois
   */
  revelaTerreno?: boolean;
  /**
   * ev dano com recebe: um disparo por fonte do dano, também no combate (Phyrexian Obliterator)
   */
  porFonte?: true;
  /**
   * ev dano: quem RECEBE o dano ('quem' = a fonte). Enrage/'é causado dano a esta' → recebe {este: true} (Apex Altisaur, Metropolis Reformer)
   */
  recebe?: RxFiltro;
  /**
   * ev compra: exceto a primeira carta que o jogador compra no passo de compra dele (Orcish Bowmasters, Bard)
   */
  naoPrimeira?: boolean;
  /**
   * ev compra: só a N-ésima carta que o jogador do evento compra neste turno, vista ao disparar ("whenever you draw your second card each turn": Thopter Fabricator; de oponente: Faerie Mastermind). Não use a condição conta compras: ela lê as suas compras e é refeita na resolução
   */
  nCompra?: number;
  /**
   * ev alvoDe: só quando o que mira é uma habilidade ATIVADA ("becomes the target of an activated ability", Professor Hojo)
   */
  porAtivada?: boolean;
  /**
   * ev descarta: só quando uma mágica ou habilidade que um OPONENTE controla faz você descartar ("when a spell or ability an opponent controls causes you to discard this card", Orvar)
   */
  porOponente?: boolean;
  /**
   * ev sai: só quando vai para uma destas zonas (Kaya's Ghostform: "is put into exile"; o 'dies' fica no ev morre)
   */
  paraZona?: RxZona[];
  /**
   * ativa: só habilidade com {X} no custo de ativação (Magus Lucea Kane)
   */
  comX?: true;
  /**
   * ativa: só a ativada desta palavra-chave ("Whenever you activate a ninjutsu ability": Satoru Umezawa; com limite umaPorTurno: "triggers only once each turn")
   */
  kwAtv?: 'ninjutsu' | 'ciclar' | 'equipar' | 'tripular' | 'eternizar';
  /**
   * ativa: só habilidade de lealdade (606; Rowan's Talent: "whenever you activate a loyalty ability of enchanted planeswalker")
   */
  deLealdade?: true;
  /**
   * "This ability still resolves if its target becomes illegal" (Gilded Drake): com todos os alvos ilegais a habilidade resolve assim mesmo (o efeito no alvo não faz nada; 608.2b não anula)
   */
  resolveSemAlvo?: boolean;
}

export interface RxEst {
  /**
   * comoSemAntimagia: só para as mágicas e habilidades de quem controla a estática ("spells and abilities you control": Detection Tower)
   */
  soSuas?: true;
  /**
   * comoSemAntimagia: também os oponentes de quem controla podem ser alvo como se não tivessem antimagia (702.11c; Detection Tower)
   */
  jogadores?: 'oponentes';
  /**
   * comoSemAntimagia: o resguardo dos objetos de afeta também não dispara ("Ward abilities of those creatures don't trigger", Nowhere to Run)
   */
  semResguardo?: true;
  /**
   * continuo: a estática é dada a cada comandante-criatura que quem controla a fonte possui ("Commander creatures you own have '…'", as Backgrounds) e vale como estática DELE: 'voce' do afeta é quem controla o comandante, e dois comandantes valem duas vezes (Inspiring Leader). Gatilho/ativada dados ao comandante continuam em afeta comandante + habil
   */
  doComandante?: true;
  /**
   * maoMax: soma ao tamanho máximo de mão em vez de fixar (402.2: "maximum hand size is increased/reduced by N"), aplicada depois dos números fixos e sem passar de 0 (Jin-Gitaxias, Core Augur: -7 a cada oponente). Não mexe em quem não tem máximo
   */
  soma?: number;
  /**
   * continuo com afeta de zona pilha: só a primeira mágica do turno que bate em afeta (Rain of Riches: "the first spell you cast each turn that..."); reduzCusto deHabil: só a primeira habilidade ativada que você ativa a cada turno (seu ou não) de um objeto que bata em afeta; as já ativadas neste turno contam mesmo sem a redução (Tezzeret, Betrayer of Flesh: "The first activated ability of an artifact you activate each turn costs {2} less")
   */
  primeiraNoTurno?: true;
  /**
   * naoPodeSerAtacado {afeta 'este', se?}: o planeswalker não pode ser atacado (508.1b; The Aetherspark). lealdadeInstantanea {afeta 'este' (com se) ou 'voce' num emblema}: ativar as habilidades de lealdade no turno de qualquer jogador quando poderia conjurar uma instantânea (606.3; Teferi, Master of Time; The Wandering Emperor). multiplicaMana {afeta 'voce', qtd, f opcional}: permanente que você vira para mana produz qtd vezes aquela mana (614.1a; "three times as much": Nyxbloom Ancient; com f só o virado que bate em f: "If you tap a basic land for mana", Virtue of Strength; os gatilhos de mana somam sem multiplicar); darBlitz: as mágicas suas que batem em afeta têm blitz (702.152) pelo custo de mana delas (Henzie "Toolbox" Torre); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew); darRondar: as mágicas suas que batem em afeta têm rondar com o custo 'custo' (Hunting Velociraptor, 702.76); darRondar: as mágicas suas que batem em afeta têm rondar com este custo (Hunting Velociraptor) | manaComoQualquerCor (afeta 'este', cor): a mana daquela cor paga qualquer cor nos custos das habilidades ativadas desta (Quicksilver Elemental); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | naoPerdeJogo (afeta voce): você não pode perder o jogo e seus oponentes não podem vencer (Platinum Angel; dado por modificar dura sempre: The Book of Exalted Deeds); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | atacaSozinha (afeta 'este'): só pode atacar sozinha (506.5, 508.1c; Master of Cruelties) | naoAtacaJaAtacado (afeta 'este'): não ataca um jogador que já atacou neste turno (combate extra; Port Razer, Bloodthirster) | bloqueiaMais (afeta 'este' ou filtro, qtd número): pode bloquear mais qtd criaturas por combate, somando (509.1b; Brave the Sands, Foriysian Totem) | bloqueadaPorUmSo (afeta 'este' ou 'equipada'): não pode ser bloqueada por mais de uma criatura (509.1b; Alpha Authority) | naoPodeAtacar com contra num efeitoTemporario com em: aquelas não atacam você nem seus planeswalkers (Illusionist's Gambit) | darReplicar (afeta = filtro da mágica): as mágicas suas que batem têm replicar com custo = o custo de mana delas (Hatchery Sliver, 702.56); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew); darRondar: as mágicas suas que batem em afeta têm rondar com o custo 'custo' (Hunting Velociraptor, 702.76); darRondar: as mágicas suas que batem em afeta têm rondar com este custo (Hunting Velociraptor) | manaComoQualquerCor (afeta 'este', cor): a mana daquela cor paga qualquer cor nos custos das habilidades ativadas desta (Quicksilver Elemental); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | naoPerdeJogo (afeta voce): você não pode perder o jogo e seus oponentes não podem vencer (Platinum Angel; dado por modificar dura sempre: The Book of Exalted Deeds); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | vangloriarDuas (afeta voce): suas criaturas vangloriam duas vezes em cada turno seu (Birgi, 702.142a); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew); darRondar: as mágicas suas que batem em afeta têm rondar com o custo 'custo' (Hunting Velociraptor, 702.76); darRondar: as mágicas suas que batem em afeta têm rondar com este custo (Hunting Velociraptor) | manaComoQualquerCor (afeta 'este', cor): a mana daquela cor paga qualquer cor nos custos das habilidades ativadas desta (Quicksilver Elemental); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | naoPerdeJogo (afeta voce): você não pode perder o jogo e seus oponentes não podem vencer (Platinum Angel; dado por modificar dura sempre: The Book of Exalted Deeds); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | atacaSozinha (afeta 'este'): só pode atacar sozinha (506.5, 508.1c; Master of Cruelties) | naoPodeAtacar com contra num efeitoTemporario com em: aquelas não atacam você nem seus planeswalkers (Illusionist's Gambit) | darReplicar (afeta = filtro da mágica): as mágicas suas que batem têm replicar com custo = o custo de mana delas (Hatchery Sliver, 702.56); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew); darRondar: as mágicas suas que batem em afeta têm rondar com o custo 'custo' (Hunting Velociraptor, 702.76); darRondar: as mágicas suas que batem em afeta têm rondar com este custo (Hunting Velociraptor) | manaComoQualquerCor (afeta 'este', cor): a mana daquela cor paga qualquer cor nos custos das habilidades ativadas desta (Quicksilver Elemental); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) | naoPerdeJogo (afeta voce): você não pode perder o jogo e seus oponentes não podem vencer (Platinum Angel; dado por modificar dura sempre: The Book of Exalted Deeds); oponentesNaoProcuram: mágicas e habilidades dos seus oponentes não fazem o controlador delas procurar no grimório (Ashiok, Dream Render); darLoucura: as cartas de afeta que não estão no campo têm loucura com custo = o custo de mana delas (Falkenrath Gorger); naoPodeAtivar: os objetos de 'afeta' não ativam habilidades (Linvala, Keeper of Silence; Myrel); 'semMana' em nenhum caso: escrever na falta; deveBloquear: os afetados bloqueiam se puderem (Brutal Hordechief), e com 'atacante' bloqueiam aquele atacante (Fighter Class, Tolsimir) equiparComoInstantanea: no seu turno, equipar na velocidade de instantânea; primeiroEquiparGratis: o 1º equipar de cada turno seu custa {0} (Forge Anew) · ativaComoPressa: as criaturas de afeta (filtro) ativam habilidades com {T}/{Q} como se tivessem pressa (Thousand-Year Elixir); atacar não · revelaTopo: "play with the top card of your library revealed" (todos veem o topo do grimório do controlador: Conspicuous Snoop) · naoDesvira (afeta 'este', 'equipada' ou filtro): não desvira na etapa de desvirar do controlador (502.3; Grim Monolith, Dance of the Dead, Intruder Alarm) · podeNaoDesvirar (afeta 'este'): na etapa de desvirar o controlador escolhe se desvira (502.3, "you may choose not to untap": Sand Silos) · maxCompras {afeta 'cadaOponente', qtd}: cada oponente não compra mais que qtd cartas por turno (Narset, Parter of Veils) · maxDesvirar {afeta 'cadaJogador', qtd, f opcional}: no passo de desvirar, cada afetado desvira no máximo qtd permanentes que batem em f (Winter Orb: 1 terreno; Static Orb: 2 permanentes) · lealdadeDuas (afeta voce): as habilidades de lealdade dos seus planeswalkers ativam duas vezes por turno em cada um (Oath of Teferi, 606.3) · maxAtacantesNeste {afeta 'este', qtd}: no máximo qtd criaturas atacam este planeswalker por combate (The Eternal Wanderer, 508.1c) · oponentesBuscamTopo {afeta 'cadaOponente', qtd}: quem procura num grimório só vê as qtd cartas do topo (Aven Mindcensor) · foraDoCampo {afeta 'este', tipo, sub, pBase, rBase}: enquanto não está no campo tem também esses tipos e P/R (Grist, 604.3)
   */
  modo:
    | 'continuo'
    | 'copiaMais'
    | 'reduzCusto'
    | 'aumentaCusto'
    | 'maoMax'
    | 'dobraGatilhoEntrar'
    | 'terraExtra'
    | 'custoAlternativo'
    | 'naoPodeConjurar'
    | 'naoPodeEntrar'
    | 'deveAtacar'
    | 'incitado'
    | 'atacaComDefensor'
    | 'deveAtacarFonte'
    | 'suspeita'
    | 'naoPodeAtacar'
    | 'naoPodeBloquear'
    | 'naoPodeSerBloqueada'
    | 'naoPodeSerSacrificada'
    | 'gatilhoNaoTiraFicha'
    | 'conjurarComLampejo'
    | 'desviraNoTurnoDeOutro'
    | 'comoSemAntimagia'
    | 'vidaNaoMuda'
    | 'naoPerdeVida'
    | 'naoPerdeJogo'
    | 'maxAtacantes'
    | 'protecaoJogador'
    | 'ptDefinido'
    | 'danoNaoPrevenivel'
    | 'podeJogar'
    | 'podeOlhar'
    | 'dobraGatilho'
    | 'naoDispara'
    | 'ataqueCusta'
    | 'bloqueioCusta'
    | 'naoPodeAtivar'
    | 'ganhaAtivadas'
    | 'deveBloquear'
    | 'deveSerBloqueada'
    | 'danoPelaResist'
    | 'tripulaComMais'
    | 'selaComMais'
    | 'darFuga'
    | 'darRetrace'
    | 'darBis'
    | 'semRegraLenda'
    | 'radiacaoGanhaVida'
    | 'darLoucura'
    | 'oponentesNaoProcuram'
    | 'controlaBusca'
    | 'custoProibido'
    | 'naoGanhaVida'
    | 'equiparComoInstantanea'
    | 'primeiroEquiparGratis'
    | 'darRondar'
    | 'manaComoQualquerCor'
    | 'vidaPorCor'
    | 'atacaSozinha'
    | 'naoAtacaJaAtacado'
    | 'maxAtacantesNeste'
    | 'oponentesBuscamTopo'
    | 'foraDoCampo'
    | 'darReplicar'
    | 'darBlitz'
    | 'bloqueadaPorUmSo'
    | 'bloqueiaMais'
    | 'vangloriarDuas'
    | 'lealdadeDuas'
    | 'naoPodeSerAtacado'
    | 'lealdadeInstantanea'
    | 'ativaComoPressa'
    | 'revelaTopo'
    | 'direcaoAtaque'
    | 'naoDesvira'
    | 'podeNaoDesvirar'
    | 'pularCompra'
    | 'soComoFeitico'
    | 'maxCompras'
    | 'maxBloqueadores'
    | 'bloqueadaPorMinimo'
    | 'manaFica'
    | 'maxDesvirar'
    | 'multiplicaMana';
  afeta?: RxFiltro | RxJogador | ('este' | 'equipada');
  p?: RxQtd;
  r?: RxQtd;
  /**
   * continuo com tipo: P/R base [p, r]; 'vm' = cada afetado com P/R base iguais ao seu valor de mana (Starfield of Nyx, March of the Machines)
   */
  pt?: unknown[] | 'vm';
  kw?: RxKw[];
  tipo?: string[];
  habil?: {
    atv?: unknown[];
    gat?: unknown[];
  };
  qtd?: RxQtd;
  /**
   * ataqueCusta/bloqueioCusta: quanto o controlador paga por criatura atacante/bloqueadora (vezes qtd, se houver: Sphere of Safety). Pago ao fechar a declaração (CR 508.1d/h, 509.1d/f); quem não paga não ataca/bloqueia
   */
  custo?: RxMana;
  /**
   * reduzCusto com custo e qtd: tira o símbolo colorido uma vez por unidade; ouUm: o símbolo que não achar a cor no custo tira {1} ("costs {U} (or {1}) less … for each land you control with a flood counter", Eluge)
   */
  ouUm?: true;
  se?: RxCond;
  /**
   * CR 613: '1','2','3','4','5','6','7a'…'7d'; o conversor preenche
   */
  camada?: string;
  /**
   * zona de origem (reduzCusto/podeJogar; reduzCusto com afeta filtro: só a mágica conjurada dessa zona, "spells you cast from exile" — uma estática por zona: Doc Aurlock; no aumentaCusto é deZonas, Aven Interrupter); reduzCusto aoMirar sem deHabil: filtro da mágica conjurada (Strong Back: {sub:['Aura']})
   */
  de?: RxZona | RxFiltro;
  /**
   * podeJogar: custo adicional ao conjurar daquela zona (Exploration Broodship: sacrificar um terreno, 601.2b)
   */
  custoAd?: RxCustoAtv;
  /**
   * podeJogar: efeitos ao usar a permissão, com doEvento = a carta jogada (a mágica na pilha ou o terreno no campo); cada efeito pode ter se (filtro na carta: 'If you cast a creature spell this way'). Serra Paragon
   */
  aoJogar?: unknown[];
  /**
   * podeJogar de 'exilio': a mágica conjurada por esta permissão paga vida igual ao valor de mana em vez do custo de mana (Valgavoth, Terror Eater; 118.9, 119.4)
   */
  pagarVida?: true;
  /**
   * podeJogar: a mágica conjurada por esta permissão vai para o exílio em vez do cemitério (Kess, Dissident Mage) | podeJogar: a mágica conjurada assim vai para o exílio em vez do cemitério (Kess: 'If a spell cast this way would be put into your graveyard, exile it instead')
   */
  exilaAoSair?: boolean;
  limite?: number;
  gratis?: boolean;
  /**
   * darBlitz: os custos de blitz que você paga custam {1} a menos por vez que você conjurou seu comandante da zona de comando neste jogo (Henzie "Toolbox" Torre)
   */
  menosPorComando?: boolean;
  /**
   * poder definido (CDA, camada 7a)
   */
  pBase?: RxQtd;
  rBase?: RxQtd;
  /**
   * custoAlternativo: o que paga em vez do custo de mana. Em afeta, zona "mao" só quando o Oracle diz "from your hand"; "spells you cast" sem zona = zona "qualquer" (comandante, cemitério, exílio, topo; 601.2b)
   */
  pagar?: RxCustoAtv;
  /**
   * naoPodeConjurar: quais mágicas
   */
  f?: RxFiltro;
  /**
   * dobraGatilho/naoDispara: só gatilhos destes eventos, lidos pela causa (700.4): "sai" vale para todo gatilho de saída do campo (morre, vai ao cemitério vindo do campo, sacrificado); "morre" também para "vai ao cemitério vindo do campo" de criatura
   */
  evs?: string[];
  /**
   * dobraGatilho: vale também para os gatilhos das mágicas na pilha que batem o afeta ("a triggered ability of a colorless spell you control": Echoes of Eternity)
   */
  magicas?: boolean;
  /**
   * dobraGatilho/naoDispara: objeto que causa o evento
   */
  causa?: RxFiltro;
  /**
   * continuo: perde estes tipos (deus com devoção baixa)
   */
  tiraTipo?: string[];
  /**
   * continuo afeta 'este' (camada 4, 613.1d; 205.3): ganha os tipos de criatura dos objetos que batem f, além dos seus; junta 'ultimo': só os do de ts mais novo ("creature types of the last creature card exiled with it. It's still a Shapeshifter", Duplicant)
   */
  subDe?: {
    f: RxFiltro;
    junta?: 'ultimo';
  };
  /**
   * continuo: os afetados perdem estas palavras-chave (Colossus Hammer: "and loses flying")
   */
  tiraKw?: RxKw[];
  /**
   * continuo com tiraKw: "can't have or gain" — tira as do tiraKw vindas de qualquer fonte, também as dadas depois (timestamp maior) e de marcador (Archetype of Imagination, 613.1f)
   */
  barraKw?: true;
  /**
   * manaFica: a mana que sairia da reserva vira incolor em vez de sumir (Horizon Stone, Kruphix; 106.4)
   */
  incolor?: true;
  /**
   * manaFica: a mana que sairia da reserva vira desta cor em vez de sumir (Ozai, the Phoenix King: 'that mana becomes red instead'; 106.4). incolor true é o mesmo com {C}
   */
  viraCor?: 'W' | 'U' | 'B' | 'R' | 'G';
  /**
   * continuo: os afetados perdem todas as habilidades (CR 613.1f, camada 6; Poppet Factory). O que foi dado depois (timestamp maior, 613.7) fica
   */
  tiraTudo?: true;
  /**
   * naoPodeAtivar: as habilidades de mana e de lealdade continuam liberadas ("can't activate abilities that aren't mana abilities or loyalty abilities", Overwhelming Splendor)
   */
  excetoManaLealdade?: true;
  /**
   * continuo afeta equipada: a permanente passa a ter este nome ("is named Legitimate Businessperson", Witness Protection; CR 201.2); filtros por nome e a regra da lenda leem o novo
   */
  nome?: string;
  /**
   * continuo afeta equipada: os tipos de criatura viram só os de sub ("is a black Zombie", Nim Deathmantle; CR 205.1b)
   */
  trocaSub?: boolean;
  /**
   * naoPodeAtacar/ataqueCusta: o defensor (jogador e/ou permanente) · atacaComDefensor afeta este com jog 'atacouVoceUltimoTurno': só pode atacar (como sem defensor) os jogadores que atacaram você no último turno deles, não os planeswalkers (Weathered Sentinels) · naoPodeAtacar com contra {jog voce} e afeta filtro num efeitoTemporario: as que batem não atacam você nem seus planeswalkers; dentro do repetirCada, ctrl 'cadaAtual' fica preso no jogador da vez (Orzhov Advokist)
   */
  contra?: {
    jog?: RxJogador;
    f?: RxFiltro;
  };
  /**
   * aumentaCusto: só as mágicas conjuradas de uma destas zonas (Aven Interrupter: cemiterio e exilio)
   */
  deZonas?: ('mao' | 'cemiterio' | 'exilio' | 'grimorio' | 'comando')[];
  /**
   * aumentaCusto: só fora do turno de quem conjura (Defense Grid)
   */
  foraDoTurno?: true;
  /**
   * reduzCusto afeta 'este' (qtd número): "this spell costs {N} less to cast if it targets …" — o desconto vale se o alvo 0 escolhido também é legal para este alvo (601.2f depois de 601.2c; Not of This World: mágica ou habilidade que mira criatura sua de poder 7+)
   */
  seAlvo?: RxAlvo;
  /**
   * aumentaCusto/reduzCusto: só mágicas/habilidades que miram o afetado (reduzCusto aoMirar: com deHabil, habilidades — Professor Hojo; sem deHabil, com de = filtro da mágica — Strong Back: Aura que mira a encantada)
   */
  aoMirar?: boolean;
  /**
   * aumentaCusto: de quem são as mágicas
   */
  quem?: RxJogador;
  /**
   * aumentaCusto/reduzCusto: vale para habilidades, não mágicas (Forensic Gadgeteer)
   */
  deHabil?: boolean;
  /**
   * danoNaoPrevenivel: só o dano de combate ("combat damage can't be prevented": Frenzied Baloth; com afeta = filtro da fonte: Questing Beast)
   */
  combate?: true;
  /**
   * naoPodeSerBloqueada / naoPodeBloquear: filtro de QUEM bloqueia (Amrou Kithkin)
   */
  por?: RxFiltro;
  /**
   * subtipos que o continuo dá além dos tipos (Ashaya: tipo Land + sub Forest; 305.6/305.7)
   */
  sub?: string[];
  /**
   * continuo: o objeto passa a ter SÓ estas cores (Nim Deathmantle 'B'; Leyline of the Guildpact 'WUBRG'); manaFica (afeta 'voce'): a mana destas cores não esvazia da sua reserva entre etapas e fases (Omnath, Locus of Mana, 106.4)
   */
  cores?: string;
  /**
   * deveBloquear: o atacante que o afetado tem de bloquear se puder (doEvento = a criatura que atacou)
   */
  atacante?: RxObjeto;
  /**
   * deveBloquear: e quem controla o efeito escolhe como as afetadas bloqueiam (Brutal Hordechief, 509.1)
   */
  voceEscolhe?: boolean;
  /**
   * darFuga: exilar N outras do cemitério (Underworld Breach; com custo: fuga de custo fixo, The Grim Captain's Locker; em efeitoTemporario/emblema também vale, como darRetrace) · podeJogar: custo a mais de exilar N outras do cemitério (Kotis)
   */
  exilar?: number;
  /**
   * custoProibido: o que nenhum jogador pode pagar para conjurar mágicas ou ativar habilidades (Angel of Jubilation: vida e sacrificar criatura; inclui a vida do mana phyrexiano)
   */
  proibe?: ('vida' | 'sacrificarCriatura')[];
  /**
   * condição do jogador afetado (naoPodeConjurar: o jogador; naoPodeAtacar: o controlador da criatura) — Angelic Arbiter: 'each opponent who cast a spell / attacked with a creature this turn'
   */
  seJog?: 'atacouNoTurno' | 'conjurouNoTurno';
  /**
   * reduzCusto: o custo de mana não fica abaixo de N manas (Forensic Gadgeteer: 'can't reduce the mana in that cost to less than one mana')
   */
  minimo?: number;
  /**
   * manaComoQualquerCor: a cor da mana que vale por qualquer cor ("spend blue mana as though it were mana of any color"); vidaPorCor: a cor cujo símbolo pode ser pago com 2 de vida (K'rrik: "for each {B} in a cost, you may pay 2 life")
   */
  corMana?: 'W' | 'U' | 'B' | 'R' | 'G';
  /**
   * ganhaAtivadas: a mana paga como se fosse de qualquer cor nos custos das habilidades ganhas (Drana and Linvala: 'You may spend mana as though it were mana of any color to activate those abilities', CR 609.4b); podeJogar: a mana paga como se fosse de qualquer tipo para conjurar o que a permissão deixa (Tinybones: "mana of any type can be spent to cast those spells")
   */
  qualquerCor?: boolean;
  /**
   * ganhaAtivadas: só as habilidades de lealdade dos objetos de f (Nicol Bolas, Dragon-God: "has all loyalty abilities of all other planeswalkers on the battlefield")
   */
  soLealdade?: true;
  /**
   * ganhaAtivadas: cada habilidade ganha só uma vez por turno (The Enigma Jewel, Locus of Enlightenment: "You may activate each of those abilities only once each turn")
   */
  ganhaUmaPorTurno?: true;
  /**
   * reduzCusto aoMirar: só a primeira habilidade ativada que você ativa no seu turno mirando o afetado (Professor Hojo)
   */
  primeiraNoSeuTurno?: boolean;
  /**
   * danoNaoPrevenivel: só o dano de combate ("combat damage can't be prevented", Frenzied Baloth); sem ele vale para todo dano
   */
  soCombate?: true;
  /**
   * naoPerdeJogo: só não perde por vida ≤ 0 (704.5a: "don't lose the game for having 0 or less life", Pact Weapon); veneno, grimório vazio e dano de comandante continuam
   */
  soVida?: true;
  /**
   * reduzCusto: só o custo da ação especial (116.2), não de mágica: "plotting cards from your hand costs {2} less" (Doc Aurlock, tramar), "unlock costs you pay cost {1} less" (Inquisitive Glimmer, destrancar)
   */
  acao?: 'tramar' | 'destrancar';
  /**
   * reduzCusto deHabil: só as habilidades dessa palavra-chave ("ninjutsu abilities you activate cost {1} less to activate", Silver-Fur Master; equipar = soEquipar)
   */
  soHab?: 'equipar' | 'ninjutsu';
  /**
   * reduzCusto deHabil: não vale para habilidade de mana (605.1a): "abilities you activate that aren't mana abilities cost {2} less" (Zirda, the Dawnwaker)
   */
  semMana?: true;
  /**
   * reduzCusto deHabil aoMirar: só as habilidades de equipar ("equip abilities you activate that target enchanted creature cost {3} less", Strong Back)
   */
  soEquipar?: true;
  /**
   * naoPodeAtivar: "unless they're mana abilities" — as habilidades de mana continuam ativando (Pithing Needle)
   */
  menosMana?: boolean;
  /**
   * podeJogar: a mágica conjurada por esta permissão ganha estas palavras-chave até o fim do turno, na permanente em que virar ("If you cast a creature spell this way, it gains haste until end of turn", Thundermane Dragon)
   */
  kwConj?: {}[];
  /**
   * podeJogar: só conjurar ("you may cast … spells from"): terreno não é jogado por esta permissão (305.9; Exploration Broodship, Muldrotha nos tipos não terreno)
   */
  soConjurar?: true;
}

/**
 * substituição (CR 614): quando o evento ev for acontecer com quem, faz 'muda' ou 'emVez'
 */
export interface RxSubst {
  /**
   *  viradaParaCima (quem.este, muda.marcadores): "As this creature is turned face up, put N counters on it" (708.8; Hooded Hydra) · copiada (quem.este, muda.impedir): esta mágica não pode ser copiada (Display of Power; M.criarCopia recusa) · ganhaVida: só o GANHO de vida (jog + muda soma/mult: Angel of Vitality, Bilbo, The Wind Crystal); vidaMuda pega ganho e perda · moer: "would mill" (jog + muda.soma: mói N a mais — The Water Crystal) · explorar: quem (a criatura que exploraria) + muda.mult: explora N vezes (Topography Tracker) · proliferar: jog voce + muda.mult: prolifera N vezes (Tekuthal) · moeda: jog voce + muda.mult 2: "if you would flip a coin, instead flip two coins and ignore one" (Krark's Thumb; 705.3): joga mult moedas e fica com a que ganha; duas fontes multiplicam · turnoExtra: jog + muda.impedir: o jogador pula o turno extra (Trouble in Pairs) · perdeVida: a PERDA de vida, inclusive a que vem de dano (120.3a); pagar vida não muda (jog + se + muda soma/mult: Bloodletter of Aclazotz)
   */
  ev:
    | 'entra'
    | 'ficha'
    | 'marcador'
    | 'morre'
    | 'vaiCemiterio'
    | 'dano'
    | 'compra'
    | 'anulada'
    | 'copiada'
    | 'vidaMuda'
    | 'ganhaVida'
    | 'perdeVida'
    | 'moer'
    | 'explorar'
    | 'proliferar'
    | 'turnoExtra'
    | 'viradaParaCima'
    | 'moeda';
  quem?: RxFiltro;
  muda?: {
    /**
     * ev entra, quem este: "enters under the control of an opponent of your choice" (614.12/110.2a) — quem a poria escolhe o oponente e ela já entra sob o controle dele (entrada.ts M.ctrlNaEntrada; Xantcha, Sleeper Agent)
     */
    ctrl?: 'oponenteEscolhido';
    virada?: boolean;
    mult?: number;
    /**
     * a mais: número, ou quantidade contada (dano: Fated Firepower, marcadores de fogo nela)
     */
    soma?: RxQtd;
    /**
     * entra com estes marcadores a mais: {tipo: qtd}
     */
    marcadores?: {
      [k: string]: RxQtd;
    };
    /**
     * ev entra: entra também com estes subtipos, além dos seus ("and as a Mutant in addition to its other types", Master Biomancer)
     */
    sub?: string[];
    para?: RxZona;
    /**
     * dano (jog voce): o dano que deixaria sua vida abaixo de 1 a deixa em 1 (Serra the Benevolent, Worship)
     */
    vidaMin?: 1;
    prevenir?: boolean;
    /**
     * o evento não acontece (não pode ser anulada)
     */
    impedir?: boolean;
    /**
     * cria também esta ficha (Peregrin Took)
     */
    maisFicha?: RxToken;
    /**
     * em vez disso cria uma de cada (Academy Manufactor)
     */
    trocaPor?: RxToken[];
    /**
     * dano cai à metade, arredondada para baixo
     */
    metade?: boolean;
    /**
     * no máximo N (previne todo menos N)
     */
    teto?: number;
    /**
     * com prevenir: cria uma desta ficha para cada 1 de dano prevenido assim (Inkshield, CR 615)
     */
    fichaPorDano?: RxToken;
    /**
     * quantas fichas a mais (padrão 1)
     */
    maisQtd?: number;
    /**
     * dano: se for menor, vira esta quantidade ("deals damage equal to Ojer Axonil's power instead")
     */
    piso?: RxQtd;
    /**
     * dano (jog 'voce'): o dano que seria causado a você é causado à criatura encantada por esta Aura (614.9; Pariah: "All damage that would be dealt to you is dealt to enchanted creature instead")
     */
    redirecionar?: 'encantada';
  };
  aMenosQue?: {
    quem?: RxJogador;
    custo?: RxCustoAtv;
  };
  emVez?: RxFxs;
  talvez?: boolean;
  /**
   * compra com talvez: "you may instead choose X or Y and …" (Abundance, 614.1a): na pergunta de compra (com o dragar) cada opção vira uma escolha; a escolhida roda no lugar da compra
   *
   * @minItems 2
   */
  opcoes?: [RxFxs, RxFxs, ...RxFxs[]];
  jog?: RxJogador;
  combate?: boolean;
  /**
   * fonte do evento; na anulada, quem anula: a mágica na pilha que bate o filtro ("can't be countered by blue or black spells", Autumn's Veil: por {cor:[U,B]}); habilidade e regra não batem
   */
  por?: RxFiltro;
  se?: RxCond;
  /**
   * tipo do marcador ('+1/+1', 'loyalty'…)
   */
  marc?: string;
  /**
   * compra: exceto a primeira carta que o jogador compra no turno/passo (Bard, como o gat naoPrimeira)
   */
  naoPrimeira?: boolean;
  /**
   * dano com muda.prevenir: efeitos da própria substituição depois de prevenir; conta resultado = o dano prevenido (Bloatfly Swarm)
   */
  depois?: RxFxs;
  /**
   * controlarTurno: depois do turno controlado, o jogador tem um turno extra (Emrakul, the Promised End; CR 722)
   */
  extraDepois?: true;
  /**
   * ev ficha com muda.maisFicha: uma a mais POR ficha criada ("plus that many 1/1 Squirrels", Chatterfang)
   */
  porFicha?: true;
  /**
   * ev marcador: só quando quem põe os marcadores é você (oponente: um oponente seu, Vorinclex) ("if you would put one or more counters", Innkeeper's Talent); com jog cadaJogador vale em qualquer jogador
   */
  poe?: 'voce' | 'oponente';
}

/**
 * outra face (dupla face, aventura, split, modal): mesmos campos da carta, sem v/id/oracleHash/rev
 */
export interface RxFace {
  /**
   * nome oficial (frente, para dupla face)
   */
  n: string;
  custo?: RxMana;
  /**
   * valor de mana
   */
  vm?: number;
  /**
   * identidade de cor (CR 903.4)
   */
  ci?: string;
  cores?: string;
  tipos: (
    'Creature' | 'Artifact' | 'Enchantment' | 'Land' | 'Planeswalker' | 'Instant' | 'Sorcery' | 'Battle' | 'Kindred'
  )[];
  super?: ('Legendary' | 'Basic' | 'Snow' | 'World')[];
  /**
   * subtipos (Goblin, Equipment, Aura, Forest, Saga, Adventure…)
   */
  sub?: string[];
  /**
   * [poder, resistência]; '*' quando definido por estática cda
   *
   * @minItems 2
   * @maxItems 2
   */
  pt?: [number | string, number | string];
  /**
   * lealdade inicial
   */
  leal?: number;
  kw?: RxKw[];
  atv?: RxAtv[];
  gat?: RxGat[];
  est?: RxEst[];
  subst?: RxSubst[];
  /**
   * efeito ao resolver (mágica instantânea/feitiço)
   */
  fx?: RxFxs;
  /**
   * alvos escolhidos ao conjurar, referidos em fx por {"alvo":i}
   */
  alvos?: RxAlvo[];
  forma?: 'normal' | 'duplaFace' | 'aventura' | 'split' | 'modal' | 'flip';
  /**
   * frases do Oracle (texto original, em inglês) que o motor ainda não sabe fazer; o motor joga o resto e a tela avisa
   */
  falta?: string[];
  /**
   * custo adicional para conjurar (além da mana)
   */
  custoAd?: RxCustoAtv;
  /**
   * custo a mais para cada alvo além do primeiro (Fireball)
   */
  impostoPorAlvo?: RxMana;
}

/**
 * UMA forma de contar (27/11, src/motor/contagem.ts): de = de quem/onde, o = o que se lê, junta = como junta vários. Ex.: poder deste = {de:'este', o:'poder'}; soma do poder das suas criaturas = {de:{f:{tipo:['Creature'],ctrl:'voce',zona:'campo'}}, o:'poder', junta:'soma'}; maior nº descartado por um jogador = {de:'lembradas', o:'quantos', junta:'maiorPorDono'}. Nunca criar nome novo: combinar de/o/junta.
 */
export interface RxContagem {
  /**
   * este | {alvo:N} | {f:filtro} | voce | oponentes | jogadores | turno (o que aconteceu neste turno) | combate | evento (o do gatilho) | lembradas (as do efeito anterior) | sacrificadas (custo) | desanexadas (custo desanexar) | cada (o da vez no repetirCada) | X | resultado | escolhido | se | viradas (as viradas para pagar o custo: estação)
   */
  de:
    | (
        | 'atacado'
        | 'este'
        | 'voce'
        | 'turno'
        | 'combate'
        | 'oponentes'
        | 'jogadores'
        | 'X'
        | 'resultado'
        | 'moedas'
        | 'dado'
        | 'dadoOutro'
        | 'escolhido'
        | 'lembradas'
        | 'evento'
        | 'sacrificadas'
        | 'exiladasCusto'
        | 'desanexadas'
        | 'cada'
        | 'tipoMaisComum'
        | 'equipada'
        | 'se'
        | 'custo'
        | 'viradas'
        | 'reveladas'
      )
    | {
        alvo: number;
      }
    | {
        f: RxFiltro;
      };
  /**
   * o que se lê; sem o = o próprio valor (X, resultado, escolhido, se); danoForaCombateOponentes (de turno): soma do dano fora de combate causado aos seus oponentes neste turno (Chandra's Incinerator); anexos (de cada, com f opcional, só estática): quantos objetos presos ao afetado batem em f (Bruenor: "+2/+0 for each Equipment attached to it"); tipoEmComum (de cada, só estática): as outras criaturas no campo, de qualquer jogador, que dividem um tipo de criatura com o objeto afetado (Coat of Arms); mesmoNome (de cada, só estática, f opcional): as outras permanentes no campo com o mesmo nome do objeto afetado que batem em f (Mirror Box); poderAcimaDeste (de {alvo:N}) = poder do alvo menos o deste, 0 se não for maior (Conformer Shuriken); poderBase (de cada): o poder BASE do objeto da vez (o P do dado, 7b, sem 7c–d; com menos: "equal to the difference", Sovereign Okinec Ahau); tentacoes (de voce): quantas vezes o Anel te tentou nesta partida; jogadores (de: evento) = quantos jogadores o dano de combate do disparo único (danoUmaVez) feriu; excesso (de: turno; quem oponentes) = quantas vezes uma criatura/planeswalker sua (ou dos oponentes) levou dano excedente neste turno (120.10, Rith); aoCemiterio (de turno): cartas suas postas no seu cemitério vindas da mão ou do grimório neste turno (Welcome the Dead); doCampoAoCemiterio (de turno): permanentes de qualquer jogador (fichas também) que foram do campo a um cemitério neste turno (Ashen Reaper); cores (de voce): nº de cores da identidade dos seus comandantes (War Room) | o que se lê; sem o = o próprio valor (X, resultado, escolhido, se); poderAcimaDeste (de {alvo:N}) = poder do alvo menos o deste, 0 se não for maior (Conformer Shuriken); manaGasta (de evento conjura): a mana gasta para conjurar (Liberator); tentacoes (de voce): quantas vezes o Anel te tentou nesta partida; alvos (de evento, com f): quantos alvos distintos da mágica do evento batem no filtro f (Arcee: "put that many +1/+1 counters"); marcadores (de custo): os tirados no custo "remove one or more" (Arcee); cartasAoCemiterio (de turno, quem encantado/cadaAtual): cartas postas no cemitério do jogador vindas de qualquer zona neste turno (Fraying Sanity); valorX (de evento conjura): o X escolhido para a mágica conjurada (Zaxara); vezesDoComando (de evento): quantas vezes o objeto do evento já foi conjurado da zona de comando, contando esta (903.8, Opal Palace); tipos (de lembradas, junta diferentes): quantos tipos de carta há entre as lembradas (Kefka, Court Mage)
   */
  o?:
    | 'quantos'
    | 'poder'
    | 'resist'
    | 'vm'
    | 'grimorio'
    | 'vida'
    | 'mao'
    | 'cores'
    | 'marcadores'
    | 'kicker'
    | 'coresPagas'
    | 'maiorPoderConj'
    | 'tiposMarcador'
    | 'vidaInicial'
    | 'devocao'
    | 'dominio'
    | 'impostoCmd'
    | 'turnos'
    | 'magias'
    | 'descartes'
    | 'ataques'
    | 'resolvidas'
    | 'vidaGanha'
    | 'compras'
    | 'vidaPerdida'
    | 'resolucoesDestaHab'
    | 'oponentesAtacados'
    | 'oponentesAtacadosNoTurno'
    | 'oponentesDanoCombate'
    | 'sacrificadas'
    | 'exiladasCusto'
    | 'manaGasta'
    | 'entraram'
    | 'atacantes'
    | 'atacantesEmVoce'
    | 'maior'
    | 'dano'
    | 'nome'
    | 'tipos'
    | 'poderAcimaDeste'
    | 'poderBase'
    | 'tentacoes'
    | 'comandanteConjurado'
    | 'cemiterio'
    | 'jogadores'
    | 'excesso'
    | 'aoCemiterio'
    | 'doCampoAoCemiterio'
    | 'alvos'
    | 'tipoEmComum'
    | 'mesmoNome'
    | 'cartasAoCemiterio'
    | 'energiaPaga'
    | 'masmorrasCompletas'
    | 'vmMagias'
    | 'reserva'
    | 'morreram'
    | 'valorX'
    | 'vezesDoComando'
    | 'anexos'
    | 'danoForaCombateOponentes'
    | 'terrenosJogados';
  /**
   * só os que batem — turno/entraram (Éowyn, Shieldmaiden: outro Humano seu); turno/sacrificadas ("if you sacrificed a Food this turn": {sub:['Food']}); lembradas: só as lembradas que batem ("if you discarded a nonland card": Ledger Shredder)
   */
  f?: RxFiltro;
  /**
   * controladores (de lembradas, o quantos): quantos jogadores distintos controlavam as do efeito anterior, pelo LKI ("for each player who controlled a permanent destroyed this way", Shai-Hulud); ultimo (poder/resist, de {f}): o do objeto que chegou por último à zona, o de ts mais novo ("the last creature card exiled with it", Duplicant); menor (de jogadores, o grimorio): o menor grimório da mesa ("if a library has twenty or fewer cards", Shelldock Isle: max 20); quantos (turno/vidaPerdida, quem jogadores): quantos jogadores perderam vida no turno (Reaper's Scythe); repetidas (o vm, de {f}): quantos têm o mesmo vm de outro (Vault 21: House Gambit); vários objetos: soma | maior | diferentes | maiorPorDono (sem junta = quantos são)
   */
  junta?:
    'soma' | 'maior' | 'maiorPorDono' | 'controladores' | 'diferentes' | 'repetidas' | 'quantos' | 'menor' | 'ultimo';
  /**
   * o: marcadores — tipo do marcador ('+1/+1', 'lore', 'energy', 'poison'…); sem marc = todos os tipos (também de {f} com junta soma: Lux Artillery, Maester Seymour)
   */
  marc?: string;
  /**
   * o: devocao — cores (W U B R G) ou 'escolhida'; o: manaGasta (de este) — só a mana gasta destes tipos (W U B R G C), adamante: "if at least three colorless mana was spent to cast this spell" (Desecrate Reality)
   */
  cores?: string;
  /**
   * de: turno — de quem (padrão: você; cadaAtual = o jogador da vez no repetirCada); encantado = o jogador que esta Aura encanta; jogadores = você e os oponentes (com junta soma/maior: "if a player lost 4 or more life this turn"); doEvento (só vidaPerdida) = o jogador do evento: "if that player lost less than 8 life this turn" (Lolth, emblema)
   */
  quem?: 'oponentes' | 'cadaAtual' | 'encantado' | 'jogadores' | 'doEvento';
  /**
   * de: se — condição (kicked, promisedgift, morbid…)
   */
  cond?: string;
  sim?: number;
  nao?: number;
  /**
   * de: jogadores, o: cemiterio — quantos jogadores têm pelo menos min cartas no cemitério (Master of Lake-town)
   */
  min?: number;
  /**
   * junta repetidas: até N objetos, escolhidos para dar mais repetidas ("reveal up to five", Vault 21)
   */
  ate?: number;
}
