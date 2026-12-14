/* =====================================================================
   CONTEÚDO DO QUIZ — perguntas, respostas, pontos e imagens.
   Trocar uma pergunta aqui não mexe em nenhuma outra parte do app.
   Imagens: coloque os arquivos na pasta img/ com o nome indicado.
   ===================================================================== */
window.QUIZ = (() => {
  const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const poster = (film) => 'poster-' + slug(film) + '.jpg';

  const citacoes = [
    [1, 1, '“There are no two words in the english language more harmful than ‘good job’”', 'Whiplash', ''],
    [1, 1, '“A boy’s best friend is his mother.”', 'Psycho', ''],
    [1, 1, '“If Marsellus knew about this incident, I’d be in as much truble as you. I seriously doubt that...”', 'Pulp Fiction', ''],
    [2, 2, '“CEO… Co-CEO.”', 'BlackBerry', ''],
    [2, 2, '“Flüggåɘnk∂€čhiœβølʃên”', 'EuroTrip', 'Um dos quatro filmes com 10 nas seis notas.'],
    [2, 2, '“Tortoise? What’s that? You know whata turtle is? Of Course! Same thing.”', 'Blade Runner', ''],
    [2, 2, '“Get out of here Devil! (Claps Religiously)”', 'Sangue Negro', 'O primeiro filme do ano.'],
    [3, 3, '“Women for sure. They’re like a union.”', 'Taxi Driver', ''],
    [3, 3, '“How much do you need? 🤏🏻”', 'GoodFellas', ''],
    [3, 3, '“You got a seriously weird ass way of looking at shit… You know you do!”', 'Nightcrawler', ''],
    [3, 3, '“My ma will be so glad.”', 'Come and See', ''],
    [4, 5, '“Passa o lenço.”', 'All Quiet on the Western Front', ''],
    [4, 5, '“Tell him, word for word.”', 'Patton', ''],
    [4, 5, '“Doesn’t happen once most times.”', 'Mystic River', '']
  ];
  const nivelCit = { 1: 'Nível 1 · aquecimento', 2: 'Nível 2 · lembrar da cena', 3: 'Nível 3 · podia ser de qualquer filme', 4: 'Nível 4 · arquivo morto' };

  const sinopses = [
    [1, 1, 'Doze homens trancados numa sala quente. Onze querem ir embora. Um resolve estragar a tarde de todo mundo.', '12 Angry Men', ''],
    [1, 1, 'Arqueólogo viaja o mundo atrás de uma caixa. Se tivesse ficado em casa, o final seria exatamente o mesmo.', 'Indiana Jones: Raiders of the Lost Ark', '', 'Indiana Jones Raiders of the Lost Ark'],
    [1, 1, 'Na primeira metade, um homem grita com outros num dormitório. Na segunda, a gente sente falta dele.', 'Full Metal Jacket', ''],
    [2, 2, 'Romance adolescente em que o namorado continua atencioso, só que agora é um tiranossauro mecânico.', 'Tammy and the T-Rex', 'A pior média de 2026: 5,0.'],
    [2, 2, 'Professor acorda sem memória, a anos-luz de casa, e faz amizade com uma aranha de pedra que fala por música.', 'Project Hail Mary', ''],
    [2, 2, 'Começa com uma galinha fugindo do almoço e termina com um garoto conseguindo o primeiro estágio num jornal.', 'Cidade de Deus', ''],
    [3, 3, 'Três homens fazem uma trilha até um quarto que realiza desejos. Chegando lá, ninguém entra.', 'Stalker', ''],
    [3, 3, 'Funcionário público britânico vai a Las Vegas a trabalho e foge dos seguranças num jipe lunar.', '007: Diamonds Are Forever', ''],
    [3, 3, 'Coronel prisioneiro fica tão orgulhoso da ponte que constrói para o inimigo que quase impede que ela seja explodida.', 'The Bridge on the River Kwai', ''],
    [3, 3, 'Sobrinho do rei corta a cabeça de um desconhecido numa brincadeira de Natal e passa um ano adiando a parte dele do acordo.', 'The Green Knight', ''],
    [2, 2, 'Empresário do petróleo explica, com muita agressividade, como funciona um milkshake.', 'Sangue Negro', ''],
    [4, 5, 'Homem bebe demais na sauna com os amigos, pega um avião por engano e abre com a própria chave um apartamento idêntico ao dele, em outra cidade.', 'Ironia do Destino', ''],
    [4, 5, 'Dois homens dividem um quarto, brigam por causa da comida e de uma lâmpada, e uma gaivota paga o pato.', 'The Lighthouse', '']
  ];
  const nivelSin = { 1: 'Nível 1 · a cena famosa entrega', 2: 'Nível 2 · lembrar do filme', 3: 'Nível 3 · parece outro filme', 4: 'Nível 4 · arquivo morto' };

  // [filme, detalhe, foco do zoom (x% y%)]
  const ampliada = [
    ['Blade Runner', 'o olho que reflete as chamas da cidade, na abertura', '50% 50%'],
    ['Taxi Driver', 'o letreiro amarelo do táxi', '50% 50%'],
    ['Pulp Fiction', 'o brilho dourado saindo da maleta', '50% 50%'],
    ['Full Metal Jacket', 'o capacete com “Born to Kill”', '50% 50%'],
    ['12 Angry Men', 'o canivete cravado na mesa', '50% 50%'],
    ['Cidade de Deus', 'a galinha fugindo', '50% 50%'],
    ['Psycho', 'o ralo do chuveiro', '50% 50%'],
    ['Indiana Jones', 'o ídolo de ouro no pedestal', '50% 50%', 'Indiana Jones Raiders of the Lost Ark'],
    ['Whiplash', 'as baquetas e o prato da bateria', '50% 50%'],
    ['GoodFellas', 'a entrada pela cozinha do Copacabana', '50% 50%']
  ];

  const hall = [
    ['Mais perto ganha', 'Quantos filmes o clube já assistiu desde 2022?', '181', 'Só em 2026 foram 37.'],
    ['Campainha', 'Quatro filmes levaram 10 nas seis notas. Qual deles foi em 2026?', 'EuroTrip', 'Os outros três: O Grande Lebowski, Hot Fuzz e Snatch.', 'EuroTrip'],
    ['Campainha', 'Qual é o filme com a pior média da história do clube, e quem escolheu?', 'The Great Gatsby · Rafa', 'Média 2,83. O livro O Grande Gatsby é o primeiro da tabela de livros deles.', 'The Great Gatsby'],
    ['Campainha', 'Qual é o único título que já levou uma nota zero, e quem deu?', 'Anéis do Poder · Rafa', 'Zero em Personagens, em 2022.', 'Aneis do Poder 1 2'],
    ['Campainha', 'Que convidado mais apareceu nas sessões do clube?', 'Empate: Guilherme e Dimitri', 'Sete sessões cada. Todas as do Dimitri foram em 2026.']
  ];

  const jornada = [
    { t: 'O Condado', pts: 1, kind: 'Pergunta fácil', qs: [
      ['O que Gandalf grita para o Balrog na ponte? Só vale imitando.', '“You shall not pass!”', 'A sala julga a imitação.', 'São quatro palavras, em inglês.', 'gandalf-balrog-ponte'],
      ['Que gigantes em forma de árvore ajudam Merry e Pippin?', 'Os Ents', 'Barbárvore é o que carrega os dois.', 'Os pastores das árvores.', 'ents-barbarvore'],
      ['Quem é o rei de Rohan?', 'Théoden', '', 'Tio de Éowyn e Éomer.', 'theoden'],
      ['Quantos anéis de poder foram forjados ao todo?', '20', 'Três para os Elfos, sete para os Anões, nove para os Homens e o Um Anel.', 'Some 3 + 7 + 9 e não esqueça de um.', 'prologo-aneis'] ] },
    { t: 'Valfenda', pts: 2, kind: 'Pergunta média', qs: [
      ['Qual palavra abre as portas de Moria, e o que ela significa?', '“Mellon”: amigo', 'Precisa dizer a palavra e o significado.', 'É só dizer “amigo” em élfico.', 'portas-de-moria'],
      ['Quem mata Boromir?', 'Lurtz, com três flechas', 'Vale “um Uruk-hai”.', 'O líder dos Uruk-hai de Saruman.', 'boromir-lurtz'],
      ['Quem mata o Rei-Bruxo de Angmar?', 'Éowyn, com a ajuda de Merry', '“I am no man!”', '“Nenhum homem pode matá-lo.”', 'eowyn-rei-bruxo'],
      ['Qual o nome da aranha gigante que ataca Frodo?', 'Laracna (Shelob)', '', 'Mora no caminho de Cirith Ungol.', 'laracna'] ] },
    { t: 'Moria', pts: 3, kind: 'Difícil e pegadinhas do livro', qs: [
      ['No filme, quem leva Frodo ferido até Valfenda?', 'Arwen', 'No livro é Glorfindel, mas só vale o filme.', 'Uma elfa, filha de Elrond.', 'arwen-frodo-vau'],
      ['Que ator interpreta Tom Bombadil?', 'Nenhum', 'Tom Bombadil não aparece nos filmes.', 'Talvez a resposta seja ninguém.', null],
      ['De quem é o túmulo que a Sociedade encontra na Câmara de Mazarbul?', 'Balin', '', 'Primo de Gimli, que tentou retomar Moria.', 'tumulo-de-balin'],
      ['O que Pippin derruba no poço de Moria e acorda os orcs?', 'Um esqueleto de anão', 'Com balde e corrente. “Fool of a Took!”', 'Estava sentado na borda havia muito tempo.', 'pippin-poco'] ] },
    { t: 'Abismo de Helm', pts: 5, kind: 'Muito difícil', qs: [
      ['Ao fim da batalha do Abismo de Helm, Gimli diz estar com quantos inimigos abatidos?', '43', 'Legolas empata ao flechar o Uruk em que Gimli está sentado.', 'Mais de 40.', 'gimli-legolas-contagem'],
      ['Quantos anos Aragorn diz a Éowyn que tem?', '87', '', 'Mais de 80.', 'aragorn-eowyn'],
      ['Que personagem, só na versão estendida, sai do Portão Negro para negociar e é decapitado por Aragorn?', 'A Boca de Sauron', 'Só existe na versão estendida.', 'O mensageiro de Sauron, sem nome próprio.', 'boca-de-sauron'],
      ['Complete a fala de Théoden: “Onde estava Gondor quando ___ caiu?”', 'O Westfold', 'Especialista confirma a fala exata.', 'Uma região do próprio reino de Rohan.', 'theoden-westfold'] ] },
    { t: 'Minas Tirith', pts: 8, kind: 'Bastidores', qs: [
      ['O que Viggo Mortensen quebrou ao chutar o elmo orc, quando Aragorn acha que Merry e Pippin morreram?', 'Dois dedos do pé', 'O grito na cena é de dor real.', 'Foi no pé.', 'aragorn-chute-elmo'],
      ['Quem interpreta a filha de Sam no final de O Retorno do Rei?', 'Alexandra Astin', 'Filha do próprio Sean Astin.', 'Parente de alguém do elenco.', 'sam-familia-final'],
      ['Que tatuagem oito dos nove atores da Sociedade fizeram juntos, e quem não fez?', 'O número nove em élfico', 'John Rhys-Davies mandou o dublê no lugar dele.', 'É um número.', null],
      ['Que ator foi escalado como Aragorn e substituído por Viggo Mortensen no começo das filmagens?', 'Stuart Townsend', '', 'Ator irlandês. O primeiro nome é Stuart.', null] ] }
  ];

  // quando o clube viu cada filme (planilha Movie_Sofinha, aba Tabela Filmes), pelo nome em slug
  const VISTO = {"brain-damage-o-soro-do-mal":"01/01/2022","duna-parte-1":"01/01/2022","pink-floyd-the-wall":"01/01/2022","super-bad":"01/01/2022","sociedade-dos-poetas-mortos":"05/06/2022","all-my-friends-hate-me":"12/06/2022","platoon":"19/06/2022","o-grande-lebowski":"26/06/2022","brat-irmao":"10/07/2022","a-casa-que-jack-construiu":"24/07/2022","tickled":"28/08/2022","aneis-do-poder-1-2":"07/09/2022","vizinha-show-de-bola":"18/09/2022","o-hobbit-uma-jornada-inesperada":"25/09/2022","tropa-de-elite":"02/10/2022","les-miserables-os-miseraveis":"16/10/2022","scooby-doo":"23/10/2022","tora-tora-tora":"02/11/2022","trick-r-treat":"06/11/2022","hot-fuzz-chumbo-grosso":"20/11/2022","all-quiet-on-the-western-front":"27/11/2022","gran-torino":"04/12/2022","terrifier":"11/12/2022","rocky-iv":"18/12/2022","gremlins":"23/12/2022","um-heroi-de-brinquedo":"23/12/2022","cloverfield":"22/01/2023","o-estranho-sem-nome":"29/01/2023","todo-mundo-em-panico-1":"05/02/2023","todo-mundo-em-panico-2":"05/02/2023","todo-mundo-em-panico-3":"12/02/2023","todo-mundo-em-panico-4":"26/02/2023","todo-mundo-em-panico-5":"26/02/2023","the-unbearable-weight-of-massive-talent":"12/03/2023","brat-2-irmao-2":"19/03/2023","the-whale":"02/04/2023","wallace-and-gromit-the-curse-of-the-were-rabbit":"09/04/2023","a-i-artificial-intelligence":"01/05/2023","green-street-hooligans":"07/05/2023","american-beauty":"21/05/2023","a-bridge-too-far":"28/05/2023","project-x":"04/06/2023","beowulf":"18/06/2023","lethal-weapon":"02/07/2023","the-man-from-earth":"30/07/2023","quebrando-regras-never-back-down":"06/08/2023","wall-streer-poder-e-cobica":"13/08/2023","batman-begins":"27/08/2023","eddie-the-eagle":"02/09/2023","alien-3":"10/09/2023","lawrence-of-arabia":"17/09/2023","as-tartarugas-ninja-ii-o-segredo-de-ooze":"24/09/2023","groundhog-day":"01/10/2023","the-time-traveler-s-wife":"08/10/2023","a-paixao-de-cristo":"16/10/2023","last-night-in-soho":"22/10/2023","patton":"20/11/2023","monty-python-and-the-holy-grail":"26/11/2023","american-factory-industria-americana":"03/12/2023","busca-implacavel":"10/12/2023","merry-little-batman":"17/12/2023","esqueceram-de-mim-2-perdido-em-nova-york":"17/12/2023","old":"07/01/2024","the-deer-hunter":"04/02/2024","saw-x":"11/02/2024","south-park-joining-the-panderverse":"03/03/2024","duna-parte-2":"08/03/2024","no-one-will-save-you":"10/03/2024","300-0":"15/03/2024","santa-sangre":"17/03/2024","hellboy":"24/03/2024","ben-hur":"31/03/2024","shaun-of-the-dead":"07/04/2024","highlander":"14/04/2024","the-world-s-end":"28/04/2024","the-seventh-seal":"05/05/2024","10-cloverfield-lane":"12/05/2024","o-cheiro-do-ralo":"26/05/2024","the-merchant-of-venice":"02/06/2024","tropa-de-elite-2-o-inimigo-agora-e-outro":"09/06/2024","mystic-river":"23/06/2024","master-and-commander-the-far-side-of-the-world":"26/06/2024","macbeth":"14/07/2024","a-viagem-de-chihiro":"21/07/2024","deadpool-wolverine":"27/07/2024","the-usual-suspects":"25/08/2024","blade":"01/09/2024","demolition-man":"15/09/2024","the-phantom-of-the-opera":"29/09/2024","the-hot-spot":"06/10/2024","uma-cilada-para-roger-rabbit":"13/10/2024","el-cid":"20/10/2024","south-park-bigger-longer-uncut":"27/10/2024","mad-max":"03/11/2024","the-happening":"10/11/2024","indiana-jones-raiders-of-the-lost-ark":"31/05/2026","o-menino-e-a-garca":"24/11/2024","the-judge":"01/12/2024","the-founder":"08/12/2024","from-dusk-till-dawn":"15/12/2024","joyeux-noel":"21/12/2024","the-machinist":"05/01/2025","central-do-brasil":"12/01/2025","krull":"19/01/2025","the-great-gatsby":"02/02/2025","conclave":"09/02/2025","the-northman":"23/02/2025","the-blues-brohters":"05/03/2025","era-uma-vez-em-hollywood":"09/03/2025","point-break":"16/03/2025","the-lighthouse":"23/03/2025","watchmen-chapter-i":"30/03/2025","watchmen-chapter-ii":"06/04/2025","crocodile-dundee":"21/04/2025","entrevista-com-o-vampiro":"27/04/2025","brazil":"04/05/2025","blade-ii":"11/05/2025","the-mission":"25/05/2025","sin-city":"01/06/2025","007-contra-goldeneye":"08/06/2025","the-father":"15/06/2025","el-segredo-de-sus-ojos":"22/06/2025","rounders":"08/07/2025","no-ano-de-2020":"13/07/2025","for-whom-the-bell-tolls":"20/07/2025","snatch-porcos-e-diamantes":"27/05/2025","nosferatu":"03/08/2025","queen-of-the-desert":"10/08/2025","the-war-of-the-rohirrim":"17/08/2025","scent-of-a-woman":"24/08/2025","the-way-of-the-dragon":"31/08/2025","to-kill-a-mockingbird":"15/09/2025","a-hora-do-rush":"21/09/2025","hitman":"28/09/2025","e-o-vento-levou":"05/10/2025","eastern-promises":"26/10/2025","o-fantastico-sr-raposo":"02/11/2025","the-fantastic-4-first-steps":"09/11/2025","frankeinstein":"21/11/2025","il-conformista":"30/11/2025","a-onda":"07/12/2025","the-raid-redemption":"14/12/2025","die-hard":"22/12/2025","sangue-negro":"04/01/2026","tammy-and-the-t-rex":"18/01/2026","longlegs":"25/01/2026","o-tigre-e-o-dragao":"01/02/2026","whiplash":"08/02/2026","stalker":"22/02/2026","o-agente-secreto":"01/03/2026","one-battle-after-another":"08/03/2026","kingdom-of-heaven":"15/03/2026","maniac-cop":"22/03/2026","full-metal-jacket":"29/03/2026","blackberry":"05/04/2026","piratas-pirados":"12/04/2026","project-hail-mary":"21/04/2026","psycho":"26/04/2026","007-diamonds-are-forever":"03/05/2026","cidade-de-deus":"10/05/2026","marty-supreme":"17/05/2026","the-pianist":"24/05/2026","come-and-see":"14/06/2026","12-angry-men":"21/06/2026","nightcrawler":"28/06/2026","a-fistful-of-dollars":"02/08/2026","prisoners":"09/08/2026","oldboy":"16/08/2026","lord-of-war":"23/08/2026","pawn-sacrifice":"29/08/2026","austin-powers-international-man-of-mystery":"07/09/2026","goodfellas":"13/09/2026","eurotrip":"20/09/2026","blade-runner":"04/10/2026","taxi-driver":"11/10/2026","the-bridge-on-the-river-kwai":"18/10/2026","pulp-fiction":"25/10/2026","the-green-knight":"01/11/2026","elephant":"08/11/2026","ironia-do-destino":"21/12/2024"};

  // ---------------- monta a lista de perguntas ----------------
  const Q = {};
  const add = (q) => { Q[q.id] = q; return q.id; };

  const r1 = citacoes.map((c, i) => add({
    id: 'cit' + (i + 1), round: 1, tipo: 'texto', mundo: 'cin', vez: i % 2 ? 'rafa' : 'sola',
    rotulo: 'Melhor citação', kind: 'De que filme é esta frase?',
    q: c[2], a: c[3], nota: c[4], pts: c[1], filme: c[3], img: { tipo: 'poster', arq: poster(c[3]) }, tempo: 30
  }));
  r1.push(add({
    id: 'testiculos', round: 1, tipo: 'livre', mundo: 'cin', vez: 'ambos',
    rotulo: 'Melhor citação · Bônus', kind: 'O Duelo dos Testículos',
    q: 'Quatro frases da planilha falam de testículos. De que filme é cada uma?',
    itens: ['“I once fought two days with an arrow on my testicle.”', '“What we’ve got here is one of them testicular stand offs.”', '“Where were you two when they were distribuiting testicles ?”', '“At the age of 14, a Zoroastrian named Vilma ritualistically shaved my testicles.”'],
    a: 'Kingdom of Heaven · Tammy and the T-Rex · The Judge · Austin Powers', respostaItens: ['Kingdom of Heaven', 'Tammy and the T-Rex', 'The Judge', 'Austin Powers'],
    nota: 'Campainha: cada filme certo vale 1 ponto.', pts: 1, rodape: 'Na campainha', tempo: 60
  }));

  const r2 = [];
  sinopses.forEach((c, i) => {
    if (i === 6) r2.push(add({
      id: 'linha', round: 2, tipo: 'texto', mundo: 'cin', vez: 'sola',
      rotulo: 'Sinopse ruim · Linha do tempo', kind: 'Coloque em ordem: qual o clube viu primeiro?',
      q: 'Pulp Fiction · Sangue Negro · Nightcrawler · Full Metal Jacket', a: 'Sangue Negro, Full Metal Jacket, Nightcrawler, Pulp Fiction',
      respostaItens: [['04/01/2026', 'Sangue Negro'], ['29/03/2026', 'Full Metal Jacket'], ['28/06/2026', 'Nightcrawler'], ['25/10/2026', 'Pulp Fiction']],
      nota: '', pts: 2, rodape: 'Ordem exata', tempo: 45
    }));
    r2.push(add({
      id: 'sin' + (i + 1), round: 2, tipo: 'texto', mundo: 'cin', vez: i % 2 ? 'rafa' : 'sola',
      rotulo: 'Sinopse ruim', kind: 'Que filme é este?',
      q: c[2], a: c[3], nota: c[4], pts: c[1], filme: c[5] || c[3], img: { tipo: 'poster', arq: poster(c[5] || c[3]) }, tempo: 30
    }));
  });

  const rh = hall.map((h, i) => add({
    id: 'hall' + (i + 1), round: 'hall', tipo: 'campainha', mundo: 'cin', vez: 'ambos',
    rotulo: 'Hall da Fama', kind: h[0], q: h[1], a: h[2], nota: h[3], filme: h[4], pts: 1, rodape: 'Sola e Rafa na campainha', tempo: 30
  }));

  const r3 = ampliada.map((c, i) => add({
    // a imagem abre sozinha em 40 s; os dois respondem; quem acertar leva os pontos
    id: 'amp' + (i + 1), round: 3, tipo: 'ampliada', mundo: 'cin', vez: 'ambos',
    rotulo: 'Melhor fotografia', kind: 'De que filme é esta cena?',
    q: '', a: c[0], nota: c[1].charAt(0).toUpperCase() + c[1].slice(1) + '.', pts: 4, foco: c[2], filme: c[3] || c[0],
    frame: 'frame-' + slug(c[3] || c[0]) + '.jpg', rodape: 'Quem souber primeiro responde', tempo: 40
  }));

  // Prêmio do Público: só as torcidas jogam. Filmes conhecidos, a cena vai abrindo como na Melhor fotografia.
  // [filme, nota do envelope, foco do zoom]. Imagem: img/frame-publico-<nome-do-filme>.jpg (ou .png)
  const publico = [
    ['Titanic', 'James Cameron, 1997', '50% 45%'],
    ['Shrek', 'Andrew Adamson e Vicky Jenson, 2001', '50% 45%'],
    ['Jurassic Park', 'Steven Spielberg, 1993', '50% 45%'],
    ['De Volta para o Futuro', 'Robert Zemeckis, 1985', '50% 45%'],
    ['Matrix', 'Lana e Lilly Wachowski, 1999', '50% 45%'],
    ['Forrest Gump', 'Robert Zemeckis, 1994', '50% 45%'],
    ['O Iluminado', 'Stanley Kubrick, 1980', '50% 45%'],
    ['O Poderoso Chefão', 'Francis Ford Coppola, 1972', '50% 45%']
  ];
  const rp = publico.map((c, i) => add({
    id: 'pub' + (i + 1), round: 'publico', tipo: 'publico', mundo: 'cin', vez: 'ambos',
    rotulo: 'Prêmio do Público', kind: 'De que filme é esta cena?',
    q: '', a: c[0], nota: c[1] + '.', pts: 1, foco: c[2],
    frame: 'frame-publico-' + slug(c[0]) + '.jpg', rodape: 'Mão levantada ou no papel', tempo: 30
  }));

  const r4 = jornada.map((e, ei) => ({
    etapa: ei, t: e.t, pts: e.pts,
    ids: e.qs.map((c, j) => add({
      id: 'sda' + ei + '-' + j, round: 4, tipo: 'sda', mundo: 'sda', etapa: ei, vez: j % 2 ? 'rafa' : 'sola',
      rotulo: 'O Senhor dos Anéis · ' + e.t, kind: '', q: c[0], a: c[1], nota: c[2], dica: c[3], pts: e.pts,
      img: c[4] ? { tipo: 'cena', arq: 'cena-sda-' + c[4] + '.jpg' } : null, tempo: 30
    }))
  }));

  const fin = add({
    id: 'final', round: 5, tipo: 'final', mundo: 'monte', vez: 'ambos',
    rotulo: 'Monte da Perdição · o prêmio final', kind: 'Pergunta final',
    q: 'Descreva os três cameos de Peter Jackson na trilogia estendida, um por filme.', a: 'Cenoura · lança · pirata',
    nota: 'A Sociedade: cenoura em Bree. As Duas Torres: lança no Abismo de Helm. O Retorno do Rei: pirata atingido por Legolas. Só vale com os três.',
    img: { tipo: 'cena', arq: 'cena-sda-cameo-peter-jackson.jpg' }, tempo: 60
  });
  const des = add({
    id: 'desempate', round: 5, tipo: 'campainha', mundo: 'monte', vez: 'ambos',
    rotulo: 'Desempate', kind: 'Mais perto ganha',
    q: 'Quantos dias durou a filmagem principal da trilogia?', a: 'Cerca de 274 dias', nota: 'De outubro de 1999 a dezembro de 2000. Conferir antes da noite.', pts: 1, rodape: 'Só se houver empate', tempo: 45
  });

  // ---------------- múltipla escolha do roubo ----------------
  // Quando o jogador erra, a torcida rival responde escolhendo entre 4 alternativas.
  // e: as 3 erradas. c (opcional): o texto curto da certa, quando a resposta da pergunta é longa.
  const ALT = {
    cit1: { e: ['Rounders', 'The Whale', 'Scent of a Woman'] },
    cit2: { e: ['The Phantom of the Opera', 'Longlegs', 'Prisoners'] },
    cit3: { e: ['From Dusk Till Dawn', 'Snatch', 'Die Hard'] },
    cit4: { e: ['The Founder', 'Pawn Sacrifice', 'Conclave'] },
    cit5: { e: ['Super Bad', 'Project X', 'Vizinha Show de Bola'] },
    cit6: { e: ['A.I. Artificial Intelligence', 'The Man From Earth', 'Watchmen'] },
    cit7: { e: ['The Mission', 'A Paixão de Cristo', 'Conclave'] },
    cit8: { e: ['Lethal Weapon', 'Scent of a Woman', 'Rounders'] },
    cit9: { e: ['Snatch', 'Rounders', 'The Founder'] },
    cit10: { e: ['Prisoners', 'Rounders', 'Point Break'] },
    cit11: { e: ['The Pianist', 'Stalker', 'Brat (Irmão)'] },
    cit12: { e: ['A Bridge Too Far', 'Joyeux Noel', 'Platoon'] },
    cit13: { e: ['A Bridge Too Far', 'Lawrence of Arabia', 'Tora! Tora! Tora!'] },
    cit14: { e: ['Prisoners', 'Gran Torino', 'The Usual Suspects'] },
    sin1: { e: ['The Usual Suspects', 'The Man From Earth', 'Conclave'] },
    sin2: { e: ['Lawrence of Arabia', 'Krull', 'Master and Commander'] },
    sin3: { e: ['Platoon', 'The Deer Hunter', 'A Bridge Too Far'] },
    sin4: { e: ['Gremlins', 'Um Herói de Brinquedo', 'Cloverfield'] },
    sin5: { e: ['A.I. Artificial Intelligence', 'The Man From Earth', 'Old'] },
    sin6: { e: ['Tropa de Elite', 'Central do Brasil', 'O Cheiro do Ralo'] },
    linha: { e: ['Full Metal Jacket, Sangue Negro, Nightcrawler, Pulp Fiction', 'Sangue Negro, Nightcrawler, Full Metal Jacket, Pulp Fiction', 'Pulp Fiction, Nightcrawler, Full Metal Jacket, Sangue Negro'] },
    sin7: { e: ['The Seventh Seal', 'Brat 2', 'Lawrence of Arabia'] },
    sin8: { e: ['007 contra GoldenEye', 'Austin Powers', 'Crocodile Dundee'] },
    sin9: { e: ['A Bridge Too Far', 'Lawrence of Arabia', 'Patton'] },
    sin10: { e: ['Macbeth', 'The Northman', 'Beowulf'] },
    sin11: { e: ['Lord of War', 'The Founder', 'Syriana'] },
    sin12: { e: ['Groundhog Day', 'Joyeux Noel', 'Esqueceram de Mim 2'] },
    sin13: { e: ['The Machinist', 'Master and Commander', 'Queen of the Desert'] },
    // O Senhor dos Anéis: refazer quando chegarem as perguntas revisadas pelo especialista
    'sda0-0': { c: '“You shall not pass!”', e: ['“Keep it secret, keep it safe”', '“A wizard is never late”', '“Run, Frodo!”'] },
    'sda0-1': { e: ['Os Trolls de pedra', 'As Águias', 'Os Wargs'] },
    'sda0-2': { e: ['Denethor', 'Elendil', 'Isildur'] },
    'sda0-3': { e: ['19', '16', '9'] },
    'sda1-0': { c: '“Mellon”: amigo', e: ['“Edro”: abra', '“Elbereth”: estrela', '“Namárië”: adeus'] },
    'sda1-1': { c: 'Lurtz', e: ['Uglúk', 'Gothmog', 'Azog'] },
    'sda1-2': { c: 'Éowyn, com Merry', e: ['Aragorn', 'Gandalf', 'Faramir'] },
    'sda1-3': { e: ['Ungoliant', 'Thuringwethil', 'Caradhras'] },
    'sda2-0': { e: ['Glorfindel', 'Elrond', 'Aragorn'] },
    'sda2-1': { c: 'Nenhum: ele não aparece', e: ['Ian Holm', 'Bernard Hill', 'Billy Connolly'] },
    'sda2-2': { e: ['Óin', 'Durin', 'Thorin'] },
    'sda2-3': { e: ['Um elmo', 'Uma pedra', 'Um machado de anão'] },
    'sda3-0': { e: ['42', '41', '35'] },
    'sda3-1': { e: ['77', '60', '120'] },
    'sda3-2': { e: ['Gothmog', 'Grishnákh', 'O Rei-Bruxo'] },
    'sda3-3': { e: ['O Abismo de Helm', 'Edoras', 'Osgiliath'] },
    'sda4-0': { e: ['O tornozelo', 'O nariz', 'A mão'] },
    'sda4-1': { c: 'A filha de Sean Astin', e: ['A filha de Peter Jackson', 'A filha de Elijah Wood', 'A filha de Viggo Mortensen'] },
    'sda4-2': { c: 'O número 9 em élfico', e: ['O Um Anel', 'Uma folha de Lórien', 'A Árvore Branca de Gondor'] },
    'sda4-3': { e: ['Russell Crowe', 'Daniel Day-Lewis', 'Nicolas Cage'] }
  };
  // o card da resposta diz quando o clube viu o filme
  Object.values(Q).forEach(q => { if (q.filme && VISTO[slug(q.filme)]) q.visto = VISTO[slug(q.filme)]; });

  // a posição da certa varia de pergunta para pergunta, mas é sempre a mesma para a mesma pergunta
  const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  Object.keys(ALT).forEach(id => {
    const q = Q[id]; if (!q) return;
    const certa = ALT[id].c || q.a, ops = ALT[id].e.slice(), k = hash(id) % 4;
    ops.splice(k, 0, certa);
    q.opcoes = ops; q.certa = k;
  });

  return { perguntas: Q, r1, r2, rh, rp, r3, r4, fin, des, etapas: jornada.map(e => ({ t: e.t, pts: e.pts })) };
})();
