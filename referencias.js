(() => {
  const open = document.getElementById('openExamples');
  const choose = document.getElementById('choose');
  const dialog = document.getElementById('examples');
  const status = dialog.querySelector('[role=status]');
  const buttons = dialog.querySelectorAll('[data-photo]');
  const files = new Map();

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
    const input = document.querySelector('#ui input[type=file]');
    const data = new DataTransfer();
    data.items.add(files.get(button.dataset.photo));
    input.files = data.files;
    input.dispatchEvent(new Event('change', {bubbles:true}));
    dialog.close();
  });
})();
