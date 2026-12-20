/* =====================================================================
   GLOBO — a Terra girando para a retrospectiva. Desenha em SVG com
   d3-geo (projeção ortográfica) e o mapa do world-atlas, tudo local.
   A tela coloca um <svg class="globo"> com:
     data-alvo="lon,lat"   ponto que o globo vira para mostrar
     data-giro="1"         fica girando devagar
     data-luz='{"Brazil":6}'  países acesos, com a quantidade
     data-foco='["Brazil"]'   países em destaque
   ===================================================================== */
window.Globo = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const HK = [114.17, 22.3];          // Hong Kong é pequeno demais para o mapa: vira um ponto
  const R = 300, C = 320;             // raio e centro dentro do viewBox 640×640
  let feats = null;
  let rot = [-40, 20];                // [longitude, latitude] de frente; continua de uma tela para a outra
  let raf = 0;

  function paises() {
    if (!feats && window.MUNDO && window.topojson) feats = topojson.feature(MUNDO, MUNDO.objects.countries).features;
    return feats;
  }
  const nivel = (n) => (n > 30 ? 5 : n >= 10 ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : 1);
  const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function montar(raiz, op) {   // op.estatico: desenha já na posição final, sem animar (exportação)
    cancelAnimationFrame(raf);
    const svg = raiz && raiz.querySelector('svg.globo');
    if (!svg || !window.d3 || !d3.geoOrthographic || !paises()) return;
    const luz = JSON.parse(svg.dataset.luz || '{}');
    const foco = JSON.parse(svg.dataset.foco || '[]');
    const alvo = svg.dataset.alvo ? svg.dataset.alvo.split(',').map(Number) : null;
    const giro = svg.dataset.giro === '1';
    const classe = (n) => (foco.includes(n) ? 'foco' : luz[n] ? 'l' + nivel(luz[n]) : '');

    const proj = d3.geoOrthographic().scale(R).translate([C, C]).clipAngle(90).precision(0.6);
    const path = d3.geoPath(proj);
    svg.innerHTML = `<defs><radialGradient id="gl-volume" cx="36%" cy="30%" r="78%">
        <stop offset="0" stop-color="#FFF6E0" stop-opacity=".07"/><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>
      <circle class="gl-mar" cx="${C}" cy="${C}" r="${R}"/><path class="gl-grade"/><g class="gl-terra"></g>
      <circle class="gl-hk" r="7" style="display:none"/>
      <circle cx="${C}" cy="${C}" r="${R}" fill="url(#gl-volume)" pointer-events="none"/><circle class="gl-borda" cx="${C}" cy="${C}" r="${R}"/>`;
    const terra = svg.querySelector('.gl-terra');
    const grade = svg.querySelector('.gl-grade');
    const malha = d3.geoGraticule10();
    const formas = paises().map(f => {
      const p = document.createElementNS(NS, 'path');
      const c = classe(f.properties.name); if (c) p.setAttribute('class', c);
      terra.appendChild(p); return [p, f];
    });
    // os acesos por cima, para a borda clara não ser coberta pelo vizinho
    formas.filter(([p]) => p.getAttribute('class')).forEach(([p]) => terra.appendChild(p));
    const hk = svg.querySelector('.gl-hk');
    const temHK = !!(luz['Hong Kong'] || foco.includes('Hong Kong'));
    if (temHK) hk.setAttribute('class', 'gl-hk ' + classe('Hong Kong'));

    function desenhar() {
      proj.rotate([-rot[0], -rot[1]]);
      grade.setAttribute('d', path(malha) || '');
      for (const [p, f] of formas) p.setAttribute('d', path(f) || '');
      if (temHK) {
        const ve = d3.geoDistance(HK, rot) < Math.PI / 2 - 0.05;
        hk.style.display = ve ? '' : 'none';
        if (ve) { const [x, y] = proj(HK); hk.setAttribute('cx', x.toFixed(1)); hk.setAttribute('cy', y.toFixed(1)); }
      }
    }

    if (op && op.estatico) { rot = alvo ? alvo.slice() : [-40, 20]; desenhar(); return; }
    const de = rot.slice(), t0 = performance.now(), dur = 1900;
    const dLon = alvo ? ((alvo[0] - de[0]) % 360 + 540) % 360 - 180 : 0;
    const dLat = alvo ? alvo[1] - de[1] : 0;
    let antes = t0, vira = !!alvo;   // primeiro vira até o alvo; se gira, depois continua girando
    function quadro(agora) {
      if (!svg.isConnected) return;
      const dt = Math.min(64, agora - antes); antes = agora;
      if (alvo && vira) {
        const k = Math.min(1, (agora - t0) / dur), e = suave(k);
        rot = [de[0] + dLon * e, de[1] + dLat * e];
        if (k < 1 || giro) raf = requestAnimationFrame(quadro);
        if (k >= 1 && giro) vira = false;
      } else if (giro) {  // 6 graus por segundo
        rot = [rot[0] + dt * 0.006, rot[1] + (18 - rot[1]) * Math.min(1, dt * 0.002)];
        raf = requestAnimationFrame(quadro);
      }
      desenhar();
    }
    desenhar();
    if (alvo || giro) raf = requestAnimationFrame(quadro);
  }

  return { montar };
})();
