const fichas = (() => {
  const byId = id => document.getElementById(id);
  const gallery = byId('gallery');
  const enter = byId('archiveEnter');

  function mostrar(count) {
    byId('emptyArchive').hidden = count !== 0;
    byId('archiveFilters').hidden = byId('archiveMemory').hidden = !count;
    enter.textContent = byId('app').hidden ? 'Ingresar al taller ↗' : 'Volver al taller';
  }

  function fecha(value) {
    if (value == null || value === '') return '';
    const date = new Date(value);
    return Number.isFinite(date.getTime())
      ? date.toLocaleString('es-AR', {dateStyle:'medium',timeStyle:'short'}) : '';
  }

  function datos(work, date) {
    const info = document.createElement('dl');
    info.className = 'workInfo';
    function add(label, value) {
      if (value == null || value === '') return;
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      info.append(term, description);
    }
    add(work.style === 'Carbonilla' ? 'Soporte' : 'Paleta', work.palette);
    add('Fecha', date);
    if (Number.isFinite(work.activeMs) && work.activeMs > 0) {
      const seconds = Math.round(work.activeMs / 1000);
      add('Tiempo activo', work.activeMs < 1000 ? 'Menos de 1 s' :
        (seconds >= 60 ? Math.floor(seconds / 60) + ' min ' : '') + seconds % 60 + ' s');
    }
    add('Dimensiones', work.size);
    add('Semilla', work.seed);
    add('Versión', work.version || 'Versión anterior');
    if (work.image && work.id != null) {
      const ficha = document.createDocumentFragment();
      ficha.append(info, colectivo.control(work));
      return ficha;
    }
    return info;
  }

  return {fecha, datos, mostrar,
    cargando() { mostrar(null); gallery.textContent = 'Abriendo el archivo…'; },
    error() { mostrar(null); gallery.textContent = 'No se pudo leer el archivo local.'; }
  };
})();
