/* =====================================================================
   CONTROLE — os botões do celular e os atalhos do teclado da TV.
   ===================================================================== */
window.Controle = (() => {
  const J = window.Jogo;
  const { esc, NOME, torcida } = window.Telas;
  // nomes dos times: cada time digita e salva o seu, que fica escondido (o olho mostra só para quem está segurando)
  const nomesForm = (S, p) => ['sola', 'rafa'].map(w => {
    const n = (S.nomes && S.nomes[w]) || '';
    return `<div class="nome-sec ${w}"><label for="${p}-${w}">Time do ${NOME[w]}${n ? ' <em>salvo</em>' : ''}</label>
      <div class="nome-lin"><input type="text" maxlength="32" autocomplete="off" autocorrect="off" spellcheck="false" class="oculto" id="${p}-${w}" placeholder="Nome do time" value="${esc(n)}">
      <button type="button" class="olho" data-act="olho-${p}-${w}" aria-label="Mostrar ou esconder o nome">${OLHO}</button>${b('nome-' + p + '-' + w, 'Salvar', 'nomes ' + w)}</div></div>`;
  }).join('');
  const OLHO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  // antes da tela de apresentação, o Controle não mostra os nomes em lugar nenhum
  const IDX_TIMES = J.R.findIndex(r => r.tipo === 'torcidas');
  const tor = (w) => (J.S.pos >= IDX_TIMES ? torcida(w) : 'Torcida do ' + NOME[w]);

  const b = (act, txt, cls, off) => `<button type="button" data-act="${act}" class="${cls || ''}" ${off ? 'disabled' : ''}>${txt}</button>`;

  function botoes(S) {
    const p = J.passo(), q = J.pergunta(), f = S.fase;
    const out = [];
    if (!q) {
      if (p.tipo === 'abertura' || p.tipo === 'regras') out.push(nomesForm(S, 'nm'));
      // revelação do Hall da Fama: marque a torcida que acertou o palpite (+1 da torcida; tocar de novo desfaz)
      if (p.tipo === 'revelacao') ['sola', 'rafa'].forEach(x => out.push(b('pp-' + x, `${S.palpite && S.palpite[x] ? '✓ ' : ''}${esc(tor(x))} acertou o palpite`, (S.palpite && S.palpite[x] ? 'ok ' : 'sec ') + x)));
      out.push(b('avancar', 'Avançar', 'pri'));
      return out.join('');
    }
    const w = J.vezAtual();
    if (q.tipo === 'sda' && f === 'preparo') {
      out.push(b('anel', S.atual.anel ? 'Anel colocado' : `${NOME[w]} usa o Anel`, 'item', S.atual.anel || S.itens[w].anel < 1));
      out.push(b('avancar', 'Mostrar a pergunta', 'pri'));
      return out.join('');
    }
    if (q.tipo === 'final' && f === 'apostas') {
      ['sola', 'rafa'].forEach(x => out.push(`<label class="ap ${x}">Aposta do ${NOME[x]} (máx. ${Math.max(0, S.placar[x])})<input type="number" inputmode="numeric" min="0" max="${Math.max(0, S.placar[x])}" id="ap-${x}" value="${S.apostas[x] == null ? '' : S.apostas[x]}"></label>`));
      out.push(b('salvar-apostas', 'Salvar apostas', ''));
      out.push(b('avancar', 'Mostrar a pergunta', 'pri', S.apostas.sola == null || S.apostas.rafa == null));
      return out.join('');
    }
    // perguntas de múltipla escolha (roubo e Hall da Fama) não têm cronômetro
    const semTempo = f === 'roubo' || (q && q.tipo === 'torcida' && q.opcoes);
    if ((f === 'pergunta' || f === 'roubo') && !semTempo) out.push(b('tempo', S.timer.running ? 'Pausar tempo' : 'Iniciar tempo', 'tempo'));
    if (f === 'pergunta') {
      if (q.tipo === 'ampliada') {
        // os dois respondem: pause quando alguém falar, marque, e a imagem segue para o outro se errar
        const fora = S.atual.fora || {};
        ['sola', 'rafa'].forEach(x => out.push(b('am-ok-' + x, `${NOME[x]} acertou`, 'ok ' + x, !!fora[x])));
        ['sola', 'rafa'].forEach(x => out.push(b('am-err-' + x, `${NOME[x]} errou`, 'err', !!fora[x])));
        out.push(b('c-nada', 'Ninguém acertou', 'sec'));
      } else if (['texto', 'sda'].includes(q.tipo)) {
        out.push(b('acertou', `${NOME[w]} acertou`, 'ok ' + w));
        out.push(b('errou', `${NOME[w]} errou`, 'err'));
        out.push(b('trocar', 'Trocar a vez', 'sec'));
      } else if (q.tipo === 'publico' || q.tipo === 'torcida') {
        out.push(b('p-sola', `${esc(tor('sola'))} acertou`, 'ok sola'));
        out.push(b('p-rafa', `${esc(tor('rafa'))} acertou`, 'ok rafa'));
        out.push(b('p-ambas', 'As duas acertaram', 'ok'));
        out.push(b('p-nada', 'Ninguém acertou', 'err'));
      } else if (q.tipo === 'campainha') {
        if (q.parcial) ['sola', 'rafa'].forEach(x => {
          out.push(b('c-' + x + '-' + q.parcial, `${NOME[x]} acertou os ${q.parcial} (+${q.parcial})`, 'ok ' + x));
          out.push(b('c-' + x + '-1', `${NOME[x]} acertou 1 (+1)`, 'sec ' + x));
        });
        else { out.push(b('c-sola', 'Sola acertou', 'ok sola')); out.push(b('c-rafa', 'Rafa acertou', 'ok rafa')); }
        if (q.id === 'nota' || J.Z.des.includes(q.id)) out.push(b('c-empate', 'Empate (1 para cada)', 'sec'));
        out.push(b('c-nada', 'Ninguém acertou', 'err'));
      } else if (q.tipo === 'livre') {
        const r = (S.res[q.id] && S.res[q.id].livre) || { sola: 0, rafa: 0 };
        out.push(b('l-sola', `+1 Sola (${r.sola})`, 'ok sola'));
        out.push(b('l-rafa', `+1 Rafa (${r.rafa})`, 'ok rafa'));
        out.push(b('avancar', 'Revelar respostas', 'pri'));
      } else if (q.tipo === 'final') {
        ['sola', 'rafa'].forEach(x => {
          const r = S.res[q.id] || {};
          out.push(b('f-ok-' + x, `${NOME[x]} acertou`, 'ok ' + x, r[x] != null));
          out.push(b('f-err-' + x, `${NOME[x]} errou`, 'err', r[x] != null));
        });
      }
    }
    if (f === 'roubo') {
      // marque a alternativa que a torcida da vez escolheu; a certa vem marcada para quem controla
      const rb = S.atual.roubo || { vez: J.outro(S.res[q.id].quem), fora: [] };
      out.push(`<p class="am-valor">Vez: ${esc(tor(rb.vez))}. Qual ela escolheu?</p>`);
      (q.opcoes || []).forEach((o, k) => out.push(b('rb-' + k, `${'ABCD'[k]} · ${esc(o)}${k === q.certa ? ' ✓' : ''}`, k === q.certa ? 'ok ' + rb.vez : 'sec', rb.fora.includes(k))));
      out.push(b('roubo-nao', 'Encerrar sem ponto', 'err'));
    }
    if (f === 'revelacao') out.push(b('avancar', 'Próxima tela', 'pri'));
    // empate no fim: o desempate é opcional, dá para encerrar empatado a qualquer momento
    const empatado = S.placar.sola === S.placar.rafa;
    if (empatado && (J.Z.des.includes(q.id) || (q.tipo === 'final' && f === 'revelacao'))) out.push(b('fim-empate', 'Terminar empatado (pular desempate)', 'sec'));
    return out.join('');
  }

  // outros nomes que também valem (português ou inglês), para o apresentador decidir
  const vale = (q) => (q && q.vale ? `<p class="vale">Também vale: ${esc(q.vale)}</p>` : '');
  // Senhor dos Anéis: filme e lugar da cena, numa linha, para dica rápida
  const onde = (q) => (q && q.onde ? `<p class="ap-onde"><b>${esc(q.onde[0])}</b> · ${esc(q.onde[1])}</p>` : '');

  function render(S, el) {
    const p = J.passo(), q = J.pergunta();
    const prox = J.R[S.pos + 1];
    const fases = { inicio: '', preparo: 'Antes da pergunta', pergunta: 'Pergunta na tela', roubo: 'Roubo da torcida', revelacao: 'Resposta na tela', apostas: 'Apostas' };
    const resp = q ? `${onde(q)}<div class="gab"><span>Resposta</span><b>${esc(q.a)}</b>${q.nota ? `<p>${esc(q.nota)}</p>` : ''}${vale(q)}${q.obs ? `<p class="d">Só para você: ${esc(q.obs)}</p>` : ''}</div>` : '';
    el.innerHTML = `
      <div class="ctl-top"><div><small>${S.pos + 1} de ${J.R.length}${fases[S.fase] ? ' · ' + fases[S.fase] : ''}</small><h1>${esc(p.titulo)}</h1></div>
        <div class="mini"><span class="sola">Sola ${S.placar.sola}</span><span class="rafa">Rafa ${S.placar.rafa}</span></div></div>
      ${q ? `<p class="ctl-q">${esc(q.q || q.kind)}</p>` : ''}${resp}
      <div class="ctl-acoes">${botoes(S)}</div>
      <div class="ctl-nav">${b('voltar', '← Voltar', 'sec')}${b('desfazer', 'Desfazer', 'sec', !J.temHistorico())}${b('avancar', 'Avançar →', 'sec')}</div>
      <p class="ctl-prox">${prox ? 'Depois: ' + esc(prox.titulo) : 'Última tela'}</p>
      <details class="ctl-mais"><summary>Projetor: ${['cor normal', 'menos amarelo (leve)', 'menos amarelo (médio)', 'menos amarelo (forte)'][(S.projetor || {}).cor || 0]}${(S.projetor || {}).contraste ? ', mais contraste' : ''}</summary>
        <div class="aj2">${['Normal', 'Leve', 'Médio', 'Forte'].map((n, i) => b('pj-' + i, n, ((S.projetor || {}).cor || 0) === i ? 'pri' : 'sec')).join('')}</div>
        <div class="aj2">${b('pj-c', (S.projetor || {}).contraste ? 'Contraste: mais' : 'Contraste: normal', (S.projetor || {}).contraste ? 'pri' : 'sec')}</div>
      </details>
      <details class="ctl-mais"><summary>Tempo das perguntas: ${S.tempoGeral ? S.tempoGeral + ' s' : 'padrão de cada uma'}</summary>
        <div class="aj2">${[0, 15, 20, 25, 30, 45, 60].map(n => b('tg-' + n, n ? n + ' s' : 'Padrão', (S.tempoGeral || 0) === n ? 'pri' : 'sec')).join('')}</div>
      </details>
      <details class="ctl-mais"><summary>Placar: ajuste manual</summary>
        <div class="aj">${[['sola', 'Sola'], ['rafa', 'Rafa'], ['tsola', esc(tor('sola')) + ' · pontos'], ['trafa', esc(tor('rafa')) + ' · pontos']].map(([k, n]) => {
          const v = k === 'sola' || k === 'rafa' ? S.placar[k] : S.torcida[k.slice(1)].pts;
          return `<div><span>${n}</span>${b('aj-' + k + '-m', '−1', 'sec')}<b>${v}</b>${b('aj-' + k + '-p', '+1', 'sec')}</div>`;
        }).join('')}</div>
        <div class="aj2">${b('tempo-zerar', 'Reiniciar cronômetro', 'sec')}${b('som', S.som ? 'Som: ligado' : 'Som: desligado', 'sec')}</div>
      </details>
      ${p.tipo === 'abertura' || p.tipo === 'regras' ? '' : `<details class="ctl-mais"><summary>Nomes dos times</summary><div class="ctl-acoes">${nomesForm(S, 'nm2')}</div></details>`}
      <details class="ctl-mais"><summary>Ir para outra tela</summary>
        <ol class="ir">${J.R.map((r, i) => `<li><button type="button" data-act="ir-${i}" class="${i === S.pos ? 'atual' : ''}">${i + 1}. ${esc(r.titulo)}${r.id && S.res[r.id] ? ' ✓' : ''}</button></li>`).join('')}</ol>
        ${b('reiniciar', 'Começar o quiz do zero', 'err')}
      </details>`;
  }

  function agir(act) {
    if (act === 'avancar') return J.avancar();
    if (act === 'voltar') return J.voltar();
    if (act === 'desfazer') return J.desfazer();
    if (act === 'fim-empate') return J.terminarEmpate();
    if (act === 'tempo') { const q = J.pergunta(); if (J.S.fase === 'roubo' || (q && q.tipo === 'torcida' && q.opcoes)) return; return J.tempo.alternar(); }
    if (act.startsWith('tg-')) return J.definirTempo(Number(act.slice(3)));
    if (act === 'pj-c') return J.definirProjetor({ contraste: !(J.S.projetor || {}).contraste });
    if (act.startsWith('pj-')) return J.definirProjetor({ cor: Number(act.slice(3)) });
    if (act === 'tempo-zerar') return J.tempo.zerar();
    if (act === 'acertou') return J.acertou();
    if (act === 'errou') return J.errou();
    if (act.startsWith('rb-')) return J.roubo(Number(act.slice(3)));
    if (act === 'roubo-nao') return J.roubo(null);
    if (act === 'anel') return J.anel();
    if (act === 'palantir') return J.palantir();
    if (act === 'trocar') return J.trocarVez();
    if (act === 'som') return J.som();
    if (act.startsWith('pp-')) return J.palpite(act.slice(3));
    if (act.startsWith('c-')) { const [, w, n] = act.split('-'); return J.campainha({ sola: 'sola', rafa: 'rafa', empate: 'empate', nada: null }[w], n ? Number(n) : undefined); }
    if (act.startsWith('am-')) { const [, r, w] = act.split('-'); return r === 'ok' ? J.ampAcertou(w) : J.ampErrou(w); }
    if (act.startsWith('p-')) return J.publico({ sola: 'sola', rafa: 'rafa', ambas: 'ambas', nada: null }[act.slice(2)]);
    if (act.startsWith('l-')) return J.livre(act.slice(2), 1);
    if (act.startsWith('f-')) { const [, ok, w] = act.split('-'); return J.resultadoFinal(w, ok === 'ok'); }
    if (act.startsWith('aj-')) { const [, k, s] = act.split('-'); return J.ajuste(k, s === 'p' ? 1 : -1); }
    if (act.startsWith('ir-')) return J.irPara(Number(act.slice(3)));
    if (act.startsWith('olho-')) {
      const i = document.getElementById(act.slice(5)); if (i) i.classList.toggle('oculto');
      const bt = document.querySelector(`[data-act="${act}"]`); if (bt) bt.classList.toggle('aberto');
      return;
    }
    if (act.startsWith('nome-')) {
      const [, p, w] = act.split('-'), i = document.getElementById(p + '-' + w);
      return i ? J.batizar({ [w]: i.value }) : undefined;
    }
    if (act === 'salvar-apostas') {
      ['sola', 'rafa'].forEach(x => { const i = document.getElementById('ap-' + x); if (i && i.value !== '') J.aposta(x, i.value); });
      return;
    }
    if (act === 'reiniciar') {
      const btn = document.querySelector('[data-act="reiniciar"]');
      if (btn && btn.dataset.certeza) return J.reiniciar();
      if (btn) { btn.dataset.certeza = '1'; btn.textContent = 'Toque de novo para apagar tudo'; }
    }
  }

  // atalhos de teclado (na TV e no notebook)
  function teclado(e) {
    if (e.target.closest('input, textarea')) return;
    const k = e.key.toLowerCase();
    const mapa = { arrowright: 'avancar', pagedown: 'avancar', arrowleft: 'voltar', pageup: 'voltar', ' ': 'tempo', a: 'acertou', e: 'errou', u: 'desfazer', t: 'trocar' };
    const q = J.pergunta();
    if (J.S.fase === 'roubo' && ['1', '2', '3', '4'].includes(k)) { e.preventDefault(); return agir('rb-' + (Number(k) - 1)); }
    if (q && q.tipo === 'campainha' && !q.parcial && J.S.fase === 'pergunta' && ['1', '2', '0'].includes(k)) return agir({ 1: 'c-sola', 2: 'c-rafa', 0: 'c-nada' }[k]);
    if (q && q.tipo === 'ampliada' && J.S.fase === 'pergunta' && ['1', '2', '0'].includes(k)) return agir({ 1: 'am-ok-sola', 2: 'am-ok-rafa', 0: 'c-nada' }[k]);
    if (q && ['publico', 'torcida'].includes(q.tipo) && J.S.fase === 'pergunta' && ['1', '2', '3', '0'].includes(k)) return agir({ 1: 'p-sola', 2: 'p-rafa', 3: 'p-ambas', 0: 'p-nada' }[k]);
    if (mapa[k]) { e.preventDefault(); agir(mapa[k]); }
  }

  // ---------------- apresentador: só leitura, letras grandes ----------------
  function renderApresentador(S, el) {
    const p = J.passo(), q = J.pergunta();
    const fases = { preparo: 'Antes da pergunta', pergunta: 'Pergunta na tela', roubo: 'Roubo da torcida', revelacao: 'Resposta na tela', apostas: 'Apostas' };
    const vez = q ? (['publico', 'torcida'].includes(q.tipo) ? 'Só as torcidas' : q.vez === 'ambos' ? 'Os dois respondem' : 'Vez do ' + NOME[J.vezAtual()]) : '';
    const pts = q ? (q.tipo === 'final' ? 'Vale a aposta' : q.tipo === 'ampliada' ? 'Vale ' + q.pts + ' pt' : ['publico', 'torcida'].includes(q.tipo) ? '1 ponto para a torcida' : (q.pts * (S.atual.anel ? 2 : 1)) + ' pt') : '';
    let fala = '';
    if (q && q.tipo === 'publico' && S.fase === 'pergunta') fala = '<p class="ap-fala">Só as torcidas: quem levantar a mão primeiro responde (ou as duas escrevem).</p>';
    if (q && q.tipo === 'torcida' && S.fase === 'pergunta') fala = `<p class="ap-fala">${q.opcoes ? 'Cada torcida escolhe uma letra em segredo. Quem acertar leva 1 ponto (as duas podem levar).' : 'Cada torcida escreve um número. Quem chegar mais perto leva 1 ponto; empate, as duas.'}</p>`;
    if (q && S.fase === 'roubo' && S.atual.roubo) fala = `<p class="ap-fala">Vez: ${esc(tor(S.atual.roubo.vez))}. ${S.atual.roubo.fora.length ? 'A outra torcida errou: leia as que sobraram' : 'Leia as alternativas'}</p>`
      + (q.opcoes ? `<ol class="ap-ops">${q.opcoes.map((o, k) => `<li class="${k === q.certa ? 'certa' : ''} ${S.atual.roubo.fora.includes(k) ? 'fora' : ''}"><b>${'ABCD'[k]}</b> ${esc(o)}</li>`).join('')}</ol>` : '');
    if (q && q.tipo === 'sda' && S.fase === 'preparo' && !S.atual.anel) fala = `<p class="ap-fala">Pergunte ao ${NOME[J.vezAtual()]} se vai usar O Um Anel.</p>`;
    if (q && q.tipo === 'final' && S.fase === 'apostas') fala = '<p class="ap-fala">Cada um escreve a aposta em segredo e entrega para quem controla.</p>';
    el.innerHTML = `
      <div class="ctl-top"><div><small>${S.pos + 1} de ${J.R.length}${fases[S.fase] ? ' · ' + fases[S.fase] : ''}</small><h1>${esc(p.titulo)}</h1></div>
        <div class="mini"><span class="sola">Sola ${S.placar.sola}</span><span class="rafa">Rafa ${S.placar.rafa}</span></div></div>
      ${q ? `<div class="ap-meta"><span class="${q.vez === 'ambos' ? '' : J.vezAtual()}">${esc(vez)}</span><span>${esc(pts)}</span>${S.fase === 'roubo' || (q.tipo === 'torcida' && q.opcoes) ? '' : '<span id="ap-tempo"></span>'}</div>
        ${fala}<p class="ap-perg">${esc(q.q || q.kind)}</p>${onde(q)}${q.itens ? `<ol class="ap-itens">${q.itens.map(i => `<li>${esc(i)}</li>`).join('')}</ol>` : ''}
        <div class="gab"><span>Resposta</span><b>${q.tipo === 'torcida' && q.opcoes ? (q.certas || [q.certa]).map(k => 'ABCD'[k]).join(' ou ') + ') ' : ''}${esc(q.a)}</b>${q.nota ? `<p>${esc(q.nota)}</p>` : ''}${vale(q)}${q.obs ? `<p class="d">Só para você: ${esc(q.obs)}</p>` : ''}</div>`
           : p.tipo === 'retro' ? roteiroRetro(p)
           : p.tipo === 'palpite' ? '<p class="ap-fala">Cada torcida dá um palpite: quem escolhe filmes melhores em 2026, Sola ou Rafa? Anote os palpites e avance para revelar.</p><p class="ap-perg">Resposta: Sola, média 8,46 contra 7,92 do Rafa</p>'
           : p.tipo === 'revelacao' ? '<p class="ap-fala">Marque a torcida (ou as duas) que acertou o palpite: vale 1 ponto da torcida.</p><p class="ap-perg">Resposta: Sola, média 8,46 contra 7,92 do Rafa</p>'
           : p.tipo === 'torcidas' ? `<p class="ap-fala">Apresente os dois competidores e revele o nome de cada time.</p><p class="ap-perg">${esc(tor('sola'))} × ${esc(tor('rafa'))}</p>`
           : '<p class="ap-perg">Fora das perguntas. Acompanhe a TV.</p>'}
      ${S.atual.anel ? '<p class="ap-fala">O Um Anel está valendo: dobro dos pontos.</p>' : ''}
      <p class="ctl-prox">${J.R[S.pos + 1] ? 'Depois: ' + esc(J.R[S.pos + 1].titulo) : 'Última tela'}</p>
      <details class="ctl-mais ap-ctl"><summary>Controles (passar tela e marcar quem acertou)</summary>
        ${q || p.tipo === 'revelacao' ? `<div class="ctl-acoes">${botoes(S)}</div>` : ''}
        <div class="ctl-nav">${b('voltar', '← Voltar', 'sec')}${b('desfazer', 'Desfazer', 'sec', !J.temHistorico())}${b('avancar', 'Avançar →', 'sec')}</div>
      </details>`;
  }

  // o que o apresentador pode contar em cada tela da retrospectiva
  function roteiroRetro(p) {
    const RT = window.RETRO;
    const lista = (fs) => `<ul class="ap-itens">${fs.map(f => `<li><b>${esc(f[0])}:</b> ${esc(f[1])}</li>`).join('')}</ul>`;
    if (p.parte === 'mundo') return `<p class="ap-perg">${RT.total} filmes de ${RT.nPaises} países desde 2022. Vamos dar a volta ao mundo pelo que o clube viu.</p>`;
    if (p.parte === 'parada') { const pa = RT.paradas[p.i]; return `<p class="ap-perg">${esc(pa.nome)}: ${pa.n} ${pa.n === 1 ? 'filme' : 'filmes'}${pa.sub ? '. ' + esc(pa.sub) : ''}</p>${pa.paises ? `<p class="ap-fala">${pa.paises.map(x => esc(x[0]) + ' ' + x[1]).join(' · ')}</p>` : ''}${lista(pa.fatos)}`; }
    if (p.parte === 'anos') return `<p class="ap-perg">Ano a ano</p>${lista(RT.anos.map(a => [a[0], a[1] + ' filmes, média ' + a[2]]))}`;
    if (p.parte === 'recordes') return `<p class="ap-perg">Recordes</p>${lista(RT.recordes)}`;
    if (p.parte === 'livros') return `<p class="ap-perg">${RT.livro.n} livros desde ${esc(RT.livro.desde)}, média ${esc(RT.livro.media)}</p><p class="ap-fala">O Grande Gatsby foi visto no dia em que terminaram o livro.</p>${lista(RT.livro.fatos)}`;
    return '';
  }

  return { render, renderApresentador, agir, teclado };
})();
