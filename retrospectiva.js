/* =====================================================================
   RETROSPECTIVA — os números do clube, tirados da planilha Movie_Sofinha
   (aba Tabela Filmes: 181 filmes; aba Tabela Livros: 18 livros).
   Os países usam o nome em inglês do mapa (world-atlas) como chave.
   ===================================================================== */
window.RETRO = (() => {
  // filmes por país, como a coluna Nacionalidade da planilha
  const filmes = {
    'United States of America': 115, 'United Kingdom': 21, 'Brazil': 6, 'Russia': 5, 'Italy': 4,
    'France': 3, 'Japan': 3, 'Canada': 3, 'New Zealand': 2, 'Germany': 2, 'Hong Kong': 2, 'Australia': 2,
    'Denmark': 1, 'Spain': 1, 'Finland': 1, 'Mexico': 1, 'Bulgaria': 1, 'Sweden': 1, 'Argentina': 1,
    'China': 1, 'Indonesia': 1, 'Taiwan': 1, 'Poland': 1, 'South Korea': 1, 'Ireland': 1
  };
  // livros por país do autor
  const livros = { 'United States of America': 7, 'Brazil': 3, 'Russia': 3, 'Colombia': 2, 'South Africa': 1, 'Japan': 1, 'Portugal': 1 };

  // a volta ao mundo: cinco paradas, uma por tela. alvo = [longitude, latitude] que fica de frente.
  // A TV mostra só o número e o destaque; sub, paises e fatos vão para a tela do apresentador.
  const paradas = [
    { id: 'eua', curto: 'EUA', nome: 'Estados Unidos', n: 115, alvo: [-98, 38],
      foco: ['United States of America'], destaque: ['Quase dois terços', 'de tudo que o clube viu'],
      sub: 'Quase dois terços de tudo que o clube viu',
      fatos: [['Nota 10', 'O Grande Lebowski'], ['A maratona', 'Todo Mundo em Pânico 1 a 5, em três domingos de fevereiro de 2023'], ['A nota mais baixa da história', 'The Great Gatsby, 2,83']] },
    { id: 'uk', curto: 'Reino Unido', nome: 'Reino Unido', n: 21, alvo: [-3, 52],
      foco: ['United Kingdom'], destaque: ['Duas notas 10', 'Hot Fuzz e Snatch'],
      sub: 'Média 7,89, acima da média dos EUA (7,66)',
      fatos: [['Duas notas 10', 'Hot Fuzz e Snatch'], ['A trilogia do Cornetto completa', 'Hot Fuzz 10 · The World’s End 8,33 · Shaun of the Dead 6,33'], ['Abriu a planilha', 'Pink Floyd – The Wall, em 2022']] },
    { id: 'europa', curto: 'Europa', nome: 'Europa e Rússia', n: 21, alvo: [30, 50],
      foco: ['Russia', 'Italy', 'France', 'Germany', 'Spain', 'Denmark', 'Sweden', 'Finland', 'Poland', 'Ireland', 'Bulgaria'],
      destaque: ['Melhores notas', 'El Cid e A Onda, 9,33'],
      paises: [['Rússia', 5], ['Itália', 4], ['França', 3], ['Alemanha', 2], ['Espanha', 1], ['Dinamarca', 1], ['Suécia', 1], ['Finlândia', 1], ['Polônia', 1], ['Irlanda', 1], ['Bulgária', 1]],
      fatos: [['Melhores notas', 'El Cid e A Onda, 9,33 cada'], ['Rússia', 'Brat 1 e 2 · Ironia do Destino · Stalker · Come and See'], ['Na semana do Natal', 'Ironia do Destino, o clássico de Ano-Novo da TV russa, em 21/12/2024'], ['O mais recente', 'The Green Knight (Irlanda), em 01/11/2026']] },
    { id: 'asia', curto: 'Ásia', nome: 'Ásia e Oceania', n: 13, alvo: [128, 8],
      foco: ['Japan', 'Hong Kong', 'China', 'Taiwan', 'South Korea', 'Indonesia', 'Australia', 'New Zealand'],
      destaque: ['Miyazaki duas vezes', 'A Viagem de Chihiro e O Menino e a Garça'],
      paises: [['Japão', 3], ['Hong Kong', 2], ['Austrália', 2], ['Nova Zelândia', 2], ['China', 1], ['Taiwan', 1], ['Coreia do Sul', 1], ['Indonésia', 1]],
      fatos: [['Miyazaki duas vezes', 'A Viagem de Chihiro 9,17 · O Menino e a Garça 5,83'], ['A menor média de um país', 'Indonésia: The Raid, 4,33'], ['Nova Zelândia', 'O Hobbit e The War of the Rohirrim: os dois na Terra-média'], ['Austrália', 'Mad Max e Crocodile Dundee, 8,33']] },
    { id: 'americas', curto: 'Brasil', nome: 'Brasil e as Américas', n: 11, alvo: [-62, 2],
      foco: ['Brazil', 'Canada', 'Mexico', 'Argentina'],
      destaque: ['Melhor nota', 'Cidade de Deus, 9,67'],
      sub: 'De volta para casa. O Brasil tem a média mais alta (8,85) entre os países com mais de dois filmes',
      paises: [['Brasil', 6], ['Canadá', 3], ['Argentina', 1], ['México', 1]],
      fatos: [['Melhor nota', 'Cidade de Deus, 9,67'], ['Os seis do Brasil', 'Tropa de Elite 1 e 2 · Cidade de Deus · Central do Brasil · O Cheiro do Ralo · O Agente Secreto'], ['Argentina', 'El Secreto de Sus Ojos, 8,83'], ['Canadá', 'BlackBerry 8,17 · Eastern Promises · Trick ’r Treat']] }
  ];

  // filmes vistos por ano e a média das notas daquele ano (2026 vai até novembro)
  const anos = [[2022, 26, '7,72'], [2023, 36, '7,81'], [2024, 40, '7,15'], [2025, 42, '7,63'], [2026, 37, '8,19']];

  const recordes = [
    ['Três notas 10', 'O Grande Lebowski · Hot Fuzz · Snatch'],
    ['O mais antigo', 'E o Vento Levou, de 1939'],
    ['A década favorita', 'Anos 2000, com 50 filmes'],
    ['A maratona', 'Todo Mundo em Pânico 1 a 5, em fevereiro de 2023'],
    ['Quem escolheu mais', 'Rafa 90 × Sola 89, e 2 do Gui'],
    ['Quem dá nota mais alta', 'Sola, média 7,75 × Rafa, 7,64']
  ];

  const livro = {
    n: 18, desde: 'novembro de 2024', media: '7,34', paises: 7,
    fatos: [
      ['Livro × filme', 'O Grande Gatsby: livro 9,50, filme 2,83'],
      ['O mais demorado', 'Por Quem os Sinos Dobram, 13 semanas (o filme levou 5,67)'],
      ['Dois livros cada', 'Fitzgerald, García Márquez, Dostoiévski e Nelson Rodrigues'],
      ['A nota mais baixa', 'A Incrível Viagem de Shackleton, 4,33']
    ]
  };

  return { filmes, livros, paradas, anos, recordes, livro, total: 181, nPaises: 25 };
})();
