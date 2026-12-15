/* =====================================================================
   CHECAGEM DE IMAGENS (#imagens) — lista toda imagem que o quiz usa,
   mostra se ela já está na pasta img/, o nome exato do arquivo, que cena
   procurar e links de busca. Não baixa nada: só ajuda a juntar os arquivos.
   ===================================================================== */
window.Imagens = (() => {
  const Z = window.QUIZ, P = Z.perguntas;
  const esc = window.Telas.esc;
  const EXTS = ['jpg', 'png', 'jpeg', 'webp'];

  // cenas sugeridas para o Prêmio do Público (as da Melhor fotografia vêm da nota de cada pergunta)
  const CENA_PUBLICO = {
    Titanic: 'O navio, com Jack e Rose na proa', Shrek: 'O casamento da Fiona com o Farquaad', 'Jurassic Park': 'O T-rex entre os jipes, na chuva',
    'De Volta para o Futuro': 'Marty e Doc na casa do Doc', Matrix: 'As duas pílulas refletidas nos óculos', 'Forrest Gump': 'O banco do ponto de ônibus',
    'O Iluminado': 'Danny de triciclo no corredor', 'O Poderoso Chefão': 'Don Corleone com o gato no colo',
    'E.T. – O Extraterrestre': 'A bicicleta voando na frente da lua', 'Piratas do Caribe': 'Jack Sparrow chegando ao porto no barco que afunda'
  };
  // nome em inglês para a busca das cenas do Senhor dos Anéis, pelo nome do arquivo
  const SDA = {
    'gandalf-balrog-ponte': 'Gandalf Balrog bridge Khazad-dum', 'ents-barbarvore': 'Treebeard Ents', theoden: 'Theoden king of Rohan',
    'prologo-aneis': 'prologue rings of power', 'portas-de-moria': 'Doors of Durin Moria', 'boromir-lurtz': 'Boromir Lurtz',
    'eowyn-rei-bruxo': 'Eowyn Witch-king', laracna: 'Shelob', 'arwen-frodo-vau': 'Arwen Frodo ford of Bruinen',
    'tumulo-de-balin': 'Balin tomb Moria', 'pippin-poco': 'Pippin well Moria', 'gimli-legolas-contagem': 'Gimli Legolas counting Helms Deep',
    'aragorn-eowyn': 'Aragorn Eowyn', 'boca-de-sauron': 'Mouth of Sauron', 'theoden-westfold': 'Theoden Westfold',
    'aragorn-chute-elmo': 'Aragorn kicks helmet', 'sam-familia-final': 'Sam Rosie Elanor ending', 'cameo-peter-jackson': 'Peter Jackson cameo'
  };

  function lista() {
    const grupos = { poster: [], frame: [], publico: [], cena: [], foto: [] };
    const vistos = new Set();
    const add = (g, base, item) => { if (vistos.has(base)) return; vistos.add(base); grupos[g].push(Object.assign({ base }, item)); };
    Object.values(P).forEach(q => {
      if (q.img && q.img.tipo === 'poster') add('poster', q.img.arq.replace(/\.\w+$/, ''), { titulo: q.a, onde: q.rotulo.split(' · ')[0], busca: q.a });
      if (q.img && q.img.tipo === 'cena') {
        const chave = q.img.arq.replace(/^cena-sda-|\.\w+$/g, '');
        add('cena', q.img.arq.replace(/\.\w+$/, ''), { titulo: q.q, onde: q.rotulo, cena: 'Resposta: ' + q.a, busca: 'Lord of the Rings ' + (SDA[chave] || chave.replace(/-/g, ' ')) });
      }
      if (q.tipo === 'ampliada') add('frame', q.frame.replace(/\.\w+$/, ''), { titulo: q.a, onde: 'Melhor fotografia', cena: q.nota.replace(/\.$/, ''), busca: q.a });
      if (q.tipo === 'publico') add('publico', q.frame.replace(/\.\w+$/, ''), { titulo: q.a, onde: 'Prêmio do Público', cena: CENA_PUBLICO[q.a] || '', busca: q.a });
    });
    add('foto', 'sola', { titulo: 'Foto do Sola', onde: 'Mapa, Senhor dos Anéis e apostas', cena: 'Quadrada, rosto no centro' });
    add('foto', 'rafa', { titulo: 'Foto do Rafa', onde: 'Mapa, Senhor dos Anéis e apostas', cena: 'Quadrada, rosto no centro' });
    return grupos;
  }

  const links = (g, it) => {
    if (g === 'foto') return '';
    const q = encodeURIComponent;
    if (g === 'poster') return `<a href="https://www.themoviedb.org/search?query=${q(it.busca)}" target="_blank" rel="noopener">TMDB</a><a href="https://www.google.com/search?tbm=isch&q=${q(it.busca + ' movie poster')}" target="_blank" rel="noopener">Google Imagens</a>`;
    return `<a href="https://film-grab.com/?s=${q(it.busca.replace(/^Lord of the Rings /, 'Lord of the Rings'))}" target="_blank" rel="noopener">FilmGrab</a><a href="https://www.google.com/search?tbm=isch&q=${q(it.busca + ' ' + (g === 'cena' ? '' : it.cena || '') + ' scene still')}" target="_blank" rel="noopener">Google Imagens</a>`;
  };

  function iniciar() {
    document.body.className = 'modo-imagens';
    const G = lista();
    const nomes = { poster: ['Pôsteres', 'Aparecem ao lado do envelope na revelação. Retrato, de preferência 2:3'], frame: ['Melhor fotografia', 'Uma cena de cada filme, horizontal (16:9). A parte ampliada se escolhe no Editor de ampliação'], publico: ['Prêmio do Público', 'Uma cena de cada filme, horizontal (16:9)'], cena: ['O Senhor dos Anéis', 'Aparecem na revelação. Podem mudar quando chegarem as perguntas revisadas'], foto: ['Fotos dos competidores', 'Andam pelo mapa da jornada'] };
    const total = Object.values(G).reduce((n, g) => n + g.length, 0);
    document.body.innerHTML = `<main class="im">
      <header class="ed-top"><div><p>Checagem de imagens</p><h1><span id="im-ok">0</span> de ${total} imagens prontas</h1></div>
        <div class="ed-acoes"><label class="im-filtro"><input type="checkbox" id="im-so"> Só as que faltam</label><a href="#ampliacao">Editor de ampliação</a><a href="#tv">Abrir a TV</a></div></header>
      <p class="ed-dica">Salve cada arquivo na pasta <b>img</b> do app com o nome indicado, em .jpg ou .png, e recarregue esta página. Não sabe o nome? Junte as imagens numa pasta <b>img/novas</b>, com qualquer nome, e peça ao Claude para organizar.</p>
      ${Object.keys(G).map(g => `<section class="im-grupo"><h2>${nomes[g][0]} <span>${G[g].length}</span></h2><p class="im-sub">${nomes[g][1]}</p>
        <ol>${G[g].map(it => `<li class="im-item" data-base="${esc(it.base)}">
          <div class="im-mini ${g === 'poster' ? 'retrato' : g === 'foto' ? 'quadrada' : ''}"><img alt="" data-i="0" src="img/${esc(it.base)}.jpg"></div>
          <div class="im-txt"><strong>${esc(it.titulo)}</strong>${it.cena ? `<span>${esc(it.cena)}</span>` : ''}<code>img/${esc(it.base)}.jpg</code></div>
          <div class="im-links">${links(g, it)}</div><em class="im-st">Procurando</em></li>`).join('')}</ol></section>`).join('')}
    </main>`;
    let ok = 0;
    document.querySelectorAll('.im-item').forEach(li => {
      const img = li.querySelector('img'), st = li.querySelector('.im-st');
      img.onload = () => { ok++; document.getElementById('im-ok').textContent = ok; li.classList.add('ok'); st.textContent = 'Pronta'; li.querySelector('code').textContent = img.src.split('/').slice(-2).join('/'); };
      img.onerror = () => { const i = +img.dataset.i + 1; if (i < EXTS.length) { img.dataset.i = i; img.src = 'img/' + li.dataset.base + '.' + EXTS[i]; } else { li.classList.add('falta'); st.textContent = 'Falta'; img.remove(); } };
    });
    document.getElementById('im-so').onchange = (e) => document.body.classList.toggle('so-faltam', e.target.checked);
  }

  return { iniciar };
})();
