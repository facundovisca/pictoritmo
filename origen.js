// Las muestras resumen la referencia. La pintura conserva todos sus colores locales.
window.paletaOrigen = (() => {
  const nombre = 'Paleta de origen'
  const luminosidad = ([r,g,b]) => .299*r + .587*g + .114*b
  let url = '', colores = []

  function opciones(estilo) {
    const lista = Ba[estilo].filter(p => p !== 'Natural')
    Va.replaceChildren(new Option(nombre, 'origen'), new Option('Al azar', 'random'),
      ...lista.map(p => new Option(p, p)))
    Va.value = Ga.get(estilo) ?? 'origen'
  }

  function nuevaFoto() {
    url = ''
    colores = []
    for (const estilo of ['Realismo','Impresionismo','Acuarela']) Ga.delete(estilo)
    if (_a.value !== 'Carbonilla' && _a.value !== 'Grafito' && _a.value !== 'Pastel seco') Va.value = 'origen'
  }

  // Separar grupos por el canal de mayor amplitud. Ponderar por población
  // sin dejar que un fondo extenso desplace todos los acentos pequeños.
  function extraer(imagen) {
    const canvas = document.createElement('canvas')
    const escala = 96 / Math.max(imagen.naturalWidth, imagen.naturalHeight)
    canvas.width = Math.max(1, Math.round(imagen.naturalWidth * escala))
    canvas.height = Math.max(1, Math.round(imagen.naturalHeight * escala))
    const ctx = canvas.getContext('2d')
    ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height)
    const datos = ctx.getImageData(0,0,canvas.width,canvas.height).data
    const pixeles = []
    for (let i=0; i<datos.length; i+=4) {
      if (datos[i+3]) pixeles.push([datos[i],datos[i+1],datos[i+2]])
    }
    if (!pixeles.length) return []
    function grupo(puntos) {
      const min = [255,255,255], max = [0,0,0]
      for (const p of puntos) for (let c=0;c<3;c++) {
        min[c] = Math.min(min[c],p[c])
        max[c] = Math.max(max[c],p[c])
      }
      const rango = max.map((v,c) => v-min[c])
      const ancho = Math.max(...rango), canal = rango.indexOf(ancho)
      return {puntos, canal, corte:(min[canal]+max[canal])/2,
        peso:ancho<10 ? 0 : ancho*Math.cbrt(puntos.length)}
    }
    const grupos = [grupo(pixeles)]
    while (grupos.length < 6) {
      grupos.sort((a,b) => b.peso-a.peso)
      if (!grupos[0].peso) break
      const {puntos, canal, corte} = grupos.shift()
      const lados = [[],[]]
      for (const p of puntos) lados[Number(p[canal]>corte)].push(p)
      grupos.push(...lados.map(grupo))
    }
    return grupos.map(({puntos}) => [0,1,2].map(c =>
      Math.round(puntos.reduce((total,p) => total+p[c],0)/puntos.length)))
      .sort((a,b) => luminosidad(a)-luminosidad(b))
      .map(rgb => '#'+rgb.map(v => v.toString(16).padStart(2,'0')).join(''))
  }

  function muestras() {
    const foto = document.getElementById('preview')
    if (!foto.complete || !foto.naturalWidth || !foto.hasAttribute('src')) return []
    if (url !== foto.src) {
      colores = extraer(foto)
      url = foto.src
    }
    return colores.slice()
  }

  function mostrar() {
    const tonos = document.getElementById('tones')
    const lista = muestras()
    tonos.hidden = !lista.length
    const nota = document.getElementById('toneNote')
    nota.textContent = lista.length ? '' : 'Elegí una imagen para ver sus colores.'
    nota.hidden = !!lista.length
    tonos.replaceChildren(...lista.map(color => {
      const muestra = document.createElement('i')
      muestra.style.background = muestra.title = color
      return muestra
    }))
  }

  const referencia = document.getElementById('preview')
  new MutationObserver(() => {
    if (!referencia.hasAttribute('src')) {
      nuevaFoto()
      if (_a.value !== 'Carbonilla' && _a.value !== 'Grafito' && _a.value !== 'Pastel seco') mostrar()
    }
  }).observe(referencia, {attributes:true, attributeFilter:['src']})

  function acuarela(semilla) {
    // Conservar papel y humedad de la semilla. Derivar la absorción de
    // cada canal del color de la foto, incluso para los matices intermedios.
    const soporte = ba(semilla, 0)
    return {...soporte, palette:nombre, colors:Na.colores,
      brushes:{...soporte.brushes, Pigmentos:nombre},
      mix(rgb,i,valor) {
        const mezcla = soporte.mix(rgb,i,valor)
        mezcla.color = [0,1,2].map(c =>
          -Math.log((rgb[i+c]+18)/273)*(.94-.25*valor))
        return mezcla
      }}
  }
  return {nombre, opciones, nuevaFoto, muestras, mostrar, acuarela}
})()
