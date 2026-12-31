(() => {
  const byId = id => document.getElementById(id);
  const language = byId('styleMode');
  const palette = byId('paletteSlot');
  const note = byId('toneNote');
  const tones = byId('tones');
  const preview = byId('preview');
  const current = byId('currentPalette');
  byId('samples').setAttribute('aria-labelledby', 'languagesTitle');
  note.setAttribute('role', 'status');

  // El taller ya generó las muestras y recordó la elección de cada lenguaje.
  // Solo se adapta su presentación, sin cambiar las opciones ni sus valores.
  function describe() {
    const charcoal = language.value === 'Carbonilla';
    const random = palette.value === 'random';
    const watercolor = language.value === 'Acuarela';
    byId('paletteTitle').textContent = (charcoal || language.value === 'Grafito') ? '03 / Soporte' :
      watercolor ? '03 / Pigmentos' : '03 / Paleta';
    byId('charcoalKey').hidden = !charcoal;
    let text = note.textContent;
    if (language.value === 'Pastel seco') {
      text = random ? 'Papel arena · Al pintar se sortea una de las seis paletas.'
        : 'Papel arena · ' + pastelPictoritmo.estuches[palette.selectedIndex].nota;
      tones.hidden = random || !tones.childElementCount;
    } else if (language.value === 'Grafito') {
      tones.hidden = false;
      text = 'Minas de H a 6B. La presión y el apoyo varían con cada trazo.';
    } else if (charcoal) {
      // El carbón se representa por separado, a la izquierda de los papeles.
      if (!random && tones.children.length === 2) tones.firstElementChild.remove();
      [...tones.children].forEach((sample, index) => {
        sample.title = ua.tones[random ? index : palette.selectedIndex - 1][0];
      });
      text = random ? 'Al pintar se sortea el tono del papel. El carbón se mantiene.' : '';
    } else if (palette.value === 'origen') {
      tones.hidden = !tones.childElementCount;
      text = tones.hidden ? 'Elegí una imagen para ver sus colores.' : '';
    } else if (random) {
      text = 'Colores orientativos. Al pintar se sortea una paleta de ' + language.value + '.';
    } else if (language.value === 'Realismo' && palette.value === 'Natural') {
      const ready = preview.complete && preview.naturalWidth > 0;
      tones.hidden = !ready;
      text = ready ? 'Colores de la referencia.' : 'Elegí una referencia para ver sus colores.';
    } else if (watercolor) {
      const pigments = ya.find(([name]) => name === palette.value)?.[1];
      if (pigments) text = pigments.split(' ').join(' · ');
    }
    if (text !== note.textContent) note.textContent = text;
    note.hidden = !text;
  }

  language.addEventListener('change', describe);
  palette.addEventListener('change', describe);
  preview.addEventListener('load', describe);
  document.addEventListener('interpretation', () => {
    // El motor resuelve la paleta después de emitir el evento de lenguaje.
    queueMicrotask(() => {
      describe();
      const name = va === 'Carbonilla' ? 'Papel ' + ua.tones[Na.index][0] : Na.name;
      current.textContent = 'Obra actual · ' + va + ' · ' + name;
      current.hidden = !preview.hidden;
    });
  });
  new MutationObserver(() => {
    if (!preview.hidden) current.hidden = true;
  }).observe(preview, {attributes:true, attributeFilter:['hidden']});
  describe();
})();
