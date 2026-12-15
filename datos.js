/* Miniaturas de la metodología · Río Elqui, Vicuña
   Cifras tomadas del sitio «Atlas de campo» (Sitio_Metodologia_Elqui), que a su vez sigue la tesis final.
   ley = leyenda de colores tomada del sitio.
   tipo: "dato" = la escena dibuja datos de la tesis · "esquema" = la escena es ilustrativa (lo dice el sitio). */
window.MINIATURAS = {
  etapas: [
    { num: "00", tag: "Recorrido", nombre: "Visión general", color: "#c9c2b0", tinta: "#1b1a16", pagina: "index.html" },
    { num: "01", tag: "GNSS", nombre: "Control geodésico", color: "#e0533a", tinta: "#200b07", pagina: "01-control-geodesico.html" },
    { num: "02", tag: "UAV", nombre: "Adquisición UAV-PPK", color: "#46aecf", tinta: "#06181e", pagina: "02-adquisicion-uav.html" },
    { num: "03", tag: "SfM", nombre: "Fotogrametría", color: "#ebb867", tinta: "#22180a", pagina: "03-fotogrametria.html" },
    { num: "04", tag: "SIG", nombre: "MDT, perfiles y cauce", color: "#47a87c", tinta: "#0a1d14", pagina: "04-analisis-arcgis.html" },
    { num: "05", tag: "SAT", nombre: "Teledetección", color: "#9d8ee0", tinta: "#16122a", pagina: "05-teledeteccion.html" },
    { num: "06", tag: "GRD", nombre: "Integración GRD", color: "#d96b8c", tinta: "#250c14", pagina: "06-integracion-grd.html" }
  ],
  items: [
    // 00 · Recorrido general (portada del atlas)
    { e: "00", c: 1, t: "El tramo entre puentes", tags: ["≈ 3,5 km", "Eje 3.520,018 m", "Ruta 41 → Puente Fiscal"], tipo: "dato" },
    { e: "00", c: 2, t: "Control geodésico GNSS", tags: ["LE-12 → Base PPK", "PC1–PC7", "RMS 1–3 mm"], tipo: "dato" },
    { e: "00", c: 3, t: "Vuelo UAV-PPK", tags: ["Mavic 3E", "3 vuelos", "1.037 fotos", "70 % / 70 %"], tipo: "esquema" },
    { e: "00", c: 4, t: "Fotogrametría SfM", tags: ["158.702.448 pts", "Orto 172,7 ha"], tipo: "dato" },
    { e: "00", c: 5, t: "MDT, perfiles y cauce", tags: ["Suelo 78,88 %", "MDT 11,27 cm/px", "Secciones c/100 m"], tipo: "dato" },
    { e: "00", c: 6, t: "Teledetección", tags: ["PlanetScope jul–sep", "Random Forest", "Sentinel-1 VV/VH"], tipo: "esquema" },
    { e: "00", c: 7, t: "Integración GRD", tags: ["I = S × P × H", "301 manzanas"], tipo: "dato" },
    // 01 · Control geodésico
    { e: "01", c: 1, t: "Un marco de referencia común", tags: ["EPSG:32719", "EGM2008", "LE-12 · 681,153 m"], tipo: "dato" },
    { e: "01", c: 2, t: "Vinculación LE-12 → Base PPK", tags: ["43 min 40 s", "16 satélites", "PDOP 1,538", "RMS 0,002 m"], tipo: "dato" },
    { e: "01", c: 3, t: "Siete vectores radiales", tags: ["PC1–PC7", "86,8–889,4 m", "14–17 satélites"], tipo: "dato" },
    { e: "01", c: 4, t: "Precisión de cada punto", tags: ["RMS 1–3 mm", "σHz 1–2 mm", "σU 2–3 mm", "× 40 000"], tipo: "dato" },
    { e: "01", c: 5, t: "De altura elipsoidal a cota", tags: ["H = h − N", "N ≈ 33 m", "596,472 → 618,894 m"], tipo: "dato" },
    { e: "01", c: 6, t: "Lo que la red no permite verificar", tags: ["Sin figuras cerradas", "Precisión interna", "PC cubren ≈ 1,7 km"], tipo: "limite" },
    // 02 · Adquisición UAV-PPK
    { e: "02", c: 1, t: "El área de la misión", tags: ["≈ 1,43 km²", "Cauce y márgenes"], tipo: "dato" },
    { e: "02", c: 2, t: "Pasadas paralelas al 70 / 70", tags: ["44,32 km plan", "1.697 fotos plan", "DJI Pilot 2"], tipo: "esquema" },
    { e: "02", c: 3, t: "Tres vuelos, tres baterías", tags: ["26-09-2026", "110–111 m", "1.037 fotos"], tipo: "esquema" },
    { e: "02", c: 4, t: "Corrección PPK con la Base", tags: ["Emlid Studio", "FIX 100 / 80 / 70 %", "Umbral 95 %"], tipo: "dato" },
    { e: "02", c: 5, t: "Resolución: GSD", tags: ["GSD 2,92 cm/px", "Criterio ≤ 3,0", "f = 12,29 mm"], tipo: "dato" },
    { e: "02", c: 6, t: "Traslape: 70 % frente a 80 %", tags: ["ETT-DOH 80 %", "Sin vacíos", "5,27 img/punto"], tipo: "limite" },
    // 03 · Fotogrametría
    { e: "03", c: 1, t: "Alineación del bloque", tags: ["780.778 enlaces", "1.037 fotos", "RMS 1,21 px"], tipo: "dato" },
    { e: "03", c: 2, t: "Ajuste con PC1–PC7", tags: ["XY 1,46 cm", "Z 0,12 cm", "Total 1,47 cm"], tipo: "dato" },
    { e: "03", c: 3, t: "Nube densa", tags: ["158.702.448 pts", "Muestra ≈ 3.400"], tipo: "esquema" },
    { e: "03", c: 4, t: "Clasificación en ModelBuilder", tags: ["Suelo 64,77 → 78,88 %", "Ruido 5,85 → 0,14 %"], tipo: "dato" },
    { e: "03", c: 5, t: "MDT y productos", tags: ["MDT 11,27 cm/px", "34,2 ha", "Desnivel 39,5 m", "Orto 5 cm/px"], tipo: "dato" },
    { e: "03", c: 6, t: "Donde no hay datos", tags: ["20.285 m² sin puntos", "22 % de la lámina", "Vegetación 13,9 %"], tipo: "limite" },
    // 04 · MDT, perfiles y cauce
    { e: "04", c: 1, t: "El eje del cauce", tags: ["Civil 3D", "3.520,018 m", "Flujo E → O"], tipo: "dato" },
    { e: "04", c: 2, t: "Secciones cada 100 m", tags: ["Cada 100 m", "100 m de largo", "Sur → norte"], tipo: "dato" },
    { e: "04", c: 3, t: "Civil 3D → ArcGIS Pro → Excel", tags: ["KML a capa", "Interpolar forma", "Información de Z"], tipo: "dato" },
    { e: "04", c: 4, t: "El perfil longitudinal", tags: ["626,42 → 590,40 m", "Desnivel 36,02 m", "T1–T5"], tipo: "dato" },
    { e: "04", c: 5, t: "Agua, barras y brazos", tags: ["Agua 12,6 ha", "Barras 4,7 ha", "7.191 m de brazos", "258 islas"], tipo: "dato" },
    { e: "04", c: 6, t: "Dónde se ensancha el río", tags: ["Trenzado", "T05–T06", "PK 2300–2800"], tipo: "dato" },
    // 05 · Teledetección
    { e: "05", c: 1, t: "Julio de 2026: el evento", tags: ["149,9 mm (16–21 jul)", "Máx. 23,273 m³/s", "INIA · DGA"], tipo: "dato" },
    { e: "05", c: 2, t: "Diez bandas por imagen", tags: ["8 bandas SR", "+ NDVI + NDWI", "Máscara UDM2"], tipo: "esquema" },
    { e: "05", c: 3, t: "Random Forest", tags: ["100 árboles", "Profundidad 30", "5 coberturas"], tipo: "esquema" },
    { e: "05", c: 4, t: "Validación con 250 puntos", tags: ["OA 61,79 / 73,49 / 81,93 %", "Meta 85 % no cumplida"], tipo: "limite" },
    { e: "05", c: 5, t: "Superficies por mes", tags: ["144,4 ha comunes", "Agua 5,75 → 14,23 → 10,23 ha"], tipo: "dato", ley: [["#47a87c","Vegetación"],["#46aecf","Agua"],["#c9a46a","Suelo desnudo"],["#e0533a","Edificaciones"],["#a9bcc0","Suelo pedregoso"]] },
    { e: "05", c: 6, t: "Cambio en la señal radar", tags: ["Sentinel-1", "VV +0,050 / +0,287 dB", "VH −0,708 / −0,194 dB"], tipo: "dato" },
    // 06 · Integración GRD
    { e: "06", c: 1, t: "Tres insumos superpuestos", tags: ["4 amenazas", "ALOS 12,5 m · FAO", "Censo 2024"], tipo: "dato" },
    { e: "06", c: 2, t: "Factor S · susceptibilidad", tags: ["Clase 0–3", "Umbral 10 %", "135 sin S"], tipo: "dato", ley: [["#4a5a5e","Sin"],["#f2d16b","Moderada"],["#f0a04b","Alta"],["#c2362f","Muy alta"]] },
    { e: "06", c: 3, t: "Factor P · pendiente", tags: ["Inundación: plano = 3", "Remoción: escarpado = 3"], tipo: "dato", ley: [["#4a5a5e","Sin S"],["#bfe6d2","P = 1"],["#5fbf92","P = 2"],["#1f7a55","P = 3"]] },
    { e: "06", c: 4, t: "Factor H · población", tags: ["0–10 → 1", "11–50 → 2", "> 50 → 3"], tipo: "dato", ley: [["#d9d2f7","0–10 pers."],["#a796e6","11–50"],["#5e48bf","> 50"]] },
    { e: "06", c: 5, t: "Producto I = S × P × H", tags: ["Índice 0–27", "1 manzana I = 27"], tipo: "dato", ley: [["#4a5a5e","Sin"],["#f2d16b","Baja"],["#f0a04b","Media"],["#e0533a","Alta"],["#9e1f3c","Muy alta"]] },
    { e: "06", c: 6, t: "Bandas de prioridad", tags: ["Alta 4 · Muy alta 1", "406 personas"], tipo: "dato", ley: [["#4a5a5e","Sin"],["#f2d16b","Baja"],["#f0a04b","Media"],["#e0533a","Alta"],["#9e1f3c","Muy alta"]] },
    { e: "06", c: 7, t: "Vías de evacuación", tags: ["276 tramos", "66,49 km", "14 Muy alta"], tipo: "dato", ley: [["#f2d16b","Baja"],["#f0a04b","Media"],["#e0533a","Alta"],["#9e1f3c","Muy alta"]] }
  ]
};

