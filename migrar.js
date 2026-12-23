'use strict';
const estado = document.querySelector('pre');
const propia = k => ['adg-background','adg152-memory','adg151-memory','adg14-memory',
  'pictoritmo:votante'].includes(k) || k.startsWith('pictoritmo:publicacion:');
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const llave = raw => crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);

function abrir() {
  return new Promise((resolve,reject) => {
    const r = indexedDB.open('automata-gesto-11',1);
    r.onupgradeneeded = () => r.result.createObjectStore('obras',{keyPath:'id'});
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function leer(db) {
  return new Promise((resolve,reject) => {
    const r = db.transaction('obras').objectStore('obras').getAll();
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function exportar(db) {
  const obras = await leer(db);
  const datos = Object.keys(localStorage).filter(propia).map(k => [k,localStorage.getItem(k)]);
  for (const o of obras) {
    if (o.copiaGaleria instanceof Blob) {
      o.copiaGaleria = await new Promise((resolve,reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.readAsDataURL(o.copiaGaleria);
      });
    }
  }
  const texto = JSON.stringify({version:1,obras,datos},(_,v) => {
    if (v && typeof v === 'object' && !Array.isArray(v) && v.constructor !== Object)
      throw Error('Formato desconocido. Se canceló la copia.');
    return v;
  });
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cifrado = await crypto.subtle.encrypt({name:'AES-GCM',iv},await llave(raw),new TextEncoder().encode(texto));
  return {archivo:new Blob([iv,cifrado]), clave:btoa(String.fromCharCode(...raw)), cantidad:obras.length};
}

async function importar(db,archivo,clave) {
  const buffer = await archivo.arrayBuffer();
  const plano = await crypto.subtle.decrypt({name:'AES-GCM',iv:buffer.slice(0,12)},
    await llave(bytes(clave)),buffer.slice(12));
  const {version,obras,datos} = JSON.parse(new TextDecoder().decode(plano));
  if (version !== 1 || !Array.isArray(obras) || !Array.isArray(datos) ||
      datos.some(([k,v]) => !propia(k) || typeof v !== 'string')) throw Error('Copia incompatible');
  for (const o of obras) {
    if (o.copiaGaleria) {
      const [,base64] = /^data:image\/webp;base64,(.+)$/.exec(o.copiaGaleria);
      o.copiaGaleria = new Blob([bytes(base64)],{type:'image/webp'});
    }
  }
  return new Promise((resolve,reject) => {
    const tx = db.transaction('obras','readwrite');
    const store = tx.objectStore('obras');
    const count = store.count();
    const nuevas = [];
    let fallo;
    tx.oncomplete = () => resolve(obras.length);
    tx.onabort = () => {
      for (const k of nuevas) localStorage.removeItem(k);
      reject(fallo || tx.error);
    };
    count.onsuccess = () => {
      try {
        if (count.result || Object.keys(localStorage).some(k => propia(k) &&
          !datos.some(([key,v]) => key === k && v === localStorage.getItem(k))))
          throw Error('El destino tiene datos propios. Conservá ambas copias.');
        for (const o of obras) store.add(o);
        for (const [k,v] of datos) {
          if (localStorage.getItem(k) !== null) continue;
          localStorage.setItem(k,v);
          nuevas.push(k);
        }
      } catch (e) { fallo = e; tx.abort(); }
    };
  });
}

async function ejecutar(guardar) {
  const botones = document.querySelectorAll('button');
  botones.forEach(b => b.disabled = true);
  let db;
  try {
    db = await abrir();
    if (guardar) {
      const copia = await exportar(db);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(copia.archivo);
      a.download = 'pictoritmo-' + Date.now() + '.bin';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href),60000);
      estado.textContent = copia.cantidad + ' obras. Guardá esta clave\n' + copia.clave;
    } else {
      const n = await importar(db,document.querySelector('#archivo').files[0],
        document.querySelector('#clave').value.trim());
      estado.textContent = n + ' obras restauradas. Verificá tu archivo en el taller.';
    }
  } catch (e) { estado.textContent = 'No se completó la operación. ' + e.message; }
  finally { db?.close(); botones.forEach(b => b.disabled = false); }
}
document.querySelector('#guardar').onclick = () => ejecutar(true);
document.querySelector('#restaurar').onclick = () => ejecutar(false);
