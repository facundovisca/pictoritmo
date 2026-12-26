# Realismo · Ensayo 08

El taller usa 08B con el relieve del 03. Para reproducir las variantes históricas, el comparador desactiva el 08B del taller antes del primer gesto. La prueba con --integrado usa el taller sin inyección y compara el PNG con el de --masas. Se necesita Node 22 y Chrome en Windows. Para las láminas se usa Python con Pillow.

Desde esta carpeta, colocar fotos propias en fotos/ con los nombres indicados y extensión de imagen. El visor usa los seis identificadores. El render admite subconjuntos.

    node controles08.cjs
    node ensayo08.cjs --base retrato mar reserva07c felino camara reserva06f
    node ensayo08.cjs retrato mar reserva07c felino camara reserva06f
    node ensayo08.cjs --masas retrato mar reserva07c felino camara reserva06f
    node ensayo08.cjs --integrado retrato mar reserva07c felino camara reserva06f
    python comparar08.py retrato mar reserva07c
    python comparar08.py felino camara reserva06f
    node visor08.cjs

Abrir volumen08.html después de generar las imágenes. Las fotos y salidas son locales.
HEAD publicado 1e9010d verificado. Realismo 03 local, paleta de origen, semilla 29173, recorrido completo. Inyección temporal en Chrome antes de la primera pincelada. Sin cambios en Pictoritmo. Los gestos aceptados varían porque se modifica cada propuesta antes de evaluarla. La semilla no garantiza correspondencia trazo a trazo.

08A usa la tangente al gradiente de luminancia de cada etapa en volúmenes, estructura y detalle. Recalcula dirección a lo largo del trazo, varía ancho y longitud y detiene el recorrido al cambiar de plano. Modula la carga y el pigmento por segmento. No modifica directamente la presión física. 08B suma dos familias de valor a partir de los percentiles 10 y 90 de la luminancia del plano de volumen. El cambio afecta al objetivo de color durante la pintura. Omite algunas propuestas finales de poco contraste (9 a 116 según la escena). No se aisló el aporte de esta omisión frente al del valor.

Gestos aceptados y diferencia absoluta media RGB de cada variante frente al 03 a 200 px de ancho. Esta última mide visibilidad a escala reducida, no calidad.

|Obra|03|08A|08B|Dif. A|Dif. B|
|---|---:|---:|---:|---:|---:|
|Retrato|12675|10784|10468|2,95|10,64|
|Ola|11586|9663|8238|2,75|10,27|
|Taza|12201|10131|10282|3,60|7,93|
|Gato|14027|11652|10961|3,59|8,82|
|Fotógrafo|8310|7222|7278|2,91|11,85|
|Fachada|11096|9273|8545|2,64|12,44|

Fotos nuevas [camera.png y chelsea.png de scikit-image](https://github.com/scikit-image/scikit-image/tree/v0.22.0/skimage/data). El fotógrafo se examinó en A antes de decidir B, por eso queda como control conocido para B. El gato se evaluó visualmente después de fijar B. Fachada sintética del 06. Las pruebas aisladas cubren gradiente, plano uniforme, línea, escalón fuerte, reparaciones y acentos a dos escalas. La agrupación tonal queda inactiva en campos uniformes y de contraste bajo. Verificadas 84 vistas del comparador.

08A da continuidad al agua pero se distingue poco a distancia. 08B separa la cara del pañuelo, define el ojo del gato y diferencia los muros. Reduce los medios tonos de la frente y cierra los pliegues del abrigo. Conservar ambas variantes en laboratorio. Siguiente prueba sugerida: modular la separación de valores dentro de las sombras que ya contienen formas legibles. Reservar fotos nuevas antes de integrar.
