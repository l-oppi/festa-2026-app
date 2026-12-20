/* =====================================================================
   EXPORTAR — a apresentação inteira em PDF, slide por slide (#extrair).
   Monta todas as telas uma embaixo da outra, cada uma do tamanho do palco
   (1280×720), e abre a impressão do navegador: "Salvar como PDF".

   Cada pergunta segue a ordem: pergunta → roubo do público → resposta.
   Duas versões:
   - limpa: placar zerado, nomes padrão das torcidas, respostas sem resultado;
   - com os resultados: lê o jogo salvo neste navegador (o computador que
     rodou a TV) e mostra quem acertou, os roubos, os placares de cada
     momento, as apostas e a coroação.
   Esta página só LÊ o jogo salvo; nunca grava nada (o estado é trocado só
   na memória, com Jogo.vitrine, que não avisa ninguém nem salva).
   ===================================================================== */
window.Exportar = (() => {
  const J = window.Jogo, T = window.Telas;
  const $ = (s) => document.querySelector(s);
  const copia = (o) => JSON.parse(JSON.stringify(o));
  const TEMPO_ROUBO = 15000;
  let salvo = null;          // o jogo como estava salvo ao abrir a página

  const temResultados = (s) => !!(s && s.res && Object.keys(s.res).length);

  // estado de partida de cada slide
  function estadoBase(comRes) {
    const s = copia(salvo);
    s.fase = 'pergunta'; s.atual = {}; s.timer = { running: false, remaining: 30000, total: 30000 };
    s.projetor = { cor: 0, contraste: false };
    if (!comRes) {
      s.placar = { sola: 0, rafa: 0 }; s.torcida = { sola: { pts: 0 }, rafa: { pts: 0 } };
      s.nomes = { sola: '', rafa: '' }; s.res = {}; s.apostas = { sola: null, rafa: null }; s.jornada = { sola: -1, rafa: -1 };
      delete s.palpite;
    }
    return s;
  }

  // refaz o placar até o passo i (sem incluir), a partir do resultado guardado de cada pergunta.
  // Ajustes feitos à mão no Controle não ficam registrados por pergunta: só aparecem no placar final.
  function placarAte(i) {
    const pl = { sola: 0, rafa: 0 }, tor = { sola: { pts: 0 }, rafa: { pts: 0 } };
    for (let k = 0; k < i && k < J.R.length; k++) {
      const p = J.R[k]; if (p.tipo !== 'pergunta') continue;
      const q = J.P[p.id], r = salvo.res[p.id]; if (!q || !r) continue;
      if (q.tipo === 'final') {
        ['sola', 'rafa'].forEach(w => { if (r[w] != null) { const a = (salvo.apostas || {})[w] || 0; pl[w] += r[w] ? a : -a; } });
        continue;
      }
      if (r.publico) { (r.quem === 'ambas' ? ['sola', 'rafa'] : r.quem ? [r.quem] : []).forEach(t => { tor[t].pts += 1; }); continue; }
      if (r.livre) { pl.sola += r.livre.sola || 0; pl.rafa += r.livre.rafa || 0; continue; }
      if (r.quem === 'empate') { pl.sola += 1; pl.rafa += 1; }
      else if ((r.quem === 'sola' || r.quem === 'rafa') && typeof r.pts === 'number') pl[r.quem] += r.pts;
      if (r.roubo) { pl[r.roubo] += 1; tor[r.roubo].pts += 1; }
    }
    return { placar: pl, torcida: tor };
  }

  function comPlacar(s, i, comRes) {
    if (!comRes) return s;
    const x = placarAte(i); s.placar = x.placar; s.torcida = x.torcida; return s;
  }

  // a lista de slides: cada um é um estado do jogo que a TV desenharia
  function slides(comRes) {
    const lista = [];
    const add = (s, nome) => lista.push({ s, nome });
    J.R.forEach((p, i) => {
      const titulo = p.titulo || '';
      if (p.tipo === 'coroacao') {
        if (!comRes) return;   // sem resultado não há campeão para mostrar
        const s = estadoBase(true); s.pos = i; s.fase = 'pergunta'; return add(s, titulo);
      }
      if (p.tipo !== 'pergunta') {
        const s = comPlacar(estadoBase(comRes), i, comRes); s.pos = i;
        return add(s, titulo);
      }
      const q = J.P[p.id]; if (!q) return;
      const r = comRes ? salvo.res[q.id] : null;
      // desempate que não aconteceu fica de fora na versão da noite
      if (comRes && !r && (J.Z.des || []).includes(q.id)) return;
      const tempo = ((salvo.tempoGeral || q.tempo || 30) * 1000);
      const fase = (f, depois) => {
        const s = comPlacar(estadoBase(comRes), depois ? i + 1 : i, comRes);
        s.pos = i; s.fase = f; s.timer = { running: false, remaining: tempo, total: tempo };
        // antes da resposta, a pergunta ainda está aberta: sem o resultado dela
        if (comRes && !depois) { s.res = Object.assign({}, s.res); delete s.res[q.id]; }
        return s;
      };
      if (q.tipo === 'final') {
        const ap = fase('apostas', false); add(ap, titulo + ' · apostas');
        add(fase('pergunta', false), titulo);
        return add(fase('revelacao', true), titulo + ' · resposta');
      }
      add(fase('pergunta', false), titulo);
      // roubo do público: só nas perguntas com alternativas (citação e sinopse);
      // na versão da noite, só quando o jogador errou e a pergunta foi mesmo para as torcidas
      const temRoubo = q.tipo === 'texto' && q.opcoes && (!comRes || (r && !r.ok));
      if (temRoubo) {
        const s = fase('roubo', false);
        const quem = comRes && r ? r.quem : (q.vez === 'rafa' ? 'rafa' : 'sola');
        s.res[q.id] = { quem, ok: false, pts: 0 };
        s.atual.roubo = { vez: J.outro(quem), fora: [] };
        s.timer = { running: false, remaining: TEMPO_ROUBO, total: TEMPO_ROUBO };
        add(s, titulo + ' · roubo do público');
      }
      add(fase('revelacao', true), titulo + ' · resposta');
    });
    return lista;
  }

  // desenha um slide numa folha do tamanho do palco, já no quadro final das animações
  function folha(item, n) {
    J.vitrine(item.s);
    const f = document.createElement('section');
    f.className = 'folha';
    f.innerHTML = `<div class="palco">${T.render(J.S)}${window.App && App.logo ? `<img class="logo-canto" src="${App.logo}" alt="">` : ''}</div>
      <p class="folha-nome">${n}. ${T.esc(item.nome)}</p>`;
    const palco = f.querySelector('.palco');
    if (window.Globo) Globo.montar(palco, { estatico: true });
    T.fixarMapa(palco);
    return f;
  }

  const esperarImagens = (raiz) => Promise.all([...raiz.querySelectorAll('img')].map(im => (im.complete ? 1 : new Promise(ok => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); setTimeout(ok, 8000); }))));

  async function gerar(comRes) {
    const alvo = $('#folhas'), aviso = $('#ex-aviso');
    alvo.innerHTML = ''; aviso.textContent = 'Montando os slides…';
    document.querySelectorAll('.ex-botoes button').forEach(b => { b.disabled = true; });
    const lista = slides(comRes);
    // monta em blocos para a página não travar
    for (let k = 0; k < lista.length; k++) {
      alvo.appendChild(folha(lista[k], k + 1));
      if (k % 12 === 11) { aviso.textContent = `Montando os slides… ${k + 1} de ${lista.length}`; await new Promise(r => setTimeout(r, 0)); }
    }
    J.vitrine(copia(salvo));   // volta o estado da memória para o jogo salvo
    aviso.textContent = `Carregando as imagens dos ${lista.length} slides…`;
    await esperarImagens(alvo);
    await new Promise(r => setTimeout(r, 400));
    document.querySelectorAll('.ex-botoes button').forEach(b => { b.disabled = false; });
    $('#b-ex-pdf').hidden = false;
    document.title = comRes ? 'Quiz Sofinha 2026 — com os resultados' : 'Quiz Sofinha 2026 — apresentação';
    aviso.textContent = `${lista.length} slides prontos. Na janela que abrir, escolha "Salvar como PDF".`;
    window.print();
  }

  function resumo() {
    if (!temResultados(salvo)) return '<p class="ex-sem">Este navegador não tem um jogo salvo com resultados. A versão com os resultados precisa ser gerada no computador que rodou a TV na noite do quiz, no mesmo endereço.</p>';
    const fim = placarAte(J.R.length).placar, pl = salvo.placar;
    const n = Object.keys(salvo.res).length;
    const dif = fim.sola !== pl.sola || fim.rafa !== pl.rafa;
    return `<p>Jogo salvo neste navegador: <b>${n} perguntas</b> com resultado. Placar final: <b>Sola ${pl.sola} × Rafa ${pl.rafa}</b>.</p>
      ${dif ? `<p class="ex-nota">Houve correções feitas à mão no placar durante a noite. Os placares do meio do jogo mostram só o que veio das perguntas (Sola ${fim.sola} × Rafa ${fim.rafa} no fim); a coroação mostra o placar final de verdade.</p>` : ''}`;
  }

  function iniciar() { salvo = copia(J.S); iniciarTela(); }
  function iniciarTela() {
    document.body.className = 'modo-extrair estatico';
    document.documentElement.classList.add('estatico');
    document.body.innerHTML = `<header class="extrair-topo">
        <div><p class="ex-kick">Sofinha Co. Productions · Quiz Sofinha</p><h1>Exportar a apresentação em PDF</h1>
        <p>Cada pergunta sai na ordem da noite: pergunta → roubo do público → resposta.</p>${resumo()}</div>
        <div class="ex-botoes">
          <button type="button" id="b-ex-limpa">PDF limpo</button>
          <button type="button" id="b-ex-noite" ${temResultados(salvo) ? '' : 'disabled'}>PDF com os resultados da noite</button>
          <button type="button" id="b-ex-pdf" class="sec" hidden>Abrir a impressão de novo</button>
        </div>
        <div class="ex-botoes ex-arquivo">
          <button type="button" id="b-ex-baixar" class="sec" ${temResultados(salvo) ? '' : 'disabled'}>Baixar o jogo da noite (.json)</button>
          <label class="sec">Abrir um jogo salvo (.json)<input type="file" id="i-ex-abrir" accept=".json,application/json" hidden></label>
        </div>
        <p class="ex-dica">Na impressão (Chrome ou Edge): destino <b>Salvar como PDF</b>, margens <b>Nenhuma</b>, <b>Cabeçalhos e rodapés</b> desmarcado e <b>Gráficos de plano de fundo</b> marcado (os dois ficam em "Mais configurações"). No Firefox e no Safari o PDF sai com bordas brancas.</p>
        <p class="ex-dica">Sem Chrome por perto? Baixe o jogo da noite em .json e abra o arquivo aqui em outro computador: o PDF com os resultados sai igual.</p>
        <p id="ex-aviso" class="ex-aviso" aria-live="polite"></p>
      </header>
      <main id="folhas" class="folhas"></main>`;
    $('#b-ex-limpa').onclick = () => gerar(false);
    $('#b-ex-noite').onclick = () => gerar(true);
    $('#b-ex-pdf').onclick = () => window.print();
    // o jogo da noite em arquivo: dá para gerar o PDF em outro computador (nada é gravado neste navegador)
    $('#b-ex-baixar').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(salvo)], { type: 'application/json' }));
      a.download = 'quiz-sofinha-noite.json'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#i-ex-abrir').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => {
        let s; try { s = JSON.parse(t); } catch (er) { s = null; }
        if (!s || s.v !== 1 || !s.res) { $('#ex-aviso').textContent = 'Esse arquivo não é um jogo salvo do Quiz Sofinha.'; return; }
        salvo = s; J.vitrine(copia(salvo));
        iniciarTela();
        $('#ex-aviso').textContent = 'Jogo aberto do arquivo: ' + f.name;
      });
    };
  }

  return { iniciar, slides, placarAte };
})();