/* Nombre de archivo común a capturas, fichas y miniaturas: NN_EEE-CCC_titulo */
window.MINIATURAS.archivo = function (it, i) {
  const slug = it.t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40).replace(/-$/, "");
  return `${String(i + 1).padStart(2, "0")}_E${it.e}-C${String(it.c).padStart(2, "0")}_${slug}`;
};

/* Texto de cada escena, copiado literal del sitio Atlas de campo (arreglos scenes de cada página). */
window.MINIATURAS.textos = {
 "00-01": "Unos 3,5 km del río Elqui en Vicuña, entre el puente de la Ruta 41 (aguas arriba) y el Puente Fiscal (aguas abajo). El eje longitudinal mide 3.520,018 m.",
 "00-02": "Desde el monolito DOH LE-12 se determinó una Base PPK propia y, desde ella, siete puntos de apoyo (PC1–PC7) en vectores radiales. Pase el cursor sobre un PC.",
 "00-03": "DJI Mavic 3E con PPK: tres vuelos a 110–111 m por viento, 1.037 fotografías con traslape 70 % / 70 %.",
 "00-04": "Alineación de 1.037 cámaras, apoyo en PC1–PC7 y densificación: nube de 158.702.448 puntos y ortomosaico de 172,7 ha.",
 "00-05": "Clasificación del suelo (78,88 %), MDT de 11,27 cm/px, perfil longitudinal y secciones transversales cada 100 m; delimitación de agua, barras y brazos.",
 "00-06": "PlanetScope (julio, agosto, septiembre de 2026) clasificado con Random Forest en 5 coberturas, y retrodispersión Sentinel-1 VV/VH en torno al evento de julio.",
 "00-07": "Fuera del cauce, la priorización de unidades habitacionales con I = S × P × H y de vías de evacuación. Mapa real de las 301 manzanas urbanas.",
 "01-01": "WGS 84 / UTM 19S (EPSG:32719) con alturas ortométricas EGM2008. El punto de partida es el monolito LE-12 de la DOH, en el sector Calingasta (cota 681,153 m).",
 "01-02": "43 min 40 s de observación simultánea: 2.620 épocas, 16 satélites (10 GPS + 6 GLONASS), PDOP 1,538 y RMS 0,002 m. Estado: ajustado.",
 "01-03": "Desde la Base PPK se observan PC1 a PC7, de 86,8 m (PC5) a 889,4 m (PC7). Sesiones de 10 min 04 s a 13 min 58 s, entre 14 y 17 satélites.",
 "01-04": "RMS de 1 a 3 mm, σHz de 1 a 2 mm y σU de 2 a 3 mm. Los círculos están exagerados × 40 000 para que se vean: todos caben holgados dentro de la tolerancia.",
 "01-05": "La separación geoidal EGM2008 es de unos 33 m (33,131 a 33,386 m). Las cotas suben de oeste a este, de 596,472 m (PC1) a 618,894 m (PC7): pendiente de 1,30 %.",
 "01-06": "Sin figuras cerradas, el cierre < 2 ppm no se puede comprobar y la precisión es solo interna. Los PC cubren ≈ 1,7 km de 3,5 km: los extremos dependen del PPK.",
 "02-01": "Cobertura planificada de ≈ 1,43 km² entre el Puente Fiscal Vicuña (oeste) y el puente de la Ruta 41 (este): cauce, márgenes y terrenos adyacentes.",
 "02-02": "DJI Pilot 2 estimó 44,32 km de vuelo, unos 59 min 58 s y 1.697 fotos con traslape frontal y lateral de 70 %. Las pasadas del dibujo son un esquema del patrón.",
 "02-03": "El 26-09-2026 se voló en tres bloques consecutivos a 110–111 m por el viento. Resultado: 1.037 fotografías, todas alineadas después en un solo bloque. La división en tercios es ilustrativa.",
 "02-04": "Emlid Studio procesó cada vuelo con los registros de la Base PPK. Centros de foto con solución FIX: 100 %, 80 % y 70 %. El umbral propuesto era 95 %: cumple solo el vuelo 1.",
 "02-05": "Con f = 12,29 mm y píxel de 3,36 µm, el GSD teórico es 2,73 cm/px a 100 m y 3,03 a 111 m. Metashape entregó 2,92 cm/px, dentro del criterio de ≤ 3,0 cm/px.",
 "02-06": "La ETT-DOH pide 80 % frontal. Se voló a 70 % y se compensó: sin vacíos en el mapa de traslape y una multiplicidad media de 5,27 imágenes por punto de enlace.",
 "03-01": "Las 1.037 fotos se orientaron en un solo bloque: 780.778 puntos de enlace y 4.033.164 proyecciones; cada punto se ve, en promedio, en 5,27 imágenes. Reproyección RMS: 1,21 px.",
 "03-02": "Los siete puntos de apoyo entran al ajuste como GCP. RMS: 1,46 cm en XY, 0,12 cm en Z y 1,47 cm total. Como no hubo checkpoints, expresa precisión interna.",
 "03-03": "Mapas de profundidad y nube densa: 158.702.448 puntos sobre el cauce, sus riberas y el entorno. Aquí se dibuja solo una muestra de unos 3.400 puntos.",
 "03-04": "Ground (Conservative), Building (2 m, 6 m²), By Height y Noise. El suelo pasó de 64,77 % a 78,88 % y el ruido de 5,85 % a 0,14 %.",
 "03-05": "MDT de 11,27 cm/px sobre 34,2 ha, de 590,03 m (oeste, aguas abajo) a 629,53 m (este): 39,5 m de desnivel. Ortomosaico de 172,7 ha a 5 cm/px. Color ilustrativo según posición en el eje.",
 "03-06": "20.285 m² del agua sin puntos (22 % de la lámina): el MDT es interpolado. 13,9 % de la nube es vegetación. Los PC cubren 1,7 de 3,5 km; los extremos dependen del PPK.",
 "04-01": "En Civil 3D se trazó el eje sobre el ortomosaico, por el brazo con más agua: 3.520,018 m en planta y 3.520,99 m en 3D. Sentido del flujo: de este (Ruta 41) a oeste (Puente Fiscal).",
 "04-02": "Líneas de muestreo transversales cada 100 m y de 100 m de largo, orientadas de sur a norte. Se exportaron en KML junto con el eje.",
 "04-03": "KML a capa, Interpolar forma sobre la superficie de elevación y Agregar información de Z: cotas mínima, máxima y media y longitud 3D de cada perfil.",
 "04-04": "De 626,42 m aguas arriba a 590,40 m aguas abajo: 36,02 m de desnivel con una tendencia descendente y variaciones locales. T1 a T5 caen en distintas alturas del tramo.",
 "04-05": "Fotointerpretación sobre el ortomosaico: agua 12,6 ha (clase 1), barras e islas de gravas 4,7 ha (clases 2 y 3), 7.191 m de brazos secundarios y 258 islas con vegetación.",
 "04-06": "Patrón trenzado. T01 tiene un canal único y amplio; T05–T06 (PK 2300–2800) concentran el ensanchamiento y las barras: posibles zonas de laminación, a confirmar con modelación hidráulica.",
 "05-01": "149,9 mm entre el 16 y el 21 de julio en Vicuña (INIA), 41,0 mm el 19. En Algarrobal el caudal medio diario pasó de 1,626 m³/s (7 jul) a 23,273 m³/s (20 jul) y bajó a 7,661 (25 jul). Las fechas Sentinel-1 caen antes, durante y después.",
 "05-02": "Reflectancia de superficie de 8 bandas con máscara UDM2 para nubes y sombras. Se suman NDVI (vegetación) y NDWI (agua): un ráster de 10 bandas por mes.",
 "05-03": "Muestras de formación digitalizadas por clase; clasificador de árboles aleatorios con 100 árboles y profundidad máxima 30. Cada píxel recibe la clase más votada.",
 "05-04": "250 puntos por mes con muestreo aleatorio estratificado ecualizado; quedaron 246, 249 y 249 válidos. Exactitud global 61,79 %, 73,49 % y 81,93 %: ninguna llega al 85 % propuesto.",
 "05-05": "Sobre 144,4 ha comunes, el agua clasificada pasa de 5,75 ha en julio a 14,23 ha en agosto y 10,23 ha en septiembre. Puede ser coherente con el evento, pero el agua de julio tiene exactitud del usuario de 36,73 %.",
 "05-06": "Cuatro rásteres de cambio en dB. VV con medias levemente positivas (+0,050 y +0,287), VH negativas (−0,708 y −0,194) y dispersión de 3–4 dB: cambios heterogéneos, no atribuibles a una cobertura.",
 "06-01": "Cartografía GRD municipal (4 amenazas), pendiente ALOS PALSAR 12,5 m en 8 clases FAO y población del Censo 2024, todo en EPSG:32719.",
 "06-02": "Clase máxima que afecta a cada manzana (0 a 3), solo si cubre al menos el 10 % de su superficie. 135 de 301 manzanas quedan sin susceptibilidad.",
 "06-03": "Depende de la amenaza: en inundación el terreno plano puntúa 3; en remoción y flujos, la ladera escarpada puntúa 3.",
 "06-04": "Personas censadas por manzana: 0–10 → 1, 11–50 → 2, más de 50 → 3.",
 "06-05": "El índice va de 0 a 27. La única manzana Muy alta (I = 27) combina susceptibilidad Muy Alta de inundación, terreno plano y 64 personas.",
 "06-06": "Sin 135 · Baja 123 · Media 38 · Alta 4 · Muy alta 1. Las manzanas Alta y Muy alta concentran 406 personas.",
 "06-07": "276 tramos (66,49 km) con un índice aditivo 0–6. 14 tramos Muy alta, casi todos por flujos o remoción en pendientes escarpadas."
};
