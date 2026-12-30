// Adaptador de la interfaz al estado del taller. Ce cambia con cada ejecución.
// j es la pausa manual, ue el ritmo y xe la pausa al ocultar la pestaña.
const controlesPintura = (() => {
  const byId = id => document.getElementById(id);
  const app = byId('app');
  const pause = byId('pause');
  const stop = byId('stopPainting');
  const dialog = byId('stopDialog');
  const phase = byId('phase');
  let previousTempo = 25;
  let pending = null;
  const lateral = app.hasAttribute('data-panel-lateral');
  const compacto = matchMedia('(max-width:760px)');
  const ajustes = app.querySelectorAll(
    '.photoTools, #adjustPhoto, #imagination, #subject, #samples, #styleMode, #paletteSlot, #begin, #advancedControls'
  );
  let bloqueado = false;

  function actualizarPanel() {
    const pintando = Boolean(active());
    if (!lateral || pintando === bloqueado) return;
    bloqueado = pintando;
    app.classList.toggle('pintando', pintando);
    // Respetar los disabled que gestiona el cargador de fotografías.
    for (const control of ajustes) control.inert = pintando;
    byId('begin').textContent = pintando ? 'Pintando…' : 'Volver a pintar';
  }
  if (lateral) {
    const cambios = new MutationObserver(actualizarPanel);
    for (const id of ['preview','rating']) {
      cambios.observe(byId(id), {attributes:true,attributeFilter:['hidden']});
    }
    compacto.addEventListener('change', () => {
      if (!byId('tools').hidden && compacto.matches !== app.classList.contains('fold')) {
        byId('tools').click();
      }
    });
  }

  function active() {
    return Ce && !Ce.stopped && D < 5 && byId('preview').hidden;
  }

  function stage() {
    // Acuarela y carbonilla identifican la fase en el trazo en curso.
    if (Ia?.grafito || Ia?.pastel) return Ia.phase;
    if (Ia) return Ia.lines[T]?.phase || 'Preparando papel';
    if (Dt !== null) return 'Consolidación';
    if (u) return d[D];
    if (X) return 'Microdetalle';
    if (tt) return 'Refinamiento selectivo';
    return D === 0 && Ue ? 'Masas regionales' : Ee[D];
  }

  function update() {
    actualizarPanel();
    if (!Ce || !byId('preview').hidden) return;
    const stopped = Boolean(Ce.stopped);
    const paused = j || ue === 0 || xe;
    const state = stopped ? 'Ejecución detenida' : D >= 5 ? 'Obra terminada'
      : stage() + (paused ? ' · En pausa' : '');
    if (phase.textContent !== state) phase.textContent = state;
    const title = 'pictoritmo · ' + state;
    if (!app.hidden && !byId('archive').open && document.title !== title) document.title = title;
    app.classList.toggle('stopped', stopped);
    const label = paused ? 'Continuar' : 'Pausar';
    if (pause.textContent !== label) pause.textContent = label;
    const compare = byId('compare');
    const view = F ? 'Ver pintura' : 'Ver referencia';
    if (compare.textContent !== view) compare.textContent = view;
  }

  byId('tempoSlot').addEventListener('input', event => {
    if (+event.target.value > 0) previousTempo = +event.target.value;
    update();
  });

  function toggle() {
    if (!active() || pending) return;
    if (ue === 0) {
      const slider = byId('tempoSlot').querySelector('input');
      slider.value = previousTempo;
      slider.dispatchEvent(new Event('input', {bubbles:true}));
      if (j) me();
    } else {
      me();
    }
    update();
  }

  stop.onclick = () => {
    if (!active()) return;
    pending = {run:Ce, resume:!j};
    if (!j) me();
    update();
    dialog.returnValue = '';
    dialog.showModal();
  };

  // Escape cancela la confirmación sin salir también del modo inmersivo.
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') event.stopPropagation();
  });

  dialog.onclose = () => {
    const request = pending;
    pending = null;
    if (!request || request.run !== Ce || !active()) return;
    if (dialog.returnValue === 'stop') {
      // Conservar el lienzo y el diagnóstico sin disparar el cierre y voto de obra.
      Ce.stopped = true;
      Ce.wall = performance.now() - Ce.start;
      F = false;
      Pe();
      if (document.body.classList.contains('immersive')) byId('exitImm').click();
      byId('fresh').click();
    } else if (request.resume) {
      me();
    }
    update();
  };
  return {update, toggle, plegar: () => !lateral || compacto.matches};
})();

function actualizarEjecucion() { controlesPintura.update(); }
function alternarPausa() { controlesPintura.toggle(); }
