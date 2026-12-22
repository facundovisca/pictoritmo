const experiencia = (() => {
  const get = id => document.getElementById(id);
  const rating = get('rating');
  const download = get('export');
  const toolbar = download.parentElement;
  const warning = get('continuar');
  let pendiente = false;

  function organizar() {
    const final = !rating.hidden;
    get('consultarFicha').hidden = !final;
    (final ? get('descargaFinal') : toolbar).append(download);
    if (!final) pendiente = false;
  }
  new MutationObserver(organizar).observe(rating,{attributes:true,attributeFilter:['hidden']});
  get('consultarFicha').onclick = () => get('fichaFinal').showModal();
  get('valorar').onclick = () => get('valoracion').showModal();

  // Abrir los ajustes conserva la obra y la descarga hasta confirmar otro intento.
  const retry = get('retryPainting');
  if (retry) retry.onclick = () => {
    if (get('app').classList.contains('fold')) get('tools').click();
    get('begin').textContent = 'Volver a pintar';
    get('samples').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    get('languagesTitle').scrollIntoView({block:'start'});
  };

  function confirmarCambio(continuar, event) {
    if (!pendiente || rating.hidden) {
      if (!event) continuar();
      return;
    }
    event?.preventDefault();
    event?.stopImmediatePropagation();
    if (warning.open) return;
    warning.returnValue = '';
    warning.onclose = () => {
      warning.onclose = null;
      if (warning.returnValue === 'descargar') download.click();
      if (warning.returnValue === 'seguir') {
        pendiente = false;
        continuar();
      }
    };
    warning.showModal();
  }

  // Interceptar también el cambio directo de referencia desde los ajustes.
  for (const id of ['fresh','choose','begin','openExamples','imagine','cameraOpen','adjustPhoto']) {
    get(id).addEventListener('click',event => {
      confirmarCambio(() => get(id).click(), event);
    },true);
  }
  function estado(group,rated) {
    if (group.id === 'vote') {
      get('estadoValor').textContent = rated ? 'Valoración registrada. Podés modificarla.' : '';
    } else {
      group.dataset.valorada = String(rated);
      const label = group.parentElement?.querySelector('.estadoPersonal');
      if (label) label.textContent = rated ? 'Valoración registrada' : 'Sin valorar';
    }
  }
  return {
    confirmarCambio,
    nueva() {
      pendiente = true;
      get('valorar').disabled = true;
      get('vote').replaceChildren();
      get('estadoValor').textContent = '';
    },
    descargada() { if (!rating.hidden) pendiente = false; },
    estado
  };
})();
