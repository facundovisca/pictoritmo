// Las grillas originales definen el espacio disponible y conservan su composición cuando caben.
const carruseles = (() => {
  function crear(id, minimo, nombre) {
    const pista = document.getElementById(id);
    const sala = document.createElement('div');
    sala.className = 'recorrido';
    pista.before(sala);
    sala.append(pista);
    let paso = 0, capacidad = 0, destino = null, fin, solicitar;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)');

    function flecha(delta, texto) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.hidden = true;
      boton.className = delta < 0 ? 'anterior' : 'siguiente';
      boton.setAttribute('aria-controls',id);
      boton.setAttribute('aria-label',texto+' · '+nombre);
      boton.onclick = () => {
        const actual = destino ?? Math.round(pista.scrollLeft / paso);
        destino = Math.max(0, Math.min(actual+delta,pista.childElementCount-capacidad));
        pista.scrollTo({left:destino*paso,behavior:reducido.matches ? 'instant' : 'smooth'});
        esperar();
      };
      return boton;
    }
    const anterior = flecha(-1,'Obra anterior');
    const siguiente = flecha(1,'Obra siguiente');
    sala.prepend(anterior);
    sala.append(siguiente);

    function actualizar() {
      const max = pista.scrollWidth - pista.clientWidth;
      const cabe = max <= 1 || pista.childElementCount <= capacidad;
      anterior.hidden = siguiente.hidden = cabe;
      anterior.disabled = pista.scrollLeft <= 1;
      siguiente.disabled = max - pista.scrollLeft <= 1;
      if (!minimo && capacidad === 1 && !cabe) {
        const imagen = pista.children[Math.round(pista.scrollLeft/paso)]?.querySelector('img');
        if (imagen?.height) sala.style.setProperty('--centro',imagen.height/2+'px');
      }
      if (solicitar && pista.clientWidth && max - pista.scrollLeft <= paso*2+1) {
        const cargar = solicitar;
        solicitar = null;
        cargar();
      }
    }
    function esperar() {
      clearTimeout(fin);
      fin = setTimeout(()=>{ destino = null; },180);
    }
    function medir() {
      const ancho = pista.getBoundingClientRect().width;
      if (!ancho) return;
      const estilo = getComputedStyle(pista);
      const espacio = parseFloat(estilo.columnGap);
      capacidad = minimo ? Math.max(1,Math.floor((ancho+espacio)/(minimo+espacio)))
        : Number(estilo.getPropertyValue('--columnas'));
      const nuevoPaso = (ancho+espacio)/capacidad;
      const indice = paso ? Math.round(pista.scrollLeft/paso) : 0;
      pista.style.setProperty('--ancho-obra',(nuevoPaso-espacio)+'px');
      pista.classList.toggle('deslizable',pista.childElementCount>capacidad);
      if (paso !== nuevoPaso) {
        paso = nuevoPaso;
        destino = null;
        pista.scrollLeft = indice*paso;
      }
      actualizar();
    }
    pista.addEventListener('scroll',()=>{ actualizar(); esperar(); },{passive:true});
    if (!minimo) pista.addEventListener('load',actualizar,true);
    for (const tipo of ['pointerdown','wheel']) {
      pista.addEventListener(tipo,()=>{ destino = null; },{passive:true});
    }
    new ResizeObserver(medir).observe(pista);
    new MutationObserver(medir).observe(pista,{childList:true});
    return {
      reiniciar() {
        destino = solicitar = null;
        pista.scrollTo({left:0,behavior:'instant'});
      },
      alAcercarse(fn) {
        solicitar = fn;
        medir();
      }
    };
  }
  return {
    portadaPersonal:crear('laminasPersonales',0,'Tus obras'),
    inicio:crear('laminasInicio',0,'Últimas obras'),
    colectivo:crear('mosaico',240,'Archivo colectivo'),
    personal:crear('gallery',260,'Archivo personal')
  };
})();
