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
    return info;
  }

  function montar(article,work,image,title,subject,origin,votes,execution,remove) {
    function menu(label,...children) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = label;
      details.append(summary,...children);
      return details;
    }
    function action(label,run) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = run;
      return button;
    }
    const full = work.copiaGaleria instanceof Blob;
    const url = () => full ? URL.createObjectURL(work.copiaGaleria) : work.image;
    const manage = menu('Gestionar obra');
    if (work.image) {
      const enlarge = action('Ampliar',() => {
        const dialog = byId('copiaPersonal');
        const img = dialog.querySelector('img');
        const src = url();
        img.src = src;
        dialog.onclose = () => {
          img.removeAttribute('src');
          if (full) URL.revokeObjectURL(src);
        };
        dialog.showModal();
      });
      enlarge.prepend(image);
      article.append(enlarge);
      manage.append(action(full ? 'Descargar copia comprimida' : 'Descargar miniatura',() => {
        const a = document.createElement('a');
        a.href = url();
        a.download = 'pictoritmo-'+work.id+(full ? '.webp' : '.jpg');
        a.click();
        if (full) setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      }),colectivo.control(work));
    }
    const state = document.createElement('small');
    state.className = 'estadoPersonal';
    state.setAttribute('role','status');
    state.textContent = votes.dataset.valorada === 'true' ? 'Valoración registrada' : 'Sin valorar';
    const del = action('Eliminar del Archivo personal',async () => {
      if (!confirm('¿Eliminar esta copia y su valoración de este navegador? Si está publicada, seguirá en el Archivo colectivo.')) return;
      article.inert = true;
      try { await remove(); }
      catch { article.inert = false; alert('No se pudo eliminar la obra.'); }
    });
    del.className = 'eliminarLocal';
    manage.append(del);
    const date = document.createElement('small');
    date.textContent = fecha(work.date);
    article.append(title,date,menu('Ficha pictórica',datos(work,date.textContent),subject,origin,execution),
      menu('Revisar valoración',state,votes),manage);
  }
  return {fecha, datos, mostrar,montar,
    cargando() { mostrar(null); gallery.textContent = 'Abriendo el archivo…'; },
    error() { mostrar(null); gallery.textContent = 'No se pudo leer el archivo local.'; }
  };
})();
