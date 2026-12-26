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
    let timer;
    try {
      return await Promise.race([encoder,new Promise((_,reject)=>{
        timer = setTimeout(()=>reject(new Error('Tiempo de carga agotado')),8000);
      })]);
    }
    catch {
      encoder = null;
      throw new Error('No se pudo cargar el compresor de imágenes. Revisá la conexión y volvé a intentar.');
    } finally { clearTimeout(timer); }
  }

  // Último recurso sin WebAssembly ni exportación del navegador. VP8L, RGB
  // literal, alfa opaco, sin transformaciones. RFC 9649, formato sin pérdidas.
  function webpRGB({width,height,data}) {
    const buffer = new Uint8Array(256+width*height*3);
    const header = new DataView(buffer.buffer);
    header.setUint32(0,0x52494646); // RIFF
    header.setUint32(8,0x57454250); // WEBP
    header.setUint32(12,0x5650384c); // VP8L
    buffer[20] = 0x2f;
    header.setUint32(21,(width-1) | ((height-1)<<14),true);
    let bit = 25*8;
    function write(value,count) {
      for (let i=0;i<count;i++,bit++) buffer[bit>>3] |= ((value>>i)&1)<<(bit&7);
    }
    write(0,3); // Sin transformaciones, caché ni grupos adicionales.
    for (const symbols of [280,256,256]) {
      // Árbol canónico de 256 literales de ocho bits. Los 24 códigos
      // adicionales del canal verde no se usan.
      write(0,1);
      write(8,4);
      for (const n of [17,18,0,1,2,3,4,5,16,6,7,8]) write(n===0||n===8?1:0,3);
      write(0,1);
      for (let i=0;i<symbols;i++) write(i<256?1:0,1);
    }
    write(5,3); write(255,8); // Alfa constante.
    write(1,4); // Distancia única.
    const reverse = new Uint8Array(256);
    for (let i=1;i<256;i++) reverse[i]=(reverse[i>>1]>>1)|((i&1)<<7);
    for (let i=0;i<data.length;i+=4) {
      write(reverse[data[i+1]],8);
      write(reverse[data[i]],8);
      write(reverse[data[i+2]],8);
    }
    const length = Math.ceil(bit/8);
    const padded = length+(length%2);
    header.setUint32(4,padded-8,true);
    header.setUint32(16,length-20,true);
    return new Blob([buffer.subarray(0,padded)],{type:'image/webp'});
  }

  function nativeWebp(canvas,quality) {
    return new Promise(resolve => {
      const timer = setTimeout(()=>resolve(null),4000);
      const done = blob => { clearTimeout(timer); resolve(blob); };
      try { canvas.toBlob(done,'image/webp',quality); }
      catch { done(null); }
    });
  }

  async function encode(image, edge, limit) {
    const canvas = document.createElement('canvas');
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const scale = Math.min(1,edge/Math.max(width,height));
    function draw(ratio) {
      canvas.width = Math.max(1,Math.floor(width*ratio));
      canvas.height = Math.max(1,Math.floor(height*ratio));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No hay memoria para preparar la imagen. Cerrá otras pestañas y reintentá desde el Archivo personal.');
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      return ctx;
    }
    try {
      const ctx = draw(scale);
      if (!encoder) {
        for (const quality of [.9,.75,.55,.35]) {
          const blob = await nativeWebp(canvas,quality);
          if (blob?.type !== 'image/webp' || !blob.size) break;
          if (blob.size <= limit) return blob;
        }
      }
      try {
        const {module,options} = await webpLocal();
        for (let ratio=scale;ratio>0;ratio*=.75) {
          if (ratio!==scale) draw(ratio);
          const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
          for (const quality of [90,75,55,35]) {
            const bytes = module.encode(pixels,canvas.width,canvas.height,{...options,quality});
            if (bytes?.length && bytes.length<=limit) return new Blob([bytes],{type:'image/webp'});
          }
          if (Math.max(canvas.width,canvas.height)<=240) break;
        }
      } catch {
        // La política del dispositivo o la conexión pueden impedir cargar WASM.
      }
      const ratio = Math.min(scale,Math.sqrt((limit-256)/(3*width*height)));
      return webpRGB(draw(ratio).getImageData(0,0,canvas.width,canvas.height));
    } finally {
      canvas.width = canvas.height = 0;
    }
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

  panel.insertAdjacentHTML('beforebegin', `
  <dialog id="compartirObra" class="papel" aria-labelledby="tituloCompartir" aria-describedby="avisoCompartir retiroCompartir">
    <h2 id="tituloCompartir" tabindex="-1" autofocus>Compartir obra</h2>
    <p id="avisoCompartir">En el Archivo colectivo se publicará una copia comprimida de la obra junto con su ficha pictórica. Compartila solo si tenés permiso.</p>
    <label for="firmaObra">Firma o seudónimo <span>(opcional)</span></label>
    <input id="firmaObra" type="text" maxlength="60" autocomplete="off" placeholder="Anónimo">
    <p id="retiroCompartir">Para retirar la publicación, necesitás conservar los datos locales de este navegador. Borrar la copia del Archivo personal no retira la publicación.</p>
    <div>
      <button type="button" value="cancelar">Cancelar</button>
      <button type="button" value="publicar">Publicar obra</button>
    </div>
  </dialog>`);
  const compartir = document.getElementById('compartirObra');
  const firma = document.getElementById('firmaObra');
  compartir.querySelectorAll('button').forEach(button => {
    button.onclick = () => compartir.close(button.value);
  });

  async function solicitarFirma() {
    compartir.returnValue = '';
    firma.value = '';
    compartir.showModal();
    await new Promise(resolve => compartir.addEventListener('close',resolve,{once:true}));
    return compartir.returnValue === 'publicar' ? firma.value.trim() : null;
  }

  function aviso(titulo, texto, {eliminar=false, enlace}={}) {
    const dialog = document.createElement('dialog');
    dialog.className = 'papel avisoArchivo';
    dialog.setAttribute('aria-label',titulo);
    dialog.innerHTML = `<h2></h2><p></p><form method="dialog">
      <button value="cerrar" autofocus></button>
      <button value="eliminar" type="submit">Eliminar copia</button>
    </form>`;
    dialog.querySelector('h2').textContent = titulo;
    dialog.querySelector('p').textContent = texto;
    dialog.querySelector('button').textContent = eliminar ? 'Cancelar' : 'Cerrar';
    dialog.querySelector('[value=eliminar]').hidden = !eliminar;
    if (enlace) {
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = enlace;
      input.setAttribute('aria-label','Enlace público');
      input.onclick = () => input.select();
      dialog.querySelector('form').before(input);
    }
    document.body.append(dialog);
    return new Promise(resolve => {
      dialog.onclose = () => {
        dialog.remove();
        resolve(dialog.returnValue === 'eliminar');
      };
      dialog.showModal();
      if (enlace) dialog.querySelector('input').select();
    });
  }

  async function eliminarCopia(article,remove) {
    if (!await aviso('¿Eliminar esta copia?', 'Se borrarán la obra y su valoración de este navegador. Si la publicaste, seguirá visible en el Archivo colectivo.', {eliminar:true})) return;
    article.inert = true;
    try { await remove(); }
    catch {
      article.inert = false;
      await aviso('No se pudo eliminar la copia','Volvé a intentarlo desde el Archivo personal.');
    }
  }

  function control(work, key=prefix + work?.id, soloPublicar=false) {
    const box = document.createElement('div');
    box.className = 'estadoPublicacion';
    const label = document.createElement('small');
    label.setAttribute('role','status');
    label.textContent = 'Tu obra ya forma parte del Archivo colectivo';
    const button = document.createElement('button');
    box.append(button,label);
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    const refresh = () => {
      const published = !!read(key)?.id;
      button.textContent = published ? (soloPublicar ? 'Publicada' : 'Gestionar publicación') : 'Publicar obra';
      if (soloPublicar) button.disabled = published;
      label.hidden = soloPublicar || !published;
    };
    refresh();
    button.addEventListener('actualizar',refresh);
    button.className = 'publicacion';
    button.onclick = async () => {
      button.disabled = true;
      try {
        const saved = read(key);
        if (saved?.id) {
          if (soloPublicar) return;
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
          const name = await solicitarFirma();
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
        }
      } catch (error) {
        const red = error instanceof TypeError || error.name === 'TimeoutError';
        await aviso('No se pudo confirmar la operación', red
          ? 'No pudimos conectar con el Archivo colectivo. Tu copia personal se conserva. Volvé a intentarlo más tarde.'
          : error.message);
      } finally {
        button.disabled = false;
        document.querySelectorAll('.publicacion').forEach(b=>b.dispatchEvent(new Event('actualizar')));
        if (document.activeElement === document.body) button.focus({preventScroll:true});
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
        } catch { await aviso('Enlace de la obra','Copiá este enlace para compartir la imagen.',{enlace:link.href}); }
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
      const cards = obras.map(item=>card(item,keys));
      grid.append(...cards);
      window.corazones?.(new URL('/me-gusta',api),obras,cards);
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
  return {control,archivar,resultado,eliminarCopia,publicar:work=>control(work,undefined,true)};
})();
