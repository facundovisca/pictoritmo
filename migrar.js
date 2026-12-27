(async () => {
  'use strict';
  const viejo = 'https://facundovisca.github.io', nuevo = 'https://pictoritmo.web.app';
  const origen = viejo + '/pictoritmo/';
  const ruta = /^#(inicio|welcome|obras|serie|taller|archivo|acerca|acerca-de-la-obra)$/.test(location.hash) ? location.hash : '';
  const estado = document.querySelector('#estadoRecuperacion'), boton = document.querySelector('#copiar');
  if (!estado || (boton && location.origin !== nuevo)) return;
  const decir = texto => estado.textContent = texto;
  const prefijo = 'pictoritmo:publicacion:';
  const memoria = ['adg152-memory','adg151-memory','adg14-memory'];
  const permitida = k => k.startsWith(prefijo) || memoria.includes(k) || ['pictoritmo:votante','adg-background'].includes(k);
  const claves = () => Object.keys(localStorage).filter(permitida).sort();
  const leer = k => localStorage.getItem(k);
  const comprobar = ok => { if (!ok) throw Error('Verificación incompleta'); };
  if (top !== window) return decir('Abrí esta página en una pestaña independiente.');

  function abrir(crear) {
    return new Promise((resolve,reject) => {
      const r = indexedDB.open('automata-gesto-11',1);
      let vacio = false;
      r.onupgradeneeded = () => {
        if (crear) r.result.createObjectStore('obras',{keyPath:'id'});
        else { vacio = true; r.transaction.abort(); }
      };
      r.onerror = () => vacio ? resolve(null) : reject(r.error);
      r.onblocked = () => decir('Cerrá las demás pestañas del taller y volvé a intentar.');
      r.onsuccess = () => resolve(r.result);
    });
  }
  // Esperar siempre al commit de IndexedDB, incluso al copiar un solo registro.
  function operar(db,accion,valor) {
    return new Promise((resolve,reject) => {
      const tx = db.transaction('obras',accion === 'add' ? 'readwrite' : 'readonly');
      const tabla = tx.objectStore('obras');
      const r = accion === 'getAllKeys' ? tabla.getAllKeys() : tabla[accion](valor);
      tx.oncomplete = () => resolve(r.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  async function iguales(a,b) {
    if (Object.is(a,b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || a.constructor !== b.constructor) return false;
    if (a instanceof Date) return +a === +b;
    if (a instanceof Blob) {
      if (a.size !== b.size || a.type !== b.type) return false;
      a = await a.arrayBuffer(); b = await b.arrayBuffer();
    }
    if (a instanceof ArrayBuffer) {
      const bytes = new Uint8Array(b);
      return a.byteLength === b.byteLength && new Uint8Array(a).every((v,i)=>bytes[i]===v);
    }
    if (Object.keys(a).length !== Object.keys(b).length) return false;
    for (const k of Object.keys(a)) if (!Object.hasOwn(b,k) || !await iguales(a[k],b[k])) return false;
    return true;
  }

  async function origenAnterior() {
    if (location.search !== '?enviar' || !opener) return location.replace(nuevo + '/' + ruta);
    const db = await abrir(false);
    try {
      const ids = db ? await operar(db,'getAllKeys') : [];
      const keys = claves();
      const marca = JSON.stringify([ids,keys]);
      const canal = new MessageChannel(), puerto = canal.port1;
      const enviar = dato => new Promise((resolve,reject) => {
        const timer = setTimeout(()=>reject(Error('Tiempo agotado')),90000);
        puerto.onmessage = e => {clearTimeout(timer); e.data === 'ok' ? resolve() : reject(Error());};
        puerto.postMessage(dato);
      });
      opener.postMessage('archivo-v1',nuevo,[canal.port2]);
      try {
        await enviar({tipo:'inicio',total:ids.length});
        for (const id of ids) {
          const obra = await operar(db,'get',id);
          comprobar(obra && obra.id === id);
          await enviar({tipo:'obra',obra});
        }
        await enviar({tipo:'claves',pares:keys.map(k=>[k,leer(k)])});
        comprobar(JSON.stringify([db ? await operar(db,'getAllKeys') : [],claves()]) === marca);
        await enviar({tipo:'fin'});
        decir('Listo. Ya podés cerrar esta pestaña.');
        window.close();
      } finally { puerto.close(); }
    } finally { db?.close(); }
  }

  function destino() {
    const completado = 'pictoritmo:recuperado-v1';
    const seccion = document.getElementById('traerArchivo');
    function ocultar() {
      seccion.hidden = true;
      boton.hidden = true;
      decir('');
    }
    if (leer(completado) === 'ok') return ocultar();
    window.addEventListener('storage', e => {
      if (e.key === completado && e.newValue === 'ok') ocultar();
    });
    window.addEventListener('pageshow', () => {
      if (leer(completado) === 'ok') ocultar();
    });
    seccion.hidden = false;
    boton.hidden = false;
    boton.onclick = () => {
      const ventana = window.open(origen+'migrar.html?enviar','_blank');
      if (!ventana) return decir('Permití las ventanas emergentes para este sitio y volvé a intentar.');
      boton.disabled = true;
      boton.hidden = true;
      decir('Buscando obras…');
      let db, puerto, timer, total, recibidas = 0, nuevas = 0, ajustes = false, fin = false;
      function cerrar() {
        fin = true;
        clearTimeout(timer);
        window.removeEventListener('message',conectar);
        puerto?.close(); db?.close();
      }
      function fallo() {
        puerto?.postMessage('error');
        cerrar();
        boton.disabled = false;
        boton.hidden = false;
        decir('No pudimos recuperar todas las obras. Volvé a intentarlo.');
      }
      function esperar() {clearTimeout(timer); timer=setTimeout(fallo,90000);}
      function conectar(e) {
        if (e.origin !== viejo || e.source !== ventana || e.data !== 'archivo-v1' || !e.ports[0]) return;
        window.removeEventListener('message',conectar);
        puerto = e.ports[0];
        puerto.onmessageerror = fallo;
        puerto.onmessage = async ({data:d}) => {
          try {
            esperar();
            if (d.tipo === 'inicio') {
              total = d.total;
              db = await abrir(true);
            } else if (d.tipo === 'obra') {
              const previa = await operar(db,'get',d.obra.id);
              if (previa === undefined) {
                await operar(db,'add',d.obra);
                nuevas++;
              }
              if (!await iguales(d.obra,previa ?? await operar(db,'get',d.obra.id))) {
                fallo();
                decir('Encontramos dos versiones distintas de una obra. Conservamos ambas.');
                return;
              }
              recibidas++;
            } else if (d.tipo === 'claves') {
              comprobar(recibidas === total);
              const tieneMemoria = memoria.some(k=>leer(k)!==null);
              for (const [k,v] of d.pares) {
                comprobar(permitida(k) && typeof v === 'string');
                if (leer(k) === v) continue;
                if (leer(k) !== null || (tieneMemoria && memoria.includes(k))) {
                  if (k.startsWith(prefijo)) {
                    fallo();
                    decir('No pudimos recuperar una publicación. Las obras se conservan.');
                    return;
                  }
                  continue;
                }
                localStorage.setItem(k,v);
                comprobar(leer(k) === v);
              }
              ajustes = true;
            } else if (d.tipo === 'fin') {
              comprobar(ajustes && recibidas === total && !fin);
              if (total > 0) localStorage.setItem(completado,'ok');
              puerto.postMessage('ok');
              cerrar();
              if (total) ocultar();
              else {
                decir('No encontramos obras para recuperar.');
                boton.hidden = boton.disabled = false;
              }
              const archivo = document.getElementById('archive');
              if (archivo.open && nuevas) archivo.abrir();
              return;
            } else throw Error();
            if (!fin) puerto.postMessage('ok');
          } catch { fallo(); }
        };
      }
      window.addEventListener('message',conectar);
      esperar();
    };
  }
  try {
    if (location.origin === viejo) await origenAnterior();
    else if (location.origin === nuevo && boton) destino();
    else location.replace('/#archivo');
  } catch { decir('No pudimos recuperar las obras. Volvé a intentarlo.'); }
})();
