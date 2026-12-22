// Se llama después de resolver el aviso de descarga, solo al terminar una obra.
// Detener usa el mismo botón para abrir los ajustes y conserva la pintura.
window.nuevaObra = function () {
  const get = id => document.getElementById(id)
  if (get('loupe').getAttribute('aria-pressed') === 'true') get('loupe').click()
  if (document.body.classList.contains('immersive')) get('exitImm').click()
  get('fresh').liberarFoto()
  get('preview').hidden = true
  get('preview').removeAttribute('src')
  Fa.limpiar()
  detectorLocal.limpiar()
  Oa.reset()
  Ia?.wash?.dispose()
  C?.remove()
  // El archivo puede seguir comprimiendo el lienzo terminado. No repintarlo.
  k.remove()
  k = createGraphics(z,L)
  k.pixelDensity(1)
  k.background(...q)
  clear()
  E = C = Ce = Ia = mar = finalInk = facialRun = null
  F = j = false
  It = D = T = 0
  get('rating').hidden = get('adjustPhoto').hidden = get('subjectBox').hidden = true
  get('currentPalette').hidden = get('scenePigments').hidden = true
  for (const id of ['begin','pause','compare','export','loupe']) get(id).disabled = true
  get('compare').textContent = 'Ver referencia'
  get('phase').textContent = 'Esperando una imagen'
  document.title = 'pictoritmo · Taller'
  Pe()
}
