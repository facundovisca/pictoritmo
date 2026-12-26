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


  // El reloj avanza también durante la suspensión de una pestaña.
  const cycle = times[last] + 3200;
  const key = 'pictoritmo:portada:1034188455';
  let origin = Date.now(), timer, preload;
  function remember() {
    try {
      sessionStorage.setItem(key, JSON.stringify({origin,playing,position,automatic}));
    } catch { /* Almacenamiento opcional. */ }
  }
  function pause() {
    clearTimeout(timer);
    revision++;
    playing = false;
    play.textContent = position === last ? 'Reproducir proceso' : 'Continuar';
    remember();
  }
  function sync() {
    clearTimeout(timer);
    const token = ++revision;
    if (!playing || document.hidden) return;
    const elapsed = Math.max(0,Date.now()-origin) % cycle;
    const next = times.findIndex(time => time > elapsed);
    const i = next < 0 ? last : next-1;
    const delay = (times[i+1] ?? cycle) - elapsed;
    timer = setTimeout(sync, Math.ceil(delay));
    const frame = index => {
      if (index === last) return poster;
      const img = new Image(680,850);
      img.src = 'obras/realismo-1034188455-' + index + '.webp';
      return img;
    };
    if (position !== i) {
      const img = preload?.index === i ? preload.image : frame(i);
      img.decode().then(() => {
        if (token !== revision) return;
        render(img,i);
        notice.textContent = '';
      }).catch(() => {
        if (token === revision) notice.textContent = 'Cargando el próximo registro…';
      });
    }
    const index = (i+1) % times.length;
    if (preload?.index !== index) preload = {index,image:frame(index)};
  }
  function run(start) {
    if (start != null) origin = Date.now()-times[start];
    playing = true;
    play.textContent = 'Pausar';
    notice.textContent = '';
    remember();
    sync();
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
    play.onclick = () => {
      if (playing) { automatic = false; pause(); }
      else manual(position === last ? 0 : position + 1);
    };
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
  function preference() {
    if (!automatic) return;
    if (preferStill()) {
      render(poster,last);
      pause();
    } else if (!playing) run(0);
  }
  document.addEventListener('DOMContentLoaded', () => {
    controls();
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
    if (saved && Number.isFinite(saved.origin) && saved.origin <= Date.now()) {
      origin = saved.origin;
      automatic = saved.automatic;
      if (saved.playing && (!automatic || !preferStill())) run();
      else if (!automatic) {
        const i = saved.position;
        if (i === last) pause();
        else {
          playing = false;
          const token = revision;
          const image = new Image(680,850);
          image.src = 'obras/realismo-1034188455-' + i + '.webp';
          image.decode().then(() => { if (token === revision) {render(image,i);pause();} }).catch(()=>{});
        }
      } else preference();
    } else preference();
  });
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  motion.addEventListener('change',preference);
  network?.addEventListener('change',preference);
})();
