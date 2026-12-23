(() => {
  const plate = document.getElementById('plate');
  const viewport = document.getElementById('plateWindow');
  const image = viewport.querySelector('img');
  const zoom = document.getElementById('zoomPlate');
  const caption = document.getElementById('plateLabel');

  function sizeDetail() {
    if (!image.naturalWidth) return;
    const ratio = image.naturalWidth / image.naturalHeight;
    const fitted = Math.min(viewport.clientWidth, viewport.clientHeight * ratio);
    viewport.style.setProperty('--detail-width', Math.max(fitted * 2.2, viewport.clientWidth, viewport.clientHeight * ratio) + 'px');
  }
  new ResizeObserver(sizeDetail).observe(viewport);
  image.addEventListener('load', sizeDetail);

  function showDetail(active, x = 0.5, y = 0.5) {
    zoom.setAttribute('aria-pressed', String(active));
    zoom.textContent = active ? 'Ver obra completa' : 'Ver detalle';
    viewport.classList.toggle('detail', active);
    if (active) {
      sizeDetail();
      viewport.scrollLeft = x * viewport.scrollWidth - viewport.clientWidth / 2;
      viewport.scrollTop = y * viewport.scrollHeight - viewport.clientHeight / 2;
      viewport.focus({preventScroll:true});
    } else {
      viewport.scrollTo(0, 0);
    }
  }
  zoom.onclick = () => showDetail(!viewport.classList.contains('detail'));
  image.onclick = event => {
    const rect = image.getBoundingClientRect();
    showDetail(!viewport.classList.contains('detail'),
      (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  };
  function bind(button, label) {
    const source = button.querySelector('img');
    button.setAttribute('aria-haspopup', 'dialog');
    button.onclick = () => {
      showDetail(false);
      image.src = source.src;
      image.alt = source.alt;
      caption.textContent = label;
      plate.showModal();
      plate.scrollTop = 0;
    };
  }

  const palettes = ['Natural', 'Laguna y lilas', 'Mediterránea', 'Carbón sobre blanco natural'];
  for (const button of document.querySelectorAll('[data-plate]')) {
    const article = button.closest('article');
    const label = document.createElement('div');
    label.className = 'workCaption';
    label.textContent = button.dataset.caption || palettes[button.dataset.plate];
    article.querySelector('h3').after(label);
    const alt = button.querySelector('img').alt;
    bind(button, button.dataset.caption ? alt : alt + ' · ' + label.textContent);
  }
  for (const button of document.querySelectorAll('#stills button')) bind(button, button.dataset.caption);

  // Incorporar únicamente obras documentadas de la misma referencia.
  // Cada entrada requiere src y admite palette, duration y credit verificados.
  const series = {
    Realismo: {src:'obras/realismo-1034188455.webp', palette:'Natural', credit:'Mou Aysha'},
    Impresionismo: null,
    Acuarela: null,
    Carbonilla: null
  };
  const comparison = document.getElementById('comparison');
  async function prepareSeries() {
    if (!Object.values(series).every(work => work?.src)) return;
    const entries = await Promise.all(Object.entries(series).map(async ([style, work]) => {
      const img = new Image();
      img.src = work.src;
      img.alt = 'Retrato con pañuelo verde · ' + style;
      await img.decode();
      const article = document.createElement('article');
      const button = document.createElement('button');
      button.append(img);
      const name = document.createElement('h3');
      name.textContent = style;
      const info = document.createElement('div');
      info.className = 'workCaption';
      info.textContent = [work.palette, work.duration, work.credit && 'Referencia de ' + work.credit]
        .filter(Boolean).join(' · ');
      bind(button, [style, info.textContent].filter(Boolean).join(' · '));
      article.append(button, name, info);
      return article;
    }));
    comparison.querySelector('.plates').append(...entries);
    comparison.hidden = false;
  }
  prepareSeries().catch(() => { comparison.hidden = true; });
})();
