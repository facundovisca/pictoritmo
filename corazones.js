// Solo para las tarjetas del Archivo colectivo. El servidor confirma cada cambio.
window.corazones = (() => {
  const clave = 'pictoritmo:votante';
  function identidad() {
    try {
      if (!localStorage.getItem(clave)) {
        const bytes = crypto.getRandomValues(new Uint8Array(24));
        localStorage.setItem(clave,Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''));
      }
      return localStorage.getItem(clave);
    } catch { return null; }
  }
  async function pedir(url,datos) {
    const res = await fetch(url,{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(datos),signal:AbortSignal.timeout?.(10000)
    });
    if (!res.ok) throw Error('No se pudo consultar el contador');
    return (await res.json()).obras;
  }
  function agregar(url,tarjeta,obra,estado,votante) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'corazon';
    boton.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13Z"/></svg><span></span>';
    const aviso = document.createElement('small');
    aviso.setAttribute('role','status');
    function mostrar() {
      boton.setAttribute('aria-pressed',String(estado.mio));
      boton.setAttribute('aria-label','Me gusta · '+obra.autor+' · '+estado.total);
      boton.title = !votante ? 'Activá el almacenamiento del navegador para votar' :
        estado.mio ? 'Quitar mi Me gusta' : 'Me gusta';
      boton.querySelector('span').textContent = estado.total;
    }
    boton.disabled = !votante;
    boton.onclick = async () => {
      boton.disabled = true;
      aviso.textContent = '';
      try {
        const [nuevo] = await pedir(url,{votante,id:estado.id,activo:!estado.mio});
        if (nuevo?.id !== estado.id) throw Error();
        estado = nuevo;
        mostrar();
      } catch {
        aviso.textContent = 'No se pudo confirmar. Volvé a intentar.';
      } finally { boton.disabled = false; }
    };
    mostrar();
    tarjeta.querySelector('.accionesPublicas').prepend(boton);
    tarjeta.append(aviso);
  }
  return async (url,obras,tarjetas) => {
    if (!obras.length) return;
    const votante = identidad();
    try {
      const filas = await pedir(url,{votante,ids:obras.map(o=>String(o.id))});
      const estados = new Map(filas.map(f=>[f.id,f]));
      obras.forEach((obra,i)=>{
        const estado = estados.get(String(obra.id));
        if (estado && tarjetas[i].isConnected) agregar(url,tarjetas[i],obra,estado,votante);
      });
    } catch { /* El archivo también funciona sin el servicio de votos. */ }
  };
})();
