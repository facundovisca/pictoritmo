(() => {
  const get = id => document.getElementById(id);
  const app = get('app');
  const stage = get('stage');
  const enter = get('immersive');
  const exit = get('exitImm');
  const hint = get('immersiveHint');
  const compare = get('compare');
  const loupe = get('loupe');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, animation, restoreLoupe, restoreReference;

  function sync() {
    enter.hidden = compare.disabled || !get('preview').hidden;
  }
  const observer = new MutationObserver(sync);
  observer.observe(compare, {attributes:true, attributeFilter:['disabled']});
  observer.observe(get('preview'), {attributes:true, attributeFilter:['hidden']});
  sync();

  // Cambiar solo la presentación del lienzo, sin redimensionar el búfer de pintura.
  function layout(active) {
    const canvas = stage.querySelector('canvas:not(.glass)');
    const before = canvas.getBoundingClientRect();
    animation?.cancel();
    stage.style.setProperty('--canvas-ratio', canvas.width / canvas.height);
    document.body.classList.toggle('immersive', active);
    exit.hidden = !active;
    const after = canvas.getBoundingClientRect();
    if (reduced.matches || !before.width || !after.width || !canvas.animate) return;
    const dx = before.left - after.left;
    const dy = before.top - after.top;
    animation = canvas.animate([
      {transformOrigin:'top left', transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + before.width / after.width + ')'},
      {transformOrigin:'top left', transform:'none'}
    ], {duration:320, easing:'ease-out'});
  }

  function showHint() {
    clearTimeout(timer);
    exit.classList.add('hint');
    timer = setTimeout(() => exit.classList.remove('hint'), 3200);
  }

  enter.onclick = () => {
    if (enter.hidden || !exit.hidden) return;
    restoreLoupe = loupe.getAttribute('aria-pressed') === 'true';
    restoreReference = F;
    if (restoreLoupe) loupe.click();
    if (restoreReference) compare.click();
    hint.textContent = navigator.maxTouchPoints || matchMedia('(pointer: coarse)').matches
      ? 'Tocá la pantalla para salir.' : 'Presioná Esc para salir.';
    exit.setAttribute('aria-description', hint.textContent);
    layout(true);
    exit.focus({preventScroll:true});
    showHint();
    // Una proyección puede ocupar el monitor completo. En un marco restringido
    // o sin soporte de pantalla completa se conserva el modo dentro de la ventana.
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      app.requestFullscreen({navigationUI:'hide'}).catch(() => {});
    }
  };

  function leave() {
    if (exit.hidden) return;
    clearTimeout(timer);
    exit.classList.remove('hint');
    layout(false);
    if (restoreReference && !F) compare.click();
    if (restoreLoupe) loupe.click();
    enter.focus({preventScroll:true});
    if (document.fullscreenElement === app) document.exitFullscreen().catch(() => {});
  }

  exit.onclick = leave;
  exit.onfocus = showHint;
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === app) {
      if (exit.hidden) document.exitFullscreen().catch(() => {});
    } else leave();
  });
  document.addEventListener('keydown', event => {
    if (exit.hidden || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      // La misma pulsación no debe cerrar también la lupa recién restaurada.
      event.stopImmediatePropagation();
      leave();
    } else if (event.key === 'Tab') {
      showHint();
    }
  }, true);
})();
