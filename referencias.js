(() => {
  const open = document.getElementById('openExamples');
  const choose = document.getElementById('choose');
  const dialog = document.getElementById('examples');
  const status = dialog.querySelector('[role=status]');
  const buttons = dialog.querySelectorAll('[data-photo]');
  const files = new Map();
  const app = document.getElementById('app');
  const aviso = document.getElementById('dropPhoto');

  // Las referencias y los archivos soltados pasan por el mismo análisis que el selector.
  function cargar(file) {
    const input = document.querySelector('#ui input[type=file]');
    const data = new DataTransfer();
    data.items.add(file);
    input.files = data.files;
    input.dispatchEvent(new Event('change', {bubbles:true}));
  }

  if (aviso) {
    let temporizador;
    let intento = 0;
    document.getElementById('ui').addEventListener('change', event => {
      if (event.target.type === 'file') intento++;
    }, true);
    const disponible = () => !app.hidden && !choose.disabled && !app.classList.contains('pintando') &&
      !document.querySelector('dialog[open]') && document.querySelector('#ui input[type=file]');
    const tieneArchivo = event => event.dataTransfer?.types.includes('Files');
    function mostrar(texto, demora) {
      clearTimeout(temporizador);
      aviso.textContent = texto;
      aviso.hidden = false;
      temporizador = setTimeout(() => aviso.hidden = true, demora);
    }
    document.addEventListener('dragover', event => {
      if (app.hidden || !tieneArchivo(event)) return;
      event.preventDefault();
      const puede = disponible() && app.contains(event.target);
      event.dataTransfer.dropEffect = puede ? 'copy' : 'none';
      if (puede && (aviso.hidden || aviso.dataset.arrastrando !== '1')) {
        aviso.dataset.arrastrando = '1';
        mostrar('Soltá la imagen para cargarla', 15000);
      }
    });
    app.addEventListener('dragleave', event => {
      if (!app.contains(event.relatedTarget)) aviso.hidden = true;
    });
    document.addEventListener('drop', async event => {
      if (app.hidden || !tieneArchivo(event)) return;
      event.preventDefault();
      aviso.hidden = true;
      delete aviso.dataset.arrastrando;
      if (!disponible() || !app.contains(event.target)) return;
      const turno = ++intento;
      const archivos = event.dataTransfer.files;
      if (archivos.length !== 1) return mostrar('Arrastrá una sola imagen por vez.', 2600);
      const file = archivos[0];
      if (file.type && !file.type.startsWith('image/')) return mostrar('Elegí un archivo de imagen.', 2600);
      // Validar antes de pedir que se descarte la obra que todavía se puede exportar.
      const foto = new Image();
      const url = URL.createObjectURL(file);
      try {
        foto.src = url;
        await foto.decode();
      } catch {
        if (turno !== intento) return;
        return mostrar('No se pudo abrir la imagen. Probá con otra.', 2600);
      } finally {
        URL.revokeObjectURL(url);
      }
      if (turno === intento && disponible()) experiencia.confirmarCambio(() => cargar(file));
    });
  }

  function sync() {
    open.disabled = choose.disabled;
  }
  new MutationObserver(sync).observe(choose, {attributes:true, attributeFilter:['disabled']});
  window.addEventListener('load', sync);

  open.onclick = () => {
    status.textContent = '';
    dialog.showModal();
    for (const button of buttons) {
      const id = button.dataset.photo;
      if (files.has(id)) continue;
      button.disabled = true;
      fetch('obras/' + id + '.jpg')
        .then(response => {
          if (!response.ok) throw new Error();
          return response.blob();
        })
        .then(async blob => {
          const image = button.querySelector('img');
          image.src = URL.createObjectURL(blob);
          await image.decode();
          files.set(id, new File([blob], id + '.jpg', {type:'image/jpeg'}));
          button.disabled = false;
        })
        .catch(() => {
          status.textContent = 'No se pudo cargar una referencia. Volvé a abrir el selector para reintentar.';
        });
    }
  };

  dialog.addEventListener('click', event => {
    const button = event.target.closest('[data-photo]');
    if (!button || choose.disabled || !dialog.open) return;
    // Usar la misma entrada que «Subir imagen» para conservar el análisis y el ajuste.
    cargar(files.get(button.dataset.photo));
    dialog.close();
  });
})();
