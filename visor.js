const visorColectivo = (() => {
  const get = id => document.getElementById(id);
  const dialog = get('visorColectivo');
  const frame = get('marcoVisor');
  const personal = new WeakMap();
  const title = dialog.querySelector('span');
  const info = get('datosVisor');
  const prev = get('anteriorVisor');
  const next = get('siguienteVisor');
  const levels = [1,1.5,2,3,4];
  let index, links, level, drag, track, swipe, image, pending;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function release(img) {
    if (!img) return;
    const src = img.src;
    img.onload = img.onerror = null;
    img.removeAttribute('src');
    if (src.startsWith('blob:')) URL.revokeObjectURL(src);
    img.remove();
  }

  function finishSlide() {
    image?.getAnimations().forEach(animation=>animation.cancel());
    release(frame.querySelector('.saliendo'));
  }

  function zoom(value) {
    if (value && (!image || pending)) return;
    finishSlide();
    swipe = drag = null;
    const x = (frame.scrollLeft + frame.clientWidth/2) / frame.scrollWidth;
    const y = (frame.scrollTop + frame.clientHeight/2) / frame.scrollHeight;
    level = Math.max(0,Math.min(levels.length-1,value));
    const size = levels[level]*100 + '%';
    frame.classList.toggle('ampliado',level>0);
    if (image) image.style.width = image.style.height = size;
    get('ajusteVisor').textContent = size;
    get('menosVisor').disabled = level === 0;
    get('masVisor').disabled = level === levels.length-1;
    frame.scrollLeft = level ? frame.scrollWidth*x - frame.clientWidth/2 : 0;
    frame.scrollTop = level ? frame.scrollHeight*y - frame.clientHeight/2 : 0;
  }

  function metadata(link) {
    const work = personal.get(link);
    if (!work) return JSON.parse(link.dataset.obra);
    return {autor:'Archivo personal',tecnica:work.style,paleta:work.palette,
      semilla:work.seed,dimensiones:work.size,tiempo_activo:work.activeMs,version:work.version,
      fecha:fichas.fecha(work.date),motivo:work.subject?.name,trazos:work.strokes};
  }

  function controls() {
    const item = metadata(links[index]);
    title.textContent = (index+1)+' / '+links.length+' · '+(item.autor || 'Anónimo');
    prev.hidden = next.hidden = links.length === 1;
    prev.disabled = index === 0;
    next.disabled = index === links.length-1;
  }
  const additions = new MutationObserver(()=>{
    const current = links[index];
    const updated = entries();
    if (!updated.includes(current)) return dialog.close();
    links = updated;
    index = links.indexOf(current);
    controls();
  });
  function entries() {
    return Array.from(track.querySelectorAll('a[data-obra],button[data-personal]'));
  }

  function show(i) {
    if (!links[i] || i === index) return;
    const direction = Math.sign(i-index);
    index = i;
    const link = links[i];
    const item = metadata(link);
    const work = personal.get(link);
    controls();
    // Mantener la tira de origen a la vista activa también dispara la carga progresiva.
    const card = link.closest('article');
    const offset = card.getBoundingClientRect().left-track.getBoundingClientRect().left;
    if (offset < -1 || offset+card.offsetWidth > track.clientWidth+1) {
      track.scrollLeft += offset < 0 ? offset : offset+card.offsetWidth-track.clientWidth;
    }
    release(pending);
    zoom(0);
    info.scrollTop = 0;
    info.replaceChildren();
    function add(label,value) {
      if (value == null || value === '') return;
      const term = document.createElement('dt');
      const desc = document.createElement('dd');
      term.textContent = label;
      desc.textContent = value;
      info.append(term,desc);
    }
    if (work) {
      add('Motivo',item.motivo);
      add('Pinceladas',item.trazos);
      add('Creación',item.fecha);
    } else {
      add('Autoría',item.autor || 'Anónimo');
      add('Publicación',new Date(item.fecha_publicacion.replace(' ','T')+'Z').toLocaleDateString('es-AR'));
    }
    add('Técnica',item.tecnica);
    add('Paleta',item.paleta);
    add('Semilla',item.semilla);
    add('Lienzo original',item.dimensiones);
    if (item.tiempo_activo) add('Tiempo activo',Math.ceil(item.tiempo_activo/1000)+' s');
    add('Versión',item.version || 'Versión anterior');
    const incoming = pending = new Image();
    incoming.draggable = false;
    incoming.alt = work ? 'Pintura personal · '+item.tecnica : 'Pintura de '+item.autor;
    frame.setAttribute('aria-busy','true');
    incoming.onload = () => {
      if (pending !== incoming) return;
      pending = null;
      const previous = image;
      if (previous) previous.classList.add('saliendo');
      image = incoming;
      frame.append(image);
      frame.removeAttribute('aria-busy');
      add(work ? 'Copia local' : 'Copia publicada',image.naturalWidth+' × '+image.naturalHeight+' px');
      frame.classList.remove('ampliado');
      frame.scrollTo(0,0);
      if (!previous || reduceMotion.matches) {
        release(previous);
        return;
      }
      const timing = {duration:300,easing:'cubic-bezier(.22,.68,.32,1)'};
      const move = n => ({transform:'translateX('+n*100+'%)'});
      previous.animate([move(0),move(-direction)],timing).onfinish = () => {
        if (previous.isConnected) release(previous);
      };
      image.animate([move(direction),move(0)],timing);
    };
    incoming.onerror = () => {
      release(incoming);
      release(image);
      pending = image = null;
      frame.removeAttribute('aria-busy');
      title.textContent += ' · No se pudo cargar esta pintura.';
    };
    incoming.src = work ? (work.copiaGaleria instanceof Blob ? URL.createObjectURL(work.copiaGaleria) : work.image) : link.href;
  }

  function toggleInfo() {
    info.hidden = !info.hidden;
    get('verFicha').setAttribute('aria-expanded',String(!info.hidden));
  }
  get('verFicha').onclick = toggleInfo;
  const fullscreen = get('pantallaVisor');
  const room = get('salaVisor');
  fullscreen.hidden = false;
  function exhibit(on) {
    room.classList.toggle('exposicion',on);
    fullscreen.title = on ? 'Salir del modo expositivo' : 'Modo expositivo';
    fullscreen.setAttribute('aria-label',fullscreen.title);
    fullscreen.setAttribute('aria-pressed',String(on));
    if (on && !info.hidden) toggleInfo();
    zoom(0);
  }
  fullscreen.onclick = async () => {
    const active = !room.classList.contains('exposicion');
    exhibit(active);
    if (active && document.fullscreenEnabled && !document.fullscreenElement) {
      // El visor sigue ocupando la ventana si el navegador deniega la pantalla completa.
      await room.requestFullscreen().catch(()=>{});
    } else if (!active && document.fullscreenElement === room) {
      await document.exitFullscreen().catch(()=>{});
    }
  };
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && dialog.open) exhibit(false);
  });
  get('salirVisor').onclick = () => dialog.close();
  get('masVisor').onclick = () => zoom(level+1);
  get('menosVisor').onclick = () => zoom(level-1);
  get('ajusteVisor').onclick = () => zoom(0);
  prev.onclick = () => show(index-1);
  next.onclick = () => show(index+1);
  dialog.addEventListener('keydown',event => {
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey) return;
    const actions = {ArrowLeft:prev.onclick,ArrowRight:next.onclick,'+':get('masVisor').onclick,
      '-':get('menosVisor').onclick,'0':get('ajusteVisor').onclick};
    if (Object.hasOwn(actions,event.key)) {
      event.preventDefault();
      actions[event.key]();
    }
  });
  frame.onpointerdown = e => {
    if (!level && e.pointerType === 'touch') {
      swipe = e.isPrimary ? {id:e.pointerId,x:e.clientX,y:e.clientY} : null;
      return;
    }
    if (!level || e.pointerType !== 'mouse') return;
    frame.setPointerCapture(e.pointerId);
    drag = [frame.scrollLeft+e.clientX,frame.scrollTop+e.clientY];
  };
  frame.onpointercancel = () => { swipe = drag = null; };
  frame.onpointerup = e => {
    if (level || swipe?.id !== e.pointerId) return;
    const dx = e.clientX-swipe.x;
    const dy = e.clientY-swipe.y;
    swipe = null;
    if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) show(index-Math.sign(dx));
  };
  frame.onpointermove = e => {
    if (!drag) return;
    frame.scrollLeft = drag[0]-e.clientX;
    frame.scrollTop = drag[1]-e.clientY;
  };
  frame.onlostpointercapture = () => { drag = null; };
  dialog.onclose = () => {
    if (document.fullscreenElement === room) document.exitFullscreen().catch(()=>{});
    room.classList.remove('exposicion');
    if (!info.hidden) toggleInfo();
    additions.disconnect();
    finishSlide();
    release(pending);
    release(image);
    pending = image = swipe = drag = track = null;
    frame.classList.remove('ampliado');
    links = [];
  };
  function registrar(button,work) {
    personal.set(button,work);
    button.dataset.personal = '';
    button.setAttribute('aria-haspopup','dialog');
  }
  return {registrar,abrir(link,withInfo=false) {
    track = link.closest('#mosaico, #laminasInicio, #laminasPersonales, #gallery');
    links = entries();
    index = -1;
    additions.observe(track,{childList:true});
    dialog.showModal();
    exhibit(false);
    show(links.indexOf(link));
    if (withInfo) toggleInfo();
  }};
})();
