# Sistema metodológico · Río Elqui en Vicuña

Mapa interactivo 3D de la metodología de la tesis sobre el tramo urbano del río Elqui en Vicuña
(autor: Andrés Adalid Acho Hidalgo). El tramo del río es el núcleo; las seis etapas orbitan a su
alrededor, cada una con su color, y los vectores unen solo las piezas que la tesis relaciona.

## Páginas (cada una tiene su propio link)

| Página | Contenido |
|---|---|
| `index.html` | Sistema completo: núcleo, 6 planetas, vectores al núcleo y entre etapas |
| `nucleo.html` | Núcleo (00): las 7 escenas del recorrido general como lunas |
| `etapa-01.html` … `etapa-06.html` | Cada etapa como planeta; sus capítulos son lunas |
| `galeria.html` | Vista 2D de respaldo con las 44 miniaturas |

### Enlaces directos

- Capítulo: `etapa-03.html#c4` (capítulo 4 de la etapa 03).
- Etapa dentro del sistema: `index.html#05`.
- Vector entre etapas: `index.html#v03-04`.
- Vector etapa → núcleo: `index.html#n02`.
- Vista de espacio profundo: `index.html#espacio`.
- Modo incrustado, para un iframe en una presentación: agrega `?embed=1`, por ejemplo `etapa-02.html?embed=1#c3`.

## Ver en local

Las páginas usan módulos ES, así que necesitan un servidor (no abren desde `file://`):

```
python -m http.server 8794
```

y abrir `http://localhost:8794/`.

## Datos

- `datos.js`: las 44 piezas (etapa, capítulo, título, etiquetas, tipo) y el texto literal de cada escena del sitio «Atlas de campo».
- `sistema-datos.js`: resumen y cifras clave de cada etapa, y los 7 vectores entre etapas, con la frase del sitio que los respalda.
- Tipos: **dato** (cifra de la tesis), **◇ esquema** (dibujo ilustrativo, no medición), **▲ límite** (advertencia que la tesis declara).
- El vector 03 → 05 es una relación de apoyo con advertencia: la tesis dice que su efecto no se cuantificó.

Three.js 0.170 se carga desde jsDelivr; las fuentes, desde Google Fonts.

## Explicaciones animadas (`video/`)

Cada capítulo de una etapa muestra su explicación animada (canvas, en movimiento), no una imagen fija.
Son copias de los "videos" por capítulos del sitio de metodología, en modo reproductor:

- `video/00.html` (núcleo) … `video/06.html`; `?c=N` abre en el capítulo N.
- `&modo=panel`: versión compacta que repite el capítulo (la usa el panel de cada etapa).
- `&modo=cine`: versión completa con subtítulos, que avanza capítulo a capítulo. El botón «⛶ En grande» la abre y la vista 3D sigue al video.
- La geometría del tramo está desplazada a un origen local solo para dibujar: no contiene coordenadas UTM ni se muestran Este/Norte.
- Las imágenes de `img/` siguen disponibles en la galería 2D.
