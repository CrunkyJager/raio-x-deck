<script lang="ts">
  // T41: créditos e licenças (o que cada fonte exige; leitura em planejamento/licencas.md). Fica no rodapé, fechado;
  // o link "Créditos e licenças" (#creditos) abre e rola até aqui.
  let aberto = $state(typeof location !== 'undefined' && location.hash === '#creditos');
  function abrirSeHash() { if (location.hash === '#creditos') abrir(); }
  function abrir() { aberto = true; setTimeout(() => document.getElementById('creditos')?.scrollIntoView({ block: 'start' }), 0); }
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', abrirSeHash); setTimeout(abrirSeHash, 300);
    // clique no link: abre e rola sem trocar o # (trocar esconderia a tela que a pessoa está vendo)
    document.addEventListener('click', (ev) => { const alvo = (ev.target as Element | null)?.closest?.('a[href="#creditos"]'); if (alvo) { ev.preventDefault(); abrir(); } });
  }
</script>

<details class="creditos" id="creditos" bind:open={aberto}>
  <summary>Créditos e licenças</summary>
  <dl>
    <dt>Wizards of the Coast</dt>
    <dd>Raio-X do Deck é conteúdo de fã, gratuito e não oficial, permitido pela <a class="fonte" href="https://company.wizards.com/en/legal/fancontentpolicy" target="_blank" rel="noopener">Fan Content Policy</a>. Não é aprovado nem endossado pela Wizards. Partes do material usado são propriedade da Wizards of the Coast. ©Wizards of the Coast LLC. Magic: The Gathering, nomes, textos e imagens das cartas são da Wizards.<br><i lang="en">Raio-X do Deck is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.</i></dd>
    <dt>Scryfall</dt>
    <dd>Dados e imagens das cartas vêm do <a class="fonte" href="https://scryfall.com" target="_blank" rel="noopener">Scryfall</a> (arquivo de dados em lote, sem consulta carta a carta). As imagens aparecem inteiras, com o nome do artista. O Raio-X não é afiliado ao Scryfall e todo dado de carta fica aberto, sem cadastro pago.</dd>
    <dt>Regras do Magic</dt>
    <dd>O motor das partidas segue as <a class="fonte" href="https://magic.wizards.com/en/rules" target="_blank" rel="noopener">Comprehensive Rules</a> da Wizards, usadas só como consulta.</dd>
    <dt>Preços</dt>
    <dd>Menor anúncio no <a class="fonte" href="https://mypcards.com" target="_blank" rel="noopener">MYP Cards</a> (API pública); sem anúncio lá, preço do Scryfall convertido pela cotação do dia. A lista para a LigaMagic é só texto para você colar na "Compra por Lista"; o Raio-X não lê preços da LigaMagic.</dd>
    <dt>EDHREC</dt>
    <dd>O site não consulta o <a class="fonte" href="https://edhrec.com" target="_blank" rel="noopener">EDHREC</a>. Só as metas do Montar guiado e a comparação de terrenos da Mesa usam médias gerais (números agregados), e os decks de exemplo foram montados pelo próprio Raio-X.</dd>
    <dt>Código</dt>
    <dd>Código aberto sob a licença <a class="fonte" href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener">GPL-3.0</a>, no <a class="fonte" href="https://github.com/CrunkyJager/raio-x-deck" target="_blank" rel="noopener">GitHub</a>. O banco de funções das cartas é próprio, escrito a partir do texto Oracle. O <a class="fonte" href="https://github.com/Card-Forge/forge" target="_blank" rel="noopener">Forge</a> (GPL-3.0) serviu só para conferir regras durante o desenvolvimento; nada dele é distribuído.</dd>
    <dt>Bibliotecas</dt>
    <dd>Svelte e Vite (MIT), Firebase (Apache-2.0) para login e decks salvos, ícones Material Symbols (Apache-2.0) e as fontes Chakra Petch e IBM Plex (SIL Open Font License), pelo Google Fonts.</dd>
  </dl>
</details>

<style>
  .creditos { margin-top: 10px; font-size: 13px; }
  .creditos summary { cursor: pointer; opacity: .85; }
  .creditos dl { margin: 8px 0 0; }
  .creditos dt { font-weight: 600; margin-top: 8px; }
  .creditos dd { margin: 2px 0 0; opacity: .85; line-height: 1.45; }
</style>
