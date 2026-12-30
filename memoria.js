(() => {
  const byId = id => document.getElementById(id);
  const story = byId('memoryStory');
  const mode = byId('learningMode');
  const language = byId('styleMode');
  const text = byId('memoryLanguage');

  function describeMemory() {
    const style = language.value;
    if (style === 'Pastel seco' || style === 'Grafito' || style === 'Carbonilla' || style === 'Acuarela') {
      text.textContent = 'En ' + style + ', tus valoraciones quedan en el archivo sin modificar el recorrido de los trazos.';
    } else if (mode.value === 'original') {
      text.textContent = 'La próxima pintura se hará sin la influencia de valoraciones previas. El historial se conserva.';
    } else if (mode.value === 'frozen') {
      text.textContent = 'El aprendizaje está en pausa. Las preferencias acumuladas siguen orientando el gesto. Las nuevas valoraciones se tendrán en cuenta al reanudar.';
    } else {
      text.textContent = 'En ' + style + ', las preferencias acumuladas pueden orientar la escala y el gesto de futuras pinceladas. Cada ejecución deja espacio para experimentar.';
    }
  }

  story.addEventListener('toggle', describeMemory);
  language.addEventListener('change', describeMemory);
  mode.addEventListener('change', describeMemory);
  // Las importaciones y la recuperación inicial también pueden cambiar el modo.
  new MutationObserver(describeMemory).observe(byId('preferences'), {childList:true});
  describeMemory();

  byId('memoryHistory').onclick = () => byId('collection').click();
  byId('memorySettings').onclick = () => {
    byId('advanced').open = true;
    byId('memory').open = true;
    mode.focus({preventScroll:true});
    byId('memory').scrollIntoView({block:'start'});
  };
})();
