(() => {
  const figure = document.getElementById('process');
  const slot = figure.parentElement;
  const room = document.getElementById('projectionRoom');
  const play = document.getElementById('play');
  const enlarge = document.getElementById('enlargeCover');
  const study = document.getElementById('watchStudy');
  const counter = document.getElementById('frameNumber');
  const notice = document.getElementById('filmNotice');
  const poster = document.getElementById('film');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const network = navigator.connection;
  // Realismo, paleta Natural, ritmo del taller al 75 %, semilla 1034188455.
  // Milisegundos desde el lienzo inicial hasta la última captura.
  const times = [
    0, 742, 1481, 2193, 2919, 3621, 4365, 5086, 5786, 6487,
    7211, 7912, 8613, 9314, 10015, 10715, 11416, 12133, 12835, 13558,
    14259, 15004, 15705, 16420, 17121, 17825, 18527, 19235, 19935, 20636,
    21337, 22038, 22738, 23450, 24167, 24869, 25569, 26271, 26972, 27675,
    28375, 29076, 29776, 30478, 31178, 31881, 32582, 33283, 33984, 34684,
    35385, 36087, 36787, 37488, 38191, 38892, 39681, 40383, 41084, 41784,
    42485, 43186, 43887, 44588, 45291, 45991, 46692, 47398, 48099, 48800,
    49500, 50202, 50902
  ];
  const last = times.length - 1;
  let position = last;
  let current = poster;
  let playing = false;
  let revision = 0;
  let automatic = true;

  function render(image, index) {
    image.id = 'film';
    image.alt = index === last ? 'Retrato con pañuelo verde'
      : index === 0 ? 'Lienzo inicial'
      : 'Retrato con pañuelo verde en construcción, registro ' + (index + 1);
    if (image !== current) current.replaceWith(image);
    current = image;
    position = index;
    counter.textContent = index === last ? 'Obra terminada'
      : index === 0 ? 'Lienzo inicial'
      : 'Registro ' + String(index + 1).padStart(2, '0') + ' / ' + times.length;
  }

  function pause() {
    revision++;
    playing = false;
    play.textContent = position === last ? 'Reproducir proceso' : 'Continuar';
  }

  function still() {
    render(poster, last);
    pause();
  }

  async function run(start) {
    const token = ++revision;
    playing = true;
    play.textContent = 'Pausar';
    notice.textContent = '';
    // Un solo registro por adelantado. Nunca saltar capturas para recuperar tiempo.
    for (let i = start; i <= last; i++) {
      const next = i === last ? poster : new Image(680, 850);
      if (i !== last) next.src = 'obras/realismo-1034188455-' + i + '.webp';
      const delay = i === start ? 0 : times[i] - times[i - 1];
      const began = performance.now();
      try {
        await Promise.all([next.decode(), new Promise(resolve => setTimeout(resolve, delay))]);
      } catch {
        if (token !== revision) return;
        still();
        notice.textContent = 'No se pudo cargar el proceso. Podés volver a reproducirlo.';
        return;
      }
      if (token !== revision) return;
      if (automatic && performance.now() - began > delay + 2500) return still();
      render(next, i);
    }
    pause();
  }

  function preferStill() {
    return motion.matches || network?.saveData || /^(slow-2g|2g|3g)$/.test(network?.effectiveType);
  }

  function manual(start) {
    automatic = false;
    run(start);
  }

  // El paquete del taller aún instala los controles del antiguo desplegable.
  // Sustituir esos manejadores al terminar la carga sin editar el motor.
  function controls() {
    figure.ontoggle = null;
    play.onclick = () => playing ? pause() : manual(position === last ? 0 : position + 1);
    document.getElementById('restartFilm').onclick = () => manual(0);
    enlarge.onclick = () => {
      if (room.open) return room.close();
      slot.style.height = slot.offsetHeight + 'px';
      room.append(figure);
      enlarge.textContent = 'Cerrar';
      room.showModal();
      enlarge.focus();
    };
  }
  controls();
  let fromStudy = false;
  study.onclick = () => {
    fromStudy = true;
    enlarge.click();
    manual(0);
  };
  room.onclose = () => {
    slot.append(figure);
    slot.style.height = '';
    enlarge.textContent = 'Ampliar obra';
    if (fromStudy) pause();
    (fromStudy ? study : enlarge).focus({preventScroll:true});
    fromStudy = false;
  };
  // Los instantes se leen del registro de portada, sin interpolar imágenes.
  for (const index of [3, 15, 32, last]) {
    const frame = document.createElement('button');
    const image = new Image(680, 850);
    image.loading = 'lazy';
    image.src = index === last ? poster.src : 'obras/realismo-1034188455-' + index + '.webp';
    const elapsed = (times[index] / 1000).toFixed(1).replace('.', ',') + ' s';
    image.alt = 'Retrato con pañuelo verde';
    frame.append(image, elapsed);
    frame.dataset.caption = 'Realismo · Natural · ' + elapsed + ' desde el inicio del registro';
    document.getElementById('stills').append(frame);
  }
  document.addEventListener('DOMContentLoaded', () => {
    controls();
    document.getElementById('enter').addEventListener('click', pause);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
    });
    document.addEventListener('toggle', event => {
      if (event.target.matches('dialog[open]') && event.target !== room) pause();
    }, true);
  });
  motion.addEventListener('change', () => { if (motion.matches) still(); });
  network?.addEventListener('change', () => { if (automatic && preferStill()) still(); });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !room.open && playing) pause();
  }).observe(slot);
  if (['', '#inicio', '#welcome'].includes(location.hash) && !preferStill() &&
      !document.hidden && slot.getBoundingClientRect().top < innerHeight) run(0);
})();
