const colectivo = (() => {
  const api = 'https://calm-glade-1238.facundovisca.workers.dev/obras';
  const panel = document.querySelector('#colectivo');
  const grid = panel.querySelector('#mosaico');
  const more = panel.querySelector('#masObras');
  const status = panel.querySelector('[role=status]');
  const prefix = 'pictoritmo:publicacion:';
  let generation = 0;

  async function call(path, method='GET', token, body) {
    const response = await fetch(api + path, {
      method, body, headers: token ? {Authorization:'Bearer ' + token} : {},
      signal: method === 'GET' ? AbortSignal.timeout?.(15000) : undefined
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Error del servidor');
    return data;
  }

  // Algunos navegadores leen WebP pero devuelven PNG al solicitarlo en toBlob.
  // Cargar el codificador local de @jsquash/webp 1.5.0 solo en esos dispositivos.
  let encoder;
  async function webpLocal() {
    if (!encoder) {
      encoder = Promise.all([import('./webp_enc.js'),import('./webp_options.js')])
        .then(async ([codec,options]) => ({
          module:await codec.default(), options:options.defaultOptions
        }));
    }
    try { return await encoder; }
    catch {
      encoder = null;
      throw new Error('No se pudo cargar el compresor de imágenes. Revisá la conexión y volvé a intentar.');
    }
  }

  async function encode(image, edge, limit) {
    const canvas = document.createElement('canvas');
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const scale = Math.min(1, edge / Math.max(width,height));
    canvas.width = Math.max(1,Math.round(width*scale));
    canvas.height = Math.max(1,Math.round(height*scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    let pixels;
    for (const quality of [.9,.75,.55,.35]) {
      let blob;
      if (!encoder) {
        blob = await new Promise(done => canvas.toBlob(done,'image/webp',quality));
      }
      if (blob?.type !== 'image/webp' || !blob.size) {
        const {module,options} = await webpLocal();
        pixels ??= ctx.getImageData(0,0,canvas.width,canvas.height).data;
        const bytes = module.encode(pixels,canvas.width,canvas.height,{...options,quality:Math.round(quality*100)});
        if (!bytes?.length) throw new Error('No se pudo convertir la pintura a WebP.');
        blob = new Blob([bytes],{type:'image/webp'});
      }
      if (blob.size <= limit) return blob;
    }
    if (edge > 240) return encode(canvas,Math.floor(edge*.75),limit);
    throw new Error('No se pudo comprimir la obra.');
  }

  async function archivar(work,canvas,save) {
    try {
      work.copiaGaleria = await encode(canvas,1600,300000);
      await save(work);
    } catch {
      delete work.copiaGaleria;
      await save(work);
    }
  }

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  function control(work, key=prefix + work?.id) {
    const box = document.createElement('div');
    box.className = 'estadoPublicacion';
    const label = document.createElement('small');
    label.textContent = 'Publicada en el Archivo colectivo';
    const button = document.createElement('button');
    box.append(button,label);
    button.type = 'button';
    const refresh = () => {
      const published = !!read(key)?.id;
      button.textContent = published ? 'Gestionar publicación' : 'Publicar obra';
      label.hidden = !published;
    };
    refresh();
    button.addEventListener('actualizar',refresh);
    button.className = 'publicacion';
    button.onclick = async () => {
      button.disabled = true;
      try {
        const saved = read(key);
        if (saved?.id) {
          const dialog = document.getElementById('gestionPublica');
          dialog.returnValue = '';
          const decision = new Promise(resolve => dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true}));
          dialog.showModal();
          if (await decision !== 'retirar') return;
          await call('/'+saved.id,'DELETE',saved.token);
          localStorage.removeItem(key);
          document.getElementById('publicada-'+saved.id)?.remove();
          if (previewStarted) preview();
          if (!grid.childElementCount && more.hidden) status.textContent = 'Todavía no hay obras.';
        } else if (work) {
          const copia = work.copiaGaleria ? 'una copia comprimida' : 'la miniatura';
          const name = prompt('En el Archivo colectivo serán visibles públicamente '+copia+' de la pintura y su ficha técnica. Publicá solo si tenés permiso. Para retirarla necesitás este navegador y sus datos. Borrar la copia local no retira la publicación.\n\nSeudónimo opcional. Aceptar para publicar o Cancelar para volver.','');
          if (name === null) return;
          const token = saved?.token || Array.from(crypto.getRandomValues(new Uint8Array(32)),
            n=>n.toString(16).padStart(2,'0')).join('');
          localStorage.setItem(key,JSON.stringify({token}));
          const image = new Image();
          image.src = work.image;
          await image.decode();
          const form = new FormData();
          form.set('imagen',work.copiaGaleria || await encode(image,480,300000),'obra.webp');
          form.set('miniatura',await encode(image,320,50000),'mini.webp');
          const fields = {autor:name,version:work.version,tecnica:work.style,paleta:work.palette,semilla:work.seed,
            dimensiones:work.size,tiempo_activo:Math.round(work.activeMs || 0)};
          for (const [field,value] of Object.entries(fields)) form.set(field,value ?? '');
          const {id} = await call('','POST',token,form);
          localStorage.setItem(key,JSON.stringify({id,token}));
          if (previewStarted) preview();
          alert('Tu obra está publicada en el Archivo colectivo.');
        }
      } catch (error) {
        alert('No se pudo confirmar la operación. Volvé a intentarlo.\n'+error.message);
      } finally {
        button.disabled = false;
        document.querySelectorAll('.publicacion').forEach(b=>b.dispatchEvent(new Event('actualizar')));
      }
    };
    return box;
  }

  function card(item,keys,onError) {
    const article = document.createElement('article');
    if (keys) article.id = 'publicada-'+item.id;
    const link = document.createElement('a');
    link.href = api+'/'+item.id;
    link.dataset.obra = JSON.stringify(item);
    link.setAttribute('aria-haspopup','dialog');
    link.onclick = event => {
      event.preventDefault();
      visorColectivo.abrir(link);
    };
    const image = new Image();
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => {
      if (onError) image.addEventListener('error',onError,{once:true});
      image.src = link.href+'/miniatura';
    }, {once:true});
    image.src = link.href;
    image.alt = 'Ampliar obra de '+item.autor;
    link.append(image);
    const caption = document.createElement('p');
    caption.textContent = [item.autor,item.tecnica,item.paleta,item.version || 'Versión anterior',
      new Date(item.fecha_publicacion.replace(' ','T')+'Z').toLocaleDateString('es-AR')].filter(Boolean).join(' · ');
    article.append(link,caption);
    if (keys) {
      const actions = document.createElement('div');
      actions.className = 'accionesPublicas';
      const ficha = document.createElement('button');
      ficha.textContent = 'Ficha pictórica';
      ficha.onclick = () => visorColectivo.abrir(link,true);
      const share = document.createElement('button');
      share.textContent = 'Copiar enlace a la imagen';
      share.onclick = async () => {
        try {
          await navigator.clipboard.writeText(link.href);
          share.textContent = 'Enlace copiado';
        } catch { prompt('Copiá el enlace público de la imagen',link.href); }
      };
      actions.append(ficha,share);
      article.append(actions);
    }
    if (keys?.has(item.id)) article.append(control(null,keys.get(item.id)));
    return article;
  }

  const latest = document.getElementById('ultimasObras');
  const plates = document.getElementById('laminasInicio');
  const notice = latest.querySelector('[role=status]');
  const retry = latest.querySelector(':scope > button');
  let previewStarted = false;
  let revision = 0;

  async function preview(before) {
    if (!before) carruseles.inicio.reiniciar();
    previewStarted = true;
    const current = ++revision;
    retry.hidden = true;
    notice.textContent = 'Cargando las últimas obras…';
    try {
      const {obras,antes} = await call(before ? '?antes='+before : '');
      if (current !== revision) return;
      const cards = obras.map(item => card(item,null,() => {
        if (!cards[0]?.isConnected) return;
        notice.textContent = 'No se pudieron cargar todas las imágenes.';
        retry.hidden = false;
        retry.onclick = () => preview();
      }));
      if (!before) plates.replaceChildren();
      plates.append(...cards);
      notice.textContent = plates.childElementCount ? '' :
        'El archivo colectivo está comenzando a construirse. Compartí tu primera interpretación.';
      if (antes) carruseles.inicio.alAcercarse(()=>preview(antes));
    } catch {
      if (current !== revision) return;
      notice.textContent = 'No se pudo consultar el archivo colectivo. Revisá tu conexión e intentá nuevamente.';
      retry.hidden = false;
      retry.onclick = () => preview(before);
    }
  }
  retry.onclick = () => preview();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      preview();
    }, {rootMargin:'500px 0px'});
    observer.observe(latest.parentElement);
  } else {
    window.addEventListener('load',()=>preview(),{once:true});
  }

  async function load(before) {
    const current = ++generation;
    status.textContent = 'Cargando obras…';
    more.hidden = true;
    try {
      const {obras,antes} = await call(before ? '?antes='+before : '');
      if (generation !== current) return;
      const keys = new Map();
      try {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith(prefix)) keys.set(read(key)?.id,key);
        }
      } catch { /* La consulta pública funciona sin almacenamiento local. */ }
      grid.append(...obras.map(item=>card(item,keys)));
      status.textContent = grid.childElementCount ? '' : 'El archivo colectivo está comenzando a construirse. Compartí tu primera interpretación.';
      if (antes) carruseles.colectivo.alAcercarse(()=>load(antes));
    } catch {
      if (generation !== current) return;
      status.textContent = 'No se pudo abrir el archivo colectivo.';
      more.hidden = false;
      more.textContent = 'Reintentar';
      more.onclick = ()=>load(before);
    }
  }

  function open(event) {
    event.preventDefault();
    carruseles.colectivo.reiniciar();
    grid.replaceChildren();
    panel.showModal();
    load();
  }
  panel.querySelector('button').onclick = ()=>panel.close();
  document.querySelector('#verColectivo').onclick = open;
  document.querySelector('#explorarColectivo').onclick = open;
  document.querySelector('#abrirColectivo').onclick = open;
  function resultado(work) {
    const slot = document.getElementById('publicarResultado');
    slot.replaceChildren();
    slot.hidden = !work;
    if (work) slot.append(control(work));
  }
  return {control,archivar,resultado};
})();
