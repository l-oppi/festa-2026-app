/* =====================================================================
   CONTEÚDO DO QUIZ — perguntas, respostas, pontos e imagens.
   Trocar uma pergunta aqui não mexe em nenhuma outra parte do app.
   Imagens: coloque os arquivos na pasta img/ com o nome indicado.
   ===================================================================== */
window.QUIZ = (() => {
  const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const poster = (film) => 'poster-' + slug(film) + '.jpg';

  const citacoes = [
    [1, 1, '“There are no two words in the english language more harmful than ‘good job’”', 'Whiplash', 'Escolha do Sola, visto em 08/02/2026.'],
    [1, 1, '“A boy’s best friend is his mother.”', 'Psycho', 'Escolha do Sola, visto em 26/04/2026.'],
    [1, 1, '“If Marsellus knew about this incident, I’d be in as much truble as you. I seriously doubt that...”', 'Pulp Fiction', 'Escolha do Sola, visto em 25/10/2026.'],
    [2, 2, '“CEO… Co-CEO.”', 'BlackBerry', 'Escolha do Rafa, visto em 05/04/2026.'],
    [2, 2, '“Flüggåɘnk∂€čhiœβølʃên”', 'EuroTrip', 'Escolha do Sola, visto em 20/09/2026. Um dos quatro filmes com 10 nas seis notas.'],
    [2, 2, '“Tortoise? What’s that? You know whata turtle is? Of Course! Same thing.”', 'Blade Runner', 'Escolha do Rafa, visto em 04/10/2026.'],
    [2, 2, '“Get out of here Devil! (Claps Religiously)”', 'Sangue Negro', 'Escolha do Sola, visto em 04/01/2026: o primeiro filme do ano.'],
    [3, 3, '“Women for sure. They’re like a union.”', 'Taxi Driver', 'Escolha do Sola, visto em 11/10/2026.'],
    [3, 3, '“How much do you need? 🤏🏻”', 'GoodFellas', 'Escolha do Sola, visto em 13/09/2026.'],
    [3, 3, '“You got a seriously weird ass way of looking at shit… You know you do!”', 'Nightcrawler', 'Escolha do Sola, visto em 28/06/2026.'],
    [3, 3, '“My ma will be so glad.”', 'Come and See', 'Escolha do Sola, visto em 14/06/2026.'],
    [4, 5, '“Passa o lenço.”', 'All Quiet on the Western Front', 'Escolha do Sola, visto em 27/11/2022.'],
    [4, 5, '“Tell him, word for word.”', 'Patton', 'Escolha do Sola, visto em 20/11/2023.'],
    [4, 5, '“Doesn’t happen once most times.”', 'Mystic River', 'Escolha do Rafa, visto em 23/06/2024.']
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
    [4, 5, 'Homem bebe demais na sauna com os amigos, pega um avião por engano e abre com a própria chave um apartamento idêntico ao dele, em outra cidade.', 'Ironia do Destino', 'Visto em 21/12/2024.'],
    [4, 5, 'Dois homens dividem um farol, brigam por causa da comida e de uma lâmpada, e uma gaivota paga o pato.', 'The Lighthouse', 'Visto em 23/03/2025.']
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
    ['Campainha', 'Quatro filmes levaram 10 nas seis notas. Qual deles foi em 2026?', 'EuroTrip', 'Os outros três: O Grande Lebowski, Hot Fuzz e Snatch.'],
    ['Campainha', 'Qual é o filme com a pior média da história do clube, e quem escolheu?', 'The Great Gatsby · Rafa', 'Média 2,83. O livro O Grande Gatsby é o primeiro da tabela de livros deles.'],
    ['Campainha', 'Qual é o único título que já levou uma nota zero, e quem deu?', 'Anéis do Poder · Rafa', 'Zero em Personagens, em 2022.'],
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

  // ---------------- monta a lista de perguntas ----------------
  const Q = {};
  const add = (q) => { Q[q.id] = q; return q.id; };

  const r1 = citacoes.map((c, i) => add({
    id: 'cit' + (i + 1), round: 1, tipo: 'texto', mundo: 'cin', vez: i % 2 ? 'rafa' : 'sola',
    rotulo: 'Melhor citação', kind: 'De que filme é esta frase?',
    q: c[2], a: c[3], nota: c[4], pts: c[1], img: { tipo: 'poster', arq: poster(c[3]) }, tempo: 30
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
      q: 'Pulp Fiction · Sangue Negro · Nightcrawler · Full Metal Jacket', a: 'Sangue Negro → Full Metal Jacket → Nightcrawler → Pulp Fiction',
      nota: '04/01 · 29/03 · 28/06 · 25/10', pts: 2, rodape: 'Ordem exata', tempo: 45
    }));
    if (i === 10) r2.push(add({
      id: 'nota', round: 2, tipo: 'campainha', mundo: 'cin', vez: 'ambos',
      rotulo: 'Sinopse ruim · A nota do colega', kind: 'Os dois escrevem ao mesmo tempo',
      q: 'Taxi Driver: o Sola escreve a nota que o Rafa deu, e o Rafa escreve a nota que o Sola deu.',
      a: 'Rafa 9,67 · Sola 9,33', nota: 'Rafa: 10, 10 e 9. Sola: 10, 8 e 10. Quem chegar mais perto leva.', pts: 2, rodape: 'Quem chegar mais perto da nota real leva', tempo: 45
    }));
    r2.push(add({
      id: 'sin' + (i + 1), round: 2, tipo: 'texto', mundo: 'cin', vez: i % 2 ? 'rafa' : 'sola',
      rotulo: 'Sinopse ruim', kind: 'Que filme é este?',
      q: c[2], a: c[3], nota: c[4], pts: c[1], img: { tipo: 'poster', arq: poster(c[5] || c[3]) }, tempo: 30
    }));
  });

  const rh = hall.map((h, i) => add({
    id: 'hall' + (i + 1), round: 'hall', tipo: 'campainha', mundo: 'cin', vez: 'ambos',
    rotulo: 'Hall da Fama', kind: h[0], q: h[1], a: h[2], nota: h[3], pts: 1, rodape: 'Sola e Rafa na campainha', tempo: 30
  }));

  const r3 = ampliada.map((c, i) => add({
    id: 'amp' + (i + 1), round: 3, tipo: 'ampliada', mundo: 'cin', vez: i % 2 ? 'rafa' : 'sola',
    rotulo: 'Melhor fotografia', kind: 'De que filme é este detalhe?',
    q: '', a: c[0], nota: c[1].charAt(0).toUpperCase() + c[1].slice(1) + '.', pts: 3, foco: c[2],
    frame: 'frame-' + slug(c[3] || c[0]) + '.jpg', tempo: 30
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
    linha: { e: ['Full Metal Jacket → Sangue Negro → Nightcrawler → Pulp Fiction', 'Sangue Negro → Nightcrawler → Full Metal Jacket → Pulp Fiction', 'Pulp Fiction → Nightcrawler → Full Metal Jacket → Sangue Negro'] },
    sin7: { e: ['The Seventh Seal', 'Brat 2', 'Lawrence of Arabia'] },
    sin8: { e: ['007 contra GoldenEye', 'Austin Powers', 'Crocodile Dundee'] },
    sin9: { e: ['A Bridge Too Far', 'Lawrence of Arabia', 'Patton'] },
    sin10: { e: ['Macbeth', 'The Northman', 'Beowulf'] },
    sin11: { e: ['Groundhog Day', 'Joyeux Noel', 'Esqueceram de Mim 2'] },
    sin12: { e: ['The Machinist', 'Master and Commander', 'Queen of the Desert'] },
    amp1: { e: ['A.I. Artificial Intelligence', 'Sin City', 'Watchmen'] },
    amp2: { e: ['Die Hard', 'Rounders', 'Lethal Weapon'] },
    amp3: { e: ['From Dusk Till Dawn', 'Snatch', 'Era uma vez em Hollywood'] },
    amp4: { e: ['Platoon', 'The Deer Hunter', 'A Bridge Too Far'] },
    amp5: { e: ['To Kill a Mockingbird', 'The Usual Suspects', 'Conclave'] },
    amp6: { e: ['Tropa de Elite', 'Central do Brasil', 'O Agente Secreto'] },
    amp7: { e: ['The Phantom of the Opera', 'Longlegs', 'Prisoners'] },
    amp8: { e: ['Ben-Hur', 'Krull', 'The Mission'] },
    amp9: { e: ['Rounders', 'The Father', 'Scent of a Woman'] },
    amp10: { e: ['Snatch', 'The Founder', 'Rounders'] },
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
