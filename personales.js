(() => {
  const box = document.getElementById('obrasLocales');
  const track = document.getElementById('laminasPersonales');
  const home = document.getElementById('welcome');
  const viewer = document.getElementById('visorColectivo');
  let revision = 0, pending = false;

  // Sólo lectura. El taller sigue siendo responsable de crear y actualizar el archivo.
  function leer() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('automata-gesto-11');
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        try {
          const tx = db.transaction('obras', 'readonly');
          const items = tx.objectStore('obras').getAll();
          tx.oncomplete = () => resolve(items.result);
          tx.onabort = () => reject(tx.error);
        } catch (error) {
          reject(error);
        } finally {
          db.close();
        }
      };
    });
  }

  function tarjeta(work) {
    const article = document.createElement('article');
    const open = document.createElement('button');
    open.type = 'button';
    const image = new Image();
    image.loading = 'lazy';
    image.src = work.image;
    const caption = document.createElement('p');
    caption.textContent = [work.style, work.palette, fichas.fecha(work.date)].filter(Boolean).join(' · ');
    image.alt = 'Ampliar obra personal · ' + caption.textContent;
    open.append(image);
    visorColectivo.registrar(open,work);
    open.onclick = () => visorColectivo.abrir(open);
    const actions = document.createElement('div');
    actions.className = 'accionesPersonales';
    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = 'Eliminar';
    del.setAttribute('aria-label','Eliminar del Archivo personal');
    del.onclick = () => colectivo.eliminarCopia(article,async () => {
      await document.getElementById('archive').eliminar(work);
      await actualizar();
    });
    actions.append(colectivo.publicar(work),del);
    article.append(open,caption,actions);
    return article;
  }

  async function actualizar() {
    const token = ++revision;
    if (home.hidden || document.hidden || viewer.open) {
      pending = true;
      return;
    }
    pending = false;
    try {
      const obras = (await leer()).filter(w => w.image).sort((a,b) => b.date-a.date);
      if (token !== revision) return;
      if (viewer.open) { pending = true; return; }
      if (track.firstChild?.dataset.id !== String(obras[0]?.id)) carruseles.portadaPersonal.reiniciar();
      box.hidden = !obras.length;
      track.replaceChildren(...obras.map(work => {
        const card = tarjeta(work);
        card.dataset.id = work.id;
        return card;
      }));
    } catch {
      if (token === revision) box.hidden = true;
    }
  }
  new MutationObserver(actualizar).observe(home,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(actualizar).observe(document.getElementById('receipt'),{childList:true});
  document.getElementById('archive').addEventListener('close',actualizar);
  viewer.addEventListener('close',()=>{ if (pending) actualizar(); });
  document.addEventListener('visibilitychange',actualizar);
  window.addEventListener('pageshow',actualizar);
})();
