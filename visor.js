const visorColectivo = (() => {
  const get = id => document.getElementById(id);
  const dialog = get('visorColectivo');
  const frame = get('marcoVisor');
  const image = frame.querySelector('img');
  const title = dialog.querySelector('span');
  const info = get('datosVisor');
  const prev = get('anteriorVisor');
  const next = get('siguienteVisor');
  const levels = [1,1.5,2,3,4];
  let index, links, level, drag;

  function zoom(value) {
    const x = (frame.scrollLeft + frame.clientWidth/2) / frame.scrollWidth;
    const y = (frame.scrollTop + frame.clientHeight/2) / frame.scrollHeight;
    level = Math.max(0,Math.min(levels.length-1,value));
    const size = levels[level]*100 + '%';
    image.style.width = image.style.height = size;
    get('ajusteVisor').textContent = size;
    get('menosVisor').disabled = level === 0;
    get('masVisor').disabled = level === levels.length-1;
    frame.scrollLeft = frame.scrollWidth*x - frame.clientWidth/2;
    frame.scrollTop = frame.scrollHeight*y - frame.clientHeight/2;
    frame.style.cursor = level ? 'grab' : 'auto';
  }

  function show(i) {
    if (!links[i]) return;
    index = i;
    const link = links[i];
    const item = JSON.parse(link.dataset.obra);
    title.textContent = (i+1)+' / '+links.length+' · '+item.autor;
    prev.disabled = !i;
    next.disabled = i === links.length-1;
    info.replaceChildren();
    function add(label,value) {
      if (!value) return;
      const term = document.createElement('dt');
      const desc = document.createElement('dd');
      term.textContent = label;
      desc.textContent = value;
      info.append(term,desc);
    }
    add('Autoría',item.autor);
    add('Técnica',item.tecnica);
    add('Paleta',item.paleta);
    add('Semilla',item.semilla);
    add('Lienzo original',item.dimensiones);
    if (item.tiempo_activo) add('Tiempo activo',Math.ceil(item.tiempo_activo/1000)+' s');
    add('Publicación',new Date(item.fecha_publicacion.replace(' ','T')+'Z').toLocaleDateString('es-AR'));
    add('Versión',item.version || 'Versión anterior');
    image.alt = 'Pintura de '+item.autor;
    image.onload = () => add('Copia publicada',image.naturalWidth+' × '+image.naturalHeight+' px');
    image.onerror = () => { title.textContent = 'No se pudo cargar esta pintura.'; };
    image.src = link.href;
    zoom(0);
  }

  function toggleInfo() {
    info.hidden = !info.hidden;
    get('verFicha').setAttribute('aria-expanded',String(!info.hidden));
  }
  get('verFicha').onclick = toggleInfo;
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
  image.draggable = false;
  frame.onpointerdown = e => {
    if (!level || e.pointerType !== 'mouse') return;
    frame.setPointerCapture(e.pointerId);
    drag = [frame.scrollLeft+e.clientX,frame.scrollTop+e.clientY];
  };
  frame.onpointermove = e => {
    if (!drag) return;
    frame.scrollLeft = drag[0]-e.clientX;
    frame.scrollTop = drag[1]-e.clientY;
  };
  frame.onlostpointercapture = () => { drag = null; };
  dialog.onclose = () => {
    if (!info.hidden) toggleInfo();
    image.removeAttribute('src');
    links = [];
  };
  return {abrir(link) {
    links = Array.from(link.closest('#mosaico, #laminasInicio').querySelectorAll('a[data-obra]'));
    dialog.showModal();
    show(links.indexOf(link));
  }};
})();
