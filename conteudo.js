/* =====================================================================
   CONTEÚDO DO QUIZ — perguntas, respostas, pontos e imagens.
   Trocar uma pergunta aqui não mexe em nenhuma outra parte do app.
   Imagens: coloque os arquivos na pasta img/ com o nome indicado.
   ===================================================================== */
window.QUIZ = (() => {
  const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const poster = (film) => 'poster-' + slug(film) + '.jpg';

  // [nível, pontos, frase, filme, nota]. Pontos em pares (1,1 · 2,2 · 3,3 · 5,5): Sola e Rafa disputam o mesmo total
  const citacoes = [
    [1, 1, '“CEO… Co-CEO.”', 'BlackBerry', ''],
    [1, 1, '“Fist my Bump! 🤜🤛”', 'Project Hail Mary', ''],
    [2, 2, '“Flüggåɘnk∂€čhiœβølʃên”', 'EuroTrip', ''],
    [2, 2, '“Don’t be greedy, you fucking Jew.”', 'Marty Supreme', ''],
    [3, 3, '“I was once raped in reverse… I believe she was a sperm thief.”', 'One Battle After Another', ''],
    [4, 3, '“Daddy! That gross guy is back again!”', 'Longlegs', ''],
    [3, 5, '“My ma will be so glad.”', 'Come and See', ''],
    [4, 5, '“You got a seriously weird ass way of looking at shit… You know you do!”', 'Nightcrawler', '']
  ];
  const nivelCit = { 1: 'Nível 1 · aquecimento', 2: 'Nível 2 · lembrar da cena', 3: 'Nível 3 · podia ser de qualquer filme', 4: 'Nível 4 · arquivo morto' };

  const sinopses = [
    [1, 1, 'Arqueólogo viaja o mundo atrás de uma caixa. Se tivesse ficado em casa, o final seria exatamente o mesmo.', 'Indiana Jones: Raiders of the Lost Ark', '', 'Indiana Jones Raiders of the Lost Ark'],
    [1, 1, 'Romance adolescente em que o namorado continua atencioso, só que agora é um tiranossauro mecânico.', 'Tammy and the T-Rex', 'A pior média de 2026: 5,0.'],
    [2, 2, 'Funcionário público britânico vai a Las Vegas a trabalho e foge dos seguranças num jipe lunar.', '007: Diamonds Are Forever', ''],
    [4, 5, 'Dois homens dividem um quarto, brigam por causa da comida e de uma lâmpada, e uma gaivota paga o pato.', 'The Lighthouse', ''],
    [3, 3, 'Começa com uma galinha fugindo do almoço e termina com um garoto conseguindo o primeiro estágio num jornal.', 'Cidade de Deus', ''],
    [2, 2, 'Na primeira metade, um homem grita com outros num dormitório. Na segunda, a gente sente falta dele.', 'Full Metal Jacket', ''],
    [3, 3, 'Empresário do petróleo explica, com muita agressividade, como funciona um milkshake.', 'Sangue Negro', ''],
    [4, 5, 'Sobrinho do rei corta a cabeça de um desconhecido numa brincadeira de Natal e passa um ano adiando a parte dele do acordo.', 'The Green Knight', '']
  ];
  const nivelSin = { 1: 'Nível 1 · a cena famosa entrega', 2: 'Nível 2 · lembrar do filme', 3: 'Nível 3 · parece outro filme', 4: 'Nível 4 · arquivo morto' };

  // [filme, detalhe, foco do zoom (x% y%)]
  const ampliada = [
    ['Blade Runner', 'o olho que reflete as chamas da cidade, na abertura', '50% 50%'],
    ['Taxi Driver', 'o letreiro amarelo do táxi', '50% 50%'],
    ['Pulp Fiction', 'a dança no Jack Rabbit Slim’s', '50% 50%'],
    ['12 Angry Men', 'o canivete cravado na mesa', '50% 50%'],
    ['Psycho', 'o ralo do chuveiro', '50% 50%'],
    ['O Agente Secreto', 'o Fusca amarelo no posto de gasolina, na abertura', '50% 50%'],
    ['Whiplash', 'as baquetas e o prato da bateria', '50% 50%'],
    ['GoodFellas', 'a entrada pela cozinha do Copacabana', '50% 50%']
  ];

  const hall = [
    // Hall da Fama: rodada das torcidas. A 1 é de chutar um número; as outras têm 4 alternativas (ALT, mais abaixo)
    ['Mais perto ganha', 'Quantos filmes o clube já assistiu desde 2022?', '184', 'Só em 2026 foram 40.'],
    ['Quatro alternativas', 'Quatro filmes levaram 10 nas seis notas. Qual deles foi em 2026?', 'EuroTrip', '', 'EuroTrip'],
    ['Quatro alternativas', 'Qual é o filme com a pior média da história do clube?', 'The Great Gatsby', 'Média 2,83. Também foi o primeiro livro lido pelo clube.', 'The Great Gatsby'],
    ['Quatro alternativas', 'Qual é o único título que já levou uma nota zero?', 'Anéis do Poder', 'Zero na categoria Personagens.', 'Aneis do Poder 1 2', 'Quem deu o zero foi o Rafa.'],
    ['Quatro alternativas', 'Que convidado mais apareceu nas sessões do clube?', 'Dimitri', 'Dez sessões, todas em 2026. O Gui vem logo atrás, com sete.']
  ];

  // ordem, etapas e pontos da planilha (Banco SdA, 19/12)
  // [pergunta, resposta, nota do card, (dica antiga, sem uso), cena (img/cena-sda-<nome>.jpg), só para o apresentador]
  const jornada = [
    { t: 'O Condado', pts: 1, kind: 'Pergunta fácil', qs: [
      ['O que Merry e Pippin roubam de Gandalf na festa do Bilbo?', 'Fogos de artifício', 'O grande dragão, que explode sobre a festa.', '', 'merry-pippin-fogos'],
      ['Que gigantes em forma de árvore ajudam Merry e Pippin?', 'Os Ents', '', '', 'ents-barbarvore', 'Barbárvore é o que carrega os dois.'],
      ['Como o povo de Bree chama Aragorn?', 'Passolargo (Strider)', '', '', 'aragorn-bree'],
      ['Que espada Bilbo dá a Frodo, e o que ela faz perto de orcs?', 'Ferroada (Sting): brilha azul', '', '', 'ferroada', 'Precisa das duas partes.'],
      ['Quem corta o Um Anel da mão de Sauron, no prólogo?', 'Isildur', '', '', 'isildur-sauron'],
      ['Quantos anos Bilbo completa na festa do começo?', '111', 'Eleventy-one, como dizem os hobbits.', '', 'festa-bilbo'] ] },
    { t: 'Valfenda', pts: 2, kind: 'Pergunta fácil', qs: [
      ['Qual palavra abre as portas de Moria, e o que ela significa?', '“Mellon”: amigo', '', '', 'portas-de-moria', 'Precisa dizer a palavra e o significado.'],
      ['Qual o nome da aranha gigante que ataca Frodo?', 'Laracna (Shelob)', '', '', 'laracna'],
      ['Quem mata o Rei-Bruxo de Angmar?', 'Éowyn, com a ajuda de Merry', '“I am no man!”', '', 'eowyn-rei-bruxo'],
      ['Quem é o rei de Rohan?', 'Théoden', '', '', 'theoden'],
      ['Que frase Boromir diz no Conselho de Elrond sobre entrar em Mordor? Só vale imitando.', '“One does not simply walk into Mordor”', '', '', 'boromir-conselho', 'A sala julga a imitação.'],
      ['O que Gandalf grita para o Balrog na ponte? Só vale imitando.', '“You shall not pass!”', '', '', 'gandalf-balrog-ponte', 'A sala julga a imitação.'] ] },
    { t: 'Moria', pts: 3, kind: 'Pergunta média', qs: [
      ['Quem mata Boromir?', 'Lurtz, com três flechas', '', '', 'boromir-lurtz', 'Vale “um Uruk-hai”.'],
      ['Quem arremessa Gimli na batalha do Abismo de Helm, e o que Gimli pede antes?', 'Aragorn; “não conte ao elfo”', '', '', 'gimli-arremesso', 'Precisa das duas partes.'],
      ['Que presente Galadriel dá a Frodo?', 'Um frasco com a luz de Eärendil', '', '', 'frasco-galadriel'],
      ['Quantos anéis de poder foram forjados ao todo?', '20', 'Três para os Elfos, sete para os Anões, nove para os Homens e o Um Anel.', '', 'prologo-aneis', 'O filme nunca diz o total: é preciso somar.'],
      ['O que Pippin acende em Minas Tirith para pedir ajuda a Rohan?', 'O farol', 'Os faróis de Gondor vão se acendendo, montanha após montanha, até Rohan.', '', 'farois-gondor'],
      ['O que Gollum faz com o último lembas, para jogar Frodo contra Sam?', 'Joga do penhasco e põe a culpa no Sam', '', '', 'gollum-lembas'] ] },
    { t: 'Abismo de Helm', pts: 5, kind: 'Pergunta média', qs: [
      ['Qual o nome verdadeiro de Gollum, e quem ele mata para ficar com o Anel?', 'Sméagol; o primo Déagol', '', '', 'smeagol-deagol', 'Precisa das duas partes.'],
      ['Qual o título do livro que Bilbo escreve?', 'Lá e de Volta Outra Vez', 'There and Back Again.', '', 'livro-bilbo'],
      ['Quem entrega a Aragorn a espada reforjada Andúril?', 'Elrond', '', '', 'elrond-anduril'],
      ['Que animal Sam sempre quis ver?', 'Um olifante', '', '', 'sam-olifante'],
      ['Que nome falso Gandalf manda Frodo usar na viagem?', 'Underhill', '', '', 'frodo-underhill'],
      ['Para onde e quando Gandalf manda Aragorn olhar à espera dele?', 'Para o leste, ao amanhecer do quinto dia', '', '', 'gandalf-quinto-dia', 'Precisa das duas partes.'] ] },
    { t: 'Minas Tirith', pts: 8, kind: 'Pergunta difícil', qs: [
      ['Qual o nome da balsa que os hobbits usam para fugir do Cavaleiro Negro?', 'Balsa de Buqueburgo', 'Bucklebury Ferry.', '', 'balsa-buqueburgo'],
      ['Qual o nome do cavalo que encontra Aragorn desacordado na beira do rio?', 'Brego', '', '', 'aragorn-brego'],
      ['Quantos anos Aragorn diz a Éowyn que tem?', '87', '', '', 'aragorn-eowyn'],
      ['Que elfo de Lothlórien morre no Abismo de Helm?', 'Haldir', '', '', 'haldir'],
      ['O que Gimli faz com as mãos fantasmas na Senda dos Mortos?', 'Sopra nelas', '', '', 'senda-dos-mortos'],
      ['Que personagem, só na versão estendida, sai do Portão Negro para negociar e é decapitado por Aragorn?', 'A Boca de Sauron', '', '', 'boca-de-sauron', 'Só existe na versão estendida.'] ] }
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
    nota: '', pts: 1, tempo: 60
  }));

  const r2 = [];
  sinopses.forEach((c, i) => {
    r2.push(add({
      id: 'sin' + (i + 1), round: 2, tipo: 'texto', mundo: 'cin', vez: i % 2 ? 'rafa' : 'sola',
      rotulo: 'Sinopse ruim', kind: 'Que filme é este?',
      q: c[2], a: c[3], nota: c[4], pts: c[1], filme: c[5] || c[3], img: { tipo: 'poster', arq: poster(c[5] || c[3]) }, tempo: 30
    }));
  });

  const rh = hall.map((h, i) => add({
    id: 'hall' + (i + 1), round: 'hall', tipo: 'torcida', mundo: 'cin', vez: 'ambos',
    rotulo: 'Hall da Fama', kind: h[0], q: h[1], a: h[2], nota: h[3], filme: h[4], obs: h[5] || '', pts: 1, tempo: 30
  }));

  const r3 = ampliada.map((c, i) => add({
    // a imagem abre sozinha em 40 s; os dois respondem; quem acertar leva os pontos
    id: 'amp' + (i + 1), round: 3, tipo: 'ampliada', mundo: 'cin', vez: 'ambos',
    rotulo: 'Melhor fotografia', kind: 'De que filme é esta cena?',
    q: '', a: c[0], nota: '', obs: 'Cena: ' + c[1] + '.', pts: 4, foco: c[2], filme: c[3] || c[0],
    frame: 'frame-' + slug(c[3] || c[0]) + '.jpg', tempo: 40
  }));

  // Prêmio do Público: só as torcidas jogam. Filmes conhecidos, a cena vai abrindo como na Melhor fotografia.
  // [filme, nota do envelope, foco do zoom]. Imagem: img/frame-publico-<nome-do-filme>.jpg (ou .png)
  const publico = [
    ['Titanic', '50% 45%'],
    ['Shrek', '50% 45%'],
    ['Jurassic Park', '50% 45%'],
    ['De Volta para o Futuro', '50% 45%'],
    ['Matrix', '50% 45%'],
    ['Forrest Gump', '50% 45%'],
    ['Piratas do Caribe', '50% 45%'],
    ['O Poderoso Chefão', '50% 45%']
  ];
  const rp = publico.map((c, i) => add({
    id: 'pub' + (i + 1), round: 'publico', tipo: 'publico', mundo: 'cin', vez: 'ambos',
    rotulo: 'Prêmio do Público', kind: 'De que filme é esta cena?',
    q: '', a: c[0], nota: '', pts: 1, foco: c[1], filme: c[0],
    frame: 'frame-publico-' + slug(c[0]) + '.jpg', tempo: 30
  }));

  // outros nomes que também valem (português, inglês, título original ou brasileiro): só o apresentador vê
  const VALE = {
    cit2: 'Devoradores de Estrelas', cit3: 'EuroTrip: Passaporte para a Confusão', cit5: 'Uma Batalha Após a Outra',
    cit6: 'Longlegs: Vínculo Mortal', cit7: 'Vá e Veja', cit8: 'O Abutre',
    testiculos: 'Cruzada (Kingdom of Heaven) · Tammy e o T-Rex · O Juiz (The Judge)',
    sin1: 'Os Caçadores da Arca Perdida · Indiana Jones', sin2: 'Tammy e o T-Rex', sin3: '007: Os Diamantes São Eternos',
    sin4: 'O Farol', sin5: 'City of God', sin6: 'Nascido para Matar', sin7: 'There Will Be Blood', sin8: 'A Lenda do Cavaleiro Verde',
    hall3: 'O Grande Gatsby', hall4: 'The Rings of Power (a série)',
    amp1: 'Blade Runner: O Caçador de Androides', amp2: 'Taxi Driver: Motorista de Táxi', amp3: 'Pulp Fiction: Tempo de Violência',
    amp4: '12 Homens e uma Sentença', amp5: 'Psicose', amp6: 'The Secret Agent', amp7: 'Whiplash: Em Busca da Perfeição', amp8: 'Os Bons Companheiros',
    pub3: 'O Parque dos Dinossauros', pub4: 'Back to the Future', pub5: 'The Matrix', pub6: 'O Contador de Histórias',
    pub7: 'Pirates of the Caribbean · A Maldição do Pérola Negra', pub8: 'The Godfather',
    'sda0-0': 'Fireworks', 'sda0-1': 'Barbárvore = Treebeard', 'sda0-2': 'Strider', 'sda0-3': 'Sting',
    'sda1-0': 'Mellon = friend', 'sda1-1': 'Shelob', 'sda1-2': 'Witch-king = Rei-Bruxo · Éowyn disfarçada de Dernhelm',
    'sda1-4': 'Qualquer versão: “Não se entra em Mordor simplesmente”', 'sda1-5': '“Você não vai passar!” · “Não passarás!”',
    'sda2-0': 'Uruk-hai', 'sda2-1': '“Don’t tell the elf”', 'sda2-2': 'Phial of Galadriel · estrela/luz de Eärendil', 'sda2-4': 'Os faróis · beacons',
    'sda2-5': 'Lembas = pão élfico', 'sda3-0': 'Smeagol · Deagol', 'sda3-1': 'There and Back Again',
    'sda3-3': 'Oliphaunt · mûmak · “elefante gigante”', 'sda3-4': 'Mr. Underhill · Sotomonte (tradução do livro)',
    'sda3-5': 'East, at dawn on the fifth day', 'sda4-0': 'Bucklebury Ferry', 'sda4-5': 'The Mouth of Sauron',
    desempate3: '“Ninguém” · “ele não aparece”'
  };

  // filme e lugar de cada cena (planilha, aba Banco SdA), na ordem das perguntas: só o apresentador vê, para dar dica
  const S1 = 'A Sociedade do Anel', S2 = 'As Duas Torres', S3 = 'O Retorno do Rei';
  const ONDE = [
    [S1, 'Condado'], [S2, 'Fangorn'], [S1, 'Bree'], [S1, 'Valfenda'], [S1, 'Prólogo'], [S1, 'Condado'],
    [S1, 'Moria'], [S3, 'Cirith Ungol'], [S3, 'Campos de Pelennor'], [S2, 'Rohan'], [S1, 'Valfenda'], [S1, 'Moria'],
    [S1, 'Amon Hen'], [S2, 'Abismo de Helm'], [S1, 'Lothlórien'], [S1, 'Prólogo'], [S3, 'Minas Tirith'], [S3, 'Cirith Ungol'],
    [S3, 'Prólogo'], [S1, 'Condado'], [S3, 'Dunharrow'], [S2, 'Ithilien'], [S1, 'Bree'], [S2, 'Abismo de Helm'],
    [S1, 'Condado'], [S2, 'Rohan'], [S2, 'Rohan'], [S2, 'Abismo de Helm'], [S3, 'Senda dos Mortos'], [S3 + ' (estendida)', 'Portão Negro']
  ];

  const r4 = jornada.map((e, ei) => ({
    etapa: ei, t: e.t, pts: e.pts,
    ids: e.qs.map((c, j) => add({
      id: 'sda' + ei + '-' + j, round: 4, tipo: 'sda', mundo: 'sda', etapa: ei, vez: j % 2 ? 'rafa' : 'sola',
      rotulo: 'O Senhor dos Anéis · ' + e.t, kind: '', onde: ONDE[ei * 6 + j] || null, q: c[0], a: c[1], nota: c[2], dica: c[3], obs: c[5] || '', pts: e.pts,
      img: c[4] ? { tipo: 'cena', arq: 'cena-sda-' + c[4] + '.jpg' } : null, tempo: 30
    }))
  }));

  const fin = add({
    id: 'final', round: 5, tipo: 'final', mundo: 'monte', vez: 'ambos',
    rotulo: 'Monte da Perdição', kind: 'Pergunta final',
    q: 'Descreva os três cameos de Peter Jackson na trilogia estendida, um por filme.', a: 'Cenoura · lança · pirata',
    nota: 'A Sociedade: cenoura em Bree. As Duas Torres: lança no Abismo de Helm. O Retorno do Rei: pirata atingido por Legolas.', obs: 'Só vale com os três.',
    img: { tipo: 'cena', arq: 'final-cameos-peter-jackson.jpg' }, tempo: 60
  });
  // desempates, em ordem: só entram se o placar estiver empatado; continuando empatado, vem o próximo
  const des = [add({
    id: 'desempate', round: 5, tipo: 'campainha', mundo: 'monte', vez: 'ambos',
    rotulo: 'Desempate', kind: 'Mais perto ganha',
    q: 'Quantos dias durou a filmagem principal da trilogia?', a: 'Cerca de 274 dias', nota: 'De outubro de 1999 a dezembro de 2000.', pts: 1, tempo: 45
  }), add({
    id: 'desempate2', round: 5, tipo: 'campainha', mundo: 'monte', vez: 'ambos',
    rotulo: 'Desempate 2', kind: '',
    q: 'Qual ator do elenco conheceu Tolkien pessoalmente?', a: 'Christopher Lee', nota: 'O Saruman. Era o único do elenco que conheceu o autor.', pts: 1, tempo: 30
  }), add({
    id: 'desempate3', round: 5, tipo: 'campainha', mundo: 'monte', vez: 'ambos',
    rotulo: 'Desempate 3', kind: '',
    q: 'Que ator interpreta Tom Bombadil?', a: 'Nenhum', nota: 'Tom Bombadil foi cortado: ele não aparece nos filmes.', obs: 'Pegadinha.', pts: 1, tempo: 30
  })];

  // ---------------- múltipla escolha do roubo ----------------
  // Quando o jogador erra, a torcida rival responde escolhendo entre 4 alternativas.
  // e: as 3 erradas. c (opcional): o texto curto da certa, quando a resposta da pergunta é longa.
  const ALT = {
    cit1: { e: ['The Founder', 'Pawn Sacrifice', 'Conclave'] },
    cit2: { e: ['The Martian', 'Interstellar', 'The Man From Earth'] },
    cit3: { e: ['Super Bad', 'Project X', 'Vizinha Show de Bola'] },
    cit4: { e: ['Pawn Sacrifice', 'Rounders', 'Il Conformista'] },
    cit5: { e: ['Era uma vez em Hollywood', 'Lord of War', 'The Founder'] },
    cit6: { e: ['The Silence of the Lambs', 'Hereditary', 'Prisoners'] },
    cit7: { e: ['The Pianist', 'Stalker', 'Brat (Irmão)'] },
    cit8: { e: ['Prisoners', 'Rounders', 'Point Break'] },
    sin1: { e: ['Lawrence of Arabia', 'Krull', 'Master and Commander'] },
    sin2: { e: ['Gremlins', 'Um Herói de Brinquedo', 'Cloverfield'] },
    sin3: { e: ['007 contra GoldenEye', 'Austin Powers', 'Crocodile Dundee'] },
    sin4: { e: ['The Machinist', 'Master and Commander', 'Queen of the Desert'] },
    sin5: { e: ['Tropa de Elite', 'Central do Brasil', 'O Cheiro do Ralo'] },
    sin6: { e: ['Platoon', 'The Deer Hunter', 'A Bridge Too Far'] },
    sin7: { e: ['Lord of War', 'The Founder', 'Syriana'] },
    sin8: { e: ['Macbeth', 'The Northman', 'Beowulf'] },
    hall2: { e: ['Taxi Driver', '12 Angry Men', 'Full Metal Jacket'] },
    hall3: { e: ['Saw X', 'Blade II', 'Blade'] },
    hall4: { e: ['O Hobbit: Uma Jornada Inesperada', 'Saw X', 'Blade II'] },
    hall5: { fixo: ['Smith', 'Gui', 'João', 'Dimitri'], certas: [3] }   // Dimitri (10) passou o Gui (7) na planilha de 19/12
  };
  // o card da resposta diz quando o clube viu o filme
  Object.values(Q).forEach(q => { if (q.filme && VISTO[slug(q.filme)]) q.visto = VISTO[slug(q.filme)]; });

  // a posição da certa varia de pergunta para pergunta, mas é sempre a mesma para a mesma pergunta
  const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  Object.keys(ALT).forEach(id => {
    const q = Q[id]; if (!q) return;
    if (ALT[id].fixo) { q.opcoes = ALT[id].fixo; q.certas = ALT[id].certas; q.certa = q.certas[0]; return; }
    const certa = ALT[id].c || q.a, ops = ALT[id].e.slice(), k = hash(id) % 4;
    ops.splice(k, 0, certa);
    q.opcoes = ops; q.certa = k;
  });

  // proporção útil dos frames que vieram com tarja preta (gerado por sim/barras.py): a revelação corta as tarjas
  const PROPORCAO = {"frame-blade-runner": 2.393, "frame-publico-forrest-gump": 2.4, "frame-publico-matrix": 2.4, "frame-publico-titanic": 2.353, "frame-pulp-fiction": 2.37};

  // nas revelações a imagem é cortada para 2,4:1; aqui dá para escolher a altura do corte (x% y%, 0% = topo)
  const POSICAO = { 'cena-sda-aragorn-brego': '50% 75%', 'cena-sda-boca-de-sauron': '50% 35%', 'cena-sda-senda-dos-mortos': '50% 30%', 'cena-sda-ferroada': '50% 35%', 'frame-publico-shrek': '50% 25%', 'frame-publico-de-volta-para-o-futuro': '50% 20%', 'frame-12-angry-men': '50% 25%' };

  Object.keys(VALE).forEach(id => { if (Q[id]) Q[id].vale = VALE[id]; });

  return { posicao: POSICAO, proporcao: PROPORCAO, perguntas: Q, r1, r2, rh, rp, r3, r4, fin, des, etapas: jornada.map(e => ({ t: e.t, pts: e.pts })) };
})();
