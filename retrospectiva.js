/* =====================================================================
   RETROSPECTIVA — os números do clube, tirados da planilha Movie_Sofinha
   (aba Tabela Filmes: 184 filmes; aba Tabela Livros: 19 livros; versão de 19/12).
   Os países usam o nome em inglês do mapa (world-atlas) como chave.
   ===================================================================== */
window.RETRO = (() => {
  // filmes por país, como a coluna Nacionalidade da planilha
  const filmes = {
    'United States of America': 117, 'United Kingdom': 21, 'Brazil': 6, 'Russia': 5, 'Italy': 4,
    'France': 3, 'Japan': 3, 'Canada': 3, 'New Zealand': 2, 'Germany': 3, 'Hong Kong': 2, 'Australia': 2,
    'Denmark': 1, 'Spain': 1, 'Finland': 1, 'Mexico': 1, 'Bulgaria': 1, 'Sweden': 1, 'Argentina': 1,
    'China': 1, 'Indonesia': 1, 'Taiwan': 1, 'Poland': 1, 'South Korea': 1, 'Ireland': 1
  };
  // livros por país do autor
  const livros = { 'United States of America': 7, 'Brazil': 3, 'Russia': 3, 'Colombia': 2, 'South Africa': 1, 'Japan': 1, 'Portugal': 1, 'France': 1 };

  // a volta ao mundo por continente (18/12), do que tem mais filmes para o que tem menos.
  // alvo = [longitude, latitude] que fica de frente. A TV mostra o número e o destaque; o resto fica com o apresentador.
  const paradas = [
    { id: 'an', curto: 'Am. do Norte', nome: 'América do Norte', n: 121, alvo: [-100, 42],
      foco: ['United States of America', 'Canada', 'Mexico'],
      destaque: ['Dois de cada três filmes', 'são dos Estados Unidos (117)'],
      paises: [['Estados Unidos', 117], ['Canadá', 3], ['México', 1]],
      fatos: [['Nota 10', 'O Grande Lebowski e EuroTrip'], ['A maratona', 'Todo Mundo em Pânico 1 a 5, em fevereiro de 2023'], ['A nota mais baixa da história', 'The Great Gatsby, 2,83'], ['Canadá', 'BlackBerry 8,17 · Eastern Promises · Trick ’r Treat']] },
    { id: 'europa', curto: 'Europa', nome: 'Europa', n: 43, alvo: [18, 52],
      foco: ['United Kingdom', 'Russia', 'Italy', 'France', 'Germany', 'Denmark', 'Spain', 'Finland', 'Bulgaria', 'Sweden', 'Poland', 'Ireland'],
      destaque: ['Metade vem do Reino Unido', '21 filmes, com Hot Fuzz e Snatch nota 10'],
      paises: [['Reino Unido', 21], ['Rússia', 5], ['Itália', 4], ['França', 3], ['Alemanha', 3], ['Dinamarca', 1], ['Espanha', 1], ['Finlândia', 1], ['Bulgária', 1], ['Suécia', 1], ['Polônia', 1], ['Irlanda', 1]],
      fatos: [['Duas notas 10', 'Hot Fuzz e Snatch'], ['A trilogia do Cornetto completa', 'Hot Fuzz 10 · The World’s End 8,33 · Shaun of the Dead 6,33'], ['Melhores notas fora do Reino Unido', 'El Cid e A Onda, 9,33 cada'], ['Rússia', 'Brat 1 e 2 · Ironia do Destino · Stalker · Come and See']] },
    { id: 'asia', curto: 'Ásia', nome: 'Ásia', n: 9, alvo: [118, 28],
      foco: ['Japan', 'Hong Kong', 'China', 'Taiwan', 'South Korea', 'Indonesia'],
      destaque: ['Miyazaki duas vezes', 'A Viagem de Chihiro e O Menino e a Garça'],
      paises: [['Japão', 3], ['Hong Kong', 2], ['China', 1], ['Taiwan', 1], ['Coreia do Sul', 1], ['Indonésia', 1]],
      fatos: [['Miyazaki duas vezes', 'A Viagem de Chihiro 9,17 · O Menino e a Garça 5,83'], ['A menor média de um país', 'Indonésia: The Raid, 4,33'], ['Coreia do Sul', 'Oldboy, 7,17']] },
    { id: 'as', curto: 'Am. do Sul', nome: 'América do Sul', n: 7, alvo: [-58, -16],
      foco: ['Brazil', 'Argentina'],
      destaque: ['Melhor nota', 'Cidade de Deus, 9,67'],
      sub: 'O Brasil tem a média mais alta (8,85) entre os países com mais de dois filmes',
      paises: [['Brasil', 6], ['Argentina', 1]],
      fatos: [['Melhor nota', 'Cidade de Deus, 9,67'], ['Os seis do Brasil', 'Tropa de Elite 1 e 2 · Cidade de Deus · Central do Brasil · O Cheiro do Ralo · O Agente Secreto'], ['Argentina', 'El Secreto de Sus Ojos, 8,83']] },
    { id: 'oceania', curto: 'Oceania', nome: 'Oceania', n: 4, alvo: [150, -32],
      foco: ['Australia', 'New Zealand'],
      destaque: ['Duas idas à Terra-média', 'O Hobbit e The War of the Rohirrim, da Nova Zelândia'],
      paises: [['Austrália', 2], ['Nova Zelândia', 2]],
      fatos: [['Nova Zelândia', 'O Hobbit e The War of the Rohirrim: os dois na Terra-média'], ['Austrália', 'Mad Max e Crocodile Dundee, 8,33']] }
  ];

  // filmes vistos por ano e a média das notas daquele ano (2026 vai até 13 de dezembro)
  const anos = [[2022, 26, '7,72'], [2023, 36, '7,81'], [2024, 40, '7,15'], [2025, 42, '7,63'], [2026, 40, '8,24']];

  const recordes = [
    ['Três notas 10', 'O Grande Lebowski · Hot Fuzz · Snatch'],
    ['O mais antigo', 'E o Vento Levou, de 1939'],
    ['A década favorita', 'Anos 2000, com 50 filmes'],
    ['A maratona', 'Todo Mundo em Pânico 1 a 5, em fevereiro de 2023'],
    ['Quem escolheu mais', 'Rafa 92 × Sola 89, 2 do Gui e 1 do Dimitri'],
    ['Quem dá nota mais alta', 'Sola, média 7,76 × Rafa, 7,66']
  ];

  const livro = {
    n: 19, desde: 'novembro de 2024', media: '7,34', paises: 8,
    fatos: [
      ['Livro × filme', 'O Grande Gatsby: livro 9,50, filme 2,83'],
      ['O mais demorado', 'Por Quem os Sinos Dobram, 13 semanas (o filme levou 5,67)'],
      ['Dois livros cada', 'Fitzgerald, García Márquez, Dostoiévski e Nelson Rodrigues'],
      ['A nota mais baixa', 'A Incrível Viagem de Shackleton, 4,33']
    ]
  };

  return { filmes, livros, paradas, anos, recordes, livro, total: 184, nPaises: 25 };
})();
