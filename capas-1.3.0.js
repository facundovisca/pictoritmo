// Adaptador de la edición 1.3.0. El taller prepara las referencias en st()
// y arma la cola de pinceladas de cada pasada en mt().
(() => {
  const prepararMapas = st
  const prepararPasada = mt
  const urbana = 'Escena urbana'
  const capas = [
    { cantidad: 24, peso: 0.60 },
    { cantidad: 64, peso: 0.32 }
  ]
  // Si se interrumpe la pintura, la próxima obra usa otro juego de capas.
  // El mapa débil permite liberar las anteriores incluso antes de la tercera pasada.
  const originales = new WeakMap()

  function combinar(base, nivel, peso) {
    const plano = document.createElement('canvas')
    plano.width = z
    plano.height = L
    const contexto = plano.getContext('2d')
    pintarMasas(contexto, nivel, false, null)
    const masas = contexto.getImageData(0, 0, z, L).data
    const mezcla = base.slice()
    for (let i = 0; i < base.length; i += 4) {
      for (let c = i; c < i + 3; c++) {
        mezcla[c] = base[c] + peso * (masas[c] - base[c])
      }
    }
    return mezcla
  }

  st = function () {
    if (u && Fa.current !== urbana) {
      const niveles = estudiarMasas(C.canvas)
      const primeras = O.slice()
      capas.forEach(({ cantidad, peso }, i) => {
        primeras[i] = combinar(O[i], niveles.get(cantidad), peso)
      })
      originales.set(primeras, O)
      O = primeras
    }
    return prepararMapas()
  }

  mt = function () {
    if (D === capas.length && originales.has(O)) {
      const primeras = O
      O = originales.get(primeras)
      originales.delete(primeras)
      prepararMapas()
    }
    return prepararPasada()
  }

})()
