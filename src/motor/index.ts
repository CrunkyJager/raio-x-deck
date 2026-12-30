// src/motor/index.ts — motor do Raio-X (T14+, ex-motor2/). Ordem importa: cada módulo usa o que os anteriores penduraram em M.
import './estado';
import './contagem';
import './estado/entra-sub';   // subst entra muda.sub (Master Biomancer)
import './pilha/conjurar-so';   // conjurarSo: só durante/antes de um passo (Berserk)
import './estado/virada-cima';   // subst viradaParaCima (Hooded Hydra)
import './combate-extra';   // faseExtra soAtacam (Bumi)
import './qtd-diferenca';   // soma e menos da quantidade ("equal to the difference")
import './contagem-vm';
import './historia';   // storied: história duradoura (Óin)   // junta 'repetidas' (Vault 21)
import './mana';
import './fichas';   // fichas predefinidas (CR 111.10: Treasure, Clue, Junk…)
import './mana-plano';
import './mana-reducao';
import './mana-vida';   // vidaPorCor: K'rrik, Defiler of Vigor
import './mana-sac';
import './mana-custo';   // custo pago com a própria fonte (exilar, tirar marcador) e o marcador a mais
import './mana-origem';   // de que fonte veio a mana gasta (Tesouro, criatura)
import './pilha';
import './pilha/sacrificarX';
import './pilha/artesanato';   // craft (702.167)
import './pilha/xAlvo';
import './pilha/barganha';   // 702.166: barganha
import './pilha/equipe';   // teamwork N (HULK SMASH!)
import './pilha/custosalt';
import './pilha/aumento';   // mágicas custam {N} a mais (601.2f)
import './pilha/unir'; import './pilha/tramar'; import './pilha/alt-caro';   // emendar (702.47)
import './estado/caldeirao'; import './estado/desanexa';   // Agatha's Soul Cauldron: ativadas e mana de qualquer cor dadas por filtro
import './estado/copia-anexo';   // cópia enquanto anexado, da exilada por este (Assimilation Aegis)
import './etapa-extra';   // etapa de manutenção extra (Paradox Haze)
import './estado/sem-antimagia';   // "as though they didn't have hexproof", resguardo não dispara (Nowhere to Run)
import './estado/completado';   // completado (702.150): lealdade a menos pela vida paga no {H}
import './estado/lembrancas'; import './estado/ultima-info';   // foto do atacante, X na pilha, ordem do resto, objeto da vez
import './efeitos';
import './talvez';
import './substdano'; import './fx/desviar-dano'; import './fx/caos';
import './substeventos';
import './entrada';
import './fx/zonas'; import './fx/aura-posta'; import './fx/embaralhar'; import './fx/videncia'; import './fx/ganho-exilado';
import './fx/conjurar';
import './fx/descobrir';
import './fx/ripple';
import './fx/permanentes'; import './fx/escolher-objeto'; import './fx/virar'; import './fx/amassar'; import './fx/anexar'; import './fx/fasear';
import './fx/controle';   // op ganharControle (troca, ao acaso, jogador alvo)
import './fx/temporario';
import './fx/animar';
import './fx/copia';
import './fx/anexada';
import './fx/maldicao';
import './fx/marcadores';
import './fx/proliferar'; import './fx/dobrar-marcadores'; import './fx/lealdade-extra';
import './fx/jogo'; import './fx/dano-escolhido'; import './fx/levas';   // dano a "a creature or player" sem alvo (Comet)
import './fx/aproveitar';
import './ia/terreno-basico';
import './ia/dragar';
import './fx/porjogador';
import './fx/incubar';   // 701.53: incubar e a ficha de dupla face
import './fx/origem-gatilho';   // desencadeada × ativada na resolução (The Master, Multiplied)
import './fx/adaptar';   // 701.46: adaptar N e a próxima adaptação como se sem marcadores
import './fx/dia-noite';   // 726/702.145: dia e noite, diurno/noturno
import './fx/jogador-escolhido';   // choose an opponent sem mirar (Shinryu)
import './fx/escolha-opcao';   // escolha de opção na resolução / escolha vilanesca (701.56a)
import './fx/lutar';
import './fx/mentor';   // evento mentora (702.134a: "whenever … mentors a creature")
import './fx/escolher-bloqueios';
import './fx/turnos';   // próximo ativo: turno extra e turno pulado (500.11)   // 701.14: lutar é dano (prevenção, proteção, evento)
import './fx/magia-pilha';   // mágica na pilha: dobrar o X (Unbound Flourishing), cópia a mais (Twinning Staff)
import './fx/numero';   // número escolhido em segredo por jogador (Wheel of Misfortune)
import './fx/destruir';   // destruir, com 'escolha até N e destrua o resto' (Mount Doom)
import './fx/reserva';   // dobrarReserva (Doubling Cube)
import './fx/votar';   // votação (Council's dilemma: Tivit)
import './fx/fim-turno';   // 723.1: terminar o turno (Obeka)
import './fx/dado';
import './fx/kw-magia';   // a mágica na pilha ganha palavra-chave (Ojer Pakpatiq: rebote)
import './fx/anotar-mana';   // anota o tipo da mana gasta na ativação (Jeweled Amulet)   // 706: rolar dado com evento (Mr. House)
import './fx/topo'; import './fx/revela-mao';
import './turno';
import './fx/recomecar';   // 727: recomeçar o jogo (Karn Liberated); embrulha o M.abe do turno.ts
import './quem-sem-em';   // 608.2c: quem controlador/dono sem em (objeto do evento ou 1º alvo)
import './mao-max';   // 402.2: tamanho máximo de mão (est maoMax de voce/cadaJogador/cadaOponente)
import './fx/agente';     // controlar a busca, trapaça, pôr da mão no campo
import './desvirar';   // etapa de desvirar: o que desvira e os tetos (Winter Orb, Static Orb)
import './combate-bloqueio';   // quem pode e quem deve bloquear (509.1b/c)
import './combate-atrai';   // "must be blocked if able" (509.1c, requisito do atacante)
import './protecao';   // proteção de (702.16), lida contra o dado e o objeto fonte
import './combate';
import './fx/ataque';   // não ataca você nem seus planeswalkers (Eriette)
import './gatilhos';
import './gat-emblema';   // dobraGatilho com emblemas (The Masamune)
import './gat-temp-uso';   // proxima/umaPorTurno do gatilho temporário (603.7c)
import './gat-estado';   // gatilho de estado (603.8, Dark Depths)
import './atrasados';
import './agentes';
import './busca';   // 701.19: qual carta o agente pega na busca
import './ia/agente';   // T21
import './masmorras';
import './cerco';   // batalhas e Cerco (CR 310)
import './fx/ameaca'; import './fx/extra';   // motor-faltas lote 21+ (depois de gatilhos: envolve M.evento)
import './fx/repetir'; import './pilha/suspender-ganho';   // repetirTalvez; anulada vai ao exílio suspensa (Delay)
import './fx/mover-se';   // mover com paraSe (Deadbridge Chant)
import './fx/entra-marc';   // entraMarc do cavar/mover (Semester's End)
import './fx/paradigma'; import './fx/exilar-resolve';   // 702.192a: exila e repete a cópia grátis em cada primeira principal sua
import './fx/recompra';   // 702.27: recompra (custo em mana ou em permanente)
import './fx/dano-turno';   // dano fora de combate das fontes vermelhas no turno (Ojer Axonil)
import './fx/mudar-atacado';   // op mudarAtacado: reescolher quem a criatura atacante ataca (Misleading Signpost)
import './fx/preparar';   // op preparar (Grave Researcher, Emeritus of Woe) e palavra corrupted (Skrelv's Hive)
import './pilha/desanexar'; import './pilha/tirar-marcadores';   // custo 'desanexar um Equipamento desta' (Captain America)
import './pilha/mayhem'; import './pilha/ao-jogar'; import './pilha/descarte-vm'; import './pilha/desconto-alvo';
import './pilha/blitz';   // blitz (702.152) e est darBlitz (Henzie)
import './ajuste';   // corrigir a mesa à mão (Mesa: vida, veneno, marcador, virar, mover), sem substituição nem gatilho
import './ouvinte';   // T63: por último, envolve M.log/executar/evento/perderVida
import { M } from './nucleo';

export { M };
export type { Ouvinte } from './ouvinte';
export default M;
